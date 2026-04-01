"use client";

import { Search } from "lucide-react";

export function HeroTripSearch() {
  return (
    <form
      action="/trips"
      method="get"
      className="mt-8 w-full max-w-3xl rounded-2xl border border-white/20 bg-white/10 p-2 shadow-2xl shadow-black/20 backdrop-blur-md md:mt-10 md:flex md:items-stretch md:gap-2"
    >
      <label className="sr-only" htmlFor="hero-destination">
        Destination
      </label>
      <input
        id="hero-destination"
        name="destination"
        type="search"
        placeholder="Where to?"
        className="field-base min-h-[46px] border-0 bg-white/95 focus:ring-amber-400/80 md:flex-1"
      />
      <label className="sr-only" htmlFor="hero-month">
        Month
      </label>
      <select
        id="hero-month"
        name="month"
        className="field-base mt-2 min-h-[46px] border-0 bg-white/95 focus:ring-amber-400/80 md:mt-0 md:w-36"
        defaultValue=""
      >
        <option value="">Any month</option>
        <option value="April">April</option>
        <option value="May">May</option>
        <option value="June">June</option>
        <option value="July">July</option>
        <option value="August">August</option>
        <option value="September">September</option>
        <option value="October">October</option>
        <option value="November">November</option>
        <option value="December">December</option>
      </select>
      <label className="sr-only" htmlFor="hero-budget">
        Budget
      </label>
      <select
        id="hero-budget"
        name="budget"
        className="field-base mt-2 min-h-[46px] border-0 bg-white/95 focus:ring-amber-400/80 md:mt-0 md:w-36"
        defaultValue=""
      >
        <option value="">Any budget</option>
        <option value="under-60000">Under Rs. 60k</option>
        <option value="60000-90000">Rs. 60k - 90k</option>
        <option value="90000-plus">Rs. 90k+</option>
      </select>
      <button
        type="submit"
        className="btn-primary mt-2 w-full min-h-[46px] gap-2 rounded-xl px-5 md:mt-0 md:w-auto md:shrink-0"
      >
        <Search className="size-4" />
        Search
      </button>
    </form>
  );
}
