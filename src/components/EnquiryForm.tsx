"use client";
import { useState } from "react";
import { getBrowserSupabase } from "@/lib/supabase/client";
import { uid, writeStore } from "@/lib/store";
import type { Enquiry, Package } from "@/lib/types";
import { Icon } from "./Icon";
import { useI18n } from "./LocaleProvider";

export function EnquiryForm({ vendorId, vendorName, packages }: { vendorId: string; vendorName: string; packages: Package[] }) {
  const { t } = useI18n();
  const [state, setState] = useState<"idle" | "sending" | "sent" | "error">("idle");
  const [error, setError] = useState("");

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    const enquiry: Enquiry = {
      id: uid(),
      vendor_id: vendorId,
      name: String(fd.get("name") ?? "").trim(),
      email: String(fd.get("email") ?? "").trim(),
      phone: String(fd.get("phone") ?? "").trim(),
      event_date: String(fd.get("event_date") ?? ""),
      guest_count: Number(fd.get("guest_count") || 0),
      budget: Number(fd.get("budget") || 0),
      message: String(fd.get("message") ?? "").trim(),
      status: "new",
      created_at: new Date().toISOString(),
    };
    const pkg = String(fd.get("package") ?? "");
    setState("sending");
    const sb = getBrowserSupabase();
    if (sb) {
      const { error: err } = await sb.from("enquiries").insert({
        vendor_id: vendorId,
        package_id: pkg || null,
        name: enquiry.name,
        email: enquiry.email,
        phone: enquiry.phone || null,
        event_date: enquiry.event_date || null,
        guest_count: enquiry.guest_count || null,
        budget: enquiry.budget || null,
        message: enquiry.message,
      });
      if (err) {
        setError(err.message);
        setState("error");
        return;
      }
    } else {
      // Demo mode: the vendor dashboard reads these from the same browser.
      const key = "enquiries";
      let prev: Enquiry[] = [];
      try {
        prev = JSON.parse(localStorage.getItem("aiw:" + key) ?? "[]");
      } catch {}
      writeStore(key, [{ ...enquiry, message: pkg ? `[${packages.find((p) => p.id === pkg)?.name}] ${enquiry.message}` : enquiry.message }, ...prev]);
    }
    setState("sent");
  }

  if (state === "sent") {
    return (
      <div className="flex flex-col items-center gap-3 rounded-[18px] bg-sage-soft p-6 text-center text-sage-deep" role="status">
        <Icon name="check" size={28} />
        <p className="font-medium">{t("enq.sent")}</p>
        {!getBrowserSupabase() && <p className="text-xs">{t("enq.demo")}</p>}
      </div>
    );
  }

  return (
    <form onSubmit={onSubmit} className="grid gap-3" aria-label={`${t("enq.send")}: ${vendorName}`}>
      <label className="label">{t("enq.name")}<input required name="name" autoComplete="name" className="field" /></label>
      <div className="grid gap-3 sm:grid-cols-2">
        <label className="label">{t("enq.email")}<input required type="email" name="email" autoComplete="email" className="field" /></label>
        <label className="label">{t("enq.phone")}<input type="tel" name="phone" autoComplete="tel" className="field" placeholder="012-345 6789" /></label>
      </div>
      <div className="grid gap-3 sm:grid-cols-2">
        <label className="label">{t("enq.date")}<input type="date" name="event_date" className="field" /></label>
        <label className="label">{t("enq.guests")}<input type="number" min={1} name="guest_count" inputMode="numeric" className="field" /></label>
      </div>
      {packages.length > 0 && (
        <label className="label">
          {t("profile.packages")}
          <select name="package" className="field" defaultValue="">
            <option value="">—</option>
            {packages.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
          </select>
        </label>
      )}
      <label className="label">{t("enq.budget")}<input type="number" min={0} step={100} name="budget" inputMode="numeric" className="field" /></label>
      <label className="label">{t("enq.message")}<textarea required name="message" rows={4} className="field" /></label>
      {state === "error" && <p className="text-sm text-rose" role="alert">{error}</p>}
      <button type="submit" disabled={state === "sending"} className="btn btn-primary">
        <Icon name="mail" size={18} /> {state === "sending" ? "…" : t("enq.send")}
      </button>
    </form>
  );
}
