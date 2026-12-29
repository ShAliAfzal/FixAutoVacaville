/**
 * Reads printed and stamped VINs. Plain math on pixels plus two small neural models
 * (find the text lines, read the characters), so it runs in a worker and in tests.
 */
import { isValidVinFormat } from "@/lib/vin";
import { VIN_CHARS, isVerifiedVin } from "./rules";

export type Pixels = { data: Uint8ClampedArray | Uint8Array; width: number; height: number };
export type RunModel = (input: Float32Array, dims: number[]) => Promise<{ data: Float32Array; dims: readonly number[] }>;
export type Models = { detect: RunModel; read: RunModel };
/** For each of the 17 positions, how likely each VIN character is. */
export type VinRead = { vin: string; probs: Float32Array[] };
type Box = { cx: number; cy: number; w: number; h: number; angle: number };
type Glyph = { char: string; probs: Float32Array };

const LABELS = "0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz.:-*/#()";
const LINE_H = 48;
/** Letters a VIN never contains are read as the digit they look like. */
const toVin = [...LABELS].map((c) => VIN_CHARS.indexOf(({ I: "1", O: "0", Q: "0" } as Record<string, string>)[c.toUpperCase()] || c.toUpperCase()));

/** Averages blocks of pixels so that shrinking a photo does not destroy thin strokes. */
function shrink(src: Pixels, factor: number): Pixels {
  if (factor < 2) return src;
  const f = Math.floor(factor);
  const width = Math.floor(src.width / f);
  const height = Math.floor(src.height / f);
  const data = new Uint8Array(width * height * 4);
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      let r = 0, g = 0, b = 0;
      for (let j = 0; j < f; j++) {
        let p = ((y * f + j) * src.width + x * f) * 4;
        for (let i = 0; i < f; i++, p += 4) { r += src.data[p]; g += src.data[p + 1]; b += src.data[p + 2]; }
      }
      const o = (y * width + x) * 4, n = f * f;
      data[o] = r / n; data[o + 1] = g / n; data[o + 2] = b / n; data[o + 3] = 255;
    }
  }
  return { data, width, height };
}

/** Cuts out a rotated rectangle as a model input tensor (blue, green, red planes). */
function sample(src: Pixels, box: Box, W: number, H: number, mean: number[], std: number[]) {
  const out = new Float32Array(3 * W * H);
  const cos = Math.cos(box.angle), sin = Math.sin(box.angle);
  const { data, width, height } = src;
  for (let y = 0; y < H; y++) {
    const v = ((y + 0.5) / H - 0.5) * box.h;
    for (let x = 0; x < W; x++) {
      const u = ((x + 0.5) / W - 0.5) * box.w;
      const sx = Math.min(width - 1.001, Math.max(0, box.cx + u * cos - v * sin - 0.5));
      const sy = Math.min(height - 1.001, Math.max(0, box.cy + u * sin + v * cos - 0.5));
      const x0 = sx | 0, y0 = sy | 0, fx = sx - x0, fy = sy - y0;
      const p = (y0 * width + x0) * 4;
      const right = x0 + 1 < width ? 4 : 0, down = y0 + 1 < height ? width * 4 : 0;
      for (let c = 0; c < 3; c++) {
        const k = p + 2 - c;
        const top = data[k] * (1 - fx) + data[k + right] * fx;
        const bottom = data[k + down] * (1 - fx) + data[k + down + right] * fx;
        out[c * W * H + y * W + x] = ((top * (1 - fy) + bottom * fy) / 255 - mean[c]) / std[c];
      }
    }
  }
  return out;
}

const whole = (p: Pixels): Box => ({ cx: p.width / 2, cy: p.height / 2, w: p.width, h: p.height, angle: 0 });

