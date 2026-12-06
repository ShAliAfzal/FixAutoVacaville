"use client";

import { useEffect } from "react";
import { createPortal } from "react-dom";
import { X } from "lucide-react";
import { GuidedPhotoCapture } from "@/components/lead/GuidedPhotoCapture";

type Props = {
  open: boolean;
  source: string;
  onClose: () => void;
  onCollect: (result: { files: File[]; vin: string }) => void;
};

/** Full-screen dialog hosting the guided camera capture tool for forms. */
export function GuidedCaptureDialog({ open, source, onClose, onCollect }: Props) {
  useEffect(() => {
    if (!open) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener("keydown", onKey);
    };
  }, [open, onClose]);

  if (!open || typeof document === "undefined") return null;

  return createPortal(
    <div className="fixed inset-0 z-[100] flex items-stretch justify-center sm:items-center sm:p-4">
      <button
        type="button"
        className="absolute inset-0 bg-navy-950/80 backdrop-blur-[2px]"
        aria-label="Close guided capture"
        onClick={onClose}
      />
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="guided-capture-title"
        className="relative z-10 flex h-[100dvh] max-h-[100dvh] w-full max-w-none flex-col overflow-hidden bg-navy-950 pb-[env(safe-area-inset-bottom)] shadow-lift sm:h-[min(96dvh,920px)] sm:max-h-[min(96dvh,920px)] sm:max-w-lg sm:rounded-[1.5rem]"
      >
        <div className="flex shrink-0 items-center justify-between gap-3 border-b border-white/10 px-4 py-2.5 sm:px-5 sm:py-3">
          <div className="min-w-0">
            <p
              id="guided-capture-title"
              className="truncate text-sm font-extrabold text-white sm:text-base"
            >
              Guided photo capture
            </p>
            <p className="hidden text-xs text-white/70 sm:block">
              Follow the on-screen sketches, then add photos to your form.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-md border border-white/25 text-white hover:bg-white/10"
            aria-label="Close"
          >
            <X className="h-5 w-5" />
          </button>
        </div>
        <div className="flex min-h-0 flex-1 flex-col overflow-hidden">
          <GuidedPhotoCapture
            source={source}
            mode="collect"
            onCollect={onCollect}
            onRequestClose={onClose}
          />
        </div>
      </div>
    </div>,
    document.body,
  );
}
