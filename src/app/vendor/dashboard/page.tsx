"use client";
import Link from "next/link";
import { DemoNote, Panel, StatCard } from "@/components/DashboardShell";
import { useEnquiries, useMyPackages, useMyPhotos, useMyVendor } from "@/lib/demo-stores";
import { formatDate, formatRM } from "@/lib/format";

const STATUS: Record<string, string> = {
  approved: "bg-sage-soft text-sage-deep",
  pending: "bg-champagne-soft text-gold",
  rejected: "bg-blush text-ink",
  suspended: "bg-blush text-ink",
};

export default function VendorOverview() {
  const [vendor] = useMyVendor();
  const [packages] = useMyPackages();
  const [photos] = useMyPhotos();
  const [enquiries] = useEnquiries();
  const fresh = enquiries.filter((e) => e.status === "new");
  const checks = [
    { ok: !!vendor.tagline, label: "Tagline", href: "/vendor/dashboard/listing" },
    { ok: vendor.description_en.length > 80, label: "Description (80+ characters)", href: "/vendor/dashboard/listing" },
    { ok: packages.length >= 2, label: "At least 2 packages", href: "/vendor/dashboard/packages" },
    { ok: photos.length >= 6, label: "6 or more photos", href: "/vendor/dashboard/photos" },
    { ok: !!vendor.whatsapp, label: "WhatsApp number", href: "/vendor/dashboard/listing" },
  ];
  const score = Math.round((checks.filter((c) => c.ok).length / checks.length) * 100);

  if (!vendor.id) {
    return (
      <div className="card flex flex-col items-start gap-4 p-8">
        <h2 className="text-3xl">Finish your business listing</h2>
        <p className="text-taupe">Your account is ready. Add your business details so our team can review and publish your listing.</p>
        <Link href="/vendor/register" className="btn btn-primary">Add business details</Link>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-6">
      <DemoNote>Demo mode: changes are saved in this browser only.</DemoNote>
      <div className="card flex flex-wrap items-center justify-between gap-4 p-6">
        <div>
          <p className="text-sm text-taupe">Your listing</p>
          <p className="font-serif text-2xl">{vendor.business_name}</p>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <span className={`chip capitalize ${STATUS[vendor.status]}`}>{vendor.status === "pending" ? "Pending approval" : vendor.status}</span>
          {vendor.status === "approved" && <Link href={`/vendors/${vendor.slug}`} className="btn btn-outline btn-sm">View public page</Link>}
        </div>
      </div>
      <div className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
        <StatCard icon="inbox" label="New enquiries" value={String(fresh.length)} hint={`${enquiries.length} in total`} />
        <StatCard icon="star" label="Rating" value={vendor.review_count ? vendor.rating_avg.toFixed(1) : "–"} hint={`${vendor.review_count} published reviews`} />
        <StatCard icon="tag" label="Packages" value={String(packages.length)} hint={packages.length ? `From ${formatRM(Math.min(...packages.map((p) => p.price)))}` : "Add your first"} />
        <StatCard icon="shield" label="Profile complete" value={`${score}%`} />
      </div>
      <div className="grid gap-6 xl:grid-cols-2">
        <Panel title="Recent enquiries" action={<Link href="/vendor/dashboard/enquiries" className="text-sm font-medium text-gold">See all</Link>}>
          {enquiries.length ? (
            <ul className="divide-y divide-line">
              {enquiries.slice(0, 4).map((e) => (
                <li key={e.id} className="flex flex-wrap items-center justify-between gap-2 py-3">
                  <div className="min-w-0">
                    <p className="font-medium">{e.name}</p>
                    <p className="truncate text-sm text-taupe">{e.message}</p>
                  </div>
                  <span className="text-sm text-taupe">{e.event_date ? formatDate(e.event_date) : ""}</span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-taupe">No enquiries yet.</p>
          )}
        </Panel>
        <Panel title="Improve your listing">
          <ul className="flex flex-col gap-2">
            {checks.map((c) => (
              <li key={c.label}>
                <Link href={c.href} className="flex min-h-11 items-center gap-3 rounded-xl px-2 hover:bg-ivory">
                  <span className={`grid size-6 place-items-center rounded-full text-xs ${c.ok ? "bg-sage text-white" : "border border-champagne"}`}>{c.ok ? "✓" : ""}</span>
                  <span className={c.ok ? "text-taupe line-through" : ""}>{c.label}</span>
                </Link>
              </li>
            ))}
          </ul>
        </Panel>
      </div>
    </div>
  );
}
