"use client";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import { getBrowserSupabase } from "@/lib/supabase/client";
import { resetSynced } from "@/lib/synced";

export function LoginForm() {
  const router = useRouter();
  const params = useSearchParams();
  const sb = getBrowserSupabase();
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!sb) return;
    const fd = new FormData(e.currentTarget);
    setBusy(true);
    const { data, error: err } = await sb.auth.signInWithPassword({ email: String(fd.get("email")), password: String(fd.get("password")) });
    setBusy(false);
    if (err) return setError(err.message);
    resetSynced();
    const { data: profile } = await sb.from("profiles").select("role").eq("id", data.user.id).single();
    const home = profile?.role === "admin" ? "/admin" : profile?.role === "vendor" ? "/vendor/dashboard" : "/planner";
    const next = params.get("next");
    router.push(next?.startsWith("/") && !next.startsWith("//") ? next : home);
    router.refresh();
  }

  if (!sb) {
    return (
      <div className="flex flex-col gap-3">
        <p className="rounded-2xl bg-champagne-soft p-4 text-sm text-gold">
          Demo mode: sign-in is switched off until Supabase keys are added. Explore each area below.
        </p>
        <Link href="/planner" className="btn btn-primary">Continue as a couple</Link>
        <Link href="/vendor/dashboard" className="btn btn-outline">Continue as a vendor</Link>
        <Link href="/admin" className="btn btn-outline">Continue as an admin</Link>
      </div>
    );
  }

  return (
    <form onSubmit={onSubmit} className="flex flex-col gap-4">
      <label className="label">Email<input required type="email" name="email" autoComplete="email" className="field" /></label>
      <label className="label">Password<input required type="password" name="password" autoComplete="current-password" className="field" /></label>
      {error && <p role="alert" className="text-sm text-rose">{error}</p>}
      <button disabled={busy} className="btn btn-primary">{busy ? "Signing in…" : "Sign in"}</button>
    </form>
  );
}
