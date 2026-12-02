/** Privacy-conscious geo lookup. Never returns raw IP to clients. */
export async function lookupGeo(ip: string): Promise<{
  country?: string;
  region?: string;
  city?: string;
}> {
  if (!ip || ip === "127.0.0.1" || ip === "::1" || ip.startsWith("192.168.") || ip.startsWith("10.")) {
    return { country: "US", region: "CA", city: "Local" };
  }

  try {
    const res = await fetch(`https://ipapi.co/${encodeURIComponent(ip)}/json/`, {
      headers: { "User-Agent": "FixAutoVacavilleAnalytics/1.0" },
      signal: AbortSignal.timeout(2500),
      next: { revalidate: 86400 },
    });
    if (!res.ok) return {};
    const data = (await res.json()) as {
      country_name?: string;
      region?: string;
      city?: string;
      error?: boolean;
    };
    if (data.error) return {};
    return {
      country: data.country_name,
      region: data.region,
      city: data.city,
    };
  } catch {
    return {};
  }
}

export function getClientIp(req: Request): string {
  const xf = req.headers.get("x-forwarded-for");
  if (xf) return xf.split(",")[0]?.trim() || "0.0.0.0";
  const real = req.headers.get("x-real-ip");
  if (real) return real.trim();
  return "0.0.0.0";
}
