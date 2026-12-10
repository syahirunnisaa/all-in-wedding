import type { Metadata } from "next";
import { DashboardShell } from "@/components/DashboardShell";

export const metadata: Metadata = { title: "Admin", robots: { index: false } };

export default function AdminLayout({ children }: LayoutProps<"/admin">) {
  return (
    <DashboardShell
      title="Admin panel"
      subtitle="All-in Wedding"
      nav={[
        { href: "/admin", label: "Overview", icon: "chart" },
        { href: "/admin/vendors", label: "Vendors", icon: "shield" },
        { href: "/admin/categories", label: "Categories", icon: "list" },
        { href: "/admin/reviews", label: "Reviews", icon: "star" },
      ]}
    >
      {children}
    </DashboardShell>
  );
}
