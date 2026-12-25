"use client";

import { getProductGuide } from "@/data/productGuides";
import type { ProductGuideConfig } from "@/data/productGuides";
import {
  formatDateVi,
  formatDeviceSupport,
  formatFileSizeVi,
} from "@/services/storefront.service";
import type { StorefrontProduct, SupportChannels } from "@/types/storefront";
import Image from "next/image";
import Link from "next/link";
import { useMemo, useState } from "react";

interface StorefrontHomeProps {
  products: StorefrontProduct[];
  supportChannels: SupportChannels;
  loadFailed?: boolean;
}

type PlatformFilter = "ALL" | "WINDOWS" | "ANDROID";

const HERO_TRUST_POINTS = [
  "Tải trực tiếp, không quảng cáo",
  "Giao diện tiếng Việt dễ dùng",
  "Có ảnh hướng dẫn từng bước",
] as const;

const SIMPLE_STEPS = [
  {
    step: "Bước 1",
    title: "Chọn phần mềm và bấm Tải về sử dụng",
    desc: "Chọn đúng phần mềm cho máy tính Windows hoặc điện thoại Android ngay phía trên và tải bộ cài trực tiếp về máy.",
  },
  {
    step: "Bước 2",
    title: "Cài đặt và mở lên dùng ngay",
    desc: "Mở tệp vừa tải để cài đặt trong vài bước đơn giản, sau đó mở phần mềm lên và bắt đầu sử dụng cho công việc.",
  },
  {
    step: "Bước 3",
    title: "Cần hướng dẫn hoặc nâng cấp?",
    desc: "Xem ngay hướng dẫn chi tiết trong từng ứng dụng hoặc nhắn Zalo để đội ngũ hỗ trợ giải đáp tận tình.",
  },
] as const;

