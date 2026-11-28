"use client";

import { useEffect, useState } from "react";
import Image from "next/image";

const photos = [
  {
    src: "/images/about-photo-2.jpg",
    alt: "Browsing vinyl records",
    pos: "object-[center_62%]",
  },
  {
    src: "/images/self-photo-4.jpg",
    alt: "Learning how to surf",
    pos: "object-[center_40%]",
  },
  {
    src: "/images/about-photo-1.jpg",
    alt: "Visiting an art museum",
    pos: "object-[center_68%]",
  },
  {
    src: "/images/self-photo-6.jpg",
    alt: "Hiking in the Tirolean Alps",
    pos: "object-[center_35%]",
  },
];

export default function AboutGallery() {
  const [activeIndex, setActiveIndex] = useState<number | null>(null);

  useEffect(() => {
    if (activeIndex === null) return;
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") setActiveIndex(null);
      if (e.key === "ArrowRight") {
        setActiveIndex((i) => (i === null ? null : (i + 1) % photos.length));
      }
      if (e.key === "ArrowLeft") {
        setActiveIndex((i) => (i === null ? null : (i - 1 + photos.length) % photos.length));
      }
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [activeIndex]);

  const activePhoto = activeIndex !== null ? photos[activeIndex] : null;

  return (
    <>
      <div className="mx-auto mt-7 grid max-w-3xl gap-4 sm:grid-cols-2">
        {photos.map((p, index) => (
          <button
            key={p.src}
            type="button"
            onClick={() => setActiveIndex(index)}
            className="group relative aspect-[3/2] overflow-hidden rounded-xl border border-[#e2ddd3] bg-white p-1.5 text-left shadow-[0_1px_3px_rgba(15,44,77,0.05)] transition-all duration-200 hover:border-[#0f2c4d]/40 hover:shadow-md focus:outline-none focus:ring-2 focus:ring-[#1d4e89]"
            aria-label={`View photo: ${p.alt}`}
          >
            <div className="relative h-full w-full overflow-hidden rounded-lg bg-[#edeae2]">
              <Image
                src={p.src}
                alt={p.alt}
                fill
                sizes="(min-width: 640px) 50vw, 100vw"
                className={`object-cover ${p.pos} transition-transform duration-300 group-hover:scale-[1.02]`}
              />
              <span className="absolute bottom-2.5 left-2.5 rounded-md bg-[#0f2c4d]/85 px-2.5 py-1 text-xs font-medium text-white backdrop-blur-[2px]">
                {p.alt}
              </span>
            </div>
          </button>
        ))}
      </div>

      {activePhoto && activeIndex !== null && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#09182b]/85 p-4"
          onClick={() => setActiveIndex(null)}
          role="dialog"
          aria-modal="true"
          aria-label={activePhoto.alt}
        >
          <div
            className="relative w-full max-w-3xl overflow-hidden rounded-xl border border-[#e2ddd3] bg-white shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="relative aspect-[4/3] w-full bg-[#0f2c4d]">
              <Image
                src={activePhoto.src}
                alt={activePhoto.alt}
                fill
                sizes="(max-width: 768px) 100vw, 768px"
                className="object-contain"
                priority
              />
            </div>
            <div className="flex items-center justify-between gap-4 border-t border-[#e2ddd3] bg-[#f6f4ef] px-5 py-3 text-sm">
              <p className="font-medium text-[#0f2c4d]">{activePhoto.alt}</p>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setActiveIndex((activeIndex - 1 + photos.length) % photos.length)}
                  className="rounded-md border border-[#d6d0c4] bg-white px-2.5 py-1 text-xs font-medium text-[#475569] hover:border-[#0f2c4d] hover:text-[#0f2c4d]"
                >
                  Prev
                </button>
                <button
                  type="button"
                  onClick={() => setActiveIndex((activeIndex + 1) % photos.length)}
                  className="rounded-md border border-[#d6d0c4] bg-white px-2.5 py-1 text-xs font-medium text-[#475569] hover:border-[#0f2c4d] hover:text-[#0f2c4d]"
                >
                  Next
                </button>
                <button
                  type="button"
                  onClick={() => setActiveIndex(null)}
                  className="rounded-md bg-[#0f2c4d] px-2.5 py-1 text-xs font-medium text-white hover:bg-[#1a3f6b]"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
