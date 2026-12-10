"use client";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { useMyVendor } from "@/lib/demo-stores";
import { cn } from "@/lib/format";
import { getBrowserSupabase } from "@/lib/supabase/client";
import { resetSynced } from "@/lib/synced";
import type { Category, State } from "@/lib/types";

const STEPS = ["Account", "Business", "Contact"];

const slugify = (s: string) => s.toLowerCase().normalize("NFKD").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 60);

export function VendorRegisterForm({ categories, states }: { categories: Category[]; states: State[] }) {
  const router = useRouter();
  const sb = getBrowserSupabase();
  const [, setMyVendor] = useMyVendor();
  const [step, setStep] = useState(0);
  const [data, setData] = useState<Record<string, string>>({});
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState("");
  const [signedIn, setSignedIn] = useState<string | null>(null);

  // Already signed in (e.g. confirmed email, then came back): skip the account step.
  useEffect(() => {
    sb?.auth.getUser().then(({ data }) => {
      if (data.user) {
        setSignedIn(data.user.id);
        setData((d) => ({ ...d, email: data.user!.email ?? "" }));
        setStep((s) => (s === 0 ? 1 : s));
      }
    });
  }, [sb]);

  function next(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fd = Object.fromEntries(new FormData(e.currentTarget)) as Record<string, string>;
    const merged = { ...data, ...fd };
    setData(merged);
    if (step < STEPS.length - 1) return setStep(step + 1);
    void submit(merged);
  }

  async function submit(d: Record<string, string>) {
    setBusy(true);
    setError("");
    const slug = `${slugify(d.business_name)}-${Math.random().toString(36).slice(2, 6)}`;
    if (sb) {
      let ownerId = signedIn;
      if (!ownerId) {
        const { data: auth, error: err } = await sb.auth.signUp({
          email: d.email,
          password: d.password,
          options: { data: { full_name: d.owner_name, role: "vendor" } },
        });
        if (err) {
          setBusy(false);
          return setError(err.message);
        }
        if (!auth.session) {
          setBusy(false);
          return setDone("Check your email to confirm your account. Then sign in and you'll be asked to finish your listing.");
        }
        ownerId = auth.user!.id;
      }
      const cat = categories.find((c) => c.slug === d.category);
      const { error: insErr } = await sb.from("vendors").insert({
        owner_id: ownerId,
        slug,
        business_name: d.business_name,
        category_id: cat?.id,
        state_code: d.state,
        city: d.city,
        tagline: d.tagline,
        description_en: d.description,
        price_from: Number(d.price_from) || null,
        price_to: Number(d.price_to) || null,
        whatsapp: d.whatsapp.replace(/\D/g, "").replace(/^0/, "60"),
        email: d.email,
        instagram: d.instagram || null,
      });
      setBusy(false);
      if (insErr) return setError(insErr.message);
      resetSynced();
      router.push("/vendor/dashboard");
      return;
    }
    // Demo mode
    setMyVendor((v) => ({
      ...v,
      id: "my",
      slug,
      business_name: d.business_name,
      category_slug: d.category,
      state_code: d.state,
      city: d.city,
      tagline: d.tagline,
      description_en: d.description,
      description_ms: d.description,
      price_from: Number(d.price_from) || 0,
      price_to: Number(d.price_to) || 0,
      whatsapp: d.whatsapp,
      email: d.email,
      instagram: d.instagram,
      status: "pending",
      is_featured: false,
      rating_avg: 0,
      review_count: 0,
    }));
    router.push("/vendor/dashboard");
  }

  if (done) return <p role="status" className="rounded-2xl bg-sage-soft p-5 text-sage-deep">{done}</p>;

  return (
    <form onSubmit={next} className="flex flex-col gap-5" key={step}>
      <ol className="flex gap-2" aria-label="Steps">
        {STEPS.map((s, i) => (
          <li key={s} aria-current={i === step ? "step" : undefined} className={cn("flex-1 rounded-full py-2 text-center text-sm", i === step ? "bg-ink text-ivory" : i < step ? "bg-sage-soft text-sage-deep" : "bg-ivory text-taupe")}>
            {i + 1}. {s}
          </li>
        ))}
      </ol>
      {!sb && step === 0 && (
        <p className="rounded-2xl bg-champagne-soft p-3 text-sm text-gold">Demo mode: nothing is sent. Your listing is saved in this browser so you can try the dashboard.</p>
      )}

      {step === 0 && (
        <>
          <label className="label">Your name<input required name="owner_name" defaultValue={data.owner_name} autoComplete="name" className="field" /></label>
          <label className="label">Business email<input required type="email" name="email" defaultValue={data.email} autoComplete="email" className="field" /></label>
          <label className="label">Password<input required={!!sb} minLength={8} type="password" name="password" autoComplete="new-password" className="field" /></label>
        </>
      )}
      {step === 1 && (
        <>
          <label className="label">Business name<input required name="business_name" defaultValue={data.business_name} className="field" /></label>
          <div className="grid gap-4 sm:grid-cols-2">
            <label className="label">Category
              <select required name="category" defaultValue={data.category ?? ""} className="field">
                <option value="" disabled>Choose…</option>
                {categories.map((c) => <option key={c.slug} value={c.slug}>{c.name_en}</option>)}
              </select>
            </label>
            <label className="label">State
              <select required name="state" defaultValue={data.state ?? ""} className="field">
                <option value="" disabled>Choose…</option>
                {states.map((s) => <option key={s.code} value={s.code}>{s.name}</option>)}
              </select>
            </label>
          </div>
          <label className="label">City / area<input required name="city" defaultValue={data.city} className="field" /></label>
          <label className="label">One-line tagline<input required maxLength={90} name="tagline" defaultValue={data.tagline} className="field" /></label>
          <label className="label">Describe your service<textarea required rows={4} name="description" defaultValue={data.description} className="field" /></label>
          <div className="grid gap-4 sm:grid-cols-2">
            <label className="label">Price from (RM)<input required type="number" min={0} name="price_from" defaultValue={data.price_from} className="field" /></label>
            <label className="label">Price to (RM)<input type="number" min={0} name="price_to" defaultValue={data.price_to} className="field" /></label>
          </div>
        </>
      )}
      {step === 2 && (
        <>
          <label className="label">WhatsApp number<input required type="tel" name="whatsapp" placeholder="012-345 6789" defaultValue={data.whatsapp} className="field" /></label>
          <label className="label">Instagram (optional)<input name="instagram" defaultValue={data.instagram} className="field" /></label>
          <label className="flex items-start gap-3 text-sm">
            <input required type="checkbox" className="mt-1 size-4 accent-[#2B2624]" />
            I confirm this business is mine and the details are accurate.
          </label>
        </>
      )}

      {error && <p role="alert" className="text-sm text-rose">{error}</p>}
      <div className="flex gap-3">
        {step > 0 && <button type="button" onClick={() => setStep(step - 1)} className="btn btn-outline">Back</button>}
        <button disabled={busy} className="btn btn-primary flex-1">{step < STEPS.length - 1 ? "Continue" : busy ? "Submitting…" : "Submit for review"}</button>
      </div>
    </form>
  );
}
