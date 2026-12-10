"use client";
import { useState } from "react";
import { DemoNote, Panel } from "@/components/DashboardShell";
import { Icon } from "@/components/Icon";
import { useMyPackages } from "@/lib/demo-stores";
import { formatRM, unitLabel } from "@/lib/format";
import { uid } from "@/lib/store";
import type { Package } from "@/lib/types";

export default function PackagesPage() {
  const [packages, setPackages] = useMyPackages();
  const [editing, setEditing] = useState<Package | null>(null);

  function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const d = Object.fromEntries(new FormData(e.currentTarget)) as Record<string, string>;
    const pkg: Package = {
      id: editing?.id || uid(),
      vendor_id: editing?.vendor_id ?? "my",
      name: d.name,
      description: d.description,
      price: Number(d.price) || 0,
      unit: d.unit as Package["unit"],
      inclusions: d.inclusions.split("\n").map((s) => s.trim()).filter(Boolean),
    };
    setPackages((prev) => (prev.some((p) => p.id === pkg.id) ? prev.map((p) => (p.id === pkg.id ? pkg : p)) : [...prev, pkg]));
    setEditing(null);
  }

  const blank: Package = { id: "", vendor_id: "my", name: "", description: "", price: 0, unit: "package", inclusions: [] };

  return (
    <>
      <DemoNote>Demo mode: changes are saved in this browser only.</DemoNote>
      <Panel title="Packages & pricing" action={<button className="btn btn-primary btn-sm" onClick={() => setEditing(blank)}><Icon name="plus" size={16} /> Add package</button>}>
        {editing && (
          <form onSubmit={onSubmit} className="mb-6 grid gap-4 rounded-[18px] bg-ivory p-5" key={editing.id || "new"}>
            <div className="grid gap-4 sm:grid-cols-[minmax(0,2fr)_minmax(0,1fr)_minmax(0,1fr)]">
              <label className="label">Package name<input required name="name" defaultValue={editing.name} className="field" /></label>
              <label className="label">Price (RM)<input required type="number" min={0} name="price" defaultValue={editing.price || ""} className="field" /></label>
              <label className="label">Unit
                <select name="unit" defaultValue={editing.unit} className="field">
                  {["package", "per_pax", "per_hour", "per_day"].map((u) => <option key={u} value={u}>{unitLabel(u, "en")}</option>)}
                </select>
              </label>
            </div>
            <label className="label">Short description<input name="description" defaultValue={editing.description} className="field" /></label>
            <label className="label">What&apos;s included (one per line)<textarea rows={4} name="inclusions" defaultValue={editing.inclusions.join("\n")} className="field" /></label>
            <div className="flex gap-3">
              <button className="btn btn-primary">Save package</button>
              <button type="button" className="btn btn-outline" onClick={() => setEditing(null)}>Cancel</button>
            </div>
          </form>
        )}
        {packages.length ? (
          <ul className="grid gap-4 md:grid-cols-2">
            {packages.map((p) => (
              <li key={p.id} className="flex flex-col gap-2 rounded-[18px] border border-line p-5">
                <div className="flex items-start justify-between gap-3">
                  <h3 className="text-xl">{p.name}</h3>
                  <div className="flex gap-1">
                    <button aria-label={`Edit ${p.name}`} className="grid size-11 place-items-center rounded-full hover:bg-blush/60" onClick={() => setEditing(p)}><Icon name="edit" size={18} /></button>
                    <button aria-label={`Delete ${p.name}`} className="grid size-11 place-items-center rounded-full hover:bg-blush/60" onClick={() => setPackages((prev) => prev.filter((x) => x.id !== p.id))}><Icon name="trash" size={18} /></button>
                  </div>
                </div>
                <p className="font-serif text-2xl">{formatRM(p.price)} <span className="font-sans text-sm text-taupe">{unitLabel(p.unit, "en")}</span></p>
                <p className="text-sm text-taupe">{p.description}</p>
                <ul className="text-sm">{p.inclusions.map((i) => <li key={i}>· {i}</li>)}</ul>
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-taupe">No packages yet. Add your first so couples can compare prices.</p>
        )}
      </Panel>
    </>
  );
}