/** Finds long text lines at any angle. */
async function findLines(src: Pixels, detect: RunModel, side: number): Promise<Box[]> {
  const scale = Math.min(2, side / Math.max(src.width, src.height));
  const W = Math.max(32, Math.round((src.width * scale) / 32) * 32);
  const H = Math.max(32, Math.round((src.height * scale) / 32) * 32);
  const small = shrink(src, 1 / scale);
  const map = (await detect(sample(small, whole(small), W, H, [0.485, 0.456, 0.406], [0.229, 0.224, 0.225]), [1, 3, H, W])).data;

  const seen = new Uint8Array(W * H);
  const stack: number[] = [];
  const boxes: Box[] = [];
  for (let start = 0; start < W * H; start++) {
    if (seen[start] || map[start] < 0.3) continue;
    const pts: number[] = [];
    let mx = 0, my = 0;
    seen[start] = 1;
    stack.push(start);
    while (stack.length) {
      const p = stack.pop()!;
      const x = p % W, y = (p / W) | 0;
      pts.push(p); mx += x; my += y;
      for (const [q, ok] of [[p - 1, x > 0], [p + 1, x < W - 1], [p - W, y > 0], [p + W, y < H - 1]] as const) {
        if (ok && !seen[q] && map[q] >= 0.3) { seen[q] = 1; stack.push(q); }
      }
    }
    if (pts.length < 40) continue;
    mx /= pts.length; my /= pts.length;
    let xx = 0, yy = 0, xy = 0;
    for (const p of pts) { const dx = (p % W) - mx, dy = ((p / W) | 0) - my; xx += dx * dx; yy += dy * dy; xy += dx * dy; }
    const angle = 0.5 * Math.atan2(2 * xy, xx - yy);
    const cos = Math.cos(angle), sin = Math.sin(angle);
    let u0 = 1e9, u1 = -1e9, v0 = 1e9, v1 = -1e9;
    for (const p of pts) {
      const dx = (p % W) - mx, dy = ((p / W) | 0) - my;
      const u = dx * cos + dy * sin, v = dy * cos - dx * sin;
      u0 = Math.min(u0, u); u1 = Math.max(u1, u); v0 = Math.min(v0, v); v1 = Math.max(v1, v);
    }
    const w = u1 - u0 + 1, h = v1 - v0 + 1;
    if (h < 3 || w < h * 2.5) continue;
    const grow = (w * h * 1.6) / (w + h);
    const mu = (u0 + u1) / 2, mv = (v0 + v1) / 2;
    const kx = src.width / W, ky = src.height / H;
    boxes.push({
      cx: (mx + mu * cos - mv * sin + 0.5) * kx,
      cy: (my + mu * sin + mv * cos + 0.5) * ky,
      w: (w + grow) * (Math.abs(cos) > 0.7 ? kx : ky),
      h: (h + grow) * (Math.abs(cos) > 0.7 ? ky : kx),
      angle,
    });
  }
  // VINs are long and thin: look at the most VIN-shaped lines first.
  const fit = (b: Box) => Math.abs(Math.log(b.w / b.h / 10)) - Math.log(b.w) * 0.4;
  return boxes.sort((a, b) => fit(a) - fit(b)).slice(0, 24);
}

async function readLine(src: Pixels, box: Box, read: RunModel): Promise<Glyph[]> {
  const W = Math.min(960, Math.max(48, Math.round((LINE_H * box.w) / box.h)));
  const f = Math.floor(box.h / LINE_H);
  const from = f >= 2 ? shrink(src, f) : src;
  const k = from.width / src.width;
  const b = { ...box, cx: box.cx * k, cy: box.cy * k, w: box.w * k, h: box.h * k };
  const { data, dims } = await read(sample(from, b, W, LINE_H, [0.5, 0.5, 0.5], [0.5, 0.5, 0.5]), [1, 3, LINE_H, W]);
  const T = dims[1], C = dims[2];
  const out: Glyph[] = [];
  let last = 0;
  for (let t = 0; t < T; t++) {
    let best = 0;
    for (let c = 1; c < C; c++) if (data[t * C + c] > data[t * C + best]) best = c;
    if (best) {
      if (best !== last) out.push({ char: LABELS[best - 1], probs: new Float32Array(VIN_CHARS.length) });
      const probs = out[out.length - 1].probs;
      for (let c = 1; c < C; c++) if (toVin[c - 1] >= 0) probs[toVin[c - 1]] += data[t * C + c];
    }
    last = best;
  }
  return out;
}

const topChar = (p: Float32Array) => VIN_CHARS[p.indexOf(Math.max(...p))];
const asRead = (glyphs: Glyph[]): VinRead => {
  const probs = glyphs.map(({ probs: p }) => {
    const sum = p.reduce((a, b) => a + b, 0) || 1;
    return p.map((v) => v / sum) as Float32Array;
  });
  return { vin: probs.map(topChar).join(""), probs };
};

