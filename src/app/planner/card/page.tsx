"use client";
import { useEffect, useMemo, useState } from "react";
import { DemoNote, Panel } from "@/components/DashboardShell";
import { Icon } from "@/components/Icon";
import { useI18n } from "@/components/LocaleProvider";
import { MonogramCanvas } from "@/components/MonogramCanvas";
import { CARD_DEFAULTS, CARD_FIELDS, CARD_THEMES, FIELD_LABELS, HEADING_FONTS, type CardField } from "@/lib/card-themes";
import { useDesigns, useWedding, type CardDesign, type MonogramDesign } from "@/lib/demo-stores";
import { cn, formatDate } from "@/lib/format";

const L = {
  en: { title: "Wedding card", sub: "Choose a theme, then change colours, fonts and every line of text. Print it or save as PDF.", themes: "Theme", custom: "Customise", primary: "Text colour", accent: "Accent colour", background: "Background", font: "Heading font", frame: "Frame", arch: "Arch", border: "Border", none: "None", mono: "Show our monogram", lang: "Card language", text: "Card text", reset: "Reset text to defaults", print: "Print / save as PDF", preview: "Preview", saved: "Changes save automatically." },
  ms: { title: "Kad jemputan", sub: "Pilih tema, kemudian ubah warna, fon dan setiap baris teks. Cetak atau simpan sebagai PDF.", themes: "Tema", custom: "Ubah suai", primary: "Warna teks", accent: "Warna aksen", background: "Latar", font: "Fon tajuk", frame: "Bingkai", arch: "Gerbang", border: "Bingkai garis", none: "Tiada", mono: "Tunjuk monogram kami", lang: "Bahasa kad", text: "Teks kad", reset: "Set semula teks", print: "Cetak / simpan PDF", preview: "Pratonton", saved: "Perubahan disimpan secara automatik." },
};

const BASE: Omit<CardDesign, "texts"> = { theme: "songket", lang: "ms", primary: CARD_THEMES[0].primary, accent: CARD_THEMES[0].accent, background: CARD_THEMES[0].background, headingFont: CARD_THEMES[0].headingFont, frame: CARD_THEMES[0].frame, showMonogram: true };

