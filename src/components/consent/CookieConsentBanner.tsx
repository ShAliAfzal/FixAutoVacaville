"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  applyGoogleConsentMode,
  loadGtm,
  readStoredConsent,
  writeStoredConsent,
  type ConsentChoice,
} from "@/lib/consent";
import { setAnalyticsConsent } from "@/lib/tracker";

const GTM_ID = process.env.NEXT_PUBLIC_GTM_ID ?? "";

function applyChoice(choice: ConsentChoice) {
  writeStoredConsent(choice);
  setAnalyticsConsent(choice.analytics);
  applyGoogleConsentMode(choice);
  if (choice.ads && GTM_ID) loadGtm(GTM_ID);
}

export function CookieConsentBanner() {
  const [ready, setReady] = useState(false);
  const [open, setOpen] = useState(false);
  const [manage, setManage] = useState(false);
  const [analytics, setAnalytics] = useState(true);
  const [ads, setAds] = useState(true);

  useEffect(() => {
    const existing = readStoredConsent();
    if (existing) {
      setAnalyticsConsent(existing.analytics);
      applyGoogleConsentMode(existing);
      if (existing.ads && GTM_ID) loadGtm(GTM_ID);
      setOpen(false);
    } else {
      applyGoogleConsentMode({ analytics: false, ads: false });
      setAnalyticsConsent(false);
      setOpen(true);
    }
    setReady(true);
  }, []);

  if (!ready || !open) return null;

  return (
    <div
      role="dialog"
      aria-modal="false"
      aria-labelledby="cookie-consent-title"
      className="fixed inset-x-0 bottom-0 z-[90] border-t border-line bg-navy-950/97 p-4 text-white shadow-[0_-12px_40px_rgb(0_0_0_/_0.35)] backdrop-blur-md md:p-5"
    >
      <div className="container-x max-w-4xl">
        <h2 id="cookie-consent-title" className="text-base font-extrabold tracking-tight sm:text-lg">
          Cookies &amp; privacy
        </h2>
        <p className="mt-2 max-w-3xl text-sm leading-relaxed text-white/75">
          We use cookies to keep the site working and, if you allow it, to understand how people use
          the site and measure advertising. Details are in our{" "}
          <Link href="/privacy" className="font-semibold text-blue-300 underline-offset-2 hover:underline">
            Privacy Policy
          </Link>
          .
        </p>

        {manage ? (
          <div className="mt-4 grid gap-3 rounded-xl border border-white/10 bg-white/[0.04] p-3 sm:grid-cols-2">
            <label className="flex cursor-pointer items-start gap-3 text-sm">
              <input
                type="checkbox"
                checked={analytics}
                onChange={(e) => setAnalytics(e.target.checked)}
                className="mt-1 h-4 w-4 rounded border-white/30"
              />
              <span>
                <span className="font-bold text-white">Analytics</span>
                <span className="mt-0.5 block text-white/60">
                  Helps us see which pages and calls to action are useful.
                </span>
              </span>
            </label>
            <label className="flex cursor-pointer items-start gap-3 text-sm">
              <input
                type="checkbox"
                checked={ads}
                onChange={(e) => setAds(e.target.checked)}
                className="mt-1 h-4 w-4 rounded border-white/30"
              />
              <span>
                <span className="font-bold text-white">Advertising</span>
                <span className="mt-0.5 block text-white/60">
                  Used to measure ads and keep marketing relevant.
                </span>
              </span>
            </label>
          </div>
        ) : null}

        <div className="mt-4 flex flex-col gap-2 sm:flex-row sm:flex-wrap sm:items-center">
          <button
            type="button"
            className="btn-primary !min-h-11 w-full justify-center sm:w-auto"
            onClick={() => {
              applyChoice({ analytics: true, ads: true });
              setOpen(false);
            }}
          >
            Accept all
          </button>
          <button
            type="button"
            className="btn-ghost-light !min-h-11 w-full justify-center sm:w-auto"
            onClick={() => {
              applyChoice({ analytics: false, ads: false });
              setOpen(false);
            }}
          >
            Essential only
          </button>
          {manage ? (
            <button
              type="button"
              className="btn-ghost-light !min-h-11 w-full justify-center sm:w-auto"
              onClick={() => {
                applyChoice({ analytics, ads });
                setOpen(false);
              }}
            >
              Save choices
            </button>
          ) : (
            <button
              type="button"
              className="min-h-11 w-full rounded-xl px-4 text-sm font-bold text-blue-300 underline-offset-2 hover:underline sm:w-auto"
              onClick={() => setManage(true)}
            >
              Manage preferences
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
