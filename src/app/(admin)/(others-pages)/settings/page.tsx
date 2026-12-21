"use client";

import { API_SYSTEM } from "@/config/api";
import api from "@/lib/axios";
import type { LegalInfo } from "@/types/storefront";
import { useEffect, useState } from "react";

type BankItem = {
  code: string;
  name: string;
  short_name: string;
  bin: string;
};

type SystemSettingsResponse = {
  site_name?: string;
  site_domain?: string;
  contact_email?: string;
  bank_name?: string;
  bank_bin?: string;
  bank_account_number?: string;
  bank_account_name?: string;
  legal_info?: LegalInfo;
  moit_badge_visible?: boolean;
};

const EMPTY_LEGAL: Required<
  Pick<
    LegalInfo,
    | "legal_entity_name"
    | "business_type"
    | "tax_code"
    | "license_issue_date"
    | "license_issue_place"
    | "legal_representative"
    | "registered_address"
    | "support_hotline"
    | "support_email"
    | "working_hours"
    | "moit_verify_url"
    | "moit_badge_image_url"
    | "show_moit_badge"
  >
> = {
  legal_entity_name: "",
  business_type: "Hộ kinh doanh",
  tax_code: "",
  license_issue_date: "",
  license_issue_place: "",
  legal_representative: "",
  registered_address: "",
  support_hotline: "",
  support_email: "",
  working_hours: "08:00 - 18:00 (Thứ 2 - Thứ 7)",
  moit_verify_url: "",
  moit_badge_image_url: "",
  show_moit_badge: false,
};

