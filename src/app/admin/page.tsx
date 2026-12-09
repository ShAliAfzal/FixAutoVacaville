import Link from "next/link";
import { connection } from "next/server";
import { prisma } from "@/lib/db";
import { rangeFromPreset, getAnalyticsOverview } from "@/lib/analytics-server";
import { AdminPageHeader, DataTable, KpiCard, Td, Th } from "@/components/admin/admin-ui";

function formatDateTime(date: Date) {
  const day = date.toLocaleDateString(undefined, {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
  const time = date.toLocaleTimeString(undefined, {
    hour: "numeric",
    minute: "2-digit",
    second: "2-digit",
  });
  return { day, time };
}

export default async function AdminOverviewPage() {
  await connection();
  const range = rangeFromPreset("30d");
  const overview = await getAnalyticsOverview(range);

  const recentLeads = await prisma.lead.findMany({
    where: { deletedAt: null },
    orderBy: { createdAt: "desc" },
    take: 8,
    select: {
      id: true,
      name: true,
      email: true,
      service: true,
      status: true,
      createdAt: true,
    },
  });

  const newLeadsCount = await prisma.lead.count({
    where: { status: "new", deletedAt: null },
  });

  const kpis = overview.kpis;

  return (
    <>
      <AdminPageHeader
        title="Overview"
        description="Last 30 days of site activity and latest leads."
        actions={
          <Link
            href="/admin/leads"
            className="rounded-lg border border-line bg-paper px-4 py-2 text-sm font-semibold text-charcoal hover:bg-mist"
          >
            All leads ({newLeadsCount} new)
          </Link>
        }
      />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <KpiCard
          label="Page views"
          value={kpis.pageViews.toLocaleString()}
          help="Total pages viewed on the public website in the last 30 days."
        />
        <KpiCard
          label="Sessions"
          value={kpis.sessions.toLocaleString()}
          help="A session is one visit. If someone leaves and comes back later, that usually starts a new session."
        />
        <KpiCard
          label="Visitors"
          value={kpis.visitors.toLocaleString()}
          help="Approximate unique people who visited the site in this period."
        />
        <KpiCard
          label="Leads"
          value={kpis.leads.toLocaleString()}
          help="Estimate or chatbot requests submitted during this period."
        />
        <KpiCard
          label="Avg. session"
          value={`${kpis.avgSessionDurationSec}s`}
          help="Average time people spent active on the site during a visit."
        />
        <KpiCard
          label="Bounce rate"
          value={`${Math.round(kpis.bounceRate * 100)}%`}
          help="Percent of visits that viewed only one page and left. Lower is usually better."
        />
        <KpiCard
          label="Conversion"
          value={`${(kpis.conversionRate * 100).toFixed(1)}%`}
          help="Leads divided by sessions. Shows how often visits turn into contact requests."
        />
        <KpiCard
          label="Open leads"
          value={newLeadsCount}
          hint="Status: new"
          help="Leads still marked New and waiting for your team to follow up."
        />
      </div>

      <div className="mt-8 overflow-hidden rounded-xl border border-line bg-paper shadow-sm">
        <div className="border-b border-line px-4 py-3">
          <h2 className="text-sm font-bold text-navy-900">Recent leads</h2>
        </div>
        <DataTable>
          <thead>
            <tr>
              <Th>Name</Th>
              <Th>Service</Th>
              <Th>Status</Th>
              <Th>Date</Th>
              <Th>Time</Th>
              <Th>Action</Th>
            </tr>
          </thead>
          <tbody>
            {recentLeads.length === 0 ? (
              <tr>
                <Td className="text-slate-600" colSpan={6}>
                  No leads yet.
                </Td>
              </tr>
            ) : (
              recentLeads.map((lead) => {
                const when = formatDateTime(lead.createdAt);
                return (
                  <tr key={lead.id} className="hover:bg-mist/50">
                    <Td>
                      <span className="font-semibold text-navy-900">{lead.name}</span>
                      {lead.email ? (
                        <>
                          <br />
                          <span className="text-xs text-slate-600">{lead.email}</span>
                        </>
                      ) : null}
                    </Td>
                    <Td>{lead.service}</Td>
                    <Td>
                      <span
                        className={`inline-flex items-center gap-1.5 rounded-full border px-2 py-0.5 text-xs font-bold capitalize ${
                          lead.status === "new"
                            ? "border-sky-300 bg-sky-100 text-sky-900"
                            : lead.status === "contacted"
                              ? "border-amber-300 bg-amber-100 text-amber-950"
                              : lead.status === "qualified"
                                ? "border-violet-300 bg-violet-100 text-violet-950"
                                : lead.status === "converted"
                                  ? "border-emerald-400 bg-emerald-100 text-emerald-950"
                                  : lead.status === "lost"
                                    ? "border-rose-300 bg-rose-100 text-rose-950"
                                    : "border-line bg-mist text-slate-700"
                        }`}
                      >
                        <span
                          className={`h-1.5 w-1.5 rounded-full ${
                            lead.status === "new"
                              ? "bg-sky-500"
                              : lead.status === "contacted"
                                ? "bg-amber-500"
                                : lead.status === "qualified"
                                  ? "bg-violet-500"
                                  : lead.status === "converted"
                                    ? "bg-emerald-500"
                                    : lead.status === "lost"
                                      ? "bg-rose-500"
                                      : "bg-slate-400"
                          }`}
                        />
                        {lead.status}
                      </span>
                    </Td>
                    <Td className="text-xs font-semibold text-navy-900">{when.day}</Td>
                    <Td className="text-xs text-slate-600">{when.time}</Td>
                    <Td>
                      <Link
                        href={`/admin/leads?view=${encodeURIComponent(lead.id)}`}
                        className="text-sm font-semibold text-blue-600 hover:underline"
                      >
                        View
                      </Link>
                    </Td>
                  </tr>
                );
              })
            )}
          </tbody>
        </DataTable>
      </div>
    </>
  );
}
