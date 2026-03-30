import { Star } from "lucide-react";
import { cn } from "@/lib/utils";

type StarRatingProps = {
  value: number;
  className?: string;
  /** Override score number color (e.g. on dark hero backgrounds). */
  scoreClassName?: string;
};

export function StarRating({ value, className, scoreClassName }: StarRatingProps) {
  const full = Math.round(Math.min(5, Math.max(0, value)));

  return (
    <div className={cn("flex items-center gap-0.5", className)} aria-label={`${value} out of 5 stars`}>
      {Array.from({ length: 5 }, (_, i) => (
        <Star
          key={i}
          className={cn(
            "size-4",
            i < full
              ? "fill-amber-400 text-amber-400"
              : scoreClassName
                ? "fill-white/25 text-white/25"
                : "fill-slate-200 text-slate-200",
          )}
          strokeWidth={1.5}
        />
      ))}
      <span className={cn("ml-1.5 text-sm font-semibold text-slate-700", scoreClassName)}>{value.toFixed(1)}</span>
    </div>
  );
}
