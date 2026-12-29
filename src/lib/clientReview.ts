import { SERVICE_PRICES } from "@/data/servicePrices";
import { chatbotServices } from "@/lib/chatbot";
import { formatListedPrice } from "@/lib/priceLookup";
import { services } from "@/lib/services";

export const REVIEW_ANSWER_MAX = 4000;
export const REVIEW_NAME_MAX = 120;

export type ClientReviewAnswer = {
  key: string;
  section: string;
  label: string;
  value: string;
  original?: string;
  edited?: boolean;
  filled?: boolean;
  savedAt?: string;
};

export type ClientReviewCatalog = {
  postedPrices: { id: string; label: string; listedAs: string }[];
  websiteServices: {
    slug: string;
    name: string;
    summary: string;
    posted: string;
    inChat: boolean;
    faqs: { q: string; a: string }[];
  }[];
  chatServices: { id: string; label: string; questions: string[] }[];
};

const postedByService: Record<string, string> = {
  "oil-change": "Regular from $85",
  tires: "New tires from $65, balance from $15, mount and balance from $25, rotation $35/25",
  brakes: "Brake job from $175",
  batteries: "New battery from $125",
  towing: "No posted price. Chat says to ask for a discounted local tow-in with repairs.",
  detailing: "From $225",
};

export function clientReviewCatalog(): ClientReviewCatalog {
  const chatbotLabels = new Set(chatbotServices.map((service) => service.label));
  return {
    postedPrices: SERVICE_PRICES.map((item) => ({
      id: item.id,
      label: formatListedPrice(item),
      listedAs: `${item.service} ${item.price}${item.unit ? ` ${item.unit}` : ""}`.trim(),
    })),
    websiteServices: services.map((service) => ({
      slug: service.slug,
      name: service.name,
      summary: service.cardSummary,
      posted:
        postedByService[service.slug] ||
        "No posted price. Chat asks them to leave a request or call.",
      inChat:
        chatbotLabels.has(service.name) ||
        chatbotLabels.has(service.shortName) ||
        service.slug === "rental",
      faqs: service.faqs.map((faq) => ({ q: faq.q, a: faq.a })),
    })),
    chatServices: chatbotServices.map((service) => ({
      id: service.id,
      label: service.label,
      questions: service.questions.map((question) => question.prompt),
    })),
  };
}

export function reviewFieldDefs(catalog = clientReviewCatalog()) {
  const fields: { key: string; section: string; label: string }[] = [];

  for (const item of catalog.postedPrices) {
    fields.push({
      key: `posted:${item.id}`,
      section: "Posted prices",
      label: `${item.label} — correction`,
    });
  }
  fields.push({
    key: "posted:fees",
    section: "Posted prices",
    label: "Fees, tax, or storage notes",
  });

  for (const service of catalog.websiteServices) {
    fields.push({
      key: `service:${service.slug}:price`,
      section: "Website services",
      label: `${service.name} — price the chat should use`,
    });
    fields.push({
      key: `service:${service.slug}:notes`,
      section: "Website services",
      label: `${service.name} — notes`,
    });
  }

  for (const service of catalog.chatServices) {
    fields.push({
      key: `chat:${service.id}`,
      section: "Chat questions",
      label: `${service.label} — keep, change, or add questions`,
    });
  }
  fields.push({
    key: "chat:extra-services",
    section: "Chat questions",
    label: "Website services that are not chat buttons yet",
  });

  for (const service of catalog.websiteServices) {
    service.faqs.forEach((faq, index) => {
      fields.push({
        key: faqAnswerKey(service.slug, index),
        section: "Website FAQs",
        label: `${service.name} — ${faq.q}`,
      });
    });
    fields.push({
      key: `faq:${service.slug}`,
      section: "Website FAQs",
      label: `${service.name} — FAQ changes`,
    });
  }

  fields.push(
    {
      key: "extra:dislike",
      section: "Other notes",
      label: "What do you not like about the current chat answers?",
    },
    {
      key: "extra:never",
      section: "Other notes",
      label: "What should the chat never say?",
    },
    {
      key: "extra:other",
      section: "Other notes",
      label: "Other notes",
    },
  );

  return fields;
}

