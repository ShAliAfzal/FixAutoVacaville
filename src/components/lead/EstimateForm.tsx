"use client";

import { useId, useState, type FormEvent } from "react";
import { CheckCircle2, Loader2 } from "lucide-react";
import { track } from "@/lib/analytics";
import { getAttribution } from "@/lib/tracker";
import { business } from "@/lib/site";
import { services } from "@/lib/services";
import { TrackedA } from "@/components/ui/TrackedLink";
import { isAcceptableManualVin, isValidVinCheckDigit, isValidVinFormat, normalizeVin } from "@/lib/vin";
import { VinField } from "@/components/lead/VinField";
import { PhotoAttachField } from "@/components/lead/PhotoAttachField";

type Status = "idle" | "submitting" | "success" | "error";

const SERVICE_OPTIONS = [
  ...services.map((s) => s.name),
  "Not sure / Other",
];

const MAX_ATTACHMENTS = 6;

export function EstimateForm({
  source = "form",
  compact = false,
}: {
  source?: string;
  compact?: boolean;
}) {
  const id = useId();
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

  const markStart = () => {
    if (started) return;
    setStarted(true);
    track("estimate_form_start", { source });
  };

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const data = new FormData(form);

    // Honeypot
    if (String(data.get("company_website") || "").trim()) {
      setStatus("success");
      return;
    }

    const name = String(data.get("name") || "").trim();
    const phone = String(data.get("phone") || "").trim();
    const email = String(data.get("email") || "").trim();
    const year = String(data.get("year") || "").trim();
    const make = String(data.get("make") || "").trim();
    const model = String(data.get("model") || "").trim();
    const service = String(data.get("service") || "").trim();
    const description = String(data.get("description") || "").trim();
    const preferredContact = String(data.get("preferredContact") || "phone").trim();
    const vinNorm = normalizeVin(vin);

    if (!name || !phone) {
      setStatus("error");
      setMessage("Please add your name and a phone number so we can reach you.");
      track("estimate_form_error", { reason: "missing_required", source });
      return;
    }

    if (vinNorm && !isAcceptableManualVin(vinNorm)) {
      setStatus("error");
      setMessage("VIN must be 17 characters and cannot include I, O, or Q. Leave blank if you do not have it yet.");
      track("estimate_form_error", { reason: "invalid_vin", source });
      return;
    }
    if (vinPending) {
      setStatus("error");
      setMessage("Confirm the scanned VIN before submitting.");
      track("estimate_form_error", { reason: "vin_unconfirmed", source });
      return;
    }
    if (vinNorm && isValidVinFormat(vinNorm) && !isValidVinCheckDigit(vinNorm) && !vinConfirmed) {
      setStatus("error");
      setMessage("Confirm the VIN before submitting. The check digit does not match.");
      track("estimate_form_error", { reason: "vin_check_digit", source });
      return;
    }

    setStatus("submitting");
    setMessage("");

    try {
      const attribution = getAttribution();
      const body = new FormData();
      body.set("name", name);
      body.set("phone", phone);
      body.set("email", email);
      body.set("year", year);
      body.set("make", make);
      body.set("model", model);
      if (vinNorm) body.set("vin", vinNorm);
      body.set("service", service || "Not sure / Other");
      body.set("description", description);
      body.set("preferredContact", preferredContact);
      body.set("source", source);
      Object.entries(attribution).forEach(([k, v]) => {
        if (v) body.set(k, String(v));
      });
      photos.forEach((file) => body.append("photos", file));

      const res = await fetch("/api/estimate", { method: "POST", body });
      const json = (await res.json()) as { ok?: boolean; error?: string; delivered?: boolean };

      if (!res.ok || !json.ok) {
        throw new Error(json.error || "Unable to submit right now.");
      }

      setStatus("success");
      track("estimate_form_submit", {
        source,
        service,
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
      setMessage(
        err instanceof Error
          ? err.message
          : "Something went wrong. Please call us instead.",
      );
      track("estimate_form_error", { reason: "network", source });
    }
  }

  if (status === "success") {
    return (
      <div className="rounded-xl border border-blue-100 bg-blue-50 p-6 sm:p-8" role="status">
        <div className="flex items-start gap-3">
          <CheckCircle2 className="mt-0.5 h-6 w-6 shrink-0 text-blue-600" aria-hidden="true" />
          <div>
            <h3 className="text-lg font-extrabold text-navy-900">Request received</h3>
            <p className="mt-2 text-slate-600">
              Thank you. We will follow up during business hours
              ({business.hoursSummary.split(" · ")[0]}). For faster help, call the shop now.
            </p>
            <TrackedA
              href={business.phoneHref}
              event="phone_click"
              payload={{ location: "estimate_success" }}
              className="btn-primary mt-5"
            >
              Call {business.phone}
            </TrackedA>
          </div>
        </div>
      </div>
    );
  }

  const field =
    "w-full rounded-md border border-line bg-white px-3.5 py-3 text-[0.95rem] text-ink outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20";
  const label = "mb-1.5 block text-sm font-bold text-navy-900";

  return (
    <form
      onSubmit={onSubmit}
      onFocus={markStart}
      className={compact ? "space-y-4" : "space-y-5"}
      noValidate
    >
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className={label} htmlFor={`${id}-name`}>
            Full name *
          </label>
          <input
            id={`${id}-name`}
            name="name"
            autoComplete="name"
            required
            className={field}
            placeholder="Jane Doe"
          />
        </div>
        <div>
          <label className={label} htmlFor={`${id}-phone`}>
            Phone *
          </label>
          <input
            id={`${id}-phone`}
            name="phone"
            type="tel"
            autoComplete="tel"
            required
            className={field}
            placeholder="(707) 555-0123"
          />
        </div>
      </div>

      <div>
        <label className={label} htmlFor={`${id}-email`}>
          Email
        </label>
        <input
          id={`${id}-email`}
          name="email"
          type="email"
          autoComplete="email"
          className={field}
          placeholder="you@email.com"
        />
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <div>
          <label className={label} htmlFor={`${id}-year`}>
            Year
          </label>
          <input id={`${id}-year`} name="year" className={field} placeholder="2022" inputMode="numeric" />
        </div>
        <div>
          <label className={label} htmlFor={`${id}-make`}>
            Make
          </label>
          <input id={`${id}-make`} name="make" className={field} placeholder="Toyota" />
        </div>
        <div>
          <label className={label} htmlFor={`${id}-model`}>
            Model
          </label>
          <input id={`${id}-model`} name="model" className={field} placeholder="Camry" />
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className={label} htmlFor={`${id}-service`}>
            Service needed
          </label>
          <select id={`${id}-service`} name="service" className={field} defaultValue="">
            <option value="" disabled>
              Select a service
            </option>
            {SERVICE_OPTIONS.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className={label} htmlFor={`${id}-contact`}>
            Preferred contact
          </label>
          <select
            id={`${id}-contact`}
            name="preferredContact"
            className={field}
            defaultValue="phone"
          >
            <option value="phone">Phone call</option>
            <option value="text">Text message</option>
            <option value="email">Email</option>
          </select>
        </div>
      </div>

      <div>
        <label className={label} htmlFor={`${id}-desc`}>
          Damage or issue
        </label>
        <textarea
          id={`${id}-desc`}
          name="description"
          rows={4}
          className={field}
          placeholder="Briefly describe what happened and where the damage is."
        />
      </div>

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
        max={MAX_ATTACHMENTS}
        captureSource={`${source}_guided_dialog`}
        variant="light"
        label="Damage photos"
        optionalHint={`(optional, up to ${MAX_ATTACHMENTS})`}
        captureHint="Open guided camera tool"
        galleryHint="Choose from gallery"
      />

      {showVinField ? (
        <VinField
          id={`${id}-vin`}
          value={vin}
          onChange={setVin}
          onConfirmedChange={setVinConfirmed}
          onPendingChange={setVinPending}
          labelClassName={label}
          inputClassName={`${field} font-mono tracking-wider uppercase`}
          help="Scan the VIN or type the 17 characters from the dash or driver door jamb."
        />
      ) : null}

      {/* Honeypot - visually and accessibly hidden */}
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
        <p className="rounded-md border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-800" role="alert">
          {message}{" "}
          <a className="font-bold underline" href={business.phoneHref}>
            Call {business.phone}
          </a>
        </p>
      )}

      <button
        type="submit"
        data-estimate-submit
        className="btn-primary w-full sm:w-auto"
        disabled={status === "submitting"}
      >
        {status === "submitting" ? (
          <>
            <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
            Sending…
          </>
        ) : (
          "Request an Estimate"
        )}
      </button>

      <p className="text-xs leading-relaxed text-slate-600">
        By submitting, you agree we may contact you about this estimate request by phone, text, or
        email ({business.email}). Msg &amp; data rates may apply. Reply STOP to opt out. See{" "}
        <a href="/terms" className="font-semibold text-blue-600 hover:underline">
          Terms &amp; Warranty
        </a>{" "}
        and{" "}
        <a href="/privacy" className="font-semibold text-blue-600 hover:underline">
          Privacy Policy
        </a>
        . Prefer to talk now?{" "}
        <a href={business.phoneHref} className="font-semibold text-blue-600 hover:underline">
          {business.phone}
        </a>
      </p>
    </form>
  );
}
