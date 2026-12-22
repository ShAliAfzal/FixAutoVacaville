/** Load a user photo at full resolution, correcting EXIF orientation and HEIC when needed. */

export async function loadVinImage(file: Blob): Promise<HTMLCanvasElement> {
  const prepared = await maybeConvertHeic(file);
  const bitmap = await createImageBitmap(prepared, { imageOrientation: "from-image" }).catch(async () => {
    return createImageBitmap(prepared);
  });
  const canvas = document.createElement("canvas");
  canvas.width = bitmap.width;
  canvas.height = bitmap.height;
  const ctx = canvas.getContext("2d");
  if (!ctx) {
    bitmap.close();
    throw new Error("canvas_unavailable");
  }
  ctx.drawImage(bitmap, 0, 0);
  bitmap.close();
  return canvas;
}

async function maybeConvertHeic(file: Blob): Promise<Blob> {
  const type = (file.type || "").toLowerCase();
  const name = "name" in file ? String((file as File).name || "") : "";
  const heic = type.includes("heic") || type.includes("heif") || /\.hei[cf]$/i.test(name);
  if (!heic) return file;
  try {
    const bitmap = await createImageBitmap(file, { imageOrientation: "from-image" });
    bitmap.close();
    return file;
  } catch {
    const heic2any = (await import("heic2any")).default;
    const converted = await heic2any({ blob: file, toType: "image/jpeg", quality: 0.92 });
    return Array.isArray(converted) ? converted[0] : converted;
  }
}

export function rotateCanvas(source: HTMLCanvasElement, degrees: number): HTMLCanvasElement {
  const turn = ((degrees % 360) + 360) % 360;
  if (turn === 0) return source;
  const canvas = document.createElement("canvas");
  const swap = turn === 90 || turn === 270;
  canvas.width = swap ? source.height : source.width;
  canvas.height = swap ? source.width : source.height;
  const ctx = canvas.getContext("2d");
  if (!ctx) return source;
  ctx.translate(canvas.width / 2, canvas.height / 2);
  ctx.rotate((turn * Math.PI) / 180);
  ctx.drawImage(source, -source.width / 2, -source.height / 2);
  return canvas;
}

export function canvasToImageData(canvas: HTMLCanvasElement): ImageData {
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("canvas_unavailable");
  return ctx.getImageData(0, 0, canvas.width, canvas.height);
}

/**
 * Printed VINs, including bold monospace, read more reliably without aggressive upscaling.
 * Keep the original pixels when the image is already large enough for OCR.
 */
export function prepareCleanOcrCanvas(source: HTMLCanvasElement): HTMLCanvasElement {
  const canvas = document.createElement("canvas");
  const scale = source.width > 0 && source.width < 900 ? 900 / source.width : 1;
  canvas.width = Math.max(1, Math.round(source.width * scale));
  canvas.height = Math.max(1, Math.round(source.height * scale));
  const ctx = canvas.getContext("2d");
  if (!ctx) return source;
  ctx.imageSmoothingEnabled = scale === 1;
  ctx.drawImage(source, 0, 0, canvas.width, canvas.height);
  const image = ctx.getImageData(0, 0, canvas.width, canvas.height);
  const data = image.data;
  for (let i = 0; i < data.length; i += 4) {
    const y = 0.299 * data[i] + 0.587 * data[i + 1] + 0.114 * data[i + 2];
    data[i] = y;
    data[i + 1] = y;
    data[i + 2] = y;
  }
  ctx.putImageData(image, 0, 0);
  return canvas;
}

/** Crop a centered wide guide frame, then boost contrast for OCR. */
export function prepareOcrCanvas(source: HTMLCanvasElement, guide = true): HTMLCanvasElement {
  const sx = guide ? Math.round(source.width * 0.06) : 0;
  const sy = guide ? Math.round(source.height * 0.28) : 0;
  const sw = guide ? Math.round(source.width * 0.88) : source.width;
  const sh = guide ? Math.round(source.height * 0.44) : source.height;
  // Mild upscaling only. Large jumps smear monospace strokes such as Courier 9 into S.
  const scale = sw >= 900 ? 1 : Math.max(1, 900 / Math.max(sw, 1));
  const canvas = document.createElement("canvas");
  canvas.width = Math.max(1, Math.round(sw * scale));
  canvas.height = Math.max(1, Math.round(sh * scale));
  const ctx = canvas.getContext("2d");
  if (!ctx) return source;
  ctx.drawImage(source, sx, sy, sw, sh, 0, 0, canvas.width, canvas.height);
  const image = ctx.getImageData(0, 0, canvas.width, canvas.height);
  const data = image.data;
  let min = 255;
  let max = 0;
  for (let i = 0; i < data.length; i += 4) {
    const y = 0.299 * data[i] + 0.587 * data[i + 1] + 0.114 * data[i + 2];
    if (y < min) min = y;
    if (y > max) max = y;
  }
  const span = Math.max(1, max - min);
  for (let i = 0; i < data.length; i += 4) {
    const y = 0.299 * data[i] + 0.587 * data[i + 1] + 0.114 * data[i + 2];
    let stretched = Math.max(0, Math.min(255, ((y - min) / span) * 255));
    // Pull glare highlights down so stamped characters stay darker than the reflection.
    if (stretched > 210) stretched = 210 + (stretched - 210) * 0.25;
    data[i] = stretched;
    data[i + 1] = stretched;
    data[i + 2] = stretched;
  }
  ctx.putImageData(image, 0, 0);
  return canvas;
}

export function invertCanvas(source: HTMLCanvasElement): HTMLCanvasElement {
  const canvas = document.createElement("canvas");
  canvas.width = source.width;
  canvas.height = source.height;
  const ctx = canvas.getContext("2d");
  if (!ctx) return source;
  ctx.drawImage(source, 0, 0);
  const image = ctx.getImageData(0, 0, canvas.width, canvas.height);
  for (let i = 0; i < image.data.length; i += 4) {
    image.data[i] = 255 - image.data[i];
    image.data[i + 1] = 255 - image.data[i + 1];
    image.data[i + 2] = 255 - image.data[i + 2];
  }
  ctx.putImageData(image, 0, 0);
  return canvas;
}
