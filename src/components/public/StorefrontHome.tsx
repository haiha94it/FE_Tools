"use client";

import CheckoutModal from "@/components/public/CheckoutModal";
import {
  formatCurrencyVnd,
  formatDateVi,
  formatDeviceSupport,
  formatDurationVi,
  formatFileSizeVi,
} from "@/services/storefront.service";
import type { StorefrontProduct, SupportChannels } from "@/types/storefront";
import Link from "next/link";
import { useMemo, useState } from "react";

interface StorefrontHomeProps {
  products: StorefrontProduct[];
  supportChannels: SupportChannels;
  loadFailed?: boolean;
}

type PlatformFilter = "ALL" | "WINDOWS" | "ANDROID";

const COMMITMENTS = [
  {
    title: "Dùng thử 5 ngày mỗi máy",
    desc: "Cài đặt và trải nghiệm thực tế ngay trước khi quyết định mua bản quyền.",
  },
  {
    title: "Tải trực tiếp từ máy chủ",
    desc: "Bộ cài đặt gốc lưu trữ trực tiếp, không qua trung gian quảng cáo.",
  },
  {
    title: "Chuyển khoản VietQR nhanh",
    desc: "Thanh toán rõ ràng theo đúng giá niêm yết và kích hoạt theo số điện thoại.",
  },
  {
    title: "Hỗ trợ kỹ thuật trực tiếp",
    desc: "Hướng dẫn cài đặt, chuyển máy và xử lý vướng mắc trong quá trình sử dụng.",
  },
] as const;

const INSTALL_STEPS = [
  {
    step: "Bước 1",
    title: "Tải và cài đặt phần mềm",
    desc: "Chọn đúng phần mềm cho máy tính Windows hoặc điện thoại Android và tải bộ cài trực tiếp từ danh mục bên trên.",
  },
  {
    step: "Bước 2",
    title: "Mở ứng dụng và dùng thử 5 ngày",
    desc: "Nhập số điện thoại để bắt đầu dùng thử miễn phí trên thiết bị của bạn mà không cần thanh toán trước.",
  },
  {
    step: "Bước 3",
    title: "Mua bản quyền qua VietQR",
    desc: "Chọn gói thời hạn phù hợp, quét mã VietQR để chuyển khoản và sử dụng liên tục ngay sau khi đơn được xác nhận.",
  },
] as const;

