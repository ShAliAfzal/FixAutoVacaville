"use client";

import {
  useCallback,
  useEffect,
  useId,
  useRef,
  useState,
  type ChangeEvent,
} from "react";
import {
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  ImagePlus,
  Loader2,
  Phone,
  ScanLine,
  Sparkles,
  SwitchCamera,
  X,
} from "lucide-react";
import { CaptureOverlay, type CaptureOverlayId } from "@/components/lead/CarOverlays";
import { TrackedA } from "@/components/ui/TrackedLink";
import { track } from "@/lib/analytics";
import { getAttribution } from "@/lib/tracker";
import { compressImageFile } from "@/lib/imageCompress";
import { business } from "@/lib/site";
import { isValidVinCheckDigit, isValidVinFormat, normalizeVin } from "@/lib/vin";
import { isVinReadAbort, recognizeVinFromImage, VIN_READ_TIMEOUT_MS } from "@/lib/vinOcr";
import { captureStillAsFile } from "@/lib/captureVinStill";
import { VinField } from "@/components/lead/VinField";

type Status = "idle" | "submitting" | "success" | "error";
type Phase = "capture" | "vin" | "contact" | "review";

type ShotDef = {
  id: string;
  label: string;
  short: string;
  hint: string;
  overlay: CaptureOverlayId;
  required: boolean;
};

const SHOTS: ShotDef[] = [
  {
    id: "vin-plate",
    label: "VIN plate",
    short: "VIN",
    hint: "Fill the frame with the dash VIN or door-jamb sticker, then tap the round button. We read the VIN from that photo.",
    overlay: "vin",
    required: true,
  },
  {
    id: "driver-front",
    label: "Driver front corner",
    short: "DF",
    hint: "Stand at the front-left corner. Fit the whole corner inside the sketch.",
    overlay: "driver-front",
    required: true,
  },
  {
    id: "driver-rear",
    label: "Driver rear corner",
    short: "DR",
    hint: "Move to the rear-left. Keep the quarter panel and bumper in frame.",
    overlay: "driver-rear",
    required: true,
  },
  {
    id: "passenger-rear",
    label: "Passenger rear corner",
    short: "PR",
    hint: "Walk to the rear-right. Match the sketch outline.",
    overlay: "passenger-rear",
    required: true,
  },
  {
    id: "passenger-front",
    label: "Passenger front corner",
    short: "PF",
    hint: "Finish the four corners from the front-right.",
    overlay: "passenger-front",
    required: true,
  },
  {
    id: "damage-center",
    label: "Damage: center",
    short: "DC",
    hint: "Shoot the damage straight on. Fill the dashed box.",
    overlay: "damage-center",
    required: true,
  },
  {
    id: "damage-left",
    label: "Damage: left angle",
    short: "DL",
    hint: "Step left and capture the same damage from an angle.",
    overlay: "damage-left",
    required: true,
  },
  {
    id: "damage-right",
    label: "Damage: right angle",
    short: "DRG",
    hint: "Step right for a third angle so we can judge depth.",
    overlay: "damage-right",
    required: true,
  },
];

type CapturedShot = { file: File; previewUrl: string };

async function parseJsonSafe(res: Response): Promise<{ ok?: boolean; error?: string; delivered?: boolean }> {
  const text = await res.text();
  if (!text) {
    throw new Error(
      res.ok
        ? "Empty response from server. Please try again."
        : `Upload failed (${res.status}). Photos may be too large. Try again.`,
    );
  }
  try {
    return JSON.parse(text) as { ok?: boolean; error?: string; delivered?: boolean };
  } catch {
    throw new Error(
      res.status === 413 || text.toLowerCase().includes("entity too large")
        ? "Photos are too large to upload. We’ll compress and you can retry."
        : `Server error (${res.status}). Please call ${business.phone} or try again.`,
    );
  }
}

type GuidedProps = {
  source?: string;
  /**
   * collect = return photos to a parent form (dialog).
   * full = complete estimate submit flow (estimate page).
   */
  mode?: "full" | "collect";
  onCollect?: (result: { files: File[]; vin: string }) => void;
  onRequestClose?: () => void;
};

