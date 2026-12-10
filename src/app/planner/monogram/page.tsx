"use client";
import { useEffect, useRef, useState } from "react";
import { DemoNote, Panel } from "@/components/DashboardShell";
import { Icon } from "@/components/Icon";
import { useI18n } from "@/components/LocaleProvider";
import { MonogramCanvas } from "@/components/MonogramCanvas";
import { useDesigns, useWedding, type MonogramDesign } from "@/lib/demo-stores";
import { cn } from "@/lib/format";
import { MONOGRAM_COLORS, MONOGRAM_STYLES, monogramPng, resolveFonts, loadFonts } from "@/lib/monogram";

const L = {
  en: { title: "Initials & monogram", sub: "Type your names and pick a style. Use it on your wedding card, door gifts, cake topper or social posts.", bride: "Bride's name", groom: "Groom's name", order: "Order", bf: "Bride first", gf: "Groom first", date: "Show wedding date", color: "Colour", styles: "Styles", chosen: "Your monogram", png: "Download PNG", pngBg: "Download PNG (ivory background)", saved: "Saved to your planner", use: "This style is used on your wedding card." },
  ms: { title: "Inisial & monogram", sub: "Taip nama anda dan pilih gaya. Gunakan pada kad jemputan, cenderahati, hiasan kek atau media sosial.", bride: "Nama pengantin perempuan", groom: "Nama pengantin lelaki", order: "Susunan", bf: "Perempuan dahulu", gf: "Lelaki dahulu", date: "Tunjuk tarikh majlis", color: "Warna", styles: "Gaya", chosen: "Monogram anda", png: "Muat turun PNG", pngBg: "Muat turun PNG (latar gading)", saved: "Disimpan dalam perancang", use: "Gaya ini digunakan pada kad jemputan anda." },
};

export default function MonogramPage() {
  const { locale } = useI18n();
  const t = L[locale];
  const [wedding] = useWedding();
  const [designs, setDesigns] = useDesigns();
  const m = designs.monogram as Partial<MonogramDesign> & { bride?: string; groom?: string };
  const [bride, setBride] = useState(m.bride ?? "");
  const [groom, setGroom] = useState(m.groom ?? "");
  const holder = useRef<HTMLDivElement>(null);

  // Fill names once data has loaded (saved names first, then the planner's partner names).
  useEffect(() => {
    /* eslint-disable react-hooks/set-state-in-effect */
    if (!bride) setBride(m.bride || wedding.partnerTwo || "");
    if (!groom) setGroom(m.groom || wedding.partnerOne || "");
    /* eslint-enable react-hooks/set-state-in-effect */
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [m.bride, m.groom, wedding.partnerOne, wedding.partnerTwo]);

  const style = m.style ?? "classic";
  const color = m.color ?? MONOGRAM_COLORS[0].id;
  const order = m.order ?? "groom-first";
  const showDate = m.showDate ?? true;
  const [first, second] = order === "bride-first" ? [bride || "A", groom || "B"] : [groom || "A", bride || "B"];
  const input = (s: string) => ({ first, second, date: showDate ? wedding.date : undefined, style: s, color });

  const update = (patch: Record<string, unknown>) => setDesigns((d) => ({ ...d, monogram: { ...d.monogram, ...patch } }));

  // Save names after typing stops.
  useEffect(() => {
    if (bride === (m.bride ?? "") && groom === (m.groom ?? "")) return;
    const id = setTimeout(() => update({ bride, groom }), 700);
    return () => clearTimeout(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [bride, groom]);

  async function download(bg?: string) {
    const fonts = resolveFonts(holder.current ?? document.body);
    await loadFonts(fonts);
    const a = document.createElement("a");
    a.href = monogramPng(input(style), fonts, 1200, bg);
    a.download = `monogram-${style}.png`;
    a.click();
  }

  const styleName = (id: string) => {
    const s = MONOGRAM_STYLES.find((x) => x.id === id)!;
    return locale === "ms" ? s.ms : s.en;
  };

  return (
    <div ref={holder} className="flex flex-col gap-6">
      <DemoNote>Demo mode: your choices are saved in this browser only.</DemoNote>
      <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)]">
        <Panel title={t.title}>
          <p className="-mt-2 mb-5 text-sm text-taupe">{t.sub}</p>
          <div className="grid gap-4 sm:grid-cols-2">
            <label className="label">{t.bride}<input value={bride} onChange={(e) => setBride(e.target.value)} className="field" maxLength={40} /></label>
            <label className="label">{t.groom}<input value={groom} onChange={(e) => setGroom(e.target.value)} className="field" maxLength={40} /></label>
          </div>
          <fieldset className="mt-5">
            <legend className="mb-2 text-sm font-medium">{t.order}</legend>
            <div className="flex gap-1 rounded-full bg-ivory p-1 text-sm">
              {(["groom-first", "bride-first"] as const).map((o) => (
                <button key={o} type="button" aria-pressed={order === o} onClick={() => update({ order: o })} className={cn("min-h-9 flex-1 rounded-full px-3", order === o ? "bg-ink text-ivory" : "text-taupe")}>
                  {o === "groom-first" ? t.gf : t.bf}
                </button>
              ))}
            </div>
          </fieldset>
          <fieldset className="mt-5">
            <legend className="mb-2 text-sm font-medium">{t.color}</legend>
            <div className="flex flex-wrap gap-2">
              {MONOGRAM_COLORS.map((c) => (
                <button
                  key={c.id}
                  type="button"
                  aria-pressed={color === c.id}
                  aria-label={locale === "ms" ? c.ms : c.en}
                  title={locale === "ms" ? c.ms : c.en}
                  onClick={() => update({ color: c.id })}
                  className={cn("size-11 rounded-full border-4 border-white shadow-sm", color === c.id && "ring-2 ring-champagne")}
                  style={{ background: c.id }}
                />
              ))}
            </div>
          </fieldset>
          <label className="mt-5 flex min-h-11 items-center gap-3 text-sm">
            <input type="checkbox" checked={showDate} onChange={() => update({ showDate: !showDate })} className="size-5 accent-[#3F5137]" />
            {t.date}
          </label>
        </Panel>

        <Panel title={t.chosen}>
          <div className="flex flex-col items-center gap-4">
            <div className="w-full max-w-[360px] rounded-[22px] bg-ivory p-4">
              <MonogramCanvas input={input(style)} size={320} label={`${styleName(style)}: ${first} & ${second}`} className="mx-auto" />
            </div>
            <p className="text-sm text-taupe">{styleName(style)} · {t.use}</p>
            <div className="flex flex-wrap justify-center gap-2">
              <button onClick={() => download()} className="btn btn-primary btn-sm"><Icon name="image" size={16} /> {t.png}</button>
              <button onClick={() => download("#FBF8F3")} className="btn btn-outline btn-sm">{t.pngBg}</button>
            </div>
          </div>
        </Panel>
      </div>

      <Panel title={t.styles}>
        <ul className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
          {MONOGRAM_STYLES.map((s) => (
            <li key={s.id}>
              <button
                type="button"
                aria-pressed={style === s.id}
                onClick={() => update({ style: s.id })}
                className={cn("flex w-full flex-col items-center gap-2 rounded-[18px] border p-3 transition hover:-translate-y-0.5", style === s.id ? "border-champagne bg-champagne-soft/60" : "border-line bg-white")}
              >
                <MonogramCanvas input={input(s.id)} size={150} label="" />
                <span className="text-sm font-medium">{locale === "ms" ? s.ms : s.en}</span>
              </button>
            </li>
          ))}
        </ul>
      </Panel>
    </div>
  );
}
