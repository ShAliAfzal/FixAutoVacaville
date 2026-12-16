import Link from "next/link";
import { business } from "@/lib/site";
import { buildMetadata, faqJsonLd, webPageJsonLd } from "@/lib/seo";
import { JsonLd } from "@/components/ui/JsonLd";
import { Breadcrumbs } from "@/components/shared/Breadcrumbs";
import { SnapFinanceBanner } from "@/components/shared/SnapFinanceBanner";
import { Section, SectionHeading } from "@/components/ui/Section";
import { TrackedA } from "@/components/ui/TrackedLink";

const faqs = [
  {
    q: "Can I get help paying a deductible?",
    a: "Many customers ask about options for deductibles or customer-pay repairs. Call the shop and we will walk through what is available for your situation before work starts.",
  },
  {
    q: "Do you require full payment upfront?",
    a: "Payment timing depends on insurance vs customer-pay jobs. We explain expected deposits and balances during estimating so there are no surprises.",
  },
  {
    q: "Does asking about financing change my estimate?",
    a: "No. Your repair plan is based on damage and insurer guidelines. Payment options are discussed separately.",
  },
];

export const metadata = buildMetadata({
  title: "Repair Payment & Deductible Options | Fix Auto Vacaville",
  description:
    "Ask Fix Auto Vacaville about deductible and customer-pay options for collision and auto body repairs. Clear estimates first. Call (707) 898-7313.",
  path: "/financing",
});

export default function FinancingPage() {
  return (
    <>
      <JsonLd
        data={webPageJsonLd({
          path: "/financing",
          title: "Repair payment options",
          description: "Guidance on deductible and customer-pay payment questions in Vacaville.",
        })}
      />
      <JsonLd data={faqJsonLd(faqs)} />

      <section className="border-b border-line bg-navy-950 pb-14 pt-10 text-white sm:pb-16 sm:pt-12">
        <div className="container-x max-w-3xl">
          <Breadcrumbs
            dark
            items={[
              { name: "Home", path: "/" },
              { name: "Payment options", path: "/financing" },
            ]}
          />
          <p className="eyebrow mt-2 text-blue-400">Transactional · payments</p>
          <h1 className="headline-lg mt-4 text-white">Payment & deductible options</h1>
          <p className="mt-5 text-lg text-white/70">
            Get the repair plan first - then ask us how payment can work for insurance deductibles or
            customer-pay bodywork. We keep the conversation straightforward.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link href="/estimate" className="btn-primary">
              Start with a photo estimate
            </Link>
            <TrackedA
              href={business.phoneHref}
              event="phone_click"
              payload={{ location: "financing_page" }}
              className="btn-ghost-light"
            >
              Call {business.phone}
            </TrackedA>
          </div>
        </div>
      </section>

      <section
        aria-label="Snap Finance"
        className="border-b border-line bg-mist py-10 sm:py-12"
      >
        <div className="container-x max-w-3xl">
          <SnapFinanceBanner location="financing_snap_finance" />
        </div>
      </section>

      <Section tone="paper" labelledBy="pay-how">
        <div className="container-x max-w-3xl space-y-8">
          <SectionHeading
            id="pay-how"
            eyebrow="How we handle it"
            title="Estimate clarity before payment talk"
            lede="We do not push a product. We explain the repair, the insurer’s role, and what you may owe - then discuss options."
          />
          <ol className="list-decimal space-y-3 pl-5 text-slate-700">
            <li>Send photos or bring the vehicle in for an estimate.</li>
            <li>We document damage and coordinate with insurance when a claim is open.</li>
            <li>You see what is covered vs customer responsibility.</li>
            <li>Ask about payment timing and available options for your balance.</li>
          </ol>
          <div className="rounded-2xl border border-line bg-mist/50 p-6">
            <h2 className="text-lg font-extrabold text-navy-900">FAQ</h2>
            <dl className="mt-4 space-y-4">
              {faqs.map((f) => (
                <div key={f.q}>
                  <dt className="font-bold text-navy-900">{f.q}</dt>
                  <dd className="mt-1 text-sm text-slate-600">{f.a}</dd>
                </div>
              ))}
            </dl>
          </div>
        </div>
      </Section>
    </>
  );
}
