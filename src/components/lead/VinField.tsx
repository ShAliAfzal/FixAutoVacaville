"use client";

import { useEffect, useState } from "react";
import { ScanLine } from "lucide-react";
import { VinScanner, type VinScanOutcome } from "@/components/lead/VinScanner";
import { vinLookupCopy, publicSuggestedVin } from "@/lib/vinDecode";
import {
  isAcceptableManualVin,
  isPre1981ManualVin,
  isValidVinCheckDigit,
  isValidVinFormat,
  normalizeVin,
  doubtfulIndexes,
  vinHelpText,
} from "@/lib/vin";

type DecodeState = {
  label: string;
  unavailable: boolean;
  suggestedVin: string;
};

type Props = {
  id: string;
  value: string;
  onChange: (vin: string) => void;
  label?: string;
  help?: string;
  inputClassName: string;
  labelClassName?: string;
  helpClassName?: string;
  dark?: boolean;
  disabled?: boolean;
  onConfirmedChange?: (confirmed: boolean) => void;
  onPendingChange?: (pending: boolean) => void;
};

function useVinDecode(vin: string) {
  const valid = isValidVinFormat(vin);
  const [result, setResult] = useState<{ vin: string; decode: DecodeState } | null>(null);

  useEffect(() => {
    if (!valid) return;
    let cancelled = false;
    void fetch("/api/vin/decode", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ vin }),
    })
      .then(async (res) => {
        const data = (await res.json()) as {
          ok?: boolean;
          label?: string;
          unavailable?: boolean;
          suggestedVin?: string;
        };
        if (cancelled) return;
        setResult({
          vin,
          decode: {
            label: data.label || "",
            unavailable: Boolean(data.unavailable),
            suggestedVin: publicSuggestedVin(data.suggestedVin || ""),
          },
        });
      })
      .catch(() => {
        if (!cancelled) setResult({ vin, decode: { label: "", unavailable: true, suggestedVin: "" } });
      });
    return () => {
      cancelled = true;
    };
  }, [vin, valid]);

  if (!valid || result?.vin !== vin) return null;
  return result.decode;
}

function lookupWithVin(text: string, vin: string, kind: string) {
  if (!vin) return text;
  if (kind === "vehicle") return `${text} ${vin}`;
  return text;
}

