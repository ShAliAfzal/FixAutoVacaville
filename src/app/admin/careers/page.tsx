"use client";

import { useCallback, useEffect, useState } from "react";
import { ExternalLink, FileText, Mail, Phone, RefreshCw, X } from "lucide-react";
import {
  AdminPageHeader,
  BtnPrimary,
  BtnSecondary,
  DataTable,
  FieldLabel,
  SelectInput,
  Td,
  TextArea,
  TextInput,
  Th,
} from "@/components/admin/admin-ui";
import type { AdminRole } from "@/lib/auth";

type Job = {
  id: string;
  title: string;
  slug: string;
  department: string;
  location: string;
  employmentType: string;
  shortDescription: string;
  published: boolean;
  updatedAt: string;
};

type Application = {
  id: string;
  name: string;
  email: string;
  phone: string;
  position: string;
  status: string;
  linkedinUrl: string | null;
  portfolioUrl: string | null;
  coverLetter: string | null;
  resumePath: string | null;
  resumeName: string | null;
  createdAt: string;
  updatedAt: string;
  job?: { title: string; slug: string } | null;
};

const APP_STATUSES = [
  "new",
  "under_review",
  "shortlisted",
  "interview",
  "rejected",
  "hired",
] as const;

const APP_STATUS_LABEL: Record<string, string> = {
  new: "New",
  under_review: "Under review",
  shortlisted: "Shortlisted",
  interview: "Interview",
  rejected: "Rejected",
  hired: "Hired",
};

const APP_STATUS_STYLE: Record<string, string> = {
  new: "border-sky-300 bg-sky-100 text-sky-900",
  under_review: "border-amber-300 bg-amber-100 text-amber-950",
  shortlisted: "border-violet-300 bg-violet-100 text-violet-950",
  interview: "border-blue-300 bg-blue-100 text-blue-950",
  rejected: "border-rose-300 bg-rose-100 text-rose-950",
  hired: "border-emerald-400 bg-emerald-100 text-emerald-950",
};

const APP_STATUS_DOT: Record<string, string> = {
  new: "bg-sky-500",
  under_review: "bg-amber-500",
  shortlisted: "bg-violet-500",
  interview: "bg-blue-500",
  rejected: "bg-rose-500",
  hired: "bg-emerald-500",
};

const emptyJobForm = {
  title: "",
  department: "General",
  location: "Vacaville, CA",
  employmentType: "Full-time",
  shortDescription: "",
  overview: "",
  responsibilities: "",
  requirements: "",
  benefits: "",
  published: false,
};

