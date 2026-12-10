import type { Metadata } from "next";
import Link from "next/link";
import { Photo } from "@/components/Photo";
import { getRealWeddings } from "@/lib/data";
import { formatDate } from "@/lib/format";
import { getT } from "@/lib/locale";
import { STATES } from "@/lib/sample-data";

export const metadata: Metadata = { title: "Real wedding inspiration", description: "Real Malaysian weddings: themes, palettes and the vendors behind them." };

export default async function InspirationPage() {
  const { locale, t } = await getT();
  const weddings = await getRealWeddings();
  return (
    <div className="container-page py-12">
      <h1 className="text-[clamp(34px,5vw,52px)] leading-[1.05]">{t("insp.title")}</h1>
      <p className="mt-3 max-w-2xl text-lg text-taupe">{t("insp.sub")}</p>
      <div className="mt-10 grid gap-8 md:grid-cols-2 lg:grid-cols-3">
        {weddings.map((w, i) => (
          <Link key={w.slug} href={`/inspiration/${w.slug}`} className="group flex flex-col gap-4">
            <Photo alt={w.title} tone={w.tone} className={`h-96 transition duration-500 group-hover:scale-[1.02] ${i % 2 ? "rounded-t-full rounded-b-[22px]" : "rounded-[22px]"}`} />
            <p className="text-sm text-taupe">{STATES.find((s) => s.code === w.state_code)?.name} · {formatDate(w.wedding_date, locale, { month: "long", year: "numeric" })}</p>
            <h2 className="text-2xl group-hover:text-gold">{w.title}</h2>
            <p className="text-[15px] text-taupe">{w.theme}</p>
          </Link>
        ))}
      </div>
    </div>
  );
}
