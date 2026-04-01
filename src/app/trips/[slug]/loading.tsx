export default function TripDetailLoading() {
  return (
    <div className="pb-28 lg:pb-12">
      <div className="h-[320px] animate-pulse bg-slate-200 md:h-[420px]" />
      <div className="section-shell pt-10 md:pt-14">
        <div className="grid gap-10 lg:grid-cols-[1fr_380px] lg:gap-12">
          <div className="space-y-8">
            {Array.from({ length: 3 }).map((_, i) => (
              <div key={i} className="h-56 animate-pulse rounded-2xl bg-slate-200/70" />
            ))}
          </div>
          <div className="hidden h-80 animate-pulse rounded-2xl bg-slate-200/70 lg:block" />
        </div>
      </div>
    </div>
  );
}