/** Khung xem trước màn hình Desktop (Windows) có chấm chuyển nhanh 3 bước ảnh thật. */
function DesktopShowcaseMedia({
  guide,
  productName,
  productSlug,
}: {
  guide: ProductGuideConfig;
  productName: string;
  productSlug: string;
}) {
  const previewSteps = guide.steps.slice(0, 3);
  const [activeIdx, setActiveIdx] = useState(1);
  const safeIdx = activeIdx < previewSteps.length ? activeIdx : 0;
  const activeStep = previewSteps[safeIdx] ?? guide.steps[0];

  if (!activeStep) return null;

  return (
    <div className="rounded-2xl border border-emerald-100 bg-[#f0fdf4]/80 p-3 sm:p-5">
      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
        <div className="flex items-center justify-between border-b border-slate-200 bg-slate-100/90 px-3.5 py-2">
          <div className="flex items-center gap-1.5" aria-hidden="true">
            <span className="h-2.5 w-2.5 rounded-full bg-slate-300" />
            <span className="h-2.5 w-2.5 rounded-full bg-slate-300" />
            <span className="h-2.5 w-2.5 rounded-full bg-[#10b981]" />
          </div>
          <span className="truncate px-2 text-xs font-semibold text-slate-600">
            {guide.windowLabel || productName}
          </span>
          <span className="shrink-0 text-[11px] font-semibold text-[#059669]">
            Bước {activeStep.step}/{previewSteps.length}
          </span>
        </div>

        <Link
          href={`/san-pham/${productSlug}#anh-huong-dan`}
          className="block focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#059669]"
        >
          <div className="relative aspect-[16/9] w-full bg-slate-50">
            <Image
              src={activeStep.image}
              alt={activeStep.alt}
              fill
              unoptimized
              sizes="(max-width: 1024px) 100vw, 56vw"
              className="object-contain object-top"
            />
          </div>
        </Link>
      </div>

      {/* Thanh chọn ảnh bước 1 - 3 */}
      <div className="mt-3.5 flex flex-col gap-2.5 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-xs font-medium text-slate-700">
          <span className="font-bold text-[#059669]">
            Bước {activeStep.step}:
          </span>{" "}
          {activeStep.title}
        </p>

        {previewSteps.length > 1 && (
          <div
            className="flex shrink-0 items-center gap-2"
            role="group"
            aria-label={`Chọn ảnh xem trước ${productName}`}
          >
            {previewSteps.map((step, idx) => {
              const selected = idx === safeIdx;
              return (
                <button
                  key={step.image}
                  type="button"
                  onClick={() => setActiveIdx(idx)}
                  aria-label={`Xem bước ${step.step}: ${step.title}`}
                  aria-pressed={selected}
                  className={`inline-flex h-7 items-center gap-1.5 rounded-full px-2.5 text-xs font-semibold transition-colors ${
                    selected
                      ? "bg-[#059669] text-white"
                      : "border border-emerald-200 bg-white text-slate-600 hover:border-[#10b981] hover:text-[#059669]"
                  }`}
                >
                  <span
                    aria-hidden="true"
                    className={`h-1.5 w-1.5 rounded-full ${
                      selected ? "bg-white" : "bg-emerald-400"
                    }`}
                  />
                  <span>B{step.step}</span>
                </button>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}

/** Khung xem trước 2 màn hình điện thoại song song (step 1 + step 2) cho ứng dụng Android. */
function AndroidDualPhoneMedia({
  guide,
  productSlug,
}: {
  guide: ProductGuideConfig;
  productSlug: string;
}) {
  const phones = guide.steps.slice(0, 2);
  if (phones.length === 0) return null;

  return (
    <div className="rounded-2xl border border-emerald-100 bg-[#f0fdf4]/80 px-4 py-6 sm:px-8 sm:py-7">
      <div className="mx-auto grid max-w-md grid-cols-2 gap-4 sm:max-w-lg sm:gap-6">
        {phones.map((step, idx) => (
          <Link
            key={step.image}
            href={`/san-pham/${productSlug}#anh-huong-dan`}
            className={`group flex flex-col items-center focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#059669] rounded-2xl ${
              idx === 1 ? "sm:translate-y-2" : ""
            }`}
          >
            <div className="w-full max-w-[210px] rounded-[28px] border-[5px] border-slate-800 bg-slate-900 p-1.5 shadow-md transition-transform duration-200 group-hover:-translate-y-0.5">
              <div
                className="mx-auto mb-1.5 h-1 w-10 rounded-full bg-slate-700"
                aria-hidden="true"
              />
              <div className="relative aspect-[9/20] w-full overflow-hidden rounded-[20px] bg-slate-950">
                <Image
                  src={step.image}
                  alt={step.alt}
                  fill
                  unoptimized
                  sizes="(max-width: 640px) 44vw, 220px"
                  className="object-contain object-top"
                />
              </div>
              <div
                className="mx-auto mt-1.5 h-1 w-14 rounded-full bg-slate-700"
                aria-hidden="true"
              />
            </div>
            <p className="mt-3 text-center text-xs font-semibold text-slate-700 group-hover:text-[#059669]">
              {step.title}
            </p>
          </Link>
        ))}
      </div>
    </div>
  );
}

/** Cụm ảnh thật sản phẩm ở Hero — thể hiện ngay cả ứng dụng Windows và điện thoại Android. */
function HeroVisualCollage() {
  const ggmapsGuide = getProductGuide("ggmaps");
  const quyHoachGuide = getProductGuide("quy-hoach");
  const copyAppGuide = getProductGuide("copy-app");

  const desktopShot = ggmapsGuide?.steps[1] ?? ggmapsGuide?.steps[0];
  const quyHoachShot = quyHoachGuide?.steps[0];
  const copyAppShot = copyAppGuide?.steps[0];

  return (
    <div className="relative mx-auto w-full max-w-xl lg:max-w-none">
      <div className="rounded-3xl border border-emerald-200/80 bg-white p-4 shadow-sm sm:p-5">
        {/* Ảnh thật phần mềm máy tính GGmaps */}
        {desktopShot && (
          <Link
            href="/san-pham/ggmaps"
            className="group block overflow-hidden rounded-2xl border border-slate-200 bg-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#059669]"
          >
            <div className="flex items-center justify-between border-b border-slate-200 bg-slate-100/90 px-3 py-1.5">
              <div className="flex items-center gap-1.5" aria-hidden="true">
                <span className="h-2 w-2 rounded-full bg-slate-300" />
                <span className="h-2 w-2 rounded-full bg-slate-300" />
                <span className="h-2 w-2 rounded-full bg-[#10b981]" />
              </div>
              <span className="text-[11px] font-semibold text-slate-600">
                GGmaps · Máy tính Windows
              </span>
              <span className="w-6" aria-hidden="true" />
            </div>
            <div className="relative aspect-[16/9] w-full bg-slate-50">
              <Image
                src={desktopShot.image}
                alt={desktopShot.alt}
                fill
                priority
                unoptimized
                sizes="(max-width: 1024px) 95vw, 540px"
                className="object-contain object-top transition-transform duration-300 group-hover:scale-[1.01]"
              />
            </div>
          </Link>
        )}

        {/* Hai thẻ xem trước thật của Quy Hoạch và Copy App trên Android */}
        {(quyHoachShot || copyAppShot) && (
          <div className="mt-4 grid grid-cols-2 gap-3 sm:gap-4">
            {quyHoachShot && (
              <Link
                href="/san-pham/quy-hoach"
                className="group flex items-center gap-3 rounded-2xl border border-emerald-100 bg-[#f0fdf4] p-2.5 transition-colors hover:border-[#10b981] sm:p-3"
              >
                <div className="w-14 shrink-0 rounded-[14px] border-[3px] border-slate-800 bg-slate-900 p-0.5 sm:w-16">
                  <div className="relative aspect-[9/20] w-full overflow-hidden rounded-[10px] bg-slate-950">
                    <Image
                      src={quyHoachShot.image}
                      alt={quyHoachShot.alt}
                      fill
                      unoptimized
                      sizes="72px"
                      className="object-cover object-top"
                    />
                  </div>
                </div>
                <div className="min-w-0">
                  <span className="inline-block rounded-full bg-white px-2 py-0.5 text-[10px] font-semibold text-[#059669]">
                    Android
                  </span>
                  <p className="mt-1 truncate text-sm font-bold text-slate-900 group-hover:text-[#059669]">
                    Quy Hoạch
                  </p>
                  <p className="mt-0.5 line-clamp-2 text-xs leading-4 text-slate-600">
                    Bản đồ quy hoạch & chi tiết thửa đất
                  </p>
                </div>
              </Link>
            )}

            {copyAppShot && (
              <Link
                href="/san-pham/copy-app"
                className="group flex items-center gap-3 rounded-2xl border border-emerald-100 bg-[#f0fdf4] p-2.5 transition-colors hover:border-[#10b981] sm:p-3"
              >
                <div className="w-14 shrink-0 rounded-[14px] border-[3px] border-slate-800 bg-slate-900 p-0.5 sm:w-16">
                  <div className="relative aspect-[9/20] w-full overflow-hidden rounded-[10px] bg-slate-950">
                    <Image
                      src={copyAppShot.image}
                      alt={copyAppShot.alt}
                      fill
                      unoptimized
                      sizes="72px"
                      className="object-cover object-top"
                    />
                  </div>
                </div>
                <div className="min-w-0">
                  <span className="inline-block rounded-full bg-white px-2 py-0.5 text-[10px] font-semibold text-[#059669]">
                    Android
                  </span>
                  <p className="mt-1 truncate text-sm font-bold text-slate-900 group-hover:text-[#059669]">
                    Copy App
                  </p>
                  <p className="mt-0.5 line-clamp-2 text-xs leading-4 text-slate-600">
                    Nhân bản ứng dụng, dùng nhiều tài khoản
                  </p>
                </div>
              </Link>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

/** Mặt tiền Storefront đa sản phẩm — trực quan bằng ảnh chụp thật, ngôn ngữ đời thường, Xanh Lá Ngọc #059669. */
export default function StorefrontHome({
  products,
  supportChannels,
  loadFailed = false,
}: StorefrontHomeProps) {
  const [platformFilter, setPlatformFilter] = useState<PlatformFilter>("ALL");

  const filteredProducts = useMemo(() => {
    if (platformFilter === "ALL") return products;
    return products.filter(
      (p) => (p.platform || "").toUpperCase() === platformFilter,
    );
  }, [products, platformFilter]);

  const hasSupport = Boolean(
    supportChannels.hotline ||
      supportChannels.email ||
      supportChannels.zalo_link,
  );

  return (
    <>
      {/* Hero sáng, trực quan với cụm ảnh chụp thật của các phần mềm */}
      <section className="border-b border-emerald-100 bg-[#f0fdf4]">
        <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8 lg:py-20">
          <div className="grid items-center gap-10 lg:grid-cols-12 lg:gap-12">
            <div className="lg:col-span-6">
              <p className="inline-flex rounded-full border border-emerald-200 bg-white px-3.5 py-1 text-xs font-semibold text-[#059669]">
                Bộ phần mềm hỗ trợ công việc thực tế
              </p>
              <h1 className="mt-4 text-3xl font-extrabold tracking-tight text-slate-900 sm:text-5xl sm:leading-[1.14]">
                Phần mềm tiện ích dễ dùng cho công việc hằng ngày
              </h1>
              <p className="mt-5 text-base leading-7 text-slate-600 sm:text-lg">
                Tải trực tiếp, cài nhanh trên máy tính Windows và điện thoại
                Android. Có ảnh hướng dẫn từng bước và hỗ trợ tận tình.
              </p>

              <div className="mt-8 flex flex-wrap gap-3">
                <a
                  href="#san-pham"
                  className="inline-flex min-h-12 items-center justify-center rounded-xl bg-[#059669] px-6 text-sm font-semibold text-white transition-colors hover:bg-[#047857] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#10b981] focus-visible:ring-offset-2"
                >
                  Tải phần mềm
                </a>
                <a
                  href="#huong-dan"
                  className="inline-flex min-h-12 items-center justify-center rounded-xl border border-[#10b981] bg-white px-6 text-sm font-semibold text-[#059669] transition-colors hover:bg-[#ecfdf5] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#10b981] focus-visible:ring-offset-2"
                >
                  Xem hướng dẫn chi tiết
                </a>
              </div>

              <ul className="mt-8 flex flex-wrap gap-x-5 gap-y-2 text-xs font-medium text-slate-600 sm:text-sm">
                {HERO_TRUST_POINTS.map((point) => (
                  <li key={point} className="inline-flex items-center gap-1.5">
                    <span
                      aria-hidden="true"
                      className="inline-flex h-4 w-4 items-center justify-center rounded-full bg-[#ecfdf5] text-[#059669]"
                    >
                      <svg
                        viewBox="0 0 20 20"
                        className="h-3 w-3"
                        fill="currentColor"
                      >
                        <path
                          fillRule="evenodd"
                          d="M16.704 5.29a1 1 0 0 1 .006 1.414l-7.25 7.312a1 1 0 0 1-1.42 0L3.29 9.266a1 1 0 1 1 1.414-1.414l4.046 4.045 6.54-6.595a1 1 0 0 1 1.414-.012Z"
                          clipRule="evenodd"
                        />
                      </svg>
                    </span>
                    <span>{point}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="lg:col-span-6">
              <HeroVisualCollage />
            </div>
          </div>
        </div>
      </section>

      {/* Danh mục phần mềm — bố cục 2 cột xen kẽ trái/phải với ảnh chụp thực tế */}
      <section id="san-pham" className="scroll-mt-20 bg-white py-16 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
            <div className="max-w-2xl">
              <p className="text-sm font-semibold text-[#059669]">
                Danh mục phần mềm
              </p>
              <h2 className="mt-1.5 text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
                Xem giao diện thật và tải đúng phần mềm bạn cần
              </h2>
              <p className="mt-2 text-sm leading-6 text-slate-600">
                Mỗi phần mềm đều có ảnh chụp màn hình thực tế, thông tin phiên
                bản rõ ràng và hướng dẫn chi tiết từng bước.
              </p>
            </div>

            <div
              role="tablist"
              aria-label="Lọc theo thiết bị"
              className="inline-flex rounded-xl border border-emerald-200 bg-[#f0fdf4] p-1"
            >
              {(
                [
                  { id: "ALL", label: "Tất cả" },
                  { id: "WINDOWS", label: "Máy tính Windows" },
                  { id: "ANDROID", label: "Điện thoại Android" },
                ] as const
              ).map((tab) => {
                const active = platformFilter === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => setPlatformFilter(tab.id)}
                    className={`rounded-lg px-3.5 py-2 text-xs font-semibold transition-colors sm:text-sm ${
                      active
                        ? "bg-[#059669] text-white"
                        : "text-slate-600 hover:text-slate-900"
                    }`}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </div>
          </div>

          {loadFailed ? (
            <div className="mt-10 rounded-2xl border border-slate-200 bg-[#f0fdf4] px-6 py-12 text-center text-sm text-slate-600">
              Chưa thể tải danh sách phần mềm lúc này. Vui lòng tải lại trang sau
              ít phút.
            </div>
          ) : filteredProducts.length === 0 ? (
            <div className="mt-10 rounded-2xl border border-dashed border-emerald-200 bg-[#f0fdf4] px-6 py-12 text-center text-sm text-slate-600">
              Chưa có phần mềm nào trong mục này.
            </div>
          ) : (
            <div className="mt-10 space-y-8 sm:space-y-10">
              {filteredProducts.map((product, index) => {
                const release = product.latest_release;
                const deviceSupport = formatDeviceSupport(
                  product.platform,
                  release?.supported_os_text || product.supported_os_text,
                );
                const guide = getProductGuide(product.slug);
                const displayName = guide?.displayName || product.name;
                const tagline = guide?.everydayTagline || product.tagline;
                const isDesktop =
                  guide?.frame === "desktop" ||
                  (product.platform || "").toUpperCase() === "WINDOWS";
                const mediaOnRight = index % 2 === 1;

                return (
                  <article
                    key={product.slug}
                    className="rounded-3xl border border-slate-200 bg-white p-5 transition-colors hover:border-[#10b981] sm:p-8 lg:p-10"
                  >
                    <div className="grid items-center gap-8 lg:grid-cols-12 lg:gap-10">
                      {/* Cột ảnh chụp thực tế (7/12) */}
                      <div
                        className={`lg:col-span-7 ${
                          mediaOnRight ? "lg:order-2" : "lg:order-1"
                        }`}
                      >
                        {guide ? (
                          isDesktop ? (
                            <DesktopShowcaseMedia
                              guide={guide}
                              productName={displayName}
                              productSlug={product.slug}
                            />
                          ) : (
                            <AndroidDualPhoneMedia
                              guide={guide}
                              productSlug={product.slug}
                            />
                          )
                        ) : (
                          <div className="flex aspect-[16/9] items-center justify-center rounded-2xl border border-emerald-100 bg-[#f0fdf4] p-8 text-center">
                            <div>
                              <span className="inline-flex rounded-full bg-white px-3 py-1 text-xs font-semibold text-[#059669]">
                                {deviceSupport}
                              </span>
                              <p className="mt-3 text-xl font-extrabold text-slate-900">
                                {displayName}
                              </p>
                            </div>
                          </div>
                        )}
                      </div>

                      {/* Cột nội dung đời thường + 2 nút hành động (5/12) */}
                      <div
                        className={`flex flex-col lg:col-span-5 ${
                          mediaOnRight ? "lg:order-1" : "lg:order-2"
                        }`}
                      >
                        <div>
                          <span className="inline-flex rounded-full bg-[#ecfdf5] px-3 py-1 text-xs font-semibold text-[#059669]">
                            {deviceSupport}
                          </span>
                        </div>

                        <h3 className="mt-4 text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
                          {displayName}
                        </h3>

                        {tagline && (
                          <p className="mt-2.5 text-sm font-medium leading-6 text-slate-700 sm:text-base">
                            {tagline}
                          </p>
                        )}

                        {guide?.highlights ? (
                          <ul className="mt-5 space-y-2.5 text-sm leading-6 text-slate-600">
                            {guide.highlights.map((bullet) => (
                              <li
                                key={bullet}
                                className="flex items-start gap-2.5"
                              >
                                <span
                                  aria-hidden="true"
                                  className="mt-1 inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#ecfdf5] text-[#059669]"
                                >
                                  <svg
                                    viewBox="0 0 20 20"
                                    className="h-3.5 w-3.5"
                                    fill="currentColor"
                                  >
                                    <path
                                      fillRule="evenodd"
                                      d="M16.704 5.29a1 1 0 0 1 .006 1.414l-7.25 7.312a1 1 0 0 1-1.42 0L3.29 9.266a1 1 0 1 1 1.414-1.414l4.046 4.045 6.54-6.595a1 1 0 0 1 1.414-.012Z"
                                      clipRule="evenodd"
                                    />
                                  </svg>
                                </span>
                                <span>{bullet}</span>
                              </li>
                            ))}
                          </ul>
                        ) : (
                          product.description && (
                            <p className="mt-4 text-sm leading-6 text-slate-600">
                              {product.description}
                            </p>
                          )
                        )}

                        {product.legal_disclaimer && (
                          <p className="mt-4 rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-xs leading-5 text-slate-600">
                            Lưu ý: {product.legal_disclaimer}
                          </p>
                        )}

                        {/* Dải thông tin phiên bản gọn một dòng */}
                        <div className="mt-5 flex flex-wrap items-center gap-x-2.5 gap-y-1 rounded-xl border border-emerald-100 bg-[#f0fdf4] px-3.5 py-2.5 text-xs text-slate-600">
                          <span>
                            Phiên bản{" "}
                            <strong className="text-slate-900">
                              {release?.version || "Đang cập nhật"}
                            </strong>
                          </span>
                          <span aria-hidden="true" className="text-emerald-300">
                            ·
                          </span>
                          <span>
                            Dung lượng{" "}
                            <strong className="text-slate-900">
                              {formatFileSizeVi(release?.file_size_bytes)}
                            </strong>
                          </span>
                          <span aria-hidden="true" className="text-emerald-300">
                            ·
                          </span>
                          <span>
                            Cập nhật{" "}
                            <strong className="text-slate-900">
                              {formatDateVi(release?.updated_at)}
                            </strong>
                          </span>
                        </div>

                        {/* Đúng 2 nút hành động rõ ràng */}
                        <div className="mt-6 flex flex-col gap-2.5 sm:flex-row">
                          {release ? (
                            <a
                              href={release.download_url || `/dl/${product.slug}`}
                              className="inline-flex min-h-12 flex-1 items-center justify-center rounded-xl bg-[#059669] px-5 text-sm font-semibold text-white transition-colors hover:bg-[#047857] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#10b981] focus-visible:ring-offset-2"
                            >
                              Tải về sử dụng
                            </a>
                          ) : (
                            <span className="inline-flex min-h-12 flex-1 cursor-not-allowed items-center justify-center rounded-xl bg-slate-100 px-5 text-sm font-semibold text-slate-400">
                              Đang cập nhật bộ cài
                            </span>
                          )}

                          <Link
                            href={`/san-pham/${product.slug}`}
                            className="inline-flex min-h-12 flex-1 items-center justify-center rounded-xl border border-[#059669] bg-white px-5 text-sm font-semibold text-[#059669] transition-colors hover:bg-[#ecfdf5] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#10b981] focus-visible:ring-offset-2"
                          >
                            Xem hướng dẫn chi tiết
                          </Link>
                        </div>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </div>
      </section>

      {/* 3 bước đơn giản & dải hỗ trợ trực tiếp */}
      <section
        id="huong-dan"
        className="scroll-mt-20 border-t border-emerald-100 bg-[#f0fdf4] py-16 sm:py-20"
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl">
            <p className="text-sm font-semibold text-[#059669]">
              Hướng dẫn bắt đầu
            </p>
            <h2 className="mt-1.5 text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
              Cài đặt và sử dụng trong 3 bước đơn giản
            </h2>
          </div>

          <div className="mt-8 grid gap-6 md:grid-cols-3">
            {SIMPLE_STEPS.map((item) => (
              <div
                key={item.step}
                className="rounded-2xl border border-emerald-200/80 bg-white p-6"
              >
                <span className="inline-block rounded-lg bg-[#ecfdf5] px-2.5 py-1 text-xs font-bold text-[#059669]">
                  {item.step}
                </span>
                <h3 className="mt-3 text-lg font-bold text-slate-900">
                  {item.title}
                </h3>
                <p className="mt-2 text-sm leading-6 text-slate-600">
                  {item.desc}
                </p>
              </div>
            ))}
          </div>

          <div
            id="ho-tro"
            className="mt-12 scroll-mt-24 flex flex-col items-start justify-between gap-4 rounded-2xl border border-emerald-200 bg-white p-6 sm:flex-row sm:items-center sm:p-8"
          >
            <div className="max-w-2xl">
              <h3 className="text-lg font-bold text-slate-900">
                Cần hướng dẫn cài đặt hoặc hỗ trợ trong quá trình sử dụng?
              </h3>
              <p className="mt-1 text-sm leading-6 text-slate-600">
                Đội ngũ hỗ trợ luôn sẵn sàng giải đáp trực tiếp từng bước
                {supportChannels.working_hours
                  ? ` (${supportChannels.working_hours})`
                  : ""}
                .
              </p>
            </div>

            {hasSupport && (
              <div className="flex flex-wrap gap-3">
                {supportChannels.zalo_link && (
                  <a
                    href={supportChannels.zalo_link}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex min-h-11 items-center justify-center rounded-xl bg-[#059669] px-5 text-sm font-semibold text-white transition-colors hover:bg-[#047857]"
                  >
                    Nhắn tin Zalo
                  </a>
                )}
                {supportChannels.hotline && (
                  <a
                    href={`tel:${supportChannels.hotline.replace(/\s+/g, "")}`}
                    className="inline-flex min-h-11 items-center justify-center rounded-xl border border-[#059669] bg-white px-5 text-sm font-semibold text-[#059669] transition-colors hover:bg-[#ecfdf5]"
                  >
                    Gọi {supportChannels.hotline}
                  </a>
                )}
                {!supportChannels.zalo_link &&
                  !supportChannels.hotline &&
                  supportChannels.email && (
                    <a
                      href={`mailto:${supportChannels.email}`}
                      className="inline-flex min-h-11 items-center justify-center rounded-xl bg-[#059669] px-5 text-sm font-semibold text-white transition-colors hover:bg-[#047857]"
                    >
                      Gửi email hỗ trợ
                    </a>
                  )}
              </div>
            )}
          </div>
        </div>
      </section>
    </>
  );
}
