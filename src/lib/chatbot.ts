export type ChatbotServiceId =
  | "oil-change"
  | "tires"
  | "brakes"
  | "batteries"
  | "suspension"
  | "transmission"
  | "towing"
  | "detailing"
  | "rental"
  | "collision-repair"
  | "auto-body-repair"
  | "other";

export type ChatbotQuestion = {
  id: string;
  prompt: string;
  placeholder?: string;
};

export const chatbotServices: {
  id: ChatbotServiceId;
  label: string;
  questions: ChatbotQuestion[];
}[] = [
  {
    id: "oil-change",
    label: "Oil Change",
    questions: [
      { id: "vehicle", prompt: "What type of vehicle do you have (year, make, model)?" },
      { id: "when", prompt: "When would you like to schedule your oil change?" },
      { id: "concerns", prompt: "Do you have any specific concerns about your vehicle?" },
    ],
  },
  {
    id: "tires",
    label: "Tires",
    questions: [
      { id: "need", prompt: "Are you looking to replace, repair, or inspect your tires?" },
      { id: "vehicle", prompt: "What is your vehicle make and model?" },
      { id: "when", prompt: "When do you need the service?" },
    ],
  },
  {
    id: "brakes",
    label: "Brakes",
    questions: [
      { id: "noise", prompt: "Are you experiencing unusual brake noises or soft pedal feel?" },
      { id: "need", prompt: "Do you need a brake inspection or replacement?" },
      { id: "when", prompt: "How soon do you need assistance?" },
    ],
  },
  {
    id: "batteries",
    label: "Batteries",
    questions: [
      { id: "symptom", prompt: "Is your vehicle hard to start, or has the battery already died?" },
      { id: "vehicle", prompt: "What is your vehicle year, make, and model?" },
      { id: "when", prompt: "Do you need same-day help or can we schedule a visit?" },
    ],
  },
  {
    id: "suspension",
    label: "Suspension",
    questions: [
      { id: "symptom", prompt: "What issues are you noticing (noise, bounce, uneven tire wear)?" },
      { id: "vehicle", prompt: "What vehicle are we looking at?" },
      { id: "when", prompt: "When would you like an inspection?" },
    ],
  },
  {
    id: "transmission",
    label: "Transmission",
    questions: [
      { id: "symptom", prompt: "What transmission symptoms are you seeing (slipping, hard shifts, leaks)?" },
      { id: "vehicle", prompt: "Year, make, and model of your vehicle?" },
      { id: "when", prompt: "How urgent is this repair?" },
    ],
  },
  {
    id: "towing",
    label: "Towing",
    questions: [
      { id: "location", prompt: "Where is the vehicle located right now?" },
      { id: "drivable", prompt: "Is the vehicle driveable, or does it need a flatbed?" },
      { id: "when", prompt: "Do you need towing ASAP or can we schedule pickup?" },
    ],
  },
  {
    id: "detailing",
    label: "Detailing",
    questions: [
      { id: "scope", prompt: "Are you looking for interior, exterior, or full detailing?" },
      { id: "vehicle", prompt: "What vehicle should we detail?" },
      { id: "when", prompt: "Preferred date or timeframe?" },
    ],
  },
  {
    id: "rental",
    label: "Vehicle Rental",
    questions: [
      { id: "reason", prompt: "Do you need a rental while we repair your vehicle?" },
      { id: "dates", prompt: "Roughly how many days will you need a rental?" },
      { id: "contact", prompt: "Any insurance or preferred rental notes we should know?" },
    ],
  },
  {
    id: "collision-repair",
    label: "Collision Repair",
    questions: [
      { id: "damage", prompt: "Briefly describe the damage or what happened." },
      { id: "insurance", prompt: "Will this go through insurance?" },
      { id: "when", prompt: "When can you bring the vehicle in for an estimate?" },
    ],
  },
  {
    id: "auto-body-repair",
    label: "Auto Body Repair",
    questions: [
      { id: "damage", prompt: "What bodywork or paint issue needs attention?" },
      { id: "vehicle", prompt: "Year, make, and model?" },
      { id: "when", prompt: "Preferred timing for an estimate?" },
    ],
  },
  {
    id: "other",
    label: "Something else",
    questions: [
      { id: "need", prompt: "How can we help you today?" },
      { id: "vehicle", prompt: "What vehicle is involved (if any)?" },
      { id: "when", prompt: "When should we follow up?" },
    ],
  },
];

