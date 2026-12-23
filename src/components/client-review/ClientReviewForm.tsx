"use client";

import { useEffect, useMemo, useState } from "react";
import { faqAnswerKey, faqOriginalAnswers, type ClientReviewCatalog } from "@/lib/clientReview";
import { formatReviewSavedAt } from "@/lib/formatReviewSavedAt";

const DRAFT_KEY = "fav-client-review-draft";

type SavedReview = {
  id: string;
  reviewerName: string;
  savedAt: string;
  answers: Record<string, string>;
  fieldSavedAt?: Record<string, string>;
};

type Props = {
  catalog: ClientReviewCatalog;
  initialReview: SavedReview | null;
};

function Field({
  label,
  placeholder,
  value,
  onChange,
  rows = 2,
  edited = false,
  filled = false,
  original,
  savedAt,
}: {
  label: string;
  placeholder?: string;
  value: string;
  onChange: (value: string) => void;
  rows?: number;
  edited?: boolean;
  filled?: boolean;
  original?: string;
  savedAt?: string;
}) {
  return (
    <label className="block">
      <span className="mb-1.5 flex flex-wrap items-center gap-2 text-sm font-bold text-navy-900">
        {label}
        {edited ? (
          <span className="rounded-full bg-amber-100 px-2 py-0.5 text-[0.7rem] font-extrabold uppercase tracking-wide text-amber-900">
            Edited
          </span>
        ) : filled ? (
          <span className="rounded-full bg-emerald-100 px-2 py-0.5 text-[0.7rem] font-extrabold uppercase tracking-wide text-emerald-900">
            Filled
          </span>
        ) : null}
        {savedAt && (edited || filled) ? (
          <span className="text-[0.7rem] font-semibold text-slate-500">{formatSavedAt(savedAt)}</span>
        ) : null}
      </span>
      {edited && original ? (
        <p className="mb-2 rounded-lg bg-mist px-3 py-2 text-xs leading-relaxed text-slate-600">
          Original: {original}
        </p>
      ) : null}
      <textarea
        rows={rows}
        value={value}
        placeholder={placeholder}
        onChange={(event) => onChange(event.target.value)}
        className={`w-full rounded-xl border px-3 py-2.5 text-sm text-navy-900 outline-none focus:ring-4 ${
          edited
            ? "border-amber-400 bg-amber-50 focus:border-amber-500 focus:ring-amber-500/15"
            : filled
              ? "border-emerald-400 bg-emerald-50 focus:border-emerald-500 focus:ring-emerald-500/15"
              : "border-line bg-white focus:border-blue-500 focus:ring-blue-500/15"
        }`}
      />
    </label>
  );
}

function isFilled(value: string | undefined) {
  return Boolean(value && value.trim());
}

function formatSavedAt(iso: string) {
  return formatReviewSavedAt(iso);
}

function faqValue(
  answers: Record<string, string>,
  originals: Record<string, string>,
  key: string,
) {
  return answers[key] ?? originals[key] ?? "";
}

