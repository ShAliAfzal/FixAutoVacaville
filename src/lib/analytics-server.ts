import { prisma } from "@/lib/db";

export type DateRange = { from: Date; to: Date };

export function rangeFromPreset(preset: string, customFrom?: string, customTo?: string): DateRange {
  const to = new Date();
  to.setHours(23, 59, 59, 999);
  const from = new Date(to);

  switch (preset) {
    case "today":
      from.setHours(0, 0, 0, 0);
      break;
    case "yesterday": {
      from.setDate(from.getDate() - 1);
      from.setHours(0, 0, 0, 0);
      to.setDate(to.getDate() - 1);
      to.setHours(23, 59, 59, 999);
      break;
    }
    case "7d":
      from.setDate(from.getDate() - 6);
      from.setHours(0, 0, 0, 0);
      break;
    case "90d":
      from.setDate(from.getDate() - 89);
      from.setHours(0, 0, 0, 0);
      break;
    case "custom":
      if (customFrom && customTo) {
        return { from: new Date(customFrom), to: new Date(customTo) };
      }
      from.setDate(from.getDate() - 29);
      from.setHours(0, 0, 0, 0);
      break;
    case "30d":
    default:
      from.setDate(from.getDate() - 29);
      from.setHours(0, 0, 0, 0);
      break;
  }
  return { from, to };
}

export async function getAnalyticsOverview(range: DateRange) {
  const { from, to } = range;

  const [pageViews, sessions, visitors, leads, events] = await Promise.all([
    prisma.analyticsEvent.count({
      where: { name: "page_view", createdAt: { gte: from, lte: to } },
    }),
    prisma.session.count({ where: { startedAt: { gte: from, lte: to } } }),
    prisma.visitor.count({ where: { firstSeenAt: { gte: from, lte: to } } }),
    prisma.lead.count({
      where: { createdAt: { gte: from, lte: to }, deletedAt: null },
    }),
    prisma.analyticsEvent.findMany({
      where: { createdAt: { gte: from, lte: to }, name: "page_view" },
      select: { path: true, title: true, sessionId: true, createdAt: true },
    }),
  ]);

  const sessionRows = await prisma.session.findMany({
    where: { startedAt: { gte: from, lte: to } },
    select: { id: true, startedAt: true, lastActiveAt: true, sourceType: true },
  });

  let durationSum = 0;
  let bounced = 0;
  const viewsBySession = new Map<string, number>();
  for (const e of events) {
    viewsBySession.set(e.sessionId, (viewsBySession.get(e.sessionId) || 0) + 1);
  }
  for (const s of sessionRows) {
    durationSum += Math.max(0, s.lastActiveAt.getTime() - s.startedAt.getTime());
    if ((viewsBySession.get(s.id) || 0) <= 1) bounced += 1;
  }

  const avgSessionDurationMs = sessionRows.length ? durationSum / sessionRows.length : 0;
  const bounceRate = sessionRows.length ? bounced / sessionRows.length : 0;
  const conversionRate = sessions ? leads / sessions : 0;

  const sourceMap = new Map<string, number>();
  for (const s of sessionRows) {
    const key = s.sourceType || "Other";
    sourceMap.set(key, (sourceMap.get(key) || 0) + 1);
  }

  const pageMap = new Map<string, { title: string; views: number; sessions: Set<string> }>();
  for (const e of events) {
    const key = e.path || "/";
    const row = pageMap.get(key) || { title: e.title || key, views: 0, sessions: new Set() };
    row.views += 1;
    row.sessions.add(e.sessionId);
    if (e.title) row.title = e.title;
    pageMap.set(key, row);
  }

  const popularPages = [...pageMap.entries()]
    .map(([path, v]) => ({
      path,
      title: v.title,
      views: v.views,
      unique: v.sessions.size,
    }))
    .sort((a, b) => b.views - a.views)
    .slice(0, 12);

  const dayMap = new Map<string, number>();
  for (const e of events) {
    const key = e.createdAt.toISOString().slice(0, 10);
    dayMap.set(key, (dayMap.get(key) || 0) + 1);
  }
  const trafficOverTime = [...dayMap.entries()]
    .sort((a, b) => a[0].localeCompare(b[0]))
    .map(([date, views]) => ({ date, views }));

  const visitorsGeo = await prisma.visitor.groupBy({
    by: ["country"],
    where: { lastSeenAt: { gte: from, lte: to }, country: { not: null } },
    _count: { _all: true },
    orderBy: { _count: { country: "desc" } },
    take: 15,
  });

  const regionGeo = await prisma.visitor.groupBy({
    by: ["region"],
    where: { lastSeenAt: { gte: from, lte: to }, region: { not: null } },
    _count: { _all: true },
    orderBy: { _count: { region: "desc" } },
    take: 15,
  });

  const cityGeo = await prisma.visitor.groupBy({
    by: ["city"],
    where: { lastSeenAt: { gte: from, lte: to }, city: { not: null } },
    _count: { _all: true },
    orderBy: { _count: { city: "desc" } },
    take: 15,
  });

  const devices = await prisma.visitor.groupBy({
    by: ["deviceType"],
    where: { lastSeenAt: { gte: from, lte: to }, deviceType: { not: null } },
    _count: { _all: true },
  });

  return {
    kpis: {
      pageViews,
      sessions,
      visitors,
      leads,
      avgSessionDurationSec: Math.round(avgSessionDurationMs / 1000),
      bounceRate,
      conversionRate,
    },
    trafficOverTime,
    sources: [...sourceMap.entries()].map(([name, count]) => ({ name, count })),
    popularPages,
    geo: {
      countries: visitorsGeo.map((g) => ({ name: g.country || "Unknown", count: g._count._all })),
      regions: regionGeo.map((g) => ({ name: g.region || "Unknown", count: g._count._all })),
      cities: cityGeo.map((g) => ({ name: g.city || "Unknown", count: g._count._all })),
    },
    devices: devices.map((d) => ({ name: d.deviceType || "Unknown", count: d._count._all })),
  };
}
