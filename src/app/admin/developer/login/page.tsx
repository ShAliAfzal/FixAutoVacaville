"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import Link from "next/link";
import { FieldLabel, TextInput, BtnPrimary } from "@/components/admin/admin-ui";
import { AdminLoginShell } from "@/components/admin/AdminLoginShell";

export default function DeveloperLoginPage() {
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
        body: JSON.stringify({ email, password, portal: "developer" }),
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
      router.push(data.redirectTo || "/admin/blog");
      router.refresh();
    } catch {
      setError("Network error. Try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <AdminLoginShell
      portal="developer"
      title="Developer sign in"
      subtitle="Blog posts and job listings. Shop leads stay on the staff admin login."
      footer={
        <p>
          Shop staff?{" "}
          <Link href="/admin/login" className="font-bold text-blue-600 hover:underline">
            Staff admin sign in
          </Link>
        </p>
      }
    >
      <form onSubmit={(e) => void onSubmit(e)} className="space-y-4">
        <div>
          <FieldLabel htmlFor="dev-email">Email</FieldLabel>
          <TextInput
            id="dev-email"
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
          <FieldLabel htmlFor="dev-password">Password</FieldLabel>
          <TextInput
            id="dev-password"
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
        <BtnPrimary
          type="submit"
          disabled={loading}
          className="h-12 w-full bg-navy-900 text-base shadow-[0_12px_28px_-10px_rgb(6_20_39_/_0.65)] hover:bg-navy-800"
        >
          {loading ? "Signing in…" : "Sign in as developer"}
        </BtnPrimary>
      </form>
    </AdminLoginShell>
  );
}
