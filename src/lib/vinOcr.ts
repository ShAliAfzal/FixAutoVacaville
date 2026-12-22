import {
  exactOcrVinReads,
  isValidVinCheckDigit,
  isValidYearCode,
  ocrVinCandidates,
} from "@/lib/vin";
import { decodeVinFromBarcode, decodeVinPayloadsFromCanvas } from "@/lib/vinBarcode";
import { extractVinFromPayload } from "@/lib/vinPayload";
import { invertCanvas, loadVinImage, prepareCleanOcrCanvas, prepareOcrCanvas, rotateCanvas } from "@/lib/vinImage";

export const VIN_READ_TIMEOUT_MS = 15_000;

export type VinRecognizeResult = {
  vin: string | null;
  rawText: string;
  confidence: number;
  method: "barcode" | "ocr" | "none";
  candidates: string[];
  corrected: boolean;
  checkDigitOk: boolean;
  cropDataUrl?: string;
};

export function isVinReadAbort(error: unknown): boolean {
  return (
    (typeof DOMException !== "undefined" && error instanceof DOMException && error.name === "AbortError") ||
    (error instanceof Error && (error.name === "AbortError" || error.message === "VIN read aborted"))
  );
}

function abortError(): Error {
  const error = new Error("VIN read aborted");
  error.name = "AbortError";
  return error;
}

export function throwIfVinReadAborted(signal?: AbortSignal) {
  if (signal?.aborted) throw abortError();
}

function abortable<T>(promise: Promise<T>, signal?: AbortSignal): Promise<T> {
  if (!signal) return promise;
  if (signal.aborted) return Promise.reject(abortError());
  return new Promise<T>((resolve, reject) => {
    const onAbort = () => reject(abortError());
    signal.addEventListener("abort", onAbort, { once: true });
    promise.then(resolve, reject).finally(() => signal.removeEventListener("abort", onAbort));
  });
}

/**
 * Pull VIN candidates from OCR text.
 * Only exact 17-character reads are used. Characters are never inserted, deleted, or shifted
 * to force a check-digit match. Same-position lookalike swaps are offered only when the
 * original 17-character read fails the check digit.
 */
export function extractVinCandidates(text: string): string[] {
  const reads = exactOcrVinReads(text);
  const out = new Set<string>();
  for (const read of reads) {
    out.add(read);
    if (!isValidVinCheckDigit(read) || !isValidYearCode(read)) {
      for (const candidate of ocrVinCandidates(read)) out.add(candidate);
    }
  }
  return [...out];
}

type OcrWorker = {
  setParameters: (params: Record<string, string>) => Promise<unknown>;
  recognize: (canvas: HTMLCanvasElement) => Promise<{ data: { text: string; confidence: number } }>;
  terminate: () => Promise<unknown>;
};

let sharedWorker: Promise<OcrWorker> | null = null;

async function getOcrWorker(): Promise<OcrWorker> {
  if (!sharedWorker) {
    sharedWorker = import("tesseract.js").then(async ({ createWorker }) => {
      return (await createWorker("eng", 1, { logger: () => undefined })) as unknown as OcrWorker;
    });
  }
  return sharedWorker;
}

async function terminateOcrWorker() {
  const pending = sharedWorker;
  sharedWorker = null;
  if (!pending) return;
  try {
    const worker = await pending;
    await worker.terminate();
  } catch {
    /* worker may already be gone after an abort */
  }
}

async function ocrCanvas(
  worker: OcrWorker,
  canvas: HTMLCanvasElement,
  pageSegMode: string,
): Promise<{ text: string; confidence: number }> {
  await worker.setParameters({
    tessedit_char_whitelist: "ABCDEFGHJKLMNPRSTUVWXYZ0123456789",
    preserve_interword_spaces: "1",
    tessedit_pageseg_mode: pageSegMode,
  });
  const {
    data: { text, confidence },
  } = await worker.recognize(canvas);
  return { text: text || "", confidence: typeof confidence === "number" ? confidence : 0 };
}

function collectExactReads(text: string, into: Set<string>) {
  for (const read of exactOcrVinReads(text)) into.add(read);
}

function hasPassingRead(reads: Set<string>): boolean {
  return [...reads].some((vin) => isValidVinCheckDigit(vin) && isValidYearCode(vin));
}

function resultFromReads(
  exactReads: Set<string>,
  bestText: string,
  bestConfidence: number,
  prepared?: HTMLCanvasElement,
): VinRecognizeResult {
  const reads = [...exactReads];
  const passing = reads.find((vin) => isValidVinCheckDigit(vin) && isValidYearCode(vin)) ?? null;
  const chosen = passing ?? reads[0] ?? null;
  const lookalikes =
    chosen && (!isValidVinCheckDigit(chosen) || !isValidYearCode(chosen)) ? ocrVinCandidates(chosen) : [];
  return {
    vin: chosen,
    rawText: bestText,
    confidence: bestConfidence,
    method: chosen ? "ocr" : "none",
    candidates: chosen ? [chosen, ...lookalikes.filter((vin) => vin !== chosen)] : [],
    corrected: lookalikes.length > 0,
    checkDigitOk: Boolean(chosen && isValidVinCheckDigit(chosen)),
    cropDataUrl: prepared ? prepared.toDataURL("image/jpeg", 0.8) : undefined,
  };
}

