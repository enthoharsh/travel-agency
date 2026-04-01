export default function TripsLoading() {
  return (
    <div className="bg-gradient-to-b from-slate-50 to-white pb-20 pt-6 md:pt-10">
      <section className="section-shell">
        <div className="animate-pulse space-y-3">
          <div className="h-4 w-24 rounded bg-slate-200" />
          <div className="h-10 w-80 rounded bg-slate-200" />
          <div className="h-4 w-full max-w-2xl rounded bg-slate-200" />
        </div>
        <div className="mt-10 grid gap-8 md:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="h-80 animate-pulse rounded-2xl bg-slate-200/70" />
          ))}
        </div>
      </section>
    </div>
  );
}
