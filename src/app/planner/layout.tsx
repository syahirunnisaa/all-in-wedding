import type { Metadata } from "next";
import { DashboardShell } from "@/components/DashboardShell";

export const metadata: Metadata = { title: "Wedding planner", robots: { index: false } };

export default function PlannerLayout({ children }: LayoutProps<"/planner">) {
  return (
    <DashboardShell
      title="Your wedding planner"
      subtitle="Perancang perkahwinan"
      nav={[
        { href: "/planner", label: "Overview", icon: "chart" },
        { href: "/planner/checklist", label: "Checklist", icon: "planner" },
        { href: "/planner/budget", label: "Budget", icon: "wallet" },
        { href: "/planner/guests", label: "Guests", icon: "users" },
        { href: "/planner/saved", label: "Saved vendors", icon: "heart" },
      ]}
    >
      {children}
    </DashboardShell>
  );
}
