import Link from "next/link";
import { Icon } from "./Icon";

export function SectionHeading({ title, sub, href, cta }: { title: string; sub?: string; href?: string; cta?: string }) {
  return (
    <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
      <div className="max-w-2xl">
        <h2 className="text-[clamp(30px,4vw,42px)] leading-[1.1]">{title}</h2>
        {sub && <p className="mt-2 text-[17px] text-taupe">{sub}</p>}
      </div>
      {href && cta && (
        <Link href={href} className="inline-flex min-h-11 items-center gap-2 font-medium text-gold hover:text-ink">
          {cta} <Icon name="arrow" size={18} />
        </Link>
      )}
    </div>
  );
}
