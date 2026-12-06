"use client";

import { useId, useState, type FormEvent } from "react";
import { CheckCircle2, Loader2, CalendarDays } from "lucide-react";
import { track } from "@/lib/analytics";
import { getAttribution } from "@/lib/tracker";
import { business } from "@/lib/site";
import { TrackedA } from "@/components/ui/TrackedLink";

type Status = "idle" | "submitting" | "success" | "error";

const reasons = [
  "In-person collision estimate",
  "Drop-off / repair intake",
  "ADAS / calibration question",
  "Maintenance (oil, brakes, tires)",
  "Other",
] as const;

export function AppointmentForm({ source = "book_page" }: { source?: string }) {
  const id = useId();
  const [status, setStatus] = useState<Status>("idle");
  const [message, setMessage] = useState("");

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
    const reason = String(data.get("reason") || "").trim();
    const preferredDate = String(data.get("preferredDate") || "").trim();
    const preferredTime = String(data.get("preferredTime") || "").trim();
    const notes = String(data.get("notes") || "").trim();

    if (!name || !phone || !preferredDate) {
      setStatus("error");
      setMessage("Add your name, phone, and a preferred date.");
      track("appointment_form_error", { reason: "missing_required", source });
      return;
    }

    setStatus("submitting");
    setMessage("");

    const schedule = [
      preferredDate ? `Preferred date: ${preferredDate}` : "",
      preferredTime ? `Preferred time: ${preferredTime}` : "",
      reason ? `Reason: ${reason}` : "",
      vehicle ? `Vehicle: ${vehicle}` : "",
      notes ? `Notes: ${notes}` : "",
    ]
      .filter(Boolean)
      .join("\n");

    try {
      const attribution = getAttribution();
      const body = new FormData();
      body.set("name", name);
      body.set("phone", phone);
      body.set("description", schedule);
      body.set("service", reason || "Appointment request");
      body.set("preferredContact", "phone");
      body.set("source", source);
      body.set("preferredDate", preferredDate);
      body.set("preferredTime", preferredTime);
      Object.entries(attribution).forEach(([k, v]) => {
        if (v) body.set(k, String(v));
      });

      const res = await fetch("/api/estimate", { method: "POST", body });
      const json = (await res.json()) as { ok?: boolean; error?: string };
      if (!res.ok || !json.ok) throw new Error(json.error || "Unable to submit right now.");

      setStatus("success");
      track("appointment_form_submit", { source, reason });
      form.reset();
    } catch (err) {
      setStatus("error");
      setMessage(err instanceof Error ? err.message : "Something went wrong. Please call us.");
      track("appointment_form_error", { reason: "submit_failed", source });
    }
  }

  if (status === "success") {
    return (
      <div className="rounded-2xl border border-line bg-mist p-6 sm:p-8">
        <div className="flex items-start gap-3">
          <CheckCircle2 className="mt-0.5 h-6 w-6 shrink-0 text-blue-600" aria-hidden="true" />
          <div>
            <p className="text-lg font-extrabold text-navy-900">Request received</p>
            <p className="mt-2 text-slate-600">
              We will confirm your appointment window during shop hours (
              {business.hoursSummary.split(" · ")[0]}). Need something sooner? Call{" "}
              <TrackedA
                href={business.phoneHref}
                event="phone_click"
                payload={{ location: "book_success" }}
                className="font-bold text-blue-600 hover:underline"
              >
                {business.phone}
              </TrackedA>
              .
            </p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <form
      onSubmit={onSubmit}
      className="rounded-2xl border border-line bg-paper p-5 shadow-soft sm:p-7"
      noValidate
    >
      <div className="mb-5 flex items-center gap-2 text-navy-900">
        <CalendarDays className="h-5 w-5 text-blue-600" aria-hidden="true" />
        <p className="font-extrabold">Request a shop visit</p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <label className="block sm:col-span-1">
          <span className="mb-1.5 block text-xs font-bold uppercase tracking-wide text-slate-500">
            Your name *
          </span>
          <input
            id={`${id}-name`}
            name="name"
            required
            autoComplete="name"
            className="w-full rounded-xl border border-line bg-mist px-4 py-3 text-sm text-navy-900"
            placeholder="Jane Smith"
          />
        </label>
        <label className="block sm:col-span-1">
          <span className="mb-1.5 block text-xs font-bold uppercase tracking-wide text-slate-500">
            Phone *
          </span>
          <input
            id={`${id}-phone`}
            name="phone"
            type="tel"
            required
            autoComplete="tel"
            className="w-full rounded-xl border border-line bg-mist px-4 py-3 text-sm text-navy-900"
            placeholder="(707) 555-0100"
          />
        </label>
        <label className="block sm:col-span-2">
          <span className="mb-1.5 block text-xs font-bold uppercase tracking-wide text-slate-500">
            Vehicle
          </span>
          <input
            id={`${id}-vehicle`}
            name="vehicle"
            className="w-full rounded-xl border border-line bg-mist px-4 py-3 text-sm text-navy-900"
            placeholder="Year / make / model"
          />
        </label>
        <label className="block sm:col-span-2">
          <span className="mb-1.5 block text-xs font-bold uppercase tracking-wide text-slate-500">
            Reason for visit
          </span>
          <select
            id={`${id}-reason`}
            name="reason"
            className="w-full rounded-xl border border-line bg-mist px-4 py-3 text-sm text-navy-900"
            defaultValue={reasons[0]}
          >
            {reasons.map((r) => (
              <option key={r} value={r}>
                {r}
              </option>
            ))}
          </select>
        </label>
        <label className="block">
          <span className="mb-1.5 block text-xs font-bold uppercase tracking-wide text-slate-500">
            Preferred date *
          </span>
          <input
            id={`${id}-date`}
            name="preferredDate"
            type="date"
            required
            className="w-full rounded-xl border border-line bg-mist px-4 py-3 text-sm text-navy-900"
          />
        </label>
        <label className="block">
          <span className="mb-1.5 block text-xs font-bold uppercase tracking-wide text-slate-500">
            Preferred time
          </span>
          <select
            id={`${id}-time`}
            name="preferredTime"
            className="w-full rounded-xl border border-line bg-mist px-4 py-3 text-sm text-navy-900"
            defaultValue="Morning (9-11 AM)"
          >
            <option>Morning (9-11 AM)</option>
            <option>Midday (11 AM-1 PM)</option>
            <option>Afternoon (1-3 PM)</option>
            <option>Late afternoon (3-5 PM)</option>
          </select>
        </label>
        <label className="block sm:col-span-2">
          <span className="mb-1.5 block text-xs font-bold uppercase tracking-wide text-slate-500">
            Anything else?
          </span>
          <textarea
            id={`${id}-notes`}
            name="notes"
            rows={3}
            className="w-full rounded-xl border border-line bg-mist px-4 py-3 text-sm text-navy-900"
            placeholder="Claim number, rental needs, ADAS concerns…"
          />
        </label>
      </div>

      {/* honeypot */}
      <input
        type="text"
        name="company_website"
        tabIndex={-1}
        autoComplete="off"
        className="hidden"
        aria-hidden="true"
      />

      {status === "error" && message ? (
        <p className="mt-4 text-sm font-semibold text-red-600" role="alert">
          {message}
        </p>
      ) : null}

      <button
        type="submit"
        disabled={status === "submitting"}
        className="btn-primary mt-5 w-full !min-h-12"
      >
        {status === "submitting" ? (
          <>
            <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
            Sending…
          </>
        ) : (
          "Request appointment"
        )}
      </button>
      <p className="mt-3 text-center text-xs text-slate-600">
        Want a confirmed slot now?{" "}
        <TrackedA
          href={business.googleCalendarBookingUrl}
          event="calendar_book_click"
          payload={{ location: "appointment_form" }}
          target="_blank"
          rel="noopener noreferrer"
          className="font-bold text-blue-600 hover:underline"
        >
          Book on Google Calendar
        </TrackedA>
        {" · "}
        Or start a{" "}
        <a href="/estimate" className="font-bold text-blue-600 hover:underline">
          photo estimate
        </a>{" "}
        if you are not ready to visit yet.
      </p>
    </form>
  );
}
