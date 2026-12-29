import {
  CHATBOT_SERVICE_OFFERS,
  CHATBOT_SERVICE_PRICE_IDS,
  PRICE_LIST_NOTES,
  SERVICE_PRICES,
  type ServicePrice,
} from "@/data/servicePrices";

const DISPLAY_LABELS: Record<string, string> = {
  diagnostic: "Diagnostic",
  "ac-recharge": "A/C recharge",
  "wheel-alignment": "Wheel alignment",
  "tire-new": "New tires",
  "tire-balance-only": "Tire balance only",
  "tire-mount-balance": "Tire mount and balance",
  "tire-rotation": "Tire rotation",
  "oil-change": "Oil change",
  "brake-job": "Brake job",
  "new-battery": "New battery",
  smog: "Smog inspection",
  "safety-check": "Safety check",
  "vehicle-detail": "Detailing",
};

const PRICE_INTENT_WORDS = new Set([
  "price",
  "prices",
  "pricing",
  "priced",
  "cost",
  "costs",
  "costing",
  "rate",
  "rates",
  "charge",
  "charges",
  "charged",
  "fee",
  "fees",
  "quote",
  "quotes",
  "much",
  "how",
]);

const FILLER_WORDS = new Set([
  "a",
  "an",
  "the",
  "your",
  "you",
  "do",
  "does",
  "is",
  "are",
  "for",
  "of",
  "to",
  "me",
  "my",
  "please",
  "tell",
  "what",
  "whats",
  "about",
  "can",
  "i",
  "we",
  "our",
  "shop",
  "and",
  "or",
]);

/** Shop service names that are not always the same as a posted price row. */
const CHATBOT_SERVICE_NAMES: { id: string; names: string[] }[] = [
  { id: "oil-change", names: ["oil change", "oil"] },
  { id: "tires", names: ["tires", "tire", "tire service"] },
  { id: "brakes", names: ["brakes", "brake", "brake repair", "brake service", "brake job"] },
  { id: "batteries", names: ["batteries", "battery", "battery replacement", "battery service"] },
  { id: "suspension", names: ["suspension", "suspension repair"] },
  { id: "transmission", names: ["transmission", "transmission repair"] },
  { id: "towing", names: ["towing", "tow", "tow truck"] },
  { id: "detailing", names: ["detailing", "detail", "car detail", "vehicle detail"] },
  { id: "rental", names: ["rental", "vehicle rental", "rental car"] },
  { id: "collision-repair", names: ["collision", "collision repair", "accident repair"] },
  { id: "auto-body-repair", names: ["auto body", "auto body repair", "body repair", "bodywork", "body work"] },
  { id: "other", names: ["something else"] },
];

function money(price: string): string {
  return price.startsWith("$") ? price : `$${price}`;
}

function displayAmount(item: ServicePrice): string {
  if (item.id === "oil-change") return `Regular from ${money(item.price.slice(0, -1))}`;
  if (item.price.endsWith("+")) return `from ${money(item.price.slice(0, -1))}`;
  return money(item.price);
}

function displayUnit(item: ServicePrice): string {
  if (item.unit === "per hr" || item.unit === "pr hr") return " per hour";
  return item.unit ? ` ${item.unit}` : "";
}

/** Customer-facing posted price. Amounts stay exactly as listed. */
export function formatListedPrice(item: ServicePrice): string {
  const label = DISPLAY_LABELS[item.id] || item.service;
  return `${label}: ${displayAmount(item)}${displayUnit(item)}`;
}

export function pricesForChatbotService(serviceId: string): ServicePrice[] {
  const ids = CHATBOT_SERVICE_PRICE_IDS[serviceId] ?? [];
  return ids
    .map((id) => SERVICE_PRICES.find((item) => item.id === id))
    .filter((item): item is ServicePrice => Boolean(item));
}

export function chatbotServicePriceText(serviceId: string): string | null {
  const items = pricesForChatbotService(serviceId);
  if (!items.length) return null;
  return items.map(formatListedPrice).join("\n");
}

/** Customer-facing price sentence. Amounts stay exactly as posted. */
export function spokenListedPrice(item: ServicePrice): string {
  if (item.id === "oil-change") {
    return `Oil change depends on the vehicle. Regular starts at ${money(item.price.slice(0, -1))} and up.`;
  }
  const label = DISPLAY_LABELS[item.id] || item.service;
  if (item.id === "tire-new") {
    return `${label} start at ${money(item.price.slice(0, -1))} and up.`;
  }
  if (item.id === "tire-rotation" || item.id === "smog") {
    return `${label}: ${money(item.price)}.`;
  }
  if (item.price.endsWith("+")) {
    return `${label} depends on the vehicle, starting at ${money(item.price.slice(0, -1))} and up${displayUnit(item)}.`;
  }
  return `${label} is ${money(item.price)}${displayUnit(item)}.`;
}

