"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Camera, ImagePlus, Loader2, X, Zap } from "lucide-react";
import { decodeVinPayloadsFromCanvas } from "@/lib/vinBarcode";
import { extractVinFromPayload } from "@/lib/vinPayload";
import { isVinReadAbort, recognizeVinFromImage } from "@/lib/vinOcr";
import { loadVinImage } from "@/lib/vinImage";
import { isValidVinFormat, isValidYearCode, ocrVinCandidates } from "@/lib/vin";

export type VinScanOutcome = {
  vin: string;
  method: "barcode" | "ocr";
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

type Phase = "tip" | "scan" | "fallback";

export function VinScanner({ open, onClose, onDetected }: Props) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);
  const photoRef = useRef<HTMLInputElement>(null);
  const loopRef = useRef<number>(0);
  const fallbackTimerRef = useRef<number>(0);
  const busyRef = useRef(false);
  const ocrHitsRef = useRef<string[]>([]);
  const startedAtRef = useRef(0);
  const attachGenRef = useRef(0);
  const scanFrameRef = useRef<() => Promise<void>>(async () => undefined);

  const [phase, setPhase] = useState<Phase>("tip");
  const [cameraLive, setCameraLive] = useState(false);
  const [error, setError] = useState("");
  const [torchOn, setTorchOn] = useState(false);
  const [torchOk, setTorchOk] = useState(false);
  const [zoom, setZoom] = useState(1);
  const [zoomRange, setZoomRange] = useState<{ min: number; max: number } | null>(null);
  const [status, setStatus] = useState("Point the camera at the VIN.");
  const [processing, setProcessing] = useState(false);

  const stopCamera = useCallback(() => {
    attachGenRef.current += 1;
    if (loopRef.current) window.clearTimeout(loopRef.current);
    loopRef.current = 0;
    if (fallbackTimerRef.current) window.clearTimeout(fallbackTimerRef.current);
    fallbackTimerRef.current = 0;
    streamRef.current?.getTracks().forEach((track) => track.stop());
    streamRef.current = null;
    if (videoRef.current) videoRef.current.srcObject = null;
    setCameraLive(false);
  }, []);

  const close = useCallback(() => {
    stopCamera();
    setPhase("tip");
    setError("");
    setProcessing(false);
    ocrHitsRef.current = [];
    onClose();
  }, [onClose, stopCamera]);

  useEffect(() => {
    if (!open) stopCamera();
    return () => stopCamera();
  }, [open, stopCamera]);

  useEffect(() => {
    if (!open) return;
    const onHide = () => {
      if (document.visibilityState === "hidden") stopCamera();
    };
    const onPageHide = () => stopCamera();
    document.addEventListener("visibilitychange", onHide);
    window.addEventListener("pagehide", onPageHide);
    return () => {
      document.removeEventListener("visibilitychange", onHide);
      window.removeEventListener("pagehide", onPageHide);
    };
  }, [open, stopCamera]);

  const finish = useCallback(
    (result: VinScanOutcome) => {
      stopCamera();
      onDetected(result);
    },
    [onDetected, stopCamera],
  );

  const considerPayloads = useCallback(
    (payloads: string[]) => {
      for (const payload of payloads) {
        const hit = extractVinFromPayload(payload);
        if (!hit) continue;
        const verified = hit.checkDigitOk && hit.yearCodeOk;
        finish({
          vin: hit.vin,
          method: "barcode",
          verified,
          corrected: false,
          candidates: [hit.vin],
        });
        return true;
      }
      return false;
    },
    [finish],
  );

  const scanFrame = useCallback(async () => {
    const video = videoRef.current;
    const canvas = canvasRef.current;
    if (!video || !canvas || video.readyState < 2 || busyRef.current) return;
    busyRef.current = true;
    try {
      const w = video.videoWidth;
      const h = video.videoHeight;
      if (!w || !h) return;
      canvas.width = w;
      canvas.height = h;
      const ctx = canvas.getContext("2d");
      if (!ctx) return;
      ctx.drawImage(video, 0, 0, w, h);
      const payloads = await decodeVinPayloadsFromCanvas(canvas);
      if (considerPayloads(payloads)) return;

      const elapsed = Date.now() - startedAtRef.current;
      if (elapsed > 2500) {
        let ocr;
        try {
          ocr = await recognizeVinFromImage(canvas);
        } catch (error) {
          if (!isVinReadAbort(error)) throw error;
          ocrHitsRef.current = [];
          if (Date.now() - startedAtRef.current >= 10000) {
            setPhase("fallback");
            setStatus("VIN reading stopped after 15 seconds. Take a photo, upload an image, or enter the VIN manually.");
          }
          return;
        }
        if (ocr.vin) {
          const prev = ocrHitsRef.current;
          const next = prev[prev.length - 1] === ocr.vin ? [...prev, ocr.vin] : [ocr.vin];
          ocrHitsRef.current = next;
          if (next.length >= 2) {
            const candidates = ocr.candidates.length ? ocr.candidates : ocrVinCandidates(ocr.vin);
            finish({
              vin: ocr.vin,
              method: "ocr",
              verified: false,
              corrected: ocr.corrected || candidates.length > 1,
              candidates: candidates.length ? candidates : [ocr.vin],
              cropDataUrl: ocr.cropDataUrl,
            });
            return;
          }
        } else {
          ocrHitsRef.current = [];
        }
      }

      if (Date.now() - startedAtRef.current >= 10000) {
        setPhase("fallback");
        setStatus("Still scanning. Take a photo, upload an image, or enter the VIN manually.");
      }
    } finally {
      busyRef.current = false;
    }
  }, [considerPayloads, finish]);

  scanFrameRef.current = scanFrame;

  const startCamera = useCallback(async () => {
    setError("");
    if (!window.isSecureContext) {
      setError("VIN scanning needs a secure HTTPS connection. You can still type the VIN.");
      return;
    }
    if (!navigator.mediaDevices?.getUserMedia) {
      setError("This browser cannot open the camera. Upload a photo or type the VIN.");
      return;
    }
    try {
      stopCamera();
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: false,
        video: {
          facingMode: { ideal: "environment" },
          width: { ideal: 1920 },
          height: { ideal: 1080 },
        },
      });
      streamRef.current = stream;
      const track = stream.getVideoTracks()[0];
      const caps = track.getCapabilities?.() as MediaTrackCapabilities & {
        torch?: boolean;
        zoom?: { min: number; max: number };
        focusMode?: string[];
      };
      const advanced: MediaTrackConstraintSet[] = [];
      if (caps?.focusMode?.includes("continuous")) {
        advanced.push({ focusMode: "continuous" } as MediaTrackConstraintSet);
      }
      if (advanced.length) {
        await track.applyConstraints({ advanced }).catch(() => undefined);
      }
      setTorchOk(Boolean(caps?.torch));
      if (caps?.zoom && caps.zoom.max > caps.zoom.min) {
        setZoomRange({ min: caps.zoom.min, max: caps.zoom.max });
        setZoom(caps.zoom.min);
      } else {
        setZoomRange(null);
      }
      startedAtRef.current = Date.now();
      setCameraLive(true);
      setPhase("scan");
      setStatus("Hold steady. Scanning barcode, QR, and printed VIN.");
    } catch (err) {
      const name = err instanceof DOMException ? err.name : "";
      if (name === "NotAllowedError" || name === "PermissionDeniedError") {
        setError("Camera permission was denied. Allow the camera, upload a photo, or type the VIN.");
      } else if (name === "NotFoundError" || name === "OverconstrainedError") {
        setError("No camera was found. Upload a photo or type the VIN.");
      } else {
        setError("The camera could not start. Upload a photo or type the VIN.");
      }
    }
  }, [stopCamera]);

  useEffect(() => {
    if (!open || !cameraLive) return;

    const gen = attachGenRef.current;
    let cancelled = false;
    let mountTries = 0;
    fallbackTimerRef.current = window.setTimeout(() => {
      if (cancelled || attachGenRef.current !== gen) return;
      setPhase("fallback");
      setStatus("Still scanning. Take a photo, upload an image, or enter the VIN manually.");
    }, 10000);

    const attach = async () => {
      const video = videoRef.current;
      const stream = streamRef.current;
      if (!video || !stream) {
        if (!cancelled && mountTries < 20) {
          mountTries += 1;
          loopRef.current = window.setTimeout(() => void attach(), 50);
        }
        return;
      }
      video.srcObject = stream;
      video.muted = true;
      video.setAttribute("playsinline", "true");
      try {
        await video.play();
      } catch {
        if (!cancelled && attachGenRef.current === gen) {
          setStatus("The camera preview could not start. Take a photo, upload an image, or enter the VIN manually.");
          setPhase("fallback");
        }
        return;
      }
      if (cancelled || attachGenRef.current !== gen) return;

      const tick = () => {
        void scanFrameRef.current().finally(() => {
          if (!cancelled && streamRef.current && attachGenRef.current === gen) {
            loopRef.current = window.setTimeout(tick, 280);
          }
        });
      };
      loopRef.current = window.setTimeout(tick, 300);
    };

    void attach();
    return () => {
      cancelled = true;
      if (loopRef.current) window.clearTimeout(loopRef.current);
      loopRef.current = 0;
      if (fallbackTimerRef.current) window.clearTimeout(fallbackTimerRef.current);
      fallbackTimerRef.current = 0;
    };
  }, [cameraLive, open]);

  async function processFile(file: File) {
    setProcessing(true);
    setStatus("Reading the full-resolution photo…");
    try {
      const canvas = await loadVinImage(file);
      const payloads = await decodeVinPayloadsFromCanvas(canvas);
      if (considerPayloads(payloads)) return;
      const ocr = await recognizeVinFromImage(canvas, { guide: false });
      if (ocr.vin && isValidVinFormat(ocr.vin)) {
        finish({
          vin: ocr.vin,
          method: ocr.method === "barcode" ? "barcode" : "ocr",
          verified: ocr.method === "barcode" && ocr.checkDigitOk && isValidYearCode(ocr.vin),
          corrected: ocr.corrected || ocr.candidates.length > 1,
          candidates: ocr.candidates.length ? ocr.candidates : [ocr.vin],
          cropDataUrl: ocr.cropDataUrl,
        });
        return;
      }
      setStatus("No 17-character VIN found. Retake the photo, upload another image, or enter the VIN manually.");
      setPhase("fallback");
    } catch (error) {
      if (isVinReadAbort(error)) {
        setStatus("VIN reading stopped after 15 seconds. Take a photo, upload an image, or enter the VIN manually.");
        setPhase("fallback");
        return;
      }
      setStatus("That photo could not be read. Try another image or type the VIN.");
    } finally {
      setProcessing(false);
    }
  }

  async function toggleTorch() {
    const track = streamRef.current?.getVideoTracks()[0];
    if (!track) return;
    const next = !torchOn;
    try {
      await track.applyConstraints({ advanced: [{ torch: next } as MediaTrackConstraintSet] });
      setTorchOn(next);
    } catch {
      setTorchOk(false);
    }
  }

  async function onZoom(value: number) {
    setZoom(value);
    const track = streamRef.current?.getVideoTracks()[0];
    if (!track) return;
    await track.applyConstraints({ advanced: [{ zoom: value } as MediaTrackConstraintSet] }).catch(() => undefined);
  }

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-[90] flex items-end justify-center bg-navy-950/70 p-3 sm:items-center"
      data-chat-keep-open
      data-vin-scanner
      role="dialog"
      aria-modal="true"
      aria-label="Scan VIN"
    >
      <div className="flex max-h-[100dvh] w-full max-w-lg flex-col overflow-hidden rounded-3xl bg-paper shadow-lift">
        <div className="flex items-center justify-between bg-navy-950 px-4 py-3 text-white">
          <p className="text-sm font-extrabold">Scan VIN</p>
          <button
            type="button"
            onClick={close}
            className="inline-flex h-11 w-11 items-center justify-center rounded-xl hover:bg-white/10"
            aria-label="Close VIN scanner"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="space-y-4 overflow-y-auto p-4">
          {phase === "tip" ? (
            <>
              <p className="text-sm leading-relaxed text-slate-700">
                The VIN is usually in one of two places:
              </p>
              <ul className="list-disc space-y-2 pl-5 text-sm text-slate-700">
                <li>Driver-side door jamb label. This is best, and it often has a barcode.</li>
                <li>Driver-side dashboard, seen through the windshield.</li>
              </ul>
              {error ? (
                <p className="rounded-xl border border-amber-200 bg-amber-50 px-3 py-2 text-sm text-amber-950" role="alert">
                  {error}
                </p>
              ) : null}
              <button type="button" className="btn-primary w-full" onClick={() => void startCamera()}>
                <Camera className="h-4 w-4" />
                Open camera
              </button>
              <button type="button" className="btn-ghost-dark w-full" onClick={close}>
                Enter manually
              </button>
            </>
          ) : (
            <>
              <div className="relative overflow-hidden rounded-2xl bg-black">
                <video ref={videoRef} className="aspect-[4/3] w-full object-contain" muted playsInline autoPlay />
                <div className="pointer-events-none absolute inset-x-[6%] top-[28%] h-[44%] rounded-xl border-2 border-signal/90" />
              </div>
              <canvas ref={canvasRef} className="hidden" />
              <p className="text-sm text-slate-700" role="status">
                {processing ? "Reading photo…" : status}
              </p>
              <div className="flex flex-wrap gap-2">
                {torchOk ? (
                  <button type="button" className="btn-ghost-dark" onClick={() => void toggleTorch()}>
                    <Zap className="h-4 w-4" />
                    {torchOn ? "Torch off" : "Torch on"}
                  </button>
                ) : null}
                {zoomRange ? (
                  <label className="flex min-w-[10rem] flex-1 items-center gap-2 text-xs font-semibold text-navy-900">
                    Zoom
                    <input
                      type="range"
                      min={zoomRange.min}
                      max={zoomRange.max}
                      step="0.1"
                      value={zoom}
                      onChange={(e) => void onZoom(Number(e.target.value))}
                      className="w-full"
                    />
                  </label>
                ) : null}
              </div>
              {phase === "fallback" ? (
                <div className="grid gap-2 sm:grid-cols-3">
                  <button type="button" className="btn-primary" onClick={() => photoRef.current?.click()}>
                    Take photo
                  </button>
                  <button type="button" className="btn-ghost-dark" onClick={() => fileRef.current?.click()}>
                    <ImagePlus className="h-4 w-4" />
                    Upload image
                  </button>
                  <button type="button" className="btn-ghost-dark" onClick={close}>
                    Enter manually
                  </button>
                </div>
              ) : null}
              {processing ? (
                <p className="flex items-center gap-2 text-sm font-semibold text-navy-900">
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Processing full-resolution image
                </p>
              ) : null}
            </>
          )}
        </div>
        <input
          ref={photoRef}
          type="file"
          accept="image/*,.heic,.heif"
          capture="environment"
          className="hidden"
          onChange={(e) => {
            const file = e.target.files?.[0];
            e.target.value = "";
            if (file) void processFile(file);
          }}
        />
        <input
          ref={fileRef}
          type="file"
          accept="image/*,.heic,.heif"
          className="hidden"
          onChange={(e) => {
            const file = e.target.files?.[0];
            e.target.value = "";
            if (file) void processFile(file);
          }}
        />
      </div>
    </div>
  );
}
