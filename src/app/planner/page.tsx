"use client";
import Link from "next/link";
import { useState } from "react";
import { DemoNote, Panel, StatCard } from "@/components/DashboardShell";
import { Icon } from "@/components/Icon";
import { useSavedVendors } from "@/components/SaveButton";
import { useBudget, useChecklist, useGuests, useWedding } from "@/lib/demo-stores";
import { formatDate, formatRM, todayISO } from "@/lib/format";
import { STATES } from "@/lib/sample-data";

function daysUntil(iso: string) {
  const [y, m, d] = iso.split("-").map(Number);
  const [ty, tm, td] = todayISO().split("-").map(Number);
  return Math.round((Date.UTC(y, m - 1, d) - Date.UTC(ty, tm - 1, td)) / 86400000);
}

export default function PlannerOverview() {
  const [wedding, setWedding] = useWedding();
  const [checklist] = useChecklist();
  const [budget] = useBudget();
  const [guests] = useGuests();
  const [saved] = useSavedVendors();
  const [edit, setEdit] = useState(false);

  const done = checklist.filter((c) => c.done).length;
  const spent = budget.reduce((a, b) => a + b.actual, 0);
  const pax = guests.filter((g) => g.rsvp !== "declined").reduce((a, g) => a + g.pax, 0);
  const days = wedding.date ? daysUntil(wedding.date) : null;
  const next = checklist.filter((c) => !c.done).slice(0, 5);

  return (
    <div className="flex flex-col gap-6">
      <DemoNote>Demo mode: your planner is saved in this browser only.</DemoNote>
      <section className="relative overflow-hidden rounded-[26px] bg-blush/60 p-8">
        {edit ? (
          <form
            className="grid gap-4 sm:grid-cols-2"
            onSubmit={(e) => {
              e.preventDefault();
              const d = Object.fromEntries(new FormData(e.currentTarget)) as Record<string, string>;
              setWedding({ partnerOne: d.partnerOne, partnerTwo: d.partnerTwo, date: d.date, state: d.state, budget: Number(d.budget) || 0, guestTarget: Number(d.guestTarget) || 0 });
              setEdit(false);
            }}
          >
            <label className="label">Partner 1<input name="partnerOne" defaultValue={wedding.partnerOne} className="field" /></label>
            <label className="label">Partner 2<input name="partnerTwo" defaultValue={wedding.partnerTwo} className="field" /></label>
            <label className="label">Wedding date<input type="date" name="date" defaultValue={wedding.date} className="field" /></label>
            <label className="label">State
              <select name="state" defaultValue={wedding.state} className="field">{STATES.map((s) => <option key={s.code} value={s.code}>{s.name}</option>)}</select>
            </label>
            <label className="label">Total budget (RM)<input type="number" min={0} name="budget" defaultValue={wedding.budget} className="field" /></label>
            <label className="label">Guest target<input type="number" min={0} name="guestTarget" defaultValue={wedding.guestTarget} className="field" /></label>
            <div className="flex gap-3 sm:col-span-2">
              <button className="btn btn-primary">Save</button>
              <button type="button" className="btn btn-outline" onClick={() => setEdit(false)}>Cancel</button>
            </div>
          </form>
        ) : (
          <div className="flex flex-wrap items-end justify-between gap-6">
            <div>
              <p className="font-serif text-[clamp(30px,4vw,44px)] italic leading-tight">{wedding.partnerOne} &amp; {wedding.partnerTwo}</p>
              <p className="mt-2 text-taupe">
                {wedding.date ? formatDate(wedding.date, "en", { weekday: "long", day: "numeric", month: "long", year: "numeric" }) : "Date not set"} · {STATES.find((s) => s.code === wedding.state)?.name}
              </p>
              <button className="mt-3 text-sm font-medium text-gold underline" onClick={() => setEdit(true)}>Edit wedding details</button>
            </div>
            {days !== null && (
              <div className="text-right">
                <p className="font-serif text-6xl leading-none">{days > 0 ? days : 0}</p>
                <p className="text-sm text-taupe">{days > 0 ? "days to go" : days === 0 ? "It's today!" : "days since"}</p>
              </div>
            )}
          </div>
        )}
      </section>
      <div className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
        <StatCard icon="planner" label="Checklist" value={`${done} / ${checklist.length}`} hint={`${Math.round((done / Math.max(1, checklist.length)) * 100)}% done`} />
        <StatCard icon="wallet" label="Spent" value={formatRM(spent)} hint={`of ${formatRM(wedding.budget)} budget`} />
        <StatCard icon="users" label="Guests expected" value={String(pax)} hint={`Target ${wedding.guestTarget}`} />
        <StatCard icon="heart" label="Saved vendors" value={String(saved.length)} />
      </div>
      <ul className="grid gap-4 md:grid-cols-3">
        {[
          { href: "/planner/playlist", icon: "music", title: "Song playlist", body: "Suggestions for every moment, from kompang to send-off." },
          { href: "/planner/monogram", icon: "edit", title: "Initials & monogram", body: "Seven styles for your initials, ready to download." },
          { href: "/planner/card", icon: "invitation", title: "Wedding card", body: "Pick a theme, customise it and print or save as PDF." },
        ].map((x) => (
          <li key={x.href}>
            <Link href={x.href} className="card flex h-full flex-col gap-2 p-5 transition hover:-translate-y-1">
              <Icon name={x.icon as "music"} size={22} className="text-gold" />
              <span className="font-serif text-xl">{x.title}</span>
              <span className="text-sm text-taupe">{x.body}</span>
            </Link>
          </li>
        ))}
      </ul>
      <Panel title="Up next" action={<Link href="/planner/checklist" className="text-sm font-medium text-gold">Full checklist</Link>}>
        {next.length ? (
          <ul className="divide-y divide-line">
            {next.map((c) => (
              <li key={c.id} className="flex flex-wrap items-center justify-between gap-2 py-3">
                <span>{c.title}</span>
                <span className="chip bg-ivory text-xs text-taupe">{c.phase}</span>
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-sage-deep">Everything is done. Enjoy your day!</p>
        )}
      </Panel>
    </div>
  );
}
