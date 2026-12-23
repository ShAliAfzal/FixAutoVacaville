import { connection } from "next/server";
import { readSession } from "@/lib/auth";
import { AdminPageHeader, AdminPanel } from "@/components/admin/admin-ui";

export default async function AdminSettingsPage() {
  await connection();
  const session = await readSession();

  return (
    <>
      <AdminPageHeader
        title="Settings"
        description="Account and deployment configuration notes."
      />

      <div className="grid max-w-2xl gap-6">
        <AdminPanel title="Signed-in account">
          <dl className="space-y-2 text-sm">
            <SettingRow label="Name" value={session?.name ?? "-"} />
            <SettingRow label="Email" value={session?.email ?? "-"} />
            <SettingRow label="Role" value={session?.role ?? "-"} />
          </dl>
        </AdminPanel>

        <AdminPanel title="Two logins">
          <ul className="space-y-2 text-sm text-slate-600">
            <li>
              <span className="font-bold text-navy-900">Staff</span> at{" "}
              <code className="text-charcoal">/admin/login</code>: leads, analytics, overview.
            </li>
            <li>
              <span className="font-bold text-navy-900">Developer</span> at{" "}
              <code className="text-charcoal">/admin/developer/login</code>: blog, careers, leads, and chat review.
            </li>
          </ul>
        </AdminPanel>

        <AdminPanel title="Environment variables">
          <p className="text-sm leading-relaxed text-slate-600">
            Set these in your hosting provider or local <code className="text-charcoal">.env</code>{" "}
            file. Never commit secrets to git.
          </p>
          <ul className="mt-3 space-y-2 font-mono text-xs text-charcoal">
            <li>
              <span className="font-bold">ADMIN_EMAIL</span> /{" "}
              <span className="font-bold">ADMIN_PASSWORD</span>: staff login seed
            </li>
            <li>
              <span className="font-bold">DEVELOPER_EMAIL</span> /{" "}
              <span className="font-bold">DEVELOPER_PASSWORD</span>: developer login seed
            </li>
            <li>
              <span className="font-bold">AUTH_SECRET</span>: 16+ character secret for session JWTs
            </li>
            <li>
              <span className="font-bold">DATABASE_URL</span>: SQLite or production database URL
            </li>
          </ul>
        </AdminPanel>
      </div>
    </>
  );
}

function SettingRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex gap-3">
      <dt className="w-20 font-bold text-charcoal">{label}</dt>
      <dd className="text-charcoal">{value}</dd>
    </div>
  );
}
