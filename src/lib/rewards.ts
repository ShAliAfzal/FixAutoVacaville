export const REWARD_STEPS = [
  {
    id: "google-review",
    title: "Google review",
    body: "Leave a public review on our Google Business Profile describing your repair experience.",
  },
  {
    id: "google-photo",
    title: "Add a photo on Google",
    body: "Add a photo of your vehicle or the finished repair on our Google Business Profile.",
  },
  {
    id: "yelp-review",
    title: "Yelp review",
    body: "Share the same honest feedback on our Yelp listing so other local drivers can decide with confidence.",
  },
  {
    id: "facebook",
    title: "Facebook",
    body: "Post a photo or note about your visit on Facebook and tag Fix Auto Vacaville / Fix Auto USA.",
  },
  {
    id: "instagram",
    title: "Instagram",
    body: "Post a photo or note about your visit on Instagram and tag Fix Auto Vacaville / Fix Auto USA.",
  },
  {
    id: "email-survey",
    title: "Email survey",
    body: "Respond to the email survey sent about one day after your repairs. Completing the survey also unlocks the credit-card fee refund bonus.",
  },
  {
    id: "carwise-review",
    title: "Carwise review",
    body: "Leave feedback on our Carwise shop profile, another place insurance and local customers check repair quality.",
  },
] as const;

export type RewardStepId = (typeof REWARD_STEPS)[number]["id"];

export const REWARD_STEP_IDS = REWARD_STEPS.map((s) => s.id);

/** Older claims used a combined Facebook/Instagram photo step. */
const LEGACY_STEP_IDS = new Set([
  "google",
  "yelp",
  "photo-tag",
  "survey",
  "carwise",
  "google-review",
  "yelp-review",
  "email-survey",
  "carwise-review",
]);

export const TWENTY_DOLLAR_COPY = "Complete any 5 steps and earn $20";

export type RewardQuote = {
  ok: boolean;
  amount: number;
  completed: number;
  error?: string;
  legacy?: boolean;
};

export function quoteReward(stepIds: string[]): RewardQuote {
  const unique = [...new Set(stepIds.map((id) => id.trim()).filter(Boolean))];
  const modern = unique.filter((id) => (REWARD_STEP_IDS as readonly string[]).includes(id));
  const legacyOnly = unique.length > 0 && unique.every((id) => LEGACY_STEP_IDS.has(id)) && modern.length < unique.length;

  if (legacyOnly) {
    const completed = unique.length;
    if (completed >= 5) return { ok: true, amount: 20, completed, legacy: true };
    if (completed >= 3) return { ok: true, amount: 10, completed, legacy: true };
    if (completed >= 2) return { ok: true, amount: 5, completed, legacy: true };
    return { ok: false, amount: 0, completed, legacy: true, error: "Complete at least 2 steps to claim a thank-you." };
  }

  if (modern.length !== unique.length) {
    return { ok: false, amount: 0, completed: modern.length, error: "One or more steps are not recognized." };
  }

  const completed = modern.length;
  if (completed >= 5) return { ok: true, amount: 20, completed };
  if (completed >= 3) return { ok: true, amount: 10, completed };
  if (completed >= 2) return { ok: true, amount: 5, completed };
  return {
    ok: false,
    amount: 0,
    completed,
    error: "Complete at least 2 steps to claim a thank-you. Any 5 steps earn $20.",
  };
}
