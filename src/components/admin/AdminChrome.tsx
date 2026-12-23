"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import {
  BarChart3,
  Briefcase,
  ClipboardList,
  ExternalLink,
  FileText,
  LayoutDashboard,
  LogOut,
  Menu,
  Settings,
  Users,
  X,
} from "lucide-react";
import type { AdminRole } from "@/lib/auth";
import { SITE_URL, business } from "@/lib/site";

const STAFF_NAV = [
  { href: "/admin", label: "Overview", icon: LayoutDashboard, exact: true },
  { href: "/admin/analytics", label: "Analytics", icon: BarChart3 },
  { href: "/admin/leads", label: "Leads", icon: Users },
  { href: "/admin/client-review", label: "Chat review", icon: ClipboardList },
  { href: "/admin/careers", label: "Applications", icon: Briefcase },
] as const;

const DEVELOPER_NAV = [
  { href: "/admin/blog", label: "Blog", icon: FileText },
  { href: "/admin/leads", label: "Leads", icon: Users },
  { href: "/admin/client-review", label: "Chat review", icon: ClipboardList },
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
  const [navOpen, setNavOpen] = useState(false);
  const nav = role === "developer" ? DEVELOPER_NAV : STAFF_NAV;
  const loginPath = role === "developer" ? "/admin/developer/login" : "/admin/login";
  const homeHref = role === "developer" ? "/admin/blog" : "/admin";

  useEffect(() => {
    setNavOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!navOpen) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prev;
    };
  }, [navOpen]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setNavOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  async function logout() {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push(loginPath);
    router.refresh();
  }

  const navLinks = (
    <>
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
            onClick={() => setNavOpen(false)}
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
    </>
  );

  const sidebarBody = (
    <>
      <div className="border-b border-white/10 px-4 py-4">
        <div className="flex items-center justify-between gap-2">
          <Link
            href={homeHref}
            className="inline-flex items-center gap-3"
            aria-label="Fix Auto Vacaville admin home"
            onClick={() => setNavOpen(false)}
          >
            <Image
              src="/brand/fixauto-logo-white.png"
              alt="Fix Auto"
              width={110}
              height={40}
              className="h-9 w-auto object-contain"
              priority
            />
          </Link>
          <button
            type="button"
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-white/20 text-white lg:hidden"
            aria-label="Close menu"
            onClick={() => setNavOpen(false)}
          >
            <X className="h-5 w-5" />
          </button>
        </div>
        <p className="mt-3 text-[0.65rem] font-bold uppercase tracking-[0.18em] text-white/45">
          {role === "developer" ? "Developer tools" : "Shop operations"}
        </p>
      </div>
      <nav className="flex-1 space-y-0.5 overflow-y-auto px-3 py-4">{navLinks}</nav>
      <div className="border-t border-white/10 px-4 py-4">
        <p className="truncate text-xs font-medium text-white/90">{name}</p>
        <p className="truncate text-[0.7rem] text-white/45">{email}</p>
        <p className="mt-1 text-[0.65rem] font-bold uppercase tracking-wide text-signal">{role}</p>
        <a
          href={SITE_URL}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-3 block truncate text-[0.7rem] font-semibold text-blue-300 hover:text-blue-200 hover:underline"
        >
          {SITE_URL.replace(/^https?:\/\//, "")}
        </a>
      </div>
    </>
  );

  return (
    <div className="flex min-h-screen bg-mist">
      {/* Desktop sidebar */}
      <aside className="fixed inset-y-0 left-0 z-40 hidden w-60 flex-col bg-navy-950 text-white lg:flex">
        {sidebarBody}
      </aside>

      {/* Mobile drawer */}
      <div
        className={`fixed inset-0 z-50 lg:hidden ${navOpen ? "pointer-events-auto" : "pointer-events-none"}`}
        aria-hidden={!navOpen}
      >
        <button
          type="button"
          className={`absolute inset-0 bg-navy-950/50 transition-opacity ${
            navOpen ? "opacity-100" : "opacity-0"
          }`}
          aria-label="Close menu"
          onClick={() => setNavOpen(false)}
        />
        <aside
          className={`absolute inset-y-0 left-0 flex w-[min(18rem,88vw)] flex-col bg-navy-950 text-white shadow-lift transition-transform duration-200 ${
            navOpen ? "translate-x-0" : "-translate-x-full"
          }`}
        >
          {sidebarBody}
        </aside>
      </div>

      <div className="flex min-h-screen w-full min-w-0 flex-1 flex-col lg:pl-60">
        <header className="sticky top-0 z-30 flex h-14 items-center justify-between gap-2 border-b border-line bg-paper px-3 shadow-sm sm:gap-3 sm:px-6">
          <div className="flex min-w-0 items-center gap-2 sm:gap-3">
            <button
              type="button"
              className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-line text-navy-900 lg:hidden"
              aria-expanded={navOpen}
              aria-label={navOpen ? "Close menu" : "Open menu"}
              onClick={() => setNavOpen((v) => !v)}
            >
              {navOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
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
          <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
            <a
              href={SITE_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-lg border border-blue-200 bg-blue-50 px-2.5 py-1.5 text-sm font-semibold text-blue-700 transition hover:bg-blue-100 sm:px-3"
            >
              <ExternalLink className="h-4 w-4" />
              <span className="hidden sm:inline">View site</span>
            </a>
            <button
              type="button"
              onClick={() => void logout()}
              className="inline-flex items-center gap-2 rounded-lg border border-line bg-paper px-2.5 py-1.5 text-sm font-semibold text-charcoal transition hover:bg-mist sm:px-3"
            >
              <LogOut className="h-4 w-4" />
              <span className="hidden sm:inline">Log out</span>
            </button>
          </div>
        </header>
        <main className="min-w-0 flex-1 p-3 sm:p-6">{children}</main>
      </div>
    </div>
  );
}
