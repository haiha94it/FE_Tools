"use client";

import CheckoutModal from "@/components/public/CheckoutModal";
import {
  formatCurrencyVnd,
  formatDateVi,
  formatDeviceSupport,
  formatDurationVi,
  formatFileSizeVi,
} from "@/services/storefront.service";
import type { StorefrontProduct } from "@/types/storefront";
import Link from "next/link";
import { useState } from "react";

interface ProductDetailClientProps {
  product: StorefrontProduct;
}

/** Trang chi tiết sản phẩm — thông tin tải đúng 4 mục đời thường, bảng giá riêng và thanh toán VietQR. */
export default function ProductDetailClient({
  product,
}: ProductDetailClientProps) {
  const [checkoutOpen, setCheckoutOpen] = useState(false);
  const [selectedPlanId, setSelectedPlanId] = useState<number | null>(
    product.plans?.[0]?.id ?? null,
  );

  const release = product.latest_release;
  const trialDays = product.default_trial_days || 5;
  const deviceSupport = formatDeviceSupport(
    product.platform,
    release?.supported_os_text || product.supported_os_text,
  );
  const isAndroid = (product.platform || "").toUpperCase() === "ANDROID";
  const hasPlans = (product.plans?.length ?? 0) > 0;

  const openBuyModal = (planId?: number) => {
    setSelectedPlanId(planId ?? product.plans?.[0]?.id ?? null);
    setCheckoutOpen(true);
  };

  const installSteps = isAndroid
    ? [
        "Bấm nút Tải dùng thử để tải tệp cài đặt trực tiếp về điện thoại Android.",
        "Mở tệp vừa tải trong mục Tệp đã tải xuống và cho phép cài đặt ứng dụng khi máy hỏi.",
        `Mở ${product.name}, nhập số điện thoại của bạn để bắt đầu dùng thử miễn phí ${trialDays} ngày.`,
      ]
    : [
        "Bấm nút Tải dùng thử để tải bộ cài đặt trực tiếp về máy tính Windows.",
        "Giải nén thư mục vừa tải (nếu là tệp nén) và mở tệp chạy chương trình.",
        `Nhập số điện thoại của bạn trên màn hình ứng dụng để dùng thử miễn phí ${trialDays} ngày.`,
      ];

  return (
    <>
      <section className="border-b border-emerald-100 bg-[#f0fdf4] py-10 sm:py-14">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <nav
            aria-label="Đường dẫn trang"
            className="text-xs font-medium text-slate-500"
          >
            <Link href="/" className="hover:text-[#059669]">
              Trang chủ
            </Link>
            <span className="mx-2">/</span>
            <Link href="/#san-pham" className="hover:text-[#059669]">
              Phần mềm
            </Link>
            <span className="mx-2">/</span>
            <span className="text-slate-800">{product.name}</span>
          </nav>

          <div className="mt-6 grid gap-8 lg:grid-cols-12 lg:items-start">
            <div className="space-y-4 lg:col-span-7">
              <div className="flex flex-wrap items-center gap-2.5">
                <span className="inline-flex rounded-full bg-[#ecfdf5] px-3 py-1 text-xs font-semibold text-[#059669]">
                  {deviceSupport}
                </span>
                <span className="text-xs font-medium text-slate-600">
                  Dùng thử miễn phí {trialDays} ngày
                </span>
              </div>

              <h1 className="text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">
                {product.name}
              </h1>
              {product.tagline && (
                <p className="text-base font-semibold text-[#059669]">
                  {product.tagline}
                </p>
              )}
              <p className="text-base leading-7 text-slate-600">
                {product.description}
              </p>

              {product.legal_disclaimer && (
                <div className="rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm leading-6 text-slate-600">
                  <strong className="text-slate-900">Lưu ý sử dụng: </strong>
                  {product.legal_disclaimer}
                </div>
              )}
            </div>

            {/* Khung tải CHỈ gồm đúng 4 mục đời thường */}
            <div className="rounded-2xl border border-emerald-200 bg-white p-6 lg:col-span-5">
              <h2 className="text-base font-bold text-slate-900">
                Thông tin bộ cài đặt
              </h2>

              <dl className="mt-4 grid grid-cols-2 gap-4 rounded-xl border border-emerald-100 bg-[#f0fdf4] p-4 text-sm">
                <div>
                  <dt className="text-xs text-slate-500">Phiên bản</dt>
                  <dd className="mt-0.5 font-bold text-slate-900">
                    {release?.version || "Đang cập nhật"}
                  </dd>
                </div>
                <div>
                  <dt className="text-xs text-slate-500">Dung lượng</dt>
                  <dd className="mt-0.5 font-bold text-slate-900">
                    {formatFileSizeVi(release?.file_size_bytes)}
                  </dd>
                </div>
                <div>
                  <dt className="text-xs text-slate-500">Thiết bị hỗ trợ</dt>
                  <dd className="mt-0.5 font-bold text-slate-900">
                    {deviceSupport}
                  </dd>
                </div>
                <div>
                  <dt className="text-xs text-slate-500">Ngày cập nhật</dt>
                  <dd className="mt-0.5 font-bold text-slate-900">
                    {formatDateVi(release?.updated_at)}
                  </dd>
                </div>
              </dl>

              <div className="mt-5 space-y-2.5">
                {release ? (
                  <a
                    href={`/dl/${product.slug}`}
                    className="inline-flex min-h-12 w-full items-center justify-center rounded-xl bg-[#059669] px-5 text-sm font-semibold text-white transition-colors hover:bg-[#047857]"
                  >
                    Tải dùng thử ({trialDays} ngày)
                  </a>
                ) : (
                  <div className="inline-flex min-h-12 w-full cursor-not-allowed items-center justify-center rounded-xl bg-slate-100 px-5 text-sm font-semibold text-slate-400">
                    Bộ cài đang được cập nhật
                  </div>
                )}

                <button
                  type="button"
                  disabled={!hasPlans}
                  onClick={() => openBuyModal()}
                  className="inline-flex min-h-12 w-full items-center justify-center rounded-xl border border-[#059669] bg-white px-5 text-sm font-semibold text-[#059669] transition-colors hover:bg-[#ecfdf5] disabled:cursor-not-allowed disabled:border-slate-200 disabled:text-slate-400"
                >
                  Mua bản quyền qua VietQR
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Bảng giá riêng cho sản phẩm */}
      <section className="bg-white py-14 sm:py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <h2 className="text-2xl font-extrabold tracking-tight text-slate-900">
            Bảng giá bản quyền {product.name}
          </h2>
          <p className="mt-2 text-sm text-slate-600">
            Thanh toán một lần theo kỳ hạn, kích hoạt nhanh theo số điện thoại
            đăng ký.
          </p>

          {!hasPlans ? (
            <div className="mt-6 rounded-2xl border border-slate-200 bg-[#f0fdf4] px-6 py-10 text-center text-sm text-slate-600">
              Các gói bản quyền cho sản phẩm này đang được cập nhật.
            </div>
          ) : (
            <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {product.plans.map((plan) => (
                <div
                  key={plan.id}
                  className="flex flex-col rounded-2xl border border-slate-200 bg-white p-6 transition-colors hover:border-[#10b981]"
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
                      `Bao gồm toàn bộ tính năng và hỗ trợ kỹ thuật trong ${formatDurationVi(plan.duration_days)}.`}
                  </p>
                  <button
                    type="button"
                    onClick={() => openBuyModal(plan.id)}
                    className="mt-6 inline-flex min-h-11 w-full items-center justify-center rounded-xl bg-[#059669] px-4 text-sm font-semibold text-white transition-colors hover:bg-[#047857]"
                  >
                    Chọn mua gói này
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Hướng dẫn cài đặt và dùng thử */}
      <section className="border-t border-emerald-100 bg-[#f0fdf4] py-14 sm:py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <h2 className="text-2xl font-extrabold tracking-tight text-slate-900">
            Hướng dẫn cài đặt và dùng thử
          </h2>
          <ol className="mt-6 grid gap-5 md:grid-cols-3">
            {installSteps.map((text, idx) => (
              <li
                key={idx}
                className="rounded-2xl border border-emerald-200/80 bg-white p-6"
              >
                <span className="inline-block rounded-lg bg-[#ecfdf5] px-2.5 py-1 text-xs font-bold text-[#059669]">
                  Bước {idx + 1}
                </span>
                <p className="mt-3 text-sm leading-6 text-slate-700">{text}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <CheckoutModal
        open={checkoutOpen}
        product={product}
        initialPlanId={selectedPlanId}
        onClose={() => setCheckoutOpen(false)}
      />
    </>
  );
}
