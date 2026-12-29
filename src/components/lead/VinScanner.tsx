"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Camera, ImagePlus, Loader2, X, Zap } from "lucide-react";
import { areaInFrame, closeLanes, grab, openLanes, readStill, wholeOf, type Area, type Lane, type Lanes } from "@/lib/scan/lanes";
import type { ScanResult } from "@/lib/scan/vote";
import { loadVinImage } from "@/lib/vinImage";

export type VinScanOutcome = {
  vin: string;
  method: "barcode" | "ocr";
  /** The check digit and year code are right, and live text was read the same way in more than one frame. */
  verified: boolean;
  corrected: boolean;
  candidates: string[];
  cropDataUrl?: string;
};

type Props = {
  open: boolean;
  onClose: () => void;
  onDetected: (result: VinScanOutcome) => void;
};

type Caps = MediaTrackCapabilities & { torch?: boolean; zoom?: { min: number; max: number }; focusMode?: string[] };

const tune = (track: MediaStreamTrack, set: object) =>
  track.applyConstraints({ advanced: [set as MediaTrackConstraintSet] }).catch(() => undefined);
const pause = (ms: number) => new Promise((r) => setTimeout(r, ms));

export function VinScanner({ open, onClose, onDetected }: Props) {
  return open ? <ScannerDialog onClose={onClose} onDetected={onDetected} /> : null;
}

