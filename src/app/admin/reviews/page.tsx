"use client";
import { useState } from "react";
import { DemoNote, Panel } from "@/components/DashboardShell";
import { Stars } from "@/components/Stars";
import { useAdminReviews } from "@/lib/demo-stores";
import { formatDate } from "@/lib/format";
import { VENDORS } from "@/lib/sample-data";
import type { Review } from "@/lib/types";

export default function ReviewsAdmin() {
  const [reviews, setReviews] = useAdminReviews();
  const [filter, setFilter] = useState<Review["status"]>("pending");
  const set = (id: string, status: Review["status"]) => setReviews((p) => p.map((r) => (r.id === id ? { ...r, status } : r)));
  const list = reviews.filter((r) => r.status === filter);

  return (
    <>
      <DemoNote>Demo mode: decisions are saved in this browser only.</DemoNote>
      <Panel
        title="Review moderation"
        action={
          <div className="flex gap-1 rounded-full bg-ivory p-1 text-sm" role="group" aria-label="Filter">
            {(["pending", "published", "hidden"] as const).map((s) => (
              <button key={s} aria-pressed={filter === s} onClick={() => setFilter(s)} className={`min-h-9 rounded-full px-3 capitalize ${filter === s ? "bg-ink text-ivory" : "text-taupe"}`}>
                {s} ({reviews.filter((r) => r.status === s).length})
              </button>
            ))}
          </div>
        }
      >
        <ul className="flex flex-col gap-4">
          {list.map((r) => (
            <li key={r.id} className="rounded-[18px] border border-line p-5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="text-sm text-taupe">{VENDORS.find((v) => v.id === r.vendor_id)?.business_name} · {formatDate(r.created_at)}</p>
                <Stars value={r.rating} />
              </div>
              <p className="mt-2 font-semibold">{r.title}</p>
              <p className="mt-1 text-[15px]">{r.body}</p>
              <p className="mt-1 text-sm text-taupe">{r.author}</p>
              <div className="mt-4 flex flex-wrap gap-2">
                {r.status !== "published" && <button className="btn btn-primary btn-sm" onClick={() => set(r.id, "published")}>Publish</button>}
                {r.status !== "hidden" && <button className="btn btn-outline btn-sm" onClick={() => set(r.id, "hidden")}>Hide</button>}
              </div>
            </li>
          ))}
          {list.length === 0 && <li className="py-8 text-center text-taupe">Nothing here.</li>}
        </ul>
      </Panel>
    </>
  );
}
