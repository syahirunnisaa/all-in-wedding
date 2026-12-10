"use client";
import { useMemo, useState } from "react";
import { DemoNote, Panel } from "@/components/DashboardShell";
import { Icon } from "@/components/Icon";
import { useI18n } from "@/components/LocaleProvider";
import { usePlaylist, type PlaylistItem } from "@/lib/demo-stores";
import { cn } from "@/lib/format";
import { MOMENTS, SONGS, searchLinks } from "@/lib/songs";
import { uid } from "@/lib/store";

const L = {
  en: { title: "Song suggestions", sub: "Pick songs for each moment of your day. Tap Add to put them on your playlist.", all: "All moments", lang: "Language", any: "Any", add: "Add", added: "Added", yours: "Your playlist", empty: "Your playlist is empty. Add songs from the suggestions, or your own below.", custom: "Add your own song", song: "Song title", artist: "Artist", moment: "Moment", note: "Note (e.g. play from chorus)", copy: "Copy playlist", copied: "Copied", listen: "Listen", songs: "songs" },
  ms: { title: "Cadangan lagu", sub: "Pilih lagu untuk setiap momen majlis anda. Tekan Tambah untuk masukkan ke senarai main.", all: "Semua momen", lang: "Bahasa", any: "Semua", add: "Tambah", added: "Ditambah", yours: "Senarai main anda", empty: "Senarai main anda masih kosong. Tambah daripada cadangan atau lagu anda sendiri di bawah.", custom: "Tambah lagu sendiri", song: "Tajuk lagu", artist: "Penyanyi", moment: "Momen", note: "Nota (cth. mula dari korus)", copy: "Salin senarai", copied: "Disalin", listen: "Dengar", songs: "lagu" },
};