export function VinField({
  id,
  value,
  onChange,
  label = "VIN #",
  help,
  inputClassName,
  labelClassName = "mb-1.5 block text-xs font-bold text-charcoal",
  helpClassName = "mt-1.5 text-xs leading-relaxed text-slate-600",
  dark = false,
  disabled = false,
  onConfirmedChange,
  onPendingChange,
}: Props) {
  const [scannerOpen, setScannerOpen] = useState(false);
  const [confirm, setConfirm] = useState<VinScanOutcome | null>(null);
  const [editVin, setEditVin] = useState("");
  const [needsConfirm, setNeedsConfirm] = useState(false);
  const [manualOk, setManualOk] = useState(false);
  const [secondConfirm, setSecondConfirm] = useState(false);
  const appliedVin = normalizeVin(value);
  const pendingVin = normalizeVin(editVin || confirm?.vin || (needsConfirm ? value : ""));
  const appliedDecode = useVinDecode(appliedVin);
  const pendingDecode = useVinDecode(confirm || needsConfirm ? pendingVin : "");
  const ghostBtn = dark
    ? "inline-flex min-h-12 items-center justify-center gap-2 rounded-md border border-white bg-white px-6 text-[0.95rem] font-bold text-navy-950 hover:bg-blue-50"
    : "btn-ghost-dark";
  const scanBtn = dark
    ? "inline-flex min-h-10 items-center gap-1.5 rounded-full border border-white bg-white px-3 py-1.5 text-xs font-bold text-navy-950 hover:bg-blue-50"
    : "inline-flex items-center gap-1.5 rounded-full bg-navy-950 px-3 py-1.5 text-xs font-bold text-white";

  function notifyPending(nextConfirm: VinScanOutcome | null, nextNeeds: boolean) {
    onPendingChange?.(Boolean(nextConfirm) || nextNeeds);
  }

  function applyVin(vin: string, confirmed: boolean) {
    const next = normalizeVin(vin).slice(0, 17);
    onChange(next);
    setManualOk(confirmed);
    onConfirmedChange?.(confirmed || (isValidVinFormat(next) && isValidVinCheckDigit(next)));
    const nextNeeds = isValidVinFormat(next) && !isValidVinCheckDigit(next) && !confirmed;
    setNeedsConfirm(nextNeeds);
    notifyPending(null, nextNeeds);
  }

  function onDetected(result: VinScanOutcome) {
    setScannerOpen(false);
    const scanned = normalizeVin(result.vin);
    const current = normalizeVin(value);
    // A barcode or a clear text read goes straight in when the check digit is right. Anything doubtful is confirmed below.
    const sure = result.verified && isValidVinCheckDigit(scanned);

    if (sure && (!current || current === scanned)) {
      setConfirm(null);
      setEditVin(scanned);
      setSecondConfirm(false);
      applyVin(scanned, true);
      return;
    }

    setConfirm(result);
    setEditVin(scanned);
    setSecondConfirm(false);
    setNeedsConfirm(true);
    notifyPending(result, true);
  }

  const showConfirm = Boolean(confirm) || needsConfirm;
  const appliedMessage =
    isValidVinFormat(appliedVin) && appliedDecode ? vinLookupCopy(appliedDecode, appliedVin) : null;
  const pendingMessage =
    showConfirm && isValidVinFormat(pendingVin) ? vinLookupCopy(pendingDecode, pendingVin) : null;
  const pendingUnidentified =
    confirm?.method === "ocr" &&
    isValidVinFormat(pendingVin) &&
    Boolean(pendingDecode) &&
    (!pendingDecode?.label || pendingDecode.unavailable);

  return (
    <div>
      <div className="mb-1.5 flex items-center justify-between gap-3">
        <label className={labelClassName.replace("mb-1.5 ", "")} htmlFor={id}>
          {label}
        </label>
        <button type="button" className={scanBtn} onClick={() => setScannerOpen(true)} disabled={disabled}>
          <ScanLine className="h-3.5 w-3.5" aria-hidden="true" />
          Scan VIN
        </button>
      </div>
      <input
        id={id}
        name="vin"
        inputMode="text"
        autoCapitalize="characters"
        autoCorrect="off"
        spellCheck={false}
        maxLength={20}
        className={inputClassName}
        placeholder="17-character VIN"
        value={value}
        disabled={disabled}
        onChange={(e) => {
          const next = normalizeVin(e.target.value).slice(0, 17);
          onChange(next);
          setConfirm(null);
          setManualOk(false);
          setSecondConfirm(false);
          const ok = isValidVinFormat(next) && isValidVinCheckDigit(next);
          const nextNeeds = isValidVinFormat(next) && !ok;
          setNeedsConfirm(nextNeeds);
          notifyPending(null, nextNeeds);
          onConfirmedChange?.(ok || isPre1981ManualVin(next));
        }}
        aria-describedby={`${id}-vin-help`}
      />
      <p id={`${id}-vin-help`} className={helpClassName}>
        {vinHelpText(value) ||
          help ||
          "Estimators use the VIN to pull exact parts and options. Usually on the dash near the windshield or the driver door jamb."}
      </p>

      {appliedMessage && appliedMessage.kind !== "pending" && !showConfirm ? (
        <p
          className={`mt-2 text-sm ${
            appliedMessage.kind === "vehicle"
              ? `font-semibold ${dark ? "text-white" : "text-navy-900"}`
              : helpClassName
          }`}
        >
          {lookupWithVin(appliedMessage.text, appliedVin, appliedMessage.kind)}
        </p>
      ) : null}
      {isValidVinFormat(appliedVin) && (!appliedDecode || appliedMessage?.kind === "pending") && !showConfirm ? (
        <p className={`mt-2 text-sm ${dark ? "text-white" : "text-navy-900"}`}>
          Checking whether this VIN matches a vehicle… {appliedVin}
        </p>
      ) : null}

      {showConfirm ? (
        <div className={`mt-3 rounded-2xl border p-3 ${dark ? "border-white/40 bg-navy-950" : "border-line bg-mist/50"}`}>
          {confirm?.cropDataUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={confirm.cropDataUrl} alt="Cropped VIN area" className="mb-3 max-h-28 w-full rounded-xl object-contain" />
          ) : null}
          {pendingVin ? (
            <p className={`font-mono text-base font-bold tracking-[0.14em] ${dark ? "text-white" : "text-navy-950"}`}>
              {pendingVin}
            </p>
          ) : null}
          {confirm && !confirm.verified ? (
            <label className={`mt-2 block text-xs font-bold ${dark ? "text-white" : ""}`}>
              Check the VIN
              <input
                value={editVin}
                onChange={(e) => setEditVin(normalizeVin(e.target.value).slice(0, 17))}
                className={`${inputClassName} mt-1`}
              />
              <span className="mt-2 flex flex-wrap gap-0.5 font-mono text-sm" aria-hidden="true">
                {(editVin || confirm.vin).split("").map((ch, index) => {
                  const doubtful =
                    confirm.corrected &&
                    (doubtfulIndexes(confirm.vin, editVin || confirm.vin).includes(index) ||
                      /[B8S5Z2G6]/.test(ch));
                  return (
                    <span
                      key={`${ch}-${index}`}
                      className={doubtful ? "rounded bg-amber-200 px-0.5 text-amber-950" : "px-0.5"}
                    >
                      {ch}
                    </span>
                  );
                })}
              </span>
            </label>
          ) : null}
          {confirm && confirm.candidates.length > 1 ? (
            <div className="mt-2 flex flex-wrap gap-2">
              {confirm.candidates.map((candidate) => (
                <button
                  key={candidate}
                  type="button"
                  className={`rounded-full border px-3 py-1 font-mono text-xs ${
                    dark ? "border-white bg-white text-navy-950" : "border-line"
                  }`}
                  onClick={() => setEditVin(candidate)}
                >
                  {candidate}
                </button>
              ))}
            </div>
          ) : null}
          {pendingUnidentified ? (
            <p className="mt-2 rounded-xl border border-amber-200 bg-amber-50 px-3 py-2 text-sm font-semibold text-amber-950" role="alert">
              Vehicle lookup could not identify this OCR-read VIN. Check every character against the vehicle.
              {secondConfirm
                ? " Tap Confirm VIN again only if you have checked it yourself."
                : " A second confirmation is required before this VIN is used."}
            </p>
          ) : (
            <p className={`mt-2 text-sm ${dark ? "text-white" : "text-navy-900"}`}>
              {pendingMessage
                ? lookupWithVin(pendingMessage.text, pendingVin, pendingMessage.kind)
                : "Confirm this VIN before it is used."}
            </p>
          )}
          {!isValidVinCheckDigit(editVin || value) && isValidVinFormat(editVin || value) ? (
            <p className={`mt-1 text-xs ${dark ? "text-amber-200" : "text-amber-800"}`}>
              The check digit does not match. Some non-US vehicles do not use one. Continue only if the VIN is correct.
            </p>
          ) : null}
          <div className="mt-3 flex flex-wrap gap-2">
            <button
              type="button"
              className="btn-primary"
              onClick={() => {
                const chosen = normalizeVin(editVin || pendingVin);
                if (!isValidVinFormat(chosen) && !isPre1981ManualVin(chosen)) return;
                const unidentified =
                  confirm?.method === "ocr" &&
                  isValidVinFormat(chosen) &&
                  (!pendingDecode || !pendingDecode.label || pendingDecode.unavailable);
                if (unidentified && !secondConfirm) {
                  setSecondConfirm(true);
                  return;
                }
                applyVin(chosen, true);
                setConfirm(null);
                setNeedsConfirm(false);
                setSecondConfirm(false);
                notifyPending(null, false);
              }}
            >
              {confirm?.method === "ocr" && secondConfirm ? "Confirm VIN" : "Yes"}
            </button>
            <button
              type="button"
              className={ghostBtn}
              onClick={() => {
                setConfirm(null);
                setNeedsConfirm(false);
                notifyPending(null, false);
                setScannerOpen(true);
              }}
            >
              Scan again
            </button>
            <button
              type="button"
              className={ghostBtn}
              onClick={() => {
                setConfirm(null);
                setNeedsConfirm(false);
                setSecondConfirm(false);
                notifyPending(null, false);
              }}
            >
              Edit VIN
            </button>
          </div>
        </div>
      ) : null}

      {isPre1981ManualVin(value) ? (
        <p className={helpClassName}>Shorter VINs are accepted for manual entry on pre-1981 vehicles.</p>
      ) : null}
      {value && !isAcceptableManualVin(value) && !isValidVinFormat(value) ? (
        <p className={helpClassName}>Enter the full VIN, or a shorter pre-1981 VIN if that is what the vehicle has.</p>
      ) : null}
      {manualOk ? <span className="sr-only">VIN confirmed</span> : null}

      <VinScanner
        key={scannerOpen ? "vin-scanner-open" : "vin-scanner-closed"}
        open={scannerOpen}
        onClose={() => setScannerOpen(false)}
        onDetected={onDetected}
      />
    </div>
  );
}

export function vinReadyForSubmit(
  vin: string,
  confirmedCheckDigit: boolean,
  pendingConfirm = false,
): string | null {
  if (pendingConfirm) return "Confirm the scanned VIN before submitting.";
  const normalized = normalizeVin(vin);
  if (!normalized) return null;
  if (isPre1981ManualVin(normalized)) return normalized;
  if (!isValidVinFormat(normalized)) return "VIN must be 17 characters and cannot include I, O, or Q.";
  if (!isValidVinCheckDigit(normalized) && !confirmedCheckDigit) {
    return "Confirm the VIN before submitting. The check digit does not match.";
  }
  return null;
}