function ScannerDialog({ onClose, onDetected }: Omit<Props, "open">) {
  const dialog = useRef<HTMLDialogElement>(null);
  const video = useRef<HTMLVideoElement>(null);
  const frame = useRef<HTMLDivElement>(null);
  const stream = useRef<MediaStream | null>(null);
  const lanes = useRef<Lanes | null>(null);
  const report = useRef(onDetected);
  const run = useRef(0);
  const [phase, setPhase] = useState<"starting" | "live" | "photo" | "off">("starting");
  const [note, setNote] = useState("Starting the camera…");
  const [torch, setTorch] = useState<boolean | null>(null);
  const [zoom, setZoom] = useState<{ now: number; steps: number[] } | null>(null);

  // The parent may re-render while scanning. That must not restart the camera.
  useEffect(() => {
    report.current = onDetected;
  }, [onDetected]);

  const stopCamera = useCallback(() => {
    run.current++;
    stream.current?.getTracks().forEach((t) => t.stop());
    stream.current = null;
    setTorch(null);
    setZoom(null);
  }, []);

  const finish = useCallback(
    (r: ScanResult, picture?: HTMLCanvasElement) => {
      stopCamera();
      navigator.vibrate?.(80);
      report.current({
        vin: r.vin,
        method: r.method === "barcode" ? "barcode" : "ocr",
        verified: r.verified,
        corrected: !r.verified,
        candidates: [r.vin],
        cropDataUrl: r.verified ? undefined : picture?.toDataURL("image/jpeg", 0.8),
      });
    },
    [stopCamera],
  );

  const start = useCallback(async () => {
    stopCamera();
    const mine = run.current;
    const alive = () => run.current === mine;
    setPhase("starting");
    setNote("Starting the camera…");
    const fail = (text: string) => {
      if (!alive()) return;
      stopCamera();
      setPhase("off");
      setNote(text);
    };
    if (!window.isSecureContext || !navigator.mediaDevices?.getUserMedia) {
      return fail("Live scanning needs a secure (https) page. Take a photo of the VIN instead.");
    }
    try {
      const s = await navigator.mediaDevices.getUserMedia({
        audio: false,
        video: { facingMode: { ideal: "environment" }, width: { ideal: 2560 }, height: { ideal: 1440 } },
      });
      if (!alive()) return s.getTracks().forEach((t) => t.stop());
      stream.current = s;
      const el = video.current!;
      el.srcObject = s;
      await el.play();
      const track = s.getVideoTracks()[0];
      const caps = (track.getCapabilities?.() || {}) as Caps;
      if (caps.focusMode?.includes("continuous")) await tune(track, { focusMode: "continuous" });
      if (caps.torch) setTorch(false);
      if (caps.zoom && caps.zoom.max >= 2) {
        // Phones cannot focus very close. A little zoom lets people hold back and stay sharp.
        await tune(track, { zoom: 2 });
        setZoom({ now: 2, steps: [1, 2, 3].filter((z) => z >= caps.zoom!.min && z <= caps.zoom!.max) });
      }
    } catch (err) {
      const name = err instanceof DOMException ? err.name : "";
      return fail(
        name === "NotAllowedError"
          ? "Camera access is blocked. Allow it in your browser settings, or take a photo instead."
          : "The camera did not start. Take a photo of the VIN instead.",
      );
    }
    if (!alive()) return;
    setPhase("live");
    setNote("Fit the VIN, barcode or QR code inside the frame.");

    const { code, text } = lanes.current!;
    const area = (grow: number) => {
      const v = video.current;
      if (!v || v.readyState < 2 || !v.videoWidth || !frame.current) return null;
      return areaInFrame(v, v.getBoundingClientRect(), frame.current.getBoundingClientRect(), grow);
    };
    const watch = async (lane: Lane, look: (turn: number) => { a: Area | null; max: number }) => {
      if (!(await lane.ready)) return;
      const canvas = document.createElement("canvas");
      for (let turn = 0; alive(); turn++) {
        const { a, max } = look(turn);
        if (!a) {
          await pause(80);
          continue;
        }
        const { result, seen } = await lane.ask("live", grab(canvas, video.current!, a, max));
        if (!alive()) return;
        if (result) return finish(result, canvas);
        if (seen) setNote("Reading the VIN. Hold still…");
        await pause(30);
      }
    };
    void watch(code, (turn) => ({ a: area(turn % 2 ? 0.35 : 0.08), max: turn % 4 === 3 ? 700 : 1600 }));
    void watch(text, () => ({ a: area(0.1), max: 1600 }));
    setTimeout(() => {
      if (alive()) setNote("Not reading? Tilt to avoid glare, move back if it is blurry, or press the round button.");
    }, 9000);
  }, [finish, stopCamera]);

  useEffect(() => {
    const el = dialog.current!;
    el.showModal();
    const opened = openLanes();
    lanes.current = opened;
    // eslint-disable-next-line react-hooks/set-state-in-effect -- the camera starts when the scanner opens
    void start();
    const hide = () => {
      if (!document.hidden || !stream.current) return;
      stopCamera();
      setPhase("off");
      setNote("The camera is paused.");
    };
    document.addEventListener("visibilitychange", hide);
    return () => {
      document.removeEventListener("visibilitychange", hide);
      stopCamera();
      closeLanes(opened);
      el.close();
    };
  }, [start, stopCamera]);

  async function read(picture: HTMLCanvasElement, areas?: Area[]) {
    const mine = run.current;
    setPhase("photo");
    setNote("Reading the photo…");
    const result = await readStill(lanes.current!, picture, areas);
    if (run.current !== mine) return;
    if (result) return finish(result, picture);
    setPhase("off");
    setNote("No VIN found in that photo. Get closer, avoid glare, and keep all 17 characters in view.");
  }

  async function shutter() {
    const v = video.current!;
    const near = areaInFrame(v, v.getBoundingClientRect(), frame.current!.getBoundingClientRect(), 0.15);
    const still = document.createElement("canvas");
    grab(still, v, { x: 0, y: 0, w: v.videoWidth, h: v.videoHeight }, 4000);
    stopCamera();
    await read(still, [near, wholeOf(still)]);
  }

  async function fromFile(input: HTMLInputElement) {
    const file = input.files?.[0];
    input.value = "";
    if (!file) return;
    stopCamera();
    const mine = run.current;
    setPhase("photo");
    setNote("Opening the photo…");
    const picture = await loadVinImage(file).catch(() => null);
    if (run.current !== mine) return;
    if (picture) return read(picture);
    setPhase("off");
    setNote("That photo could not be opened. Try another image or type the VIN.");
  }

  const track = () => stream.current?.getVideoTracks()[0];
  const live = phase === "live" || phase === "starting";
  const tool = "inline-flex min-h-11 items-center gap-2 rounded-lg border border-white/70 px-4 text-sm font-bold";
  const side = "relative inline-flex min-h-12 cursor-pointer items-center justify-center gap-2 text-base font-bold underline underline-offset-4";
  const fileInput = "absolute inset-0 w-full cursor-pointer opacity-0";

  return (
    <dialog
      ref={dialog}
      data-chat-keep-open
      data-vin-scanner
      aria-label="Scan VIN"
      onCancel={(e) => {
        e.preventDefault();
        onClose();
      }}
      className="m-0 hidden h-dvh max-h-none w-screen max-w-none flex-col justify-between overflow-hidden border-0 bg-navy-950 p-0 text-white open:flex"
    >
      <video ref={video} muted playsInline autoPlay hidden={!live} className="absolute inset-0 h-full w-full object-cover" />
      <div className="relative z-10 flex items-center justify-between bg-navy-950/80 px-4 pb-2 pt-[calc(0.5rem+env(safe-area-inset-top))]">
        <p className="text-base font-extrabold">Scan VIN</p>
        <button type="button" onClick={onClose} aria-label="Close VIN scanner" className="inline-flex h-12 w-12 items-center justify-center rounded-xl hover:bg-white/10">
          <X className="h-6 w-6" />
        </button>
      </div>
      {live ? (
        <div
          ref={frame}
          className="relative z-0 m-auto h-[clamp(130px,25dvh,240px)] w-[min(92vw,760px)] rounded-2xl border-[3px] border-signal shadow-[0_0_0_200vmax_rgb(0_0_0/0.45)]"
        />
      ) : null}
      <div className="relative z-10 bg-navy-950/85 px-5 pb-[calc(1.1rem+env(safe-area-inset-bottom))] pt-3 text-center">
        <p role="status" className="grid min-h-12 place-items-center text-base font-semibold">
          {note}
        </p>
        <div className="mt-1 flex min-h-11 justify-center gap-3">
          {live && zoom ? (
            <button
              type="button"
              className={tool}
              onClick={() => {
                const now = zoom.steps[(zoom.steps.indexOf(zoom.now) + 1) % zoom.steps.length];
                const t = track();
                if (t) void tune(t, { zoom: now });
                setZoom({ ...zoom, now });
              }}
            >
              Zoom {zoom.now}×
            </button>
          ) : null}
          {live && torch !== null ? (
            <button
              type="button"
              className={tool}
              aria-pressed={torch}
              onClick={() => {
                const t = track();
                if (t) void tune(t, { torch: !torch });
                setTorch(!torch);
              }}
            >
              <Zap className="h-4 w-4" />
              {torch ? "Torch off" : "Torch on"}
            </button>
          ) : null}
          {phase === "off" ? (
            <button type="button" className={tool} onClick={() => void start()}>
              Try live scan
            </button>
          ) : null}
        </div>
        <div className="mt-3 grid min-h-[5.25rem] grid-cols-[1fr_auto_1fr] items-center gap-2">
          <label className={side}>
            <ImagePlus className="h-5 w-5" />
            Upload
            <input type="file" accept="image/*,.heic,.heif" className={fileInput} onChange={(e) => void fromFile(e.target)} />
          </label>
          {phase === "live" ? (
            <button
              type="button"
              aria-label="Take the picture"
              onClick={() => void shutter()}
              className="h-[4.75rem] w-[4.75rem] rounded-full border-[5px] border-navy-950 bg-white ring-4 ring-white"
            />
          ) : phase === "off" ? (
            <label className="btn-primary relative cursor-pointer">
              <Camera className="h-5 w-5" />
              Take a photo
              <input type="file" accept="image/*,.heic,.heif" capture="environment" className={fileInput} onChange={(e) => void fromFile(e.target)} />
            </label>
          ) : (
            <Loader2 className="h-11 w-11 animate-spin" aria-hidden="true" />
          )}
          <button type="button" className={side} onClick={onClose}>
            Type it
          </button>
        </div>
      </div>
    </dialog>
  );
}