export function ClientReviewForm({ catalog, initialReview }: Props) {
  const originals = useMemo(() => faqOriginalAnswers(catalog), [catalog]);
  const [answers, setAnswers] = useState<Record<string, string>>(initialReview?.answers || {});
  const [savedAnswers, setSavedAnswers] = useState<Record<string, string>>(initialReview?.answers || {});
  const [fieldSavedAt, setFieldSavedAt] = useState<Record<string, string>>(
    initialReview?.fieldSavedAt || {},
  );
  const [savedAt, setSavedAt] = useState(initialReview?.savedAt || "");
  const [status, setStatus] = useState<"idle" | "saving" | "saved" | "error">("idle");
  const [message, setMessage] = useState(
    initialReview ? `Last saved ${formatSavedAt(initialReview.savedAt)}. These answers stay on this page.` : "",
  );
  const [companyWebsite, setCompanyWebsite] = useState("");

  const filledCount = useMemo(() => {
    const keys = new Set([...Object.keys(answers), ...Object.keys(savedAnswers)]);
    let count = 0;
    for (const key of keys) {
      const current = (answers[key] ?? originals[key] ?? "").trim();
      const saved = (savedAnswers[key] ?? originals[key] ?? "").trim();
      const currentStored = originals[key] && current === originals[key].trim() ? "" : current;
      const savedStored = originals[key] && saved === originals[key].trim() ? "" : saved;
      if (currentStored || savedStored) count += 1;
    }
    return count;
  }, [answers, originals, savedAnswers]);

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(DRAFT_KEY);
      if (!raw) return;
      const draft = JSON.parse(raw) as {
        answers?: Record<string, string>;
        savedAt?: string;
      };
      if (!initialReview) {
        window.localStorage.removeItem(DRAFT_KEY);
        return;
      }
      if (draft.savedAt && draft.savedAt === initialReview.savedAt) return;
      if (draft.answers && Object.keys(draft.answers).length > 0) {
        setAnswers((current) => ({ ...current, ...draft.answers }));
      }
    } catch {
      // Ignore a broken local draft and keep the saved review.
    }
  }, [initialReview?.savedAt]);

  useEffect(() => {
    window.localStorage.setItem(DRAFT_KEY, JSON.stringify({ answers, savedAt }));
  }, [answers, savedAt]);

  function setAnswer(key: string, value: string) {
    setAnswers((current) => ({ ...current, [key]: value }));
    if (status === "saved") setStatus("idle");
  }

  function savedStamp(key: string, currentValue: string) {
    const savedValue = savedAnswers[key] ?? originals[key] ?? "";
    if (!fieldSavedAt[key]) return undefined;
    if (currentValue.trim() !== savedValue.trim()) return undefined;
    return fieldSavedAt[key];
  }

  async function sendReview() {
    setStatus("saving");
    setMessage("");
    try {
      const res = await fetch("/api/client-review", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          answers,
          company_website: companyWebsite,
        }),
      });
      const data = (await res.json()) as {
        ok?: boolean;
        error?: string;
        review?: SavedReview;
      };
      if (!res.ok || !data.ok || !data.review) {
        setStatus("error");
        setMessage(data.error || "Could not save this review. Please try again.");
        return;
      }
      setAnswers(data.review.answers);
      setSavedAnswers(data.review.answers);
      setFieldSavedAt(data.review.fieldSavedAt || {});
      setSavedAt(data.review.savedAt);
      setStatus("saved");
      setMessage(`Saved ${formatSavedAt(data.review.savedAt)}. These answers stay on this page and in admin.`);
    } catch {
      setStatus("error");
      setMessage("Could not save this review. Please try again.");
    }
  }

  return (
    <div className="space-y-8">
      <label className="hidden" aria-hidden="true">
        Company website
        <input
          type="text"
          tabIndex={-1}
          autoComplete="off"
          value={companyWebsite}
          onChange={(event) => setCompanyWebsite(event.target.value)}
        />
      </label>

      <section className="rounded-2xl border border-line bg-white p-6 shadow-soft sm:p-8">
        <h2 className="text-2xl font-extrabold text-navy-900">1. Prices already on your General Price list</h2>
        <p className="mt-2 text-slate-600">
          These are the amounts the chat can quote. Please write “OK” or the correct price next to each line.
        </p>
        <div className="mt-6 grid gap-4">
          {catalog.postedPrices.map((item) => (
            <div key={item.id} className="grid gap-3 rounded-xl border border-line bg-mist/60 p-4 sm:grid-cols-[1.2fr_1fr]">
              <div>
                <p className="font-bold text-navy-900">{item.label}</p>
                <p className="mt-1 text-sm text-slate-500">Listed as: {item.listedAs}</p>
              </div>
              <Field
                label="Your correction, if any"
                placeholder="OK, or write the correct price"
                value={answers[`posted:${item.id}`] || ""}
                filled={isFilled(answers[`posted:${item.id}`])}
                savedAt={savedStamp(`posted:${item.id}`, answers[`posted:${item.id}`] || "")}
                onChange={(value) => setAnswer(`posted:${item.id}`, value)}
              />
            </div>
          ))}
        </div>
        <div className="mt-6">
          <Field
            label="Anything else about fees, tax, or storage?"
            placeholder="Example: keep the $85 minimum, mention tax, or stop quoting labor rates in chat."
            value={answers["posted:fees"] || ""}
            filled={isFilled(answers["posted:fees"])}
            savedAt={savedStamp("posted:fees", answers["posted:fees"] || "")}
            onChange={(value) => setAnswer("posted:fees", value)}
          />
        </div>
      </section>

      <section className="rounded-2xl border border-line bg-white p-6 shadow-soft sm:p-8">
        <h2 className="text-2xl font-extrabold text-navy-900">2. Services on the website</h2>
        <p className="mt-2 text-slate-600">
          These 16 services appear on the website. If a service has no posted price, please write one or write “estimate only”.
        </p>
        <div className="mt-6 grid gap-4">
          {catalog.websiteServices.map((service) => (
            <article key={service.slug} className="rounded-xl border border-line p-4 sm:p-5">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <h3 className="text-lg font-extrabold text-navy-900">{service.name}</h3>
                  <p className="mt-1 text-sm text-slate-600">{service.summary}</p>
                </div>
                <span className="rounded-full bg-blue-50 px-3 py-1 text-xs font-bold text-blue-600">
                  {service.inChat ? "Shown in chat" : "Website only"}
                </span>
              </div>
              <p className="mt-3 text-sm font-semibold text-navy-900">Chat price today: {service.posted}</p>
              <div className="mt-4 grid gap-3 sm:grid-cols-2">
                <Field
                  label="Price the chat should use"
                  placeholder="Example: $85, from $120, or estimate only"
                  value={answers[`service:${service.slug}:price`] || ""}
                  filled={isFilled(answers[`service:${service.slug}:price`])}
                  savedAt={savedStamp(`service:${service.slug}:price`, answers[`service:${service.slug}:price`] || "")}
                  onChange={(value) => setAnswer(`service:${service.slug}:price`, value)}
                />
                <Field
                  label="Notes for this service"
                  placeholder="What should the chat say or ask?"
                  value={answers[`service:${service.slug}:notes`] || ""}
                  filled={isFilled(answers[`service:${service.slug}:notes`])}
                  savedAt={savedStamp(`service:${service.slug}:notes`, answers[`service:${service.slug}:notes`] || "")}
                  onChange={(value) => setAnswer(`service:${service.slug}:notes`, value)}
                />
              </div>
            </article>
          ))}
        </div>
      </section>

      <section className="rounded-2xl border border-line bg-white p-6 shadow-soft sm:p-8">
        <h2 className="text-2xl font-extrabold text-navy-900">3. Questions the chat asks now</h2>
        <p className="mt-2 text-slate-600">
          After a customer picks a service, the chat asks these three questions, then name, email, and phone.
          Write Keep, Change, or Remove. If you want new wording, write it in.
        </p>
        <div className="mt-6 grid gap-5">
          {catalog.chatServices.map((service) => (
            <article key={service.id} className="rounded-xl border border-line p-4 sm:p-5">
              <h3 className="text-lg font-extrabold text-navy-900">{service.label}</h3>
              <ol className="mt-3 list-decimal space-y-2 pl-5 text-sm text-slate-700">
                {service.questions.map((question) => (
                  <li key={question}>{question}</li>
                ))}
              </ol>
              <div className="mt-4">
                <Field
                  label="Keep, change, or add questions"
                  placeholder="Example: Keep 1 and 2. Change 3 to: Do you want conventional or synthetic oil?"
                  value={answers[`chat:${service.id}`] || ""}
                  filled={isFilled(answers[`chat:${service.id}`])}
                  savedAt={savedStamp(`chat:${service.id}`, answers[`chat:${service.id}`] || "")}
                  onChange={(value) => setAnswer(`chat:${service.id}`, value)}
                />
              </div>
            </article>
          ))}
        </div>
        <div className="mt-6">
          <Field
            label="Website services that are not chat buttons yet"
            placeholder="Paintless dent repair, paint, glass, diagnostics, and ADAS are on the website but not chat buttons. Should we add them?"
            value={answers["chat:extra-services"] || ""}
            filled={isFilled(answers["chat:extra-services"])}
            savedAt={savedStamp("chat:extra-services", answers["chat:extra-services"] || "")}
            onChange={(value) => setAnswer("chat:extra-services", value)}
          />
        </div>
      </section>

      <section className="rounded-2xl border border-line bg-white p-6 shadow-soft sm:p-8">
        <h2 className="text-2xl font-extrabold text-navy-900">4. Questions already on the website</h2>
        <p className="mt-2 text-slate-600">
          These are the FAQ questions and answers customers see. Edit any answer that should change.
          Edited answers are marked so the updated wording is easy to copy onto the website.
        </p>
        <div className="mt-6 grid gap-5">
          {catalog.websiteServices.map((service) => (
            <article key={service.slug} className="rounded-xl border border-line p-4 sm:p-5">
              <h3 className="text-lg font-extrabold text-navy-900">{service.name}</h3>
              <div className="mt-4 grid gap-4">
                {service.faqs.map((faq, index) => {
                  const key = faqAnswerKey(service.slug, index);
                  const value = faqValue(answers, originals, key);
                  const edited = value.trim() !== faq.a.trim();
                  return (
                    <div key={key} className="rounded-xl border border-line bg-mist/40 p-4">
                      <p className="text-sm font-bold text-navy-900">{faq.q}</p>
                      <div className="mt-3">
                        <Field
                          label="Answer"
                          rows={4}
                          value={value}
                          original={faq.a}
                          edited={edited}
                          savedAt={edited ? savedStamp(key, value) : undefined}
                          onChange={(next) => setAnswer(key, next)}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </article>
          ))}
        </div>
      </section>

      <section className="rounded-2xl border border-line bg-white p-6 shadow-soft sm:p-8">
        <h2 className="text-2xl font-extrabold text-navy-900">5. Anything else</h2>
        <div className="mt-5 grid gap-4">
          <Field
            label="What do you not like about the current chat answers?"
            placeholder="Tell us what feels wrong, too long, or too sales-focused."
            value={answers["extra:dislike"] || ""}
            filled={isFilled(answers["extra:dislike"])}
            savedAt={savedStamp("extra:dislike", answers["extra:dislike"] || "")}
            onChange={(value) => setAnswer("extra:dislike", value)}
          />
          <Field
            label="What should the chat never say?"
            placeholder="Example: never guess a collision price."
            value={answers["extra:never"] || ""}
            filled={isFilled(answers["extra:never"])}
            savedAt={savedStamp("extra:never", answers["extra:never"] || "")}
            onChange={(value) => setAnswer("extra:never", value)}
          />
          <Field
            label="Other notes"
            placeholder="Hours, insurance, towing, rentals, or anything else we should change."
            value={answers["extra:other"] || ""}
            filled={isFilled(answers["extra:other"])}
            savedAt={savedStamp("extra:other", answers["extra:other"] || "")}
            onChange={(value) => setAnswer("extra:other", value)}
          />
        </div>
      </section>

      <section className="sticky bottom-4 rounded-2xl border border-line bg-white p-5 shadow-lift sm:p-6">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-sm font-bold text-navy-900">
              {filledCount} answer{filledCount === 1 ? "" : "s"} filled in
            </p>
            {message ? (
              <p
                className={`mt-1 text-sm ${status === "error" ? "font-semibold text-red-600" : "text-slate-600"}`}
                role={status === "error" ? "alert" : "status"}
              >
                {message}
              </p>
            ) : (
              <p className="mt-1 text-sm text-slate-600">Send review saves the answers in the database and keeps them on this page.</p>
            )}
          </div>
          <button
            type="button"
            onClick={() => void sendReview()}
            disabled={status === "saving"}
            className="rounded-xl bg-blue-600 px-5 py-3 text-sm font-bold text-white transition hover:bg-navy-800 disabled:opacity-50"
          >
            {status === "saving" ? "Saving…" : "Send review"}
          </button>
        </div>
      </section>
    </div>
  );
}
