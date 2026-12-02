import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/db";
import { getClientIp, lookupGeo } from "@/lib/geo";

const eventSchema = z.object({
  name: z.string().min(1).max(80),
  path: z.string().max(500).optional(),
  title: z.string().max(300).optional(),
  referrer: z.string().max(500).optional(),
  payload: z.record(z.string(), z.unknown()).optional(),
});

const bodySchema = z.object({
  visitorId: z.string().min(8).max(80),
  sessionId: z.string().min(8).max(80),
  deviceType: z.string().max(40).optional(),
  browser: z.string().max(80).optional(),
  os: z.string().max(80).optional(),
  screenWidth: z.number().int().positive().max(10000).optional(),
  screenHeight: z.number().int().positive().max(10000).optional(),
  landingPage: z.string().max(500).optional(),
  referrer: z.string().max(500).optional(),
  utmSource: z.string().max(120).optional(),
  utmMedium: z.string().max(120).optional(),
  utmCampaign: z.string().max(120).optional(),
  utmContent: z.string().max(120).optional(),
  utmTerm: z.string().max(120).optional(),
  sourceType: z.string().max(40).optional(),
  events: z.array(eventSchema).min(1).max(25),
});

const recentKeys = new Map<string, number>();

function dedupe(key: string) {
  const now = Date.now();
  const prev = recentKeys.get(key) || 0;
  if (now - prev < 800) return false;
  recentKeys.set(key, now);
  if (recentKeys.size > 5000) {
    for (const [k, t] of recentKeys) {
      if (now - t > 60_000) recentKeys.delete(k);
    }
  }
  return true;
}

function classifySource(referrer?: string, utmMedium?: string, utmSource?: string) {
  const medium = (utmMedium || "").toLowerCase();
  const source = (utmSource || "").toLowerCase();
  if (medium.includes("cpc") || medium.includes("ppc") || medium === "paid") return "Paid Search";
  if (medium === "email") return "Email";
  if (medium === "social" || ["facebook", "instagram", "tiktok", "linkedin", "youtube"].includes(source))
    return "Social";
  if (!referrer) return "Direct";
  try {
    const host = new URL(referrer).hostname;
    if (/google\.|bing\.|yahoo\.|duckduckgo\./i.test(host)) return "Organic Search";
    if (/facebook\.|instagram\.|t\.co|twitter\.|linkedin\.|youtube\./i.test(host)) return "Social";
    return "Referral";
  } catch {
    return "Other";
  }
}

export async function POST(req: Request) {
  let json: unknown;
  try {
    json = await req.json();
  } catch {
    return NextResponse.json({ ok: false }, { status: 400 });
  }

  const parsed = bodySchema.safeParse(json);
  if (!parsed.success) {
    return NextResponse.json({ ok: false }, { status: 400 });
  }

  const data = parsed.data;
  const allowed = data.events.filter((e) =>
    dedupe(`${data.visitorId}:${data.sessionId}:${e.name}:${e.path || ""}`),
  );
  if (!allowed.length) {
    return NextResponse.json({ ok: true, accepted: 0 });
  }

  const ip = getClientIp(req);
  const existing = await prisma.visitor.findUnique({ where: { id: data.visitorId } });
  let geo = {
    country: existing?.country || undefined,
    region: existing?.region || undefined,
    city: existing?.city || undefined,
  };
  if (!existing?.country) {
    geo = { ...geo, ...(await lookupGeo(ip)) };
  }

  const sourceType =
    data.sourceType || classifySource(data.referrer, data.utmMedium, data.utmSource);

  await prisma.$transaction(async (tx) => {
    await tx.visitor.upsert({
      where: { id: data.visitorId },
      create: {
        id: data.visitorId,
        country: geo.country,
        region: geo.region,
        city: geo.city,
        deviceType: data.deviceType,
        browser: data.browser,
        os: data.os,
        screenWidth: data.screenWidth,
        screenHeight: data.screenHeight,
      },
      update: {
        lastSeenAt: new Date(),
        country: geo.country || undefined,
        region: geo.region || undefined,
        city: geo.city || undefined,
        deviceType: data.deviceType || undefined,
        browser: data.browser || undefined,
        os: data.os || undefined,
        screenWidth: data.screenWidth,
        screenHeight: data.screenHeight,
      },
    });

    await tx.session.upsert({
      where: { id: data.sessionId },
      create: {
        id: data.sessionId,
        visitorId: data.visitorId,
        landingPage: data.landingPage,
        referrer: data.referrer,
        utmSource: data.utmSource,
        utmMedium: data.utmMedium,
        utmCampaign: data.utmCampaign,
        utmContent: data.utmContent,
        utmTerm: data.utmTerm,
        sourceType,
      },
      update: {
        lastActiveAt: new Date(),
      },
    });

    await tx.analyticsEvent.createMany({
      data: allowed.map((e) => ({
        visitorId: data.visitorId,
        sessionId: data.sessionId,
        name: e.name,
        path: e.path,
        title: e.title,
        referrer: e.referrer || data.referrer,
        payloadJson: e.payload ? JSON.stringify(e.payload) : null,
      })),
    });
  });

  return NextResponse.json({ ok: true, accepted: allowed.length });
}
