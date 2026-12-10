"use client";
import { useState } from "react";
import { DemoNote, Panel } from "@/components/DashboardShell";
import { Icon } from "@/components/Icon";
import { useMyAvailability } from "@/lib/demo-stores";
import { cn } from "@/lib/format";
import type { Availability } from "@/lib/types";

const NEXT: Record<Availability["status"], Availability["status"]> = { available: "limited", limited: "booked", booked: "available" };
const STYLE: Record<Availability["status"], string> = {
  available: "bg-sage-soft text-sage-deep",
  limited: "bg-champagne-soft text-gold",
  booked: "bg-blush text-taupe line-through",
};

export default function AvailabilityPage() {
  const [map, setMap] = useMyAvailability();
  const [offset, setOffset] = useState(0);
  const now = new Date();
  const first = new Date(now.getFullYear(), now.getMonth() + offset, 1);
  const y = first.getFullYear();
  const m = first.getMonth();
  const days = new Date(y, m + 1, 0).getDate();
  const lead = (first.getDay() + 6) % 7;
  const key = (d: number) => `${y}-${String(m + 1).padStart(2, "0")}-${String(d).padStart(2, "0")}`;

  return (
    <>
      <DemoNote>Demo mode: changes are saved in this browser only.</DemoNote>
      <Panel title="Availability">
        <p className="mb-4 text-sm text-taupe">Tap a date to cycle Available → Limited → Booked. Couples see this on your profile.</p>
        <div className="mx-auto max-w-lg">
          <div className="mb-3 flex items-center justify-between">
            <button className="grid size-11 place-items-center rounded-full hover:bg-blush/60 disabled:opacity-30" disabled={offset === 0} onClick={() => setOffset(offset - 1)} aria-label="Previous month"><Icon name="arrow" className="rotate-180" /></button>
            <p className="font-serif text-xl" aria-live="polite">{first.toLocaleDateString("en-MY", { month: "long", year: "numeric" })}</p>
            <button className="grid size-11 place-items-center rounded-full hover:bg-blush/60" onClick={() => setOffset(offset + 1)} aria-label="Next month"><Icon name="arrow" /></button>
          </div>
          <div className="grid grid-cols-7 gap-1.5 text-center">
            {["M", "T", "W", "T", "F", "S", "S"].map((d, i) => <span key={i} className="text-xs text-taupe">{d}</span>)}
            {Array.from({ length: lead }, (_, i) => <span key={`l${i}`} />)}
            {Array.from({ length: days }, (_, i) => {
              const k = key(i + 1);
              const s = map[k] ?? "available";
              return (
                <button
                  key={k}
                  onClick={() => setMap({ ...map, [k]: NEXT[s] })}
                  aria-label={`${k}: ${s}`}
                  className={cn("aspect-square rounded-xl text-sm font-medium transition hover:ring-2 hover:ring-champagne", STYLE[s])}
                >
                  {i + 1}
                </button>
              );
            })}
          </div>
        </div>
      </Panel>
    </>
  );
}
