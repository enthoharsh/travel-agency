"use client";

import Image from "next/image";
import { useState } from "react";
import { ChevronLeft, ChevronRight, X } from "lucide-react";

type TripGalleryProps = {
  images: string[];
  tripTitle: string;
};

export function TripGallery({ images, tripTitle }: TripGalleryProps) {
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);

  if (!images.length) return null;

  const open = (i: number) => setLightboxIndex(i);
  const close = () => setLightboxIndex(null);
  const prev = () =>
    setLightboxIndex((cur) => (cur !== null ? (cur - 1 + images.length) % images.length : null));
  const next = () =>
    setLightboxIndex((cur) => (cur !== null ? (cur + 1) % images.length : null));

  return (
    <>
      <section className="scroll-mt-28 rounded-2xl border border-slate-200/90 bg-white p-6 shadow-lg shadow-slate-900/5 md:p-8">
        <h2 className="font-[family-name:var(--font-display)] text-xl font-semibold text-slate-900 md:text-2xl">
          Photo gallery
        </h2>
        <div className="mt-5 grid grid-cols-2 gap-2 sm:grid-cols-3">
          {images.slice(0, 9).map((src, i) => (
            <button
              key={i}
              type="button"
              onClick={() => open(i)}
              className="group relative aspect-square overflow-hidden rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500"
              aria-label={`View photo ${i + 1} of ${tripTitle}`}
            >
              <Image
                src={src}
                alt={`${tripTitle} photo ${i + 1}`}
                fill
                className="object-cover transition-transform duration-500 group-hover:scale-105"
                sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 200px"
              />
              <div className="absolute inset-0 bg-slate-950/0 transition-colors group-hover:bg-slate-950/15" />
              {i === 8 && images.length > 9 && (
                <div className="absolute inset-0 flex items-center justify-center bg-slate-950/50">
                  <span className="text-lg font-bold text-white">+{images.length - 9}</span>
                </div>
              )}
            </button>
          ))}
        </div>
      </section>

      {/* Lightbox */}
      {lightboxIndex !== null && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`${tripTitle} photo gallery`}
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/95 p-4"
          onClick={close}
        >
          <button
            type="button"
            onClick={close}
            className="absolute right-4 top-4 flex size-10 items-center justify-center rounded-full bg-white/10 text-white hover:bg-white/20"
            aria-label="Close gallery"
          >
            <X className="size-5" />
          </button>
          <button
            type="button"
            onClick={(e) => { e.stopPropagation(); prev(); }}
            className="absolute left-4 top-1/2 -translate-y-1/2 flex size-10 items-center justify-center rounded-full bg-white/10 text-white hover:bg-white/20"
            aria-label="Previous photo"
          >
            <ChevronLeft className="size-6" />
          </button>
          <div
            className="relative max-h-[85dvh] w-full max-w-4xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="relative aspect-[4/3] overflow-hidden rounded-xl">
              <Image
                src={images[lightboxIndex]}
                alt={`${tripTitle} photo ${lightboxIndex + 1}`}
                fill
                className="object-contain"
                sizes="90vw"
                priority
              />
            </div>
            <p className="mt-3 text-center text-sm text-slate-400">
              {lightboxIndex + 1} / {images.length}
            </p>
          </div>
          <button
            type="button"
            onClick={(e) => { e.stopPropagation(); next(); }}
            className="absolute right-4 top-1/2 -translate-y-1/2 flex size-10 items-center justify-center rounded-full bg-white/10 text-white hover:bg-white/20"
            aria-label="Next photo"
          >
            <ChevronRight className="size-6" />
          </button>
        </div>
      )}
    </>
  );
}
