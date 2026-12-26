"use client";

import { API_SYSTEM } from "@/config/api";
import api from "@/lib/axios";
import type { LegalInfo } from "@/types/storefront";
import { useEffect, useRef, useState } from "react";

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
  admin_zalo_qr_url?: string;
  admin_zalo_qr_hash?: string;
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

  // Ảnh Mã QR Zalo Admin State (Độc lập 100%)
  const [currentQrUrl, setCurrentQrUrl] = useState("");
  const [currentQrHash, setCurrentQrHash] = useState("");
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [supportMsg, setSupportMsg] = useState<string | null>(null);
  const [supportError, setSupportError] = useState<string | null>(null);
  const [savingSupport, setSavingSupport] = useState(false);
  const [dragActive, setDragActive] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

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
          // Ảnh QR Zalo Admin & Version Hash
          if (d.admin_zalo_qr_url) setCurrentQrUrl(d.admin_zalo_qr_url);
          if (d.admin_zalo_qr_hash) setCurrentQrHash(d.admin_zalo_qr_hash);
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

  const handleFileSelect = (file: File | null) => {
    setSupportError(null);
    if (!file) return;

    const validTypes = ["image/png", "image/jpeg", "image/jpg", "image/webp"];
    const validExtensions = [".png", ".jpg", ".jpeg", ".webp"];
    const ext = "." + (file.name.split(".").pop() || "").toLowerCase();

    if (!validTypes.includes(file.type) && !validExtensions.includes(ext)) {
      setSupportError("Định dạng tệp không hợp lệ. Vui lòng chọn ảnh .png, .jpg, .jpeg hoặc .webp.");
      return;
    }

    const maxSize = 5 * 1024 * 1024;
    if (file.size > maxSize) {
      setSupportError(`Kích thước tệp quá lớn (${(file.size / (1024 * 1024)).toFixed(1)}MB). Vui lòng chọn tệp nhỏ hơn 5MB.`);
      return;
    }

    if (previewUrl) {
      URL.revokeObjectURL(previewUrl);
    }

    setSelectedFile(file);
    setPreviewUrl(URL.createObjectURL(file));
  };

  const cancelSelectedFile = () => {
    if (previewUrl) {
      URL.revokeObjectURL(previewUrl);
    }
    setSelectedFile(null);
    setPreviewUrl(null);
    setSupportError(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFileSelect(e.dataTransfer.files[0]);
    }
  };

  const saveSupport = async (e: React.FormEvent) => {
    e.preventDefault();
    setSupportMsg(null);
    setSupportError(null);

    if (!selectedFile) {
      setSupportError("Vui lòng chọn tệp ảnh mã QR Zalo trước khi bấm lưu.");
      return;
    }

    setSavingSupport(true);

    try {
      const formData = new FormData();
      formData.append("admin_zalo_qr_image", selectedFile);

      const response = await api.post<{
        admin_zalo_qr_url?: string;
        admin_zalo_qr_hash?: string;
      }>(API_SYSTEM.SUPPORT, formData);

      if (response.data) {
        if (response.data.admin_zalo_qr_url !== undefined) setCurrentQrUrl(response.data.admin_zalo_qr_url);
        if (response.data.admin_zalo_qr_hash !== undefined) setCurrentQrHash(response.data.admin_zalo_qr_hash);
      }

      if (previewUrl) {
        URL.revokeObjectURL(previewUrl);
        setPreviewUrl(null);
      }
      setSelectedFile(null);
      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }
      setSupportMsg("Đã lưu và cập nhật ảnh mã QR Zalo Admin thành công.");
    } catch {
      setSupportError("Lưu ảnh mã QR Zalo thất bại. Vui lòng thử lại.");
    } finally {
      setSavingSupport(false);
    }
  };

  const removeQrImage = async () => {
    if (!window.confirm("Bạn có chắc chắn muốn xóa ảnh mã QR Zalo hiện tại trên hệ thống?")) {
      return;
    }

    setSupportMsg(null);
    setSupportError(null);
    setSavingSupport(true);

    try {
      const formData = new FormData();
      formData.append("remove_zalo_qr", "true");

      await api.post(API_SYSTEM.SUPPORT, formData);

      setCurrentQrUrl("");
      setCurrentQrHash("");
      cancelSelectedFile();
      setSupportMsg("Đã xóa ảnh mã QR Zalo thành công.");
    } catch {
      setSupportError("Xóa ảnh mã QR Zalo thất bại. Vui lòng thử lại.");
    } finally {
      setSavingSupport(false);
    }
  };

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
          ? "Đã hiển thị giao diện công khai."
          : "Đã ẩn giao diện công khai.",
      );
    } catch {
      setMsg("Không thể đổi trạng thái giao diện công khai.");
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
        {/* Form 1: Cài đặt trang web chung */}
        <form
          onSubmit={save}
          className="space-y-4 rounded-2xl border border-gray-200 bg-white p-5 shadow-2xs dark:border-gray-800 dark:bg-gray-900"
        >
          <div className="border-b border-gray-100 pb-3 dark:border-gray-800">
            <h2 className="font-semibold text-gray-900 dark:text-white">
              Cấu hình Trang web
            </h2>
          </div>

          <label className="block text-sm">
            <span className="text-gray-600 dark:text-gray-300">Tên trang web</span>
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
            Lưu cài đặt trang web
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
                Đường dẫn ảnh biểu trưng Bộ Công Thương (tùy chọn)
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

      {/* Form 4: Mã QR Zalo Hỗ Trợ (Admin) (Độc lập 100%) */}
      <form
        onSubmit={saveSupport}
        className="rounded-2xl border border-emerald-200/80 bg-linear-to-b from-emerald-50/40 via-white to-white p-5 dark:border-gray-800 dark:from-gray-900 dark:via-gray-900 dark:to-gray-900 shadow-2xs space-y-5"
      >
        <div className="flex flex-wrap items-center justify-between border-b border-gray-100 dark:border-gray-800 pb-3 gap-2">
          <div className="flex items-center gap-2.5">
            <span className="text-2xl">📱</span>
            <div>
              <h2 className="font-semibold text-gray-900 dark:text-white text-base">
                Mã QR Zalo Hỗ Trợ (Admin)
              </h2>
              <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">
                Tải ảnh mã QR Zalo để đồng bộ xuống ứng dụng máy tính.
              </p>
            </div>
          </div>
          {currentQrHash && (
            <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-100 dark:bg-emerald-950 px-3 py-1 text-xs font-semibold text-emerald-800 dark:text-emerald-300">
              <span className="inline-block w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
              Mã kiểm tra bộ đệm: <code className="font-mono">{currentQrHash}</code>
            </span>
          )}
        </div>

        {/* Bố cục căn đối: Khu vực Upload và Khung Xem Trước */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-stretch">
          {/* Cột trái: Drag & Drop Zone */}
          <div className="flex flex-col space-y-2">
            <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
              Tải ảnh mã QR mới
            </span>
            <div
              onDragEnter={handleDrag}
              onDragLeave={handleDrag}
              onDragOver={handleDrag}
              onDrop={handleDrop}
              onClick={() => fileInputRef.current?.click()}
              className={`relative flex-1 min-h-[220px] cursor-pointer rounded-xl border-2 border-dashed p-6 text-center transition-all flex flex-col items-center justify-center space-y-2.5 ${
                dragActive
                  ? "border-emerald-500 bg-emerald-50/50 dark:bg-emerald-950/20"
                  : "border-gray-300 hover:border-emerald-400 bg-gray-50/40 hover:bg-emerald-50/20 dark:border-gray-700 dark:bg-gray-950/50 dark:hover:border-emerald-500"
              }`}
            >
              <input
                ref={fileInputRef}
                type="file"
                accept=".png,.jpg,.jpeg,.webp,image/png,image/jpeg,image/webp"
                className="hidden"
                onChange={(e) => {
                  if (e.target.files && e.target.files[0]) {
                    handleFileSelect(e.target.files[0]);
                  }
                }}
              />
              <span className="text-3xl">📷</span>
              <div>
                <p className="text-sm font-medium text-gray-800 dark:text-gray-200">
                  Kéo thả ảnh QR vào đây hoặc <span className="text-emerald-600 dark:text-emerald-400 underline font-semibold">chọn từ máy</span>
                </p>
                <p className="text-xs text-gray-400 dark:text-gray-500 mt-1">
                  Định dạng: PNG, JPG, JPEG, WEBP (Tối đa 5MB)
                </p>
              </div>
              <p className="text-[11px] text-gray-400 dark:text-gray-500 bg-white/80 dark:bg-gray-900/80 px-2.5 py-1 rounded-md border border-gray-200/60 dark:border-gray-800/60">
                💡 Khuyên dùng: Ảnh xuất trực tiếp từ Zalo để giữ chất lượng cao nhất
              </p>
            </div>
          </div>

          {/* Cột phải: Khung xem trước trực tiếp */}
          <div className="flex flex-col space-y-2">
            <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
              Xem trước trực tiếp
            </span>
            <div className="flex-1 min-h-[220px] rounded-xl border border-gray-200 dark:border-gray-800 bg-gray-50/70 dark:bg-gray-950 p-4 flex flex-col items-center justify-center text-center">
              {previewUrl ? (
                <div className="flex flex-col items-center space-y-3 w-full">
                  <div className="relative w-32 h-32 rounded-xl overflow-hidden border border-emerald-400 dark:border-emerald-600 bg-white p-2 shadow-xs flex items-center justify-center">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={previewUrl}
                      alt="Ảnh xem trước QR mới chọn"
                      className="max-h-full max-w-full object-contain"
                    />
                  </div>
                  <div className="space-y-1">
                    <span className="inline-block px-2.5 py-0.5 rounded-full font-semibold text-[11px] bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300">
                      Ảnh mới chọn (Chưa lưu)
                    </span>
                    <p className="text-xs font-medium text-gray-800 dark:text-gray-200 truncate max-w-[240px]">
                      {selectedFile?.name}
                    </p>
                    <p className="text-[11px] text-gray-400">
                      Dung lượng: {selectedFile ? (selectedFile.size / 1024).toFixed(1) : 0} KB
                    </p>
                    <button
                      type="button"
                      onClick={cancelSelectedFile}
                      className="text-error-600 hover:underline text-xs font-medium cursor-pointer pt-0.5 block mx-auto"
                    >
                      Hủy chọn ảnh này
                    </button>
                  </div>
                </div>
              ) : currentQrUrl ? (
                <div className="flex flex-col items-center space-y-3 w-full">
                  <div className="relative w-32 h-32 rounded-xl overflow-hidden border border-emerald-300 dark:border-emerald-700 bg-white p-2 shadow-xs flex items-center justify-center">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={currentQrUrl}
                      alt="Mã QR Zalo Admin hiện tại"
                      className="max-h-full max-w-full object-contain"
                    />
                  </div>
                  <div className="space-y-1">
                    <span className="inline-block px-2.5 py-0.5 rounded-full font-semibold text-[11px] bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300">
                      Đang áp dụng trên hệ thống
                    </span>
                    <p className="text-xs text-gray-500 dark:text-gray-400 truncate max-w-[240px]">
                      {currentQrUrl.split("/").pop()}
                    </p>
                    {currentQrHash && (
                      <p className="text-[11px] text-gray-400 font-mono">
                        Mã kiểm tra: {currentQrHash}
                      </p>
                    )}
                    <button
                      type="button"
                      onClick={removeQrImage}
                      disabled={savingSupport}
                      className="text-error-600 hover:text-error-700 text-xs font-medium inline-flex items-center gap-1 hover:underline disabled:opacity-50 cursor-pointer pt-1"
                    >
                      🗑️ Xóa ảnh QR hiện tại
                    </button>
                  </div>
                </div>
              ) : (
                <div className="flex flex-col items-center justify-center space-y-2 text-gray-400 py-4">
                  <span className="text-3xl opacity-50">📱</span>
                  <div>
                    <p className="text-sm font-medium text-gray-600 dark:text-gray-300">
                      Chưa có ảnh mã QR Zalo Admin
                    </p>
                    <p className="text-xs text-gray-400 mt-1">
                      Ứng dụng máy tính sẽ hiển thị ảnh mặc định contact.jpg.
                    </p>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Thông báo lỗi / thành công */}
        {supportError && (
          <div className="rounded-lg bg-error-50 dark:bg-error-950/40 p-3 text-sm font-medium text-error-700 dark:text-error-400 border border-error-200 dark:border-error-900 flex items-center gap-2">
            <span>⚠️</span>
            <span>{supportError}</span>
          </div>
        )}
        {supportMsg && (
          <div className="rounded-lg bg-success-50 dark:bg-success-950/40 p-3 text-sm font-medium text-success-700 dark:text-success-400 border border-success-200 dark:border-success-900 flex items-center gap-2">
            <span>✅</span>
            <span>{supportMsg}</span>
          </div>
        )}

        {/* Thanh thao tác hành động */}
        <div className="flex items-center justify-end gap-3 pt-1">
          <button
            type="submit"
            disabled={savingSupport || !selectedFile}
            className={`rounded-lg px-6 py-2.5 text-sm font-semibold transition flex items-center gap-2 cursor-pointer shadow-xs ${
              selectedFile && !savingSupport
                ? "bg-emerald-600 text-white hover:bg-emerald-700"
                : "bg-gray-200 text-gray-400 dark:bg-gray-800 dark:text-gray-500 cursor-not-allowed"
            }`}
          >
            {savingSupport ? (
              <>
                <span className="inline-block w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                <span>Đang lưu ảnh QR...</span>
              </>
            ) : (
              <>
                <span>💾</span>
                <span>Lưu Ảnh QR</span>
              </>
            )}
          </button>
        </div>
      </form>

      {/* Công tắc giao diện công khai */}
      <section className="max-w-md rounded-2xl border border-gray-200 bg-white p-5 shadow-2xs dark:border-gray-800 dark:bg-gray-900">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="font-semibold text-gray-900 dark:text-white">
              Giao diện công khai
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
                ? "Ẩn giao diện công khai"
                : "Hiển thị giao diện công khai"}
          </button>
        </div>
      </section>
    </div>
  );
}
