"use client";
import Link from "next/link";
import { DemoNote, Panel, StatCard } from "@/components/DashboardShell";
import { useAdminCategories, useAdminReviews, useVendorStatuses } from "@/lib/demo-stores";
import { VENDORS } from "@/lib/sample-data";

export default function AdminOverview() {
  const [statuses] = useVendorStatuses();
  const [reviews] = useAdminReviews();
  const [categories] = useAdminCategories();
  const count = (s: string) => VENDORS.filter((v) => (statuses[v.id] ?? v.status) === s).length;
  const pendingReviews = reviews.filter((r) => r.status === "pending").length;
  return (
    <div className="flex flex-col gap-6">
      <DemoNote>Demo mode: moderation decisions are saved in this browser only.</DemoNote>
      <div className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
        <StatCard icon="shield" label="Vendors awaiting approval" value={String(count("pending"))} />
        <StatCard icon="check" label="Approved vendors" value={String(count("approved"))} />
        <StatCard icon="star" label="Reviews to moderate" value={String(pendingReviews)} />
        <StatCard icon="list" label="Active categories" value={String(categories.filter((c) => c.is_active).length)} />
      </div>
      <div className="grid gap-6 lg:grid-cols-2">
        <Panel title="Needs your attention">
          <ul className="flex flex-col gap-2">
            <li><Link className="flex min-h-11 items-center justify-between rounded-xl px-3 hover:bg-ivory" href="/admin/vendors?status=pending">Approve new vendors <span className="chip bg-champagne-soft text-gold">{count("pending")}</span></Link></li>
            <li><Link className="flex min-h-11 items-center justify-between rounded-xl px-3 hover:bg-ivory" href="/admin/reviews">Moderate reviews <span className="chip bg-champagne-soft text-gold">{pendingReviews}</span></Link></li>
          </ul>
        </Panel>
        <Panel title="Vendors by status">
          <ul className="flex flex-col gap-3">
            {(["approved", "pending", "rejected", "suspended"] as const).map((s) => (
              <li key={s} className="grid grid-cols-[100px_minmax(0,1fr)_32px] items-center gap-3 text-sm">
                <span className="capitalize">{s}</span>
                <span className="h-2 rounded-full bg-ivory"><span className="block h-2 rounded-full bg-champagne" style={{ width: `${(count(s) / VENDORS.length) * 100}%` }} /></span>
                <span className="text-right tabular-nums">{count(s)}</span>
              </li>
            ))}
          </ul>
        </Panel>
      </div>
    </div>
  );
}
