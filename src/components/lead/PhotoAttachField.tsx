"use client";

import { useId, useState, type ChangeEvent } from "react";
import { Camera, Images, X } from "lucide-react";
import { GuidedCaptureDialog } from "@/components/lead/GuidedCaptureDialog";

type Props = {
  photos: File[];
  onChange: (photos: File[]) => void;
  /** Optional: fill VIN on the parent form when guided capture finds one. */
  onVinCaptured?: (vin: string) => void;
  max?: number;
  /** Light card (hero form) vs dark band (final CTA). */
  variant?: "light" | "dark";
  /** When false, only gallery upload is shown (quick request forms). */
  allowCapture?: boolean;
  captureSource?: string;
  label?: string;
  optionalHint?: string;
  captureTitle?: string;
  captureHint?: string;
  galleryTitle?: string;
  galleryHint?: string;
  sizeHint?: string;
  selectedLabel?: (n: number) => string;
  removeLabel?: (name: string) => string;
};

/**
 * Photo actions for estimate forms.
 * - allowCapture true: Capture (guided dialog) + Add from gallery
 * - allowCapture false: Add / upload only
 */
export function PhotoAttachField({
  photos,
  onChange,
  onVinCaptured,
  max = 6,
  variant = "light",
  allowCapture = true,
  captureSource = "form_guided_capture",
  label = "Damage photos",
  optionalHint = `(optional, up to ${max})`,
  captureTitle = "Capture photos",
  captureHint = "Open guided camera tool",
  galleryTitle = "Add photos",
  galleryHint = "Choose from gallery",
  sizeHint = "JPG, PNG, WebP, or HEIC. Up to 6 photos, 6 MB each.",
  selectedLabel = (n) => `${n} photo(s) selected`,
  removeLabel = (name) => `Remove ${name}`,
}: Props) {
  const uid = useId();
  const galleryId = `${uid}-gallery`;
  const [captureOpen, setCaptureOpen] = useState(false);
  const remaining = Math.max(0, max - photos.length);
  const light = variant === "light";

  function mergeFiles(list: FileList | null) {
    if (!list?.length || remaining === 0) return;
    const next = [...photos, ...Array.from(list)].slice(0, max);
    onChange(next);
  }

  function onGalleryChange(e: ChangeEvent<HTMLInputElement>) {
    mergeFiles(e.target.files);
    e.target.value = "";
  }

  function removePhoto(index: number) {
    onChange(photos.filter((_, i) => i !== index));
  }

  const card = light
    ? "flex w-full flex-col items-start gap-1 rounded-xl border border-dashed border-blue-300 bg-blue-50/70 px-3.5 py-3 text-left transition hover:bg-blue-50"
    : "flex w-full flex-col items-start gap-1 rounded-md border border-dashed border-white/25 bg-white/5 px-3.5 py-3 text-left transition hover:bg-white/10";
  const titleCls = light ? "text-sm font-bold text-navy-900" : "text-sm font-bold text-white";
  const hintCls = light ? "text-xs text-slate-600" : "text-xs text-white/75";
  const iconCls = light ? "text-blue-600" : "text-blue-300";
  const labelCls = light ? "text-charcoal" : "text-white/80";

  return (
    <div>
      <p className={`mb-1.5 block text-xs font-bold ${labelCls}`}>
        {label} <span className="font-medium opacity-70">{optionalHint}</span>
      </p>

      {allowCapture ? (
        <div className="grid grid-cols-2 gap-2">
          <button
            type="button"
            className={card}
            onClick={() => setCaptureOpen(true)}
            disabled={remaining === 0}
          >
            <span className="inline-flex items-center gap-2">
              <Camera className={`h-5 w-5 shrink-0 ${iconCls}`} aria-hidden="true" />
              <span className={titleCls}>{captureTitle}</span>
            </span>
            <span className={hintCls}>{captureHint}</span>
          </button>
          <label htmlFor={galleryId} className={`${card} cursor-pointer`}>
            <span className="inline-flex items-center gap-2">
              <Images className={`h-5 w-5 shrink-0 ${iconCls}`} aria-hidden="true" />
              <span className={titleCls}>{galleryTitle}</span>
            </span>
            <span className={hintCls}>{galleryHint}</span>
          </label>
        </div>
      ) : (
        <label htmlFor={galleryId} className={`${card} cursor-pointer`}>
          <span className="inline-flex items-center gap-2">
            <Images className={`h-5 w-5 shrink-0 ${iconCls}`} aria-hidden="true" />
            <span className={titleCls}>{galleryTitle}</span>
          </span>
          <span className={hintCls}>{galleryHint}</span>
        </label>
      )}

      <p className={`mt-1.5 text-xs ${light ? "text-slate-500" : "text-white/65"}`}>{sizeHint}</p>

      <input
        id={galleryId}
        type="file"
        accept="image/jpeg,image/png,image/webp,image/heic,image/heif"
        multiple={remaining > 1}
        disabled={remaining === 0}
        className="sr-only"
        onChange={onGalleryChange}
      />

      {photos.length > 0 ? (
        <div className="mt-2">
          <p className={`text-xs font-semibold ${light ? "text-slate-600" : "text-white/80"}`}>
            {selectedLabel(photos.length)}
          </p>
          <ul className="mt-1.5 flex flex-wrap gap-2">
            {photos.map((file, i) => (
              <li
                key={`${file.name}-${i}`}
                className={`inline-flex max-w-full items-center gap-1.5 rounded-full px-2.5 py-1 text-[0.7rem] font-semibold ${
                  light ? "bg-mist text-navy-900" : "bg-white/10 text-white"
                }`}
              >
                <span className="truncate">{file.name}</span>
                <button
                  type="button"
                  aria-label={removeLabel(file.name)}
                  onClick={() => removePhoto(i)}
                  className="rounded-full p-0.5 hover:bg-black/10"
                >
                  <X className="h-3 w-3" aria-hidden="true" />
                </button>
              </li>
            ))}
          </ul>
        </div>
      ) : null}

      {allowCapture ? (
        <GuidedCaptureDialog
          open={captureOpen}
          source={captureSource}
          onClose={() => setCaptureOpen(false)}
          onCollect={({ files, vin }) => {
            onChange([...photos, ...files].slice(0, max));
            if (vin) onVinCaptured?.(vin);
            setCaptureOpen(false);
          }}
        />
      ) : null}
    </div>
  );
}
