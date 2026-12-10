"use client";
import { useRef } from "react";
import type { Tone } from "@/lib/types";
import { Icon } from "./Icon";
import { Photo } from "./Photo";

/** Native scroll-snap gallery with Previous/Next buttons and arrow-key support. */
export function Gallery({ photos, name }: { photos: { caption: string; tone: Tone; url?: string }[]; name: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const go = (dir: 1 | -1) => {
    const el = ref.current;
    if (el) el.scrollBy({ left: dir * el.clientWidth * 0.8, behavior: "smooth" });
  };
  return (
    <div className="relative">
      <div
        ref={ref}
        tabIndex={0}
        role="region"
        aria-label={`${name} gallery`}
        onKeyDown={(e) => {
          if (e.key === "ArrowRight") go(1);
          if (e.key === "ArrowLeft") go(-1);
        }}
        className="flex snap-x snap-mandatory gap-4 overflow-x-auto pb-2 [scrollbar-width:thin]"
      >
        {photos.map((p, i) => (
          <figure key={i} className="w-[85%] min-w-0 shrink-0 snap-start sm:w-[48%] lg:w-[38%]">
            <Photo src={p.url} alt={`${name}: ${p.caption}`} tone={p.tone} label={p.url ? undefined : p.caption} className="aspect-[4/5] rounded-[22px]" />
          </figure>
        ))}
      </div>
      <div className="mt-3 flex justify-end gap-2">
        <button type="button" onClick={() => go(-1)} aria-label="Previous photos" className="grid size-11 place-items-center rounded-full border border-line bg-white hover:bg-blush/50">
          <Icon name="arrow" className="rotate-180" />
        </button>
        <button type="button" onClick={() => go(1)} aria-label="Next photos" className="grid size-11 place-items-center rounded-full border border-line bg-white hover:bg-blush/50">
          <Icon name="arrow" />
        </button>
      </div>
    </div>
  );
}
