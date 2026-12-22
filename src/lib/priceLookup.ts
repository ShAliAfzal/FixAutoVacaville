import {
  CHATBOT_SERVICE_PRICE_IDS,
  PRICE_LIST_NOTES,
  SERVICE_PRICES,
  type ServicePrice,
} from "@/data/servicePrices";

const DISPLAY_LABELS: Record<string, string> = {
  "paint-body-labor": "Paint and body labor",
  "mechanical-labor": "Mechanical labor",
  "paint-materials": "Paint and materials",
  diagnostic: "Diagnostic",
  "ac-recharge": "A/C recharge",
  "wheel-alignment": "Wheel alignment",
  "tire-balance-only": "Tire balance only",
  "tire-mount-balance": "Tire mount and balance",
  "tire-rotation": "Tire rotation",
  "oil-change": "Oil change",
  smog: "Smog inspection",
  "safety-check": "Safety check",
  "vehicle-detail": "Detailing",
  "minimum-service": "Minimum service charge",
};

function money(price: string): string {
  return price.startsWith("$") ? price : `$${price}`;
}

function displayAmount(item: ServicePrice): string {
  if (item.id === "oil-change") return "Regular $65 / Synthetic $85";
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
    return "Oil change depends on the vehicle. Regular $65 / Synthetic $85.";
  }
  const label = DISPLAY_LABELS[item.id] || item.service;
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

function tokenClose(query: string, alias: string): boolean {
  if (query.includes(alias) || alias.includes(query)) return true;
  const qTokens = query.split(" ").filter((t) => t.length > 2);
  const aTokens = alias.split(" ").filter((t) => t.length > 2);
  if (!qTokens.length || !aTokens.length) return false;
  return aTokens.every((aliasToken) =>
    qTokens.some((qt) => qt === aliasToken || (aliasToken.length >= 4 && levenshtein(qt, aliasToken) <= 1)),
  );
}

function isGenericTireQuery(query: string): boolean {
  return /\btires?\b/.test(query) && !/\b(balance|mount|rotation|rotate|rotating)\b/.test(query);
}

function isMechanicHourlyQuery(query: string): boolean {
  return /\b(mechanic|mechanical)\b/.test(query) && /\b(hourly|hour|rate|labor|labour)\b/.test(query);
}

export function matchPrices(query: string): ServicePrice[] {
  const q = normalizeQuery(query);
  if (!q) return [];
  if (isMechanicHourlyQuery(q)) {
    const labor = SERVICE_PRICES.find((item) => item.id === "mechanical-labor");
    return labor ? [labor] : [];
  }
  if (isGenericTireQuery(q)) {
    return SERVICE_PRICES.filter((item) => item.id.startsWith("tire-"));
  }
  return SERVICE_PRICES.filter((item) => {
    const names = [item.service, ...item.aliases].map(normalizeQuery);
    return names.some((alias) => tokenClose(q, alias));
  });
}

export function isPriceQuestion(text: string): boolean {
  return /\b(price|prices|cost|costs|how much|rate|rates|charge|fee|quote)\b/i.test(text);
}

export type PriceReply =
  | { kind: "one"; text: string; details: string; item: ServicePrice }
  | { kind: "many"; text: string; details: string; items: ServicePrice[] }
  | { kind: "none"; text: string; details: string };

export const PRICE_SHORT_NOTE =
  "Minimum service charge $85. Additional 3.5% service fee. Tax and certificate are extra.";

export const PRICE_DETAILS = PRICE_LIST_NOTES.join(" ");

function withNote(text: string): string {
  return `${text}\n${PRICE_SHORT_NOTE}`;
}

export function priceReplyForQuery(query: string, shopPhone: string): PriceReply {
  const items = matchPrices(query);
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
  return {
    kind: "none",
    text: `That price depends on the vehicle, and it is not on our posted list, so I will not guess one. I can take a quote request, or you can call the shop at ${shopPhone}.`,
    details: "",
  };
}
