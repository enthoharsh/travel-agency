export default function CommunityPage() {
  return (
    <section className="mx-auto w-full max-w-6xl px-5 py-14">
      <h1 className="text-3xl font-bold tracking-tight text-slate-900 md:text-4xl">
        Community and Host
      </h1>
      <p className="mt-3 max-w-3xl text-slate-600">
        We design every trip around real people and shared experiences. This is where
        your founder story, host values, and authentic group memories turn visitors into
        travelers.
      </p>

      <div className="mt-8 grid gap-5 md:grid-cols-3">
        {["Kazakhstan", "Uzbekistan", "Thailand"].map((place) => (
          <article key={place} className="rounded-2xl border border-slate-200 bg-white p-5">
            <h2 className="text-lg font-semibold">{place}</h2>
            <p className="mt-2 text-sm text-slate-600">
              Replace with real traveler visuals and quick story moments to build trust.
            </p>
          </article>
        ))}
      </div>
    </section>
  );
}
