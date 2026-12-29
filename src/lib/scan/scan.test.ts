import { readFileSync } from "node:fs";
import { join } from "node:path";
import * as ort from "onnxruntime-web/wasm";
import sharp from "sharp";
import { describe, expect, it } from "vitest";
import { readVins, type VinRead } from "./ocr";
import { areaInFrame } from "./lanes";
import { VIN_CHARS } from "./rules";
import { VinVote } from "./vote";

const VIN = "1HGCM82633A004352";
const read = (vin: string, sure = 0.9): VinRead => ({
  vin,
  probs: [...vin].map((c) => Float32Array.from(VIN_CHARS, (x) => (x === c ? sure : (1 - sure) / 32))),
});

describe("camera frame", () => {
  it("reads exactly the area shown on screen when the video is cropped to fill it", () => {
    const view = { left: 0, top: 0, width: 390, height: 844 };
    const a = areaInFrame({ videoWidth: 1080, videoHeight: 1920 }, view, { left: 15, top: 300, width: 360, height: 200 });
    // 1920 rows fill 844 px, so one screen pixel is 2.275 video pixels and the sides are cut off.
    expect(a.w).toBeCloseTo(819, 0);
    expect(a.h).toBeCloseTo(455, 0);
    expect(a.x + a.w / 2).toBeCloseTo(540, 0);
    expect(a.y).toBeCloseTo(682.5, 0);
  });
});

describe("reading over several frames", () => {
  it("does not trust a single frame", () => {
    const v = new VinVote();
    v.add(read(VIN));
    expect(v.live()).toBeNull();
    v.add(read(VIN));
    expect(v.live()).toMatchObject({ vin: VIN, verified: true });
  });
  it("outvotes one misread frame", () => {
    const v = new VinVote();
    v.add(read("1HGCM82633A0O4352".replace("O", "8"), 0.5));
    v.add(read(VIN));
    v.add(read(VIN));
    expect(v.live()?.vin).toBe(VIN);
  });
  it("asks the customer when the check digit never fits", () => {
    const v = new VinVote();
    for (let i = 0; i < 6; i++) v.add(read("WVWZZZ1KZAW000001"));
    expect(v.live()).toMatchObject({ vin: "WVWZZZ1KZAW000001", verified: false });
  });
});

async function loadModels() {
  const wasm = readFileSync(join(process.cwd(), "node_modules/onnxruntime-web/dist/ort-wasm-simd-threaded.wasm"));
  ort.env.wasm.wasmBinary = wasm.buffer as ArrayBuffer;
  ort.env.wasm.numThreads = 1;
  const open = async (name: string) => {
    const s = await ort.InferenceSession.create(new Uint8Array(readFileSync(join(process.cwd(), "public/scan", name))));
    return async (input: Float32Array, dims: number[]) => {
      const t = (await s.run({ [s.inputNames[0]]: new ort.Tensor("float32", input, dims) }))[s.outputNames[0]];
      return { data: t.data as Float32Array, dims: t.dims };
    };
  };
  return { detect: await open("vin-det.onnx"), read: await open("vin-rec.onnx") };
}

async function readImage(image: ReturnType<typeof sharp>, models: Awaited<ReturnType<typeof loadModels>>) {
  const { data, info } = await image.ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  const [best] = await readVins({ data: new Uint8Array(data), width: info.width, height: info.height }, models, 960);
  if (!best) return null;
  const vote = new VinVote();
  vote.add(best);
  return vote.photo();
}

describe("text reading", () => {
  it("reads a printed VIN straight, tilted and upside down", async () => {
    const models = await loadModels();
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="900" height="300"><rect width="900" height="300" fill="#ddd"/><text x="450" y="70" font-size="30" text-anchor="middle" font-family="sans-serif">MADE IN USA GVWR 2130KG</text><text x="450" y="180" font-size="56" text-anchor="middle" font-family="sans-serif">VIN: ${VIN}</text></svg>`;
    for (const turn of [0, 5, 90, 180]) {
      const result = await readImage(sharp(Buffer.from(svg)).rotate(turn, { background: "#dddddd" }), models);
      expect(result?.vin, `turned ${turn}`).toBe(VIN);
    }
  }, 60000);

  it("reads the characters on the real sample photos, without using their barcodes", async () => {
    const models = await loadModels();
    for (const [file, vin, verified] of [
      ["door-jamb.jpg", "7FARW1H88KE032399", true],
      ["door-label-sideways.png", "7FARW1H88KE032399", true],
      ["registration.jpg", "1FTWW33P96EB84742", true],
      ["trailering.png", "1GT49WEY3PF154007", true],
      ["windshield-glare.jpg", "1GT49WEY3PF154007", true],
      // Glare hides the first character, so the customer is asked to check it.
      ["windshield-dirty.jpg", "1GT49WEY3PF154007", false],
    ] as const) {
      expect(await readImage(sharp(join(process.cwd(), "tests/fixtures/vin", file)), models), file).toMatchObject({ vin, verified });
    }
  }, 60000);
});