/** Exactly 17 characters between separators. Longer runs count only when the check digit proves them. */
export function vinFromGlyphs(line: Glyph[]): VinRead | null {
  const groups: Glyph[][] = [[]];
  for (const g of line) {
    if (/[A-Za-z0-9]/.test(g.char)) groups[groups.length - 1].push(g);
    else groups.push([]);
  }
  for (const group of groups) {
    if (group.length === 17) {
      const read = asRead(group);
      if (isValidVinFormat(read.vin)) return read;
    }
    if (group.length > 17 && group.length < 26) {
      for (const part of [group.slice(-17), group.slice(0, 17)]) {
        const read = asRead(part);
        if (isVerifiedVin(read.vin)) return read;
      }
    }
  }
  const all = groups.flat();
  if (all.length === 17 && groups.length > 1) {
    const read = asRead(all);
    if (isVerifiedVin(read.vin)) return read;
  }
  return null;
}

const wider = (b: Box, by: number): Box => ({ ...b, w: b.w + b.h * by });
const flip = (b: Box): Box => ({ ...b, angle: b.angle + Math.PI });
const count = (g: Glyph[]) => g.filter((x) => /[A-Za-z0-9]/.test(x.char)).length;

/** Every 17-character read in the picture, best first. */
export async function readVins(src: Pixels, models: Models, side = 736): Promise<VinRead[]> {
  const boxes = await findLines(src, models.detect, side);
  const found: VinRead[] = [];
  const lines: { box: Box; glyphs: Glyph[] }[] = [];
  for (const box of boxes) {
    if (box.w < box.h * 4) { lines.push({ box, glyphs: [] }); continue; }
    let best: Glyph[] = [];
    // Upright first. Upside down only when the first look is not a VIN.
    for (const turned of [box, flip(box)]) {
      const glyphs = await readLine(src, turned, models.read);
      let read = vinFromGlyphs(glyphs);
      const n = count(glyphs);
      if (!read && n >= 14 && n <= 19) {
        for (const by of [0.9, 1.8, -0.4]) {
          read = vinFromGlyphs(await readLine(src, wider(turned, by), models.read));
          if (read) break;
        }
      }
      if (read) {
        found.push(read);
        if (isVerifiedVin(read.vin)) return [read, ...found.filter((r) => r !== read)];
      }
      if (n > count(best)) best = glyphs;
      if (n < 10 || n > 24) break;
    }
    lines.push({ box, glyphs: best });
  }
  // Upside-down plates often read as a short jumble, so they were skipped above.
  if (!found.length) {
    for (const { box, glyphs } of lines) {
      if (count(glyphs) >= 10 || box.w < box.h * 6) continue;
      for (const by of [0, 0.9]) {
        const read = vinFromGlyphs(await readLine(src, wider(flip(box), by), models.read));
        if (read) return [read];
      }
    }
  }
  // A widely spaced plate can be found as two or three pieces. Read across the whole line.
  if (!found.length) {
    for (const { box: a } of lines) {
      const cos = Math.cos(a.angle), sin = Math.sin(a.angle);
      let u0 = -a.w / 2, u1 = a.w / 2, joined = false;
      for (const { box: b } of lines) {
        if (a === b || Math.abs(Math.sin(a.angle - b.angle)) > 0.12) continue;
        const dx = b.cx - a.cx, dy = b.cy - a.cy;
        const u = dx * cos + dy * sin, v = dy * cos - dx * sin;
        if (Math.abs(v) > a.h * 0.6 || Math.abs(Math.log(a.h / b.h)) > 0.5 || Math.abs(u) - (a.w + b.w) / 2 > a.h * 3) continue;
        u0 = Math.min(u0, u - b.w / 2); u1 = Math.max(u1, u + b.w / 2); joined = true;
      }
      if (!joined) continue;
      const mid = (u0 + u1) / 2;
      const box = { ...a, cx: a.cx + mid * cos, cy: a.cy + mid * sin, w: u1 - u0 };
      const read = vinFromGlyphs(await readLine(src, box, models.read)) || vinFromGlyphs(await readLine(src, flip(box), models.read));
      if (read) { found.push(read); break; }
    }
  }
  return found;
}
