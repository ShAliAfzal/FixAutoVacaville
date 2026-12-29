import { exactOcrVinReads, isValidVinCheckDigit, isValidYearCode, ocrVinCandidates } from "@/lib/vin";
import { closeLanes, openLanes, readStill } from "@/lib/scan/lanes";
import { loadVinImage } from "@/lib/vinImage";

/** Long enough for a first visit on mobile data, when the text reader still has to download. */
export const VIN_READ_TIMEOUT_MS = 45_000;

export type VinRecognizeResult = {
  vin: string | null;
  confidence: number;
  method: "barcode" | "ocr" | "none";
  candidates: string[];
  corrected: boolean;
  checkDigitOk: boolean;
};

export function isVinReadAbort(error: unknown): boolean {
  return (error instanceof DOMException || error instanceof Error) && error.name === "AbortError";
}

/**
 * Pull VIN candidates from text.
 * Only exact 17-character reads are used. Characters are never inserted, deleted, or shifted
 * to force a check-digit match. Same-position lookalike swaps are offered only when the
 * original 17-character read fails the check digit.
 */
export function extractVinCandidates(text: string): string[] {
  const out = new Set<string>();
  for (const read of exactOcrVinReads(text)) {
    out.add(read);
    if (!isValidVinCheckDigit(read) || !isValidYearCode(read)) {
      for (const candidate of ocrVinCandidates(read)) out.add(candidate);
    }
  }
  return [...out];
}

/** Reads a VIN from a photo: barcode or QR first, then printed or stamped characters. */
export async function recognizeVinFromImage(
  source: Blob | HTMLCanvasElement,
  options: { signal?: AbortSignal; timeoutMs?: number } = {},
): Promise<VinRecognizeResult> {
  const lanes = openLanes();
  let stop = () => {};
  const stopped = new Promise<never>((_, reject) => {
    stop = () => reject(new DOMException("VIN read aborted", "AbortError"));
  });
  const timer = setTimeout(stop, options.timeoutMs ?? VIN_READ_TIMEOUT_MS);
  if (options.signal?.aborted) stop();
  options.signal?.addEventListener("abort", stop, { once: true });
  try {
    const work = async () => readStill(lanes, source instanceof HTMLCanvasElement ? source : await loadVinImage(source));
    const result = await Promise.race([work(), stopped]);
    if (!result) return { vin: null, confidence: 0, method: "none", candidates: [], corrected: false, checkDigitOk: false };
    return {
      vin: result.vin,
      confidence: result.verified ? 100 : 50,
      method: result.method === "barcode" ? "barcode" : "ocr",
      candidates: [result.vin],
      corrected: !result.verified,
      checkDigitOk: isValidVinCheckDigit(result.vin),
    };
  } finally {
    clearTimeout(timer);
    options.signal?.removeEventListener("abort", stop);
    closeLanes(lanes);
  }
}
