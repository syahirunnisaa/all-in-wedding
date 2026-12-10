import { cn } from "@/lib/format";
import type { T } from "@/lib/i18n";
import type { Category, Locale, State } from "@/lib/types";

export const BUDGETS = [
  { value: "5000", label: "Up to RM 5k" },
  { value: "10000", label: "Up to RM 10k" },
  { value: "30000", label: "Up to RM 30k" },
  { value: "50000", label: "Up to RM 50k" },
];

/** Plain GET form to /vendors so search works before JavaScript loads. */
export function SearchBar({
  categories,
  states,
  locale,
  t,
  layout = "card",
}: {
  categories: Category[];
  states: State[];
  locale: Locale;
  t: T;
  layout?: "card" | "bar";
}) {
  const field = "flex flex-col gap-1 rounded-[14px] px-4 py-2.5 text-[13px] text-taupe";
  const control = "w-full bg-transparent text-base text-ink outline-none";
  return (
    <form
      action="/vendors"
      method="get"
      role="search"
      className={cn(
        "bg-white shadow-[var(--shadow-soft)]",
        layout === "card"
          ? "grid grid-cols-1 gap-3 rounded-[24px] p-4 sm:grid-cols-2"
          : "grid grid-cols-1 gap-1 rounded-[24px] p-2.5 sm:grid-cols-2 lg:grid-cols-[repeat(4,minmax(0,1fr))_auto]",
      )}
    >
      <label className={cn(field, layout === "card" ? "bg-ivory" : "lg:border-r lg:border-line lg:rounded-none")}>
        {t("search.service")}
        <select name="category" className={control} defaultValue="">
          <option value="">{t("search.all")}</option>
          {categories.map((c) => (
            <option key={c.slug} value={c.slug}>
              {locale === "ms" ? c.name_ms : c.name_en}
            </option>
          ))}
        </select>
      </label>
      <label className={cn(field, layout === "card" ? "bg-ivory" : "lg:border-r lg:border-line lg:rounded-none")}>
        {t("search.location")}
        <select name="state" className={control} defaultValue="">
          <option value="">{t("search.anyState")}</option>
          {states.map((s) => (
            <option key={s.code} value={s.code}>
              {s.name}
            </option>
          ))}
        </select>
      </label>
      <label className={cn(field, layout === "card" ? "bg-ivory" : "lg:border-r lg:border-line lg:rounded-none")}>
        {t("search.budget")}
        <select name="max" className={control} defaultValue="">
          <option value="">{t("search.anyBudget")}</option>
          {BUDGETS.map((b) => (
            <option key={b.value} value={b.value}>
              {b.label}
            </option>
          ))}
        </select>
      </label>
      <label className={cn(field, layout === "card" && "bg-ivory")}>
        {t("search.date")}
        <input type="date" name="date" className={control} />
      </label>
      <button type="submit" className={cn("btn btn-primary rounded-[16px]", layout === "card" && "sm:col-span-2")}>
        {t("search.submit")}
      </button>
    </form>
  );
}
