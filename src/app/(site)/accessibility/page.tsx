import Link from "next/link";
import { business } from "@/lib/site";
import { buildMetadata, webPageJsonLd } from "@/lib/seo";
import { JsonLd } from "@/components/ui/JsonLd";
import { Breadcrumbs } from "@/components/shared/Breadcrumbs";
import { Section, SectionHeading } from "@/components/ui/Section";
import { TrackedA } from "@/components/ui/TrackedLink";

export const metadata = buildMetadata({
  title: "Accessibility Statement | Fix Auto Vacaville",
  description:
    "Fix Auto Vacaville accessibility commitment aligned with WCAG 2.2 Level AA and California website accessibility standards.",
  path: "/accessibility",
});

export default function AccessibilityPage() {
  return (
    <>
      <JsonLd
        data={webPageJsonLd({
          path: "/accessibility",
          title: "Accessibility Statement",
          description:
            "How Fix Auto Vacaville works toward WCAG 2.2 AA and California web accessibility standards.",
        })}
      />

      <section className="border-b border-line bg-navy-950 text-white">
        <div className="container-x py-16 sm:py-20">
          <Breadcrumbs
            dark
            items={[
              { name: "Home", path: "/" },
              { name: "Accessibility", path: "/accessibility" },
            ]}
          />
          <p className="eyebrow mb-4 text-blue-400">Inclusion</p>
          <h1 className="headline-lg max-w-3xl text-white">Website accessibility</h1>
          <p className="mt-5 max-w-2xl text-lg text-white/85">
            We design and maintain this site so people of all abilities can request estimates, book
            visits, and reach the shop.
          </p>
        </div>
      </section>

      <Section tone="paper">
        <div className="container-x max-w-3xl space-y-10">
          <SectionHeading
            eyebrow="Commitment"
            title="WCAG 2.2 Level AA"
            lede="Our goal is conformance with Web Content Accessibility Guidelines (WCAG) 2.2 Level AA, consistent with California Government Code Sections 7405, 11135, and 11546.7 and the State of California website accessibility standards."
          />

          <div>
            <h2 className="text-xl font-extrabold text-navy-900">What we build for</h2>
            <ul className="mt-4 list-disc space-y-2 pl-5 text-slate-600">
              <li>Text alternatives for meaningful images and icons</li>
              <li>Keyboard access to navigation, forms, and dialogs</li>
              <li>Visible focus indicators and skip-to-content links</li>
              <li>Readable color contrast for body text and controls</li>
              <li>Form labels, error messages, and status announcements</li>
              <li>Respect for prefers-reduced-motion</li>
            </ul>
          </div>

          <div>
            <h2 className="text-xl font-extrabold text-navy-900">Known limits</h2>
            <p className="mt-3 text-slate-600">
              Third-party embeds (maps, Google Calendar booking) are provided by external services.
              We cannot guarantee their accessibility, but we offer phone and email alternatives for
              the same tasks.
            </p>
            <p className="mt-3 text-slate-600">
              The guided photo camera needs a device camera permission. Gallery upload is always
              available as an alternative.
            </p>
          </div>

          <div>
            <h2 className="text-xl font-extrabold text-navy-900">Request help or an alternate format</h2>
            <p className="mt-3 text-slate-600">
              If you find a barrier or need information in another format, contact us:
            </p>
            <ul className="mt-4 space-y-2 text-slate-600">
              <li>
                Phone:{" "}
                <TrackedA
                  href={business.phoneHref}
                  event="phone_click"
                  payload={{ location: "accessibility_page" }}
                  className="font-bold text-blue-600 hover:underline"
                >
                  {business.phone}
                </TrackedA>
              </li>
              <li>
                Email:{" "}
                <TrackedA
                  href={`mailto:${business.email}?subject=Accessibility%20request`}
                  event="email_click"
                  payload={{ location: "accessibility_page" }}
                  className="font-bold text-blue-600 hover:underline"
                >
                  {business.email}
                </TrackedA>
              </li>
              <li>
                Visit: {business.address.street}, {business.address.city}, {business.address.region}{" "}
                {business.address.postalCode} · {business.hoursSummary}
              </li>
            </ul>
          </div>

          <p className="text-sm text-slate-600">
            Related:{" "}
            <Link href="/privacy" className="font-semibold text-blue-600 hover:underline">
              Privacy Policy
            </Link>{" "}
            ·{" "}
            <Link href="/contact" className="font-semibold text-blue-600 hover:underline">
              Contact
            </Link>
            .
          </p>
        </div>
      </Section>
    </>
  );
}
