"use client";

import { Search } from "lucide-react";

export function HeroTripSearch() {
  return (
    <form
      action="/trips"
      method="get"
      className="mt-10 w-full max-w-3xl rounded-2xl border border-white/20 bg-white/10 p-2 shadow-2xl shadow-black/20 backdrop-blur-md md:flex md:items-stretch md:gap-2 md:p-2"
    >
      <label className="sr-only" htmlFor="hero-destination">
        Destination
      </label>
      <input
        id="hero-destination"
        name="destination"
        type="search"
        placeholder="Where to?"
        className="w-full rounded-xl border-0 bg-white/95 px-4 py-3 text-sm text-slate-900 placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-amber-400/80 md:flex-1"
      />
      <label className="sr-only" htmlFor="hero-month">
        Month
      </label>
      <input
        id="hero-month"
        name="month"
        type="text"
        placeholder="Month"
        className="mt-2 w-full rounded-xl border-0 bg-white/95 px-4 py-3 text-sm text-slate-900 placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-amber-400/80 md:mt-0 md:w-36"
      />
      <label className="sr-only" htmlFor="hero-budget">
        Budget
      </label>
      <input
        id="hero-budget"
        name="budget"
        type="text"
        placeholder="Budget"
        className="mt-2 w-full rounded-xl border-0 bg-white/95 px-4 py-3 text-sm text-slate-900 placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-amber-400/80 md:mt-0 md:w-36"
      />
      <button
        type="submit"
        className="mt-2 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-amber-500 to-orange-600 px-5 py-3 text-sm font-semibold text-white shadow-lg shadow-orange-900/30 transition-all duration-300 hover:scale-[1.02] hover:from-amber-400 hover:to-orange-500 active:scale-[0.98] md:mt-0 md:w-auto md:shrink-0"
      >
        <Search className="size-4" />
        Search
      </button>
    </form>
  );
}
