"use client";

import { useMemo, useState, type FormEvent } from "react";
import { REWARD_STEPS, TWENTY_DOLLAR_COPY, quoteReward } from "@/lib/rewards";

export function RewardClaimForm() {
  const [selected, setSelected] = useState<string[]>([]);
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState<"idle" | "submitting" | "done" | "error">("idle");
  const [message, setMessage] = useState("");

  const quote = useMemo(() => quoteReward(selected), [selected]);

  function toggle(id: string) {
    setSelected((prev) => (prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]));
  }

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    if (!quote.ok) {
      setStatus("error");
      setMessage(quote.error || "Select the steps you completed.");
      return;
    }
    setStatus("submitting");
    setMessage("");
    try {
      const res = await fetch("/api/rewards/claim", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, phone, email, steps: selected }),
      });
      const data = (await res.json()) as { ok?: boolean; error?: string; amount?: number };
      if (!res.ok || !data.ok) throw new Error(data.error || "Could not save the claim.");
      setStatus("done");
      setMessage(`Claim received for a $${data.amount} gift card. We will verify the steps and follow up.`);
    } catch (err) {
      setStatus("error");
      setMessage(err instanceof Error ? err.message : "Could not save the claim.");
    }
  }

  return (
    <form onSubmit={onSubmit} className="mt-8 rounded-2xl border border-line bg-paper p-6 sm:p-8">
      <p className="text-sm font-bold text-navy-900">
        Progress: {selected.length} of {REWARD_STEPS.length} steps
      </p>
      <p className="mt-1 text-sm text-slate-600">{TWENTY_DOLLAR_COPY}.</p>
      <div className="mt-4 h-2 overflow-hidden rounded-full bg-mist">
        <div
          className="h-full rounded-full bg-blue-600"
          style={{ width: `${Math.round((selected.length / REWARD_STEPS.length) * 100)}%` }}
        />
      </div>
      <fieldset className="mt-5 space-y-2">
        <legend className="text-sm font-bold text-navy-900">Steps you completed</legend>
        {REWARD_STEPS.map((step) => (
          <label key={step.id} className="flex items-start gap-3 text-sm text-slate-700">
            <input
              type="checkbox"
              className="mt-1"
              checked={selected.includes(step.id)}
              onChange={() => toggle(step.id)}
            />
            <span>{step.title}</span>
          </label>
        ))}
      </fieldset>
      <div className="mt-5 grid gap-3 sm:grid-cols-2">
        <label className="text-sm font-semibold text-navy-900">
          Name
          <input
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="mt-1 w-full rounded-xl border border-line px-3 py-2"
            required
          />
        </label>
        <label className="text-sm font-semibold text-navy-900">
          Phone
          <input
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            className="mt-1 w-full rounded-xl border border-line px-3 py-2"
            required
          />
        </label>
      </div>
      <label className="mt-3 block text-sm font-semibold text-navy-900">
        Email
        <input
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          className="mt-1 w-full rounded-xl border border-line px-3 py-2"
        />
      </label>
      <button type="submit" className="btn-primary mt-5" disabled={status === "submitting"}>
        {status === "submitting" ? "Sending…" : "Submit claim"}
      </button>
      {message ? (
        <p className={`mt-3 text-sm ${status === "error" ? "text-red-700" : "text-navy-900"}`} role="status">
          {message}
        </p>
      ) : null}
    </form>
  );
}
