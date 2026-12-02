"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { FieldLabel, TextInput, BtnPrimary } from "@/components/admin/admin-ui";
import { AdminLoginShell } from "@/components/admin/AdminLoginShell";

export default function AdminLoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password, portal: "staff" }),
      });
      const data = (await res.json()) as {
        ok?: boolean;
        error?: string;
        redirectTo?: string;
      };
      if (!res.ok || !data.ok) {
        setError(data.error || "Sign-in failed.");
        return;
      }
      router.push(data.redirectTo || "/admin");
      router.refresh();
    } catch {
      setError("Network error. Try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <AdminLoginShell
      portal="staff"
      title="Staff sign in"
      subtitle="Leads, analytics, applications, and shop operations."
    >
      <form onSubmit={(e) => void onSubmit(e)} className="space-y-4">
        <div>
          <FieldLabel htmlFor="email">Email</FieldLabel>
          <TextInput
            id="email"
            name="email"
            type="email"
            autoComplete="username"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="h-12 border-line bg-mist/70 focus:bg-paper"
          />
        </div>
        <div>
          <FieldLabel htmlFor="password">Password</FieldLabel>
          <TextInput
            id="password"
            name="password"
            type="password"
            autoComplete="current-password"
            required
            minLength={8}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="h-12 border-line bg-mist/70 focus:bg-paper"
          />
        </div>
        {error ? (
          <p className="rounded-xl border border-red-200 bg-red-50 px-3 py-2.5 text-sm text-red-800">
            {error}
          </p>
        ) : null}
        <BtnPrimary type="submit" disabled={loading} className="h-12 w-full text-base shadow-[0_12px_28px_-10px_rgb(26_95_214_/_0.75)]">
          {loading ? "Signing in…" : "Sign in"}
        </BtnPrimary>
      </form>
    </AdminLoginShell>
  );
}
