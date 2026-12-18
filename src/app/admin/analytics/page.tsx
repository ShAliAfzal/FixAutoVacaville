import Link from "next/link";
import { connection } from "next/server";
import { rangeFromPreset, getAnalyticsOverview } from "@/lib/analytics-server";
import {
  AdminPageHeader,
  AdminPanel,
  BarChart,
  DataTable,
  KpiCard,
  LineAreaChart,
  Td,
  Th,
} from "@/components/admin/admin-ui";

const PRESETS = [
  { id: "today", label: "Today" },
  { id: "yesterday", label: "Yesterday" },
  { id: "7d", label: "7 days" },
  { id: "30d", label: "30 days" },
  { id: "90d", label: "90 days" },
] as const;

type Props = {
  searchParams: Promise<{ range?: string }>;
};

export default async function AdminAnalyticsPage({ searchParams }: Props) {
  await connection();
  const sp = await searchParams;
  const preset = PRESETS.some((p) => p.id === sp.range) ? (sp.range as string) : "30d";
  const range = rangeFromPreset(preset);
  const data = await getAnalyticsOverview(range);
  const { kpis } = data;

  return (
    <>
      <AdminPageHeader
        title="Analytics"
        description={`${range.from.toLocaleDateString()} to ${range.to.toLocaleDateString()}`}
        actions={
          <div className="flex w-full flex-wrap gap-2 sm:w-auto">
            {PRESETS.map((p) => (
              <Link
                key={p.id}
                href={`/admin/analytics?range=${p.id}`}
                className={`rounded-lg px-2.5 py-1.5 text-xs font-semibold sm:px-3 sm:text-sm ${
                  preset === p.id
                    ? "bg-navy-900 text-white"
                    : "border border-line bg-paper text-charcoal hover:bg-mist"
                }`}
              >
                {p.label}
              </Link>
            ))}
          </div>
        }
      />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <KpiCard
          label="Page views"
          value={kpis.pageViews.toLocaleString()}
          help="Total pages viewed on the public website in this date range."
        />
        <KpiCard
          label="Sessions"
          value={kpis.sessions.toLocaleString()}
          help="A session is one visit. Returning later usually starts a new session."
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
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <AdminPanel title="Traffic over time">
          <LineAreaChart points={data.trafficOverTime} />
        </AdminPanel>
        <AdminPanel title="Traffic sources">
          <BarChart
            items={data.sources.map((s) => ({ name: s.name, count: s.count }))}
          />
        </AdminPanel>
        <AdminPanel title="Devices">
          <BarChart
            items={data.devices.map((d) => ({ name: d.name, count: d.count }))}
          />
        </AdminPanel>
        <AdminPanel title="Popular pages">
          <DataTable>
            <thead>
              <tr>
                <Th>Page</Th>
                <Th>Views</Th>
                <Th>Unique sessions</Th>
              </tr>
            </thead>
            <tbody>
              {data.popularPages.length === 0 ? (
                <tr>
                  <Td colSpan={3} className="text-slate-600">
                    No page views in range.
                  </Td>
                </tr>
              ) : (
                data.popularPages.map((p) => (
                  <tr key={p.path}>
                    <Td>
                      <span className="font-medium">{p.title}</span>
                      <br />
                      <span className="text-xs text-slate-600">{p.path}</span>
                    </Td>
                    <Td>{p.views}</Td>
                    <Td>{p.unique}</Td>
                  </tr>
                ))
              )}
            </tbody>
          </DataTable>
        </AdminPanel>
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-3">
        <AdminPanel title="Countries">
          <GeoList items={data.geo.countries} />
        </AdminPanel>
        <AdminPanel title="Regions">
          <GeoList items={data.geo.regions} />
        </AdminPanel>
        <AdminPanel title="Cities">
          <GeoList items={data.geo.cities} />
        </AdminPanel>
      </div>
    </>
  );
}

function GeoList({ items }: { items: { name: string; count: number }[] }) {
  if (items.length === 0) {
    return <p className="text-sm text-slate-600">No geo data in range.</p>;
  }
  return (
    <ul className="space-y-2">
      {items.map((g) => (
        <li key={g.name} className="flex items-center justify-between text-sm">
          <span className="text-charcoal">{g.name}</span>
          <span className="font-bold tabular-nums text-navy-900">{g.count}</span>
        </li>
      ))}
    </ul>
  );
}