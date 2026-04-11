export default function ReviewsLoading() {
  return (
    <div className="bg-gradient-to-b from-slate-50 to-white pb-20 pt-6 md:pt-10">
      <div className="section-shell">
        <div className="animate-pulse space-y-3">
          <div className="h-4 w-28 rounded bg-slate-200" />
          <div className="h-10 w-64 rounded bg-slate-200" />
          <div className="h-4 w-full max-w-lg rounded bg-slate-200" />
        </div>

        {/* Stats strip skeleton */}
        <div className="mt-8 grid gap-4 sm:grid-cols-3">
          {Array.from({ length: 3 }).map((_, i) => (
            <div key={i} className="animate-pulse flex items-center gap-4 rounded-2xl border border-slate-200 bg-white p-5">
              <div className="size-12 rounded-2xl bg-slate-200" />
              <div className="space-y-2">
                <div className="h-7 w-16 rounded bg-slate-200" />
                <div className="h-4 w-28 rounded bg-slate-200" />
              </div>
            </div>
          ))}
        </div>

        {/* Review card skeletons */}
        <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="animate-pulse rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
              <div className="flex items-start gap-3">
                <div className="size-12 shrink-0 rounded-full bg-slate-200" />
                <div className="flex-1 space-y-2">
                  <div className="h-4 w-28 rounded bg-slate-200" />
                  <div className="h-3 w-36 rounded bg-slate-200" />
                </div>
              </div>
              <div className="mt-4 flex gap-1">
                {Array.from({ length: 5 }).map((_, j) => (
                  <div key={j} className="size-4 rounded bg-slate-200" />
                ))}
              </div>
              <div className="mt-4 space-y-2">
                <div className="h-3 w-full rounded bg-slate-200" />
                <div className="h-3 w-full rounded bg-slate-200" />
                <div className="h-3 w-3/4 rounded bg-slate-200" />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
