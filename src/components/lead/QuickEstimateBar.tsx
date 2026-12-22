"use client";

import { useId, useState, type FormEvent } from "react";
import Link from "next/link";
import { CheckCircle2, Loader2, Phone, ShieldCheck } from "lucide-react";
import { track } from "@/lib/analytics";
import { getAttribution } from "@/lib/tracker";
import { business } from "@/lib/site";
import { TrackedA } from "@/components/ui/TrackedLink";
import { isAcceptableManualVin, isValidVinCheckDigit, isValidVinFormat, normalizeVin } from "@/lib/vin";
import { VinField } from "@/components/lead/VinField";
import { compressImageFile } from "@/lib/imageCompress";
import { PhotoAttachField } from "@/components/lead/PhotoAttachField";

type Status = "idle" | "submitting" | "success" | "error";
type Locale = "en" | "es";

type Props = {
  source?: string;
  variant?: "hero" | "cta";
  showPhotos?: boolean;
  /** Guided capture dialog. Off for estimate-page quick request. */
  allowCapture?: boolean;
  /** When "es", all visible form copy is Spanish (used on /es only). */
  locale?: Locale;
};

const copy = {
  en: {
    eyebrow: "Free photo estimate",
    title: "Get a call back today",
    badge: "Fast",
    name: "Your name *",
    namePlaceholder: "Jane Smith",
    phone: "Phone *",
    phonePlaceholder: "(707) 555-0100",
    vehicle: "Vehicle",
    vehiclePlaceholder: "Year / make / model",
    vin: "VIN #",
    vinPlaceholder: "17-character VIN",
    vinHelp:
      "Needed for an accurate estimate. Find it on the dash near the windshield or driver door jamb.",
    vinInvalid: "VIN must be 17 characters (no I, O, or Q). Leave blank if unavailable.",
    vinPending: "Confirm the scanned VIN before submitting.",
    photosLabel: "Damage photos",
    photosOptional: "(optional, up to 6)",
    photosCapture: "Capture photos",
    photosCaptureHint: "Open guided camera tool",
    photosGallery: "Add photos",
    photosGalleryHint: "Choose from your phone or computer",
    photosSizeHint: "JPG, PNG, WebP, or HEIC. Up to 6 photos, 6 MB each.",
    photosSelected: (n: number) => `${n} photo(s) selected`,
    removePhoto: (name: string) => `Remove ${name}`,
    submit: "Get my estimate",
    sending: "Sending…",
    preferVisit: "Prefer a visit?",
    book: "Book appointment",
    payment: "Payment options",
    hoursPrefix: "Hours",
    ctaTitle: "Quick photo estimate request",
    fullName: "Full name",
    namePhShort: "Your name *",
    phonePhShort: "Phone *",
    vehicleSr: "Vehicle year, make, model",
    vinSr: "Vehicle VIN number",
    preferTalk: `Prefer to talk? Call ${business.phone}. Ask about payment options for deductibles.`,
    successTitle: "Request received",
    successBody: "We will follow up during shop hours. For faster help, call now.",
    call: `Call ${business.phone}`,
    missingRequired: "Add your name and phone so we can call you back.",
    networkError: "Something went wrong. Please call us.",
    submitFailed: "Unable to submit right now.",
    vehiclePrefix: "Vehicle",
  },
  es: {
    eyebrow: "Estimado con fotos gratis",
    title: "Le llamamos hoy",
    badge: "Rápido",
    name: "Su nombre *",
    namePlaceholder: "Ana García",
    phone: "Teléfono *",
    phonePlaceholder: "(707) 555-0100",
    vehicle: "Vehículo",
    vehiclePlaceholder: "Año / marca / modelo",
    vin: "VIN #",
    vinPlaceholder: "VIN de 17 caracteres",
    vinHelp:
      "Necesario para un estimado preciso. En el tablero o en la puerta del conductor.",
    vinInvalid: "El VIN debe tener 17 caracteres (sin I, O ni Q). Déjelo en blanco si no lo tiene.",
    vinPending: "Confirme el VIN escaneado antes de enviar.",
    photosLabel: "Fotos del daño",
    photosOptional: "(opcional, hasta 6)",
    photosCapture: "Tomar fotos",
    photosCaptureHint: "Abrir cámara guiada",
    photosGallery: "Agregar fotos",
    photosGalleryHint: "Elegir del teléfono o la computadora",
    photosSizeHint: "JPG, PNG, WebP o HEIC. Hasta 6 fotos, 6 MB cada una.",
    photosSelected: (n: number) =>
      n === 1 ? "1 foto seleccionada" : `${n} fotos seleccionadas`,
    removePhoto: (name: string) => `Quitar ${name}`,
    submit: "Pedir mi estimado",
    sending: "Enviando…",
    preferVisit: "¿Prefiere visitarnos?",
    book: "Reservar cita",
    payment: "Opciones de pago",
    hoursPrefix: "Horario",
    ctaTitle: "Solicitud rápida de estimado con fotos",
    fullName: "Nombre completo",
    namePhShort: "Su nombre *",
    phonePhShort: "Teléfono *",
    vehicleSr: "Año, marca y modelo del vehículo",
    vinSr: "Número VIN del vehículo",
    preferTalk: `¿Prefiere hablar? Llame al ${business.phone}. Pregunte por opciones de pago del deducible.`,
    successTitle: "Solicitud recibida",
    successBody: "Le contactaremos en horario de tienda. Para ayuda más rápida, llame ahora.",
    call: `Llamar ${business.phone}`,
    missingRequired: "Agregue su nombre y teléfono para poder llamarle.",
    networkError: "Algo salió mal. Por favor llámenos.",
    submitFailed: "No se pudo enviar ahora.",
    vehiclePrefix: "Vehículo",
  },
} as const;

