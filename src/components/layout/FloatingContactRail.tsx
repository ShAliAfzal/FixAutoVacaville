"use client";

import { Mail, MessageSquare, Phone } from "lucide-react";
import { business } from "@/lib/site";
import { track } from "@/lib/analytics";

const actions = [
  {
    id: "call",
    label: `Call ${business.phone}`,
    href: business.phoneHref,
    icon: Phone,
    event: "phone_click" as const,
  },
  {
    id: "sms",
    label: `Text ${business.phone}`,
    href: business.smsHref,
    icon: MessageSquare,
    event: "sms_click" as const,
  },
  {
    id: "email",
    label: `Email ${business.email}`,
    href: business.emailHref,
    icon: Mail,
    event: "email_click" as const,
  },
] as const;

/**
 * Vertical Call / SMS / Email FAB stack (bottom-right), designed to sit
 * above the chatbot launcher without overlapping the open chat panel.
 */
export function FloatingContactRail({ className = "" }: { className?: string }) {
  return (
    <div
      className={`hidden w-full flex-col items-center gap-2.5 md:flex ${className}`}
      role="navigation"
      aria-label="Quick contact"
    >
      {actions.map((action) => {
        const Icon = action.icon;
        return (
          <a
            key={action.id}
            href={action.href}
            aria-label={action.label}
            onClick={() => track(action.event, { location: "floating_contact_rail" })}
            className="group inline-flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border border-navy-900/8 bg-paper text-navy-900 shadow-[0_10px_28px_-14px_rgb(6_20_39_/_0.55)] transition hover:-translate-y-0.5 hover:border-blue-400/40 hover:text-blue-600 hover:shadow-[0_16px_32px_-14px_rgb(26_95_214_/_0.45)] focus-visible:outline-offset-2"
          >
            <Icon className="h-[1.35rem] w-[1.35rem] stroke-[1.75]" aria-hidden="true" />
          </a>
        );
      })}
    </div>
  );
}