export function chatbotServicePriceReply(serviceId: string): string | null {
  const items = pricesForChatbotService(serviceId);
  if (!items.length) return null;
  return items.map(spokenListedPrice).join("\n");
}

function normalizeQuery(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9+./$ ]+/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function levenshtein(a: string, b: string): number {
  if (a === b) return 0;
  if (!a.length) return b.length;
  if (!b.length) return a.length;
  const row = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    let prev = i - 1;
    row[0] = i;
    for (let j = 1; j <= b.length; j++) {
      const cur = row[j];
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      row[j] = Math.min(row[j] + 1, row[j - 1] + 1, prev + cost);
      prev = cur;
    }
  }
  return row[b.length];
}

function hasPhrase(text: string, phrase: string): boolean {
  if (!text || !phrase) return false;
  return text === phrase || ` ${text} `.includes(` ${phrase} `);
}

function isOnlyPriceIntent(query: string): boolean {
  const tokens = query.split(" ").filter(Boolean);
  if (!tokens.length) return true;
  return tokens.every((token) => PRICE_INTENT_WORDS.has(token) || FILLER_WORDS.has(token));
}

function tokenClose(query: string, alias: string): boolean {
  if (hasPhrase(query, alias)) return true;
  if (isOnlyPriceIntent(query)) return false;
  if (query.length >= 3 && hasPhrase(alias, query) && !PRICE_INTENT_WORDS.has(query)) return true;
  const qTokens = query
    .split(" ")
    .filter((token) => token.length > 2 && !PRICE_INTENT_WORDS.has(token) && !FILLER_WORDS.has(token));
  const aTokens = alias.split(" ").filter((token) => token.length > 2 && !PRICE_INTENT_WORDS.has(token));
  if (!qTokens.length || !aTokens.length) return false;
  return aTokens.every((aliasToken) =>
    qTokens.some((qt) => qt === aliasToken || (aliasToken.length >= 4 && levenshtein(qt, aliasToken) <= 1)),
  );
}

function isGenericTireQuery(query: string): boolean {
  return /\btires?\b/.test(query) && !/\b(balance|mount|rotation|rotate|rotating)\b/.test(query);
}

function isNewTireQuery(query: string): boolean {
  return isGenericTireQuery(query) && /\b(new|replace|replacing|replacement|buy)\b/.test(query);
}

/** Labor, paint materials, and minimum charge are not quoted in chat, at the shop's request. */
function isUnquotedRateQuery(query: string): boolean {
  return (
    /\b(labor|labour|hourly|per hour|an hour)\b/.test(query) ||
    /\b(mechanic|mechanical|paint|body|shop) rates?\b/.test(query) ||
    /\bpaint (and |& )?materials?\b/.test(query) ||
    /\bminimum\b/.test(query)
  );
}

function pricesById(ids: string[]): ServicePrice[] {
  return ids
    .map((id) => SERVICE_PRICES.find((item) => item.id === id))
    .filter((item): item is ServicePrice => Boolean(item));
}

export function matchPrices(query: string): ServicePrice[] {
  const q = normalizeQuery(query);
  if (!q || isOnlyPriceIntent(q)) return [];
  if (isUnquotedRateQuery(q)) return [];
  if (isNewTireQuery(q)) return pricesById(["tire-new"]);
  if (isGenericTireQuery(q)) {
    return SERVICE_PRICES.filter((item) => item.id.startsWith("tire-"));
  }
  return SERVICE_PRICES.filter((item) => {
    const names = [item.service, ...item.aliases].map(normalizeQuery);
    return names.some((alias) => tokenClose(q, alias));
  });
}

export function findChatbotServiceInQuery(query: string): string | null {
  const q = normalizeQuery(query);
  if (!q || isOnlyPriceIntent(q)) return null;
  const ranked = CHATBOT_SERVICE_NAMES.flatMap((entry) =>
    entry.names.map((name) => ({ id: entry.id, name: normalizeQuery(name) })),
  ).sort((a, b) => b.name.length - a.name.length);
  for (const entry of ranked) {
    if (hasPhrase(q, entry.name)) return entry.id;
    if (q.length >= 4 && hasPhrase(entry.name, q) && !PRICE_INTENT_WORDS.has(q)) return entry.id;
  }
  return null;
}

