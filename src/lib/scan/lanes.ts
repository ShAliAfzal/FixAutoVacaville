import type { ScanReply, ScanRequest } from "@/workers/vinScan.worker";
import type { ScanResult } from "./vote";

export type Look = { result: ScanResult | null; seen: string };
export type Lane = {
  ready: Promise<boolean>;
  ask: (type: "live" | "photo", image: ImageData) => Promise<Look>;
  close: () => void;
};
/** Barcodes and text run in separate workers, so slow text reading never holds up a barcode. */
export type Lanes = { code: Lane; text: Lane };

function openLane(role: "code" | "text"): Lane {
  const worker = new Worker(new URL("../../workers/vinScan.worker.ts", import.meta.url), { type: "module" });
  const waiting = new Map<number, (v: Look) => void>();
  let id = 0;
  let setReady: (ok: boolean) => void;
  const ready = new Promise<boolean>((r) => (setReady = r));
  const drop = () => {
    setReady(false);
    waiting.forEach((done) => done({ result: null, seen: "" }));
    waiting.clear();
  };
  worker.onmessage = ({ data }: MessageEvent<ScanReply>) => {
    if ("ready" in data) return setReady(data.ready);
    waiting.get(data.id)?.(data);
    waiting.delete(data.id);
  };
  worker.onerror = drop;
  const post = (m: ScanRequest, transfer: Transferable[] = []) => worker.postMessage(m, transfer);
  post({ type: "init", role, base: new URL("/scan/", location.href).href });
  return {
    ready,
    ask: (type, image) =>
      new Promise((done) => {
        waiting.set(++id, done);
        post({ type, id, image }, [image.data.buffer]);
      }),
    close: () => {
      worker.terminate();
      drop();
    },
  };
}

export const openLanes = (): Lanes => ({ code: openLane("code"), text: openLane("text") });
export const closeLanes = (l: Lanes) => {
  l.code.close();
  l.text.close();
};

export type Area = { x: number; y: number; w: number; h: number };

/** Copies part of a picture, scaled down only when it is larger than needed. */
export function grab(canvas: HTMLCanvasElement, src: HTMLVideoElement | HTMLCanvasElement, a: Area, max: number) {
  const k = Math.min(1, max / Math.max(a.w, a.h));
  canvas.width = Math.max(1, Math.round(a.w * k));
  canvas.height = Math.max(1, Math.round(a.h * k));
  const ctx = canvas.getContext("2d", { willReadFrequently: true });
  if (!ctx) throw new Error("canvas_unavailable");
  ctx.fillStyle = "#fff"; // transparent pictures would turn black
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.drawImage(src, a.x, a.y, a.w, a.h, 0, 0, canvas.width, canvas.height);
  return ctx.getImageData(0, 0, canvas.width, canvas.height);
}

type Rect = { left: number; top: number; width: number; height: number };

/** The part of the video that is really inside the frame drawn on screen (the video uses object-fit: cover). */
export function areaInFrame(video: { videoWidth: number; videoHeight: number }, view: Rect, frame: Rect, grow = 0): Area {
  const k = Math.max(view.width / video.videoWidth, view.height / video.videoHeight);
  const left = (video.videoWidth * k - view.width) / 2;
  const top = (video.videoHeight * k - view.height) / 2;
  const gx = frame.width * grow;
  const gy = frame.height * grow;
  const x = Math.max(0, (frame.left - view.left - gx + left) / k);
  const y = Math.max(0, (frame.top - view.top - gy + top) / k);
  return {
    x,
    y,
    w: Math.min(video.videoWidth - x, (frame.width + gx * 2) / k),
    h: Math.min(video.videoHeight - y, (frame.height + gy * 2) / k),
  };
}

export const wholeOf = (c: HTMLCanvasElement): Area => ({ x: 0, y: 0, w: c.width, h: c.height });

/** A still picture gets a slower, deeper look than a video frame. */
export async function readStill(lanes: Lanes, source: HTMLCanvasElement, areas = [wholeOf(source)]): Promise<ScanResult | null> {
  const canvas = document.createElement("canvas");
  let doubtful: ScanResult | null = null;
  for (const a of areas) {
    for (const max of [2400, 1200]) {
      if (!(await lanes.code.ready)) break;
      const { result } = await lanes.code.ask("photo", grab(canvas, source, a, max));
      if (result?.verified) return result;
      doubtful ??= result;
    }
    if (await lanes.text.ready) {
      const { result } = await lanes.text.ask("photo", grab(canvas, source, a, 2400));
      if (result?.verified) return result;
      doubtful ??= result;
    }
  }
  return doubtful;
}
