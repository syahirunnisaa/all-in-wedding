import type { Metadata } from "next";
import { DashboardShell } from "@/components/DashboardShell";

export const metadata: Metadata = { title: "Vendor dashboard", robots: { index: false } };

export default function VendorDashboardLayout({ children }: LayoutProps<"/vendor/dashboard">) {
  return (
    <DashboardShell
      title="Vendor dashboard"
      subtitle="Manage your listing"
      nav={[
        { href: "/vendor/dashboard", label: "Overview", icon: "chart" },
        { href: "/vendor/dashboard/listing", label: "Listing", icon: "edit" },
        { href: "/vendor/dashboard/packages", label: "Packages", icon: "tag" },
        { href: "/vendor/dashboard/photos", label: "Photos", icon: "image" },
        { href: "/vendor/dashboard/availability", label: "Availability", icon: "calendar" },
        { href: "/vendor/dashboard/enquiries", label: "Enquiries", icon: "inbox" },
      ]}
    >
      {children}
    </DashboardShell>
  );
}
