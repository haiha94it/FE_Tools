import PublicShell from "@/components/public/PublicShell";
import { LEGAL_BRAND_NAME } from "@/constants/brand";
import { fetchPublicConfig } from "@/services/storefront.service";
import type { PublicConfig } from "@/types/storefront";
import Link from "next/link";

const POLICY_NAV = [
  { href: "/dieu-khoan", label: "Điều khoản sử dụng" },
  { href: "/bao-mat", label: "Chính sách bảo mật" },
  { href: "/chinh-sach-thanh-toan", label: "Chính sách thanh toán" },
  { href: "/chinh-sach-giao-nhan", label: "Chính sách giao nhận" },
  { href: "/chinh-sach-hoan-tien", label: "Chính sách hoàn tiền" },
  { href: "/giai-quyet-khieu-nai", label: "Giải quyết khiếu nại" },
] as const;

interface LegalPageLayoutProps {
  title: string;
  updatedAt?: string;
  currentPath: string;
  children: (ctx: {
    config: PublicConfig;
    siteName: string;
    entityName: string;
    hotline: string;
    email: string;
    address: string;
    workingHours: string;
  }) => React.ReactNode;
}

/** Khung chuẩn dùng chung cho 6 trang pháp lý — thông tin đơn vị vận hành lấy động từ API. */
export default async function LegalPageLayout({
  title,
  updatedAt = "21/12/2026",
  currentPath,
  children,
}: LegalPageLayoutProps) {
  const config = await fetchPublicConfig();
  const legal = config.legal_info ?? {};
  const support = config.support_channels ?? {};

  const siteName = config.site_name || LEGAL_BRAND_NAME;
  const entityName = (legal.legal_entity_name || siteName).trim();
  const hotline = (legal.support_hotline || support.hotline || "").trim();
  const email = (legal.support_email || support.email || "").trim();
  const address = (legal.registered_address || "").trim();
  const workingHours = (legal.working_hours || support.working_hours || "").trim();

  return (
    <PublicShell initialConfig={config}>
      <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8">
        <nav
          aria-label="Danh mục chính sách"
          className="mb-8 flex flex-wrap gap-2 border-b border-emerald-100 pb-5"
        >
          {POLICY_NAV.map((item) => {
            const active = item.href === currentPath;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
                  active
                    ? "bg-[#059669] text-white"
                    : "border border-emerald-200 bg-[#f0fdf4] text-slate-700 hover:border-[#10b981] hover:text-[#059669]"
                }`}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        <header className="border-b border-slate-200 pb-6">
          <h1 className="text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">
            {title}
          </h1>
          <p className="mt-2 text-sm text-slate-500">
            Cập nhật lần cuối: {updatedAt}
          </p>
        </header>

        <div className="mt-8 space-y-8 text-sm leading-7 text-slate-700 sm:text-base sm:leading-7">
          {children({
            config,
            siteName,
            entityName,
            hotline,
            email,
            address,
            workingHours,
          })}

          <section className="rounded-2xl border border-emerald-200 bg-[#f0fdf4] p-6">
            <h2 className="text-lg font-bold text-slate-900">
              Thông tin liên hệ đơn vị vận hành
            </h2>
            <dl className="mt-3 space-y-1.5 text-sm text-slate-700">
              <div>
                <dt className="inline font-semibold text-slate-900">
                  Đơn vị vận hành:{" "}
                </dt>
                <dd className="inline">{entityName}</dd>
              </div>
              {legal.tax_code && (
                <div>
                  <dt className="inline font-semibold text-slate-900">
                    Mã số thuế / ĐKKD:{" "}
                  </dt>
                  <dd className="inline">
                    {legal.tax_code}
                    {legal.license_issue_date
                      ? ` (Cấp ngày ${legal.license_issue_date}`
                      : ""}
                    {legal.license_issue_place
                      ? ` tại ${legal.license_issue_place})`
                      : legal.license_issue_date
                        ? ")"
                        : ""}
                  </dd>
                </div>
              )}
              {legal.legal_representative && (
                <div>
                  <dt className="inline font-semibold text-slate-900">
                    Người đại diện:{" "}
                  </dt>
                  <dd className="inline">{legal.legal_representative}</dd>
                </div>
              )}
              {address && (
                <div>
                  <dt className="inline font-semibold text-slate-900">
                    Địa chỉ:{" "}
                  </dt>
                  <dd className="inline">{address}</dd>
                </div>
              )}
              {hotline && (
                <div>
                  <dt className="inline font-semibold text-slate-900">
                    Hotline:{" "}
                  </dt>
                  <dd className="inline">
                    <a
                      href={`tel:${hotline.replace(/\s+/g, "")}`}
                      className="font-semibold text-[#059669] hover:underline"
                    >
                      {hotline}
                    </a>
                  </dd>
                </div>
              )}
              {email && (
                <div>
                  <dt className="inline font-semibold text-slate-900">
                    Email:{" "}
                  </dt>
                  <dd className="inline">
                    <a
                      href={`mailto:${email}`}
                      className="font-semibold text-[#059669] hover:underline"
                    >
                      {email}
                    </a>
                  </dd>
                </div>
              )}
              {workingHours && (
                <div>
                  <dt className="inline font-semibold text-slate-900">
                    Giờ làm việc:{" "}
                  </dt>
                  <dd className="inline">{workingHours}</dd>
                </div>
              )}
            </dl>
          </section>
        </div>
      </div>
    </PublicShell>
  );
}