function formatWhen(iso: string) {
  const d = new Date(iso);
  const date = d.toLocaleDateString(undefined, {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
  const time = d.toLocaleTimeString(undefined, {
    hour: "numeric",
    minute: "2-digit",
    second: "2-digit",
  });
  return `${date}, ${time}`;
}

function positionLabel(app: Application) {
  return app.job?.title || app.position || "General application";
}

export default function AdminCareersPage() {
  const [role, setRole] = useState<AdminRole | null>(null);
  const [tab, setTab] = useState<"jobs" | "applications">("applications");
  const [jobs, setJobs] = useState<Job[]>([]);
  const [applications, setApplications] = useState<Application[]>([]);
  const [appTotal, setAppTotal] = useState(0);
  const [appPage, setAppPage] = useState(1);
  const [q, setQ] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [appLoading, setAppLoading] = useState(true);
  const [selected, setSelected] = useState<Application | null>(null);
  const [jobForm, setJobForm] = useState(emptyJobForm);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const isDeveloper = role === "developer";
  const isStaff = role === "staff";
  // Job create/edit is developer-only. Staff only ever sees applications.
  const showJobsTab = isDeveloper && tab === "jobs";

  useEffect(() => {
    void (async () => {
      const res = await fetch("/api/auth/me");
      if (!res.ok) return;
      const data = (await res.json()) as { role?: AdminRole };
      if (data.role === "developer" || data.role === "staff") {
        setRole(data.role);
        // Staff never lands on Jobs; only developers can create postings.
        setTab(data.role === "developer" ? "jobs" : "applications");
      }
    })();
  }, []);

  const loadJobs = useCallback(async () => {
    const res = await fetch("/api/admin/jobs");
    if (!res.ok) return;
    const data = (await res.json()) as { items: Job[] };
    setJobs(data.items);
  }, []);

  const loadApplications = useCallback(async () => {
    setAppLoading(true);
    setError("");
    const params = new URLSearchParams({
      page: String(appPage),
      pageSize: "25",
    });
    if (q.trim()) params.set("q", q.trim());
    if (statusFilter) params.set("status", statusFilter);
    const res = await fetch(`/api/admin/applications?${params}`);
    setAppLoading(false);
    if (!res.ok) {
      setError("Could not load applications.");
      return;
    }
    const data = (await res.json()) as { items: Application[]; total: number };
    setApplications(data.items);
    setAppTotal(data.total);
    setSelected((prev) => {
      if (!prev) return prev;
      return data.items.find((item) => item.id === prev.id) || prev;
    });
  }, [appPage, q, statusFilter]);

  useEffect(() => {
    if (showJobsTab) void loadJobs();
  }, [showJobsTab, loadJobs]);

  useEffect(() => {
    if (!role) return;
    if (isStaff || tab === "applications") void loadApplications();
  }, [tab, role, isStaff, loadApplications]);

  async function createJob(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setMessage("");
    const res = await fetch("/api/admin/jobs", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(jobForm),
    });
    setLoading(false);
    if (!res.ok) {
      setMessage("Could not create job.");
      return;
    }
    setJobForm(emptyJobForm);
    setMessage("Job created.");
    await loadJobs();
  }

  async function togglePublish(job: Job) {
    await fetch("/api/admin/jobs", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id: job.id, published: !job.published }),
    });
    await loadJobs();
  }

  async function deleteJob(id: string) {
    if (!confirm("Delete this job posting?")) return;
    await fetch(`/api/admin/jobs?id=${encodeURIComponent(id)}`, { method: "DELETE" });
    await loadJobs();
  }

  async function updateAppStatus(id: string, status: string) {
    await fetch("/api/admin/applications", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, status }),
    });
    setApplications((items) => items.map((a) => (a.id === id ? { ...a, status } : a)));
    setSelected((s) => (s?.id === id ? { ...s, status } : s));
  }

  const appTotalPages = Math.max(1, Math.ceil(appTotal / 25));

  return (
    <>
      <AdminPageHeader
        title={isDeveloper ? "Careers" : "Career applications"}
        description={
          isDeveloper
            ? "Create and publish job postings, and review applications."
            : "Review applications submitted through the website."
        }
        actions={
          isDeveloper ? (
            <div className="flex w-full gap-2 rounded-lg border border-line bg-paper p-1 sm:w-auto">
              <button
                type="button"
                className={`flex-1 rounded-md px-3 py-1.5 text-sm font-semibold sm:flex-none ${
                  tab === "jobs" ? "bg-navy-900 text-white" : "text-charcoal"
                }`}
                onClick={() => setTab("jobs")}
              >
                Jobs
              </button>
              <button
                type="button"
                className={`flex-1 rounded-md px-3 py-1.5 text-sm font-semibold sm:flex-none ${
                  tab === "applications" ? "bg-navy-900 text-white" : "text-charcoal"
                }`}
                onClick={() => setTab("applications")}
              >
                Applications
              </button>
            </div>
          ) : null
        }
      />

      {message ? (
        <p className="mb-4 rounded-lg border border-line bg-blue-50 px-3 py-2 text-sm text-navy-900">
          {message}
        </p>
      ) : null}

      {showJobsTab ? (
        <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,340px)]">
          <div className="min-w-0 overflow-hidden rounded-xl border border-line bg-paper shadow-sm">
            <DataTable>
              <thead>
                <tr>
                  <Th>Title</Th>
                  <Th>Department</Th>
                  <Th>Published</Th>
                  <Th>Updated</Th>
                  <Th />
                </tr>
              </thead>
              <tbody>
                {jobs.length === 0 ? (
                  <tr>
                    <Td colSpan={5} className="text-slate-600">
                      No job postings yet.
                    </Td>
                  </tr>
                ) : (
                  jobs.map((job) => (
                    <tr key={job.id}>
                      <Td>
                        <span className="font-semibold text-navy-900">{job.title}</span>
                        <br />
                        <span className="text-xs text-slate-600">{job.location}</span>
                      </Td>
                      <Td>{job.department}</Td>
                      <Td>
                        <button
                          type="button"
                          onClick={() => void togglePublish(job)}
                          className={`rounded-full px-2 py-0.5 text-xs font-bold ${
                            job.published
                              ? "bg-blue-100 text-blue-600"
                              : "bg-mist text-slate-600"
                          }`}
                        >
                          {job.published ? "Live" : "Draft"}
                        </button>
                      </Td>
                      <Td className="text-xs text-slate-600">
                        {new Date(job.updatedAt).toLocaleDateString()}
                      </Td>
                      <Td>
                        <button
                          type="button"
                          className="text-sm font-semibold text-red-700 hover:underline"
                          onClick={() => void deleteJob(job.id)}
                        >
                          Delete
                        </button>
                      </Td>
                    </tr>
                  ))
                )}
              </tbody>
            </DataTable>
          </div>

          <form
            onSubmit={(e) => void createJob(e)}
            className="space-y-3 rounded-xl border border-line bg-paper p-4 shadow-sm"
          >
            <h2 className="text-sm font-bold text-navy-900">New job</h2>
            <FormField label="Title" id="job-title">
              <TextInput
                id="job-title"
                required
                value={jobForm.title}
                onChange={(e) => setJobForm((f) => ({ ...f, title: e.target.value }))}
              />
            </FormField>
            <FormField label="Department" id="job-dept">
              <TextInput
                id="job-dept"
                value={jobForm.department}
                onChange={(e) => setJobForm((f) => ({ ...f, department: e.target.value }))}
              />
            </FormField>
            <FormField label="Short description" id="job-short">
              <TextArea
                id="job-short"
                rows={3}
                value={jobForm.shortDescription}
                onChange={(e) => setJobForm((f) => ({ ...f, shortDescription: e.target.value }))}
              />
            </FormField>
            <label className="flex items-center gap-2 text-sm font-medium text-charcoal">
              <input
                type="checkbox"
                checked={jobForm.published}
                onChange={(e) => setJobForm((f) => ({ ...f, published: e.target.checked }))}
              />
              Publish immediately
            </label>
            <BtnPrimary type="submit" disabled={loading} className="w-full">
              {loading ? "Saving…" : "Create job"}
            </BtnPrimary>
          </form>
        </div>
      ) : (
        <>
          <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-end">
            <div className="min-w-0 flex-1 sm:min-w-[200px]">
              <FieldLabel htmlFor="app-q">Search</FieldLabel>
              <TextInput
                id="app-q"
                placeholder="Name, email, or phone"
                value={q}
                onChange={(e) => {
                  setQ(e.target.value);
                  setAppPage(1);
                }}
              />
            </div>
            <div className="flex flex-wrap items-end gap-3">
              <div className="min-w-0 flex-1 sm:w-44 sm:flex-none">
                <FieldLabel htmlFor="app-status">Status</FieldLabel>
                <SelectInput
                  id="app-status"
                  className="w-full"
                  value={statusFilter}
                  onChange={(e) => {
                    setStatusFilter(e.target.value);
                    setAppPage(1);
                  }}
                >
                  <option value="">All statuses</option>
                  {APP_STATUSES.map((s) => (
                    <option key={s} value={s}>
                      {APP_STATUS_LABEL[s]}
                    </option>
                  ))}
                </SelectInput>
              </div>
              <button
                type="button"
                onClick={() => void loadApplications()}
                className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-emerald-600 bg-emerald-600 text-white shadow-sm transition hover:border-emerald-500 hover:bg-emerald-500 disabled:opacity-50"
                aria-label="Refresh applications"
                title="Refresh"
                disabled={appLoading}
              >
                <RefreshCw className={`h-4 w-4 ${appLoading ? "animate-spin" : ""}`} />
              </button>
            </div>
          </div>

          <div className="mb-4 flex flex-wrap items-center gap-2">
            {APP_STATUSES.map((s) => (
              <span
                key={s}
                className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[0.7rem] font-bold ${APP_STATUS_STYLE[s]}`}
              >
                <span className={`h-2 w-2 rounded-full ${APP_STATUS_DOT[s]}`} />
                {APP_STATUS_LABEL[s]}
              </span>
            ))}
          </div>

          {error ? (
            <p className="mb-4 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-800">
              {error}
            </p>
          ) : null}

          <div className="overflow-hidden rounded-xl border border-line bg-paper shadow-sm">
            <DataTable>
              <thead>
                <tr>
                  <Th>Applicant</Th>
                  <Th>Position</Th>
                  <Th>Status</Th>
                  <Th>Resume</Th>
                  <Th>Applied</Th>
                  <Th />
                </tr>
              </thead>
              <tbody>
                {appLoading ? (
                  <tr>
                    <Td colSpan={6} className="text-slate-600">
                      Loading…
                    </Td>
                  </tr>
                ) : applications.length === 0 ? (
                  <tr>
                    <Td colSpan={6} className="text-slate-600">
                      No applications yet.
                    </Td>
                  </tr>
                ) : (
                  applications.map((app) => (
                    <tr key={app.id} className="hover:bg-mist/50">
                      <Td>
                        <span className="font-semibold text-navy-900">{app.name}</span>
                        <br />
                        <span className="text-xs text-slate-600">
                          {app.email} · {app.phone}
                        </span>
                      </Td>
                      <Td>{positionLabel(app)}</Td>
                      <Td>
                        <div
                          className={`inline-flex items-center gap-2 rounded-full border px-2 py-1 ${APP_STATUS_STYLE[app.status] || APP_STATUS_STYLE.new}`}
                        >
                          <span
                            className={`h-2 w-2 shrink-0 rounded-full ${APP_STATUS_DOT[app.status] || APP_STATUS_DOT.new}`}
                            aria-hidden="true"
                          />
                          <SelectInput
                            value={app.status}
                            onChange={(e) => void updateAppStatus(app.id, e.target.value)}
                            className="border-0 bg-transparent py-0 pl-0 pr-6 text-xs font-bold shadow-none focus:ring-0"
                            aria-label={`Status for ${app.name}`}
                          >
                            {APP_STATUSES.map((s) => (
                              <option key={s} value={s}>
                                {APP_STATUS_LABEL[s]}
                              </option>
                            ))}
                          </SelectInput>
                        </div>
                      </Td>
                      <Td>
                        {app.resumePath ? (
                          <a
                            href={`/api/admin/resumes/${app.id}`}
                            className="text-sm font-semibold text-blue-600 hover:underline"
                          >
                            {app.resumeName || "Download"}
                          </a>
                        ) : (
                          <span className="text-xs text-slate-600">None</span>
                        )}
                      </Td>
                      <Td className="text-xs text-slate-600">{formatWhen(app.createdAt)}</Td>
                      <Td>
                        <button
                          type="button"
                          className="text-sm font-semibold text-blue-600 hover:underline"
                          onClick={() => setSelected(app)}
                        >
                          View
                        </button>
                      </Td>
                    </tr>
                  ))
                )}
              </tbody>
            </DataTable>
          </div>

          <div className="mt-4 flex flex-col gap-3 text-sm sm:flex-row sm:items-center sm:justify-between">
            <span className="text-slate-600">
              {appTotal} applications · Page {appPage} of {appTotalPages}
            </span>
            <div className="grid grid-cols-2 gap-2 sm:flex">
              <BtnSecondary
                type="button"
                disabled={appPage <= 1}
                onClick={() => setAppPage((p) => Math.max(1, p - 1))}
                className="w-full sm:w-auto"
              >
                Previous
              </BtnSecondary>
              <BtnSecondary
                type="button"
                disabled={appPage >= appTotalPages}
                onClick={() => setAppPage((p) => p + 1)}
                className="w-full sm:w-auto"
              >
                Next
              </BtnSecondary>
            </div>
          </div>

          {selected ? (
            <ApplicationDetailDrawer
              app={selected}
              onClose={() => setSelected(null)}
              onStatusChange={updateAppStatus}
            />
          ) : null}
        </>
      )}
    </>
  );
}

function ApplicationDetailDrawer({
  app,
  onClose,
  onStatusChange,
}: {
  app: Application;
  onClose: () => void;
  onStatusChange: (id: string, status: string) => Promise<void>;
}) {
  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-navy-950/45"
      role="presentation"
      onClick={onClose}
    >
      <div
        className="flex h-full w-full max-w-full flex-col border-l border-line bg-paper shadow-lift sm:max-w-xl"
        role="dialog"
        aria-labelledby="app-detail-title"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="border-b border-line bg-navy-950 px-4 py-4 text-white sm:px-5 sm:py-5">
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="text-[0.68rem] font-bold uppercase tracking-[0.16em] text-blue-300">
                Application details
              </p>
              <h2 id="app-detail-title" className="mt-1 text-xl font-extrabold tracking-tight">
                {app.name}
              </h2>
              <p className="mt-1 text-sm text-white/70">{positionLabel(app)}</p>
            </div>
            <button
              type="button"
              className="rounded-xl p-2 text-white/70 hover:bg-white/10 hover:text-white"
              onClick={onClose}
              aria-label="Close"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
          <div className="mt-4 flex flex-wrap items-center gap-2">
            <span
              className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-bold ${APP_STATUS_STYLE[app.status] || APP_STATUS_STYLE.new}`}
            >
              <span
                className={`h-2 w-2 rounded-full ${APP_STATUS_DOT[app.status] || APP_STATUS_DOT.new}`}
                aria-hidden="true"
              />
              {APP_STATUS_LABEL[app.status] || app.status}
            </span>
            <span className="text-xs text-white/55">{formatWhen(app.createdAt)}</span>
          </div>
        </div>

        <div className="flex-1 space-y-6 overflow-y-auto p-5">
          <section className="rounded-2xl border border-line bg-mist/60 p-4">
            <h3 className="text-xs font-bold uppercase tracking-[0.14em] text-slate-500">
              Applicant contact
            </h3>
            <div className="mt-3 grid gap-3">
              <a
                href={`mailto:${app.email}`}
                className="flex items-center gap-3 rounded-xl bg-paper px-3 py-3 text-sm font-semibold text-navy-900 shadow-soft hover:bg-blue-50"
              >
                <span className="inline-flex h-9 w-9 items-center justify-center rounded-lg bg-blue-50 text-blue-600">
                  <Mail className="h-4 w-4" />
                </span>
                <span>
                  <span className="block text-[0.68rem] font-bold uppercase tracking-wide text-slate-400">
                    Email
                  </span>
                  {app.email}
                </span>
              </a>
              <a
                href={`tel:${app.phone.replace(/\D/g, "")}`}
                className="flex items-center gap-3 rounded-xl bg-paper px-3 py-3 text-sm font-semibold text-navy-900 shadow-soft hover:bg-blue-50"
              >
                <span className="inline-flex h-9 w-9 items-center justify-center rounded-lg bg-blue-50 text-blue-600">
                  <Phone className="h-4 w-4" />
                </span>
                <span>
                  <span className="block text-[0.68rem] font-bold uppercase tracking-wide text-slate-400">
                    Phone
                  </span>
                  {app.phone}
                </span>
              </a>
            </div>

            <div className="mt-4 grid gap-2 text-sm">
              <InfoLine label="Position" value={positionLabel(app)} />
              {app.job?.slug ? <InfoLine label="Job listing" value={`/careers/${app.job.slug}`} /> : null}
              <InfoLine label="Submitted" value={formatWhen(app.createdAt)} />
              <InfoLine label="Last updated" value={formatWhen(app.updatedAt)} />
            </div>

            <div className="mt-4">
              <label
                className="text-xs font-bold uppercase tracking-wide text-slate-500"
                htmlFor="app-detail-status"
              >
                Update status
              </label>
              <SelectInput
                id="app-detail-status"
                className="mt-1.5"
                value={app.status}
                onChange={(e) => void onStatusChange(app.id, e.target.value)}
              >
                {APP_STATUSES.map((s) => (
                  <option key={s} value={s}>
                    {APP_STATUS_LABEL[s]}
                  </option>
                ))}
              </SelectInput>
            </div>
          </section>

          <section>
            <h3 className="text-xs font-bold uppercase tracking-[0.14em] text-slate-500">
              Links & resume
            </h3>
            <div className="mt-3 space-y-2">
              {app.linkedinUrl ? (
                <a
                  href={app.linkedinUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="flex items-center justify-between gap-3 rounded-xl border border-line bg-paper px-3 py-3 text-sm font-semibold text-navy-900 shadow-soft hover:bg-blue-50"
                >
                  <span>LinkedIn profile</span>
                  <ExternalLink className="h-4 w-4 text-blue-600" />
                </a>
              ) : null}
              {app.portfolioUrl ? (
                <a
                  href={app.portfolioUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="flex items-center justify-between gap-3 rounded-xl border border-line bg-paper px-3 py-3 text-sm font-semibold text-navy-900 shadow-soft hover:bg-blue-50"
                >
                  <span>Portfolio / website</span>
                  <ExternalLink className="h-4 w-4 text-blue-600" />
                </a>
              ) : null}
              {app.resumePath ? (
                <a
                  href={`/api/admin/resumes/${app.id}`}
                  className="flex items-center gap-3 rounded-xl border border-line bg-paper px-3 py-3 text-sm font-semibold text-navy-900 shadow-soft hover:bg-blue-50"
                >
                  <span className="inline-flex h-9 w-9 items-center justify-center rounded-lg bg-blue-50 text-blue-600">
                    <FileText className="h-4 w-4" />
                  </span>
                  <span>
                    <span className="block text-[0.68rem] font-bold uppercase tracking-wide text-slate-400">
                      Resume
                    </span>
                    {app.resumeName || "Download resume"}
                  </span>
                </a>
              ) : (
                <p className="rounded-xl border border-dashed border-line px-4 py-6 text-sm text-slate-500">
                  No resume was uploaded with this application.
                </p>
              )}
              {!app.linkedinUrl && !app.portfolioUrl && !app.resumePath ? null : null}
            </div>
          </section>

          <section>
            <h3 className="text-xs font-bold uppercase tracking-[0.14em] text-slate-500">
              Cover letter / message
            </h3>
            {app.coverLetter?.trim() ? (
              <p className="mt-3 whitespace-pre-wrap rounded-2xl border border-line bg-paper p-4 text-sm leading-relaxed text-charcoal shadow-soft">
                {app.coverLetter}
              </p>
            ) : (
              <p className="mt-3 rounded-xl border border-dashed border-line px-4 py-6 text-sm text-slate-500">
                No cover letter was included.
              </p>
            )}
          </section>
        </div>
      </div>
    </div>
  );
}

function InfoLine({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex flex-col gap-0.5 sm:flex-row sm:gap-3">
      <span className="w-36 shrink-0 text-xs font-bold uppercase tracking-wide text-slate-400">
        {label}
      </span>
      <span className="font-semibold text-navy-900 break-all">{value}</span>
    </div>
  );
}

function FormField({
  label,
  id,
  children,
}: {
  label: string;
  id: string;
  children: React.ReactNode;
}) {
  return (
    <div>
      <FieldLabel htmlFor={id}>{label}</FieldLabel>
      {children}
    </div>
  );
}
