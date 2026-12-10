"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { getBrowserSupabase } from "@/lib/supabase/client";

export function RegisterForm() {
  const router = useRouter();
  const sb = getBrowserSupabase();
  const [msg, setMsg] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!sb) return router.push("/planner");
    const fd = new FormData(e.currentTarget);
    setBusy(true);
    const { data, error: err } = await sb.auth.signUp({
      email: String(fd.get("email")),
      password: String(fd.get("password")),
      options: { data: { full_name: String(fd.get("name")), role: "couple" } },
    });
    setBusy(false);
    if (err) return setError(err.message);
    if (data.session) router.push("/planner");
    else setMsg("Check your email to confirm your account, then sign in.");
  }

  if (msg) return <p className="rounded-2xl bg-sage-soft p-4 text-sage-deep" role="status">{msg}</p>;

  return (
    <form onSubmit={onSubmit} className="flex flex-col gap-4">
      {!sb && <p className="rounded-2xl bg-champagne-soft p-4 text-sm text-gold">Demo mode: accounts aren&apos;t created. Submitting opens the planner with data saved in this browser.</p>}
      <label className="label">Your names<input required name="name" autoComplete="name" placeholder="e.g. Aisyah & Hakim" className="field" /></label>
      <label className="label">Email<input required={!!sb} type="email" name="email" autoComplete="email" className="field" /></label>
      <label className="label">Password<input required={!!sb} minLength={8} type="password" name="password" autoComplete="new-password" className="field" /></label>
      {error && <p role="alert" className="text-sm text-rose">{error}</p>}
      <button disabled={busy} className="btn btn-primary">{busy ? "Creating…" : "Create free account"}</button>
      <p className="text-sm text-taupe">Already have an account? <Link href="/login" className="font-medium text-gold underline">Sign in</Link></p>
    </form>
  );
}
