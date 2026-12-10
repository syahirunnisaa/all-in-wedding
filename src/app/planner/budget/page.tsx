"use client";
import { DemoNote, Panel, StatCard } from "@/components/DashboardShell";
import { Icon } from "@/components/Icon";
import { useBudget, useWedding, type BudgetItem } from "@/lib/demo-stores";
import { formatRM } from "@/lib/format";
import { uid } from "@/lib/store";

export default function BudgetPage() {
  const [items, setItems] = useBudget();
  const [wedding] = useWedding();
  const total = { est: 0, act: 0, paid: 0 };
  items.forEach((i) => {
    total.est += i.estimated;
    total.act += i.actual;
    total.paid += i.paid;
  });
  const committed = items.reduce((a, i) => a + Math.max(i.actual, i.estimated), 0);
  const left = wedding.budget - committed;
  const update = (id: string, patch: Partial<BudgetItem>) => setItems((p) => p.map((x) => (x.id === id ? { ...x, ...patch } : x)));
  const maxBar = Math.max(1, ...items.map((i) => Math.max(i.estimated, i.actual)));

  return (
    <div className="flex flex-col gap-6">
      <DemoNote>Demo mode: your budget is saved in this browser only.</DemoNote>
      <div className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
        <StatCard icon="wallet" label="Total budget" value={formatRM(wedding.budget)} hint="Change on the overview" />
        <StatCard icon="chart" label="Estimated" value={formatRM(total.est)} />
        <StatCard icon="tag" label="Paid so far" value={formatRM(total.paid)} hint={`${formatRM(total.act - total.paid)} still owed`} />
        <StatCard icon="shield" label={left >= 0 ? "Left to allocate" : "Over budget"} value={formatRM(Math.abs(left))} />
      </div>
      <Panel
        title="Budget tracker"
        action={
          <button className="btn btn-primary btn-sm" onClick={() => setItems((p) => [...p, { id: uid(), label: "New item", estimated: 0, actual: 0, paid: 0 }])}>
            <Icon name="plus" size={16} /> Add item
          </button>
        }
      >
        <div className="overflow-x-auto">
          <table className="w-full min-w-[640px] text-sm">
            <thead>
              <tr className="border-b border-line text-left text-taupe">
                <th className="py-2 font-medium">Item</th>
                <th className="py-2 text-right font-medium">Estimated (RM)</th>
                <th className="py-2 text-right font-medium">Actual (RM)</th>
                <th className="py-2 text-right font-medium">Paid (RM)</th>
                <th className="w-40 py-2 font-medium"><span className="sr-only">Chart</span></th>
                <th className="w-12"><span className="sr-only">Actions</span></th>
              </tr>
            </thead>
            <tbody>
              {items.map((i) => (
                <tr key={i.id} className="border-b border-line/60">
                  <td className="py-2 pr-2"><input aria-label="Item" value={i.label} onChange={(e) => update(i.id, { label: e.target.value })} className="field min-h-10 py-1" /></td>
                  {(["estimated", "actual", "paid"] as const).map((k) => (
                    <td key={k} className="px-1 py-2">
                      <input aria-label={k} type="number" min={0} step={100} value={i[k] || ""} onChange={(e) => update(i.id, { [k]: Number(e.target.value) || 0 })} className="field min-h-10 py-1 text-right tabular-nums" />
                    </td>
                  ))}
                  <td className="px-2" aria-hidden>
                    <div className="h-2 rounded-full bg-ivory"><div className="h-2 rounded-full bg-champagne" style={{ width: `${(i.estimated / maxBar) * 100}%` }} /></div>
                    <div className="mt-1 h-2 rounded-full bg-ivory"><div className={`h-2 rounded-full ${i.actual > i.estimated ? "bg-rose" : "bg-sage"}`} style={{ width: `${(i.actual / maxBar) * 100}%` }} /></div>
                  </td>
                  <td><button aria-label={`Delete ${i.label}`} onClick={() => setItems((p) => p.filter((x) => x.id !== i.id))} className="grid size-10 place-items-center rounded-full hover:bg-blush/60"><Icon name="trash" size={16} /></button></td>
                </tr>
              ))}
            </tbody>
            <tfoot>
              <tr className="font-semibold">
                <td className="py-3">Total</td>
                <td className="py-3 text-right tabular-nums">{formatRM(total.est)}</td>
                <td className="py-3 text-right tabular-nums">{formatRM(total.act)}</td>
                <td className="py-3 text-right tabular-nums">{formatRM(total.paid)}</td>
                <td colSpan={2} className="py-3 pl-2 text-xs font-normal text-taupe">
                  <span className="mr-3 inline-flex items-center gap-1"><span className="size-2 rounded-full bg-champagne" />Estimated</span>
                  <span className="inline-flex items-center gap-1"><span className="size-2 rounded-full bg-sage" />Actual</span>
                </td>
              </tr>
            </tfoot>
          </table>
        </div>
      </Panel>
    </div>
  );
}
