"use client";
import { useState } from "react";
import { DemoNote, Panel } from "@/components/DashboardShell";
import { Icon } from "@/components/Icon";
import { useChecklist } from "@/lib/demo-stores";
import { cn } from "@/lib/format";
import { uid } from "@/lib/store";

const PHASES = ["12+ months", "9-12 months", "6-9 months", "3-6 months", "1-3 months", "Final month"];

export default function ChecklistPage() {
  const [items, setItems] = useChecklist();
  const [filter, setFilter] = useState<"all" | "todo" | "done">("all");
  const done = items.filter((i) => i.done).length;
  const pct = Math.round((done / Math.max(1, items.length)) * 100);

  return (
    <>
      <DemoNote>Demo mode: your checklist is saved in this browser only.</DemoNote>
      <Panel
        title="Checklist & timeline"
        action={
          <div className="flex gap-1 rounded-full bg-ivory p-1 text-sm" role="group" aria-label="Filter">
            {(["all", "todo", "done"] as const).map((f) => (
              <button key={f} aria-pressed={filter === f} onClick={() => setFilter(f)} className={cn("min-h-9 rounded-full px-3 capitalize", filter === f ? "bg-ink text-ivory" : "text-taupe")}>
                {f === "todo" ? "To do" : f}
              </button>
            ))}
          </div>
        }
      >
        <div className="mb-6">
          <div className="mb-2 flex justify-between text-sm"><span>{done} of {items.length} done</span><span>{pct}%</span></div>
          <div className="h-2 rounded-full bg-blush"><div className="h-2 rounded-full bg-sage transition-all" style={{ width: `${pct}%` }} /></div>
        </div>
        <ol className="relative flex flex-col gap-8 border-l border-champagne/60 pl-6">
          {PHASES.map((phase) => {
            const list = items.filter((i) => i.phase === phase && (filter === "all" || (filter === "done" ? i.done : !i.done)));
            return (
              <li key={phase} className="relative">
                <span className="absolute -left-[31px] top-1 size-3 rounded-full border-2 border-champagne bg-ivory" />
                <h3 className="mb-3 font-sans text-sm font-semibold text-gold">{phase}</h3>
                <ul className="flex flex-col gap-1">
                  {list.map((i) => (
                    <li key={i.id} className="group flex items-center gap-3">
                      <label className="flex min-h-11 flex-1 cursor-pointer items-center gap-3 rounded-xl px-2 hover:bg-ivory">
                        <input type="checkbox" checked={i.done} onChange={() => setItems((p) => p.map((x) => (x.id === i.id ? { ...x, done: !x.done } : x)))} className="size-5 accent-[#3F5137]" />
                        <span className={cn(i.done && "text-taupe line-through")}>{i.title}</span>
                      </label>
                      <button aria-label={`Delete ${i.title}`} onClick={() => setItems((p) => p.filter((x) => x.id !== i.id))} className="grid size-10 place-items-center rounded-full text-taupe opacity-60 hover:bg-blush/60 hover:opacity-100">
                        <Icon name="trash" size={16} />
                      </button>
                    </li>
                  ))}
                  {list.length === 0 && <li className="px-2 text-sm text-taupe">Nothing here.</li>}
                </ul>
                <form
                  className="mt-2 flex gap-2"
                  onSubmit={(e) => {
                    e.preventDefault();
                    const input = e.currentTarget.elements.namedItem("title") as HTMLInputElement;
                    const title = input.value.trim();
                    if (!title) return;
                    setItems((p) => [...p, { id: uid(), phase, title, done: false }]);
                    input.value = "";
                  }}
                >
                  <label className="sr-only" htmlFor={`add-${phase}`}>Add task to {phase}</label>
                  <input id={`add-${phase}`} name="title" placeholder="Add a task…" className="field min-h-10 py-1.5 text-sm" />
                  <button className="btn btn-outline btn-sm" aria-label={`Add task to ${phase}`}><Icon name="plus" size={16} /></button>
                </form>
              </li>
            );
          })}
        </ol>
      </Panel>
    </>
  );
}
