"use client";
import { useState } from "react";
import { DemoNote, Panel } from "@/components/DashboardShell";
import { Icon } from "@/components/Icon";
import { Photo } from "@/components/Photo";
import { useMyPhotos } from "@/lib/demo-stores";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { uid } from "@/lib/store";

/** Downscale to keep demo storage small. With Supabase, upload the original to the vendor-photos bucket instead. */
async function toDataUrl(file: File, max = isSupabaseConfigured ? 1800 : 900): Promise<string> {
  const img = await createImageBitmap(file);
  const scale = Math.min(1, max / Math.max(img.width, img.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(img.width * scale);
  canvas.height = Math.round(img.height * scale);
  canvas.getContext("2d")!.drawImage(img, 0, 0, canvas.width, canvas.height);
  return canvas.toDataURL("image/jpeg", 0.8);
}

export default function PhotosPage() {
  const [photos, setPhotos] = useMyPhotos();
  const [error, setError] = useState("");

  async function onFiles(files: FileList | null) {
    if (!files) return;
    setError("");
    try {
      const added = await Promise.all(
        [...files].filter((f) => f.type.startsWith("image/")).slice(0, 10).map(async (f) => ({ id: uid(), url: await toDataUrl(f), caption: f.name.replace(/\.[^.]+$/, ""), tone: "ivory" as const })),
      );
      setPhotos((prev) => [...prev, ...added]);
    } catch {
      setError("That photo couldn't be read. Try a JPG or PNG.");
    }
  }

  const move = (i: number, d: -1 | 1) =>
    setPhotos((prev) => {
      const next = [...prev];
      const j = i + d;
      if (j < 0 || j >= next.length) return prev;
      [next[i], next[j]] = [next[j], next[i]];
      return next;
    });

  return (
    <>
      <DemoNote>Demo mode: photos are resized and kept in this browser only.</DemoNote>
      {isSupabaseConfigured && <p className="mb-4 text-sm text-taupe">Photos upload to your listing as soon as you add them.</p>}
      <Panel
        title="Gallery"
        action={
          <label className="btn btn-primary btn-sm cursor-pointer">
            <Icon name="plus" size={16} /> Upload photos
            <input type="file" accept="image/*" multiple className="sr-only" onChange={(e) => onFiles(e.target.files)} />
          </label>
        }
      >
        <p className="mb-4 text-sm text-taupe">The first photo is your cover. Use the arrows to reorder.</p>
        {error && <p role="alert" className="mb-4 text-sm text-rose">{error}</p>}
        <ul className="grid grid-cols-2 gap-4 md:grid-cols-3">
          {photos.map((p, i) => (
            <li key={p.id} className="flex flex-col gap-2">
              <div className="relative">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                {p.url ? <img src={p.url} alt={p.caption} className="aspect-[4/5] w-full rounded-[18px] object-cover" /> : <Photo alt={p.caption} tone={p.tone} label={p.caption} className="aspect-[4/5] rounded-[18px]" />}
                {i === 0 && <span className="chip absolute left-2 top-2 bg-white/90 text-xs">Cover</span>}
              </div>
              <div className="flex items-center justify-between gap-1">
                <input aria-label="Caption" value={p.caption} onChange={(e) => setPhotos((prev) => prev.map((x) => (x.id === p.id ? { ...x, caption: e.target.value } : x)))} className="field min-h-10 py-1 text-sm" />
                <button aria-label="Move earlier" onClick={() => move(i, -1)} className="grid size-10 shrink-0 place-items-center rounded-full hover:bg-blush/60"><Icon name="arrow" size={16} className="rotate-180" /></button>
                <button aria-label="Move later" onClick={() => move(i, 1)} className="grid size-10 shrink-0 place-items-center rounded-full hover:bg-blush/60"><Icon name="arrow" size={16} /></button>
                <button aria-label="Delete photo" onClick={() => setPhotos((prev) => prev.filter((x) => x.id !== p.id))} className="grid size-10 shrink-0 place-items-center rounded-full hover:bg-blush/60"><Icon name="trash" size={16} /></button>
              </div>
            </li>
          ))}
        </ul>
      </Panel>
    </>
  );
}
