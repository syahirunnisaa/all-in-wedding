"use client";
import { useState } from "react";
import { DemoNote, Panel } from "@/components/DashboardShell";
import { useMyVendor } from "@/lib/demo-stores";
import { CATEGORIES, STATES } from "@/lib/sample-data";

export default function ListingPage() {
  const [vendor, setVendor] = useMyVendor();
  const [saved, setSaved] = useState(false);

  function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const d = Object.fromEntries(new FormData(e.currentTarget)) as Record<string, string>;
    setVendor({
      ...vendor,
      ...d,
      price_from: Number(d.price_from) || 0,
      price_to: Number(d.price_to) || 0,
      capacity_max: d.capacity_max ? Number(d.capacity_max) : undefined,
    });
    setSaved(true);
    setTimeout(() => setSaved(false), 2500);
  }

  return (
    <>
      <DemoNote>Demo mode: changes are saved in this browser only.</DemoNote>
      <Panel title="Business details">
        <form onSubmit={onSubmit} className="grid gap-4" key={vendor.id + vendor.business_name}>
          <label className="label">Business name<input required name="business_name" defaultValue={vendor.business_name} className="field" /></label>
          <div className="grid gap-4 sm:grid-cols-3">
            <label className="label">Category
              <select name="category_slug" defaultValue={vendor.category_slug} className="field">
                {CATEGORIES.map((c) => <option key={c.slug} value={c.slug}>{c.name_en}</option>)}
              </select>
            </label>
            <label className="label">State
              <select name="state_code" defaultValue={vendor.state_code} className="field">
                {STATES.map((s) => <option key={s.code} value={s.code}>{s.name}</option>)}
              </select>
            </label>
            <label className="label">City<input name="city" defaultValue={vendor.city} className="field" /></label>
          </div>
          <label className="label">Tagline<input maxLength={90} name="tagline" defaultValue={vendor.tagline} className="field" /></label>
          <label className="label">Description (English)<textarea rows={4} name="description_en" defaultValue={vendor.description_en} className="field" /></label>
          <label className="label">Penerangan (Bahasa Melayu)<textarea rows={4} name="description_ms" defaultValue={vendor.description_ms} className="field" /></label>
          <div className="grid gap-4 sm:grid-cols-3">
            <label className="label">Price from (RM)<input type="number" min={0} name="price_from" defaultValue={vendor.price_from} className="field" /></label>
            <label className="label">Price to (RM)<input type="number" min={0} name="price_to" defaultValue={vendor.price_to} className="field" /></label>
            <label className="label">Max guests<input type="number" min={0} name="capacity_max" defaultValue={vendor.capacity_max} className="field" /></label>
          </div>
          <div className="grid gap-4 sm:grid-cols-3">
            <label className="label">WhatsApp<input type="tel" name="whatsapp" defaultValue={vendor.whatsapp} className="field" /></label>
            <label className="label">Email<input type="email" name="email" defaultValue={vendor.email} className="field" /></label>
            <label className="label">Instagram<input name="instagram" defaultValue={vendor.instagram} className="field" /></label>
          </div>
          <div className="flex items-center gap-4">
            <button className="btn btn-primary">Save changes</button>
            {saved && <span role="status" className="text-sm text-sage-deep">Saved</span>}
          </div>
        </form>
      </Panel>
    </>
  );
}
