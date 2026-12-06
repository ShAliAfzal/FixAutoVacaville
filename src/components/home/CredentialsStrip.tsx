import { BadgeCheck, Shield, CarFront, Scale, Wrench } from "lucide-react";
import Link from "next/link";
import { business } from "@/lib/site";

const baseItems = [
  {
    icon: Shield,
    title: "Nationwide lifetime warranty",
    body: "Fix Auto USA limited lifetime warranty on qualifying repairs",
  },
  {
    icon: CarFront,
    title: `${business.rentalPartner} rental partner`,
    body: "Help coordinating a rental while repairs are underway",
    href: "/services/rental",
  },
  {
    icon: Wrench,
    title: "ADAS-aware repairs",
    body: "Sensors and cameras identified after collision work",
    href: "/services/adas-calibration",
  },
  {
    icon: Scale,
    title: "You choose the shop",
    body: "California drivers can pick their repairer",
    href: "/guides/california-choose-your-repair-shop",
  },
] as const;

export function CredentialsStrip() {
  const items = [
    ...(business.barLicense
      ? ([
          {
            icon: BadgeCheck,
            title: `BAR #${business.barLicense}`,
            body: "Licensed California Automotive Repair Dealer",
            href: business.barLookupUrl,
            external: true as const,
          },
        ] as const)
      : []),
    ...baseItems,
  ];
  const colsClass = business.barLicense
    ? "grid gap-3 sm:grid-cols-2 lg:grid-cols-5 lg:gap-2"
    : "grid gap-3 sm:grid-cols-2 lg:grid-cols-4 lg:gap-2";

  return (
    <section aria-label="Shop credentials" className="border-b border-line bg-navy-950 text-white">
      <div className="container-x py-5 sm:py-6">
        <ul className={colsClass}>
          {items.map((item) => {
            const Icon = item.icon;
            const inner = (
              <>
                <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-white/10 text-blue-300">
                  <Icon className="h-4 w-4" aria-hidden="true" />
                </span>
                <span className="min-w-0">
                  <span className="block text-sm font-extrabold text-white">{item.title}</span>
                  <span className="mt-0.5 block text-xs leading-snug text-white/60">{item.body}</span>
                </span>
              </>
            );
            const href = "href" in item ? item.href : undefined;
            const external = "external" in item && item.external;
            return (
              <li key={item.title}>
                {href ? (
                  <Link
                    href={href}
                    {...(external
                      ? { target: "_blank", rel: "noopener noreferrer" }
                      : {})}
                    className="flex h-full items-start gap-3 rounded-xl border border-white/10 bg-white/[0.04] px-3 py-3 transition hover:border-blue-400/40 hover:bg-white/[0.07]"
                  >
                    {inner}
                  </Link>
                ) : (
                  <div className="flex h-full items-start gap-3 rounded-xl border border-white/10 bg-white/[0.04] px-3 py-3">
                    {inner}
                  </div>
                )}
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