/** Mặt tiền Storefront đa sản phẩm — phẳng, sáng, Xanh Lá Ngọc #059669, không thông số kỹ thuật rối rắm. */
export default function StorefrontHome({
  products,
  supportChannels,
  loadFailed = false,
}: StorefrontHomeProps) {
  const [platformFilter, setPlatformFilter] = useState<PlatformFilter>("ALL");
  const [pricingSlug, setPricingSlug] = useState<string>(
    products.find((p) => (p.plans?.length ?? 0) > 0)?.slug ??
      products[0]?.slug ??
      "",
  );
  const [checkoutProduct, setCheckoutProduct] =
    useState<StorefrontProduct | null>(null);
  const [checkoutPlanId, setCheckoutPlanId] = useState<number | null>(null);

  const filteredProducts = useMemo(() => {
    if (platformFilter === "ALL") return products;
    return products.filter(
      (p) => (p.platform || "").toUpperCase() === platformFilter,
    );
  }, [products, platformFilter]);

  const productsWithPlans = useMemo(
    () => products.filter((p) => (p.plans?.length ?? 0) > 0),
    [products],
  );

  const activePricingProduct =
    productsWithPlans.find((p) => p.slug === pricingSlug) ??
    productsWithPlans[0] ??
    null;

  const openCheckout = (product: StorefrontProduct, planId?: number) => {
    setCheckoutProduct(product);
    setCheckoutPlanId(planId ?? product.plans?.[0]?.id ?? null);
  };

  return (
    <>
      {/* Hero phẳng, sáng, gọn gàng */}
      <section className="border-b border-emerald-100 bg-[#f0fdf4]">
        <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 sm:py-20 lg:px-8">
          <div className="max-w-3xl">
            <p className="text-sm font-semibold text-[#059669]">
              Phần mềm công việc bản quyền chính thức
            </p>
            <h1 className="mt-3 text-3xl font-extrabold tracking-tight text-slate-900 sm:text-5xl sm:leading-[1.15]">
              Bộ phần mềm hỗ trợ công việc cho Windows và Android
            </h1>
            <p className="mt-5 text-base leading-7 text-slate-600 sm:text-lg">
              Tải bộ cài trực tiếp từ máy chủ, dùng thử 5 ngày trên thiết bị của
              bạn và mua bản quyền minh bạch qua chuyển khoản VietQR.
            </p>

            <div className="mt-8 flex flex-wrap gap-3">
              <a
                href="#san-pham"
                className="inline-flex min-h-12 items-center justify-center rounded-xl bg-[#059669] px-6 text-sm font-semibold text-white transition-colors hover:bg-[#047857] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#10b981] focus-visible:ring-offset-2"
              >
                Xem danh mục phần mềm
              </a>
              <a
                href="#bang-gia"
                className="inline-flex min-h-12 items-center justify-center rounded-xl border border-[#10b981] bg-white px-6 text-sm font-semibold text-[#059669] transition-colors hover:bg-[#ecfdf5] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#10b981] focus-visible:ring-offset-2"
              >
                Xem bảng giá bản quyền
              </a>
            </div>
          </div>

          {/* 4 cam kết dạng dải ngang */}
          <div className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {COMMITMENTS.map((item) => (
              <div
                key={item.title}
                className="rounded-xl border border-emerald-200/80 bg-white p-5"
              >
                <h2 className="text-sm font-bold text-slate-900">
                  {item.title}
                </h2>
                <p className="mt-1.5 text-sm leading-6 text-slate-600">
                  {item.desc}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Danh mục phần mềm */}
      <section id="san-pham" className="scroll-mt-20 bg-white py-16 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
            <div className="max-w-2xl">
              <p className="text-sm font-semibold text-[#059669]">
                Danh mục phần mềm
              </p>
              <h2 className="mt-1.5 text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
                Chọn phần mềm phù hợp thiết bị của bạn
              </h2>
              <p className="mt-2 text-sm leading-6 text-slate-600">
                Mỗi phần mềm đều có bản dùng thử miễn phí và thông tin phát hành
                rõ ràng trước khi tải về.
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
            <div className="mt-8 rounded-2xl border border-slate-200 bg-[#f0fdf4] px-6 py-12 text-center text-sm text-slate-600">
              Chưa thể tải danh sách phần mềm lúc này. Vui lòng tải lại trang sau
              ít phút.
            </div>
          ) : filteredProducts.length === 0 ? (
            <div className="mt-8 rounded-2xl border border-dashed border-emerald-200 bg-[#f0fdf4] px-6 py-12 text-center text-sm text-slate-600">
              Chưa có phần mềm nào trong mục này.
            </div>
          ) : (
            <div className="mt-8 grid gap-6 lg:grid-cols-3">
              {filteredProducts.map((product) => {
                const release = product.latest_release;
                const trialDays = product.default_trial_days || 5;
                const deviceSupport = formatDeviceSupport(
                  product.platform,
                  release?.supported_os_text || product.supported_os_text,
                );
                const hasPlans = (product.plans?.length ?? 0) > 0;

                return (
                  <article
                    key={product.slug}
                    className="flex flex-col rounded-2xl border border-slate-200 bg-white p-6 transition-colors hover:border-[#10b981]"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="inline-flex rounded-full bg-[#ecfdf5] px-3 py-1 text-xs font-semibold text-[#059669]">
                        {deviceSupport}
                      </span>
                      <span className="text-xs font-medium text-slate-500">
                        Dùng thử {trialDays} ngày
                      </span>
                    </div>

                    <h3 className="mt-4 text-xl font-extrabold text-slate-900">
                      {product.name}
                    </h3>
                    {product.tagline && (
                      <p className="mt-1.5 text-sm font-medium text-[#059669]">
                        {product.tagline}
                      </p>
                    )}
                    <p className="mt-3 text-sm leading-6 text-slate-600">
                      {product.description}
                    </p>

                    {product.legal_disclaimer && (
                      <p className="mt-3 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs leading-5 text-slate-600">
                        Lưu ý: {product.legal_disclaimer}
                      </p>
                    )}

                    {/* Khung thông tin tải gồm đúng 4 mục đời thường */}
                    <dl className="mt-5 grid grid-cols-2 gap-3 rounded-xl border border-emerald-100 bg-[#f0fdf4] p-4 text-xs">
                      <div>
                        <dt className="text-slate-500">Phiên bản</dt>
                        <dd className="mt-0.5 font-bold text-slate-900">
                          {release?.version || "Đang cập nhật"}
                        </dd>
                      </div>
                      <div>
                        <dt className="text-slate-500">Dung lượng</dt>
                        <dd className="mt-0.5 font-bold text-slate-900">
                          {formatFileSizeVi(release?.file_size_bytes)}
                        </dd>
                      </div>
                      <div>
                        <dt className="text-slate-500">Thiết bị hỗ trợ</dt>
                        <dd className="mt-0.5 font-bold text-slate-900">
                          {deviceSupport}
                        </dd>
                      </div>
                      <div>
                        <dt className="text-slate-500">Ngày cập nhật</dt>
                        <dd className="mt-0.5 font-bold text-slate-900">
                          {formatDateVi(release?.updated_at)}
                        </dd>
                      </div>
                    </dl>

                    <div className="mt-auto space-y-2.5 pt-5">
                      <div className="grid grid-cols-2 gap-2.5">
                        {release ? (
                          <a
                            href={`/dl/${product.slug}`}
                            className="inline-flex min-h-11 items-center justify-center rounded-xl bg-[#059669] px-3 py-2 text-center text-xs font-semibold text-white transition-colors hover:bg-[#047857] sm:text-sm"
                          >
                            Tải dùng thử ({trialDays} ngày)
                          </a>
                        ) : (
                          <span className="inline-flex min-h-11 cursor-not-allowed items-center justify-center rounded-xl bg-slate-100 px-3 py-2 text-center text-xs font-semibold text-slate-400 sm:text-sm">
                            Đang cập nhật bộ cài
                          </span>
                        )}

                        <button
                          type="button"
                          disabled={!hasPlans}
                          onClick={() => openCheckout(product)}
                          className="inline-flex min-h-11 items-center justify-center rounded-xl border border-[#059669] bg-white px-3 py-2 text-center text-xs font-semibold text-[#059669] transition-colors hover:bg-[#ecfdf5] disabled:cursor-not-allowed disabled:border-slate-200 disabled:text-slate-400 sm:text-sm"
                        >
                          Mua bản quyền
                        </button>
                      </div>

                      <div className="text-center">
                        <Link
                          href={`/san-pham/${product.slug}`}
                          className="inline-block py-1 text-xs font-semibold text-slate-600 underline underline-offset-4 transition-colors hover:text-[#059669]"
                        >
                          Xem chi tiết sản phẩm
                        </Link>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </div>
      </section>

      {/* Bảng giá theo từng phần mềm */}
      <section
        id="bang-gia"
        className="scroll-mt-20 border-y border-emerald-100 bg-[#f0fdf4] py-16 sm:py-20"
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl">
            <p className="text-sm font-semibold text-[#059669]">
              Bảng giá bản quyền
            </p>
            <h2 className="mt-1.5 text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
              Giá niêm yết rõ ràng theo từng phần mềm
            </h2>
            <p className="mt-2 text-sm leading-6 text-slate-600">
              Chọn phần mềm bạn quan tâm để xem chi tiết các gói thời hạn và thanh
              toán trực tiếp bằng VietQR.
            </p>
          </div>

          {productsWithPlans.length === 0 ? (
            <div className="mt-8 rounded-2xl border border-emerald-200 bg-white px-6 py-10 text-center text-sm text-slate-600">
              Bảng giá đang được cập nhật.
            </div>
          ) : (
            <>
              <div className="mt-7 flex flex-wrap gap-2">
                {productsWithPlans.map((product) => {
                  const active = activePricingProduct?.slug === product.slug;
                  return (
                    <button
                      key={product.slug}
                      type="button"
                      onClick={() => setPricingSlug(product.slug)}
                      className={`rounded-xl border px-4 py-2.5 text-sm font-semibold transition-colors ${
                        active
                          ? "border-[#059669] bg-[#059669] text-white"
                          : "border-emerald-200 bg-white text-slate-700 hover:border-[#10b981] hover:text-[#059669]"
                      }`}
                    >
                      {product.name}
                    </button>
                  );
                })}
              </div>

              {activePricingProduct && (
                <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                  {activePricingProduct.plans.map((plan) => (
                    <div
                      key={plan.id}
                      className="flex flex-col rounded-2xl border border-emerald-200/80 bg-white p-6"
                    >
                      <h3 className="text-lg font-bold text-slate-900">
                        {plan.name}
                      </h3>
                      <p className="mt-1 text-sm text-slate-600">
                        Thời hạn {formatDurationVi(plan.duration_days)} ·{" "}
                        {plan.device_limit || 1} thiết bị
                      </p>

                      <div className="mt-5 border-y border-slate-100 py-4">
                        <span className="text-3xl font-extrabold text-[#059669]">
                          {formatCurrencyVnd(plan.price_vnd)}
                        </span>
                      </div>

                      <p className="mt-4 text-sm leading-6 text-slate-600">
                        {plan.description?.trim() ||
                          `Sử dụng đầy đủ tính năng của ${activePricingProduct.name} trong ${formatDurationVi(plan.duration_days)} trên ${plan.device_limit || 1} thiết bị.`}
                      </p>

                      <button
                        type="button"
                        onClick={() => openCheckout(activePricingProduct, plan.id)}
                        className="mt-6 inline-flex min-h-11 w-full items-center justify-center rounded-xl bg-[#059669] px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#047857]"
                      >
                        Mua gói này
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </>
          )}
        </div>
      </section>

      {/* Quy trình 3 bước cài đặt và kích hoạt */}
      <section id="huong-dan" className="scroll-mt-20 bg-white py-16 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl">
            <p className="text-sm font-semibold text-[#059669]">
              Hướng dẫn bắt đầu
            </p>
            <h2 className="mt-1.5 text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
              Cài đặt và kích hoạt trong 3 bước đơn giản
            </h2>
          </div>

          <div className="mt-8 grid gap-6 md:grid-cols-3">
            {INSTALL_STEPS.map((item) => (
              <div
                key={item.step}
                className="rounded-2xl border border-slate-200 bg-[#f0fdf4] p-6"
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

          {(supportChannels.hotline ||
            supportChannels.email ||
            supportChannels.zalo_link) && (
            <div className="mt-12 flex flex-col items-start justify-between gap-4 rounded-2xl border border-emerald-200 bg-[#ecfdf5] p-6 sm:flex-row sm:items-center sm:p-8">
              <div className="max-w-2xl">
                <h3 className="text-lg font-bold text-slate-900">
                  Cần hỗ trợ cài đặt hoặc tư vấn gói phù hợp?
                </h3>
                <p className="mt-1 text-sm text-slate-600">
                  Đội ngũ hỗ trợ sẵn sàng hướng dẫn trực tiếp trong giờ làm việc
                  {supportChannels.working_hours
                    ? ` (${supportChannels.working_hours})`
                    : ""}
                  .
                </p>
              </div>
              <div className="flex flex-wrap gap-3">
                {supportChannels.hotline && (
                  <a
                    href={`tel:${supportChannels.hotline.replace(/\s+/g, "")}`}
                    className="inline-flex min-h-11 items-center justify-center rounded-xl bg-[#059669] px-5 text-sm font-semibold text-white transition-colors hover:bg-[#047857]"
                  >
                    Gọi {supportChannels.hotline}
                  </a>
                )}
                {supportChannels.zalo_link && (
                  <a
                    href={supportChannels.zalo_link}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex min-h-11 items-center justify-center rounded-xl border border-[#059669] bg-white px-5 text-sm font-semibold text-[#059669] transition-colors hover:bg-[#f0fdf4]"
                  >
                    Nhắn tin Zalo
                  </a>
                )}
              </div>
            </div>
          )}
        </div>
      </section>

      <CheckoutModal
        open={Boolean(checkoutProduct)}
        product={checkoutProduct}
        initialPlanId={checkoutPlanId}
        onClose={() => setCheckoutProduct(null)}
      />
    </>
  );
}
