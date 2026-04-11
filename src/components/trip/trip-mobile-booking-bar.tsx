"use client";

import Link from "next/link";
import { MessageCircle, ShieldCheck } from "lucide-react";
import { TripReserveButton } from "@/components/trip/trip-reserve-button";
import { cn } from "@/lib/utils";

type TripMobileBookingBarProps = {
  priceFrom: number;
  tokenAmount: number;
  seatsLeft: number;
  tripSlug: string;
  tripTitle: string;
  enquiryHref: string;
  whatsappHref?: string;
  className?: string;
};

export function TripMobileBookingBar({
  priceFrom,
  tokenAmount,
  seatsLeft,
  tripSlug,
  tripTitle,
  enquiryHref,
  whatsappHref,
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
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="min-w-0">
            <p className="text-xs text-slate-500">From</p>
            <p className="truncate text-lg font-bold tabular-nums text-slate-900">
              Rs. {priceFrom.toLocaleString("en-IN")}
            </p>
            <p className="text-[11px] text-amber-800">{seatsLeft} seats left</p>
          </div>
          <div className="grid w-full gap-2 sm:w-auto sm:flex sm:items-center" style={{ gridTemplateColumns: whatsappHref ? "1fr 1fr 1fr" : "1fr 1fr" }}>
            <Link href={enquiryHref} className="btn-primary min-h-[44px] px-3 text-sm shadow-md">
              Enquire
            </Link>
            {whatsappHref && (
              <a
                href={whatsappHref}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-full bg-emerald-600 px-3 text-sm font-semibold text-white shadow-md transition-colors hover:bg-emerald-500"
              >
                <MessageCircle className="size-4" />
                <span className="hidden xs:inline">WhatsApp</span>
              </a>
            )}
            <div className="w-full sm:w-[140px]">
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
        <p className="inline-flex items-center justify-center gap-1 text-center text-[10px] text-slate-500">
          <ShieldCheck className="size-3" />
          Token Rs. {tokenAmount.toLocaleString("en-IN")} · Razorpay secure checkout
        </p>
      </div>
    </div>
  );
}
