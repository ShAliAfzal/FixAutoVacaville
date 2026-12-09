"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  BarChart3,
  Briefcase,
  ExternalLink,
  FileText,
  LayoutDashboard,
  LogOut,
  Settings,
  Users,
} from "lucide-react";
import type { AdminRole } from "@/lib/auth";
import { SITE_URL, business } from "@/lib/site";

const STAFF_NAV = [
  { href: "/admin", label: "Overview", icon: LayoutDashboard, exact: true },
  { href: "/admin/analytics", label: "Analytics", icon: BarChart3 },
  { href: "/admin/leads", label: "Leads", icon: Users },
  { href: "/admin/careers", label: "Applications", icon: Briefcase },
] as const;

const DEVELOPER_NAV = [
  { href: "/admin/blog", label: "Blog", icon: FileText },
  { href: "/admin/leads", label: "Leads", icon: Users },
  { href: "/admin/careers", label: "Careers", icon: Briefcase },
  { href: "/admin/settings", label: "Settings", icon: Settings },
] as const;

type Props = {
  email: string;
  name: string;
  role: AdminRole;
  children: React.ReactNode;
};

export function AdminChrome({ email, name, role, children }: Props) {
  const pathname = usePathname();
  const router = useRouter();
  const nav = role === "developer" ? DEVELOPER_NAV : STAFF_NAV;
  const loginPath = role === "developer" ? "/admin/developer/login" : "/admin/login";
  const homeHref = role === "developer" ? "/admin/blog" : "/admin";

  async function logout() {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push(loginPath);
    router.refresh();
  }

  return (
    <div className="flex min-h-screen bg-mist">
      <aside className="fixed inset-y-0 left-0 z-40 flex w-60 flex-col bg-navy-950 text-white">
        <div className="border-b border-white/10 px-4 py-4">
          <Link href={homeHref} className="inline-flex items-center gap-3" aria-label="Fix Auto Vacaville admin home">
            <Image
              src="/brand/fixauto-logo-white.png"
              alt="Fix Auto"
              width={110}
              height={40}
              className="h-9 w-auto object-contain"
              priority
            />
          </Link>
          <p className="mt-3 text-[0.65rem] font-bold uppercase tracking-[0.18em] text-white/45">
            {role === "developer" ? "Developer tools" : "Shop operations"}
          </p>
        </div>
        <nav className="flex-1 space-y-0.5 px-3 py-4">
          {nav.map((item) => {
            const { href, label, icon: Icon } = item;
            const active =
              "exact" in item && item.exact
                ? pathname === href
                : pathname === href || pathname.startsWith(`${href}/`);
            return (
              <Link
                key={href}
                href={href}
                className={`flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-semibold transition-colors ${
                  active
                    ? "bg-white/12 text-white"
                    : "text-white/70 hover:bg-white/6 hover:text-white"
                }`}
              >
                <Icon className="h-4 w-4 shrink-0 opacity-90" strokeWidth={2} />
                {label}
              </Link>
            );
          })}
          <a
            href={SITE_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-3 flex items-center gap-3 rounded-lg border border-white/10 bg-white/5 px-3 py-2.5 text-sm font-semibold text-blue-300 transition hover:bg-white/10 hover:text-white"
          >
            <ExternalLink className="h-4 w-4 shrink-0" strokeWidth={2} />
            View website
          </a>
        </nav>
        <div className="border-t border-white/10 px-4 py-4">
          <p className="truncate text-xs font-medium text-white/90">{name}</p>
          <p className="truncate text-[0.7rem] text-white/45">{email}</p>
          <p className="mt-1 text-[0.65rem] font-bold uppercase tracking-wide text-signal">
            {role}
          </p>
          <a
            href={SITE_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-3 block truncate text-[0.7rem] font-semibold text-blue-300 hover:text-blue-200 hover:underline"
          >
            {SITE_URL.replace(/^https?:\/\//, "")}
          </a>
        </div>
      </aside>

      <div className="flex min-h-screen flex-1 flex-col pl-60">
        <header className="sticky top-0 z-30 flex h-14 items-center justify-between gap-3 border-b border-line bg-paper px-6 shadow-sm">
          <div className="flex min-w-0 items-center gap-3">
            <Image
              src="/brand/fixauto-logo-navy.png"
              alt=""
              width={88}
              height={32}
              className="hidden h-7 w-auto object-contain sm:block"
            />
            <div className="min-w-0">
              <p className="truncate text-sm font-semibold text-charcoal">{business.name}</p>
              <a
                href={SITE_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="hidden truncate text-xs font-semibold text-blue-600 hover:underline sm:inline"
              >
                {SITE_URL.replace(/^https?:\/\//, "")}
              </a>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <a
              href={SITE_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-lg border border-blue-200 bg-blue-50 px-3 py-1.5 text-sm font-semibold text-blue-700 transition hover:bg-blue-100"
            >
              <ExternalLink className="h-4 w-4" />
              <span className="hidden sm:inline">View site</span>
            </a>
            <button
              type="button"
              onClick={() => void logout()}
              className="inline-flex items-center gap-2 rounded-lg border border-line bg-paper px-3 py-1.5 text-sm font-semibold text-charcoal transition hover:bg-mist"
            >
              <LogOut className="h-4 w-4" />
              Log out
            </button>
          </div>
        </header>
        <main className="flex-1 p-6">{children}</main>
      </div>
    </div>
  );
}
