import { Camera, ClipboardList, Gift, Mail, MessageSquareText, Star } from "lucide-react";
import { GiftRewardVisual } from "@/components/review-rewards/GiftRewardVisual";
import { RewardClaimForm } from "@/components/review-rewards/RewardClaimForm";
import { Breadcrumbs } from "@/components/shared/Breadcrumbs";
import { GoogleMark } from "@/components/shared/GoogleMark";
import { Section, SectionHeading } from "@/components/ui/Section";
import { TrackedA } from "@/components/ui/TrackedLink";
import { REWARD_STEPS, TWENTY_DOLLAR_COPY } from "@/lib/rewards";
import { buildMetadata } from "@/lib/seo";
import { business } from "@/lib/site";

export const metadata = {
  ...buildMetadata({
    title: "Customer Review Thank-You | Fix Auto Vacaville",
    description:
      "Thank you for choosing Fix Auto Vacaville. Share your honest experience and claim a gift-card thank-you for completing review steps.",
    path: "/rewards",
    noIndex: true,
  }),
  robots: { index: false, follow: false },
};

const rewards = [
  { steps: "Any 2 steps", amount: "$5" },
  { steps: "Any 3 steps", amount: "$10" },
  { steps: TWENTY_DOLLAR_COPY, amount: "$20" },
] as const;

const facebook = business.social.find((s) => s.network === "facebook");
const instagram = business.social.find((s) => s.network === "instagram");

const claimMessage =
  "Hi Fix Auto Vacaville - I completed the review thank-you steps and would like to claim my gift card.";

const claimSmsHref = `sms:${business.phoneE164}?body=${encodeURIComponent(claimMessage)}`;

const claimEmailHref = `mailto:${business.infoEmail}?subject=${encodeURIComponent(
  "Review thank-you gift card claim",
)}&body=${encodeURIComponent(claimMessage)}`;

const stepLinks: Record<string, { href: string; label: string } | null> = {
  "google-review": { href: business.googleReviewsUrl, label: "Open Google reviews" },
  "google-photo": { href: business.googleReviewsUrl, label: "Open Google profile" },
  "yelp-review": { href: business.yelpReviewsUrl, label: "Open Yelp" },
  facebook: facebook ? { href: facebook.href, label: "Open Facebook" } : null,
  instagram: instagram ? { href: instagram.href, label: "Open Instagram" } : null,
  "email-survey": null,
  "carwise-review": { href: business.carwiseReviewsUrl, label: "Open Carwise" },
};

