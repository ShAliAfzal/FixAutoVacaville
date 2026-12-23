"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { RefreshCw } from "lucide-react";
import {
  AdminPageHeader,
  BtnSecondary,
  DataTable,
  Td,
  Th,
} from "@/components/admin/admin-ui";
import type { ClientReviewAnswer } from "@/lib/clientReview";
import { formatReviewSavedAt } from "@/lib/formatReviewSavedAt";

type ReviewListItem = {
  id: string;
  reviewerName: string;
  createdAt: string;
  answerCount: number;
};

type ReviewDetail = ReviewListItem & {
  answers: ClientReviewAnswer[];
};

function formatWhen(iso: string) {
  return formatReviewSavedAt(iso);
}

export default function AdminClientReviewPage() {
  const [items, setItems] = useState<ReviewListItem[]>([]);
  const [selected, setSelected] = useState<ReviewDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadList = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const res = await fetch("/api/admin/client-review");
      const data = (await res.json()) as { items?: ReviewListItem[]; error?: string };
      if (!res.ok) {
        setError(data.error || "Could not load reviews.");
        return;
      }
      setItems(data.items || []);
    } catch {
      setError("Could not load reviews.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadList();
  }, [loadList]);

  async function openReview(id: string) {
    setError("");
    try {
      const res = await fetch(`/api/admin/client-review?id=${encodeURIComponent(id)}`);
      const data = (await res.json()) as { item?: ReviewDetail; error?: string };
      if (!res.ok || !data.item) {
        setError(data.error || "Could not open this review.");
        return;
      }
      setSelected(data.item);
    } catch {
      setError("Could not open this review.");
    }
  }

  const grouped = useMemo(() => {
    const groups = new Map<string, ClientReviewAnswer[]>();
    for (const answer of selected?.answers || []) {
      const list = groups.get(answer.section) || [];
      list.push(answer);
      groups.set(answer.section, list);
    }
    return [...groups.entries()];
  }, [selected]);

  return (
    <>
      <AdminPageHeader
        title="Chat review"
        description="Saved answers from the client review page. The latest saved answers also stay on /client-review."
        actions={
          <BtnSecondary onClick={() => void loadList()}>
            <span className="inline-flex items-center gap-2">
              <RefreshCw className="h-4 w-4" />
              Refresh
            </span>
          </BtnSecondary>
        }
      />

      {error ? <p className="mb-4 text-sm font-semibold text-red-600">{error}</p> : null}

      <div className="overflow-hidden rounded-xl border border-line bg-paper shadow-sm">
        <DataTable>
          <thead>
            <tr>
              <Th>Review</Th>
              <Th>Saved fields</Th>
              <Th>Saved</Th>
              <Th>Action</Th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr>
                <Td className="text-slate-600" colSpan={4}>
                  Loading…
                </Td>
              </tr>
            ) : items.length === 0 ? (
              <tr>
                <Td className="text-slate-600" colSpan={4}>
                  No saved reviews yet.
                </Td>
              </tr>
            ) : (
              items.map((item) => (
                <tr key={item.id} className="hover:bg-mist/50">
                  <Td className="font-semibold text-navy-900">{item.reviewerName || "Client review"}</Td>
                  <Td>{item.answerCount}</Td>
                  <Td className="text-xs text-slate-600">{formatWhen(item.createdAt)}</Td>
                  <Td>
                    <button
                      type="button"
                      onClick={() => void openReview(item.id)}
                      className="text-sm font-semibold text-blue-600 hover:underline"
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

      {selected ? (
        <div className="mt-6 space-y-4 rounded-xl border border-line bg-paper p-4 shadow-sm sm:p-6">
          <div>
            <h2 className="text-lg font-extrabold text-navy-900">
              {selected.reviewerName || "Client review"}
            </h2>
            <p className="mt-1 text-sm text-slate-600">
              Fields marked Filled or Edited have new wording you can copy onto the website.
            </p>
            <p className="mt-1 text-sm text-slate-600">Saved {formatWhen(selected.createdAt)}</p>
          </div>
          {grouped.map(([section, answers]) => (
            <section key={section}>
              <h3 className="text-sm font-bold uppercase tracking-wide text-slate-600">{section}</h3>
              <dl className="mt-2 space-y-3">
                {answers.map((answer) => {
                  const edited = Boolean(answer.edited);
                  const filled = answer.filled !== false;
                  return (
                  <div
                    key={answer.key}
                    className={`rounded-lg border p-3 ${
                      edited
                        ? "border-amber-400 bg-amber-50"
                        : filled
                          ? "border-emerald-400 bg-emerald-50"
                          : "border-line bg-mist/50"
                    }`}
                  >
                    <dt className="flex flex-wrap items-center gap-2 text-sm font-bold text-navy-900">
                      {answer.label}
                      {edited ? (
                        <span className="rounded-full bg-amber-100 px-2 py-0.5 text-[0.7rem] font-extrabold uppercase tracking-wide text-amber-900">
                          Edited
                        </span>
                      ) : filled ? (
                        <span className="rounded-full bg-emerald-100 px-2 py-0.5 text-[0.7rem] font-extrabold uppercase tracking-wide text-emerald-900">
                          Filled
                        </span>
                      ) : null}
                      {answer.savedAt ? (
                        <span className="text-[0.7rem] font-semibold text-slate-500">
                          {formatWhen(answer.savedAt)}
                        </span>
                      ) : null}
                    </dt>
                    {edited && answer.original ? (
                      <p className="mt-2 whitespace-pre-wrap text-xs leading-relaxed text-slate-600">
                        Original: {answer.original}
                      </p>
                    ) : null}
                    <dd className="mt-1 whitespace-pre-wrap text-sm text-slate-700">{answer.value}</dd>
                  </div>
                  );
                })}
              </dl>
            </section>
          ))}
        </div>
      ) : null}
    </>
  );
}
