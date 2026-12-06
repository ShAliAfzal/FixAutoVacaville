import { isValidVinCheckDigit, isValidVinFormat, normalizeVin } from "@/lib/vin";

/** Minimum Tesseract confidence (0–100) before we trust an OCR VIN. */
const MIN_OCR_CONFIDENCE = 55;

/** Pull likely VIN candidates from OCR text (17-char, no I/O/Q). */
export function extractVinCandidates(text: string): string[] {
  const cleaned = text.toUpperCase().replace(/[^A-Z0-9\s]/g, " ");
  const found = new Set<string>();

  // Continuous 17-char tokens
  const compact = cleaned.replace(/\s+/g, "");
  for (let i = 0; i <= compact.length - 17; i++) {
    const slice = compact.slice(i, i + 17);
    if (isValidVinFormat(slice)) found.add(normalizeVin(slice));
  }

  // Spaced / broken tokens glued
  const tokens = cleaned.split(/\s+/).filter(Boolean);
  for (let i = 0; i < tokens.length; i++) {
    let acc = "";
    for (let j = i; j < tokens.length && acc.length < 20; j++) {
      acc += tokens[j];
      if (acc.length === 17 && isValidVinFormat(acc)) found.add(normalizeVin(acc));
    }
  }

  const list = [...found];
  // Prefer real check-digit VINs so OCR noise like "5LTHREE…" is discarded.
  const withCheck = list.filter(isValidVinCheckDigit);
  return withCheck.length > 0 ? withCheck : [];
}

export async function recognizeVinFromImage(
  source: File | Blob | HTMLCanvasElement,
): Promise<{ vin: string | null; rawText: string; confidence: number }> {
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
      return { vin: null, rawText: text, confidence: score };
    }

    const candidates = extractVinCandidates(text);
    const vin = candidates[0] ?? null;
    return { vin, rawText: text, confidence: score };
  } finally {
    await worker.terminate();
  }
}
