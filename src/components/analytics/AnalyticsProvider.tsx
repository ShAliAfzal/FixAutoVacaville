"use client";

import { useEffect } from "react";
import { usePathname, useSearchParams } from "next/navigation";
import { initTracker, trackPageView } from "@/lib/tracker";

export function AnalyticsProvider() {
  const pathname = usePathname();
  const search = useSearchParams();

  useEffect(() => {
    if (pathname?.startsWith("/admin")) return;
    initTracker();
  }, [pathname]);

  useEffect(() => {
    if (pathname?.startsWith("/admin")) return;
    trackPageView();
  }, [pathname, search]);

  return null;
}
