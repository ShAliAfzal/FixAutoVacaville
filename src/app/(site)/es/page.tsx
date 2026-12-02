import Link from "next/link";
import { business, fullAddress, SITE_URL } from "@/lib/site";
import { buildMetadata, faqJsonLd, webPageJsonLd } from "@/lib/seo";
import { JsonLd } from "@/components/ui/JsonLd";
import { Breadcrumbs } from "@/components/shared/Breadcrumbs";
import { QuickEstimateBar } from "@/components/lead/QuickEstimateBar";
import { TrackedA } from "@/components/ui/TrackedLink";
import { Section, SectionHeading } from "@/components/ui/Section";

const faqs = [
  {
    q: "¿Puedo enviar fotos para un estimado?",
    a: "Sí. Use el formulario en esta página o la página de estimado con fotos. Revisamos las fotos en horario de tienda y le llamamos.",
  },
  {
    q: "¿Trabajan con mi seguro?",
    a: "Sí. Trabajamos con las aseguradoras principales y ayudamos a documentar el reclamo.",
  },
  {
    q: "¿Tengo que usar el taller que recomienda el seguro?",
    a: "En California usted puede elegir su taller. Diga que usará Fix Auto Vacaville en 70 Peabody Road.",
  },
];

export const metadata = buildMetadata({
  title: "Reparación de Colisión en Vacaville, CA | Fix Auto Vacaville",
  description:
    "Taller de carrocería y colisión en Vacaville. Estimado con fotos gratis, ayuda con el seguro y garantía. 70 Peabody Road. Llame al (707) 898-7313.",
  path: "/es",
  locale: "es_US",
  languages: {
    "es-US": `${SITE_URL}/es`,
    "en-US": SITE_URL,
    "x-default": SITE_URL,
  },
});

export default function EspanolPage() {
  return (
    <>
      <JsonLd
        data={webPageJsonLd({
          path: "/es",
          title: "Reparación de colisión en Vacaville",
          description:
            "Página en español de Fix Auto Vacaville para estimados, seguro y reparación de colisión.",
          inLanguage: "es-US",
        })}
      />
      <JsonLd data={faqJsonLd(faqs)} />

      <section className="bg-navy-950 pb-16 pt-10 text-white sm:pb-20 sm:pt-12">
        <div className="container-x">
          <Breadcrumbs
            dark
            items={[
              { name: "Home", path: "/" },
              { name: "Español", path: "/es" },
            ]}
          />
          <div className="mt-8 grid items-start gap-10 lg:grid-cols-[1.1fr_0.9fr] lg:gap-12">
            <div>
              <p className="eyebrow text-blue-400">Español · Vacaville</p>
              <h1 className="headline-lg mt-4 text-white">
                Reparación de colisión y carrocería en Vacaville
              </h1>
              <p className="mt-5 max-w-xl text-lg text-white/70">
                Estimados claros, ayuda con el seguro y actualizaciones por mensaje de texto. Visítenos
                en {fullAddress}.
              </p>
              <ul className="mt-8 space-y-2 text-sm text-white/80">
                <li>Estimado con fotos sin compromiso</li>
                <li>Trabajamos con todas las aseguradoras</li>
                <li>Garantía limitada de por vida en reparaciones que califican</li>
                <li>Calibración ADAS cuando su vehículo lo requiere</li>
                <li>Horario: lunes a viernes, 9:00 a. m. a 5:00 p. m.</li>
              </ul>
              <div className="mt-8 flex flex-wrap gap-3">
                <TrackedA
                  href={business.phoneHref}
                  event="phone_click"
                  payload={{ location: "es_page" }}
                  className="btn-primary"
                >
                  Llamar {business.phone}
                </TrackedA>
                <Link href="/guides/california-choose-your-repair-shop" className="btn-ghost-light">
                  Elegir su taller (guía)
                </Link>
                <Link href="/financing" className="btn-ghost-light">
                  Opciones de pago
                </Link>
              </div>
              <p className="mt-6 text-xs text-white/45">
                English:{" "}
                <Link href="/" className="font-semibold text-blue-300 hover:underline">
                  {SITE_URL.replace(/^https?:\/\//, "")}
                </Link>
              </p>
            </div>
            <div>
              <p className="mb-2 text-[0.68rem] font-bold uppercase tracking-[0.16em] text-blue-300">
                Solicitar estimado
              </p>
              <QuickEstimateBar source="es_landing" variant="hero" locale="es" />
              <p className="mt-3 text-xs text-white/50">
                Puede escribir en español. Le llamamos para confirmar los detalles.
              </p>
            </div>
          </div>
        </div>
      </section>

      <Section tone="paper" labelledBy="es-faq">
        <div className="container-x max-w-3xl">
          <SectionHeading id="es-faq" eyebrow="Preguntas" title="Lo que más nos preguntan" />
          <dl className="mt-8 space-y-4">
            {faqs.map((f) => (
              <div key={f.q} className="rounded-2xl border border-line bg-mist/40 p-5">
                <dt className="font-extrabold text-navy-900">{f.q}</dt>
                <dd className="mt-2 text-sm text-slate-600">{f.a}</dd>
              </div>
            ))}
          </dl>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link href="/services/collision-repair" className="btn-ghost-dark">
              Reparación de colisión
            </Link>
            <Link href="/areas/fairfield" className="btn-ghost-dark">
              Cerca de Fairfield
            </Link>
            <Link href="/peabody-auto-body" className="btn-ghost-dark">
              Antes Peabody Auto Body
            </Link>
          </div>
        </div>
      </Section>
    </>
  );
}
