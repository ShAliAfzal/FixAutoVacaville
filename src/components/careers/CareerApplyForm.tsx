"use client";

import { useState } from "react";
import { track } from "@/lib/tracker";

export function CareerApplyForm({ jobId, position }: { jobId: string; position: string }) {
  const [status, setStatus] = useState<"idle" | "loading" | "done" | "error">("idle");
  const [error, setError] = useState("");

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setStatus("loading");
    setError("");
    const form = e.currentTarget;
    const data = new FormData(form);
    data.set("jobId", jobId);
    data.set("position", position);
    try {
      const res = await fetch("/api/careers/apply", { method: "POST", body: data });
      const json = (await res.json()) as { ok?: boolean; error?: string };
      if (!res.ok || !json.ok) throw new Error(json.error || "Submission failed");
      track("form_submit", { form: "careers", position });
      setStatus("done");
      form.reset();
    } catch (err) {
      setStatus("error");
      setError(err instanceof Error ? err.message : "Something went wrong");
    }
  }

  if (status === "done") {
    return (
      <div className="rounded-xl border border-blue-100 bg-blue-50 p-5 text-navy-900">
        <p className="font-extrabold">Application received</p>
        <p className="mt-2 text-sm text-slate-600">
          Thank you. Our hiring team will review your materials and follow up if there is a match.
        </p>
      </div>
    );
  }

  const field =
    "mt-1.5 w-full rounded-xl border border-line bg-paper px-3 py-2.5 text-sm outline-none focus:border-blue-500";

  return (
    <form onSubmit={onSubmit} className="space-y-4" onFocus={() => track("form_start", { form: "careers" })}>
      <div>
        <label className="text-sm font-bold text-navy-900" htmlFor="name">
          Full name *
        </label>
        <input id="name" name="name" required className={field} />
      </div>
      <div>
        <label className="text-sm font-bold text-navy-900" htmlFor="email">
          Email *
        </label>
        <input id="email" name="email" type="email" required className={field} />
      </div>
      <div>
        <label className="text-sm font-bold text-navy-900" htmlFor="phone">
          Phone *
        </label>
        <input id="phone" name="phone" type="tel" required className={field} />
      </div>
      <div>
        <label className="text-sm font-bold text-navy-900" htmlFor="linkedinUrl">
          LinkedIn (optional)
        </label>
        <input id="linkedinUrl" name="linkedinUrl" type="url" className={field} />
      </div>
      <div>
        <label className="text-sm font-bold text-navy-900" htmlFor="portfolioUrl">
          Portfolio URL (optional)
        </label>
        <input id="portfolioUrl" name="portfolioUrl" type="url" className={field} />
      </div>
      <div>
        <label className="text-sm font-bold text-navy-900" htmlFor="coverLetter">
          Cover letter
        </label>
        <textarea id="coverLetter" name="coverLetter" rows={4} className={field} />
      </div>
      <div>
        <label className="text-sm font-bold text-navy-900" htmlFor="resume">
          Resume / CV (PDF or Word)
        </label>
        <input
          id="resume"
          name="resume"
          type="file"
          accept=".pdf,.doc,.docx,application/pdf"
          className={`${field} file:mr-3 file:rounded-md file:border-0 file:bg-navy-950 file:px-3 file:py-1.5 file:text-xs file:font-bold file:text-white`}
        />
      </div>
      {error && <p className="text-sm font-semibold text-red-600">{error}</p>}
      <button type="submit" className="btn-primary w-full" disabled={status === "loading"}>
        {status === "loading" ? "Submitting…" : "Submit application"}
      </button>
    </form>
  );
}
