"use client";
import { useState } from "react";
import { cn } from "@/lib/format";
import type { Availability } from "@/lib/types";
import { Icon } from "./Icon";
import { useI18n } from "./LocaleProvider";

const STYLE: Record<Availability["status"], string> = {
  available: "bg-sage-soft text-sage-deep",
  limited: "bg-champagne-soft text-gold",
  booked: "bg-blush text-taupe line-through",
};

export function AvailabilityCalendar({ months }: { months: { key: string; days: Availability[] }[] }) {
  const { t, locale } = useI18n();
  const [i, setI] = useState(0);
  const m = months[i];
  const [y, mo] = m.key.split("-").map(Number);
  const offset = (new Date(y, mo - 1, 1).getDay() + 6) % 7; // Monday first
  const title = new Date(y, mo - 1, 1).toLocaleDateString(locale === "ms" ? "ms-MY" : "en-MY", { month: "long", year: "numeric" });
  const week = locale === "ms" ? ["Isn", "Sel", "Rab", "Kha", "Jum", "Sab", "Ahd"] : ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

  return (
    <div className="card p-5">
      <div className="mb-4 flex items-center justify-between">
        <button type="button" className="grid size-11 place-items-center rounded-full hover:bg-blush/60 disabled:opacity-30" disabled={i === 0} onClick={() => setI(i - 1)} aria-label="Previous month">
          <Icon name="arrow" className="rotate-180" />
        </button>
        <p className="font-serif text-xl" aria-live="polite">{title}</p>
        <button type="button" className="grid size-11 place-items-center rounded-full hover:bg-blush/60 disabled:opacity-30" disabled={i === months.length - 1} onClick={() => setI(i + 1)} aria-label="Next month">
          <Icon name="arrow" />
        </button>
      </div>
      <div className="grid grid-cols-7 gap-1.5 text-center text-sm">
        {week.map((d) => (
          <span key={d} className="pb-1 text-xs text-taupe">{d}</span>
        ))}
        {Array.from({ length: offset }, (_, k) => <span key={`e${k}`} />)}
        {m.days.map((d) => (
          <span
            key={d.date}
            className={cn("grid aspect-square place-items-center rounded-xl text-[13px] font-medium", STYLE[d.status])}
            title={t(`profile.${d.status}`)}
          >
            <span aria-hidden>{Number(d.date.slice(8))}</span>
            <span className="sr-only">{d.date}: {t(`profile.${d.status}`)}</span>
          </span>
        ))}
      </div>
      <div className="mt-4 flex flex-wrap gap-4 text-xs text-taupe">
        {(["available", "limited", "booked"] as const).map((s) => (
          <span key={s} className="flex items-center gap-2">
            <span className={cn("size-3 rounded", STYLE[s])} /> {t(`profile.${s}`)}
          </span>
        ))}
      </div>
    </div>
  );
}
