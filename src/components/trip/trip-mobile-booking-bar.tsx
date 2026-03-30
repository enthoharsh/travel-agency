"use client";

import Link from "next/link";
import { TripReserveButton } from "@/components/trip/trip-reserve-button";
import { cn } from "@/lib/utils";

type TripMobileBookingBarProps = {
  priceFrom: number;
  tokenAmount: number;
  seatsLeft: number;
  tripSlug: string;
  tripTitle: string;
  enquiryHref: string;
  className?: string;
};

export function TripMobileBookingBar({
  priceFrom,
  tokenAmount,
  seatsLeft,
  tripSlug,
  tripTitle,
  enquiryHref,
  className,
}: TripMobileBookingBarProps) {
  return (
    <div
      className={cn(
        "fixed bottom-0 left-0 right-0 z-40 border-t border-slate-200/90 bg-white/95 px-4 py-3 shadow-[0_-8px_30px_rgba(15,23,42,0.12)] backdrop-blur-md lg:hidden",
        className,
      )}
    >
      <div className="mx-auto flex max-w-lg flex-col gap-3">
        <div className="flex items-center justify-between gap-3">
          <div className="min-w-0">
            <p className="text-xs text-slate-500">From</p>
            <p className="truncate text-lg font-bold tabular-nums text-slate-900">
              Rs. {priceFrom.toLocaleString("en-IN")}
            </p>
            <p className="text-[11px] text-amber-800">{seatsLeft} seats left</p>
          </div>
          <div className="flex shrink-0 items-center gap-2">
            <Link
              href={enquiryHref}
              className="inline-flex min-h-[44px] items-center justify-center rounded-full bg-gradient-to-r from-amber-500 to-orange-600 px-5 text-sm font-semibold text-white shadow-md"
            >
              Enquire
            </Link>
            <div className="w-[140px]">
              <TripReserveButton
                tripSlug={tripSlug}
                tripTitle={tripTitle}
                tokenAmount={tokenAmount}
                seatsLeft={seatsLeft}
                variant="compact"
              />
            </div>
          </div>
        </div>
        <p className="text-center text-[10px] text-slate-400">
          Token Rs. {tokenAmount.toLocaleString("en-IN")} · Razorpay secure checkout
        </p>
      </div>
    </div>
  );
}