/**
 * Prefer barcode / QR on the VIN sticker, then fall back to OCR of the stamped characters.
 * Works for live camera captures and gallery uploads. Uses the full-resolution image.
 * Photo reads stop at 15 seconds unless a caller passes a different timeout.
 */
export async function recognizeVinFromImage(
  source: File | Blob | HTMLCanvasElement,
  options: { guide?: boolean; signal?: AbortSignal; timeoutMs?: number } = {},
): Promise<VinRecognizeResult> {
  const timeoutMs = options.timeoutMs === undefined ? VIN_READ_TIMEOUT_MS : options.timeoutMs;
  const controller = new AbortController();
  const onOuterAbort = () => controller.abort();
  options.signal?.addEventListener("abort", onOuterAbort);
  if (options.signal?.aborted) controller.abort();
  const timer =
    timeoutMs > 0
      ? setTimeout(() => {
          controller.abort();
        }, timeoutMs)
      : null;

  try {
    return await abortable(
      recognizeVinFromImageInner(source, { guide: options.guide, signal: controller.signal }),
      controller.signal,
    );
  } finally {
    if (timer) clearTimeout(timer);
    options.signal?.removeEventListener("abort", onOuterAbort);
    if (controller.signal.aborted) void terminateOcrWorker();
  }
}

async function recognizeVinFromImageInner(
  source: File | Blob | HTMLCanvasElement,
  options: { guide?: boolean; signal?: AbortSignal },
): Promise<VinRecognizeResult> {
  const signal = options.signal;
  throwIfVinReadAborted(signal);
  const canvas = source instanceof HTMLCanvasElement ? source : await loadVinImage(source);
  throwIfVinReadAborted(signal);
  const guide = options.guide !== false;

  const payloads = await decodeVinPayloadsFromCanvas(canvas, signal);
  throwIfVinReadAborted(signal);
  for (const payload of payloads) {
    const hit = extractVinFromPayload(payload);
    if (hit?.vin) {
      return {
        vin: hit.vin,
        rawText: hit.vin,
        confidence: 100,
        method: "barcode",
        candidates: [hit.vin],
        corrected: false,
        checkDigitOk: hit.checkDigitOk,
      };
    }
  }

  // Keep the previous single-image barcode helper as a last barcode attempt.
  const fallbackBarcode = await decodeVinFromBarcode(canvas, signal);
  throwIfVinReadAborted(signal);
  if (fallbackBarcode) {
    return {
      vin: fallbackBarcode,
      rawText: fallbackBarcode,
      confidence: 100,
      method: "barcode",
      candidates: [fallbackBarcode],
      corrected: false,
      checkDigitOk: isValidVinCheckDigit(fallbackBarcode),
    };
  }

  const worker = await getOcrWorker();
  throwIfVinReadAborted(signal);
  let bestText = "";
  let bestConfidence = 0;
  const exactReads = new Set<string>();
  const clean = prepareCleanOcrCanvas(canvas);
  const crops = guide ? [clean, prepareOcrCanvas(canvas, true), prepareOcrCanvas(canvas, false)] : [clean, prepareOcrCanvas(canvas, false)];

  const onAbort = () => {
    void terminateOcrWorker();
  };
  signal?.addEventListener("abort", onAbort, { once: true });

  try {
    outer: for (const preparedCrop of crops) {
      const variants = [preparedCrop, invertCanvas(preparedCrop)];
      for (const pageSegMode of ["7", "6"]) {
        for (const degrees of [0, 90, 270, 180]) {
          for (const variant of variants) {
            throwIfVinReadAborted(signal);
            const rotated = rotateCanvas(variant, degrees);
            let result: { text: string; confidence: number };
            try {
              result = await abortable(ocrCanvas(worker, rotated, pageSegMode), signal);
            } catch (error) {
              if (signal?.aborted) throw abortError();
              throw error;
            }
            throwIfVinReadAborted(signal);
            if (result.confidence > bestConfidence) {
              bestConfidence = result.confidence;
              bestText = result.text;
            }
            collectExactReads(result.text, exactReads);
            if (hasPassingRead(exactReads)) break outer;
          }
        }
      }
    }
  } finally {
    signal?.removeEventListener("abort", onAbort);
  }

  throwIfVinReadAborted(signal);
  return resultFromReads(exactReads, bestText, bestConfidence, crops[0]);
}
