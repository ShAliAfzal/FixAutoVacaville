import Link from "next/link";
import { business } from "@/lib/site";
import { buildMetadata, faqJsonLd, webPageJsonLd } from "@/lib/seo";
import { JsonLd } from "@/components/ui/JsonLd";
import { Breadcrumbs } from "@/components/shared/Breadcrumbs";
import { Section, SectionHeading } from "@/components/ui/Section";
import { TrackedA } from "@/components/ui/TrackedLink";
import { OpenEstimateButton } from "@/components/lead/OpenEstimateButton";

const faqs = [
  {
    q: "Do I have to use the body shop my insurance company recommends?",
    a: "No. In California you generally have the right to choose your repair shop. Tell your insurer you are using Fix Auto Vacaville and we will work with them on the claim.",
  },
  {
    q: "What is insurance steering?",
    a: "Steering is when an insurer pressures you toward a preferred shop. California drivers can decline and select a shop they trust, as long as the repair meets reasonable standards.",
  },
  {
    q: "Will my claim still be covered if I choose Fix Auto Vacaville?",
    a: "Choosing your shop does not cancel coverage. We document damage, communicate with adjusters, and help keep the claim moving.",
  },
];

export const metadata = buildMetadata({
  title: "You Can Choose Your Body Shop in California | Fix Auto Vacaville",
  description:
    "California drivers can choose their collision repair shop. Learn how insurance steering works and why Vacaville drivers pick Fix Auto Vacaville at 70 Peabody Road.",
  path: "/guides/california-choose-your-repair-shop",
});

export default function ChooseShopGuidePage() {
  return (
    <>
      <JsonLd
        data={webPageJsonLd({
          path: "/guides/california-choose-your-repair-shop",
          title: "You Can Choose Your Body Shop in California",
          description:
            "Informational guide on California repair-shop choice and insurance claims for Vacaville drivers.",
          type: "Article",
        })}
      />
      <JsonLd data={faqJsonLd(faqs)} />

      <section className="border-b border-line bg-paper pb-14 pt-10 sm:pb-16 sm:pt-12">
        <div className="container-x max-w-3xl">
          <Breadcrumbs
            items={[
              { name: "Home", path: "/" },
              { name: "Guides", path: "/guides/california-choose-your-repair-shop" },
              { name: "Choose your shop", path: "/guides/california-choose-your-repair-shop" },
            ]}
          />
          <p className="eyebrow text-blue-600">Informational · insurance</p>
          <h1 className="headline-lg mt-4 text-navy-900">
            You can choose your collision repair shop in California
          </h1>
          <p className="mt-5 text-lg leading-relaxed text-slate-600">
            After an accident, insurers often suggest a preferred shop. That suggestion is not a
            requirement. Vacaville drivers can select Fix Auto Vacaville at {business.address.street} and
            still work their claim with their carrier.
          </p>
        </div>
      </section>

      <Section tone="mist" labelledBy="guide-body">
        <div className="container-x max-w-3xl space-y-8 text-[1.02rem] leading-relaxed text-slate-700">
          <SectionHeading
            id="guide-body"
            eyebrow="What to know"
            title="Your claim, your repairer"
            lede="Use this page when an adjuster or app is pushing a shop you did not choose."
          />
          <p>
            California consumers are widely understood to have the right to select the repair facility
            that will restore their vehicle. Insurers may negotiate rates and require documentation, but
            they should not force a shop that makes you uncomfortable.
          </p>
          <p>
            If someone says you “must” use a network shop, politely confirm you are choosing{" "}
            <strong className="text-navy-900">Fix Auto Vacaville</strong> and ask them to assign the
            claim accordingly. We speak with adjusters daily and provide photos, measurements and a clear
            repair plan.
          </p>
          <h2 className="headline-md text-navy-900">Practical steps after a crash</h2>
          <ol className="list-decimal space-y-3 pl-5">
            <li>Photograph the scene and all sides of the vehicle.</li>
            <li>Start or update your claim with the claim number handy.</li>
            <li>
              Tell the insurer your shop is Fix Auto Vacaville, {business.address.street},{" "}
              {business.address.city}, {business.address.region} {business.address.postalCode}.
            </li>
            <li>
              <Link href="/estimate" className="font-bold text-blue-600 hover:underline">
                Send a photo estimate
              </Link>{" "}
              or call {business.phone}.
            </li>
          </ol>
          <div className="rounded-2xl border border-line bg-paper p-6">
            <h2 className="text-lg font-extrabold text-navy-900">Common questions</h2>
            <dl className="mt-4 space-y-4">
              {faqs.map((f) => (
                <div key={f.q}>
                  <dt className="font-bold text-navy-900">{f.q}</dt>
                  <dd className="mt-1 text-slate-600">{f.a}</dd>
                </div>
              ))}
            </dl>
          </div>
          <div className="flex flex-wrap gap-3">
            <Link href="/estimate" className="btn-primary">
              Free photo estimate
            </Link>
            <OpenEstimateButton source="insurance_guide" className="btn-ghost-dark">
              Open estimate form
            </OpenEstimateButton>
            <TrackedA
              href={business.phoneHref}
              event="phone_click"
              payload={{ location: "insurance_guide" }}
              className="btn-ghost-dark"
            >
              Call {business.phone}
            </TrackedA>
          </div>
        </div>
      </Section>
    </>
  );
}
