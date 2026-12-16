import { Breadcrumbs } from "@/components/shared/Breadcrumbs";
import { JsonLd } from "@/components/ui/JsonLd";
import { Section } from "@/components/ui/Section";
import { buildMetadata, webPageJsonLd } from "@/lib/seo";
import { business, fullAddress } from "@/lib/site";

export const metadata = buildMetadata({
  title: "Terms, Messaging & Warranty",
  description:
    "Website terms, SMS messaging terms and conditions, and Fix Auto USA limited lifetime warranty information for Fix Auto Vacaville.",
  path: "/terms",
  noIndex: true,
});

export default function TermsPage() {
  return (
    <>
      <JsonLd
        data={webPageJsonLd({
          path: "/terms",
          title: "Terms, Messaging & Warranty",
          description: "Terms of use, messaging terms, and warranty information for Fix Auto Vacaville.",
        })}
      />

      <section className="border-b border-line bg-mist">
        <div className="container-x py-14 sm:py-16">
          <Breadcrumbs
            items={[
              { name: "Home", path: "/" },
              { name: "Terms & Warranty", path: "/terms" },
            ]}
          />
          <h1 className="headline-lg text-navy-900">Terms, Messaging &amp; Warranty</h1>
          <p className="mt-4 max-w-2xl text-slate-600">
            Last updated: December 13, 2026. These terms cover use of this website, SMS/text
            messaging consent, and warranty information for {business.name}.
          </p>
        </div>
      </section>

      <Section tone="paper">
        <div className="container-x prose-like max-w-3xl space-y-10 text-[1.02rem] leading-relaxed text-slate-600">
          <div>
            <h2 className="text-xl font-extrabold text-navy-900">Who we are</h2>
            <p className="mt-3">
              {business.name} ({business.formerName}) is located at {fullAddress}. Contact:{" "}
              <a href={business.phoneHref} className="font-semibold text-blue-600">
                {business.phone}
              </a>
              ,{" "}
              <a href={`mailto:${business.email}`} className="font-semibold text-blue-600">
                {business.email}
              </a>
              . Hours: {business.hoursSummary}.
            </p>
          </div>

          <div>
            <h2 className="text-xl font-extrabold text-navy-900">Website terms of use</h2>
            <p className="mt-3">
              By using this website you agree to provide accurate information when requesting an
              estimate, booking a visit, or contacting the shop. Content on this site is for general
              information about our collision repair, auto body, and related services. Estimates
              submitted online are requests for contact — not binding quotes until confirmed by the
              shop.
            </p>
            <p className="mt-3">
              We may update these terms from time to time. Continued use of the site after changes
              means you accept the updated terms. For how we handle personal information, see our{" "}
              <a href="/privacy" className="font-semibold text-blue-600">
                Privacy Policy
              </a>
              .
            </p>
          </div>

          <div>
            <h2 className="text-xl font-extrabold text-navy-900">Messaging terms &amp; conditions</h2>
            <p className="mt-3">
              By submitting a form, starting a chat, or otherwise providing your mobile number and
              requesting contact, you agree to receive informational text messages from{" "}
              {business.name} at the phone number provided. Messages may include appointment
              reminders, estimate follow-ups, claim or repair status updates, account notifications,
              and similar customer-care messages.
            </p>
            <ul className="mt-4 list-disc space-y-2 pl-5">
              <li>Message frequency varies based on your request and repair progress.</li>
              <li>Message and data rates may apply.</li>
              <li>
                Reply <span className="font-semibold text-navy-900">STOP</span> to unsubscribe at any
                time.
              </li>
              <li>
                Reply <span className="font-semibold text-navy-900">HELP</span> for help, or email{" "}
                <a href={`mailto:${business.email}`} className="font-semibold text-blue-600">
                  {business.email}
                </a>
                , or call{" "}
                <a href={business.phoneHref} className="font-semibold text-blue-600">
                  {business.phone}
                </a>
                .
              </li>
            </ul>
            <p className="mt-3">
              Consent to receive texts is not a condition of purchasing goods or services. Carriers
              are not liable for delayed or undelivered messages.
            </p>
          </div>

          <div>
            <h2 className="text-xl font-extrabold text-navy-900">Do we disclose information?</h2>
            <p className="mt-3">
              We do not sell, trade, or otherwise transfer your personally identifiable information
              to outside parties, except trusted third parties who help us operate this website,
              conduct our business, or service you — provided they agree to keep that information
              confidential. We may also release information when we believe release is appropriate to
              comply with the law, enforce our policies, or protect rights, property, or safety.
              Non-personally identifiable visitor information may be provided to other parties for
              marketing, advertising, or similar uses.
            </p>
          </div>

          <div>
            <h2 className="text-xl font-extrabold text-navy-900">
              Fix Auto USA limited lifetime warranty
            </h2>
            <p className="mt-3">
              Qualifying repairs completed by {business.name} may be backed by the Fix Auto USA
              nationwide limited lifetime warranty. Coverage typically applies to workmanship on
              covered repairs for as long as you own the vehicle, subject to the written warranty
              terms provided at delivery.
            </p>
            <p className="mt-3">
              Warranty details, exclusions, and claim procedures are set out in the official Fix Auto
              USA warranty documents. Ask our advisors for the written warranty terms when you drop
              off or pick up your vehicle. Online summaries on this site are informational only and
              do not replace the written warranty.
            </p>
          </div>

          <div>
            <h2 className="text-xl font-extrabold text-navy-900">Questions</h2>
            <p className="mt-3">
              Questions about these terms, messaging consent, or warranty coverage can be directed
              to{" "}
              <a href={`mailto:${business.email}`} className="font-semibold text-blue-600">
                {business.email}
              </a>{" "}
              or{" "}
              <a href={business.phoneHref} className="font-semibold text-blue-600">
                {business.phone}
              </a>
              .
            </p>
          </div>
        </div>
      </Section>
    </>
  );
}
