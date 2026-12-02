import Link from "next/link";
import { notFound } from "next/navigation";
import { business } from "@/lib/site";
import { getServiceArea, serviceAreas } from "@/lib/areas";
import { buildMetadata, faqJsonLd, webPageJsonLd } from "@/lib/seo";
import { JsonLd } from "@/components/ui/JsonLd";
import { Breadcrumbs } from "@/components/shared/Breadcrumbs";
import { Section, SectionHeading } from "@/components/ui/Section";
import { TrackedA } from "@/components/ui/TrackedLink";

export function generateStaticParams() {
  return serviceAreas.map((a) => ({ slug: a.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const area = getServiceArea(slug);
  if (!area) return {};
  return buildMetadata({
    title: area.title,
    description: area.description,
    path: `/areas/${area.slug}`,
  });
}

export default async function AreaPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const area = getServiceArea(slug);
  if (!area) notFound();

  return (
    <>
      <JsonLd
        data={webPageJsonLd({
          path: `/areas/${area.slug}`,
          title: area.h1,
          description: area.description,
        })}
      />
      <JsonLd data={faqJsonLd(area.faqs)} />

      <section className="border-b border-line bg-navy-950 pb-14 pt-10 text-white sm:pb-16 sm:pt-12">
        <div className="container-x">
          <Breadcrumbs
            dark
            items={[
              { name: "Home", path: "/" },
              { name: "Areas", path: `/areas/${area.slug}` },
              { name: area.name, path: `/areas/${area.slug}` },
            ]}
          />
          <p className="eyebrow mt-2 text-blue-400">
            Commercial · near {area.name}
          </p>
          <h1 className="headline-lg mt-4 max-w-3xl text-white">{area.h1}</h1>
          <p className="mt-5 max-w-2xl text-lg text-white/70">{area.lede}</p>
          <p className="mt-3 text-sm text-white/50">{area.driveNote}</p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link href="/estimate" className="btn-primary">
              Free photo estimate
            </Link>
            <TrackedA
              href={business.phoneHref}
              event="phone_click"
              payload={{ location: `area_${area.slug}` }}
              className="btn-ghost-light"
            >
              Call {business.phone}
            </TrackedA>
          </div>
        </div>
      </section>

      <Section tone="paper" labelledBy="area-why">
        <div className="container-x grid gap-10 lg:grid-cols-2">
          <SectionHeading
            id="area-why"
            eyebrow={area.regionLabel}
            title={`Why ${area.name} drivers choose our Vacaville shop`}
            lede={`We are at ${business.address.street} - easy for ${area.name} and surrounding Solano County drivers who want clear estimates and warranty-backed work.`}
          />
          <ul className="space-y-3">
            {area.highlights.map((h) => (
              <li
                key={h}
                className="rounded-xl border border-line bg-mist/50 px-4 py-3 text-sm font-semibold text-navy-900"
              >
                {h}
              </li>
            ))}
          </ul>
        </div>
      </Section>

      <Section tone="mist" labelledBy="area-faq">
        <div className="container-x max-w-3xl">
          <SectionHeading id="area-faq" eyebrow="FAQ" title={`${area.name} questions`} />
          <dl className="mt-8 space-y-5">
            {area.faqs.map((f) => (
              <div key={f.q} className="rounded-2xl border border-line bg-paper p-5">
                <dt className="font-extrabold text-navy-900">{f.q}</dt>
                <dd className="mt-2 text-sm leading-relaxed text-slate-600">{f.a}</dd>
              </div>
            ))}
          </dl>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link href="/services/collision-repair" className="btn-ghost-dark">
              Collision repair
            </Link>
            <Link href="/services/adas-calibration" className="btn-ghost-dark">
              ADAS calibration
            </Link>
            <Link href="/es" className="btn-ghost-dark">
              Español
            </Link>
          </div>
        </div>
      </Section>
    </>
  );
}
