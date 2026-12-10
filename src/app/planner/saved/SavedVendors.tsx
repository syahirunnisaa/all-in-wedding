"use client";
import Link from "next/link";
import { DemoNote, Panel } from "@/components/DashboardShell";
import { Icon } from "@/components/Icon";
import { Photo } from "@/components/Photo";
import { SaveButton, useSavedVendors } from "@/components/SaveButton";
import { formatRM } from "@/lib/format";
import { CATEGORIES } from "@/lib/sample-data";
import type { Vendor } from "@/lib/types";

export function SavedVendors({ vendors, emptyCta }: { vendors: Vendor[]; emptyCta: string }) {
  const [saved] = useSavedVendors();
  const list = saved.map((s) => vendors.find((v) => v.slug === s)).filter(Boolean) as Vendor[];
  const byCat = CATEGORIES.map((c) => ({ c, items: list.filter((v) => v.category_slug === c.slug) })).filter((g) => g.items.length);

  return (
    <>
      <DemoNote>Demo mode: saved vendors are kept in this browser only.</DemoNote>
      <Panel title="Saved vendors">
        {list.length === 0 ? (
          <div className="flex flex-col items-center gap-3 py-10 text-center">
            <Icon name="heart" size={32} className="text-rose" />
            <p className="text-taupe">Tap the heart on any vendor to save them here.</p>
            <Link href="/vendors" className="btn btn-primary">{emptyCta}</Link>
          </div>
        ) : (
          <div className="flex flex-col gap-8">
            {byCat.map(({ c, items }) => (
              <section key={c.slug}>
                <h3 className="mb-3 font-sans text-sm font-semibold text-gold">{c.name_en}</h3>
                <ul className="grid gap-4 md:grid-cols-2">
                  {items.map((v) => (
                    <li key={v.id} className="flex items-center gap-4 rounded-[18px] border border-line p-3">
                      <Photo alt="" tone={v.tone} src={v.cover_url} className="size-20 shrink-0 rounded-2xl" />
                      <div className="min-w-0 flex-1">
                        <Link href={`/vendors/${v.slug}`} className="font-serif text-lg hover:text-gold">{v.business_name}</Link>
                        <p className="text-sm text-taupe">From {formatRM(v.price_from)} · {v.city}</p>
                      </div>
                      <SaveButton slug={v.slug} />
                    </li>
                  ))}
                </ul>
              </section>
            ))}
          </div>
        )}
      </Panel>
    </>
  );
}
