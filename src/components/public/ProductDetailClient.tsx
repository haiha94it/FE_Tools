"use client";

import ProductGuideGallery from "@/components/public/ProductGuideGallery";
import { getProductGuide } from "@/data/productGuides";
import {
  formatDateVi,
  formatDeviceSupport,
  formatFileSizeVi,
} from "@/services/storefront.service";
import type { StorefrontProduct, SupportChannels } from "@/types/storefront";
import Link from "next/link";

interface ProductDetailClientProps {
  product: StorefrontProduct;
  supportChannels?: SupportChannels;
}

/** Trang chi tiết sản phẩm — thông tin đời thường, nút tải trực tiếp, ảnh hướng dẫn thực tế và hỗ trợ Zalo. */
export default function ProductDetailClient({
  product,
  supportChannels = {},
}: ProductDetailClientProps) {
  const release = product.latest_release;
  const deviceSupport = formatDeviceSupport(
    product.platform,
    release?.supported_os_text || product.supported_os_text,
  );
  const isAndroid = (product.platform || "").toUpperCase() === "ANDROID";
  const guide = getProductGuide(product.slug);
  const displayName = guide?.displayName || product.name;
  const tagline = guide?.everydayTagline || product.tagline;

  const installSteps = isAndroid
    ? [
        "Bấm nút Tải về sử dụng để tải tệp cài đặt trực tiếp về điện thoại Android.",
        "Mở tệp vừa tải trong mục Tệp đã tải xuống và cho phép cài đặt ứng dụng khi điện thoại hỏi.",
        `Mở ${displayName}, đăng nhập bằng số điện thoại để bắt đầu sử dụng. Cần hỗ trợ thêm, xem hướng dẫn trong ứng dụng hoặc nhắn Zalo.`,
      ]
    : [
        "Bấm nút Tải về sử dụng để tải trực tiếp bộ cài về máy tính Windows.",
        "Giải nén thư mục vừa tải (nếu là tệp nén) rồi mở tệp chạy chương trình.",
        `Mở ${displayName}, nhập số điện thoại để bắt đầu sử dụng. Cần hỗ trợ cài đặt hoặc nâng cấp, nhắn ngay qua Zalo.`,
      ];

  const hasSupport = Boolean(
    supportChannels.hotline ||
      supportChannels.zalo_link ||
      supportChannels.email,
  );

  return (
    <>
      {/* Phần tổng quan sản phẩm + khung tải trực tiếp */}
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
            <span className="text-slate-800">{displayName}</span>
          </nav>

          <div className="mt-6 grid gap-8 lg:grid-cols-12 lg:items-start">
            <div className="space-y-4 lg:col-span-7">
              <div className="flex flex-wrap items-center gap-2.5">
                <span className="inline-flex rounded-full bg-[#ecfdf5] px-3 py-1 text-xs font-semibold text-[#059669] ring-1 ring-emerald-200/80">
                  {deviceSupport}
                </span>
              </div>

              <h1 className="text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">
                {displayName}
              </h1>
              {tagline && (
                <p className="text-base font-medium leading-7 text-slate-700">
                  {tagline}
                </p>
              )}

              {guide?.highlights ? (
                <ul className="space-y-2.5 pt-1 text-sm leading-6 text-slate-700">
                  {guide.highlights.map((item) => (
                    <li key={item} className="flex items-start gap-2.5">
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
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              ) : (
                product.description && (
                  <p className="text-base leading-7 text-slate-600">
                    {product.description}
                  </p>
                )
              )}

              {product.legal_disclaimer && (
                <div className="rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm leading-6 text-slate-600">
                  <strong className="text-slate-900">Lưu ý sử dụng: </strong>
                  {product.legal_disclaimer}
                </div>
              )}
            </div>

            {/* Khung tải trực tiếp gọn gàng */}
            <div className="rounded-2xl border border-emerald-200 bg-white p-6 shadow-xs lg:col-span-5">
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
                    href={release.download_url || `/dl/${product.slug}`}
                    className="inline-flex min-h-12 w-full items-center justify-center rounded-xl bg-[#059669] px-5 text-sm font-semibold text-white transition-colors hover:bg-[#047857] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#10b981] focus-visible:ring-offset-2"
                  >
                    Tải về sử dụng
                  </a>
                ) : (
                  <div className="inline-flex min-h-12 w-full cursor-not-allowed items-center justify-center rounded-xl bg-slate-100 px-5 text-sm font-semibold text-slate-400">
                    Bộ cài đang được cập nhật
                  </div>
                )}

                {guide && (
                  <a
                    href="#anh-huong-dan"
                    className="inline-flex min-h-11 w-full items-center justify-center rounded-xl border border-emerald-200 bg-[#f0fdf4] px-5 text-sm font-semibold text-[#059669] transition-colors hover:border-[#10b981] hover:bg-[#ecfdf5]"
                  >
                    Xem ảnh hướng dẫn từng bước
                  </a>
                )}
              </div>

              <p className="mt-3 text-center text-xs text-slate-500">
                Tải trực tiếp từ máy chủ chính thức, không qua trang trung gian.
              </p>

              {product.slug === "quy-hoach" && (
                <p className="mt-2.5 rounded-xl border border-emerald-100 bg-[#f0fdf4] px-3 py-2 text-center text-xs leading-5 text-slate-600">
                  Bộ cài siêu nhẹ ({release?.file_size_bytes && release.file_size_bytes > 0 ? formatFileSizeVi(release.file_size_bytes) : "~3,3 MB"}) cài nhanh trong vài giây. Lần mở đầu tiên, ứng dụng tự tải ngầm dữ liệu bản đồ (gói thửa đất nhẹ tải trước để dùng ngay, lớp màu quy hoạch tải nền tiếp theo).
                </p>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Thư viện ảnh hướng dẫn thực tế (Desktop / Mobile + Lightbox) */}
      {guide && (
        <ProductGuideGallery guide={guide} productName={displayName} />
      )}

      {/* Hướng dẫn cài đặt nhanh & hỗ trợ Zalo */}
      <section className="border-t border-emerald-100 bg-[#f0fdf4] py-14 sm:py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl">
            <p className="text-sm font-semibold text-[#059669]">
              Bắt đầu nhanh chóng
            </p>
            <h2 className="mt-1.5 text-2xl font-extrabold tracking-tight text-slate-900">
              Hướng dẫn cài đặt {displayName}
            </h2>
          </div>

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

          <div className="mt-10 flex flex-col items-start justify-between gap-4 rounded-2xl border border-emerald-200 bg-white p-6 sm:flex-row sm:items-center sm:p-8">
            <div className="max-w-2xl">
              <h3 className="text-lg font-bold text-slate-900">
                Cần hỗ trợ cài đặt hoặc giải đáp cách dùng {displayName}?
              </h3>
              <p className="mt-1 text-sm leading-6 text-slate-600">
                Đội ngũ hỗ trợ luôn sẵn sàng hướng dẫn trực tiếp từng bước
                {supportChannels.working_hours
                  ? ` trong giờ làm việc (${supportChannels.working_hours})`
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
                    Nhắn Zalo hỗ trợ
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
