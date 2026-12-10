"use client";
import { useStore } from "@/lib/store";
import { cn } from "@/lib/format";
import { Icon } from "./Icon";
import { useI18n } from "./LocaleProvider";

const EMPTY: string[] = [];

export function useSavedVendors() {
  return useStore<string[]>("saved-vendors", EMPTY);
}

export function SaveButton({ slug, className, withLabel }: { slug: string; className?: string; withLabel?: boolean }) {
  const { t } = useI18n();
  const [saved, setSaved] = useSavedVendors();
  const isSaved = saved.includes(slug);
  return (
    <button
      type="button"
      aria-pressed={isSaved}
      aria-label={isSaved ? t("card.saved") : t("card.save")}
      onClick={(e) => {
        e.preventDefault();
        setSaved((prev) => (prev.includes(slug) ? prev.filter((s) => s !== slug) : [...prev, slug]));
      }}
      className={cn(
        "inline-flex min-h-11 min-w-11 items-center justify-center gap-2 rounded-full bg-white/90 text-rose shadow-sm backdrop-blur transition hover:scale-105",
        withLabel && "border border-line px-4 text-sm font-medium text-ink",
        className,
      )}
    >
      <Icon name={isSaved ? "heart-fill" : "heart"} size={20} className="text-rose" />
      {withLabel && <span>{isSaved ? t("card.saved") : t("card.save")}</span>}
    </button>
  );
}
