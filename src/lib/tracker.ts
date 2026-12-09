import { readStoredConsent } from "@/lib/consent";

type TrackPayload = Record<string, unknown>;

type QueuedEvent = {
  name: string;
  path?: string;
  title?: string;
  referrer?: string;
  payload?: TrackPayload;
};

const VISITOR_KEY = "fav_vid";
const SESSION_KEY = "fav_sid";
const SESSION_TS = "fav_sid_ts";
const SESSION_MS = 30 * 60 * 1000;

function rid(prefix: string) {
  return `${prefix}_${Math.random().toString(36).slice(2)}${Date.now().toString(36)}`;
}

function readUtm() {
  if (typeof window === "undefined") return {};
  const p = new URLSearchParams(window.location.search);
  return {
    utmSource: p.get("utm_source") || undefined,
    utmMedium: p.get("utm_medium") || undefined,
    utmCampaign: p.get("utm_campaign") || undefined,
    utmContent: p.get("utm_content") || undefined,
    utmTerm: p.get("utm_term") || undefined,
  };
}

function detectDevice() {
  const ua = navigator.userAgent;
  const mobile = /Mobi|Android|iPhone|iPad/i.test(ua);
  const tablet = /iPad|Tablet/i.test(ua);
  let browser = "Other";
  if (/Edg\//.test(ua)) browser = "Edge";
  else if (/Chrome\//.test(ua)) browser = "Chrome";
  else if (/Firefox\//.test(ua)) browser = "Firefox";
  else if (/Safari\//.test(ua)) browser = "Safari";
  let os = "Other";
  if (/Windows/i.test(ua)) os = "Windows";
  else if (/Mac OS/i.test(ua)) os = "macOS";
  else if (/Android/i.test(ua)) os = "Android";
  else if (/iPhone|iPad/i.test(ua)) os = "iOS";
  else if (/Linux/i.test(ua)) os = "Linux";
  return {
    deviceType: tablet ? "tablet" : mobile ? "mobile" : "desktop",
    browser,
    os,
    screenWidth: window.screen.width,
    screenHeight: window.screen.height,
  };
}

function getVisitorId() {
  let id = localStorage.getItem(VISITOR_KEY);
  if (!id) {
    id = rid("v");
    localStorage.setItem(VISITOR_KEY, id);
  }
  return id;
}

function getSessionId() {
  const now = Date.now();
  const ts = Number(sessionStorage.getItem(SESSION_TS) || 0);
  let id = sessionStorage.getItem(SESSION_KEY);
  if (!id || now - ts > SESSION_MS) {
    id = rid("s");
    sessionStorage.setItem(SESSION_KEY, id);
  }
  sessionStorage.setItem(SESSION_TS, String(now));
  return id;
}

let queue: QueuedEvent[] = [];
let timer: ReturnType<typeof setTimeout> | null = null;
let started = false;
/** Off until the visitor grants analytics (or legacy grant). */
let consentGranted = false;

async function flush() {
  if (!queue.length || !consentGranted) return;
  const events = queue.splice(0, 25);
  const body = {
    visitorId: getVisitorId(),
    sessionId: getSessionId(),
    ...detectDevice(),
    landingPage: sessionStorage.getItem("fav_landing") || window.location.pathname,
    referrer: document.referrer || undefined,
    ...readUtm(),
    events,
  };
  try {
    await fetch("/api/analytics/collect", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
      keepalive: true,
    });
  } catch {
    queue.unshift(...events);
  }
}

function scheduleFlush() {
  if (timer) return;
  timer = setTimeout(() => {
    timer = null;
    void flush();
  }, 1200);
}

export function track(name: string, payload?: TrackPayload) {
  if (typeof window === "undefined" || !consentGranted) return;
  if (!sessionStorage.getItem("fav_landing")) {
    sessionStorage.setItem("fav_landing", window.location.pathname + window.location.search);
  }
  queue.push({
    name,
    path: window.location.pathname + window.location.search,
    title: document.title,
    referrer: document.referrer || undefined,
    payload,
  });
  if (queue.length >= 10) void flush();
  else scheduleFlush();
}

export function getAttribution() {
  if (typeof window === "undefined") {
    return { visitorId: "", sessionId: "", landingPage: "", referrer: "" };
  }
  return {
    visitorId: getVisitorId(),
    sessionId: getSessionId(),
    landingPage: sessionStorage.getItem("fav_landing") || window.location.pathname,
    referrer: document.referrer || "",
    ...readUtm(),
    ...detectDevice(),
  };
}

export function initTracker() {
  if (typeof window === "undefined" || started) return;
  started = true;
  const stored = readStoredConsent();
  consentGranted = Boolean(stored?.analytics);
  if (consentGranted) {
    track("session_start");
    track("page_view");
  }
  window.addEventListener("visibilitychange", () => {
    if (document.visibilityState === "hidden") void flush();
  });
}

export function setAnalyticsConsent(granted: boolean) {
  consentGranted = granted;
  if (granted) {
    track("page_view");
  } else {
    queue = [];
  }
}

export function trackPageView() {
  track("page_view");
}
