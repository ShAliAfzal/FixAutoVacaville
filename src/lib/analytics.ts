/**
 * Conversion tracking → dataLayer (GTM) + first-party analytics.
 * GTM / ad hits only run after advertising consent; first-party mirrors analytics consent.
 */
import { readStoredConsent } from "@/lib/consent";

export type ConversionEvent =
  | "phone_click"
  | "cta_click"
  | "estimate_cta_click"
  | "estimate_form_start"
  | "estimate_form_submit"
  | "estimate_form_error"
  | "appointment_form_submit"
  | "appointment_form_error"
  | "directions_click"
  | "email_click"
  | "sms_click"
  | "social_click"
  | "reviews_link_click"
  | "service_cta_click"
  | "guided_estimate_start"
  | "guided_camera_start"
  | "guided_photo_capture"
  | "calendar_book_click";

type Payload = Record<string, string | number | boolean | undefined>;

declare global {
  interface Window {
    dataLayer?: Array<Record<string, unknown>>;
  }
}

export function track(event: ConversionEvent, payload: Payload = {}) {
  if (typeof window === "undefined") return;

  const consent = readStoredConsent();
  const adsOk = Boolean(consent?.ads);
  const analyticsOk = Boolean(consent?.analytics);

  // GTM / ads tags only when advertising cookies were accepted.
  if (adsOk) {
    window.dataLayer = window.dataLayer ?? [];
    window.dataLayer.push({ event, ...payload, ts: Date.now() });
  }

  if (process.env.NODE_ENV === "development") {
    console.debug("[track]", event, payload, { adsOk, analyticsOk });
  }

  if (!analyticsOk) return;

  void import("@/lib/tracker").then(({ track: firstParty }) => {
    const name =
      event.includes("cta") || event.includes("click")
        ? event.includes("cta")
          ? "cta_click"
          : "button_click"
        : event.includes("form_submit")
          ? "form_submit"
          : event.includes("form_start")
            ? "form_start"
            : event;
    firstParty(name, { conversionEvent: event, ...payload });
  });
}
