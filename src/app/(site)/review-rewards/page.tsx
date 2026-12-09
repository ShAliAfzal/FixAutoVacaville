import { Camera, ClipboardList, Gift, Mail, MessageSquareText, Star } from "lucide-react";
import { GiftRewardVisual } from "@/components/review-rewards/GiftRewardVisual";
import { Breadcrumbs } from "@/components/shared/Breadcrumbs";
import { GoogleMark } from "@/components/shared/GoogleMark";
import { Section, SectionHeading } from "@/components/ui/Section";
import { TrackedA } from "@/components/ui/TrackedLink";
import { buildMetadata } from "@/lib/seo";
import { business } from "@/lib/site";

export const metadata = {
  ...buildMetadata({
    title: "Customer Review Thank-You | Fix Auto Vacaville",
    description:
      "Thank you for choosing Fix Auto Vacaville. Share your honest experience and claim a gift-card thank-you for completing review steps.",
    path: "/review-rewards",
    noIndex: true,
  }),
  robots: { index: false, follow: false },
};

const rewards = [
  { steps: "Any 2 steps", amount: "$5" },
  { steps: "Any 3 steps", amount: "$10" },
  { steps: "All 5 steps", amount: "$20" },
] as const;

const facebook = business.social.find((s) => s.network === "facebook");
const instagram = business.social.find((s) => s.network === "instagram");

const claimMessage =
  "Hi Fix Auto Vacaville - I completed the review thank-you steps and would like to claim my gift card.";

const claimSmsHref = `sms:${business.phoneE164}?body=${encodeURIComponent(claimMessage)}`;

const claimEmailHref = `mailto:${business.infoEmail}?subject=${encodeURIComponent(
  "Review thank-you gift card claim",
)}&body=${encodeURIComponent(claimMessage)}`;