export default function CardPage() {
  const { locale } = useI18n();
  const t = L[locale];
  const [wedding] = useWedding();
  const [designs, setDesigns] = useDesigns();
  const saved = designs.card;
  const [draft, setDraft] = useState<CardDesign>({ ...BASE, lang: locale, texts: {}, ...saved } as CardDesign);
  const [loadedKey, setLoadedKey] = useState(JSON.stringify(saved));

  // When saved data arrives (or changes elsewhere), take it as the new draft.
  const savedKey = JSON.stringify(saved);
  if (savedKey !== loadedKey) {
    setLoadedKey(savedKey);
    setDraft({ ...BASE, lang: locale, texts: {}, ...saved } as CardDesign);
  }

  // Save after edits settle.
  useEffect(() => {
    if (JSON.stringify(draft) === JSON.stringify({ ...BASE, lang: locale, texts: {}, ...saved })) return;
    const id = setTimeout(() => {
      setLoadedKey(JSON.stringify(draft));
      setDesigns((d) => ({ ...d, card: draft }));
    }, 700);
    return () => clearTimeout(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [draft]);

  const mono = designs.monogram as Partial<MonogramDesign> & { bride?: string; groom?: string };
  const auto: Partial<Record<CardField, string>> = useMemo(
    () => ({
      groom: mono.groom || wedding.partnerOne,
      bride: mono.bride || wedding.partnerTwo,
      date: wedding.date ? formatDate(wedding.date, draft.lang, { weekday: "long", day: "numeric", month: "long", year: "numeric" }) : "",
    }),
    [mono.groom, mono.bride, wedding.partnerOne, wedding.partnerTwo, wedding.date, draft.lang],
  );
  const val = (k: CardField) => draft.texts[k] ?? auto[k] ?? CARD_DEFAULTS[draft.lang][k];
  const set = (patch: Partial<CardDesign>) => setDraft((d) => ({ ...d, ...patch }));
  const setText = (k: CardField, v: string) => setDraft((d) => ({ ...d, texts: { ...d.texts, [k]: v } }));
  const heading = HEADING_FONTS.find((f) => f.id === draft.headingFont)?.css ?? HEADING_FONTS[0].css;
  const groomFirst = (mono.order ?? "groom-first") === "groom-first";
  const [n1, n2] = groomFirst ? [val("groom"), val("bride")] : [val("bride"), val("groom")];

  return (
    <div className="flex flex-col gap-6">
      <DemoNote>Demo mode: your card is saved in this browser only.</DemoNote>
      <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_minmax(0,0.95fr)]">
        <div className="flex min-w-0 flex-col gap-6 print:hidden">
          <Panel title={t.title}>
            <p className="-mt-2 mb-4 text-sm text-taupe">{t.sub}</p>
            <h3 className="mb-2 font-sans text-sm font-semibold">{t.themes}</h3>
            <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3">
              {CARD_THEMES.map((th) => (
                <li key={th.id}>
                  <button
                    type="button"
                    aria-pressed={draft.theme === th.id}
                    onClick={() => set({ theme: th.id, primary: th.primary, accent: th.accent, background: th.background, headingFont: th.headingFont, frame: th.frame })}
                    className={cn("flex w-full items-center gap-3 rounded-[16px] border p-2 text-left text-sm", draft.theme === th.id ? "border-champagne bg-champagne-soft/60" : "border-line")}
                  >
                    <span className="grid h-12 w-9 shrink-0 place-items-center rounded-md border" style={{ background: th.background, borderColor: th.accent }}>
                      <span className="block h-1 w-4 rounded" style={{ background: th.primary }} />
                    </span>
                    {locale === "ms" ? th.ms : th.en}
                  </button>
                </li>
              ))}
            </ul>

            <h3 className="mb-2 mt-6 font-sans text-sm font-semibold">{t.custom}</h3>
            <div className="grid gap-4 sm:grid-cols-3">
              {(["primary", "accent", "background"] as const).map((k) => (
                <label key={k} className="label">
                  {t[k]}
                  <span className="flex items-center gap-2">
                    <input type="color" value={draft[k]} onChange={(e) => set({ [k]: e.target.value } as Partial<CardDesign>)} className="h-11 w-14 cursor-pointer rounded-lg border border-line bg-white p-1" />
                    <span className="text-xs uppercase text-taupe">{draft[k]}</span>
                  </span>
                </label>
              ))}
            </div>
            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              <label className="label">{t.font}
                <select value={draft.headingFont} onChange={(e) => set({ headingFont: e.target.value })} className="field">
                  {HEADING_FONTS.map((f) => <option key={f.id} value={f.id}>{f.label}</option>)}
                </select>
              </label>
              <label className="label">{t.frame}
                <select value={draft.frame} onChange={(e) => set({ frame: e.target.value as CardDesign["frame"] })} className="field">
                  <option value="arch">{t.arch}</option>
                  <option value="border">{t.border}</option>
                  <option value="none">{t.none}</option>
                </select>
              </label>
              <label className="label">{t.lang}
                <select value={draft.lang} onChange={(e) => set({ lang: e.target.value as "ms" | "en" })} className="field">
                  <option value="ms">Bahasa Melayu</option>
                  <option value="en">English</option>
                </select>
              </label>
              <label className="flex min-h-11 items-center gap-3 self-end text-sm">
                <input type="checkbox" checked={draft.showMonogram} onChange={() => set({ showMonogram: !draft.showMonogram })} className="size-5 accent-[#3F5137]" />
                {t.mono}
              </label>
            </div>
          </Panel>

          <Panel title={t.text} action={<button onClick={() => set({ texts: {} })} className="text-sm font-medium text-gold underline">{t.reset}</button>}>
            <div className="grid gap-4 sm:grid-cols-2">
              {CARD_FIELDS.map((k) => {
                const long = k === "invite" || k === "address" || k === "closing";
                return (
                  <label key={k} className={cn("label", long && "sm:col-span-2")}>
                    {FIELD_LABELS[locale][k]}
                    {long ? (
                      <textarea rows={2} value={val(k)} onChange={(e) => setText(k, e.target.value)} className="field" />
                    ) : (
                      <input value={val(k)} onChange={(e) => setText(k, e.target.value)} className="field" />
                    )}
                  </label>
                );
              })}
            </div>
            <p className="mt-4 text-xs text-taupe">{t.saved}</p>
          </Panel>
        </div>

        <div className="xl:sticky xl:top-24 xl:self-start">
          <div className="mb-3 flex items-center justify-between print:hidden">
            <h2 className="text-2xl">{t.preview}</h2>
            <button onClick={() => window.print()} className="btn btn-primary btn-sm"><Icon name="invitation" size={16} /> {t.print}</button>
          </div>
          <div id="print-card" className="mx-auto w-full max-w-[440px]">
            <article
              aria-label={t.preview}
              className="relative aspect-[5/7] w-full overflow-hidden rounded-[10px] shadow-[var(--shadow-lift)] print:rounded-none print:shadow-none"
              style={{ background: draft.background, color: draft.primary, containerType: "inline-size", printColorAdjust: "exact", WebkitPrintColorAdjust: "exact" }}
            >
              {draft.frame === "border" && (
                <>
                  <div className="absolute inset-[3.5cqw] border-[0.5cqw]" style={{ borderColor: draft.accent }} />
                  <div className="absolute inset-[5.2cqw] border-[0.2cqw]" style={{ borderColor: draft.accent }} />
                  {["left-[2.4cqw] top-[2.4cqw]", "right-[2.4cqw] top-[2.4cqw]", "left-[2.4cqw] bottom-[2.4cqw]", "right-[2.4cqw] bottom-[2.4cqw]"].map((p) => (
                    <span key={p} className={`absolute ${p} size-[5cqw] rotate-45 border-[0.4cqw]`} style={{ borderColor: draft.accent, background: draft.background }} />
                  ))}
                </>
              )}
              {draft.frame === "arch" && (
                <div className="absolute inset-x-[7cqw] bottom-[6cqw] top-[6cqw] rounded-b-[3cqw] rounded-t-full border-[0.4cqw]" style={{ borderColor: draft.accent }} />
              )}
              <div className={cn("relative flex h-full flex-col items-center justify-center gap-[2.2cqw] text-center", draft.frame === "arch" ? "px-[14cqw] pt-[16cqw] pb-[10cqw]" : "px-[12cqw] py-[11cqw]")}>
                {draft.showMonogram && (
                  <div className="w-[20cqw]">
                    <MonogramCanvas
                      input={{ first: n1 || "A", second: n2 || "B", style: mono.style ?? "classic", color: draft.primary }}
                      size={160}
                      label=""
                      className="!h-auto !w-full"
                    />
                  </div>
                )}
                <p className="text-[3.2cqw] uppercase tracking-[0.3em]" style={{ color: draft.primary, opacity: 0.85 }}>{val("opening")}</p>
                <p className="text-[3.1cqw] leading-relaxed">{val("invite")}</p>
                {val("hosts") && <p className="text-[3.2cqw] font-medium">{val("hosts")}</p>}
                <div className="my-[1.5cqw]" style={{ fontFamily: heading }}>
                  <p className={cn("leading-[1.05]", draft.headingFont === "script" ? "text-[10cqw]" : "text-[7.6cqw]", draft.headingFont === "garamond" && "italic")}>{n1 || "—"}</p>
                  <p className="my-[0.5cqw] text-[5cqw]" style={{ color: draft.accent }}>&amp;</p>
                  <p className={cn("leading-[1.05]", draft.headingFont === "script" ? "text-[10cqw]" : "text-[7.6cqw]", draft.headingFont === "garamond" && "italic")}>{n2 || "—"}</p>
                </div>
                <span className="block h-[0.3cqw] w-[16cqw]" style={{ background: draft.accent }} />
                {val("date") && <p className="text-[3.6cqw] font-medium">{val("date")}</p>}
                {val("time") && <p className="text-[3.1cqw]">{val("time")}</p>}
                {val("venue") && <p className="text-[3.6cqw] font-semibold">{val("venue")}</p>}
                {val("address") && <p className="text-[2.9cqw] leading-relaxed opacity-90">{val("address")}</p>}
                {val("closing") && <p className="mt-[1cqw] text-[2.9cqw] italic opacity-90">{val("closing")}</p>}
                {val("rsvp") && <p className="text-[2.7cqw] uppercase tracking-[0.15em] opacity-80">{val("rsvp")}</p>}
              </div>
            </article>
          </div>
        </div>
      </div>
    </div>
  );
}
