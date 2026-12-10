"use client";
import { DemoNote, Panel } from "@/components/DashboardShell";
import { Icon } from "@/components/Icon";
import { useAdminCategories } from "@/lib/demo-stores";
import { uid } from "@/lib/store";
import type { Category } from "@/lib/types";

export default function CategoriesAdmin() {
  const [cats, setCats] = useAdminCategories();
  const update = (id: string, patch: Partial<Category>) => setCats((p) => p.map((c) => (c.id === id ? { ...c, ...patch } : c)));
  const move = (i: number, d: -1 | 1) =>
    setCats((p) => {
      const n = [...p];
      const j = i + d;
      if (j < 0 || j >= n.length) return p;
      [n[i], n[j]] = [n[j], n[i]];
      return n;
    });

  return (
    <>
      <DemoNote>Demo mode: changes are saved in this browser only.</DemoNote>
      <Panel title="Categories">
        <form
          className="mb-6 grid gap-3 rounded-[18px] bg-ivory p-4 sm:grid-cols-[minmax(0,1fr)_minmax(0,1fr)_auto]"
          onSubmit={(e) => {
            e.preventDefault();
            const f = e.currentTarget;
            const d = Object.fromEntries(new FormData(f)) as Record<string, string>;
            const slug = d.name_en.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
            if (!slug || cats.some((c) => c.slug === slug)) return;
            setCats((p) => [...p, { id: uid(), slug, name_en: d.name_en, name_ms: d.name_ms || d.name_en, icon: "decor", is_active: true }]);
            f.reset();
          }}
        >
          <label className="label">Name (English)<input required name="name_en" className="field" /></label>
          <label className="label">Nama (BM)<input name="name_ms" className="field" /></label>
          <button className="btn btn-primary self-end"><Icon name="plus" size={16} /> Add category</button>
        </form>
        <ul className="divide-y divide-line">
          {cats.map((c, i) => (
            <li key={c.id} className="grid items-center gap-3 py-3 sm:grid-cols-[minmax(0,1fr)_minmax(0,1fr)_auto]">
              <input aria-label="English name" value={c.name_en} onChange={(e) => update(c.id, { name_en: e.target.value })} className="field min-h-10 py-1" />
              <input aria-label="Malay name" value={c.name_ms} onChange={(e) => update(c.id, { name_ms: e.target.value })} className="field min-h-10 py-1" />
              <div className="flex items-center gap-1">
                <label className="flex min-h-10 items-center gap-2 px-2 text-sm">
                  <input type="checkbox" checked={c.is_active} onChange={() => update(c.id, { is_active: !c.is_active })} className="size-4 accent-[#3F5137]" /> Active
                </label>
                <button aria-label={`Move ${c.name_en} up`} onClick={() => move(i, -1)} className="grid size-10 place-items-center rounded-full hover:bg-blush/60"><Icon name="arrow" size={16} className="-rotate-90" /></button>
                <button aria-label={`Move ${c.name_en} down`} onClick={() => move(i, 1)} className="grid size-10 place-items-center rounded-full hover:bg-blush/60"><Icon name="arrow" size={16} className="rotate-90" /></button>
              </div>
            </li>
          ))}
        </ul>
      </Panel>
    </>
  );
}
