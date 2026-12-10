"use client";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Suspense, useState } from "react";
import { DemoNote, Panel } from "@/components/DashboardShell";
import { useFeatured, useVendorStatuses } from "@/lib/demo-stores";
import { formatDate, formatRM } from "@/lib/format";
import { CATEGORIES, STATES, VENDORS } from "@/lib/sample-data";
import type { VendorStatus } from "@/lib/types";

const CHIP: Record<VendorStatus, string> = {
  approved: "bg-sage-soft text-sage-deep",
  pending: "bg-champagne-soft text-gold",
  rejected: "bg-blush text-ink",
  suspended: "bg-blush text-ink",
};

function VendorsAdmin() {
  const params = useSearchParams();
  const [statuses, setStatuses] = useVendorStatuses();
  const [featured, setFeatured] = useFeatured();
  const [filter, setFilter] = useState<"" | VendorStatus>((params.get("status") as VendorStatus) ?? "");
  const rows = VENDORS.map((v) => ({ ...v, status: statuses[v.id] ?? v.status, is_featured: featured[v.id] ?? v.is_featured }))
    .filter((v) => !filter || v.status === filter)
    .sort((a, b) => Number(b.status === "pending") - Number(a.status === "pending"));
  const set = (id: string, s: VendorStatus) => setStatuses({ ...statuses, [id]: s });

  return (
    <>
      <DemoNote>Demo mode: decisions are saved in this browser only and don&apos;t change the public directory.</DemoNote>
      <Panel
        title="Vendors"
        action={
          <select aria-label="Filter by status" value={filter} onChange={(e) => setFilter(e.target.value as VendorStatus | "")} className="field w-auto min-h-10 py-1">
            <option value="">All statuses</option>
            {(["pending", "approved", "rejected", "suspended"] as const).map((s) => <option key={s} value={s} className="capitalize">{s}</option>)}
          </select>
        }
      >
        <ul className="divide-y divide-line">
          {rows.map((v) => (
            <li key={v.id} className="flex flex-wrap items-center gap-4 py-4">
              <div className="min-w-0 flex-[1_1_260px]">
                <p className="font-medium">{v.business_name}</p>
                <p className="text-sm text-taupe">
                  {CATEGORIES.find((c) => c.slug === v.category_slug)?.name_en} · {STATES.find((s) => s.code === v.state_code)?.name} · from {formatRM(v.price_from)} · joined {formatDate(v.created_at)}
                </p>
              </div>
              <span className={`chip capitalize ${CHIP[v.status]}`}>{v.status}</span>
              <div className="flex flex-wrap gap-2">
                {v.status !== "approved" && <button className="btn btn-primary btn-sm" onClick={() => set(v.id, "approved")}>Approve</button>}
                {v.status === "pending" && <button className="btn btn-outline btn-sm" onClick={() => set(v.id, "rejected")}>Reject</button>}
                {v.status === "approved" && <button className="btn btn-outline btn-sm" onClick={() => set(v.id, "suspended")}>Suspend</button>}
                {v.status === "approved" && (
                  <button aria-pressed={v.is_featured} className={`btn btn-sm ${v.is_featured ? "bg-champagne-soft text-gold" : "btn-outline"}`} onClick={() => setFeatured({ ...featured, [v.id]: !v.is_featured })}>
                    {v.is_featured ? "Featured ✓" : "Feature"}
                  </button>
                )}
                {v.status === "approved" && <Link href={`/vendors/${v.slug}`} className="btn btn-sm hover:text-gold">View</Link>}
              </div>
            </li>
          ))}
          {rows.length === 0 && <li className="py-8 text-center text-taupe">No vendors with this status.</li>}
        </ul>
      </Panel>
    </>
  );
}

export default function AdminVendorsPage() {
  return (
    <Suspense>
      <VendorsAdmin />
    </Suspense>
  );
}
