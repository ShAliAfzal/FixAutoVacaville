import { bestVinFromPayloads, extractVinFromPayload } from "@/lib/vinPayload";
import { canvasToImageData, loadVinImage, rotateCanvas } from "@/lib/vinImage";

type WorkerReply = { id: number; texts: string[]; error?: string };

let worker: Worker | null = null;
let seq = 0;
const pending = new Map<number, (texts: string[]) => void>();

function getWorker(): Worker | null {
  if (typeof window === "undefined" || typeof Worker === "undefined") return null;
  if (worker) return worker;
  try {
    worker = new Worker(new URL("../workers/vinBarcode.worker.ts", import.meta.url), { type: "module" });
    worker.onmessage = (event: MessageEvent<WorkerReply>) => {
      const resolve = pending.get(event.data.id);
      if (!resolve) return;
      pending.delete(event.data.id);
      resolve(event.data.texts || []);
    };
    worker.onerror = () => {
      for (const resolve of pending.values()) resolve([]);
      pending.clear();
    };
    return worker;
  } catch {
    worker = null;
    return null;
  }
}

function scanWithWorker(image: ImageData): Promise<string[]> {
  const instance = getWorker();
  if (!instance) return scanOnMainThread(image);
  const id = ++seq;
  const copy = new Uint8ClampedArray(image.data);
  return new Promise((resolve) => {
    const timer = window.setTimeout(() => {
      pending.delete(id);
      resolve([]);
    }, 4000);
    pending.set(id, (texts) => {
      window.clearTimeout(timer);
      resolve(texts);
    });
    instance.postMessage({ id, width: image.width, height: image.height, buffer: copy.buffer }, [copy.buffer]);
  });
}

async function scanOnMainThread(image: ImageData): Promise<string[]> {
  const texts: string[] = [];
  const Detector = (window as Window & { BarcodeDetector?: new (opts: { formats: string[] }) => { detect: (src: ImageBitmapSource) => Promise<Array<{ rawValue: string }>> } }).BarcodeDetector;
  if (Detector) {
    try {
      const detector = new Detector({
        formats: ["code_39", "code_128", "qr_code", "data_matrix", "pdf417"],
      });
      const bitmap = await createImageBitmap(image);
      const found = await detector.detect(bitmap);
      bitmap.close();
      for (const item of found) if (item.rawValue) texts.push(item.rawValue);
    } catch {
      /* fallback below */
    }
  }
  try {
    const { prepareZXingModule, readBarcodes } = await import("zxing-wasm/reader");
    await prepareZXingModule({
      overrides: {
        locateFile: (path: string, prefix: string) =>
          path.endsWith(".wasm") ? "/wasm/zxing_reader.wasm" : prefix + path,
      },
    });
    const results = await readBarcodes(image, {
      tryHarder: true,
      formats: ["Code39", "Code128", "QRCode", "DataMatrix", "PDF417"],
      maxNumberOfSymbols: 4,
    });
    for (const result of results) if (result.text) texts.push(result.text);
  } catch {
    /* keep native results */
  }
  return texts;
}

export function extractVinFromBarcodeText(text: string): string | null {
  return extractVinFromPayload(text)?.vin ?? null;
}

function throwIfAborted(signal?: AbortSignal) {
  if (!signal?.aborted) return;
  const error = new Error("VIN read aborted");
  error.name = "AbortError";
  throw error;
}

export async function decodeVinPayloadsFromCanvas(
  canvas: HTMLCanvasElement,
  signal?: AbortSignal,
): Promise<string[]> {
  const rotations = [0, 90, 270, 180];
  const texts: string[] = [];
  const variants = [canvas];
  const longest = Math.max(canvas.width, canvas.height);
  // Smooth scaling first: small plate crops and glossy labels lose the data-matrix modules
  // when the browser upscales with nearest-neighbor only. Keep nearest as a second pass.
  for (const smooth of [true, false]) {
    for (const target of [1400, 1600, 1800]) {
      if (longest === target) continue;
      const scale = target / longest;
      const up = document.createElement("canvas");
      up.width = Math.max(1, Math.round(canvas.width * scale));
      up.height = Math.max(1, Math.round(canvas.height * scale));
      const ctx = up.getContext("2d");
      if (!ctx) continue;
      ctx.imageSmoothingEnabled = smooth;
      if (smooth) ctx.imageSmoothingQuality = "high";
      ctx.drawImage(canvas, 0, 0, up.width, up.height);
      variants.push(up);
    }
  }
  for (const variant of variants) {
    for (const degrees of rotations) {
      throwIfAborted(signal);
      const rotated = rotateCanvas(variant, degrees);
      const found = await Promise.race([
        scanWithWorker(canvasToImageData(rotated)),
        new Promise<string[]>((_, reject) => {
          if (!signal) return;
          const onAbort = () => {
            const error = new Error("VIN read aborted");
            error.name = "AbortError";
            reject(error);
          };
          if (signal.aborted) onAbort();
          else signal.addEventListener("abort", onAbort, { once: true });
        }),
      ]);
      throwIfAborted(signal);
      texts.push(...found);
      if (found.some((text) => extractVinFromPayload(text)?.checkDigitOk)) return texts;
    }
  }
  return texts;
}

/**
 * Decode VIN from barcode / QR / Data Matrix on a plate sticker.
 * Tries horizontal and vertical orientations.
 */
export async function decodeVinFromBarcode(
  source: File | Blob | HTMLCanvasElement | HTMLImageElement,
  signal?: AbortSignal,
): Promise<string | null> {
  if (typeof window === "undefined") return null;
  try {
    throwIfAborted(signal);
    let canvas: HTMLCanvasElement;
    if (source instanceof HTMLCanvasElement) canvas = source;
    else if (source instanceof HTMLImageElement) {
      canvas = document.createElement("canvas");
      canvas.width = source.naturalWidth || source.width;
      canvas.height = source.naturalHeight || source.height;
      canvas.getContext("2d")?.drawImage(source, 0, 0);
    } else {
      canvas = await loadVinImage(source);
    }
    const payloads = await decodeVinPayloadsFromCanvas(canvas, signal);
    return bestVinFromPayloads(payloads)?.vin ?? null;
  } catch (error) {
    if (signal?.aborted || (error instanceof Error && error.name === "AbortError")) throw error;
    return null;
  }
}

export function stopVinBarcodeWorker() {
  worker?.terminate();
  worker = null;
  pending.clear();
}
