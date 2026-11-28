"use client";

import { useEffect, useState } from "react";
import Image from "next/image";

type Photo = { src: string; alt: string };

export default function PhotoRow({ photos }: { photos: Photo[] }) {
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
  }, [activeIndex, photos.length]);

  const activePhoto = activeIndex !== null ? photos[activeIndex] : null;

  return (
    <>
      <div className="mt-8 grid grid-cols-2 gap-3">
        {photos.map((photo, index) => (
          <button
            key={photo.src}
            type="button"
            onClick={() => setActiveIndex(index)}
            aria-label={`View photo: ${photo.alt}`}
            className="group rounded-xl border border-[#e2ddd3] bg-white p-1.5 text-left shadow-sm transition-all duration-200 hover:border-[#0f2c4d]/40 hover:shadow-md focus:outline-none focus:ring-2 focus:ring-[#1d4e89]"
          >
            <div className="relative aspect-[4/3] w-full overflow-hidden rounded-lg bg-[#edeae2]">
              <Image
                src={photo.src}
                alt={photo.alt}
                fill
                sizes="(max-width: 768px) 50vw, 360px"
                className="object-cover transition-transform duration-300 group-hover:scale-[1.02]"
              />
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
                {photos.length > 1 && (
                  <>
                    <button
                      type="button"
                      onClick={() =>
                        setActiveIndex((activeIndex - 1 + photos.length) % photos.length)
                      }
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
                  </>
                )}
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