/** Compact estimate capture for hero / final CTA / estimate page. */
export function QuickEstimateBar({
  source = "final_cta_inline",
  variant = "cta",
  showPhotos = true,
  allowCapture = true,
  locale = "en",
}: Props) {
  const id = useId();
  const t = copy[locale];
  const [status, setStatus] = useState<Status>("idle");
  const [message, setMessage] = useState("");
  const [started, setStarted] = useState(false);
  const [photos, setPhotos] = useState<File[]>([]);
  const [vin, setVin] = useState("");
  const [vinConfirmed, setVinConfirmed] = useState(false);
  const [vinPending, setVinPending] = useState(false);
  /** Guided capture already collected the VIN, so keep it off the form. */
  const [vinFromGuided, setVinFromGuided] = useState(false);
  const showVinField = photos.length > 0 && !vinFromGuided;
  const isHero = variant === "hero";

  const markStart = () => {
    if (started) return;
    setStarted(true);
    track("estimate_form_start", { source, locale });
  };

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const data = new FormData(form);

    if (String(data.get("company_website") || "").trim()) {
      setStatus("success");
      return;
    }

    const name = String(data.get("name") || "").trim();
    const phone = String(data.get("phone") || "").trim();
    const vehicle = String(data.get("vehicle") || "").trim();
    const vinNorm = normalizeVin(vin);

    if (!name || !phone) {
      setStatus("error");
      setMessage(t.missingRequired);
      track("estimate_form_error", { reason: "missing_required", source, locale });
      return;
    }

    if (vinNorm && !isAcceptableManualVin(vinNorm)) {
      setStatus("error");
      setMessage(t.vinInvalid);
      track("estimate_form_error", { reason: "invalid_vin", source, locale });
      return;
    }
    if (vinPending) {
      setStatus("error");
      setMessage(t.vinPending);
      track("estimate_form_error", { reason: "vin_unconfirmed", source, locale });
      return;
    }
    if (vinNorm && isValidVinFormat(vinNorm) && !isValidVinCheckDigit(vinNorm) && !vinConfirmed) {
      setStatus("error");
      setMessage(t.vinInvalid);
      track("estimate_form_error", { reason: "vin_check_digit", source, locale });
      return;
    }

    setStatus("submitting");
    setMessage("");

    try {
      const attribution = getAttribution();
      const body = new FormData();
      body.set("name", name);
      body.set("phone", phone);
      if (vinNorm) body.set("vin", vinNorm);
      body.set(
        "description",
        [
          vinNorm ? `VIN: ${vinNorm}` : "",
          vehicle ? `${t.vehiclePrefix}: ${vehicle}` : "",
        ]
          .filter(Boolean)
          .join("\n"),
      );
      body.set("service", "Not sure / Other");
      body.set("preferredContact", "phone");
      body.set("source", source);
      Object.entries(attribution).forEach(([k, v]) => {
        if (v) body.set(k, String(v));
      });
      for (const [i, file] of photos.entries()) {
        const compressed = await compressImageFile(file, `quick-${i + 1}`);
        body.append("photos", compressed, compressed.name);
      }

      const res = await fetch("/api/estimate", { method: "POST", body });
      const json = (await res.json()) as { ok?: boolean; error?: string; delivered?: boolean };
      if (!res.ok || !json.ok) throw new Error(json.error || t.submitFailed);

      setStatus("success");
      track("estimate_form_submit", {
        source,
        locale,
        delivered: json.delivered ?? false,
        photos: photos.length,
        hasVin: Boolean(vinNorm),
      });
      form.reset();
      setPhotos([]);
      setVin("");
      setVinConfirmed(false);
      setVinPending(false);
      setVinFromGuided(false);
    } catch (err) {
      setStatus("error");
      setMessage(err instanceof Error ? err.message : t.networkError);
      track("estimate_form_error", { reason: "network", source, locale });
    }
  }

  const photoField = (
    <PhotoAttachField
      photos={photos}
      onChange={(next) => {
        setPhotos(next);
        if (next.length === 0) {
          setVinFromGuided(false);
          setVin("");
          setVinConfirmed(false);
          setVinPending(false);
        }
        markStart();
      }}
      onVinCaptured={(detected) => {
        setVin(detected);
        setVinConfirmed(true);
        setVinFromGuided(true);
        markStart();
      }}
      max={6}
      allowCapture={allowCapture}
      captureSource={`${source}_guided_dialog`}
      variant={isHero ? "light" : "dark"}
      label={t.photosLabel}
      optionalHint={t.photosOptional}
      captureTitle={t.photosCapture}
      captureHint={t.photosCaptureHint}
      galleryTitle={t.photosGallery}
      galleryHint={t.photosGalleryHint}
      sizeHint={t.photosSizeHint}
      selectedLabel={t.photosSelected}
      removeLabel={t.removePhoto}
    />
  );

  if (status === "success") {
    if (isHero) {
      return (
        <div
          className="rounded-2xl border border-emerald-200 bg-paper p-5 text-left shadow-[0_28px_70px_-24px_rgb(6_20_39_/_0.55)] ring-1 ring-emerald-500/20"
          role="status"
          lang={locale}
        >
          <div className="flex items-start gap-3">
            <CheckCircle2 className="mt-0.5 h-6 w-6 shrink-0 text-emerald-600" aria-hidden="true" />
            <div>
              <p className="text-lg font-extrabold text-navy-900">{t.successTitle}</p>
              <p className="mt-1 text-sm text-slate-600">{t.successBody}</p>
              <TrackedA
                href={business.phoneHref}
                event="phone_click"
                payload={{ location: source }}
                className="btn-primary mt-4"
              >
                <Phone className="h-4 w-4" aria-hidden="true" />
                {t.call}
              </TrackedA>
            </div>
          </div>
        </div>
      );
    }

    return (
      <div
        className="mx-auto max-w-3xl rounded-xl border border-white/15 bg-white/10 px-5 py-5 text-left backdrop-blur-sm"
        role="status"
        lang={locale}
      >
        <div className="flex items-start gap-3">
          <CheckCircle2 className="mt-0.5 h-6 w-6 shrink-0 text-blue-400" aria-hidden="true" />
          <div>
            <p className="text-lg font-extrabold text-white">{t.successTitle}</p>
            <p className="mt-1 text-sm text-white/85">{t.successBody}</p>
            <TrackedA
              href={business.phoneHref}
              event="phone_click"
              payload={{ location: source }}
              className="btn-primary mt-4"
            >
              <Phone className="h-4 w-4" aria-hidden="true" />
              {t.call}
            </TrackedA>
          </div>
        </div>
      </div>
    );
  }

  if (isHero) {
    const field =
      "w-full rounded-xl border border-line bg-mist px-3.5 py-3.5 text-[0.95rem] font-medium text-navy-900 outline-none placeholder:font-normal placeholder:text-slate-500 transition focus:border-blue-500 focus:bg-paper focus:ring-4 focus:ring-blue-500/15";

    return (
      <form
        onSubmit={onSubmit}
        onFocus={markStart}
        className="relative w-full overflow-hidden rounded-2xl border border-white/40 bg-paper text-left shadow-[0_32px_80px_-20px_rgb(0_0_0_/_0.55)] ring-1 ring-blue-500/25"
        noValidate
        lang={locale}
      >
        <div className="bg-navy-950 px-4 py-3.5 sm:px-5">
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="text-[0.68rem] font-bold uppercase tracking-[0.18em] text-blue-300">
                {t.eyebrow}
              </p>
              <p className="mt-1 text-base font-extrabold text-white sm:text-lg">{t.title}</p>
            </div>
            <span className="inline-flex items-center gap-1 rounded-full bg-white/10 px-2.5 py-1 text-[0.65rem] font-bold uppercase tracking-wide text-signal">
              <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
              {t.badge}
            </span>
          </div>
        </div>

        <div className="space-y-3 p-4 sm:p-5">
          <div>
            <label className="mb-1.5 block text-xs font-bold text-charcoal" htmlFor={`${id}-name`}>
              {t.name}
            </label>
            <input
              id={`${id}-name`}
              name="name"
              required
              autoComplete="name"
              className={field}
              placeholder={t.namePlaceholder}
            />
          </div>
          <div>
            <label className="mb-1.5 block text-xs font-bold text-charcoal" htmlFor={`${id}-phone`}>
              {t.phone}
            </label>
            <input
              id={`${id}-phone`}
              name="phone"
              type="tel"
              required
              autoComplete="tel"
              inputMode="tel"
              className={field}
              placeholder={t.phonePlaceholder}
            />
          </div>
          <div>
            <label className="mb-1.5 block text-xs font-bold text-charcoal" htmlFor={`${id}-vehicle`}>
              {t.vehicle}
            </label>
            <input
              id={`${id}-vehicle`}
              name="vehicle"
              className={field}
              placeholder={t.vehiclePlaceholder}
            />
          </div>
          {showPhotos ? photoField : null}
          {showVinField ? (
            <VinField
              id={`${id}-vin`}
              value={vin}
              onChange={setVin}
              onConfirmedChange={setVinConfirmed}
              onPendingChange={setVinPending}
              label={t.vin}
              help={t.vinHelp}
              inputClassName={`${field} font-mono tracking-wider uppercase`}
            />
          ) : null}

          <input
            type="text"
            name="company_website"
            tabIndex={-1}
            autoComplete="off"
            defaultValue=""
            aria-hidden="true"
            className="hidden"
          />

          {status === "error" && (
            <p className="rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-800" role="alert">
              {message}{" "}
              <a className="font-bold underline" href={business.phoneHref}>
                {t.call}
              </a>
            </p>
          )}

          <button
            type="submit"
            data-estimate-submit
            className="btn-primary w-full !min-h-12 text-base shadow-[0_14px_28px_-10px_rgb(26_95_214_/_0.75)]"
            disabled={status === "submitting"}
          >
            {status === "submitting" ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                {t.sending}
              </>
            ) : (
              t.submit
            )}
          </button>
          <p className="text-center text-[0.7rem] leading-relaxed text-slate-500">
            {t.preferVisit}{" "}
            <TrackedA
              href={business.googleCalendarBookingUrl}
              event="calendar_book_click"
              payload={{ location: source }}
              target="_blank"
              rel="noopener noreferrer"
              className="font-semibold text-blue-600 hover:underline"
            >
              {t.book}
            </TrackedA>
            {" · "}
            <Link href="/financing" className="font-semibold text-blue-600 hover:underline">
              {t.payment}
            </Link>
            . {t.hoursPrefix} {business.hoursSummary.split(" · ")[0]}.
          </p>
        </div>
      </form>
    );
  }

  const field =
    "w-full rounded-md border border-white/15 bg-navy-950/55 px-3.5 py-3 text-[0.95rem] text-white outline-none placeholder:text-white/65 focus:border-blue-400 focus:ring-2 focus:ring-blue-400/30";

  return (
    <form
      onSubmit={onSubmit}
      onFocus={markStart}
      className="mx-auto w-full max-w-4xl rounded-xl border border-white/15 bg-white/10 p-4 text-left backdrop-blur-sm sm:p-5"
      noValidate
      lang={locale}
    >
      <p className="mb-3 text-sm font-bold text-white/85">{t.ctaTitle}</p>
      <div className="grid gap-3 sm:grid-cols-3">
        <div>
          <label className="sr-only" htmlFor={`${id}-name`}>
            {t.fullName}
          </label>
          <input
            id={`${id}-name`}
            name="name"
            required
            autoComplete="name"
            className={field}
            placeholder={t.namePhShort}
          />
        </div>
        <div>
          <label className="sr-only" htmlFor={`${id}-phone`}>
            {t.phone}
          </label>
          <input
            id={`${id}-phone`}
            name="phone"
            type="tel"
            required
            autoComplete="tel"
            inputMode="tel"
            className={field}
            placeholder={t.phonePhShort}
          />
        </div>
        <div>
          <label className="sr-only" htmlFor={`${id}-vehicle`}>
            {t.vehicleSr}
          </label>
          <input
            id={`${id}-vehicle`}
            name="vehicle"
            className={field}
            placeholder={t.vehiclePlaceholder}
          />
        </div>
      </div>

      {showPhotos ? <div className="mt-3">{photoField}</div> : null}

      {showVinField ? (
        <div className="mt-3">
          <VinField
            id={`${id}-vin`}
            value={vin}
            onChange={setVin}
            onConfirmedChange={setVinConfirmed}
            onPendingChange={setVinPending}
            label={t.vin}
            help={t.vinHelp}
            dark
            labelClassName="mb-1.5 block text-xs font-bold text-white"
            helpClassName="mt-1.5 text-xs text-white/80"
            inputClassName={`${field} font-mono tracking-wider uppercase`}
          />
        </div>
      ) : null}

      <input
        type="text"
        name="company_website"
        tabIndex={-1}
        autoComplete="off"
        defaultValue=""
        aria-hidden="true"
        className="hidden"
      />

      {status === "error" && (
        <p className="mt-3 text-sm text-red-200" role="alert">
          {message}{" "}
          <a className="font-bold underline" href={business.phoneHref}>
            {t.call}
          </a>
        </p>
      )}

      <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-xs text-white/80">{t.preferTalk}</p>
        <button
          type="submit"
          data-estimate-submit
          className="btn-primary shrink-0"
          disabled={status === "submitting"}
        >
          {status === "submitting" ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
              {t.sending}
            </>
          ) : (
            t.submit
          )}
        </button>
      </div>
    </form>
  );
}
