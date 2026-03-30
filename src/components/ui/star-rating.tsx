import { Star } from "lucide-react";
import { cn } from "@/lib/utils";

type StarRatingProps = {
  value: number;
  className?: string;
};

export function StarRating({ value, className }: StarRatingProps) {
  const rounded = Math.round(value * 2) / 2;
  return (
    <div className={cn("flex items-center gap-1", className)} aria-label={`${value} out of 5 stars`}>
      {[1, 2, 3, 4, 5].map((i) => {
        const filled = rounded >= i;
        const half = !filled && rounded >= i - 0.5;
        return (
          <Star
            key={i}
            className={cn(
              "size-4 shrink-0",
              filled
                ? "fill-amber-400 text-amber-400"
                : half
                  ? "fill-amber-400/50 text-amber-400"
                  : "fill-slate-200 text-slate-200",
            )}
            strokeWidth={filled || half ? 0 : 1.5}
          />
        );
      })}
      <span className="ml-1 text-sm font-semibold tabular-nums text-slate-700">{value.toFixed(1)}</span>
    </div>
  );
}