export function GuidedPhotoCapture({
  source = "guided_photo_estimate",
  mode = "full",
  onCollect,
  onRequestClose,
}: GuidedProps) {
  const collectMode = mode === "collect" && typeof onCollect === "function";
  const uid = useId();
  const rootRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const vinJobRef = useRef(0);
  const vinAbortRef = useRef<AbortController | null>(null);

  const [phase, setPhase] = useState<Phase>("capture");
  const [shotIndex, setShotIndex] = useState(0);
  const [shots, setShots] = useState<Record<string, CapturedShot>>({});
  const [cameraOn, setCameraOn] = useState(false);
  const [cameraError, setCameraError] = useState("");
  const [facingMode, setFacingMode] = useState<"environment" | "user">("environment");
  const [status, setStatus] = useState<Status>("idle");
  const [message, setMessage] = useState("");
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [vin, setVin] = useState("");
  const [vinSource, setVinSource] = useState<"ocr" | "barcode" | "manual" | "">("");
  const [ocrBusy, setOcrBusy] = useState(false);
  const [ocrTimedOut, setOcrTimedOut] = useState(false);
  const [ocrNote, setOcrNote] = useState("");
  const [vinConfirmed, setVinConfirmed] = useState(false);
  const [vinScanPending, setVinScanPending] = useState(false);
  const [vinDecodeLabel, setVinDecodeLabel] = useState("");
  const [vinDecodeReady, setVinDecodeReady] = useState(false);
  const vinRef = useRef(vin);
  const vinSourceRef = useRef(vinSource);
  vinRef.current = vin;
  vinSourceRef.current = vinSource;
  const [ocrSecondConfirm, setOcrSecondConfirm] = useState(false);
  const [capturing, setCapturing] = useState(false);
  /** Page mode: pause camera when user scrolls past guided capture (e.g. to quick form). */
  const [inView, setInView] = useState(true);
  const startedRef = useRef(false);

  const current = SHOTS[shotIndex];
  const capturedCount = Object.keys(shots).length;
  const requiredDone = SHOTS.filter((s) => s.required).every((s) => shots[s.id]);
  const progressPct = Math.round((capturedCount / SHOTS.length) * 100);

  const stopCamera = useCallback(() => {
    streamRef.current?.getTracks().forEach((t) => t.stop());
    streamRef.current = null;
    setCameraOn(false);
  }, []);

  const startCamera = useCallback(async () => {
    setCameraError("");
    if (!navigator.mediaDevices?.getUserMedia) {
      setCameraError("Live camera unavailable here. Use Add photo from your gallery.");
      return;
    }
    try {
      stopCamera();
      const stream = await Promise.race([
        navigator.mediaDevices.getUserMedia({
          audio: false,
          video: {
            facingMode: { ideal: facingMode },
            width: { ideal: 2560 },
            height: { ideal: 1440 },
          },
        }),
        new Promise<never>((_, reject) =>
          setTimeout(() => reject(new Error("camera_timeout")), 8000),
        ),
      ]);
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        await videoRef.current.play();
      }
      setCameraOn(true);
      if (!startedRef.current) {
        startedRef.current = true;
        track("guided_estimate_start", { source });
        track("guided_camera_start", { source, facingMode });
      }
    } catch {
      setCameraError("Camera permission blocked or timed out. Use Add photo for the same guided steps.");
      setCameraOn(false);
    }
  }, [facingMode, source, stopCamera]);

  useEffect(() => () => stopCamera(), [stopCamera]);

  // Pause live camera once the user scrolls to quick request (or past the guided block).
  useEffect(() => {
    if (collectMode) {
      setInView(true);
      return;
    }
    if (phase !== "capture") {
      setInView(false);
      return;
    }
    const el = rootRef.current;
    if (!el) {
      setInView(true);
      return;
    }

    const evaluate = () => {
      const vh = window.innerHeight || 1;
      const g = el.getBoundingClientRect();
      const visiblePx = Math.max(0, Math.min(vh, g.bottom) - Math.max(0, g.top));
      const viewportShare = visiblePx / vh;
      // Guided must still own a solid chunk of the screen, not just a leftover strip.
      const guidedFocused = viewportShare >= 0.42 && g.top < vh * 0.55 && g.bottom > vh * 0.35;

      const quick = document.getElementById("quick-estimate");
      let quickFocused = false;
      if (quick) {
        const q = quick.getBoundingClientRect();
        quickFocused = q.top < vh * 0.72 && q.bottom > vh * 0.12;
      }

      setInView(guidedFocused && !quickFocused);
    };

    evaluate();
    window.addEventListener("scroll", evaluate, { passive: true });
    window.addEventListener("resize", evaluate);

    let io: IntersectionObserver | null = null;
    if (typeof IntersectionObserver !== "undefined") {
      io = new IntersectionObserver(evaluate, {
        threshold: [0, 0.1, 0.25, 0.4, 0.55, 0.7, 0.85, 1],
      });
      io.observe(el);
      const quick = document.getElementById("quick-estimate");
      if (quick) io.observe(quick);
    }

    return () => {
      window.removeEventListener("scroll", evaluate);
      window.removeEventListener("resize", evaluate);
      io?.disconnect();
    };
  }, [collectMode, phase]);

  useEffect(() => {
    if (phase === "capture" && inView) void startCamera();
    else stopCamera();
  }, [phase, facingMode, inView]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    return () => {
      vinAbortRef.current?.abort();
    };
  }, []);

  function storeFile(shotId: string, file: File) {
    setShots((prev) => {
      const old = prev[shotId];
      if (old) URL.revokeObjectURL(old.previewUrl);
      return { ...prev, [shotId]: { file, previewUrl: URL.createObjectURL(file) } };
    });
  }

  function cancelVinRead(clearFields: boolean) {
    vinJobRef.current += 1;
    vinAbortRef.current?.abort();
    vinAbortRef.current = null;
    setOcrBusy(false);
    setOcrTimedOut(false);
    if (clearFields) {
      setVin("");
      setVinSource("");
      setVinConfirmed(false);
      setVinScanPending(false);
      setVinDecodeLabel("");
      setVinDecodeReady(false);
      setOcrSecondConfirm(false);
      setOcrNote("");
      setMessage("");
      setStatus("idle");
    }
  }

  function retakeVinPhoto() {
    cancelVinRead(true);
    setShotIndex(0);
    setPhase("capture");
  }

  async function processVinImage(file: File) {
    vinAbortRef.current?.abort();
    const job = ++vinJobRef.current;
    const controller = new AbortController();
    vinAbortRef.current = controller;
    const keepManual = Boolean(vin && isValidVinFormat(vin) && vinSource === "manual");
    setOcrBusy(true);
    setOcrTimedOut(false);
    setOcrNote("Reading the VIN from this photo. You can type the VIN while we read.");
    setMessage("");
    setStatus("idle");
    if (!keepManual) {
      setVin("");
      setVinSource("");
      setVinConfirmed(false);
      setVinScanPending(false);
      setVinDecodeLabel("");
      setVinDecodeReady(false);
      setOcrSecondConfirm(false);
    }
    setPhase("vin");
    const timeoutId = window.setTimeout(() => controller.abort(), VIN_READ_TIMEOUT_MS);
    try {
      const result = await recognizeVinFromImage(file, { signal: controller.signal });
      if (job !== vinJobRef.current) return;
      if (
        keepManual ||
        (vinSourceRef.current === "manual" && vinRef.current && isValidVinFormat(vinRef.current))
      ) {
        setOcrNote("Using the VIN you entered. You can edit it below or scan again.");
      } else if (result.vin && isValidVinFormat(result.vin)) {
        setVin(result.vin);
        setVinSource(result.method === "barcode" ? "barcode" : "ocr");
        setVinConfirmed(false);
        setOcrSecondConfirm(false);
        setOcrNote(
          !result.checkDigitOk || result.corrected || result.candidates.length > 1
            ? "Confirm this VIN before continuing. The scan needs a closer look."
            : result.method === "barcode"
              ? "VIN read from barcode / QR. Confirm or edit below."
              : "VIN detected from the plate photo. Confirm or edit below.",
        );
        track("guided_photo_capture", {
          source,
          shot: "vin-plate",
          method: result.method === "barcode" ? "barcode_ok" : "ocr_ok",
          confidence: Math.round(result.confidence),
        });
      } else {
        setVin("");
        setVinSource("manual");
        setOcrNote(
          "No 17-character VIN found from barcode, QR, or plate text. Type the VIN from the dash or driver door jamb.",
        );
        track("guided_photo_capture", {
          source,
          shot: "vin-plate",
          method: "vin_scan_fail",
          confidence: Math.round(result.confidence),
        });
      }
    } catch (error) {
      if (job !== vinJobRef.current) return;
      if (isVinReadAbort(error) || controller.signal.aborted) {
        setOcrTimedOut(true);
        setVinSource((current) => current || "manual");
        setOcrNote("VIN reading took too long. Enter the VIN manually or retake the photo.");
        return;
      }
      setVin("");
      setVinSource("manual");
      setOcrNote("VIN scan unavailable right now. Please enter the VIN manually to continue.");
    } finally {
      window.clearTimeout(timeoutId);
      if (job === vinJobRef.current) setOcrBusy(false);
    }
  }

  async function afterShotStored(shotId: string, file: File) {
    if (shotId === "vin-plate") {
      await processVinImage(file);
      return;
    }
    const idx = SHOTS.findIndex((s) => s.id === shotId);
    if (idx >= 0 && idx < SHOTS.length - 1) setShotIndex(idx + 1);
    else setPhase(collectMode ? "review" : "contact");
  }

  function handPhotosToForm() {
    if (!onCollect) return;
    if (!requiredDone) {
      setStatus("error");
      setMessage("Capture every guided angle so we can write a solid photo estimate.");
      return;
    }
    if (vinScanPending) {
      setStatus("error");
      setMessage("Confirm the scanned VIN before continuing.");
      setPhase("vin");
      return;
    }
    if (!isValidVinFormat(vin)) {
      setStatus("error");
      setMessage("Confirm a valid VIN first, then add the photos to your form.");
      setPhase("vin");
      return;
    }
    const files = SHOTS.map((s) => shots[s.id]?.file).filter(Boolean) as File[];
    stopCamera();
    onCollect({ files, vin: normalizeVin(vin) });
    track("guided_photo_capture", {
      source,
      shot: "collect_to_form",
      method: "dialog_collect",
      photos: files.length,
    });
  }

  async function captureFromVideo() {
    const video = videoRef.current;
    const canvas = canvasRef.current;
    const stream = streamRef.current;
    if (!video || !canvas || !stream || !cameraOn || !current || capturing) return;
    setCapturing(true);
    try {
      let file: File;
      if (current.id === "vin-plate") {
        // Keep the still at photo quality and read it with the same path as an uploaded picture.
        file = await captureStillAsFile(stream, video, "vin-plate.jpg");
      } else {
        const w = video.videoWidth || 1280;
        const h = video.videoHeight || 720;
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext("2d");
        if (!ctx) return;
        ctx.drawImage(video, 0, 0, w, h);
        const blob = await new Promise<Blob | null>((resolve) =>
          canvas.toBlob((b) => resolve(b), "image/jpeg", 0.88),
        );
        if (!blob) return;
        const raw = new File([blob], `${current.id}.jpg`, { type: "image/jpeg" });
        file = await compressImageFile(raw, current.id);
      }
      storeFile(current.id, file);
      track("guided_photo_capture", { source, shot: current.id, method: "camera" });
      await afterShotStored(current.id, file);
    } catch {
      setStatus("error");
      setMessage("That photo could not be taken. Try again, or add a photo from your gallery.");
    } finally {
      setCapturing(false);
    }
  }

  async function onGalleryPick(e: ChangeEvent<HTMLInputElement>) {
    const picked = e.target.files?.[0];
    e.target.value = "";
    if (!picked || !current) return;
    setCapturing(true);
    try {
      const file =
        current.id === "vin-plate" ? picked : await compressImageFile(picked, current.id);
      storeFile(current.id, file);
      track("guided_photo_capture", {
        source,
        shot: current.id,
        method: current.id === "vin-plate" ? "gallery_vin" : "gallery",
      });
      await afterShotStored(current.id, file);
    } finally {
      setCapturing(false);
    }
  }

  function removeShot(id: string) {
    setShots((prev) => {
      const next = { ...prev };
      if (next[id]) URL.revokeObjectURL(next[id].previewUrl);
      delete next[id];
      return next;
    });
  }

  useEffect(() => {
    if (!isValidVinFormat(vin)) {
      setVinDecodeLabel("");
      setVinDecodeReady(false);
      return;
    }
    let cancelled = false;
    setVinDecodeReady(false);
    void fetch("/api/vin/decode", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ vin: normalizeVin(vin) }),
    })
      .then(async (res) => {
        const data = (await res.json()) as { ok?: boolean; label?: string; unavailable?: boolean };
        if (cancelled) return;
        setVinDecodeLabel(data.label ? data.label : "");
        setVinDecodeReady(true);
      })
      .catch(() => {
        if (!cancelled) {
          setVinDecodeLabel("");
          setVinDecodeReady(true);
        }
      });
    return () => {
      cancelled = true;
    };
  }, [vin]);

  function confirmVinAndContinue() {
    const v = normalizeVin(vin);
    if (vinScanPending) {
      setMessage("Confirm the scanned VIN before continuing.");
      setStatus("error");
      return;
    }
    if (!isValidVinFormat(v)) {
      setMessage("Enter a valid 17-character VIN (letters I, O, and Q are never used).");
      setStatus("error");
      return;
    }
    if (!isValidVinCheckDigit(v) && !vinConfirmed) {
      setMessage("Confirm the VIN before continuing. The check digit does not match.");
      setStatus("error");
      return;
    }
    if (vinSource === "ocr" && (!vinDecodeReady || !vinDecodeLabel) && !ocrSecondConfirm) {
      setOcrSecondConfirm(true);
      setMessage(
        "Vehicle lookup could not identify this OCR-read VIN. Check every character, then tap Confirm VIN & continue again only if it is correct.",
      );
      setStatus("error");
      return;
    }
    setVin(v);
    setStatus("idle");
    setMessage("");
    setShotIndex(1);
    setPhase("capture");
  }

  function goContactOrReview() {
    if (vinScanPending) {
      setStatus("error");
      setMessage("Confirm the scanned VIN before continuing.");
      return;
    }
    if (collectMode) {
      setPhase("review");
      return;
    }
    if (!name.trim() || phone.replace(/\D/g, "").length < 10) {
      setPhase("contact");
      return;
    }
    setPhase("review");
  }

  async function submitAll() {
    if (!requiredDone) {
      setStatus("error");
      setMessage("Capture every guided angle so we can write a solid photo estimate.");
      return;
    }
    if (vinScanPending) {
      setStatus("error");
      setMessage("Confirm the scanned VIN before submitting.");
      setPhase("vin");
      return;
    }
    if (!isValidVinFormat(vin)) {
      setStatus("error");
      setMessage("A valid VIN is required before submit.");
      setPhase("vin");
      return;
    }
    if (!isValidVinCheckDigit(vin) && !vinConfirmed) {
      setStatus("error");
      setMessage("Confirm the VIN before submitting. The check digit does not match.");
      setPhase("vin");
      return;
    }
    const digits = phone.replace(/\D/g, "");
    if (!name.trim() || digits.length < 10) {
      setStatus("error");
      setMessage("Add your name and phone so we can call you back.");
      setPhase("contact");
      return;
    }

    setStatus("submitting");
    setMessage("");
    try {
      const attribution = getAttribution();
      const body = new FormData();
      body.set("name", name.trim());
      body.set("phone", phone.trim());
      body.set("vin", normalizeVin(vin));
      body.set(
        "description",
        [
          `VIN: ${normalizeVin(vin)} (${vinSource || "manual"})`,
          `Guided photos: ${capturedCount}`,
          SHOTS.filter((s) => shots[s.id])
            .map((s) => s.label)
            .join(", "),
        ].join("\n"),
      );
      body.set("service", "Photo estimate (guided)");
      body.set("preferredContact", "phone");
      body.set("source", source);
      Object.entries(attribution).forEach(([k, v]) => {
        if (v) body.set(k, String(v));
      });

      for (const s of SHOTS) {
        const shot = shots[s.id];
        if (!shot) continue;
        const compressed = await compressImageFile(shot.file, s.id);
        body.append("photos", compressed, `${s.id}.jpg`);
      }

      const res = await fetch("/api/estimate", { method: "POST", body });
      const json = await parseJsonSafe(res);
      if (!res.ok || !json.ok) throw new Error(json.error || "Unable to submit right now.");

      setStatus("success");
      stopCamera();
      track("estimate_form_submit", {
        source,
        delivered: json.delivered ?? false,
        photos: capturedCount,
        guided: true,
        vinSource: vinSource || "manual",
      });
    } catch (err) {
      setStatus("error");
      setMessage(err instanceof Error ? err.message : "Something went wrong. Please call us.");
      track("estimate_form_error", { reason: "network", source, guided: true });
    }
  }

  const field =
    "w-full rounded-2xl border border-line bg-white px-4 py-3.5 text-[0.95rem] font-medium text-navy-900 outline-none placeholder:text-slate-500 transition focus:border-blue-500 focus:ring-4 focus:ring-blue-500/15";

  if (status === "success") {
    return (
      <div
        className="rounded-[1.75rem] border border-emerald-200 bg-gradient-to-b from-emerald-50 to-white p-7 text-left shadow-lift"
        role="status"
      >
        <div className="flex items-start gap-3">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-500 text-white">
            <CheckCircle2 className="h-6 w-6" aria-hidden="true" />
          </div>
          <div>
            <p className="text-xl font-extrabold text-navy-900">Photos received</p>
            <p className="mt-1.5 text-sm leading-relaxed text-slate-600">
              VIN {normalizeVin(vin)} and your guided set are in. We’ll review during shop hours and
              call you.
            </p>
            <TrackedA
              href={business.phoneHref}
              event="phone_click"
              payload={{ location: source }}
              className="btn-primary mt-5"
            >
              <Phone className="h-4 w-4" aria-hidden="true" />
              Call {business.phone}
            </TrackedA>
          </div>
        </div>
      </div>
    );
  }

  if (phase === "vin") {
    return (
      <div className="overflow-hidden rounded-[1.75rem] border border-white/20 bg-paper shadow-lift ring-1 ring-blue-500/20">
        <div className="bg-gradient-to-br from-navy-950 via-navy-900 to-navy-800 px-5 py-5 text-white sm:px-6">
          <div className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1 text-[0.65rem] font-bold uppercase tracking-[0.16em] text-blue-200">
            <ScanLine className="h-3.5 w-3.5" aria-hidden="true" />
            VIN check
          </div>
          <p className="mt-3 text-xl font-extrabold">
            {ocrBusy
              ? "Reading your VIN"
              : vinSource === "manual" && !vin
                ? "Enter your VIN"
                : "Confirm your VIN"}
          </p>
          <p className="mt-1.5 text-sm text-white/85">
            {ocrBusy ? "Reading the VIN from your photo. You can type it now." : ocrNote}
          </p>
        </div>
        <div className="space-y-4 p-5 sm:p-6">
          {shots["vin-plate"] ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={shots["vin-plate"].previewUrl}
              alt="VIN plate photo"
              className="h-36 w-full rounded-2xl object-cover ring-1 ring-line"
            />
          ) : null}
          {ocrBusy ? (
            <div className="flex items-center gap-3 rounded-2xl bg-mist px-4 py-3 text-sm font-semibold text-navy-900">
              <Loader2 className="h-5 w-5 animate-spin text-blue-600" aria-hidden="true" />
              Reading VIN from the photo…
            </div>
          ) : null}
          {ocrTimedOut ? (
            <p
              className="rounded-xl border border-amber-200 bg-amber-50 px-3 py-2.5 text-sm font-semibold text-amber-950"
              role="status"
            >
              VIN reading took too long. Enter the VIN manually or retake the photo.
            </p>
          ) : null}
          {!ocrBusy && vinSource === "manual" && !vin ? (
            <p
              className="rounded-xl border border-amber-200 bg-amber-50 px-3 py-2.5 text-sm font-semibold text-amber-950"
              role="status"
            >
              No VIN detected in this image. Add it manually below to continue.
            </p>
          ) : null}
          <VinField
            id={`${uid}-vin`}
            value={vin}
            onChange={(next) => {
              setVin(next);
              setVinSource("manual");
            }}
            onConfirmedChange={setVinConfirmed}
            onPendingChange={setVinScanPending}
            label="VIN # *"
            labelClassName="mb-1.5 block text-xs font-bold uppercase tracking-wide text-slate-600"
            inputClassName={`${field} font-mono tracking-[0.18em] uppercase`}
            helpClassName="mt-1.5 text-xs text-slate-600"
            help={
              ocrBusy
                ? "You can type the VIN while the photo is being read."
                : vinSource === "barcode"
                  ? "Read from barcode / QR on your photo. Edit if anything looks off."
                  : vinSource === "ocr"
                    ? "Detected from plate text in your photo. Edit if anything looks off."
                    : "Type the 17-character VIN carefully. Estimators need it for exact parts."
            }
          />
          {status === "error" && message ? (
            <p className="rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-800" role="alert">
              {message}
            </p>
          ) : null}
          <div className="flex flex-col gap-2 sm:flex-row">
            {ocrTimedOut ? (
              <button
                type="button"
                className="btn-primary flex-1"
                onClick={() => {
                  setOcrTimedOut(false);
                  setVinSource("manual");
                  document.getElementById(`${uid}-vin`)?.focus();
                }}
              >
                Enter manually
              </button>
            ) : null}
            <button type="button" className="btn-ghost-dark flex-1" onClick={retakeVinPhoto}>
              {ocrTimedOut ? "Retake photo" : "Retake VIN photo"}
            </button>
            {!ocrTimedOut ? (
              <button type="button" className="btn-primary flex-1" onClick={confirmVinAndContinue}>
                Confirm VIN &amp; continue
                <ChevronRight className="h-4 w-4" aria-hidden="true" />
              </button>
            ) : null}
          </div>
          {vin && isValidVinFormat(vin) && !isValidVinCheckDigit(vin) ? (
            <button
              type="button"
              className="btn-ghost-dark w-full"
              onClick={() => {
                setVinConfirmed(true);
                setMessage("");
                setStatus("idle");
              }}
            >
              VIN is correct, continue anyway
            </button>
          ) : null}
        </div>
      </div>
    );
  }

  if (phase === "contact") {
    return (
      <div className="overflow-hidden rounded-[1.75rem] border border-white/20 bg-paper shadow-lift ring-1 ring-blue-500/20">
        <div className="bg-navy-950 px-5 py-5 text-white sm:px-6">
          <p className="text-[0.68rem] font-bold uppercase tracking-[0.18em] text-blue-300">Almost done</p>
          <p className="mt-2 text-xl font-extrabold">Where should we call?</p>
          <p className="mt-1.5 text-sm text-white/85">
            VIN {normalizeVin(vin)} · {capturedCount}/{SHOTS.length} guided shots
          </p>
        </div>
        <div className="space-y-4 p-5 sm:p-6">
          <div>
            <label className="mb-1.5 block text-xs font-bold uppercase tracking-wide text-slate-600" htmlFor={`${uid}-name`}>
              Your name *
            </label>
            <input
              id={`${uid}-name`}
              className={field}
              autoComplete="name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Jane Smith"
            />
          </div>
          <div>
            <label className="mb-1.5 block text-xs font-bold uppercase tracking-wide text-slate-600" htmlFor={`${uid}-phone`}>
              Phone *
            </label>
            <input
              id={`${uid}-phone`}
              type="tel"
              inputMode="tel"
              autoComplete="tel"
              className={field}
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="(707) 555-0100"
            />
          </div>
          {status === "error" && message ? (
            <p className="rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-800" role="alert">
              {message}
            </p>
          ) : null}
          <div className="flex flex-col gap-2 sm:flex-row">
            <button
              type="button"
              className="btn-ghost-dark flex-1"
              onClick={() => {
                setShotIndex(Math.max(0, SHOTS.length - 1));
                setPhase("capture");
              }}
            >
              <ChevronLeft className="h-4 w-4" aria-hidden="true" />
              Back to photos
            </button>
            <button
              type="button"
              className="btn-primary flex-1"
              onClick={() => {
                const digits = phone.replace(/\D/g, "");
                if (!name.trim() || digits.length < 10) {
                  setStatus("error");
                  setMessage("Add your name and a valid phone number.");
                  return;
                }
                setStatus("idle");
                setMessage("");
                setPhase("review");
              }}
            >
              Review photos
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (phase === "review") {
    return (
      <div className="overflow-hidden rounded-[1.75rem] border border-line bg-paper p-5 text-left shadow-lift sm:p-6">
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="text-xl font-extrabold text-navy-900">Review photos</p>
            <p className="mt-1 text-sm text-slate-600">
              VIN {normalizeVin(vin)}
              {vinSource === "barcode" || vinSource === "ocr" ? " · scanned" : ""} ·{" "}
              {capturedCount} of {SHOTS.length} shots
            </p>
          </div>
          <span className="inline-flex items-center gap-1 rounded-full bg-blue-50 px-2.5 py-1 text-[0.65rem] font-bold uppercase tracking-wide text-blue-700">
            <Sparkles className="h-3 w-3" aria-hidden="true" />
            Guided
          </span>
        </div>
        <ul className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-4">
          {SHOTS.map((s) => {
            const shot = shots[s.id];
            return (
              <li key={s.id} className="group relative overflow-hidden rounded-2xl border border-line bg-mist shadow-sm">
                {shot ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={shot.previewUrl} alt={s.label} className="aspect-[4/3] w-full object-cover" />
                ) : (
                  <div className="flex aspect-[4/3] items-center justify-center text-xs font-semibold text-slate-500">
                    Missing
                  </div>
                )}
                <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-navy-950/90 to-transparent px-2.5 pb-2 pt-8">
                  <div className="flex items-center justify-between gap-1">
                    <span className="truncate text-[0.7rem] font-bold text-white">{s.label}</span>
                    {shot ? (
                      <button
                        type="button"
                        className="rounded-full bg-white/15 p-1 text-white hover:bg-white/25"
                        aria-label={`Remove ${s.label}`}
                        onClick={() => removeShot(s.id)}
                      >
                        <X className="h-3.5 w-3.5" />
                      </button>
                    ) : (
                      <button
                        type="button"
                        className="text-[0.65rem] font-bold text-blue-200 hover:text-white"
                        onClick={() => {
                          setShotIndex(SHOTS.findIndex((x) => x.id === s.id));
                          setPhase("capture");
                        }}
                      >
                        Add
                      </button>
                    )}
                  </div>
                </div>
              </li>
            );
          })}
        </ul>

        {status === "error" && message ? (
          <p className="mt-4 rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-800" role="alert">
            {message}
          </p>
        ) : null}

        <div className="mt-5 flex flex-col gap-2 sm:flex-row">
          <button
            type="button"
            className="btn-ghost-dark flex-1"
            onClick={() => {
              cancelVinRead(true);
              setShotIndex(0);
              setPhase("capture");
            }}
          >
            <ChevronLeft className="h-4 w-4" aria-hidden="true" />
            Retake
          </button>
          {collectMode ? (
            <button
              type="button"
              className="btn-primary flex-1 !min-h-12"
              disabled={!requiredDone}
              onClick={handPhotosToForm}
            >
              Use these photos
              <ChevronRight className="h-4 w-4" aria-hidden="true" />
            </button>
          ) : (
            <button
              type="button"
              data-estimate-submit
              className="btn-primary flex-1 !min-h-12"
              disabled={status === "submitting" || !requiredDone}
              onClick={() => void submitAll()}
            >
              {status === "submitting" ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                  Sending…
                </>
              ) : (
                "Submit photo estimate"
              )}
            </button>
          )}
        </div>
        {collectMode && onRequestClose ? (
          <button
            type="button"
            className="mt-3 w-full text-center text-sm font-semibold text-slate-600 hover:text-navy-900"
            onClick={onRequestClose}
          >
            Cancel and return to form
          </button>
        ) : null}
      </div>
    );
  }

  // Capture phase — camera-first premium UI
  return (
    <div
      ref={rootRef}
      data-camera-capture
      className={`flex w-full min-w-0 flex-col overflow-hidden bg-navy-950 text-white [@media(max-height:500px)_and_(orientation:landscape)]:grid [@media(max-height:500px)_and_(orientation:landscape)]:grid-cols-[minmax(0,1fr)_19rem] [@media(max-height:500px)_and_(orientation:landscape)]:grid-rows-[1fr_auto_auto] ${
        collectMode
          ? "h-full min-h-0 overflow-y-auto border-0 shadow-none"
          : "min-h-[max(29rem,calc(100dvh-10.25rem))] sm:min-h-0 [@media(max-height:500px)_and_(orientation:landscape)]:min-h-[calc(100dvh-7rem)] border-y border-white/10 shadow-[0_40px_80px_-28px_rgb(0_0_0_/_0.65)] sm:rounded-[1.75rem] sm:border sm:border-white/15 sm:ring-1 sm:ring-blue-400/25"
      }`}
      role="region"
      aria-label={`Photo capture: ${current?.label ?? "Guided"}`}
    >
      <div className="relative shrink-0 px-4 pb-1 pt-2.5 sm:px-5 sm:pt-4 [@media(max-height:500px)_and_(orientation:landscape)]:col-start-2 [@media(max-height:500px)_and_(orientation:landscape)]:px-3 [@media(max-height:500px)_and_(orientation:landscape)]:pt-2">
        <div className="hidden items-center justify-between gap-3 sm:flex [@media(max-height:500px)_and_(orientation:landscape)]:hidden">
          <div className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-blue-500/30 to-blue-400/10 px-3 py-1 text-[0.65rem] font-bold uppercase tracking-[0.14em] text-blue-200">
            <Sparkles className="h-3.5 w-3.5 text-signal" aria-hidden="true" />
            <span className="sm:hidden">Guided capture</span>
            <span className="hidden sm:inline">Premium guided capture</span>
          </div>
          <p className="text-sm font-bold tabular-nums text-white/80">
            {shotIndex + 1}/{SHOTS.length}
          </p>
        </div>
        <div className="h-1.5 overflow-hidden rounded-full bg-white/10 sm:mt-2.5">
          <div
            className="h-full rounded-full bg-gradient-to-r from-blue-500 to-signal transition-[width] duration-500"
            style={{ width: `${Math.max(progressPct, ((shotIndex + 1) / SHOTS.length) * 100 * 0.35)}%` }}
          />
        </div>
        <div className="mt-2 flex items-start justify-between gap-3 sm:mt-3">
          <div className="min-w-0 flex-1">
            <p className="text-lg font-extrabold leading-tight tracking-tight sm:text-xl">
              {current?.label}
              <span className="ml-2 text-sm font-bold tabular-nums text-white/75 sm:hidden [@media(max-height:500px)_and_(orientation:landscape)]:inline">
                {shotIndex + 1}/{SHOTS.length}
              </span>
            </p>
            <p className={`mt-0.5 text-sm leading-snug text-white/85 sm:mt-1 sm:line-clamp-none sm:leading-relaxed [@media(max-height:500px)_and_(orientation:landscape)]:hidden ${shotIndex === 0 ? "line-clamp-1" : "line-clamp-2"}`}>
              {current?.hint}
            </p>
          </div>
          {shotIndex > 0 ? (
            <button
              type="button"
              className="shrink-0 rounded-xl border border-white bg-white px-2.5 py-2 text-sm font-semibold text-navy-950 hover:bg-blue-50"
              onClick={() => setShotIndex((i) => Math.max(0, i - 1))}
              aria-label="Previous step"
            >
              <ChevronLeft className="h-5 w-5" />
            </button>
          ) : null}
        </div>
        {/* On phones the VIN box shows on the VIN step only, so the camera and its buttons fit on one screen. */}
        <div className={`mt-2 sm:mt-3 ${shotIndex === 0 || message ? "" : "hidden sm:block [@media(max-height:500px)_and_(orientation:landscape)]:hidden"}`}>
          <VinField
            id={`${uid}-capture-vin`}
            value={vin}
            onChange={(next) => {
              setVin(next);
              setVinSource("manual");
            }}
            onConfirmedChange={setVinConfirmed}
            onPendingChange={setVinScanPending}
            dark
            label="VIN #"
            labelClassName="mb-1.5 block text-xs font-bold uppercase tracking-wide text-white"
            helpClassName={`mt-1.5 text-xs leading-relaxed text-white/85 ${vin ? "" : "hidden sm:block"} [@media(max-height:500px)_and_(orientation:landscape)]:hidden`}
            inputClassName="w-full rounded-md border border-white/60 bg-navy-900 px-3.5 py-2.5 text-base font-medium uppercase tracking-[0.1em] sm:py-3 sm:tracking-[0.14em] text-white outline-none placeholder:text-white/70 focus:border-blue-400 focus:ring-2 focus:ring-blue-400/30 font-mono"
            help="Take a photo of the VIN plate, upload one, or type the 17 characters."
          />
          {status === "error" && message ? (
            <p className="mt-2 rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-800" role="alert">
              {message}
            </p>
          ) : null}
        </div>
      </div>

      {/* Full-width viewfinder; height capped so shutter controls stay visible. */}
      <div
        className={`relative min-h-[9rem] w-full overflow-hidden bg-black ${
          collectMode
            ? "mt-1 flex-1"
            : "mt-2 flex-1 sm:mx-4 sm:flex-none sm:aspect-[4/3] sm:max-h-[min(56vh,520px)] sm:rounded-[1.35rem]"
        } [@media(max-height:500px)_and_(orientation:landscape)]:col-start-1 [@media(max-height:500px)_and_(orientation:landscape)]:row-start-1 [@media(max-height:500px)_and_(orientation:landscape)]:row-span-3 [@media(max-height:500px)_and_(orientation:landscape)]:m-0 [@media(max-height:500px)_and_(orientation:landscape)]:aspect-auto [@media(max-height:500px)_and_(orientation:landscape)]:max-h-none [@media(max-height:500px)_and_(orientation:landscape)]:h-full [@media(max-height:500px)_and_(orientation:landscape)]:rounded-none`}
      >
        <video
          ref={videoRef}
          playsInline
          muted
          autoPlay
          className={`absolute inset-0 h-full w-full object-cover ${cameraOn ? "opacity-100" : "opacity-0"}`}
          aria-label="Live camera preview"
        />
        {!cameraOn ? (
          <div className="absolute inset-0 bg-gradient-to-b from-navy-900 via-navy-950 to-navy-950" aria-hidden="true" />
        ) : null}

        {/* Large sketch overlay — high-contrast guide (always on top of feed / placeholder) */}
        {current ? (
          <div className="pointer-events-none absolute inset-0 flex items-center justify-center p-1 sm:p-1.5">
            <div className="relative flex h-[98%] w-[98%] items-center justify-center rounded-[1.1rem] ring-1 ring-white/20">
              <div className="h-full w-full scale-[1.05] text-[#ffe566] [filter:drop-shadow(0_0_2px_#000)_drop-shadow(0_4px_14px_rgb(0_0_0_/_0.9))]">
                <CaptureOverlay id={current.overlay} className="h-full w-full" />
              </div>
            </div>
          </div>
        ) : null}

        {!cameraOn ? (
          <div className="absolute inset-x-3 bottom-3 z-10 rounded-2xl border border-white/15 bg-navy-950/90 px-3 py-2.5 text-center backdrop-blur-md sm:inset-x-4">
            <p className="text-sm font-semibold text-white">
              {cameraError || "Starting camera…"}
            </p>
            <p className="mt-0.5 text-xs text-white/75">
              Use <strong className="font-bold text-blue-200">Add photo</strong> anytime. Sketches
              stay on screen for every angle.
            </p>
          </div>
        ) : null}

        <div className="pointer-events-none absolute inset-x-0 top-0 h-16 bg-gradient-to-b from-black/45 to-transparent sm:h-20" />

        <p className="absolute left-3 top-3 z-10 rounded-full [@media(max-height:720px)]:hidden bg-black/55 px-3 py-1 text-[0.7rem] font-bold uppercase tracking-wide text-white backdrop-blur-md">
          Align with sketch
        </p>
      </div>

      <canvas ref={canvasRef} className="hidden" aria-hidden="true" />

      <div className="flex shrink-0 items-center justify-between gap-3 px-4 py-3 sm:justify-center sm:gap-6 sm:px-5 sm:py-5 [@media(max-height:500px)_and_(orientation:landscape)]:col-start-2 [@media(max-height:500px)_and_(orientation:landscape)]:gap-2 [@media(max-height:500px)_and_(orientation:landscape)]:px-3 [@media(max-height:500px)_and_(orientation:landscape)]:py-2">
        <button
          type="button"
          className="inline-flex min-h-12 !flex-1 items-center justify-center gap-1.5 whitespace-nowrap rounded-full border border-white bg-white px-2 text-sm font-bold max-[374px]:text-xs text-navy-950 hover:bg-blue-50 sm:!min-h-11 sm:!max-w-[9rem] sm:!flex-none sm:!px-4 [@media(max-height:500px)_and_(orientation:landscape)]:!flex-1 [@media(max-height:500px)_and_(orientation:landscape)]:!px-1.5"
          onClick={() => setFacingMode((m) => (m === "environment" ? "user" : "environment"))}
          aria-label="Switch camera"
        >
          <SwitchCamera className="h-4 w-4 shrink-0" aria-hidden="true" />
          Flip
        </button>

        <button
          type="button"
          className="relative inline-flex h-16 w-16 shrink-0 items-center justify-center rounded-full bg-gradient-to-b from-blue-400 to-blue-700 shadow-[0_12px_40px_-8px_rgb(26_95_214_/_0.9)] ring-4 ring-white/90 transition hover:brightness-110 focus-visible:outline focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-blue-300 disabled:opacity-40 sm:h-[4.25rem] sm:w-[4.25rem] [@media(max-height:500px)_and_(orientation:landscape)]:h-14 [@media(max-height:500px)_and_(orientation:landscape)]:w-14"
          aria-label={`Capture ${current?.label ?? "photo"}`}
          disabled={!cameraOn || capturing || ocrBusy}
          onClick={() => void captureFromVideo()}
        >
          {capturing ? (
            <Loader2 className="h-6 w-6 animate-spin" aria-hidden="true" />
          ) : (
            <span className="h-12 w-12 rounded-full border-[3px] border-white/40 bg-white/15 sm:h-14 sm:w-14 [@media(max-height:500px)_and_(orientation:landscape)]:h-10 [@media(max-height:500px)_and_(orientation:landscape)]:w-10" />
          )}
        </button>

        <button
          type="button"
          className="inline-flex min-h-12 !flex-1 items-center justify-center gap-1.5 whitespace-nowrap rounded-full border border-white bg-white px-2 text-sm font-bold max-[374px]:text-xs text-navy-950 hover:bg-blue-50 disabled:opacity-50 sm:!min-h-11 sm:!max-w-[9rem] sm:!flex-none sm:!px-4 [@media(max-height:500px)_and_(orientation:landscape)]:!flex-1 [@media(max-height:500px)_and_(orientation:landscape)]:!px-1.5"
          onClick={() => fileInputRef.current?.click()}
          disabled={capturing || ocrBusy}
        >
          <ImagePlus className="h-4 w-4 shrink-0" aria-hidden="true" />
          Add photo
        </button>
        <input
          ref={fileInputRef}
          type="file"
          accept="image/jpeg,image/png,image/webp,image/heic,image/heif"
          className="sr-only"
          onChange={(e) => void onGalleryPick(e)}
          aria-label="Add photo from gallery"
        />
      </div>

      <div className="min-w-0 shrink-0 border-t border-white/10 px-3 py-2 sm:px-5 sm:py-4 [@media(max-height:500px)_and_(orientation:landscape)]:col-start-2 [@media(max-height:500px)_and_(orientation:landscape)]:py-1.5">
        <ol
          className="flex gap-2.5 overflow-x-auto pb-1 [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
          aria-label="Photo progress"
        >
          {SHOTS.map((s, i) => {
            const done = Boolean(shots[s.id]);
            const active = i === shotIndex;
            return (
              <li key={s.id} className="shrink-0">
                <button
                  type="button"
                  onClick={() => setShotIndex(i)}
                  className={`flex h-12 min-w-[3.25rem] flex-col items-center justify-center gap-0.5 rounded-2xl px-2.5 text-[0.7rem] font-bold transition sm:h-auto sm:min-w-[3.5rem] sm:py-2 ${
                    done
                      ? "bg-emerald-500/25 text-emerald-200"
                      : active
                        ? "bg-blue-600 text-white ring-2 ring-blue-300/60"
                        : "bg-white/20 text-white"
                  }`}
                  aria-label={`${s.label}${done ? " captured" : ""}${active ? " current" : ""}`}
                >
                  <span className="text-sm leading-none">
                    {done ? "✓" : s.short.slice(0, 2)}
                  </span>
                  <span className="max-w-[3.5rem] truncate text-[0.62rem] text-white">{s.short}</span>
                </button>
              </li>
            );
          })}
        </ol>

        {requiredDone ? (
          <button
            type="button"
            className="btn-primary mt-2 w-full sm:mt-4"
            onClick={goContactOrReview}
          >
            {collectMode ? "Review photos" : "Continue to contact details"}
            <ChevronRight className="h-4 w-4" aria-hidden="true" />
          </button>
        ) : (
          <p className="mt-2 hidden text-center text-xs text-white/70 sm:mt-3 sm:block">
            Capture each angle with the sketch guide, or upload that angle from your gallery.
          </p>
        )}
      </div>
    </div>
  );
}
