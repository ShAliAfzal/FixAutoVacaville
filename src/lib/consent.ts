/**
 * First-party cookie / tracking consent.
 * Essential cookies (admin session) are not gated.
 * Analytics = first-party event collection; Ads = GTM / ad storage.
 */

export type ConsentChoice = {
  analytics: boolean;
  ads: boolean;
};

export type StoredConsent = ConsentChoice & {
  version: 1;
  updatedAt: string;
};

export const CONSENT_STORAGE_KEY = "fav_cookie_consent";
const LEGACY_ANALYTICS_KEY = "fav_analytics_consent";

export const CONSENT_VERSION = 1 as const;

declare global {
  interface Window {
    dataLayer?: Array<Record<string, unknown>>;
    __favConsent?: StoredConsent | null;
    gtag?: (...args: unknown[]) => void;
  }
}

export function readStoredConsent(): StoredConsent | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = localStorage.getItem(CONSENT_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as StoredConsent;
      if (parsed && typeof parsed.analytics === "boolean" && typeof parsed.ads === "boolean") {
        return parsed;
      }
    }
    // Migrate older analytics-only flag once.
    const legacy = localStorage.getItem(LEGACY_ANALYTICS_KEY);
    if (legacy === "granted" || legacy === "denied") {
      const migrated: StoredConsent = {
        version: CONSENT_VERSION,
        analytics: legacy === "granted",
        ads: false,
        updatedAt: new Date().toISOString(),
      };
      localStorage.setItem(CONSENT_STORAGE_KEY, JSON.stringify(migrated));
      return migrated;
    }
  } catch {
    /* ignore */
  }
  return null;
}

export function writeStoredConsent(choice: ConsentChoice): StoredConsent {
  const stored: StoredConsent = {
    version: CONSENT_VERSION,
    analytics: choice.analytics,
    ads: choice.ads,
    updatedAt: new Date().toISOString(),
  };
  localStorage.setItem(CONSENT_STORAGE_KEY, JSON.stringify(stored));
  localStorage.setItem(LEGACY_ANALYTICS_KEY, choice.analytics ? "granted" : "denied");
  window.__favConsent = stored;
  return stored;
}

export function hasConsentDecision(): boolean {
  return readStoredConsent() !== null;
}

/** Push Google Consent Mode updates when dataLayer is available. */
export function applyGoogleConsentMode(choice: ConsentChoice) {
  if (typeof window === "undefined") return;
  window.dataLayer = window.dataLayer ?? [];
  // gtag-style consent command (array form) for Consent Mode v2.
  window.dataLayer.push({
    event: "consent",
    "consent_command": "update",
    ad_storage: choice.ads ? "granted" : "denied",
    ad_user_data: choice.ads ? "granted" : "denied",
    ad_personalization: choice.ads ? "granted" : "denied",
    analytics_storage: choice.analytics ? "granted" : "denied",
  } as Record<string, unknown>);
  if (typeof window.gtag === "function") {
    window.gtag("consent", "update", {
      ad_storage: choice.ads ? "granted" : "denied",
      ad_user_data: choice.ads ? "granted" : "denied",
      ad_personalization: choice.ads ? "granted" : "denied",
      analytics_storage: choice.analytics ? "granted" : "denied",
      functionality_storage: "granted",
      security_storage: "granted",
    });
  }
}

export function loadGtm(gtmId: string) {
  if (typeof window === "undefined" || !gtmId) return;
  if (document.getElementById("fav-gtm-script")) return;

  window.dataLayer = window.dataLayer ?? [];
  window.dataLayer.push({ "gtm.start": Date.now(), event: "gtm.js" });

  const script = document.createElement("script");
  script.id = "fav-gtm-script";
  script.async = true;
  script.src = `https://www.googletagmanager.com/gtm.js?id=${encodeURIComponent(gtmId)}`;
  document.head.appendChild(script);
}
