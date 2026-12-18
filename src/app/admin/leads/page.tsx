"use client";

import { Suspense, useCallback, useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { ExternalLink, Mail, Phone, RefreshCw, RotateCcw, Trash2, X } from "lucide-react";
import {
  AdminPageHeader,
  BtnSecondary,
  DataTable,
  FieldLabel,
  SelectInput,
  Td,
  TextInput,
  Th,
} from "@/components/admin/admin-ui";

type Lead = {
  id: string;
  name: string;
  email: string;
  phone: string;
  service: string;
  source: string;
  status: string;
  createdAt: string;
  deletedAt?: string | null;
  deletedBy?: string | null;
  landingPage?: string | null;
  referrer?: string | null;
  ipAddress?: string | null;
  country?: string | null;
  region?: string | null;
  city?: string | null;
  answersJson: string | null;
  conversationJson: string | null;
  photosJson: string | null;
  notes: string | null;
};

type AnswerRow = { id?: string; prompt?: string; answer?: string };
type ChatRow = { role?: string; text?: string };

const STATUSES = ["new", "contacted", "qualified", "converted", "lost"] as const;
const PAGE_SIZES = [10, 25, 50, 100] as const;

const STATUS_LABEL: Record<string, string> = {
  new: "New",
  contacted: "Contacted",
  qualified: "Qualified",
  converted: "Converted",
  lost: "Lost",
};

/** Unique colors so shop staff can spot status at a glance. */
const STATUS_STYLE: Record<string, string> = {
  new: "border-sky-300 bg-sky-100 text-sky-900",
  contacted: "border-amber-300 bg-amber-100 text-amber-950",
  qualified: "border-violet-300 bg-violet-100 text-violet-950",
  converted: "border-emerald-400 bg-emerald-100 text-emerald-950",
  lost: "border-rose-300 bg-rose-100 text-rose-950",
};

const STATUS_DOT: Record<string, string> = {
  new: "bg-sky-500",
  contacted: "bg-amber-500",
  qualified: "bg-violet-500",
  converted: "bg-emerald-500",
  lost: "bg-rose-500",
};

function parseAnswers(raw: string | null): AnswerRow[] {
  if (!raw) return [];
  try {
    const data = JSON.parse(raw) as unknown;
    return Array.isArray(data) ? (data as AnswerRow[]) : [];
  } catch {
    return [];
  }
}

function parseConversation(raw: string | null): ChatRow[] {
  if (!raw) return [];
  try {
    const data = JSON.parse(raw) as unknown;
    return Array.isArray(data) ? (data as ChatRow[]) : [];
  } catch {
    return [];
  }
}

function parsePhotos(raw: string | null): string[] {
  if (!raw) return [];
  try {
    const data = JSON.parse(raw) as unknown;
    return Array.isArray(data) ? (data as string[]) : [];
  } catch {
    return [];
  }
}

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

function photoLabel(file: string, index: number) {
  const base = file.replace(/\.[^.]+$/, "");
  // Hide long timestamp-hash filenames like 1796567828490-lo9u5theeh
  if (/^\d{10,}-[a-z0-9]+$/i.test(base)) return `Photo ${index + 1}`;
  return base.replace(/[-_]+/g, " ").trim() || `Photo ${index + 1}`;
}

function sourceLabel(source: string) {
  if (source === "chatbot") return "Website chatbot";
  if (source === "estimate") return "Estimate form";
  return source.replace(/_/g, " ");
}

function locationLabel(lead: Pick<Lead, "city" | "region" | "country">) {
  const parts = [lead.city, lead.region, lead.country].filter(Boolean);
  return parts.length ? parts.join(", ") : "Unknown";
}

export default function AdminLeadsPage() {
  return (
    <Suspense
      fallback={
        <p className="rounded-xl border border-line bg-paper px-4 py-6 text-sm text-slate-600">
          Loading leads…
        </p>
      }
    >
      <AdminLeadsPageInner />
    </Suspense>
  );
}

function AdminLeadsPageInner() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [q, setQ] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [showTrash, setShowTrash] = useState(false);
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState<number>(25);
  const [total, setTotal] = useState(0);
  const [items, setItems] = useState<Lead[]>([]);
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState<Lead | null>(null);
  const [error, setError] = useState("");
  const [busyId, setBusyId] = useState("");

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    const params = new URLSearchParams({
      page: String(page),
      pageSize: String(pageSize),
    });
    if (q.trim()) params.set("q", q.trim());
    if (statusFilter) params.set("status", statusFilter);
    if (showTrash) params.set("trash", "1");
    try {
      const res = await fetch(`/api/admin/leads?${params}`);
      if (!res.ok) throw new Error("Failed to load leads");
      const data = (await res.json()) as { total: number; items: Lead[] };
      setTotal(data.total);
      setItems(data.items);
    } catch {
      setError("Could not load leads.");
    } finally {
      setLoading(false);
    }
  }, [page, pageSize, q, statusFilter, showTrash]);

  useEffect(() => {
    void load();
  }, [load]);

  // Open lead detail when arriving from dashboard (?view=leadId).
  useEffect(() => {
    const viewId = searchParams.get("view");
    if (!viewId) return;

    let cancelled = false;
    const openFromQuery = async () => {
      const cached = items.find((l) => l.id === viewId);
      if (cached) {
        if (!cancelled) setSelected(cached);
        return;
      }
      try {
        const res = await fetch(`/api/admin/leads?id=${encodeURIComponent(viewId)}`);
        if (!res.ok) return;
        const data = (await res.json()) as { item: Lead };
        if (!cancelled && data.item) setSelected(data.item);
      } catch {
        /* ignore */
      }
    };
    void openFromQuery();
    return () => {
      cancelled = true;
    };
  }, [searchParams, items]);

  function closeDetail() {
    setSelected(null);
    if (searchParams.get("view")) {
      router.replace("/admin/leads", { scroll: false });
    }
  }

  async function updateStatus(id: string, status: string) {
    const res = await fetch("/api/admin/leads", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, status }),
    });
    if (!res.ok) return;
    setItems((prev) => prev.map((l) => (l.id === id ? { ...l, status } : l)));
    if (selected?.id === id) setSelected((s) => (s ? { ...s, status } : s));
  }

  async function softDeleteLead(id: string) {
    if (!window.confirm("Move this lead to trash? You can restore it later.")) return;
    setBusyId(id);
    try {
      const res = await fetch("/api/admin/leads", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, action: "soft_delete" }),
      });
      if (!res.ok) {
        setError("Could not delete lead.");
        return;
      }
      setItems((prev) => prev.filter((l) => l.id !== id));
      setTotal((t) => Math.max(0, t - 1));
      if (selected?.id === id) setSelected(null);
    } finally {
      setBusyId("");
    }
  }

  async function restoreLead(id: string) {
    setBusyId(id);
    try {
      const res = await fetch("/api/admin/leads", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, action: "restore" }),
      });
      if (!res.ok) {
        setError("Could not restore lead.");
        return;
      }
      setItems((prev) => prev.filter((l) => l.id !== id));
      setTotal((t) => Math.max(0, t - 1));
      if (selected?.id === id) setSelected(null);
    } finally {
      setBusyId("");
    }
  }

  const totalPages = Math.max(1, Math.ceil(total / pageSize));

  return (
    <>
      <AdminPageHeader
        title="Leads"
        description="Search, filter, update status, and soft-delete leads. Deleted leads stay in Trash until restored."
      />

      <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-end">
        <div className="min-w-0 flex-1 sm:min-w-[200px]">
          <FieldLabel htmlFor="lead-search">Search</FieldLabel>
          <TextInput
            id="lead-search"
            placeholder="Name, email, or phone"
            value={q}
            onChange={(e) => {
              setQ(e.target.value);
              setPage(1);
            }}
          />
        </div>
        <div className="grid grid-cols-2 gap-3 sm:flex sm:flex-wrap sm:items-end">
          <div className="min-w-0">
            <FieldLabel htmlFor="lead-status">Status</FieldLabel>
            <SelectInput
              id="lead-status"
              className="w-full"
              value={statusFilter}
              onChange={(e) => {
                setStatusFilter(e.target.value);
                setPage(1);
              }}
            >
              <option value="">All</option>
              {STATUSES.map((s) => (
                <option key={s} value={s}>
                  {STATUS_LABEL[s]}
                </option>
              ))}
            </SelectInput>
          </div>
          <div className="min-w-0">
            <FieldLabel htmlFor="lead-page-size">Per page</FieldLabel>
            <SelectInput
              id="lead-page-size"
              className="w-full"
              value={pageSize}
              onChange={(e) => {
                setPageSize(Number(e.target.value));
                setPage(1);
              }}
            >
              {PAGE_SIZES.map((n) => (
                <option key={n} value={n}>
                  {n}
                </option>
              ))}
            </SelectInput>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => {
              setShowTrash(false);
              setPage(1);
            }}
            className={`inline-flex h-10 flex-1 items-center justify-center rounded-lg border px-3 text-sm font-bold transition sm:flex-none ${
              !showTrash
                ? "border-navy-900 bg-navy-900 text-white"
                : "border-line bg-paper text-navy-900 hover:bg-mist"
            }`}
          >
            Active
          </button>
          <button
            type="button"
            onClick={() => {
              setShowTrash(true);
              setPage(1);
            }}
            className={`inline-flex h-10 flex-1 items-center justify-center gap-1.5 rounded-lg border px-3 text-sm font-bold transition sm:flex-none ${
              showTrash
                ? "border-rose-700 bg-rose-700 text-white"
                : "border-line bg-paper text-navy-900 hover:bg-mist"
            }`}
          >
            <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
            Trash
          </button>
          <button
            type="button"
            onClick={() => void load()}
            className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-emerald-600 bg-emerald-600 text-white shadow-sm transition hover:border-emerald-500 hover:bg-emerald-500 disabled:opacity-50"
            aria-label="Refresh leads"
            title="Refresh"
            disabled={loading}
          >
            <RefreshCw className={`h-4 w-4 ${loading ? "animate-spin" : ""}`} />
          </button>
        </div>
      </div>

      <div className="mb-4 flex flex-wrap items-center gap-2">
        {STATUSES.map((s) => (
          <span
            key={s}
            className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[0.7rem] font-bold ${STATUS_STYLE[s]}`}
          >
            <span className={`h-2 w-2 rounded-full ${STATUS_DOT[s]}`} />
            {STATUS_LABEL[s]}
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
              <Th>Customer</Th>
              <Th>Service</Th>
              <Th>Location</Th>
              <Th>IP</Th>
              <Th>Came from</Th>
              <Th>Status</Th>
              <Th>Submitted</Th>
              <Th />
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr>
                <Td colSpan={8} className="text-slate-600">
                  Loading…
                </Td>
              </tr>
            ) : items.length === 0 ? (
              <tr>
                <Td colSpan={8} className="text-slate-600">
                  {showTrash ? "Trash is empty." : "No leads match your filters."}
                </Td>
              </tr>
            ) : (
              items.map((lead) => (
                <tr key={lead.id} className="hover:bg-mist/50">
                  <Td>
                    <span className="font-semibold text-navy-900">{lead.name}</span>
                    <br />
                    <span className="text-xs text-slate-600">
                      {lead.email ? `${lead.email} · ` : ""}
                      {lead.phone}
                    </span>
                    {showTrash && lead.deletedBy ? (
                      <>
                        <br />
                        <span className="text-[0.7rem] text-rose-700">
                          Deleted by {lead.deletedBy}
                        </span>
                      </>
                    ) : null}
                  </Td>
                  <Td>{lead.service}</Td>
                  <Td className="text-xs text-slate-700">{locationLabel(lead)}</Td>
                  <Td className="font-mono text-xs text-slate-600">
                    {lead.ipAddress || "Unknown"}
                  </Td>
                  <Td>{sourceLabel(lead.source)}</Td>
                  <Td>
                    <div
                      className={`inline-flex items-center gap-2 rounded-full border px-2 py-1 ${STATUS_STYLE[lead.status] || STATUS_STYLE.new}`}
                    >
                      <span
                        className={`h-2 w-2 shrink-0 rounded-full ${STATUS_DOT[lead.status] || STATUS_DOT.new}`}
                        aria-hidden="true"
                      />
                      {showTrash ? (
                        <span className="pr-1 text-xs font-bold">
                          {STATUS_LABEL[lead.status] || lead.status}
                        </span>
                      ) : (
                        <SelectInput
                          value={lead.status}
                          onChange={(e) => void updateStatus(lead.id, e.target.value)}
                          className="border-0 bg-transparent py-0 pl-0 pr-6 text-xs font-bold shadow-none focus:ring-0"
                          aria-label={`Status for ${lead.name}`}
                        >
                          {STATUSES.map((s) => (
                            <option key={s} value={s}>
                              {STATUS_LABEL[s]}
                            </option>
                          ))}
                        </SelectInput>
                      )}
                    </div>
                  </Td>
                  <Td className="text-xs text-slate-600">
                    <span className="block font-semibold text-navy-900">
                      {new Date(lead.createdAt).toLocaleDateString(undefined, {
                        day: "2-digit",
                        month: "short",
                        year: "numeric",
                      })}
                    </span>
                    <span>
                      {new Date(lead.createdAt).toLocaleTimeString(undefined, {
                        hour: "numeric",
                        minute: "2-digit",
                        second: "2-digit",
                      })}
                    </span>
                  </Td>
                  <Td>
                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        className="text-sm font-semibold text-blue-600 hover:underline"
                        onClick={() => setSelected(lead)}
                      >
                        View
                      </button>
                      {showTrash ? (
                        <button
                          type="button"
                          className="inline-flex items-center gap-1 text-sm font-semibold text-emerald-700 hover:underline disabled:opacity-50"
                          disabled={busyId === lead.id}
                          onClick={() => void restoreLead(lead.id)}
                        >
                          <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                          Restore
                        </button>
                      ) : (
                        <button
                          type="button"
                          className="inline-flex items-center gap-1 text-sm font-semibold text-rose-700 hover:underline disabled:opacity-50"
                          disabled={busyId === lead.id}
                          onClick={() => void softDeleteLead(lead.id)}
                        >
                          <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                          Delete
                        </button>
                      )}
                    </div>
                  </Td>
                </tr>
              ))
            )}
          </tbody>
        </DataTable>
      </div>

      <div className="mt-4 flex flex-col gap-3 text-sm sm:flex-row sm:items-center sm:justify-between">
        <span className="text-slate-600">
          {total} total · Page {page} of {totalPages}
        </span>
        <div className="grid grid-cols-2 gap-2 sm:flex">
          <BtnSecondary
            type="button"
            disabled={page <= 1}
            onClick={() => setPage((p) => Math.max(1, p - 1))}
            className="w-full sm:w-auto"
          >
            Previous
          </BtnSecondary>
          <BtnSecondary
            type="button"
            disabled={page >= totalPages}
            onClick={() => setPage((p) => p + 1)}
            className="w-full sm:w-auto"
          >
            Next
          </BtnSecondary>
        </div>
      </div>

      {selected ? (
        <LeadDetailDrawer
          lead={selected}
          onClose={closeDetail}
          onStatusChange={updateStatus}
          onSoftDelete={softDeleteLead}
          onRestore={restoreLead}
          busy={busyId === selected.id}
          isTrash={showTrash}
        />
      ) : null}
    </>
  );
}

function LeadDetailDrawer({
  lead,
  onClose,
  onStatusChange,
  onSoftDelete,
  onRestore,
  busy,
  isTrash,
}: {
  lead: Lead;
  onClose: () => void;
  onStatusChange: (id: string, status: string) => Promise<void>;
  onSoftDelete: (id: string) => Promise<void>;
  onRestore: (id: string) => Promise<void>;
  busy: boolean;
  isTrash: boolean;
}) {
  const answers = parseAnswers(lead.answersJson);
  const conversation = parseConversation(lead.conversationJson);
  const photos = parsePhotos(lead.photosJson);

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-navy-950/45"
      role="presentation"
      onClick={onClose}
    >
      <div
        className="flex h-full w-full max-w-full flex-col border-l border-line bg-paper shadow-lift sm:max-w-xl"
        role="dialog"
        aria-labelledby="lead-detail-title"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="border-b border-line bg-navy-950 px-4 py-4 text-white sm:px-5 sm:py-5">
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="text-[0.68rem] font-bold uppercase tracking-[0.16em] text-blue-300">
                Lead details
              </p>
              <h2 id="lead-detail-title" className="mt-1 text-xl font-extrabold tracking-tight">
                {lead.name}
              </h2>
              <p className="mt-1 text-sm text-white/70">{lead.service}</p>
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
              className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-bold ${STATUS_STYLE[lead.status] || STATUS_STYLE.new}`}
            >
              <span
                className={`h-2 w-2 rounded-full ${STATUS_DOT[lead.status] || STATUS_DOT.new}`}
                aria-hidden="true"
              />
              {STATUS_LABEL[lead.status] || lead.status}
            </span>
            <span className="text-xs text-white/55">{formatWhen(lead.createdAt)}</span>
          </div>
        </div>

        <div className="flex-1 space-y-6 overflow-y-auto p-5">
          <section className="rounded-2xl border border-line bg-mist/60 p-4">
            <h3 className="text-xs font-bold uppercase tracking-[0.14em] text-slate-500">
              Customer contact
            </h3>
            <div className="mt-3 grid gap-3">
              {lead.email ? (
                <a
                  href={`mailto:${lead.email}`}
                  className="flex items-center gap-3 rounded-xl bg-paper px-3 py-3 text-sm font-semibold text-navy-900 shadow-soft hover:bg-blue-50"
                >
                  <span className="inline-flex h-9 w-9 items-center justify-center rounded-lg bg-blue-50 text-blue-600">
                    <Mail className="h-4 w-4" />
                  </span>
                  <span>
                    <span className="block text-[0.68rem] font-bold uppercase tracking-wide text-slate-400">
                      Email
                    </span>
                    {lead.email}
                  </span>
                </a>
              ) : (
                <div className="flex items-center gap-3 rounded-xl bg-paper px-3 py-3 text-sm font-semibold text-navy-900 shadow-soft">
                  <span className="inline-flex h-9 w-9 items-center justify-center rounded-lg bg-blue-50 text-blue-600">
                    <Mail className="h-4 w-4" />
                  </span>
                  <span>
                    <span className="block text-[0.68rem] font-bold uppercase tracking-wide text-slate-400">
                      Email
                    </span>
                    Not provided
                  </span>
                </div>
              )}
              <a
                href={`tel:${lead.phone.replace(/\D/g, "")}`}
                className="flex items-center gap-3 rounded-xl bg-paper px-3 py-3 text-sm font-semibold text-navy-900 shadow-soft hover:bg-blue-50"
              >
                <span className="inline-flex h-9 w-9 items-center justify-center rounded-lg bg-blue-50 text-blue-600">
                  <Phone className="h-4 w-4" />
                </span>
                <span>
                  <span className="block text-[0.68rem] font-bold uppercase tracking-wide text-slate-400">
                    Phone
                  </span>
                  {lead.phone}
                </span>
              </a>
            </div>

            <div className="mt-4 grid gap-2 text-sm">
              <InfoLine label="Service requested" value={lead.service} />
              <InfoLine label="Came from" value={sourceLabel(lead.source)} />
              <InfoLine label="Country / region" value={locationLabel(lead)} />
              <InfoLine label="IP address" value={lead.ipAddress || "Unknown"} />
              {lead.landingPage ? <InfoLine label="Page visited" value={lead.landingPage} /> : null}
            </div>

            {!isTrash ? (
              <div className="mt-4">
                <label
                  className="text-xs font-bold uppercase tracking-wide text-slate-500"
                  htmlFor="detail-status"
                >
                  Update status
                </label>
                <SelectInput
                  id="detail-status"
                  className="mt-1.5"
                  value={lead.status}
                  onChange={(e) => void onStatusChange(lead.id, e.target.value)}
                >
                  {STATUSES.map((s) => (
                    <option key={s} value={s}>
                      {STATUS_LABEL[s]}
                    </option>
                  ))}
                </SelectInput>
              </div>
            ) : null}

            <div className="mt-4 border-t border-line pt-4">
              {isTrash ? (
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => void onRestore(lead.id)}
                  className="inline-flex w-full items-center justify-center gap-2 rounded-lg border border-emerald-600 bg-emerald-600 px-4 py-2.5 text-sm font-bold text-white hover:bg-emerald-500 disabled:opacity-50"
                >
                  <RotateCcw className="h-4 w-4" aria-hidden="true" />
                  Restore lead
                </button>
              ) : (
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => void onSoftDelete(lead.id)}
                  className="inline-flex w-full items-center justify-center gap-2 rounded-lg border border-rose-200 bg-rose-50 px-4 py-2.5 text-sm font-bold text-rose-800 hover:bg-rose-100 disabled:opacity-50"
                >
                  <Trash2 className="h-4 w-4" aria-hidden="true" />
                  Move to trash
                </button>
              )}
              <p className="mt-2 text-xs text-slate-500">
                Soft delete hides the lead from the active inbox. It stays in Trash until restored.
              </p>
            </div>
          </section>

          <section>
            <h3 className="text-xs font-bold uppercase tracking-[0.14em] text-slate-500">
              Their answers
            </h3>
            {answers.length === 0 ? (
              <p className="mt-3 rounded-xl border border-dashed border-line px-4 py-6 text-sm text-slate-500">
                No questionnaire answers were saved for this lead.
              </p>
            ) : (
              <ol className="mt-3 space-y-3">
                {answers.map((row, i) => (
                  <li key={`${row.id || i}`} className="rounded-2xl border border-line bg-paper p-4 shadow-soft">
                    <p className="text-[0.68rem] font-bold uppercase tracking-[0.14em] text-blue-600">
                      Question {i + 1}
                    </p>
                    <p className="mt-1.5 text-sm font-semibold text-navy-900">
                      {row.prompt || "Question"}
                    </p>
                    <p className="mt-3 rounded-xl bg-mist px-3 py-2.5 text-sm text-charcoal">
                      <span className="mr-2 text-[0.68rem] font-bold uppercase tracking-wide text-slate-400">
                        Answer
                      </span>
                      {row.answer || "No answer"}
                    </p>
                  </li>
                ))}
              </ol>
            )}
          </section>

          <section>
            <h3 className="text-xs font-bold uppercase tracking-[0.14em] text-slate-500">
              Chat conversation
            </h3>
            {conversation.length === 0 ? (
              <p className="mt-3 rounded-xl border border-dashed border-line px-4 py-6 text-sm text-slate-500">
                No chat transcript was saved.
              </p>
            ) : (
              <div className="mt-3 space-y-2.5 rounded-2xl border border-line bg-[linear-gradient(180deg,#f3f6fb,#ffffff)] p-3">
                {conversation.map((row, i) => {
                  const isCustomer = row.role === "user";
                  return (
                    <div
                      key={`${i}-${row.role}-${(row.text || "").slice(0, 12)}`}
                      className={`flex ${isCustomer ? "justify-end" : "justify-start"}`}
                    >
                      <div
                        className={`max-w-[88%] rounded-2xl px-3.5 py-2.5 text-sm leading-relaxed ${
                          isCustomer
                            ? "rounded-br-md bg-blue-600 text-white"
                            : "rounded-bl-md border border-white bg-paper text-navy-900 shadow-soft"
                        }`}
                      >
                        <p
                          className={`mb-1 text-[0.62rem] font-bold uppercase tracking-wide ${
                            isCustomer ? "text-white/70" : "text-slate-400"
                          }`}
                        >
                          {isCustomer ? "Customer" : "Shop assistant"}
                        </p>
                        <p className="whitespace-pre-wrap">{row.text || ""}</p>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </section>

          {photos.length ? (
            <section>
              <h3 className="text-xs font-bold uppercase tracking-[0.14em] text-slate-500">
                Damage photos
              </h3>
              <ul className="mt-3 space-y-2">
                {photos.map((file, index) => {
                  const href = `/api/admin/estimate-photos/${lead.id}?file=${encodeURIComponent(file)}`;
                  return (
                    <li
                      key={file}
                      className="flex items-center gap-3 rounded-xl border border-line bg-paper px-3 py-2.5 shadow-soft"
                    >
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={href}
                        alt=""
                        className="h-12 w-12 shrink-0 rounded-lg object-cover ring-1 ring-line"
                      />
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-semibold text-navy-900">
                          {photoLabel(file, index)}
                        </p>
                        <p className="text-xs text-slate-500">Opens in a new tab</p>
                      </div>
                      <a
                        href={href}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex shrink-0 items-center gap-1.5 rounded-lg border border-blue-200 bg-blue-50 px-3 py-1.5 text-sm font-bold text-blue-700 hover:bg-blue-100"
                      >
                        View
                        <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                      </a>
                    </li>
                  );
                })}
              </ul>
            </section>
          ) : null}

          {lead.notes ? (
            <section>
              <h3 className="text-xs font-bold uppercase tracking-[0.14em] text-slate-500">Notes</h3>
              <p className="mt-3 whitespace-pre-wrap rounded-2xl border border-line bg-paper p-4 text-sm text-charcoal">
                {lead.notes.replace(/\u2014|\u2013/g, ", ")}
              </p>
            </section>
          ) : null}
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
      <span className="font-semibold text-navy-900">{value}</span>
    </div>
  );
}
