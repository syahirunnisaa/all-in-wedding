import Image from "next/image";
import { cn } from "@/lib/format";
import type { Tone } from "@/lib/types";

const gradients: Record<Tone, string> = {
  blush: "linear-gradient(160deg,#f7e6e2 0%,#ecc9c0 60%,#d9a99e 100%)",
  champagne: "linear-gradient(160deg,#f8f0e2 0%,#e8d3ab 60%,#caa874 100%)",
  sage: "linear-gradient(160deg,#eef2ea 0%,#c8d4be 60%,#9fb093 100%)",
  rose: "linear-gradient(160deg,#f5dcd8 0%,#dca39c 60%,#b9756e 100%)",
  ivory: "linear-gradient(160deg,#fdfbf7 0%,#f1e8da 60%,#dfcfb6 100%)",
  dusk: "linear-gradient(160deg,#efe1d9 0%,#c9a495 55%,#7d6152 100%)",
};

/**
 * Shows a real photo when `src` is set; otherwise an on-brand illustrated placeholder
 * (soft gradient with a botanical arch line drawing) so demo pages never show broken images.
 */
export function Photo({
  src,
  alt,
  tone = "blush",
  className,
  label,
  sizes = "(max-width: 768px) 100vw, 33vw",
  priority,
}: {
  src?: string;
  alt: string;
  tone?: Tone;
  className?: string;
  label?: string;
  sizes?: string;
  priority?: boolean;
}) {
  return (
    <div className={cn(!/\b(absolute|fixed)\b/.test(className ?? "") && "relative", "overflow-hidden", className)} style={src ? undefined : { background: gradients[tone] }}>
      {src ? (
        <Image src={src} alt={alt} fill sizes={sizes} priority={priority} className="object-cover" />
      ) : (
        <>
          <svg viewBox="0 0 200 200" preserveAspectRatio="xMidYMax slice" className="absolute inset-0 h-full w-full opacity-60" aria-hidden>
            <g fill="none" stroke="#fff" strokeWidth="1.2" strokeLinecap="round">
              <path d="M60 200V110a40 40 0 0 1 80 0v90" />
              <path d="M70 200v-88a30 30 0 0 1 60 0v88" opacity=".6" />
              <path d="M30 200c10-30 4-52-10-66M30 168c-8-6-18-6-24 0M27 150c6-8 16-10 24-6" />
              <path d="M170 200c-10-30-4-52 10-66M170 168c8-6 18-6 24 0M173 150c-6-8-16-10-24-6" />
              <circle cx="100" cy="58" r="6" />
              <path d="M94 58c-6-2-10 2-10 6M106 58c6-2 10 2 10 6" />
            </g>
          </svg>
          <span role="img" aria-label={alt} className="absolute inset-0" />
          {label && (
            <span className="absolute bottom-3 left-3 rounded-full bg-white/80 px-3 py-1 text-xs font-medium text-ink backdrop-blur">
              {label}
            </span>
          )}
        </>
      )}
    </div>
  );
}
