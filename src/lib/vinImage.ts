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
