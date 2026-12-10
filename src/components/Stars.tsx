import { Icon } from "./Icon";

export function Stars({ value, size = 16 }: { value: number; size?: number }) {
  return (
    <span className="inline-flex items-center gap-0.5 text-champagne" role="img" aria-label={`${value} out of 5 stars`}>
      {[1, 2, 3, 4, 5].map((i) => (
        <svg key={i} width={size} height={size} viewBox="0 0 24 24" aria-hidden>
          <path
            d="m12 3 2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1-4.4-4.3 6.1-.9z"
            fill={i <= Math.round(value) ? "currentColor" : "none"}
            stroke="currentColor"
            strokeWidth="1.4"
            strokeLinejoin="round"
          />
        </svg>
      ))}
    </span>
  );
}

export function RatingBadge({ rating, count, label }: { rating: number; count: number; label: string }) {
  if (!count) return null;
  return (
    <span className="inline-flex items-center gap-1 text-sm font-semibold text-gold">
      <Icon name="star" size={15} className="fill-champagne text-champagne" />
      {rating.toFixed(1)} <span className="font-normal text-taupe">({count} {label})</span>
    </span>
  );
}
