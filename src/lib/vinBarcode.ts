import { isValidVinCheckDigit, isValidVinFormat, normalizeVin } from "@/lib/vin";

/**
 * Decode VIN from barcode / QR / Data Matrix on a plate sticker.
 * Common formats on door jamb labels: Code 39, Code 128, QR, Data Matrix, PDF417.
 */
export async function decodeVinFromBarcode(
  source: File | Blob | HTMLCanvasElement | HTMLImageElement,
): Promise<string | null> {
  if (typeof window === "undefined") return null;

  try {
    const { BrowserMultiFormatReader, DecodeHintType, BarcodeFormat } = await import(
      "@zxing/library"
    );

    const hints = new Map();
    hints.set(DecodeHintType.POSSIBLE_FORMATS, [
      BarcodeFormat.QR_CODE,
      BarcodeFormat.DATA_MATRIX,
      BarcodeFormat.CODE_39,
      BarcodeFormat.CODE_128,
      BarcodeFormat.PDF_417,
      BarcodeFormat.CODABAR,
      BarcodeFormat.ITF,
    ]);
    hints.set(DecodeHintType.TRY_HARDER, true);

    const reader = new BrowserMultiFormatReader(hints);
    const image = await toImageElement(source);
    try {
      const result = await reader.decodeFromImageElement(image);
      return extractVinFromBarcodeText(result.getText());
    } finally {
      if (image.dataset.favObjectUrl) {
        URL.revokeObjectURL(image.dataset.favObjectUrl);
      }
    }
  } catch {
    return null;
  }
}

export function extractVinFromBarcodeText(text: string): string | null {
  const raw = (text || "").trim();
  if (!raw) return null;

  const upper = raw.toUpperCase().replace(/[^A-Z0-9]/g, "");
  if (isValidVinFormat(upper) && isValidVinCheckDigit(upper)) {
    return normalizeVin(upper);
  }

  // Some scanners embed VIN inside a longer payload.
  for (let i = 0; i <= upper.length - 17; i++) {
    const slice = upper.slice(i, i + 17);
    if (isValidVinFormat(slice) && isValidVinCheckDigit(slice)) {
      return normalizeVin(slice);
    }
  }

  // Accept format-valid VIN even if check digit fails OCR-style noise is less common in barcodes.
  if (isValidVinFormat(upper)) return normalizeVin(upper);
  for (let i = 0; i <= upper.length - 17; i++) {
    const slice = upper.slice(i, i + 17);
    if (isValidVinFormat(slice)) return normalizeVin(slice);
  }

  return null;
}

async function toImageElement(
  source: File | Blob | HTMLCanvasElement | HTMLImageElement,
): Promise<HTMLImageElement> {
  if (source instanceof HTMLImageElement) return source;

  if (source instanceof HTMLCanvasElement) {
    const img = new Image();
    const url = source.toDataURL("image/jpeg", 0.92);
    img.dataset.favObjectUrl = "";
    await new Promise<void>((resolve, reject) => {
      img.onload = () => resolve();
      img.onerror = () => reject(new Error("canvas_image_load_failed"));
      img.src = url;
    });
    return img;
  }

  const blob = source;
  const url = URL.createObjectURL(blob);
  const img = new Image();
  img.dataset.favObjectUrl = url;
  await new Promise<void>((resolve, reject) => {
    img.onload = () => resolve();
    img.onerror = () => reject(new Error("blob_image_load_failed"));
    img.src = url;
  });
  return img;
}
