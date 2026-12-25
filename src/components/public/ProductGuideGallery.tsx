"use client";

import type { ProductGuideConfig } from "@/data/productGuides";
import Image from "next/image";
import { useCallback, useEffect, useState } from "react";

interface ProductGuideGalleryProps {
  guide: ProductGuideConfig;
  productName: string;
}

/** Thư viện ảnh hướng dẫn thực tế (khung Desktop / Mobile) kèm hộp thoại phóng to Lightbox. */
export default function ProductGuideGallery({
  guide,
  productName,
}: ProductGuideGalleryProps) {
  const [activeIndex, setActiveIndex] = useState<number | null>(null);
  const steps = guide.steps;
  const total = steps.length;
  const isDesktop = guide.frame === "desktop";

  const closeLightbox = useCallback(() => {
    setActiveIndex(null);
  }, []);

  const showPrev = useCallback(() => {
    setActiveIndex((current) =>
      current === null ? null : (current - 1 + total) % total,
    );
  }, [total]);

  const showNext = useCallback(() => {
    setActiveIndex((current) =>
      current === null ? null : (current + 1) % total,
    );
  }, [total]);

  // Khóa cuộn trang khi mở Lightbox và lắng nghe phím Escape / mũi tên.
  useEffect(() => {
    if (activeIndex === null) return;

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        closeLightbox();
      } else if (event.key === "ArrowLeft") {
        event.preventDefault();
        showPrev();
      } else if (event.key === "ArrowRight") {
        event.preventDefault();
        showNext();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [activeIndex, closeLightbox, showPrev, showNext]);

  if (total === 0) return null;

  const activeStep = activeIndex !== null ? steps[activeIndex] : null;

  return (
    <section
      id="anh-huong-dan"
      className="scroll-mt-20 border-t border-emerald-100 bg-white py-14 sm:py-16"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl">
          <h2 className="text-2xl font-extrabold tracking-tight text-slate-900">
            {guide.heading}
          </h2>
          <p className="mt-2 text-sm leading-6 text-slate-600">
            {guide.subtitle}
          </p>
        </div>

        <div
          className={
            isDesktop
              ? "mt-8 grid grid-cols-1 gap-6 md:grid-cols-2"
              : "mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4"
          }
        >
          {steps.map((item, idx) => (
            <article
              key={item.image}
              className="group flex min-w-0 flex-col rounded-2xl border border-slate-200 bg-[#f0fdf4]/40 p-4 transition-colors hover:border-[#10b981]"
            >
              <button
                type="button"
                onClick={() => setActiveIndex(idx)}
                aria-label={`Phóng to bước ${item.step}: ${item.title}`}
                className="w-full cursor-zoom-in text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#059669] focus-visible:ring-offset-2 rounded-2xl"
              >
                {isDesktop ? (
                  /* Khung cửa sổ phần mềm Desktop Windows */
                  <div className="w-full overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm transition-transform duration-200 group-hover:scale-[1.01]">
                    <div className="flex items-center justify-between border-b border-slate-200 bg-slate-100 px-3 py-2">
                      <div className="flex items-center gap-1.5" aria-hidden="true">
                        <span className="h-2.5 w-2.5 rounded-full bg-slate-300" />
                        <span className="h-2.5 w-2.5 rounded-full bg-slate-300" />
                        <span className="h-2.5 w-2.5 rounded-full bg-[#10b981]" />
                      </div>
                      <span className="truncate pl-2 text-[11px] font-medium text-slate-500">
                        {guide.windowLabel || productName}
                      </span>
                      <span className="w-8 shrink-0 text-right text-[10px] font-semibold text-[#059669]">
                        B{item.step}
                      </span>
                    </div>
                    <div className="relative aspect-[16/9] w-full bg-slate-50">
                      <Image
                        src={item.image}
                        alt={item.alt}
                        fill
                        unoptimized
                        sizes="(max-width: 768px) 100vw, 50vw"
                        className="object-contain object-top"
                      />
                    </div>
                  </div>
                ) : (
                  /* Khung điện thoại Mobile Android */
                  <div className="mx-auto w-full max-w-[260px] rounded-[28px] border-[6px] border-slate-800 bg-slate-900 p-1.5 shadow-sm transition-transform duration-200 group-hover:scale-[1.015] sm:max-w-[240px] lg:max-w-none">
                    <div
                      className="mx-auto mb-1.5 h-1 w-12 rounded-full bg-slate-700"
                      aria-hidden="true"
                    />
                    <div className="relative aspect-[9/20] w-full overflow-hidden rounded-[20px] bg-slate-950">
                      <Image
                        src={item.image}
                        alt={item.alt}
                        fill
                        unoptimized
                        sizes="(max-width: 640px) 260px, (max-width: 1024px) 240px, 25vw"
                        className="object-contain object-top"
                      />
                    </div>
                    <div
                      className="mx-auto mt-1.5 h-1 w-16 rounded-full bg-slate-700"
                      aria-hidden="true"
                    />
                  </div>
                )}
              </button>

              <div className="mt-4 flex flex-1 flex-col">
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex rounded-lg bg-[#ecfdf5] px-2.5 py-1 text-xs font-bold text-[#059669]">
                    Bước {item.step}
                  </span>
                  <button
                    type="button"
                    onClick={() => setActiveIndex(idx)}
                    className="text-xs font-medium text-slate-500 transition-colors hover:text-[#059669]"
                  >
                    Phóng to
                  </button>
                </div>
                <h3 className="mt-2.5 text-sm font-bold text-slate-900">
                  {item.title}
                </h3>
                <p className="mt-1 text-xs leading-5 text-slate-600 sm:text-sm sm:leading-6">
                  {item.caption}
                </p>
              </div>
            </article>
          ))}
        </div>
      </div>

      {/* Hộp thoại phóng to ảnh (Lightbox) */}
      {activeStep && activeIndex !== null && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="guide-lightbox-title"
          onClick={closeLightbox}
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 p-3 backdrop-blur-[2px] sm:p-6"
        >
          <div
            onClick={(event) => event.stopPropagation()}
            className="relative flex max-h-[92vh] w-full max-w-5xl flex-col overflow-hidden rounded-2xl border border-slate-700/60 bg-slate-900 text-white shadow-2xl"
          >
            {/* Thanh tiêu đề */}
            <div className="flex items-center justify-between gap-3 border-b border-slate-800 px-4 py-3 sm:px-5">
              <div className="min-w-0">
                <p className="text-xs font-semibold text-emerald-400">
                  Bước {activeStep.step} / {total} · {productName}
                </p>
                <h3
                  id="guide-lightbox-title"
                  className="truncate text-sm font-bold text-white sm:text-base"
                >
                  {activeStep.title}
                </h3>
              </div>
              <button
                type="button"
                onClick={closeLightbox}
                aria-label="Đóng hộp thoại phóng to"
                className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-slate-700 bg-slate-800 text-slate-200 transition-colors hover:border-emerald-500 hover:bg-slate-700 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400"
              >
                <svg
                  viewBox="0 0 24 24"
                  className="h-5 w-5"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <path d="M18 6 6 18" />
                  <path d="m6 6 12 12" />
                </svg>
              </button>
            </div>

            {/* Khu vực hiển thị ảnh + điều hướng Trước / Sau */}
            <div className="relative flex min-h-0 flex-1 items-center justify-center bg-slate-950 p-3 sm:p-5">
              {total > 1 && (
                <button
                  type="button"
                  onClick={showPrev}
                  aria-label="Xem ảnh bước trước"
                  className="absolute left-2 top-1/2 z-10 inline-flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full border border-slate-700/80 bg-slate-900/90 text-white transition-colors hover:border-emerald-500 hover:bg-slate-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400 sm:left-4"
                >
                  <svg
                    viewBox="0 0 24 24"
                    className="h-5 w-5"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                  >
                    <path d="m15 18-6-6 6-6" />
                  </svg>
                </button>
              )}

              <div
                className={
                  isDesktop
                    ? "relative h-[56vh] w-full max-w-4xl sm:h-[64vh]"
                    : "relative h-[60vh] w-full max-w-[360px] sm:h-[68vh]"
                }
              >
                <Image
                  src={activeStep.image}
                  alt={activeStep.alt}
                  fill
                  unoptimized
                  sizes="(max-width: 768px) 95vw, 1024px"
                  className="object-contain"
                />
              </div>

              {total > 1 && (
                <button
                  type="button"
                  onClick={showNext}
                  aria-label="Xem ảnh bước tiếp theo"
                  className="absolute right-2 top-1/2 z-10 inline-flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full border border-slate-700/80 bg-slate-900/90 text-white transition-colors hover:border-emerald-500 hover:bg-slate-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400 sm:right-4"
                >
                  <svg
                    viewBox="0 0 24 24"
                    className="h-5 w-5"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                  >
                    <path d="m9 18 6-6-6-6" />
                  </svg>
                </button>
              )}
            </div>

            {/* Chú thích & chỉ báo bước */}
            <div className="flex flex-col gap-3 border-t border-slate-800 bg-slate-900 px-4 py-3 sm:flex-row sm:items-center sm:justify-between sm:px-5">
              <p className="text-xs leading-5 text-slate-300 sm:text-sm">
                {activeStep.caption}
              </p>
              <div className="flex shrink-0 items-center gap-1.5">
                {steps.map((stepItem, idx) => (
                  <button
                    key={stepItem.image}
                    type="button"
                    onClick={() => setActiveIndex(idx)}
                    aria-label={`Chuyển đến bước ${stepItem.step}`}
                    aria-current={idx === activeIndex ? "true" : undefined}
                    className={`h-2 rounded-full transition-all ${
                      idx === activeIndex
                        ? "w-6 bg-emerald-400"
                        : "w-2 bg-slate-600 hover:bg-slate-400"
                    }`}
                  />
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
