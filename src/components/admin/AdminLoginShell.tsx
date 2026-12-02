import Image from "next/image";
import Link from "next/link";
import { MapPin, ExternalLink, Shield } from "lucide-react";
import { SITE_URL, business, fullAddress } from "@/lib/site";

type Props = {
  portal: "staff" | "developer";
  title: string;
  subtitle: string;
  children: React.ReactNode;
  footer?: React.ReactNode;
};

export function AdminLoginShell({ portal, title, subtitle, children, footer }: Props) {
  const host = SITE_URL.replace(/^https?:\/\//, "");
  const isDeveloper = portal === "developer";

  return (
    <div className="relative flex min-h-screen overflow-hidden bg-navy-950 text-white">
      {/* Atmosphere */}
      <div className="pointer-events-none absolute inset-0" aria-hidden="true">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_80%_60%_at_10%_10%,rgb(43_114_234_/_0.35),transparent_55%),radial-gradient(ellipse_70%_50%_at_90%_90%,rgb(26_95_214_/_0.22),transparent_50%),linear-gradient(160deg,#061427_0%,#0a1f3d_45%,#07182c_100%)]" />
        <div
          className="absolute inset-0 opacity-[0.07]"
          style={{
            backgroundImage:
              "linear-gradient(rgb(255 255 255 / 0.5) 1px, transparent 1px), linear-gradient(90deg, rgb(255 255 255 / 0.5) 1px, transparent 1px)",
            backgroundSize: "48px 48px",
            maskImage: "radial-gradient(ellipse at center, black 20%, transparent 75%)",
          }}
        />
        <div className="absolute -left-24 top-1/4 h-72 w-72 rounded-full bg-blue-500/20 blur-3xl" />
        <div className="absolute -right-16 bottom-1/4 h-80 w-80 rounded-full bg-blue-600/15 blur-3xl" />
      </div>

      <div className="relative z-10 mx-auto flex w-full max-w-6xl flex-col justify-center gap-8 px-4 py-10 sm:px-6 lg:flex-row lg:items-stretch lg:gap-0 lg:px-8 lg:py-16">
        {/* Brand panel */}
        <aside className="flex flex-1 flex-col justify-between rounded-3xl border border-white/10 bg-white/[0.04] p-7 shadow-[0_24px_80px_-32px_rgb(0_0_0_/_0.55)] backdrop-blur-md lg:rounded-r-none lg:border-r-0 lg:p-10">
          <div>
            <div className="flex items-center gap-3">
              <span className="relative inline-flex shrink-0">
                <span
                  className="pointer-events-none absolute -inset-3 rounded-2xl bg-blue-500/20 blur-xl"
                  aria-hidden="true"
                />
                <Image
                  src="/brand/fixauto-logo-white.png"
                  alt="Fix Auto"
                  width={140}
                  height={50}
                  className="relative h-12 w-auto object-contain sm:h-14"
                  priority
                />
              </span>
              <span className="hidden h-10 w-px shrink-0 bg-white/20 sm:block" aria-hidden="true" />
              <span className="hidden flex-col sm:flex">
                <span className="text-[0.62rem] font-bold uppercase tracking-[0.22em] text-blue-300">
                  Location
                </span>
                <span className="text-lg font-extrabold tracking-wide text-white">Vacaville</span>
              </span>
            </div>

            <div
              className={`mt-8 flex w-fit items-center gap-2 rounded-full border px-3 py-1.5 text-[0.68rem] font-bold uppercase tracking-[0.18em] ${
                isDeveloper
                  ? "border-signal/40 bg-signal/10 text-signal"
                  : "border-blue-400/40 bg-blue-500/15 text-blue-200"
              }`}
            >
              <Shield className="h-3.5 w-3.5 shrink-0" strokeWidth={2.5} />
              <span>{isDeveloper ? "Developer portal" : "Shop admin"}</span>
            </div>

            <h1 className="mt-6 max-w-md text-3xl font-extrabold tracking-tight text-white sm:text-4xl">
              {business.name}
            </h1>
            <p className="mt-3 max-w-sm text-sm leading-relaxed text-white/65">
              Secure operations console for authorized team members. Collision repair excellence,
              managed with precision.
            </p>
          </div>

          <div className="mt-10 space-y-4 border-t border-white/10 pt-6">
            <div className="flex items-start gap-3">
              <span className="mt-0.5 inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-blue-500/15 text-blue-300">
                <MapPin className="h-4 w-4" />
              </span>
              <div>
                <p className="text-[0.68rem] font-bold uppercase tracking-[0.16em] text-white/40">
                  Shop address
                </p>
                <p className="mt-1 text-sm font-semibold text-white">{fullAddress}</p>
                <p className="mt-0.5 text-xs text-white/50">{business.hoursSummary}</p>
              </div>
            </div>

            <a
              href={SITE_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="group flex items-center justify-between gap-3 rounded-2xl border border-white/10 bg-white/[0.05] px-4 py-3 transition hover:border-blue-400/40 hover:bg-white/[0.09]"
            >
              <div>
                <p className="text-[0.68rem] font-bold uppercase tracking-[0.16em] text-white/40">
                  Website
                </p>
                <p className="mt-0.5 text-sm font-bold text-blue-200 group-hover:text-blue-100">
                  {host}
                </p>
              </div>
              <ExternalLink className="h-4 w-4 text-blue-300/80 transition group-hover:translate-x-0.5 group-hover:text-blue-200" />
            </a>

            <a
              href={business.phoneHref}
              className="block text-sm font-semibold text-white/70 transition hover:text-white"
            >
              {business.phone}
            </a>
          </div>
        </aside>

        {/* Form panel */}
        <section className="flex w-full flex-col justify-center rounded-3xl border border-white/10 bg-paper p-7 text-ink shadow-lift sm:p-9 lg:w-[26.5rem] lg:shrink-0 lg:rounded-l-none lg:border-l-0">
          <div>
            <p
              className={`text-[0.68rem] font-bold uppercase tracking-[0.2em] ${
                isDeveloper ? "text-amber-600" : "text-blue-600"
              }`}
            >
              {isDeveloper ? "Developer" : "Admin"}
            </p>
            <h2 className="mt-2 text-2xl font-extrabold tracking-tight text-navy-900">{title}</h2>
            <p className="mt-2 text-sm leading-relaxed text-slate-600">{subtitle}</p>
          </div>

          <div className="mt-8">{children}</div>

          <div className="mt-8 space-y-3 border-t border-line pt-6 text-center text-xs text-slate-500">
            {footer ? <div>{footer}</div> : null}
            <p>
              <Link
                href="/"
                className="font-bold text-blue-600 transition hover:text-blue-500 hover:underline"
              >
                Back to website
              </Link>
              <span className="mx-1.5 text-slate-300">·</span>
              <a
                href={SITE_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="font-semibold text-slate-500 hover:text-navy-900"
              >
                {host}
              </a>
            </p>
          </div>
        </section>
      </div>
    </div>
  );
}
