import { isValidVinCheckDigit, isValidVinFormat, normalizeVin } from "@/lib/vin";
import { decodeVinFromBarcode } from "@/lib/vinBarcode";

/** Minimum Tesseract confidence (0–100) before we trust an OCR VIN. */
const MIN_OCR_CONFIDENCE = 55;

export type VinRecognizeResult = {
  vin: string | null;
  rawText: string;
  confidence: number;
  method: "barcode" | "ocr" | "none";
};

/** Pull likely VIN candidates from OCR text (17-char, no I/O/Q). */
export function extractVinCandidates(text: string): string[] {
  const cleaned = text.toUpperCase().replace(/[^A-Z0-9\s]/g, " ");
  const found = new Set<string>();

  const compact = cleaned.replace(/\s+/g, "");
  for (let i = 0; i <= compact.length - 17; i++) {
    const slice = compact.slice(i, i + 17);
    if (isValidVinFormat(slice)) found.add(normalizeVin(slice));
  }

  const tokens = cleaned.split(/\s+/).filter(Boolean);
  for (let i = 0; i < tokens.length; i++) {
    let acc = "";
    for (let j = i; j < tokens.length && acc.length < 20; j++) {
      acc += tokens[j];
      if (acc.length === 17 && isValidVinFormat(acc)) found.add(normalizeVin(acc));
    }
  }

  const list = [...found];
  const withCheck = list.filter(isValidVinCheckDigit);
  return withCheck.length > 0 ? withCheck : [];
}

/**
 * Prefer barcode / QR on the VIN sticker, then fall back to OCR of the stamped characters.
 * Works for live camera captures and gallery uploads.
 */
export async function recognizeVinFromImage(
  source: File | Blob | HTMLCanvasElement,
): Promise<VinRecognizeResult> {
  const fromBarcode = await decodeVinFromBarcode(source);
  if (fromBarcode) {
    return {
      vin: fromBarcode,
      rawText: fromBarcode,
      confidence: 100,
      method: "barcode",
    };
  }

  const { createWorker } = await import("tesseract.js");
  const worker = await createWorker("eng", 1, {
    logger: () => undefined,
  });

  try {
    await worker.setParameters({
      tessedit_char_whitelist: "ABCDEFGHJKLMNPRSTUVWXYZ0123456789",
      preserve_interword_spaces: "1",
    });
    const {
      data: { text, confidence },
    } = await worker.recognize(source as File | Blob | HTMLCanvasElement);

    const score = typeof confidence === "number" ? confidence : 0;
    if (score < MIN_OCR_CONFIDENCE) {
      return { vin: null, rawText: text, confidence: score, method: "none" };
    }

    const candidates = extractVinCandidates(text);
    const vin = candidates[0] ?? null;
    return {
      vin,
      rawText: text,
      confidence: score,
      method: vin ? "ocr" : "none",
    };
  } finally {
    await worker.terminate();
  }
}