export function isPriceQuestion(text: string): boolean {
  return /\b(price|prices|pricing|priced|cost|costs|how much|rate|rates|charge|charges|fee|fees|quote|quotes)\b/i.test(
    text,
  );
}

function servicePhrases(): string[] {
  const phrases = [
    ...SERVICE_PRICES.flatMap((item) => [item.service, ...item.aliases, DISPLAY_LABELS[item.id] || ""]),
    ...CHATBOT_SERVICE_NAMES.flatMap((entry) => entry.names),
  ]
    .map(normalizeQuery)
    .filter(Boolean);
  return [...new Set(phrases)].sort((a, b) => b.length - a.length);
}

function leftoverServiceWords(query: string): string[] {
  let rest = ` ${normalizeQuery(query)} `;
  for (const phrase of servicePhrases()) {
    rest = rest.split(` ${phrase} `).join(" ");
  }
  return rest
    .trim()
    .split(/\s+/)
    .filter((token) => token && !FILLER_WORDS.has(token) && !PRICE_INTENT_WORDS.has(token));
}

/** True when the message is mainly a service name, such as "oil change" or "smog". */
export function isNamedServiceQuery(text: string): boolean {
  const q = normalizeQuery(text);
  if (!q) return false;
  const words = q.split(" ").filter(Boolean);
  if (words.length > 6) return false;
  if (/\b(19|20)\d{2}\b/.test(q)) return false;
  if (!matchPrices(q).length && !findChatbotServiceInQuery(q)) return false;
  return leftoverServiceWords(q).length === 0;
}

/**
 * Use this during estimate questions and contact fields.
 * A price question, or a message that is mainly a service name, should quote a price
 * instead of being saved as the answer.
 */
export function shouldQuotePrice(text: string): boolean {
  return isPriceQuestion(text) || isNamedServiceQuery(text);
}

/** Greeting can also quote when a longer sentence names a service. */
export function shouldQuotePriceLoose(text: string): boolean {
  return shouldQuotePrice(text) || matchPrices(text).length > 0 || Boolean(findChatbotServiceInQuery(text));
}

export type PriceReply =
  | { kind: "one"; text: string; details: string; item: ServicePrice }
  | { kind: "many"; text: string; details: string; items: ServicePrice[] }
  | { kind: "none"; text: string; details: string };

export const PRICE_SHORT_NOTE =
  "Additional 3.5% service fee. Tax and certificate are extra.";

export const PRICE_DETAILS = PRICE_LIST_NOTES.join(" ");

function withNote(text: string): string {
  return `${text}\n${PRICE_SHORT_NOTE}`;
}

function noneReply(shopPhone: string): PriceReply {
  return {
    kind: "none",
    text: `Pricing depends on the vehicle and the work needed, so I cannot quote it in chat. I can take your request and the shop will follow up, or you can call ${shopPhone}.`,
    details: "",
  };
}

/** Price reply for the service already chosen in the chatbot. */
export function priceReplyForSelectedService(serviceId: string, shopPhone: string): PriceReply {
  const items = pricesForChatbotService(serviceId);
  if (items.length) return replyForItems(items, shopPhone);
  const offer = CHATBOT_SERVICE_OFFERS[serviceId];
  if (offer) {
    return {
      kind: "none",
      text: `${offer} I can take your request and the shop will follow up, or you can call ${shopPhone}.`,
      details: "",
    };
  }
  return noneReply(shopPhone);
}

function replyForItems(items: ServicePrice[], shopPhone: string): PriceReply {
  if (items.length === 1) {
    return {
      kind: "one",
      item: items[0],
      text: withNote(spokenListedPrice(items[0])),
      details: PRICE_DETAILS,
    };
  }
  if (items.length > 1) {
    return {
      kind: "many",
      items,
      text: withNote(`Which service do you mean?\n${items.map((item) => `• ${spokenListedPrice(item)}`).join("\n")}`),
      details: PRICE_DETAILS,
    };
  }
  return noneReply(shopPhone);
}

export function priceReplyForQuery(
  query: string,
  shopPhone: string,
  selectedServiceId?: string | null,
): PriceReply {
  if (isUnquotedRateQuery(normalizeQuery(query))) return noneReply(shopPhone);

  const namedPrices = matchPrices(query);
  if (namedPrices.length) return replyForItems(namedPrices, shopPhone);

  const namedService = findChatbotServiceInQuery(query);
  if (namedService) return priceReplyForSelectedService(namedService, shopPhone);

  if (isPriceQuestion(query) && selectedServiceId) {
    return priceReplyForSelectedService(selectedServiceId, shopPhone);
  }

  return noneReply(shopPhone);
}
