"use client";
import { DemoNote, Panel } from "@/components/DashboardShell";
import { Icon } from "@/components/Icon";
import { useEnquiries } from "@/lib/demo-stores";
import { formatDate, formatRM } from "@/lib/format";
import type { Enquiry } from "@/lib/types";

const STYLES: Record<Enquiry["status"], string> = {
  new: "bg-rose/15 text-ink",
  replied: "bg-champagne-soft text-gold",
  booked: "bg-sage-soft text-sage-deep",
  closed: "bg-ivory text-taupe",
};

export default function EnquiriesPage() {
  const [enquiries, setEnquiries] = useEnquiries();
  const setStatus = (id: string, status: Enquiry["status"]) => setEnquiries((prev) => prev.map((e) => (e.id === id ? { ...e, status } : e)));

  return (
    <>
      <DemoNote>Demo mode: enquiries sent from any vendor page in this browser show up here.</DemoNote>
      <Panel title="Enquiries">
        {enquiries.length ? (
          <ul className="flex flex-col gap-4">
            {enquiries.map((e) => (
              <li key={e.id} className="rounded-[18px] border border-line p-5">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <p className="font-semibold">{e.name}</p>
                    <p className="text-sm text-taupe">Received {formatDate(e.created_at)}</p>
                  </div>
                  <label className="flex items-center gap-2 text-sm">
                    <span className="sr-only">Status</span>
                    <select value={e.status} onChange={(ev) => setStatus(e.id, ev.target.value as Enquiry["status"])} className={`min-h-10 rounded-full px-3 text-sm font-medium capitalize ${STYLES[e.status]}`}>
                      {(["new", "replied", "booked", "closed"] as const).map((s) => <option key={s} value={s}>{s}</option>)}
                    </select>
                  </label>
                </div>
                <dl className="mt-3 grid grid-cols-2 gap-x-6 gap-y-1 text-sm sm:grid-cols-4">
                  <div><dt className="text-taupe">Wedding date</dt><dd>{e.event_date ? formatDate(e.event_date) : "–"}</dd></div>
                  <div><dt className="text-taupe">Guests</dt><dd>{e.guest_count || "–"}</dd></div>
                  <div><dt className="text-taupe">Budget</dt><dd>{e.budget ? formatRM(e.budget) : "–"}</dd></div>
                  <div><dt className="text-taupe">Phone</dt><dd>{e.phone || "–"}</dd></div>
                </dl>
                <p className="mt-3 whitespace-pre-line text-[15px]">{e.message}</p>
                <div className="mt-4 flex flex-wrap gap-2">
                  <a href={`mailto:${e.email}`} className="btn btn-outline btn-sm"><Icon name="mail" size={16} /> {e.email}</a>
                  {e.phone && (
                    <a href={`https://wa.me/${e.phone.replace(/\D/g, "").replace(/^0/, "60")}`} target="_blank" rel="noopener noreferrer" className="btn btn-whatsapp btn-sm"><Icon name="whatsapp" size={16} /> WhatsApp</a>
                  )}
                </div>
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-taupe">No enquiries yet.</p>
        )}
      </Panel>
    </>
  );
}
