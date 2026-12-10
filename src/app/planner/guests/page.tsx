"use client";
import { useMemo, useState } from "react";
import { DemoNote, Panel, StatCard } from "@/components/DashboardShell";
import { Icon } from "@/components/Icon";
import { useGuests, type Guest } from "@/lib/demo-stores";
import { uid } from "@/lib/store";

export default function GuestsPage() {
  const [guests, setGuests] = useGuests();
  const [q, setQ] = useState("");
  const [side, setSide] = useState<"" | Guest["side"]>("");
  const shown = useMemo(
    () => guests.filter((g) => (!side || g.side === side) && (!q || `${g.name} ${g.group}`.toLowerCase().includes(q.toLowerCase()))),
    [guests, q, side],
  );
  const sum = (f: (g: Guest) => boolean) => guests.filter(f).reduce((a, g) => a + g.pax, 0);
  const update = (id: string, patch: Partial<Guest>) => setGuests((p) => p.map((x) => (x.id === id ? { ...x, ...patch } : x)));

  function exportCsv() {
    const rows = [["Name", "Phone", "Side", "Group", "Pax", "RSVP"], ...guests.map((g) => [g.name, g.phone, g.side, g.group, String(g.pax), g.rsvp])];
    const csv = rows.map((r) => r.map((c) => `"${c.replace(/"/g, '""')}"`).join(",")).join("\n");
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([csv], { type: "text/csv" }));
    a.download = "guest-list.csv";
    a.click();
    URL.revokeObjectURL(a.href);
  }

  return (
    <div className="flex flex-col gap-6">
      <DemoNote>Demo mode: your guest list is saved in this browser only.</DemoNote>
      <div className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
        <StatCard icon="users" label="Invited (pax)" value={String(sum(() => true))} hint={`${guests.length} entries`} />
        <StatCard icon="check" label="Attending" value={String(sum((g) => g.rsvp === "attending"))} />
        <StatCard icon="mail" label="Awaiting reply" value={String(sum((g) => g.rsvp === "pending"))} />
        <StatCard icon="close" label="Declined" value={String(sum((g) => g.rsvp === "declined"))} />
      </div>
      <Panel
        title="Guest list"
        action={
          <div className="flex flex-wrap gap-2">
            <button className="btn btn-outline btn-sm" onClick={exportCsv}>Export CSV</button>
          </div>
        }
      >
        <form
          className="mb-5 grid gap-3 rounded-[18px] bg-ivory p-4 sm:grid-cols-[minmax(0,2fr)_minmax(0,1fr)_minmax(0,1fr)_80px_auto]"
          onSubmit={(e) => {
            e.preventDefault();
            const f = e.currentTarget;
            const d = Object.fromEntries(new FormData(f)) as Record<string, string>;
            if (!d.name.trim()) return;
            setGuests((p) => [...p, { id: uid(), name: d.name.trim(), phone: d.phone, side: d.side as Guest["side"], group: d.group, pax: Number(d.pax) || 1, rsvp: "pending" }]);
            f.reset();
          }}
        >
          <label className="label">Name<input required name="name" className="field" /></label>
          <label className="label">Phone<input type="tel" name="phone" className="field" /></label>
          <label className="label">Side
            <select name="side" className="field" defaultValue="both"><option value="bride">Bride</option><option value="groom">Groom</option><option value="both">Both</option></select>
          </label>
          <label className="label">Pax<input type="number" min={1} name="pax" defaultValue={1} className="field" /></label>
          <input type="hidden" name="group" value="Other" />
          <button className="btn btn-primary self-end"><Icon name="plus" size={16} /> Add</button>
        </form>
        <div className="mb-4 flex flex-wrap gap-3">
          <label className="relative flex-1">
            <span className="sr-only">Search guests</span>
            <Icon name="search" size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-taupe" />
            <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search guests" className="field pl-11" />
          </label>
          <select aria-label="Filter by side" value={side} onChange={(e) => setSide(e.target.value as Guest["side"] | "")} className="field w-auto">
            <option value="">All sides</option><option value="bride">Bride</option><option value="groom">Groom</option><option value="both">Both</option>
          </select>
        </div>
        <ul className="divide-y divide-line">
          {shown.map((g) => (
            <li key={g.id} className="flex flex-wrap items-center gap-3 py-3">
              <div className="min-w-0 flex-1">
                <p className="font-medium">{g.name}</p>
                <p className="text-sm capitalize text-taupe">{g.side} · {g.group} · {g.pax} pax{g.phone ? ` · ${g.phone}` : ""}</p>
              </div>
              <div className="flex gap-1 rounded-full bg-ivory p-1 text-sm" role="group" aria-label={`RSVP for ${g.name}`}>
                {(["pending", "attending", "declined"] as const).map((r) => (
                  <button key={r} aria-pressed={g.rsvp === r} onClick={() => update(g.id, { rsvp: r })} className={`min-h-9 rounded-full px-3 capitalize ${g.rsvp === r ? (r === "attending" ? "bg-sage-deep text-white" : r === "declined" ? "bg-rose text-white" : "bg-ink text-ivory") : "text-taupe"}`}>
                    {r}
                  </button>
                ))}
              </div>
              <button aria-label={`Remove ${g.name}`} onClick={() => setGuests((p) => p.filter((x) => x.id !== g.id))} className="grid size-10 place-items-center rounded-full hover:bg-blush/60"><Icon name="trash" size={16} /></button>
            </li>
          ))}
          {shown.length === 0 && <li className="py-6 text-center text-taupe">No guests match.</li>}
        </ul>
      </Panel>
    </div>
  );
}