export function getChatbotService(id: string) {
  return chatbotServices.find((s) => s.id === id);
}

/** True when the visitor is asking about cost, not answering the current prompt. */
export { isPriceQuestion } from "@/lib/priceLookup";

export function inferServiceFromPath(pathname: string): ChatbotServiceId | null {
  const match = pathname.match(/\/services\/([a-z0-9-]+)/i);
  if (!match) return null;
  const slug = match[1];
  if (getChatbotService(slug)) return slug as ChatbotServiceId;
  return null;
}

export type ChatTeaser = {
  serviceId: ChatbotServiceId;
  eyebrow: string;
  headline: string;
  sub: string;
};

/** Service-forward launcher messages. One is chosen per page load. */
export const chatTeasers: ChatTeaser[] = [
  {
    serviceId: "collision-repair",
    eyebrow: "Collision repair",
    headline: "Accident damage? Get a free estimate.",
    sub: "Photos welcome · chat in under a minute",
  },
  {
    serviceId: "auto-body-repair",
    eyebrow: "Auto body",
    headline: "Scratched panel? We can make it disappear.",
    sub: "Body · paint · Vacaville shop hours",
  },
  {
    serviceId: "oil-change",
    eyebrow: "Oil change",
    headline: "Due for an oil change this week?",
    sub: "Book a bay · usually same-day slots",
  },
  {
    serviceId: "tires",
    eyebrow: "Tires",
    headline: "Worn tires? Let's check your tread.",
    sub: "Inspect · repair · replace",
  },
  {
    serviceId: "brakes",
    eyebrow: "Brakes",
    headline: "Hearing a squeal when you brake?",
    sub: "Safety inspection · quick chat start",
  },
  {
    serviceId: "batteries",
    eyebrow: "Batteries",
    headline: "Slow start this morning? Battery check.",
    sub: "Test · charge · replace if needed",
  },
  {
    serviceId: "suspension",
    eyebrow: "Suspension",
    headline: "Car bouncing or pulling? We can look.",
    sub: "Inspection on Peabody Road",
  },
  {
    serviceId: "transmission",
    eyebrow: "Transmission",
    headline: "Hard shifts or slipping gears?",
    sub: "Tell us the symptoms · we follow up",
  },
  {
    serviceId: "towing",
    eyebrow: "Towing",
    headline: "Need a tow to the shop?",
    sub: "We'll help coordinate pickup",
  },
  {
    serviceId: "detailing",
    eyebrow: "Detailing",
    headline: "Want it returned showroom-clean?",
    sub: "Interior · exterior · full detail",
  },
  {
    serviceId: "rental",
    eyebrow: "Rental support",
    headline: "Need a car while yours is in the bay?",
    sub: "Ask about on-site rental options",
  },
];

const TEASER_INDEX_KEY = "fav_chat_teaser_idx";

export function getTeaserForService(serviceId: ChatbotServiceId): ChatTeaser | null {
  return chatTeasers.find((t) => t.serviceId === serviceId) ?? null;
}

/** Advance and persist rotation index so each reload shows the next service message. */
export function nextRotatingTeaserIndex(): number {
  if (typeof window === "undefined") return 0;
  const raw = Number(sessionStorage.getItem(TEASER_INDEX_KEY) || "-1");
  const next = (Number.isFinite(raw) ? raw + 1 : 0) % chatTeasers.length;
  sessionStorage.setItem(TEASER_INDEX_KEY, String(next));
  return next;
}

export function peekRotatingTeaserIndex(): number {
  if (typeof window === "undefined") return 0;
  const raw = Number(sessionStorage.getItem(TEASER_INDEX_KEY) || "0");
  return Number.isFinite(raw) ? ((raw % chatTeasers.length) + chatTeasers.length) % chatTeasers.length : 0;
}

export function teaserAt(index: number): ChatTeaser {
  return chatTeasers[((index % chatTeasers.length) + chatTeasers.length) % chatTeasers.length];
}

/**
 * Service-page path → locked teaser for that service.
 * Otherwise → rotating teaser (advances on each call when `advance` is true).
 */
export function pickChatTeaser(
  pathname?: string | null,
  opts: { advance?: boolean } = {},
): ChatTeaser {
  const inferred = pathname ? inferServiceFromPath(pathname) : null;
  if (inferred) {
    const match = getTeaserForService(inferred);
    if (match) return match;
  }
  const index = opts.advance ? nextRotatingTeaserIndex() : peekRotatingTeaserIndex();
  return teaserAt(index);
}
