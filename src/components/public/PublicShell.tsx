import BrandLogo from "@/components/common/BrandLogo";
import { LEGAL_BRAND_NAME } from "@/constants/brand";
import {
  fetchPublicConfig,
  fetchStorefrontProducts,
} from "@/services/storefront.service";
import type { PublicConfig, StorefrontProduct } from "@/types/storefront";
import Link from "next/link";
import { connection } from "next/server";

const LEGAL_POLICY_LINKS = [
  { href: "/dieu-khoan", label: "Điều khoản sử dụng" },
  { href: "/bao-mat", label: "Chính sách bảo mật" },
  { href: "/chinh-sach-thanh-toan", label: "Chính sách thanh toán" },
  { href: "/chinh-sach-giao-nhan", label: "Chính sách giao nhận" },
  { href: "/chinh-sach-hoan-tien", label: "Chính sách hoàn tiền" },
  { href: "/giai-quyet-khieu-nai", label: "Giải quyết khiếu nại" },
] as const;

interface PublicShellProps {
  children: React.ReactNode;
  initialConfig?: PublicConfig;
  initialProducts?: StorefrontProduct[];
}

/** Khung storefront công khai sáng, phẳng, tông Xanh Lá Ngọc #059669. */
export default async function PublicShell({
  children,
  initialConfig,
  initialProducts,
}: PublicShellProps) {
  await connection();

  const [config, products] = await Promise.all([
    initialConfig ? Promise.resolve(initialConfig) : fetchPublicConfig(),
    initialProducts
      ? Promise.resolve(initialProducts)
      : fetchStorefrontProducts().catch(() => [] as StorefrontProduct[]),
  ]);

  if (config.public_ui_enabled === false) {
    return <div className="min-h-screen bg-white" aria-hidden="true" />;
  }

  const legal = config.legal_info ?? {};
  const support = config.support_channels ?? {};
  const siteName = config.site_name || LEGAL_BRAND_NAME;
  const hotline = (legal.support_hotline || support.hotline || "").trim();
  const email = (legal.support_email || support.email || "").trim();
  const workingHours = (legal.working_hours || support.working_hours || "").trim();
  const zaloLink = (support.zalo_link || "").trim();
  const telegramLink = (support.telegram_link || "").trim();

  const hasLegalRows = Boolean(
    legal.legal_entity_name ||
      legal.tax_code ||
      legal.registered_address ||
      legal.legal_representative ||
      hotline ||
      email,
  );

  return (
    <div className="flex min-h-screen flex-col bg-white text-slate-900">
      <header className="sticky top-0 z-40 border-b border-emerald-100 bg-white/95 backdrop-blur">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
          <Link
            href="/"
            className="flex min-h-11 shrink-0 items-center rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600 focus-visible:ring-offset-2"
          >
            <BrandLogo variant="icon" className="size-9 object-contain sm:hidden" />
            <BrandLogo
              className="hidden h-9 w-auto object-contain sm:block"
              alt={siteName}
              priority
            />
          </Link>

          <nav
            aria-label="Điều hướng chính"
            className="hidden items-center gap-7 text-sm font-medium text-slate-600 md:flex"
          >
            <Link
              href="/#san-pham"
              className="transition-colors hover:text-[#059669]"
            >
              Phần mềm
            </Link>
            <Link
              href="/#bang-gia"
              className="transition-colors hover:text-[#059669]"
            >
              Bảng giá
            </Link>
            <Link
              href="/#huong-dan"
              className="transition-colors hover:text-[#059669]"
            >
              Hướng dẫn
            </Link>
            <Link
              href="/dieu-khoan"
              className="transition-colors hover:text-[#059669]"
            >
              Chính sách
            </Link>
          </nav>

          <div className="flex items-center gap-3">
            <Link
              href="/#san-pham"
              className="inline-flex min-h-10 items-center justify-center rounded-lg bg-[#059669] px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-[#047857] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#10b981] focus-visible:ring-offset-2"
            >
              Tải bộ cài
            </Link>
          </div>
        </div>
      </header>

      <main className="flex-1">{children}</main>

      <footer className="border-t border-emerald-100 bg-[#f0fdf4]">
        <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
          <div className="grid gap-10 md:grid-cols-12">
            {/* Cột 1: Thương hiệu & Thông tin đơn vị vận hành động */}
            <div className="space-y-4 md:col-span-5">
              <BrandLogo
                className="h-8 w-auto object-contain"
                alt={siteName}
              />
              <p className="max-w-md text-sm leading-6 text-slate-600">
                Nền tảng phần mềm tiện ích cho công việc thực tế trên máy tính
                Windows và điện thoại Android. Tải trực tiếp, dùng thử miễn phí,
                thanh toán minh bạch.
              </p>

              {hasLegalRows && (
                <dl className="space-y-1.5 border-t border-emerald-200/70 pt-4 text-xs leading-5 text-slate-600">
                  {legal.legal_entity_name && (
                    <div>
                      <dt className="inline font-semibold text-slate-800">
                        Đơn vị vận hành:{" "}
                      </dt>
                      <dd className="inline">
                        {legal.business_type
                          ? `${legal.business_type} — ${legal.legal_entity_name}`
                          : legal.legal_entity_name}
                      </dd>
                    </div>
                  )}
                  {legal.tax_code && (
                    <div>
                      <dt className="inline font-semibold text-slate-800">
                        MST / ĐKKD:{" "}
                      </dt>
                      <dd className="inline">
                        {legal.tax_code}
                        {legal.license_issue_date
                          ? ` — Cấp ngày ${legal.license_issue_date}`
                          : ""}
                        {legal.license_issue_place
                          ? ` tại ${legal.license_issue_place}`
                          : ""}
                      </dd>
                    </div>
                  )}
                  {legal.legal_representative && (
                    <div>
                      <dt className="inline font-semibold text-slate-800">
                        Người đại diện:{" "}
                      </dt>
                      <dd className="inline">{legal.legal_representative}</dd>
                    </div>
                  )}
                  {legal.registered_address && (
                    <div>
                      <dt className="inline font-semibold text-slate-800">
                        Địa chỉ:{" "}
                      </dt>
                      <dd className="inline">{legal.registered_address}</dd>
                    </div>
                  )}
                  {hotline && (
                    <div>
                      <dt className="inline font-semibold text-slate-800">
                        Hotline hỗ trợ:{" "}
                      </dt>
                      <dd className="inline">
                        <a
                          href={`tel:${hotline.replace(/\s+/g, "")}`}
                          className="font-medium text-[#059669] hover:underline"
                        >
                          {hotline}
                        </a>
                      </dd>
                    </div>
                  )}
                  {email && (
                    <div>
                      <dt className="inline font-semibold text-slate-800">
                        Email:{" "}
                      </dt>
                      <dd className="inline">
                        <a
                          href={`mailto:${email}`}
                          className="font-medium text-[#059669] hover:underline"
                        >
                          {email}
                        </a>
                      </dd>
                    </div>
                  )}
                  {workingHours && (
                    <div>
                      <dt className="inline font-semibold text-slate-800">
                        Giờ hỗ trợ:{" "}
                      </dt>
                      <dd className="inline">{workingHours}</dd>
                    </div>
                  )}
                </dl>
              )}

              {(zaloLink || telegramLink) && (
                <div className="flex flex-wrap gap-3 pt-1 text-xs font-semibold">
                  {zaloLink && (
                    <a
                      href={zaloLink}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center rounded-md border border-emerald-200 bg-white px-3 py-1.5 text-[#059669] transition-colors hover:bg-[#ecfdf5]"
                    >
                      Hỗ trợ qua Zalo
                    </a>
                  )}
                  {telegramLink && (
                    <a
                      href={telegramLink}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center rounded-md border border-emerald-200 bg-white px-3 py-1.5 text-[#059669] transition-colors hover:bg-[#ecfdf5]"
                    >
                      Hỗ trợ qua Telegram
                    </a>
                  )}
                </div>
              )}

              {/* Huy hiệu Bộ Công Thương: CHỈ hiển thị khi moit_badge_visible === true */}
              {config.moit_badge_visible === true && legal.moit_verify_url && (
                <div className="pt-2">
                  <a
                    href={legal.moit_verify_url}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-3 rounded-lg border border-emerald-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-800 transition-colors hover:border-[#059669]"
                  >
                    {legal.moit_badge_image_url ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={legal.moit_badge_image_url}
                        alt="Đã thông báo Bộ Công Thương"
                        className="h-9 w-auto object-contain"
                      />
                    ) : (
                      <span>Đã thông báo Bộ Công Thương</span>
                    )}
                  </a>
                </div>
              )}
            </div>

            {/* Cột 2: Sản phẩm động */}
            <div className="md:col-span-3">
              <h2 className="text-sm font-bold text-slate-900">Phần mềm</h2>
              <ul className="mt-4 space-y-2.5 text-sm text-slate-600">
                {products.length > 0 ? (
                  products.map((product) => (
                    <li key={product.slug}>
                      <Link
                        href={`/san-pham/${product.slug}`}
                        className="transition-colors hover:text-[#059669]"
                      >
                        {product.name}
                      </Link>
                    </li>
                  ))
                ) : (
                  <li>
                    <Link
                      href="/#san-pham"
                      className="transition-colors hover:text-[#059669]"
                    >
                      Danh mục phần mềm
                    </Link>
                  </li>
                )}
              </ul>
            </div>

            {/* Cột 3: Đủ 6 chính sách pháp lý */}
            <div className="md:col-span-4">
              <h2 className="text-sm font-bold text-slate-900">
                Chính sách và pháp lý
              </h2>
              <ul className="mt-4 grid gap-2.5 text-sm text-slate-600 sm:grid-cols-2 md:grid-cols-1">
                {LEGAL_POLICY_LINKS.map((item) => (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      className="transition-colors hover:text-[#059669]"
                    >
                      {item.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <div className="mt-10 flex flex-col gap-2 border-t border-emerald-200/70 pt-6 text-xs text-slate-500 sm:flex-row sm:items-center sm:justify-between">
            <p>
              © {new Date().getFullYear()} {siteName}. Bảo lưu mọi quyền.
            </p>
            <p>Tải phần mềm trực tiếp từ hệ thống máy chủ chính thức.</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