export function faqAnswerKey(slug: string, index: number) {
  return `faq:${slug}:${index}`;
}

export function faqOriginalAnswers(catalog = clientReviewCatalog()) {
  const originals: Record<string, string> = {};
  for (const service of catalog.websiteServices) {
    service.faqs.forEach((faq, index) => {
      originals[faqAnswerKey(service.slug, index)] = faq.a;
    });
  }
  return originals;
}

export function allowedReviewKeys() {
  return new Set(reviewFieldDefs().map((field) => field.key));
}

export function sanitizeReviewAnswers(input: unknown): Record<string, string> {
  if (!input || typeof input !== "object" || Array.isArray(input)) return {};
  const allowed = allowedReviewKeys();
  const originals = faqOriginalAnswers();
  const answers: Record<string, string> = {};
  for (const [key, raw] of Object.entries(input as Record<string, unknown>)) {
    if (!allowed.has(key) || typeof raw !== "string") continue;
    const value = raw.trim().slice(0, REVIEW_ANSWER_MAX);
    if (!value) continue;
    if (originals[key] && value === originals[key].trim()) continue;
    answers[key] = value;
  }
  return answers;
}

export function labeledReviewAnswers(
  answers: Record<string, string>,
  savedAt = new Date().toISOString(),
  previous: ClientReviewAnswer[] = [],
): ClientReviewAnswer[] {
  const originals = faqOriginalAnswers();
  const previousByKey = new Map(previous.map((row) => [row.key, row]));
  return reviewFieldDefs()
    .filter((field) => answers[field.key])
    .map((field) => {
      const original = originals[field.key];
      const prior = previousByKey.get(field.key);
      const unchanged = prior?.value === answers[field.key];
      return {
        key: field.key,
        section: field.section,
        label: field.label,
        value: answers[field.key],
        filled: true,
        savedAt: unchanged && prior?.savedAt ? prior.savedAt : savedAt,
        ...(original
          ? { original, edited: answers[field.key] !== original.trim() }
          : { edited: false }),
      };
    });
}

export function parseStoredReviewAnswers(raw: string | null | undefined): ClientReviewAnswer[] {
  if (!raw) return [];
  try {
    const data = JSON.parse(raw) as unknown;
    if (!Array.isArray(data)) return [];
    return data.filter((row): row is ClientReviewAnswer => {
      if (!row || typeof row !== "object") return false;
      const item = row as ClientReviewAnswer;
      return (
        typeof item.key === "string" &&
        typeof item.section === "string" &&
        typeof item.label === "string" &&
        typeof item.value === "string" &&
        (item.original === undefined || typeof item.original === "string") &&
        (item.edited === undefined || typeof item.edited === "boolean") &&
        (item.filled === undefined || typeof item.filled === "boolean") &&
        (item.savedAt === undefined || typeof item.savedAt === "string")
      );
    });
  } catch {
    return [];
  }
}

export function answersMapFromStored(raw: string | null | undefined): Record<string, string> {
  const map: Record<string, string> = {};
  for (const row of parseStoredReviewAnswers(raw)) {
    if (row.value.trim()) map[row.key] = row.value;
  }
  return map;
}

export function fieldSavedAtFromStored(
  raw: string | null | undefined,
  fallbackSavedAt?: string,
): Record<string, string> {
  const map: Record<string, string> = {};
  for (const row of parseStoredReviewAnswers(raw)) {
    const stamp = row.savedAt || fallbackSavedAt;
    if (stamp) map[row.key] = stamp;
  }
  return map;
}

export function withFallbackSavedAt(
  answers: ClientReviewAnswer[],
  fallbackSavedAt: string,
): ClientReviewAnswer[] {
  return answers.map((answer) => ({
    ...answer,
    savedAt: answer.savedAt || fallbackSavedAt,
  }));
}