export default function PlaylistPage() {
  const { locale } = useI18n();
  const t = L[locale];
  const [items, setItems] = usePlaylist();
  const [moment, setMoment] = useState("");
  const [lang, setLang] = useState("");
  const [copied, setCopied] = useState(false);
  const mName = (id: string) => {
    const m = MOMENTS.find((x) => x.id === id);
    return m ? (locale === "ms" ? m.ms : m.en) : id;
  };

  const suggestions = useMemo(
    () => SONGS.filter((s) => (!moment || s.moments.includes(moment)) && (!lang || s.lang === lang)),
    [moment, lang],
  );
  const has = (title: string, artist: string) => items.some((i) => i.title === title && i.artist === artist);
  const add = (p: Omit<PlaylistItem, "id">) => setItems((prev) => [...prev, { id: uid(), ...p }]);
  const move = (id: string, d: -1 | 1) =>
    setItems((prev) => {
      const i = prev.findIndex((x) => x.id === id);
      const same = prev.map((x, k) => ({ x, k })).filter(({ x }) => x.moment === prev[i].moment).map(({ k }) => k);
      const pos = same.indexOf(i);
      const j = same[pos + d];
      if (j === undefined) return prev;
      const next = [...prev];
      [next[i], next[j]] = [next[j], next[i]];
      return next;
    });

  async function copy() {
    const text = MOMENTS.map((m) => {
      const list = items.filter((i) => i.moment === m.id);
      if (!list.length) return "";
      return `${locale === "ms" ? m.ms : m.en}\n${list.map((i, n) => `${n + 1}. ${i.title}${i.artist ? ` – ${i.artist}` : ""}${i.note ? ` (${i.note})` : ""}`).join("\n")}`;
    }).filter(Boolean).join("\n\n");
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      /* clipboard blocked */
    }
  }

  return (
    <>
      <DemoNote>Demo mode: your playlist is saved in this browser only.</DemoNote>
      <div className="grid gap-6 xl:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)]">
        <Panel title={t.title}>
          <p className="-mt-2 mb-4 text-sm text-taupe">{t.sub}</p>
          <div className="mb-3 flex flex-wrap gap-2" role="group" aria-label={t.moment}>
            <button aria-pressed={!moment} onClick={() => setMoment("")} className={cn("chip min-h-9", !moment ? "bg-ink text-ivory" : "bg-blush/60")}>{t.all}</button>
            {MOMENTS.map((m) => (
              <button key={m.id} aria-pressed={moment === m.id} onClick={() => setMoment(m.id)} className={cn("chip min-h-9", moment === m.id ? "bg-ink text-ivory" : "bg-blush/60")}>
                {locale === "ms" ? m.ms : m.en}
              </button>
            ))}
          </div>
          {moment && <p className="mb-3 text-sm text-gold">{(() => { const m = MOMENTS.find((x) => x.id === moment)!; return locale === "ms" ? m.hint_ms : m.hint_en; })()}</p>}
          <label className="mb-4 flex items-center gap-3 text-sm">
            {t.lang}
            <select value={lang} onChange={(e) => setLang(e.target.value)} className="field min-h-10 w-auto py-1">
              <option value="">{t.any}</option>
              {["Malay", "Indonesian", "English", "Arabic", "Instrumental"].map((l) => <option key={l}>{l}</option>)}
            </select>
          </label>
          <ul className="divide-y divide-line">
            {suggestions.map((s) => {
              const added = has(s.title, s.artist);
              const links = searchLinks(s);
              return (
                <li key={s.title + s.artist} className="flex flex-wrap items-center gap-3 py-3">
                  <span className="hidden size-10 shrink-0 place-items-center rounded-full bg-champagne-soft text-gold sm:grid"><Icon name="music" size={18} /></span>
                  <div className="min-w-0 flex-1">
                    <p className="font-medium">{s.title}</p>
                    <p className="text-sm text-taupe">{s.artist} · {s.lang}</p>
                  </div>
                  <a href={links.youtube} target="_blank" rel="noopener noreferrer" className="text-sm text-gold underline-offset-4 hover:underline" aria-label={`${t.listen}: ${s.title}`}>{t.listen}</a>
                  <button
                    disabled={added}
                    onClick={() => add({ title: s.title, artist: s.artist, moment: moment || s.moments[0], note: "" })}
                    className={cn("btn btn-sm", added ? "bg-sage-soft text-sage-deep" : "btn-outline")}
                  >
                    {added ? <><Icon name="check" size={16} /> {t.added}</> : <><Icon name="plus" size={16} /> {t.add}</>}
                  </button>
                </li>
              );
            })}
          </ul>
        </Panel>

        <Panel title={t.yours} action={items.length > 0 && <button onClick={copy} className="btn btn-outline btn-sm">{copied ? t.copied : t.copy}</button>}>
          {items.length === 0 ? (
            <p className="text-taupe">{t.empty}</p>
          ) : (
            <div className="flex flex-col gap-6">
              {MOMENTS.filter((m) => items.some((i) => i.moment === m.id)).map((m) => (
                <section key={m.id}>
                  <h3 className="mb-2 font-sans text-sm font-semibold text-gold">{mName(m.id)} · {items.filter((i) => i.moment === m.id).length} {t.songs}</h3>
                  <ol className="flex flex-col gap-2">
                    {items.filter((i) => i.moment === m.id).map((i, n) => (
                      <li key={i.id} className="rounded-[16px] border border-line p-3">
                        <div className="flex items-center gap-2">
                          <span className="w-5 text-sm tabular-nums text-taupe">{n + 1}</span>
                          <div className="min-w-0 flex-1">
                            <p className="truncate font-medium">{i.title}</p>
                            {i.artist && <p className="truncate text-sm text-taupe">{i.artist}</p>}
                          </div>
                          <select aria-label={t.moment} value={i.moment} onChange={(e) => setItems((p) => p.map((x) => (x.id === i.id ? { ...x, moment: e.target.value } : x)))} className="field min-h-9 w-auto max-w-36 py-0 text-sm">
                            {MOMENTS.map((mm) => <option key={mm.id} value={mm.id}>{locale === "ms" ? mm.ms : mm.en}</option>)}
                          </select>
                          <button aria-label="Move up" onClick={() => move(i.id, -1)} className="grid size-9 place-items-center rounded-full hover:bg-blush/60"><Icon name="arrow" size={15} className="-rotate-90" /></button>
                          <button aria-label="Move down" onClick={() => move(i.id, 1)} className="grid size-9 place-items-center rounded-full hover:bg-blush/60"><Icon name="arrow" size={15} className="rotate-90" /></button>
                          <button aria-label={`Remove ${i.title}`} onClick={() => setItems((p) => p.filter((x) => x.id !== i.id))} className="grid size-9 place-items-center rounded-full hover:bg-blush/60"><Icon name="trash" size={15} /></button>
                        </div>
                        <input
                          aria-label={t.note}
                          placeholder={t.note}
                          defaultValue={i.note}
                          onBlur={(e) => e.target.value !== i.note && setItems((p) => p.map((x) => (x.id === i.id ? { ...x, note: e.target.value } : x)))}
                          className="field mt-2 min-h-9 py-1 text-sm"
                        />
                      </li>
                    ))}
                  </ol>
                </section>
              ))}
            </div>
          )}
          <form
            className="mt-6 grid gap-3 rounded-[18px] bg-ivory p-4"
            onSubmit={(e) => {
              e.preventDefault();
              const f = e.currentTarget;
              const d = Object.fromEntries(new FormData(f)) as Record<string, string>;
              if (!d.title.trim()) return;
              add({ title: d.title.trim(), artist: d.artist.trim(), moment: d.moment, note: "" });
              f.reset();
            }}
          >
            <p className="text-sm font-semibold">{t.custom}</p>
            <div className="grid gap-3 sm:grid-cols-2">
              <label className="label">{t.song}<input required name="title" className="field" /></label>
              <label className="label">{t.artist}<input name="artist" className="field" /></label>
            </div>
            <div className="flex flex-wrap items-end gap-3">
              <label className="label flex-1">{t.moment}
                <select name="moment" defaultValue={moment || "first-dance"} className="field">
                  {MOMENTS.map((m) => <option key={m.id} value={m.id}>{locale === "ms" ? m.ms : m.en}</option>)}
                </select>
              </label>
              <button className="btn btn-primary"><Icon name="plus" size={16} /> {t.add}</button>
            </div>
          </form>
        </Panel>
      </div>
    </>
  );
}