export default function ReviewRewardsPage() {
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
                  { name: "Review thank-you", path: "/review-rewards" },
                ]}
              />
              <p className="eyebrow mt-2 text-blue-400 hero-fade-in">Customers only</p>
              <h1 className="headline-lg mt-4 max-w-3xl text-white hero-fade-in">
                Thank you for trusting Fix Auto Vacaville
              </h1>
              <p className="mt-5 max-w-2xl text-lg text-white/70 hero-fade-in-delay">
                If we earned your trust, share your honest experience on the platforms below. As a
                thank-you, earn a gift card when you complete 2, 3, or all of the steps, then text us
                to confirm.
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
            <li className="flex flex-col rounded-2xl border border-line bg-mist/40 p-6 sm:p-7">
              <div className="flex items-start gap-3">
                <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-navy-900 text-sm font-extrabold text-white">
                  1
                </span>
                <div>
                  <h3 className="flex items-center gap-2 text-lg font-extrabold text-navy-900">
                    <GoogleMark className="h-5 w-5" />
                    Google review
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-slate-600">
                    Leave a public review on our Google Business Profile describing your repair
                    experience.
                  </p>
                </div>
              </div>
              <TrackedA
                href={business.googleReviewsUrl}
                event="reviews_link_click"
                payload={{ location: "review_rewards_google" }}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-primary mt-6 self-start"
              >
                Open Google reviews
              </TrackedA>
            </li>

            <li className="flex flex-col rounded-2xl border border-line bg-mist/40 p-6 sm:p-7">
              <div className="flex items-start gap-3">
                <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-navy-900 text-sm font-extrabold text-white">
                  2
                </span>
                <div>
                  <h3 className="flex items-center gap-2 text-lg font-extrabold text-navy-900">
                    <Star className="h-5 w-5 text-red-600" aria-hidden />
                    Yelp review
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-slate-600">
                    Share the same honest feedback on our Yelp listing so other local drivers can
                    decide with confidence.
                  </p>
                </div>
              </div>
              <TrackedA
                href={business.yelpReviewsUrl}
                event="reviews_link_click"
                payload={{ location: "review_rewards_yelp" }}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-primary mt-6 self-start"
              >
                Open Yelp
              </TrackedA>
            </li>

            <li className="flex flex-col rounded-2xl border border-line bg-mist/40 p-6 sm:p-7">
              <div className="flex items-start gap-3">
                <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-navy-900 text-sm font-extrabold text-white">
                  3
                </span>
                <div>
                  <h3 className="flex items-center gap-2 text-lg font-extrabold text-navy-900">
                    <Camera className="h-5 w-5 text-blue-600" aria-hidden />
                    Add a photo &amp; tag us
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-slate-600">
                    Add a photo to any review or social post and tag Fix Auto Vacaville / Fix Auto
                    USA so we can see it.
                  </p>
                </div>
              </div>
              <div className="mt-6 flex flex-wrap gap-3">
                {facebook ? (
                  <TrackedA
                    href={facebook.href}
                    event="social_click"
                    payload={{ network: "facebook", location: "review_rewards_photo" }}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn inline-flex items-center gap-2 border-0 bg-[#1877F2] text-white hover:bg-[#166FE5]"
                  >
                    <svg
                      className="h-4 w-4"
                      viewBox="0 0 24 24"
                      fill="currentColor"
                      aria-hidden="true"
                    >
                      <path d="M14 13.5h2.5l1-4H14v-2c0-1.03 0-2 2-2h1.5V2.14C17.174 2.097 15.943 2 14.643 2 11.928 2 10 3.657 10 6.7v2.8H7v4h3V22h4z" />
                    </svg>
                    Facebook
                  </TrackedA>
                ) : null}
                {instagram ? (
                  <TrackedA
                    href={instagram.href}
                    event="social_click"
                    payload={{ network: "instagram", location: "review_rewards_photo" }}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn inline-flex items-center gap-2 border-0 text-white hover:brightness-110"
                    style={{
                      background:
                        "linear-gradient(45deg, #f09433 0%, #e6683c 25%, #dc2743 50%, #cc2366 75%, #bc1888 100%)",
                    }}
                  >
                    <svg
                      className="h-4 w-4"
                      viewBox="0 0 24 24"
                      fill="currentColor"
                      aria-hidden="true"
                    >
                      <path d="M7 2h10a5 5 0 0 1 5 5v10a5 5 0 0 1-5 5H7a5 5 0 0 1-5-5V7a5 5 0 0 1 5-5zm0 2a3 3 0 0 0-3 3v10a3 3 0 0 0 3 3h10a3 3 0 0 0 3-3V7a3 3 0 0 0-3-3H7zm10.5 1.5a1 1 0 1 1 0 2 1 1 0 0 1 0-2zM12 7a5 5 0 1 1 0 10 5 5 0 0 1 0-10zm0 2a3 3 0 1 0 0 6 3 3 0 0 0 0-6z" />
                    </svg>
                    Instagram
                  </TrackedA>
                ) : null}
              </div>
            </li>

            <li className="flex flex-col rounded-2xl border border-line bg-mist/40 p-6 sm:p-7">
              <div className="flex items-start gap-3">
                <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-navy-900 text-sm font-extrabold text-white">
                  4
                </span>
                <div>
                  <h3 className="flex items-center gap-2 text-lg font-extrabold text-navy-900">
                    <ClipboardList className="h-5 w-5 text-blue-600" aria-hidden />
                    Email survey
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-slate-600">
                    Respond to the email survey sent about one day after your repairs. Completing
                    the survey also unlocks the credit-card fee refund bonus below.
                  </p>
                </div>
              </div>
              <p className="mt-6 text-sm font-semibold text-navy-900">
                Check the inbox (and spam) for the survey email from the shop.
              </p>
            </li>

            <li className="flex flex-col rounded-2xl border border-line bg-mist/40 p-6 sm:p-7 md:col-span-2">
              <div className="flex items-start gap-3">
                <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-navy-900 text-sm font-extrabold text-white">
                  5
                </span>
                <div className="min-w-0 flex-1">
                  <h3 className="text-lg font-extrabold text-navy-900">Carwise review</h3>
                  <p className="mt-2 text-sm leading-relaxed text-slate-600">
                    Leave feedback on our Carwise shop profile, another place insurance and local
                    customers check repair quality.
                  </p>
                  <TrackedA
                    href={business.carwiseReviewsUrl}
                    event="reviews_link_click"
                    payload={{ location: "review_rewards_carwise" }}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn-primary mt-6 inline-flex"
                  >
                    Open Carwise
                  </TrackedA>
                </div>
              </div>
            </li>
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
                payload={{ location: "review_rewards_sms_claim" }}
                className="btn-primary inline-flex items-center gap-2"
              >
                <MessageSquareText className="h-4 w-4" aria-hidden />
                Text to claim
              </TrackedA>
              <TrackedA
                href={claimEmailHref}
                event="email_click"
                payload={{ location: "review_rewards_email_claim" }}
                className="btn-ghost-dark inline-flex items-center gap-2"
              >
                <Mail className="h-4 w-4" aria-hidden />
                Email to claim
              </TrackedA>
              <TrackedA
                href={business.phoneHref}
                event="phone_click"
                payload={{ location: "review_rewards_call_claim" }}
                className="btn-ghost-dark"
              >
                Call {business.phone}
              </TrackedA>
            </div>
          </div>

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
              One gift-card thank-you per repair visit. Amount is based on how many of the five
              steps you complete ($5 / $10 / $20).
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