export default function RewardsPage() {
  if (REWARD_STEPS.length !== 7) {
    return (
      <Section tone="paper">
        <div className="container-x">
          <h1 className="text-2xl font-extrabold text-navy-900">Reward steps</h1>
          <ol className="mt-4 list-decimal pl-5">
            {REWARD_STEPS.map((step) => (
              <li key={step.id}>{step.title}</li>
            ))}
          </ol>
        </div>
      </Section>
    );
  }

  return (
    <>
      <section className="relative overflow-hidden border-b border-line bg-navy-950 text-white">
        <div className="pointer-events-none absolute inset-0 grid-lines opacity-40" aria-hidden />
        <div className="container-x relative py-14 sm:py-16">
          <div className="grid items-center gap-10 lg:grid-cols-[1.15fr_0.85fr] lg:gap-8">
            <div>
              <Breadcrumbs
                dark
                items={[
                  { name: "Home", path: "/" },
                  { name: "Review thank-you", path: "/rewards" },
                ]}
              />
              <p className="eyebrow mt-2 text-blue-400 hero-fade-in">Customers only</p>
              <h1 className="headline-lg mt-4 max-w-3xl text-white hero-fade-in">
                Thank you for trusting Fix Auto Vacaville
              </h1>
              <p className="mt-5 max-w-2xl text-lg text-white/70 hero-fade-in-delay">
                If we earned your trust, share your honest experience on the platforms below. As a
                thank-you, earn a gift card when you complete 2, 3, or any 5 of the 7 steps, then text
                us to confirm. {TWENTY_DOLLAR_COPY}. Completing 6 or 7 steps still earns one $20.
              </p>

              <div className="mt-8 grid gap-3 sm:grid-cols-3 sm:gap-4">
                {rewards.map((tier, i) => (
                  <div
                    key={tier.amount}
                    className="rounded-2xl border border-white/15 bg-white/5 px-5 py-4"
                    data-reveal
                    style={{ ["--reveal-delay" as string]: `${80 + i * 90}ms` }}
                  >
                    <p className="text-sm font-semibold uppercase tracking-wide text-white/55">
                      {tier.steps}
                    </p>
                    <p className="mt-1 text-3xl font-extrabold text-white">{tier.amount}</p>
                    <p className="mt-1 text-sm text-white/60">gift card</p>
                  </div>
                ))}
              </div>
            </div>

            <div className="hero-fade-in-delay flex justify-center lg:justify-end">
              <GiftRewardVisual rewards={rewards} />
            </div>
          </div>
        </div>
      </section>

      <Section tone="paper" labelledBy="reward-steps">
        <div className="container-x">
          <SectionHeading
            id="reward-steps"
            eyebrow="How it works"
            title="Complete the steps that fit you"
            lede="Each completed step counts toward your thank-you gift card. Honest feedback only - no star rating is required."
          />

          <ol className="mt-10 grid gap-5 md:grid-cols-2">
            {REWARD_STEPS.map((step, index) => {
              const link = stepLinks[step.id];
              return (
                <li
                  key={step.id}
                  className={`flex flex-col rounded-2xl border border-line bg-mist/40 p-6 sm:p-7 ${
                    index === REWARD_STEPS.length - 1 ? "md:col-span-2" : ""
                  }`}
                >
                  <div className="flex items-start gap-3">
                    <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-navy-900 text-sm font-extrabold text-white">
                      {index + 1}
                    </span>
                    <div>
                      <h3 className="flex items-center gap-2 text-lg font-extrabold text-navy-900">
                        {step.id === "google-review" || step.id === "google-photo" ? (
                          <GoogleMark className="h-5 w-5" />
                        ) : null}
                        {step.id === "yelp-review" ? <Star className="h-5 w-5 text-red-600" aria-hidden /> : null}
                        {step.id === "google-photo" || step.id === "facebook" || step.id === "instagram" ? (
                          <Camera className="h-5 w-5 text-blue-600" aria-hidden />
                        ) : null}
                        {step.id === "email-survey" ? (
                          <ClipboardList className="h-5 w-5 text-blue-600" aria-hidden />
                        ) : null}
                        {step.title}
                      </h3>
                      <p className="mt-2 text-sm leading-relaxed text-slate-600">{step.body}</p>
                    </div>
                  </div>
                  {link ? (
                    <TrackedA
                      href={link.href}
                      event="reviews_link_click"
                      payload={{ location: `rewards_${step.id}` }}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="btn-primary mt-6 self-start"
                    >
                      {link.label}
                    </TrackedA>
                  ) : (
                    <p className="mt-6 text-sm font-semibold text-navy-900">
                      Check the inbox (and spam) for the survey email from the shop.
                    </p>
                  )}
                </li>
              );
            })}
          </ol>
        </div>
      </Section>

      <Section tone="mist" labelledBy="claim-gift">
        <div className="container-x max-w-3xl">
          <SectionHeading
            id="claim-gift"
            eyebrow="Claim your thank-you"
            title="Text or email us after you post"
            lede="Gift cards are mailed within about a week of confirmation. Tell us which steps you completed so we can verify and send your card."
          />

          <div className="mt-8 rounded-2xl border border-line bg-paper p-6 sm:p-8" data-reveal>
            <div className="flex items-start gap-3">
              <Gift className="gift-float mt-0.5 h-7 w-7 shrink-0 text-blue-600" aria-hidden />
              <div>
                <p className="font-bold text-navy-900">Ready to claim?</p>
                <p className="mt-2 text-sm leading-relaxed text-slate-600">
                  Text {business.phone}, email {business.infoEmail}, or call during shop hours.
                  Include your name and which platforms you posted on.
                </p>
              </div>
            </div>
            <div className="mt-6 flex flex-wrap gap-3">
              <TrackedA
                href={claimSmsHref}
                event="phone_click"
                payload={{ location: "rewards_sms_claim" }}
                className="btn-primary inline-flex items-center gap-2"
              >
                <MessageSquareText className="h-4 w-4" aria-hidden />
                Text to claim
              </TrackedA>
              <TrackedA
                href={claimEmailHref}
                event="email_click"
                payload={{ location: "rewards_email_claim" }}
                className="btn-ghost-dark inline-flex items-center gap-2"
              >
                <Mail className="h-4 w-4" aria-hidden />
                Email to claim
              </TrackedA>
              <TrackedA
                href={business.phoneHref}
                event="phone_click"
                payload={{ location: "rewards_call_claim" }}
                className="btn-ghost-dark"
              >
                Call {business.phone}
              </TrackedA>
            </div>
          </div>

          <RewardClaimForm />

          <div className="mt-6 rounded-2xl border border-dashed border-blue-300/80 bg-blue-50/60 p-6">
            <p className="text-sm font-bold uppercase tracking-wide text-blue-700">Bonus</p>
            <p className="mt-2 text-lg font-extrabold text-navy-900">
              Credit-card fee refund when the survey is completed
            </p>
            <p className="mt-2 text-sm leading-relaxed text-slate-600">
              Finish the post-repair email survey and ask us about refunding the credit-card
              processing fee on your invoice.
            </p>
          </div>
        </div>
      </Section>

      <Section tone="paper" labelledBy="reward-terms">
        <div className="container-x max-w-3xl">
          <h2 id="reward-terms" className="text-lg font-extrabold text-navy-900">
            Fine print
          </h2>
          <ul className="mt-4 list-disc space-y-2 pl-5 text-sm leading-relaxed text-slate-600">
            <li>
              Offer is for recent Fix Auto Vacaville repair customers and may be changed or ended
              without notice.
            </li>
            <li>
              Reviews should reflect your real experience. We never require a specific star rating.
            </li>
            <li>
              One gift-card thank-you per repair visit. {TWENTY_DOLLAR_COPY}. Completing 6 or 7 steps
              still earns a single $20. Earlier claims that followed the previous 5-step rules stay
              valid.
            </li>
            <li>
              Text, email, or call to confirm so we can verify posts and mail your gift card,
              typically within one week.
            </li>
            <li>
              Questions? Call{" "}
              <a href={business.phoneHref} className="font-semibold text-blue-600">
                {business.phone}
              </a>{" "}
              or email{" "}
              <a href={`mailto:${business.infoEmail}`} className="font-semibold text-blue-600">
                {business.infoEmail}
              </a>
              .
            </li>
          </ul>
        </div>
      </Section>
    </>
  );
}
