"use client";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { getBrowserSupabase } from "@/lib/supabase/client";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { resetSynced } from "@/lib/synced";
import { cn } from "@/lib/format";
import { Icon } from "./Icon";

export type NavItem = { href: string; label: string; icon: Parameters<typeof Icon>[0]["name"] };

export function DashboardShell({ title, subtitle, nav, children }: { title: string; subtitle?: string; nav: NavItem[]; children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  async function signOut() {
    await getBrowserSupabase()?.auth.signOut();
    resetSynced();
    router.push("/");
    router.refresh();
  }
  return (
    <div className="container-page py-8">
      <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="eyebrow">{subtitle}</p>
          <h1 className="text-[clamp(30px,4vw,42px)] leading-[1.1]">{title}</h1>
        </div>
        {isSupabaseConfigured && (
          <button type="button" onClick={signOut} className="btn btn-outline btn-sm">Sign out</button>
        )}
      </div>
      <div className="flex flex-wrap gap-8">
        <nav aria-label={title} className="w-full lg:w-56 lg:shrink-0">
          <ul className="flex gap-2 overflow-x-auto pb-2 lg:flex-col lg:overflow-visible">
            {nav.map((n) => {
              const active = n.href === pathname;
              return (
                <li key={n.href} className="shrink-0">
                  <Link
                    href={n.href}
                    aria-current={active ? "page" : undefined}
                    className={cn(
                      "flex min-h-11 items-center gap-3 rounded-full px-4 text-[15px] transition",
                      active ? "bg-ink text-ivory" : "hover:bg-blush/60",
                    )}
                  >
                    <Icon name={n.icon} size={18} /> {n.label}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>
        <div className="min-w-0 flex-[999_1_560px]">{children}</div>
      </div>
    </div>
  );
}

export function StatCard({ label, value, hint, icon }: { label: string; value: string; hint?: string; icon: NavItem["icon"] }) {
  return (
    <div className="card flex flex-col gap-2 p-4 sm:p-5">
      <span className="flex items-center gap-2 text-sm text-taupe"><Icon name={icon} size={16} /> {label}</span>
      <span className="font-serif text-2xl sm:text-3xl">{value}</span>
      {hint && <span className="text-xs text-taupe">{hint}</span>}
    </div>
  );
}

export function Panel({ title, action, children, className }: { title: string; action?: React.ReactNode; children: React.ReactNode; className?: string }) {
  return (
    <section className={cn("card p-6", className)}>
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-2xl">{title}</h2>
        {action}
      </div>
      {children}
    </section>
  );
}

export function DemoNote({ children }: { children: React.ReactNode }) {
  if (isSupabaseConfigured) return null;
  return <p className="mb-6 rounded-2xl bg-champagne-soft px-4 py-3 text-sm text-gold">{children}</p>;
}
