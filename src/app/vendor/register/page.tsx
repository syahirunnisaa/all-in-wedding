import type { Metadata } from "next";
import { getCategories, getStates } from "@/lib/data";
import { VendorRegisterForm } from "./VendorRegisterForm";

export const metadata: Metadata = {
  title: "List your wedding business",
  description: "Reach couples across Malaysia. List your venue, catering, bridal, photography or other wedding service on All-in Wedding.",
};

export default async function VendorRegisterPage() {
  const [categories, states] = await Promise.all([getCategories(), getStates()]);
  return (
    <div className="container-page grid gap-12 py-12 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.2fr)]">
      <div className="flex flex-col gap-5">
        <p className="eyebrow">For wedding vendors</p>
        <h1 className="text-[clamp(34px,5vw,52px)] leading-[1.05]">Be found by couples planning their big day</h1>
        <p className="text-lg text-taupe">Create a free listing with your packages in RM, gallery and availability. Couples can WhatsApp you or send an enquiry straight from your profile.</p>
        <ul className="mt-2 flex flex-col gap-3 text-[15px]">
          {["Listing reviewed by our team within 2 working days", "Manage packages, photos and dates from one dashboard", "Enquiries land in your inbox and WhatsApp"].map((x) => (
            <li key={x} className="flex gap-3"><span className="mt-1 size-2 shrink-0 rounded-full bg-champagne" />{x}</li>
          ))}
        </ul>
      </div>
      <div className="card p-6 sm:p-8">
        <VendorRegisterForm categories={categories} states={states} />
      </div>
    </div>
  );
}