export default function SettingsPage() {
  const [siteName, setSiteName] = useState("Công Cụ Nghề");
  const [siteDomain, setSiteDomain] = useState("");
  const [contactEmail, setContactEmail] = useState("");
  const [msg, setMsg] = useState<string | null>(null);
  const [bankMsg, setBankMsg] = useState<string | null>(null);
  const [legalMsg, setLegalMsg] = useState<string | null>(null);
  const [publicEnabled, setPublicEnabled] = useState(true);
  const [publicStatusLoading, setPublicStatusLoading] = useState(true);
  const [publicStatusSaving, setPublicStatusSaving] = useState(false);

  // VietQR Admin Banking State
  const [bankName, setBankName] = useState("MBBank");
  const [bankBin, setBankBin] = useState("970422");
  const [bankAccountNumber, setBankAccountNumber] = useState("");
  const [bankAccountName, setBankAccountName] = useState("");
  const [banksList, setBanksList] = useState<BankItem[]>([]);
  const [savingBanking, setSavingBanking] = useState(false);

  // Legal & MOIT State
  const [legalInfo, setLegalInfo] = useState(EMPTY_LEGAL);
  const [moitBadgeVisible, setMoitBadgeVisible] = useState(false);
  const [savingLegal, setSavingLegal] = useState(false);

  useEffect(() => {
    void (async () => {
      try {
        const [res, publicStatusRes, banksRes] = await Promise.allSettled([
          api.get<SystemSettingsResponse>(API_SYSTEM.GET),
          api.get<{ enabled: boolean }>(API_SYSTEM.PUBLIC_UI_STATUS),
          api.get<BankItem[]>(API_SYSTEM.BANKS),
        ]);

        if (res.status === "fulfilled" && res.value.data) {
          const d = res.value.data;
          if (d.site_name) setSiteName(d.site_name);
          if (d.site_domain) setSiteDomain(d.site_domain);
          if (d.contact_email) setContactEmail(d.contact_email);
          if (d.bank_name) setBankName(d.bank_name);
          if (d.bank_bin) setBankBin(d.bank_bin);
          if (d.bank_account_number) setBankAccountNumber(d.bank_account_number);
          if (d.bank_account_name) setBankAccountName(d.bank_account_name);
          if (d.legal_info && typeof d.legal_info === "object") {
            setLegalInfo({
              ...EMPTY_LEGAL,
              ...d.legal_info,
              show_moit_badge: Boolean(d.legal_info.show_moit_badge),
            });
          }
          setMoitBadgeVisible(Boolean(d.moit_badge_visible));
        }

        if (publicStatusRes.status === "fulfilled" && publicStatusRes.value.data) {
          setPublicEnabled(publicStatusRes.value.data.enabled !== false);
        }

        if (banksRes.status === "fulfilled" && Array.isArray(banksRes.value.data)) {
          setBanksList(banksRes.value.data);
        }
      } catch {
        /* empty system ok */
      } finally {
        setPublicStatusLoading(false);
      }
    })();
  }, []);

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    setMsg(null);
    try {
      await api.post(API_SYSTEM.EDIT, {
        site_name: siteName,
        site_domain: siteDomain,
        contact_email: contactEmail,
      });
      setMsg("Đã lưu cài đặt chung.");
    } catch {
      setMsg("Lưu thất bại.");
    }
  };

  const saveBanking = async (e: React.FormEvent) => {
    e.preventDefault();
    setBankMsg(null);
    setSavingBanking(true);
    try {
      await api.post(API_SYSTEM.EDIT, {
        bank_name: bankName,
        bank_bin: bankBin,
        bank_account_number: bankAccountNumber.trim(),
        bank_account_name: bankAccountName.trim().toUpperCase(),
      });
      setBankMsg("Đã lưu thông tin tài khoản nhận tiền VietQR của Tổng Admin.");
    } catch {
      setBankMsg("Lưu thông tin ngân hàng thất bại.");
    } finally {
      setSavingBanking(false);
    }
  };

  const saveLegalInfo = async (e: React.FormEvent) => {
    e.preventDefault();
    setLegalMsg(null);
    setSavingLegal(true);
    try {
      const cleaned: LegalInfo = {
        legal_entity_name: legalInfo.legal_entity_name.trim(),
        business_type: legalInfo.business_type.trim(),
        tax_code: legalInfo.tax_code.trim(),
        license_issue_date: legalInfo.license_issue_date.trim(),
        license_issue_place: legalInfo.license_issue_place.trim(),
        legal_representative: legalInfo.legal_representative.trim(),
        registered_address: legalInfo.registered_address.trim(),
        support_hotline: legalInfo.support_hotline.trim(),
        support_email: legalInfo.support_email.trim(),
        working_hours: legalInfo.working_hours.trim(),
        moit_verify_url: legalInfo.moit_verify_url.trim(),
        moit_badge_image_url: legalInfo.moit_badge_image_url.trim(),
        show_moit_badge: Boolean(legalInfo.show_moit_badge),
      };
      const res = await api.post<SystemSettingsResponse>(API_SYSTEM.EDIT, {
        legal_info: cleaned,
      });
      setMoitBadgeVisible(Boolean(res.data?.moit_badge_visible));
      setLegalMsg("Đã lưu thông tin pháp nhân và cấu hình Bộ Công Thương.");
    } catch {
      setLegalMsg("Lưu thông tin pháp nhân thất bại.");
    } finally {
      setSavingLegal(false);
    }
  };

  const onSelectBank = (binValue: string) => {
    setBankBin(binValue);
    const found = banksList.find((b) => b.bin === binValue);
    if (found) {
      setBankName(found.short_name || found.name);
    }
  };

  const togglePublicUi = async () => {
    const nextEnabled = !publicEnabled;
    setPublicStatusSaving(true);
    setMsg(null);
    try {
      const response = await api.post<{ enabled: boolean }>(
        API_SYSTEM.PUBLIC_UI_STATUS,
        { enabled: nextEnabled },
      );
      setPublicEnabled(response.data.enabled);
      setMsg(
        response.data.enabled
          ? "Đã hiển thị giao diện public."
          : "Đã ẩn giao diện public.",
      );
    } catch {
      setMsg("Không thể đổi trạng thái giao diện public.");
    } finally {
      setPublicStatusSaving(false);
    }
  };

  const canShowMoitBadge = Boolean(
    legalInfo.show_moit_badge &&
      legalInfo.legal_entity_name.trim() &&
      legalInfo.tax_code.trim() &&
      legalInfo.moit_verify_url.trim(),
  );

  return (
    <div className="max-w-5xl space-y-6">
      <div>
        <h1 className="text-2xl font-semibold text-gray-900 dark:text-white">
          Cài đặt hệ thống
        </h1>
        <p className="mt-1 text-sm text-gray-500">
          {siteName}
          {siteDomain ? ` · ${siteDomain}` : ""}
        </p>
      </div>

      <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
        {/* Form 1: Cài đặt site chung */}
        <form
          onSubmit={save}
          className="space-y-4 rounded-2xl border border-gray-200 bg-white p-5 shadow-2xs dark:border-gray-800 dark:bg-gray-900"
        >
          <div className="border-b border-gray-100 pb-3 dark:border-gray-800">
            <h2 className="font-semibold text-gray-900 dark:text-white">
              Cấu hình Site
            </h2>
          </div>

          <label className="block text-sm">
            <span className="text-gray-600 dark:text-gray-300">Tên site</span>
            <input
              className="mt-1 w-full rounded-lg border border-gray-200 px-3 py-2 text-sm dark:border-gray-700 dark:bg-gray-950 dark:text-white"
              value={siteName}
              onChange={(e) => setSiteName(e.target.value)}
            />
          </label>
          <label className="block text-sm">
            <span className="text-gray-600 dark:text-gray-300">Tên miền</span>
            <input
              className="mt-1 w-full rounded-lg border border-gray-200 px-3 py-2 text-sm dark:border-gray-700 dark:bg-gray-950 dark:text-white"
              value={siteDomain}
              placeholder="Ví dụ: example.com"
              onChange={(e) => setSiteDomain(e.target.value)}
            />
          </label>
          <label className="block text-sm">
            <span className="text-gray-600 dark:text-gray-300">Email liên hệ</span>
            <input
              className="mt-1 w-full rounded-lg border border-gray-200 px-3 py-2 text-sm dark:border-gray-700 dark:bg-gray-950 dark:text-white"
              value={contactEmail}
              onChange={(e) => setContactEmail(e.target.value)}
            />
          </label>
          <button
            type="submit"
            className="rounded-lg bg-brand-500 px-4 py-2 text-sm font-medium text-white transition hover:bg-brand-600"
          >
            Lưu cài đặt site
          </button>
          {msg && (
            <p className="text-sm font-medium text-success-600 dark:text-success-400">
              {msg}
            </p>
          )}
        </form>

        {/* Form 2: Cài đặt VietQR Tổng Admin */}
        <form
          onSubmit={saveBanking}
          className="space-y-4 rounded-2xl border border-gray-200 bg-white p-5 shadow-2xs dark:border-gray-800 dark:bg-gray-900"
        >
          <div className="flex items-center justify-between border-b border-gray-100 pb-3 dark:border-gray-800">
            <h2 className="font-semibold text-gray-900 dark:text-white">
              Tài khoản VietQR nhận thanh toán
            </h2>
            <span className="rounded bg-emerald-50 px-2 py-0.5 text-xs font-bold text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300">
              VietQR
            </span>
          </div>

          <label className="block text-sm">
            <span className="font-medium text-gray-600 dark:text-gray-300">
              Ngân hàng nhận tiền
            </span>
            <select
              className="mt-1 w-full rounded-lg border border-gray-200 px-3 py-2 text-sm dark:border-gray-700 dark:bg-gray-950 dark:text-white"
              value={bankBin}
              onChange={(e) => onSelectBank(e.target.value)}
            >
              {banksList.length > 0 ? (
                banksList.map((b) => (
                  <option key={`${b.bin}-${b.code}`} value={b.bin}>
                    {b.short_name} — {b.name} (BIN: {b.bin})
                  </option>
                ))
              ) : (
                <>
                  <option value="970422">MBBank - 970422</option>
                  <option value="970436">Vietcombank - 970436</option>
                  <option value="970415">VietinBank - 970415</option>
                  <option value="970418">BIDV - 970418</option>
                  <option value="970407">Techcombank - 970407</option>
                  <option value="970416">ACB - 970416</option>
                  <option value="970432">VPBank - 970432</option>
                  <option value="970423">TPBank - 970423</option>
                </>
              )}
            </select>
          </label>

          <label className="block text-sm">
            <span className="font-medium text-gray-600 dark:text-gray-300">
              Số tài khoản (STK)
            </span>
            <input
              type="text"
              placeholder="Ví dụ: 0988123456"
              className="mt-1 w-full rounded-lg border border-gray-200 px-3 py-2 font-mono text-sm dark:border-gray-700 dark:bg-gray-950 dark:text-white"
              value={bankAccountNumber}
              onChange={(e) => setBankAccountNumber(e.target.value)}
              required
            />
          </label>

          <label className="block text-sm">
            <span className="font-medium text-gray-600 dark:text-gray-300">
              Tên chủ tài khoản (Viết hoa không dấu)
            </span>
            <input
              type="text"
              placeholder="Ví dụ: NGUYEN VAN A"
              className="mt-1 w-full rounded-lg border border-gray-200 px-3 py-2 text-sm uppercase dark:border-gray-700 dark:bg-gray-950 dark:text-white"
              value={bankAccountName}
              onChange={(e) => setBankAccountName(e.target.value.toUpperCase())}
            />
          </label>

          <button
            type="submit"
            disabled={savingBanking}
            className="w-full rounded-lg bg-emerald-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-emerald-700 disabled:opacity-50"
          >
            {savingBanking ? "Đang lưu..." : "Lưu thông tin nhận tiền"}
          </button>
          {bankMsg && (
            <p
              className={`text-sm font-medium ${
                bankMsg.includes("thất bại")
                  ? "text-error-600"
                  : "text-success-600 dark:text-success-400"
              }`}
            >
              {bankMsg}
            </p>
          )}
        </form>
      </div>

      {/* Form 3: Thông tin pháp nhân & Bộ Công Thương */}
      <form
        onSubmit={saveLegalInfo}
        className="space-y-5 rounded-2xl border border-gray-200 bg-white p-6 shadow-2xs dark:border-gray-800 dark:bg-gray-900"
      >
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-gray-100 pb-4 dark:border-gray-800">
          <div>
            <h2 className="text-base font-bold text-gray-900 dark:text-white">
              Thông tin pháp nhân & Bộ Công Thương
            </h2>
            <p className="mt-0.5 text-xs text-gray-500 dark:text-gray-400">
              Thông tin này tự động hiển thị tại chân trang công khai và bộ 6 trang chính sách pháp lý. Các mục để trống sẽ được ẩn.
            </p>
          </div>
          <span
            className={`rounded-full px-3 py-1 text-xs font-semibold ${
              moitBadgeVisible
                ? "bg-emerald-50 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-300"
                : "bg-gray-100 text-gray-600 dark:bg-gray-800 dark:text-gray-400"
            }`}
          >
            Logo BCT: {moitBadgeVisible ? "Đang hiện" : "Đang ẩn"}
          </span>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <label className="block text-sm">
            <span className="font-medium text-gray-700 dark:text-gray-300">
              Tên đơn vị vận hành
            </span>
            <input
              type="text"
              placeholder="Ví dụ: Hộ kinh doanh Nguyễn Văn A / Công ty TNHH ..."
              value={legalInfo.legal_entity_name}
              onChange={(e) =>
                setLegalInfo({ ...legalInfo, legal_entity_name: e.target.value })
              }
              className="mt-1 w-full rounded-lg border border-gray-200 px-3 py-2 text-sm dark:border-gray-700 dark:bg-gray-950 dark:text-white"
            />
          </label>

          <label className="block text-sm">
            <span className="font-medium text-gray-700 dark:text-gray-300">
              Loại hình kinh doanh
            </span>
            <select
              value={legalInfo.business_type}
              onChange={(e) =>
                setLegalInfo({ ...legalInfo, business_type: e.target.value })
              }
              className="mt-1 w-full rounded-lg border border-gray-200 px-3 py-2 text-sm dark:border-gray-700 dark:bg-gray-950 dark:text-white"
            >
              <option value="Hộ kinh doanh">Hộ kinh doanh</option>
              <option value="Công ty TNHH">Công ty TNHH</option>
              <option value="Công ty Cổ phần">Công ty Cổ phần</option>
              <option value="Doanh nghiệp tư nhân">Doanh nghiệp tư nhân</option>
            </select>
          </label>

          <label className="block text-sm">
            <span className="font-medium text-gray-700 dark:text-gray-300">
              Mã số thuế / Số ĐKKD
            </span>
            <input
              type="text"
              placeholder="Ví dụ: 0101234567"
              value={legalInfo.tax_code}
              onChange={(e) =>
                setLegalInfo({ ...legalInfo, tax_code: e.target.value })
              }
              className="mt-1 w-full rounded-lg border border-gray-200 px-3 py-2 text-sm dark:border-gray-700 dark:bg-gray-950 dark:text-white"
            />
          </label>

          <label className="block text-sm">
            <span className="font-medium text-gray-700 dark:text-gray-300">
              Người đại diện theo pháp luật
            </span>
            <input
              type="text"
              placeholder="Ví dụ: Nguyễn Văn A"
              value={legalInfo.legal_representative}
              onChange={(e) =>
                setLegalInfo({
                  ...legalInfo,
                  legal_representative: e.target.value,
                })
              }
              className="mt-1 w-full rounded-lg border border-gray-200 px-3 py-2 text-sm dark:border-gray-700 dark:bg-gray-950 dark:text-white"
            />
          </label>

          <label className="block text-sm">
            <span className="font-medium text-gray-700 dark:text-gray-300">
              Ngày cấp ĐKKD
            </span>
            <input
              type="text"
              placeholder="Ví dụ: 15/06/2024"
              value={legalInfo.license_issue_date}
              onChange={(e) =>
                setLegalInfo({ ...legalInfo, license_issue_date: e.target.value })
              }
              className="mt-1 w-full rounded-lg border border-gray-200 px-3 py-2 text-sm dark:border-gray-700 dark:bg-gray-950 dark:text-white"
            />
          </label>

          <label className="block text-sm">
            <span className="font-medium text-gray-700 dark:text-gray-300">
              Nơi cấp ĐKKD
            </span>
            <input
              type="text"
              placeholder="Ví dụ: Sở Kế hoạch và Đầu tư TP. Hà Nội"
              value={legalInfo.license_issue_place}
              onChange={(e) =>
                setLegalInfo({
                  ...legalInfo,
                  license_issue_place: e.target.value,
                })
              }
              className="mt-1 w-full rounded-lg border border-gray-200 px-3 py-2 text-sm dark:border-gray-700 dark:bg-gray-950 dark:text-white"
            />
          </label>

          <label className="block text-sm sm:col-span-2">
            <span className="font-medium text-gray-700 dark:text-gray-300">
              Địa chỉ đăng ký kinh doanh
            </span>
            <input
              type="text"
              placeholder="Số nhà, đường, phường/xã, quận/huyện, tỉnh/thành phố"
              value={legalInfo.registered_address}
              onChange={(e) =>
                setLegalInfo({
                  ...legalInfo,
                  registered_address: e.target.value,
                })
              }
              className="mt-1 w-full rounded-lg border border-gray-200 px-3 py-2 text-sm dark:border-gray-700 dark:bg-gray-950 dark:text-white"
            />
          </label>

          <label className="block text-sm">
            <span className="font-medium text-gray-700 dark:text-gray-300">
              Hotline hỗ trợ
            </span>
            <input
              type="text"
              placeholder="Ví dụ: 0912 345 678"
              value={legalInfo.support_hotline}
              onChange={(e) =>
                setLegalInfo({ ...legalInfo, support_hotline: e.target.value })
              }
              className="mt-1 w-full rounded-lg border border-gray-200 px-3 py-2 text-sm dark:border-gray-700 dark:bg-gray-950 dark:text-white"
            />
          </label>

          <label className="block text-sm">
            <span className="font-medium text-gray-700 dark:text-gray-300">
              Email hỗ trợ
            </span>
            <input
              type="email"
              placeholder="Ví dụ: hotro@tenmien.vn"
              value={legalInfo.support_email}
              onChange={(e) =>
                setLegalInfo({ ...legalInfo, support_email: e.target.value })
              }
              className="mt-1 w-full rounded-lg border border-gray-200 px-3 py-2 text-sm dark:border-gray-700 dark:bg-gray-950 dark:text-white"
            />
          </label>

          <label className="block text-sm sm:col-span-2">
            <span className="font-medium text-gray-700 dark:text-gray-300">
              Giờ hỗ trợ khách hàng
            </span>
            <input
              type="text"
              placeholder="08:00 - 18:00 (Thứ 2 - Thứ 7)"
              value={legalInfo.working_hours}
              onChange={(e) =>
                setLegalInfo({ ...legalInfo, working_hours: e.target.value })
              }
              className="mt-1 w-full rounded-lg border border-gray-200 px-3 py-2 text-sm dark:border-gray-700 dark:bg-gray-950 dark:text-white"
            />
          </label>
        </div>

        {/* Cấu hình Bộ Công Thương */}
        <div className="space-y-4 rounded-xl border border-emerald-200/80 bg-emerald-50/40 p-4 dark:border-emerald-900/50 dark:bg-emerald-950/20">
          <div className="grid gap-4 sm:grid-cols-2">
            <label className="block text-sm">
              <span className="font-medium text-gray-700 dark:text-gray-300">
                Đường dẫn xác thực Bộ Công Thương (online.gov.vn)
              </span>
              <input
                type="url"
                placeholder="http://online.gov.vn/Home/WebDetails/..."
                value={legalInfo.moit_verify_url}
                onChange={(e) =>
                  setLegalInfo({ ...legalInfo, moit_verify_url: e.target.value })
                }
                className="mt-1 w-full rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm dark:border-gray-700 dark:bg-gray-950 dark:text-white"
              />
            </label>

            <label className="block text-sm">
              <span className="font-medium text-gray-700 dark:text-gray-300">
                URL ảnh logo Bộ Công Thương (tùy chọn)
              </span>
              <input
                type="text"
                placeholder="/images/brand/logo-da-thong-bao-bct.png"
                value={legalInfo.moit_badge_image_url}
                onChange={(e) =>
                  setLegalInfo({
                    ...legalInfo,
                    moit_badge_image_url: e.target.value,
                  })
                }
                className="mt-1 w-full rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm dark:border-gray-700 dark:bg-gray-950 dark:text-white"
              />
            </label>
          </div>

          <label className="flex items-start gap-3">
            <input
              type="checkbox"
              checked={legalInfo.show_moit_badge}
              onChange={(e) =>
                setLegalInfo({
                  ...legalInfo,
                  show_moit_badge: e.target.checked,
                })
              }
              className="mt-1 h-4 w-4 rounded border-gray-300 text-emerald-600"
            />
            <span className="text-xs leading-5 text-gray-700 dark:text-gray-300">
              <strong className="block text-sm text-gray-900 dark:text-white">
                Hiển thị logo Đã thông báo Bộ Công Thương
              </strong>
              Mặc định TẮT. Huy hiệu chỉ được hiển thị công khai khi công tắc này
              BẬT và đã điền đầy đủ Tên đơn vị vận hành, Mã số thuế / ĐKKD và
              đường dẫn xác thực online.gov.vn.
            </span>
          </label>

          {legalInfo.show_moit_badge && !canShowMoitBadge && (
            <p className="text-xs font-medium text-amber-700 dark:text-amber-300">
              Chưa đủ điều kiện hiển thị logo BCT: cần điền đủ Tên đơn vị, MST/ĐKKD và đường dẫn online.gov.vn.
            </p>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-4">
          <button
            type="submit"
            disabled={savingLegal}
            className="rounded-lg bg-emerald-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-emerald-700 disabled:opacity-50"
          >
            {savingLegal ? "Đang lưu..." : "Lưu thông tin pháp nhân"}
          </button>
          {legalMsg && (
            <p
              className={`text-sm font-medium ${
                legalMsg.includes("thất bại")
                  ? "text-error-600"
                  : "text-success-600 dark:text-success-400"
              }`}
            >
              {legalMsg}
            </p>
          )}
        </div>
      </form>

      {/* Công tắc giao diện public */}
      <section className="max-w-md rounded-2xl border border-gray-200 bg-white p-5 shadow-2xs dark:border-gray-800 dark:bg-gray-900">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="font-semibold text-gray-900 dark:text-white">
              Giao diện public
            </h2>
            <p className="mt-1 text-sm text-gray-500">
              {publicStatusLoading
                ? "Đang đọc trạng thái…"
                : publicEnabled
                  ? "Đang hiện"
                  : "Đang ẩn"}
            </p>
          </div>
          <button
            type="button"
            onClick={togglePublicUi}
            disabled={publicStatusLoading || publicStatusSaving}
            className={`min-h-11 rounded-lg px-4 text-sm font-medium text-white transition-colors disabled:cursor-not-allowed disabled:opacity-50 ${
              publicEnabled
                ? "bg-error-600 hover:bg-error-700"
                : "bg-success-600 hover:bg-success-700"
            }`}
          >
            {publicStatusSaving
              ? "Đang cập nhật…"
              : publicEnabled
                ? "Ẩn giao diện public"
                : "Hiển thị giao diện public"}
          </button>
        </div>
      </section>
    </div>
  );
}
