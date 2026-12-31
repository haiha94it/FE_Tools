"use client";

import {
  deleteAdminCustomerProfile,
  fetchAdminCustomerProfiles,
  fetchAdminPricingPlans,
  issueAdminLicense,
  toggleAdminDeviceBlacklist,
  updateAdminCustomer,
} from "@/services/licensing.service";
import type {
  AdminCustomerProfile,
  AdminDevice,
  AdminDeviceProfile,
  AdminLicenseStatusFilter,
  AdminPricingPlan,
  AdminProduct,
} from "@/types/storefront";
import axios from "axios";
import { useCallback, useEffect, useMemo, useState } from "react";
import * as XLSX from "xlsx";

interface CustomersTabProps {
  products: AdminProduct[];
  selectedProductId: number | null;
  onSelectProductId?: (productId: number | null) => void;
  refreshSignal: number;
  onNotify: (msg: string) => void;
}

const LICENSE_STATUS_OPTIONS: Array<{
  value: AdminLicenseStatusFilter;
  label: string;
}> = [
  { value: "ALL", label: "Tất cả trạng thái" },
  { value: "ACTIVE", label: "Còn hạn (Tất cả)" },
  { value: "PAID", label: "Trả phí còn hạn" },
  { value: "TRIAL", label: "Đang dùng thử" },
  { value: "EXPIRED", label: "Đã hết hạn" },
  { value: "REVOKED", label: "Đã thu hồi" },
  { value: "NONE", label: "Chưa có gói" },
];

const FALLBACK_APP_BADGE_PALETTE = [
  "bg-teal-50 text-teal-700 border-teal-200 dark:bg-teal-950/40 dark:text-teal-300 dark:border-teal-800/60",
  "bg-amber-50 text-amber-800 border-amber-200 dark:bg-amber-950/40 dark:text-amber-300 dark:border-amber-800/60",
  "bg-cyan-50 text-cyan-700 border-cyan-200 dark:bg-cyan-950/40 dark:text-cyan-300 dark:border-cyan-800/60",
  "bg-rose-50 text-rose-700 border-rose-200 dark:bg-rose-950/40 dark:text-rose-300 dark:border-rose-800/60",
];

function getErrorText(err: unknown, fallback: string): string {
  if (axios.isAxiosError(err)) {
    const body = err.response?.data as
      | { message?: string; detail?: string }
      | undefined;
    return body?.message || body?.detail || err.message || fallback;
  }
  return fallback;
}

function formatDateInput(dateStr?: string | null): string {
  if (!dateStr) return "";
  const d = new Date(dateStr);
  if (Number.isNaN(d.getTime())) return "";
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

/** Màu badge phân biệt từng ứng dụng (GGmaps, Copy App, Quy Hoạch và các ứng dụng mở rộng sau này). */
function appBadgeClass(productCode?: string, productId?: number): string {
  const code = (productCode || "").toLowerCase();
  if (code === "ggmaps") {
    return "bg-blue-50 text-blue-700 border-blue-200 dark:bg-blue-950/40 dark:text-blue-300 dark:border-blue-800/60";
  }
  if (code === "clone_app" || code === "copy_app") {
    return "bg-purple-50 text-purple-700 border-purple-200 dark:bg-purple-950/40 dark:text-purple-300 dark:border-purple-800/60";
  }
  if (code === "quyhoach") {
    return "bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/40 dark:text-emerald-300 dark:border-emerald-800/60";
  }
  const idx =
    Math.abs(
      (productId || 0) +
        code.split("").reduce((acc, ch) => acc + ch.charCodeAt(0), 0),
    ) % FALLBACK_APP_BADGE_PALETTE.length;
  return FALLBACK_APP_BADGE_PALETTE[idx];
}

const STATIC_LICENSE_TYPE_LABELS: Record<string, string> = {
  TRIAL: "Dùng thử",
  PAID_1M: "Gói 1 tháng",
  MONTH_1: "Gói 1 tháng",
  "1M": "Gói 1 tháng",
  PAID_3M: "Gói 3 tháng",
  MONTH_3: "Gói 3 tháng",
  "3M": "Gói 3 tháng",
  PAID_6M: "Gói 6 tháng",
  MONTH_6: "Gói 6 tháng",
  "6M": "Gói 6 tháng",
  MONTH_12: "Gói 1 năm",
  YEAR_1: "Gói 1 năm",
  PAID_1Y: "Gói 1 năm",
  "1Y": "Gói 1 năm",
  PAID_LIFETIME: "Gói trọn đời",
  LIFETIME: "Gói trọn đời",
  PAID_CUSTOM: "Gói tùy chỉnh",
  CUSTOM: "Gói tùy chỉnh",
};

/** Chuyển mã loại gói bản quyền (TRIAL, MONTH_1, MONTH_6, LIFETIME...) sang nhãn tiếng Việt. */
function formatLicenseTypeLabel(
  rawType?: string | null,
  productId?: number | null,
  plans?: AdminPricingPlan[],
): string {
  const code = (rawType || "").trim();
  if (!code) return "Chưa có gói";
  const upper = code.toUpperCase();
  if (upper === "TRIAL") return "Dùng thử";
  if (plans && plans.length > 0) {
    const matchedPlan = plans.find(
      (pl) =>
        pl.code.trim().toUpperCase() === upper &&
        (!productId || !pl.product || pl.product === productId),
    );
    if (matchedPlan?.name) return matchedPlan.name;
  }
  if (STATIC_LICENSE_TYPE_LABELS[upper]) {
    return STATIC_LICENSE_TYPE_LABELS[upper];
  }
  const monthMatch = upper.match(/^MONTH_(\d+)$/);
  if (monthMatch) return `Gói ${monthMatch[1]} tháng`;
  const yearMatch = upper.match(/^YEAR_(\d+)$/);
  if (yearMatch) return `Gói ${yearMatch[1]} năm`;
  const dayMatch = upper.match(/^DAY_(\d+)$/);
  if (dayMatch) return `Gói ${dayMatch[1]} ngày`;
  return code;
}

/** Nhãn tiếng Việt cho trạng thái gói bản quyền của hồ sơ. */
function licenseStatusLabel(status: string): string {
  switch (status) {
    case "PAID":
      return "Trả phí còn hạn";
    case "TRIAL":
      return "Đang dùng thử";
    case "EXPIRED":
      return "Đã hết hạn";
    case "REVOKED":
      return "Đã thu hồi";
    default:
      return "Chưa có gói";
  }
}

/** Màu badge trạng thái gói bản quyền. */
function licenseStatusBadgeClass(status: string): string {
  switch (status) {
    case "PAID":
      return "bg-emerald-50 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-300";
    case "TRIAL":
      return "bg-sky-50 text-sky-700 dark:bg-sky-950/40 dark:text-sky-300";
    case "EXPIRED":
    case "REVOKED":
      return "bg-error-50 text-error-700 dark:bg-error-950/40 dark:text-error-300";
    default:
      return "bg-gray-100 text-gray-600 dark:bg-gray-800 dark:text-gray-300";
  }
}

/** Tên hiển thị thiết bị / đời máy (ưu tiên device_model, fallback hostname). */
function getDeviceModelLabel(d: AdminDevice): string {
  const model = d.device_model?.trim();
  if (model) return model;
  const host = d.hostname?.trim();
  if (host) return host;
  return "Chưa rõ thiết bị";
}

/** Suy luận nền tảng Windows / Android từ platform hoặc os_name. */
function getDevicePlatform(d: AdminDevice): "Android" | "Windows" | string {
  const raw = `${d.platform || ""} ${d.os_name || ""}`.toLowerCase();
  if (raw.includes("android")) return "Android";
  if (raw.includes("win")) return "Windows";
  if (raw.includes("mac") || raw.includes("darwin")) return "macOS";
  if (raw.includes("ios")) return "iOS";
  if (raw.includes("linux")) return "Linux";
  return d.platform?.trim() || "";
}

/** Chuẩn hóa hiển thị phiên bản ứng dụng. */
function formatAppVersion(version?: string): string {
  const v = version?.trim();
  if (!v) return "";
  return v.startsWith("v") || v.startsWith("V") ? v : `v${v}`;
}

/** Badge màu nền tảng thiết bị (Windows xanh dương, Android xanh lá). */
function platformBadgeClass(platform: string): string {
  if (platform === "Android") {
    return "bg-emerald-50 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-300";
  }
  if (platform === "Windows") {
    return "bg-blue-50 text-blue-700 dark:bg-blue-950/40 dark:text-blue-300";
  }
  return "bg-gray-100 text-gray-600 dark:bg-gray-800 dark:text-gray-300";
}

/** Kiểm tra thiết bị có hồ sơ thông số kỹ thuật hợp pháp (AVD profile) hay không. */
function hasDeviceProfile(dp?: AdminDeviceProfile | null): dp is AdminDeviceProfile {
  return Boolean(dp && typeof dp === "object" && Object.keys(dp).length > 0);
}

/** Định dạng dung lượng MB sang GB/MB dễ đọc. */
function formatMemoryMb(mb?: number): string {
  if (typeof mb !== "number" || Number.isNaN(mb) || mb < 0) return "";
  if (mb >= 1024) {
    return `${(mb / 1024).toFixed(1)} GB`;
  }
  return `${mb} MB`;
}

/** Tạo chuỗi cấu hình AVD đầy đủ để sao chép nhanh giao IDE tái hiện lỗi. */
function formatAvdCopyText(d: AdminDevice): string {
  const dp = d.device_profile;
  const lines: string[] = [
    `Thiết bị: ${getDeviceModelLabel(d)}${d.app_version ? ` (App ${formatAppVersion(d.app_version)})` : ""}`,
  ];
  if (!hasDeviceProfile(dp)) {
    lines.push(`HĐH: ${d.os_name || "Chưa rõ"}`);
    return lines.join("\n");
  }
  if (dp.manufacturer || dp.model) {
    lines.push(`Hãng / Model: ${[dp.manufacturer, dp.model].filter(Boolean).join(" ")}`);
  }
  if (dp.rom_build) {
    lines.push(`Bản ROM / Build: ${dp.rom_build}`);
  }
  if (dp.android_release || dp.sdk_int) {
    lines.push(
      `Android: ${dp.android_release || "?"}${dp.sdk_int ? ` (SDK ${dp.sdk_int})` : ""}`,
    );
  }
  if (dp.abis && dp.abis.length > 0) {
    lines.push(`ABI: ${dp.abis.join(", ")}`);
  }
  if (dp.screen_width_px && dp.screen_height_px) {
    const dpiPart = dp.density_dpi ? ` · ${dp.density_dpi} dpi` : "";
    const fontPart =
      typeof dp.font_scale === "number" ? ` · fontScale ${dp.font_scale}` : "";
    lines.push(
      `Màn hình AVD: ${dp.screen_width_px}x${dp.screen_height_px}px${dpiPart}${fontPart}`,
    );
  }
  if (dp.webview_package || dp.webview_version) {
    lines.push(
      `WebView: ${[dp.webview_package, dp.webview_version].filter(Boolean).join(" v")}`,
    );
  }
  if (typeof dp.ram_total_mb === "number" && dp.ram_total_mb > 0) {
    lines.push(`Tổng RAM: ${formatMemoryMb(dp.ram_total_mb)} (${dp.ram_total_mb} MB)`);
  }
  if (typeof dp.free_disk_mb === "number" && dp.free_disk_mb >= 0) {
    lines.push(`Bộ nhớ trống: ${formatMemoryMb(dp.free_disk_mb)} (${dp.free_disk_mb} MB)`);
  }
  return lines.join("\n");
}

/** Tóm tắt ngắn thông số kỹ thuật thiết bị (phục vụ xuất Excel). */
function formatDeviceProfileOneLine(dp?: AdminDeviceProfile | null): string {
  if (!hasDeviceProfile(dp)) return "";
  const parts: string[] = [];
  if (dp.rom_build) parts.push(`ROM:${dp.rom_build}`);
  if (dp.screen_width_px && dp.screen_height_px) {
    parts.push(
      `${dp.screen_width_px}x${dp.screen_height_px}@${dp.density_dpi || "?"}dpi(fs=${dp.font_scale ?? 1})`,
    );
  }
  if (dp.abis?.length) parts.push(`ABI:${dp.abis.join("/")}`);
  if (dp.webview_version) parts.push(`WV:${dp.webview_version}`);
  if (dp.ram_total_mb) parts.push(`RAM:${formatMemoryMb(dp.ram_total_mb)}`);
  if (typeof dp.free_disk_mb === "number" && dp.free_disk_mb >= 0) {
    parts.push(`Trống:${formatMemoryMb(dp.free_disk_mb)}`);
  }
  return parts.join(" | ");
}

/** Tab quản lý hồ sơ khách hàng độc lập theo từng ứng dụng (1 dòng = 1 CustomerProductProfile). */
export default function CustomersTab({
  products,
  selectedProductId,
  onSelectProductId,
  refreshSignal,
  onNotify,
}: CustomersTabProps) {
  const [profiles, setProfiles] = useState<AdminCustomerProfile[]>([]);
  const [allPlans, setAllPlans] = useState<AdminPricingPlan[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] =
    useState<AdminLicenseStatusFilter>("ALL");

  // Edit profile modal
  const [editing, setEditing] = useState<AdminCustomerProfile | null>(null);
  const [editForm, setEditForm] = useState({
    phone_number: "",
    full_name: "",
    email: "",
    referral_reward_days: 0,
    valid_until: "",
    is_sharing_locked: true,
  });
  const [savingProfile, setSavingProfile] = useState(false);
  const [togglingDeviceId, setTogglingDeviceId] = useState<number | null>(null);

  // Issue license modal
  const [issueProfile, setIssueProfile] = useState<AdminCustomerProfile | null>(
    null,
  );
  const [issueForm, setIssueForm] = useState<{
    product_id: number | null;
    plan_id: number | null;
    license_type: string;
    duration_days: number;
  }>(() => {
    const initialProduct = products.find((p) => p.id === selectedProductId);
    const defaultDays =
      initialProduct && initialProduct.default_trial_days > 0
        ? initialProduct.default_trial_days
        : 5;
    return {
      product_id: selectedProductId,
      plan_id: null,
      license_type: "TRIAL",
      duration_days: defaultDays,
    };
  });

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const [profileList, planList] = await Promise.all([
        fetchAdminCustomerProfiles({
          product_id: selectedProductId,
          status: statusFilter,
        }),
        fetchAdminPricingPlans(null),
      ]);
      setProfiles(profileList);
      setAllPlans(planList.filter((p) => p.is_active && !p.agency));
    } catch {
      onNotify("Không thể tải danh sách hồ sơ khách hàng.");
    } finally {
      setLoading(false);
    }
  }, [selectedProductId, statusFilter, onNotify]);

  const [prevFetchDeps, setPrevFetchDeps] = useState({
    selectedProductId,
    statusFilter,
    refreshSignal,
  });
  if (
    prevFetchDeps.selectedProductId !== selectedProductId ||
    prevFetchDeps.statusFilter !== statusFilter ||
    prevFetchDeps.refreshSignal !== refreshSignal
  ) {
    setPrevFetchDeps({ selectedProductId, statusFilter, refreshSignal });
    setLoading(true);
  }

  useEffect(() => {
    let active = true;
    const run = async () => {
      try {
        const [profileList, planList] = await Promise.all([
          fetchAdminCustomerProfiles({
            product_id: selectedProductId,
            status: statusFilter,
          }),
          fetchAdminPricingPlans(null),
        ]);
        if (active) {
          setProfiles(profileList);
          setAllPlans(planList.filter((p) => p.is_active && !p.agency));
        }
      } catch {
        if (active) onNotify("Không thể tải danh sách hồ sơ khách hàng.");
      } finally {
        if (active) setLoading(false);
      }
    };
    void run();
    return () => {
      active = false;
    };
  }, [selectedProductId, statusFilter, onNotify, refreshSignal]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return profiles;
    return profiles.filter((p) => {
      const deviceMatch = (p.devices || []).some((d) => {
        const dp = d.device_profile;
        return (
          (d.device_model || "").toLowerCase().includes(q) ||
          (d.hostname || "").toLowerCase().includes(q) ||
          (d.os_name || "").toLowerCase().includes(q) ||
          (d.app_version || "").toLowerCase().includes(q) ||
          (dp?.rom_build || "").toLowerCase().includes(q) ||
          (dp?.webview_version || "").toLowerCase().includes(q) ||
          (dp?.webview_package || "").toLowerCase().includes(q) ||
          (dp?.abis || []).some((abi) => abi.toLowerCase().includes(q))
        );
      });
      return (
        p.phone_number.toLowerCase().includes(q) ||
        (p.full_name || "").toLowerCase().includes(q) ||
        (p.product_name || "").toLowerCase().includes(q) ||
        (p.product_code || "").toLowerCase().includes(q) ||
        (p.referral_code || "").toLowerCase().includes(q) ||
        deviceMatch
      );
    });
  }, [profiles, search]);

  const issueModalPlans = useMemo(() => {
    if (!issueProfile) return [];
    return allPlans.filter((p) => p.product === issueProfile.product_id);
  }, [allPlans, issueProfile]);

  const issueProductTrialDays = useMemo(() => {
    if (!issueProfile) return null;
    const matched = products.find((item) => item.id === issueProfile.product_id);
    return matched && matched.default_trial_days > 0
      ? matched.default_trial_days
      : null;
  }, [products, issueProfile]);

  const openEdit = (p: AdminCustomerProfile) => {
    setEditing(p);
    setEditForm({
      phone_number: p.phone_number,
      full_name: p.full_name || "",
      email: p.email || "",
      referral_reward_days: p.referral_reward_days || 0,
      valid_until: formatDateInput(p.current_license?.valid_until),
      is_sharing_locked: Boolean(p.is_sharing_locked),
    });
  };

  const quickExtend = (days: number) => {
    let base = new Date();
    if (editForm.valid_until) {
      const parsed = new Date(`${editForm.valid_until}T23:59:59`);
      if (!Number.isNaN(parsed.getTime()) && parsed.getTime() > base.getTime()) {
        base = parsed;
      }
    }
    const next = new Date(base.getTime() + days * 24 * 60 * 60 * 1000);
    setEditForm((prev) => ({
      ...prev,
      valid_until: `${next.getFullYear()}-${String(next.getMonth() + 1).padStart(2, "0")}-${String(next.getDate()).padStart(2, "0")}`,
    }));
  };

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing) return;
    setSavingProfile(true);
    try {
      await updateAdminCustomer(editing.customer_id, {
        product_id: editing.product_id,
        phone_number: editForm.phone_number,
        full_name: editForm.full_name,
        email: editForm.email,
        referral_reward_days: Number(editForm.referral_reward_days) || 0,
        is_sharing_locked: editForm.is_sharing_locked,
        valid_until: editForm.valid_until || null,
      });
      onNotify(
        `Đã cập nhật hồ sơ ${editForm.phone_number} (${editing.product_name}).`,
      );
      setEditing(null);
      await loadData();
    } catch (err) {
      alert(getErrorText(err, "Không thể cập nhật hồ sơ khách hàng."));
    } finally {
      setSavingProfile(false);
    }
  };

  const handleToggleDevice = async (deviceId: number, current?: boolean) => {
    if (!confirm(`Xác nhận ${current ? "mở khóa" : "khóa"} thiết bị này?`))
      return;
    setTogglingDeviceId(deviceId);
    try {
      const res = await toggleAdminDeviceBlacklist(deviceId);
      if (editing) {
        setEditing({
          ...editing,
          devices: (editing.devices || []).map((d) =>
            d.id === deviceId
              ? { ...d, is_blacklisted: res?.is_blacklisted ?? !d.is_blacklisted }
              : d,
          ),
        });
      }
      await loadData();
      onNotify("Đã cập nhật trạng thái thiết bị.");
    } catch (err) {
      alert(getErrorText(err, "Không thể cập nhật thiết bị."));
    } finally {
      setTogglingDeviceId(null);
    }
  };

  const openIssueModal = (p: AdminCustomerProfile) => {
    setIssueProfile(p);
    const matchedPlans = allPlans.filter((item) => item.product === p.product_id);
    const firstPlan = matchedPlans[0];
    if (firstPlan) {
      setIssueForm({
        product_id: p.product_id,
        plan_id: firstPlan.id,
        license_type: firstPlan.code,
        duration_days: firstPlan.duration_days,
      });
    } else {
      const matchedProduct = products.find((item) => item.id === p.product_id);
      const trialDays =
        matchedProduct && matchedProduct.default_trial_days > 0
          ? matchedProduct.default_trial_days
          : 5;
      setIssueForm({
        product_id: p.product_id,
        plan_id: null,
        license_type: "TRIAL",
        duration_days: trialDays,
      });
    }
  };

  const handleIssueLicense = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!issueProfile) return;
    try {
      await issueAdminLicense({
        customer_id: issueProfile.customer_id,
        product_id: issueProfile.product_id,
        plan_id: issueForm.plan_id,
        license_type: issueForm.license_type,
        duration_days: issueForm.duration_days,
      });
      onNotify(
        `Đã cấp bản quyền ${issueProfile.product_name} cho ${issueProfile.phone_number}.`,
      );
      setIssueProfile(null);
      await loadData();
    } catch (err) {
      alert(getErrorText(err, "Không thể cấp bản quyền."));
    }
  };

  const handleDeleteProfile = async (p: AdminCustomerProfile) => {
    if (
      !confirm(
        `Xác nhận xóa hồ sơ ${p.phone_number} trên ứng dụng "${p.product_name}"?\nCác ứng dụng khác dùng cùng SĐT này sẽ KHÔNG bị ảnh hưởng.`,
      )
    )
      return;
    try {
      await deleteAdminCustomerProfile(p.id);
      onNotify(
        `Đã xóa hồ sơ ${p.phone_number} trên ${p.product_name}.`,
      );
      await loadData();
    } catch (err) {
      alert(getErrorText(err, "Xóa hồ sơ thất bại."));
    }
  };

  const handleExportExcel = () => {
    if (filtered.length === 0) return;
    const rows = filtered.map((p, idx) => {
      const devices = p.devices || [];
      const deviceModels = devices
        .map((d) => {
          const platform = getDevicePlatform(d);
          const model = getDeviceModelLabel(d);
          return platform ? `${model} (${platform})` : model;
        })
        .join("; ");
      const osList = Array.from(
        new Set(devices.map((d) => d.os_name?.trim()).filter(Boolean)),
      ).join("; ");
      const versionList = Array.from(
        new Set(
          devices.map((d) => formatAppVersion(d.app_version)).filter(Boolean),
        ),
      ).join("; ");
      const profileList = devices
        .map((d) => formatDeviceProfileOneLine(d.device_profile))
        .filter(Boolean)
        .join("; ");

      return {
        STT: idx + 1,
        "Ứng dụng": p.product_name,
        "Mã App": p.product_code,
        "Họ tên (theo App)": p.full_name || "",
        "Số điện thoại": p.phone_number,
        "Thiết bị / Đời máy": deviceModels || "Chưa có",
        "Hệ điều hành": osList || "—",
        "Phiên bản App": versionList || "—",
        "Cấu hình kỹ thuật (AVD)": profileList || "—",
        "Số thiết bị": devices.length,
        "Gói bản quyền": formatLicenseTypeLabel(
          p.current_license?.license_type,
          p.product_id,
          allPlans,
        ),
        "Trạng thái gói": licenseStatusLabel(p.license_status),
        "Hạn sử dụng": p.current_license
          ? new Date(p.current_license.valid_until).toLocaleDateString("vi-VN")
          : "—",
        "Hoạt động gần nhất": p.last_used_at
          ? new Date(p.last_used_at).toLocaleString("vi-VN")
          : "—",
        "Ngày tạo hồ sơ": new Date(p.created_at).toLocaleString("vi-VN"),
      };
    });
    const sheet = XLSX.utils.json_to_sheet(rows);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, sheet, "HoSoTheoApp");
    const appSuffix = selectedProductId
      ? `_${products.find((pr) => pr.id === selectedProductId)?.code || selectedProductId}`
      : "_all_apps";
    const statusSuffix = statusFilter !== "ALL" ? `_${statusFilter}` : "";
    XLSX.writeFile(
      wb,
      `Ho_so_khach_hang${appSuffix}${statusSuffix}_${new Date().toISOString().slice(0, 10)}.xlsx`,
    );
  };

  return (
    <div className="space-y-4">
      {/* Thanh bộ lọc trực tiếp theo Ứng dụng + Trạng thái gói + Tìm kiếm + Xuất Excel */}
      <div className="flex flex-col gap-3 rounded-2xl border border-gray-200 bg-white p-3.5 dark:border-gray-800 dark:bg-gray-900 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-wrap items-center gap-2.5">
          {onSelectProductId && (
            <select
              aria-label="Lọc theo ứng dụng"
              value={selectedProductId ?? ""}
              onChange={(e) =>
                onSelectProductId(
                  e.target.value ? Number(e.target.value) : null,
                )
              }
              className="rounded-xl border border-gray-200 bg-white px-3 py-2 text-xs font-semibold text-gray-800 dark:border-gray-700 dark:bg-gray-950 dark:text-white"
            >
              <option value="">Tất cả ứng dụng ({products.length})</option>
              {products.map((prod) => (
                <option key={prod.id} value={prod.id}>
                  {prod.name}
                </option>
              ))}
            </select>
          )}

          <select
            aria-label="Lọc theo trạng thái gói"
            value={statusFilter}
            onChange={(e) =>
              setStatusFilter(e.target.value as AdminLicenseStatusFilter)
            }
            className="rounded-xl border border-gray-200 bg-white px-3 py-2 text-xs font-semibold text-gray-800 dark:border-gray-700 dark:bg-gray-950 dark:text-white"
          >
            {LICENSE_STATUS_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>

          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Tìm Tên, SĐT, thiết bị / đời máy, HĐH..."
            className="w-full sm:w-72 rounded-xl border border-gray-200 bg-white px-3.5 py-2 text-xs text-gray-900 dark:border-gray-700 dark:bg-gray-950 dark:text-white"
          />

          <span className="text-xs text-gray-500">
            Hiển thị <strong>{filtered.length}</strong> / {profiles.length} hồ
            sơ
          </span>
        </div>

        <button
          type="button"
          onClick={handleExportExcel}
          disabled={filtered.length === 0}
          className="shrink-0 rounded-xl border border-success-200 bg-success-50 px-3.5 py-2 text-xs font-semibold text-success-700 hover:bg-success-100 disabled:opacity-50 dark:border-success-900/50 dark:bg-success-950/40 dark:text-success-300"
        >
          Xuất Excel ({filtered.length})
        </button>
      </div>

      {/* Bảng Desktop — Mỗi dòng là 1 Hồ sơ độc lập theo Ứng dụng */}
      <div className="hidden md:block overflow-x-auto rounded-2xl border border-gray-200 bg-white dark:border-gray-800 dark:bg-gray-900">
        <table className="min-w-full text-left text-sm">
          <thead className="border-b border-gray-100 bg-gray-50/70 text-xs text-gray-500 dark:border-gray-800 dark:bg-gray-950/30 dark:text-gray-400">
            <tr>
              <th className="px-4 py-3">Ứng dụng</th>
              <th className="px-4 py-3">Khách hàng (Hồ sơ)</th>
              <th className="px-4 py-3">Thiết bị / Đời máy</th>
              <th className="px-4 py-3">Hệ điều hành &amp; Phiên bản</th>
              <th className="px-4 py-3">Gói &amp; Hạn dùng</th>
              <th className="px-4 py-3 text-right">Thao tác</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100 dark:divide-gray-800">
            {loading ? (
              <tr>
                <td colSpan={6} className="px-4 py-8 text-center text-gray-400">
                  Đang tải...
                </td>
              </tr>
            ) : filtered.length === 0 ? (
              <tr>
                <td colSpan={6} className="px-4 py-8 text-center text-gray-400">
                  Không có hồ sơ phù hợp với bộ lọc.
                </td>
              </tr>
            ) : (
              filtered.map((p) => {
                const lic = p.current_license;
                const devices = p.devices || [];

                return (
                  <tr
                    key={p.id}
                    className="align-top hover:bg-gray-50/50 dark:hover:bg-gray-800/30"
                  >
                    {/* Ứng dụng */}
                    <td className="px-4 py-3 whitespace-nowrap">
                      <span
                        className={`inline-flex items-center rounded-lg border px-2.5 py-1 text-xs font-bold ${appBadgeClass(p.product_code, p.product_id)}`}
                      >
                        {p.product_name}
                      </span>
                    </td>

                    {/* Họ tên riêng theo App + SĐT */}
                    <td className="px-4 py-3">
                      <div className="font-semibold text-gray-900 dark:text-white">
                        {p.full_name || "Chưa cập nhật tên"}
                      </div>
                      <div className="mt-0.5 font-mono text-xs font-medium text-emerald-700 dark:text-emerald-400">
                        {p.phone_number}
                      </div>
                      {p.last_used_at && (
                        <div className="mt-0.5 text-[11px] text-gray-400">
                          Hoạt động:{" "}
                          {new Date(p.last_used_at).toLocaleString("vi-VN")}
                        </div>
                      )}
                    </td>

                    {/* Thiết bị / Đời máy */}
                    <td className="px-4 py-3">
                      {devices.length === 0 ? (
                        <span className="text-xs text-gray-400">0 máy</span>
                      ) : (
                        <div className="space-y-1.5">
                          {devices.map((d) => {
                            const platform = getDevicePlatform(d);
                            const dp = d.device_profile;
                            const lowDisk =
                              typeof dp?.free_disk_mb === "number" &&
                              dp.free_disk_mb < 1500;
                            return (
                              <div key={d.id} className="space-y-0.5 text-xs">
                                <div className="flex flex-wrap items-center gap-1.5">
                                  <span
                                    className={`font-medium ${
                                      d.is_blacklisted
                                        ? "line-through text-red-500"
                                        : "text-gray-800 dark:text-gray-200"
                                    }`}
                                  >
                                    {getDeviceModelLabel(d)}
                                  </span>
                                  {platform && (
                                    <span
                                      className={`rounded px-1.5 py-0.5 text-[10px] font-semibold ${platformBadgeClass(platform)}`}
                                    >
                                      {platform}
                                    </span>
                                  )}
                                  {d.is_blacklisted && (
                                    <span className="rounded bg-red-50 px-1.5 py-0.5 text-[10px] font-bold text-red-600 dark:bg-red-950/40 dark:text-red-300">
                                      Đã khóa
                                    </span>
                                  )}
                                </div>
                                {hasDeviceProfile(dp) && (
                                  <div className="flex flex-wrap items-center gap-1.5 text-[11px] text-gray-500 dark:text-gray-400">
                                    {dp.screen_width_px && dp.screen_height_px ? (
                                      <span>
                                        {dp.screen_width_px}×{dp.screen_height_px}
                                        {dp.density_dpi ? `·${dp.density_dpi}dpi` : ""}
                                      </span>
                                    ) : null}
                                    {dp.ram_total_mb ? (
                                      <span>RAM {formatMemoryMb(dp.ram_total_mb)}</span>
                                    ) : null}
                                    {typeof dp.free_disk_mb === "number" &&
                                    dp.free_disk_mb >= 0 ? (
                                      <span
                                        className={
                                          lowDisk
                                            ? "rounded bg-red-50 px-1 font-semibold text-red-600 dark:bg-red-950/40 dark:text-red-300"
                                            : ""
                                        }
                                      >
                                        Trống {formatMemoryMb(dp.free_disk_mb)}
                                      </span>
                                    ) : null}
                                  </div>
                                )}
                              </div>
                            );
                          })}
                        </div>
                      )}
                    </td>

                    {/* Hệ điều hành & Phiên bản App */}
                    <td className="px-4 py-3">
                      {devices.length === 0 ? (
                        <span className="text-xs text-gray-400">—</span>
                      ) : (
                        <div className="space-y-1.5 text-xs">
                          {devices.map((d) => {
                            const ver = formatAppVersion(d.app_version);
                            const dp = d.device_profile;
                            return (
                              <div key={`os-${d.id}`} className="space-y-0.5">
                                <div className="flex flex-wrap items-center gap-1.5">
                                  <span className="text-gray-700 dark:text-gray-300">
                                    {d.os_name || "Chưa rõ HĐH"}
                                  </span>
                                  {ver && (
                                    <span className="rounded bg-gray-100 px-1.5 py-0.5 font-mono text-[11px] font-semibold text-gray-700 dark:bg-gray-800 dark:text-gray-200">
                                      {ver}
                                    </span>
                                  )}
                                </div>
                                {hasDeviceProfile(dp) &&
                                  (dp.webview_version || dp.rom_build) && (
                                    <div className="text-[11px] text-gray-400 truncate max-w-[240px]">
                                      {dp.webview_version
                                        ? `WebView ${dp.webview_version}`
                                        : ""}
                                      {dp.webview_version && dp.rom_build ? " · " : ""}
                                      {dp.rom_build ? dp.rom_build : ""}
                                    </div>
                                  )}
                              </div>
                            );
                          })}
                        </div>
                      )}
                    </td>

                    {/* Loại gói & Hạn dùng */}
                    <td className="px-4 py-3">
                      {lic ? (
                        <div className="space-y-1">
                          <div className="flex flex-wrap items-center gap-1.5">
                            <span
                              className={`rounded-md px-2 py-0.5 text-xs font-bold ${licenseStatusBadgeClass(p.license_status)}`}
                              title={lic.license_type}
                            >
                              {formatLicenseTypeLabel(
                                lic.license_type,
                                p.product_id,
                                allPlans,
                              )}
                            </span>
                            <span className="text-[11px] text-gray-500 dark:text-gray-400">
                              {licenseStatusLabel(p.license_status)}
                            </span>
                          </div>
                          <div className="text-xs font-medium text-gray-700 dark:text-gray-300">
                            Hạn:{" "}
                            {new Date(lic.valid_until).toLocaleDateString(
                              "vi-VN",
                            )}
                          </div>
                        </div>
                      ) : (
                        <span className="rounded-md bg-gray-100 px-2 py-0.5 text-xs font-semibold text-gray-500 dark:bg-gray-800 dark:text-gray-400">
                          Chưa có gói
                        </span>
                      )}
                    </td>

                    {/* Thao tác */}
                    <td className="px-4 py-3 text-right whitespace-nowrap">
                      <div className="inline-flex flex-wrap justify-end gap-1.5">
                        <button
                          type="button"
                          onClick={() => openIssueModal(p)}
                          className="rounded-lg bg-brand-50 px-2.5 py-1 text-xs font-semibold text-brand-600 hover:bg-brand-100 dark:bg-brand-950/40 dark:text-brand-300"
                        >
                          + Cấp hạn
                        </button>
                        <button
                          type="button"
                          onClick={() => openEdit(p)}
                          className="rounded-lg bg-gray-100 px-2.5 py-1 text-xs font-semibold text-gray-700 hover:bg-gray-200 dark:bg-gray-800 dark:text-gray-200"
                        >
                          Sửa
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteProfile(p)}
                          className="rounded-lg border border-red-200 bg-red-50 px-2.5 py-1 text-xs font-semibold text-red-600 hover:bg-red-100 dark:border-red-900/50 dark:bg-red-950/40 dark:text-red-300"
                        >
                          Xóa
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {/* Mobile Card View (< md) */}
      <div className="block md:hidden space-y-3">
        {loading ? (
          <div className="rounded-2xl border border-gray-200 bg-white p-6 text-center text-xs text-gray-400 dark:border-gray-800 dark:bg-gray-900">
            Đang tải...
          </div>
        ) : filtered.length === 0 ? (
          <div className="rounded-2xl border border-gray-200 bg-white p-6 text-center text-xs text-gray-400 dark:border-gray-800 dark:bg-gray-900">
            Không có hồ sơ phù hợp với bộ lọc.
          </div>
        ) : (
          filtered.map((p) => {
            const lic = p.current_license;
            const devices = p.devices || [];

            return (
              <div
                key={`mob-prof-${p.id}`}
                className="rounded-2xl border border-gray-200 bg-white p-4 shadow-2xs dark:border-gray-800 dark:bg-gray-900 space-y-3"
              >
                <div className="flex items-start justify-between gap-2 border-b border-gray-100 pb-2.5 dark:border-gray-800">
                  <div className="space-y-1">
                    <span
                      className={`inline-flex items-center rounded-md border px-2 py-0.5 text-[11px] font-bold ${appBadgeClass(p.product_code, p.product_id)}`}
                    >
                      {p.product_name}
                    </span>
                    <div className="text-sm font-bold text-gray-900 dark:text-white">
                      {p.full_name || "Chưa cập nhật tên"}
                    </div>
                    <div className="font-mono text-xs font-semibold text-emerald-700 dark:text-emerald-400">
                      {p.phone_number}
                    </div>
                  </div>
                  <div className="flex flex-col items-end gap-1 shrink-0">
                    {lic ? (
                      <>
                        <span
                          className={`rounded-md px-2 py-0.5 text-[11px] font-bold ${licenseStatusBadgeClass(p.license_status)}`}
                          title={lic.license_type}
                        >
                          {formatLicenseTypeLabel(
                            lic.license_type,
                            p.product_id,
                            allPlans,
                          )}
                        </span>
                        <span className="text-[11px] text-gray-600 dark:text-gray-300">
                          {new Date(lic.valid_until).toLocaleDateString("vi-VN")}
                        </span>
                      </>
                    ) : (
                      <span className="text-xs text-gray-400">Chưa có gói</span>
                    )}
                  </div>
                </div>

                {/* Thiết bị */}
                <div className="space-y-1.5 text-xs">
                  <div className="font-semibold text-gray-500 dark:text-gray-400">
                    Thiết bị ({devices.length})
                  </div>
                  {devices.length === 0 ? (
                    <div className="text-gray-400">Chưa có thiết bị đăng nhập</div>
                  ) : (
                    <div className="space-y-1.5">
                      {devices.map((d) => {
                        const platform = getDevicePlatform(d);
                        const ver = formatAppVersion(d.app_version);
                        return (
                          <div
                            key={`mob-dev-${d.id}`}
                            className="rounded-xl border border-gray-100 bg-gray-50/70 p-2.5 dark:border-gray-800 dark:bg-gray-950/50"
                          >
                            <div className="flex flex-wrap items-center gap-1.5">
                              <span
                                className={`font-semibold ${
                                  d.is_blacklisted
                                    ? "line-through text-red-500"
                                    : "text-gray-900 dark:text-white"
                                }`}
                              >
                                {getDeviceModelLabel(d)}
                              </span>
                              {platform && (
                                <span
                                  className={`rounded px-1.5 py-0.5 text-[10px] font-semibold ${platformBadgeClass(platform)}`}
                                >
                                  {platform}
                                </span>
                              )}
                              {ver && (
                                <span className="rounded bg-white px-1.5 py-0.5 font-mono text-[10px] font-semibold text-gray-700 border border-gray-200 dark:border-gray-700 dark:bg-gray-900 dark:text-gray-200">
                                  {ver}
                                </span>
                              )}
                              {d.is_blacklisted && (
                                <span className="rounded bg-red-50 px-1.5 py-0.5 text-[10px] font-bold text-red-600">
                                  Đã khóa
                                </span>
                              )}
                            </div>
                            <div className="mt-1 text-[11px] text-gray-500 dark:text-gray-400">
                              HĐH: {d.os_name || "Chưa rõ"}
                            </div>
                            {hasDeviceProfile(d.device_profile) && (
                              <div className="mt-1 flex flex-wrap gap-x-2 gap-y-0.5 text-[11px] text-gray-500 dark:text-gray-400">
                                {d.device_profile.screen_width_px &&
                                  d.device_profile.screen_height_px && (
                                    <span>
                                      Màn {d.device_profile.screen_width_px}×
                                      {d.device_profile.screen_height_px} (
                                      {d.device_profile.density_dpi || "?"}dpi)
                                    </span>
                                  )}
                                {d.device_profile.ram_total_mb ? (
                                  <span>
                                    RAM {formatMemoryMb(d.device_profile.ram_total_mb)}
                                  </span>
                                ) : null}
                                {typeof d.device_profile.free_disk_mb === "number" &&
                                  d.device_profile.free_disk_mb >= 0 && (
                                    <span
                                      className={
                                        d.device_profile.free_disk_mb < 1500
                                          ? "font-semibold text-red-600 dark:text-red-300"
                                          : ""
                                      }
                                    >
                                      Trống{" "}
                                      {formatMemoryMb(d.device_profile.free_disk_mb)}
                                    </span>
                                  )}
                                {d.device_profile.webview_version && (
                                  <span>WV {d.device_profile.webview_version}</span>
                                )}
                              </div>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>

                <div className="flex flex-wrap justify-end gap-2 border-t border-gray-100 pt-2.5 dark:border-gray-800">
                  <button
                    type="button"
                    onClick={() => openIssueModal(p)}
                    className="rounded-lg bg-brand-50 px-3 py-1.5 text-xs font-semibold text-brand-600 hover:bg-brand-100 dark:bg-brand-950/40 dark:text-brand-300"
                  >
                    + Cấp hạn
                  </button>
                  <button
                    type="button"
                    onClick={() => openEdit(p)}
                    className="rounded-lg bg-gray-100 px-3 py-1.5 text-xs font-semibold text-gray-700 hover:bg-gray-200 dark:bg-gray-800 dark:text-gray-200"
                  >
                    Sửa
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDeleteProfile(p)}
                    className="rounded-lg border border-red-200 bg-red-50 px-3 py-1.5 text-xs font-semibold text-red-600 hover:bg-red-100 dark:border-red-900/50 dark:bg-red-950/40 dark:text-red-300"
                  >
                    Xóa
                  </button>
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Modal Sửa hồ sơ theo App & Khóa thiết bị */}
      {editing && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-xs">
          <div className="flex max-h-[85vh] w-full max-w-2xl flex-col overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-2xl dark:border-gray-800 dark:bg-gray-900">
            <div className="flex items-center justify-between border-b border-gray-100 px-6 py-4 dark:border-gray-800">
              <div className="flex flex-wrap items-center gap-2">
                <h3 className="text-base font-bold text-gray-900 dark:text-white">
                  Hồ sơ: {editing.phone_number}
                </h3>
                <span
                  className={`inline-flex items-center rounded-md border px-2 py-0.5 text-xs font-bold ${appBadgeClass(editing.product_code, editing.product_id)}`}
                >
                  {editing.product_name}
                </span>
              </div>
              <button
                type="button"
                onClick={() => setEditing(null)}
                className="text-gray-400 hover:text-gray-600"
              >
                ✕
              </button>
            </div>

            <form
              onSubmit={handleSaveProfile}
              className="flex flex-1 flex-col overflow-hidden"
            >
              <div className="flex-1 space-y-4 overflow-y-auto p-6">
                <div className="grid gap-3 sm:grid-cols-2">
                  <label className="block text-xs">
                    <span className="font-semibold text-gray-700 dark:text-gray-300">
                      Số điện thoại *
                    </span>
                    <input
                      type="text"
                      required
                      value={editForm.phone_number}
                      onChange={(e) =>
                        setEditForm({
                          ...editForm,
                          phone_number: e.target.value,
                        })
                      }
                      className="mt-1 w-full rounded-xl border border-gray-200 bg-white px-3 py-2 text-sm dark:border-gray-700 dark:bg-gray-950 dark:text-white"
                    />
                  </label>
                  <label className="block text-xs">
                    <span className="font-semibold text-gray-700 dark:text-gray-300">
                      Họ và tên (riêng cho {editing.product_name})
                    </span>
                    <input
                      type="text"
                      value={editForm.full_name}
                      onChange={(e) =>
                        setEditForm({ ...editForm, full_name: e.target.value })
                      }
                      className="mt-1 w-full rounded-xl border border-gray-200 bg-white px-3 py-2 text-sm dark:border-gray-700 dark:bg-gray-950 dark:text-white"
                    />
                  </label>
                </div>

                <div className="grid gap-3 sm:grid-cols-2">
                  <label className="block text-xs">
                    <span className="font-semibold text-gray-700 dark:text-gray-300">
                      Email
                    </span>
                    <input
                      type="email"
                      value={editForm.email}
                      onChange={(e) =>
                        setEditForm({ ...editForm, email: e.target.value })
                      }
                      className="mt-1 w-full rounded-xl border border-gray-200 bg-white px-3 py-2 text-sm dark:border-gray-700 dark:bg-gray-950 dark:text-white"
                    />
                  </label>

                  <label className="block text-xs">
                    <span className="font-semibold text-gray-700 dark:text-gray-300">
                      Ngày hết hạn ({editing.product_name})
                    </span>
                    <input
                      type="date"
                      value={editForm.valid_until}
                      onChange={(e) =>
                        setEditForm({
                          ...editForm,
                          valid_until: e.target.value,
                        })
                      }
                      className="mt-1 w-full rounded-xl border border-gray-200 bg-white px-3 py-2 text-sm dark:border-gray-700 dark:bg-gray-950 dark:text-white"
                    />
                  </label>
                </div>

                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => quickExtend(30)}
                    className="rounded-lg bg-brand-50 px-3 py-1 text-xs font-semibold text-brand-700"
                  >
                    +30 ngày
                  </button>
                  <button
                    type="button"
                    onClick={() => quickExtend(90)}
                    className="rounded-lg bg-brand-50 px-3 py-1 text-xs font-semibold text-brand-700"
                  >
                    +90 ngày
                  </button>
                  <button
                    type="button"
                    onClick={() => quickExtend(365)}
                    className="rounded-lg bg-brand-50 px-3 py-1 text-xs font-semibold text-brand-700"
                  >
                    +1 năm
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      setEditForm((prev) => ({
                        ...prev,
                        valid_until: "2099-12-31",
                      }))
                    }
                    className="rounded-lg bg-amber-50 px-3 py-1 text-xs font-semibold text-amber-800"
                  >
                    Trọn đời (2099)
                  </button>
                </div>

                <label className="flex items-center gap-2 text-xs font-semibold text-gray-700 dark:text-gray-300">
                  <input
                    type="checkbox"
                    checked={editForm.is_sharing_locked}
                    onChange={(e) =>
                      setEditForm({
                        ...editForm,
                        is_sharing_locked: e.target.checked,
                      })
                    }
                    className="h-4 w-4 rounded border-gray-300 text-emerald-600"
                  />
                  Khóa chia sẻ thiết bị mới trên {editing.product_name}
                </label>

                {/* Danh sách thiết bị của riêng App này */}
                <div className="space-y-2 border-t border-gray-100 pt-3 dark:border-gray-800">
                  <div className="text-xs font-bold text-gray-800 dark:text-gray-200">
                    Thiết bị đã đăng nhập {editing.product_name} (
                    {editing.devices?.length || 0})
                  </div>
                  {!editing.devices?.length ? (
                    <p className="text-xs text-gray-400">Chưa có thiết bị.</p>
                  ) : (
                    <div className="divide-y divide-gray-100 rounded-xl border border-gray-200 dark:divide-gray-800 dark:border-gray-700">
                      {editing.devices.map((d) => {
                        const platform = getDevicePlatform(d);
                        const ver = formatAppVersion(d.app_version);
                        const dp = d.device_profile;
                        const hasProfile = hasDeviceProfile(dp);
                        const lowDisk =
                          typeof dp?.free_disk_mb === "number" &&
                          dp.free_disk_mb < 1500;
                        return (
                          <div
                            key={d.id}
                            className="space-y-2.5 px-3.5 py-3 text-xs"
                          >
                            <div className="flex items-start justify-between gap-2">
                              <div className="space-y-0.5">
                                <div className="flex flex-wrap items-center gap-1.5 font-semibold text-gray-900 dark:text-white">
                                  <span>{getDeviceModelLabel(d)}</span>
                                  {platform && (
                                    <span
                                      className={`rounded px-1.5 py-0.5 text-[10px] font-semibold ${platformBadgeClass(platform)}`}
                                    >
                                      {platform}
                                    </span>
                                  )}
                                  {ver && (
                                    <span className="rounded bg-gray-100 px-1.5 py-0.5 font-mono text-[10px] text-gray-700 dark:bg-gray-800 dark:text-gray-200">
                                      {ver}
                                    </span>
                                  )}
                                </div>
                                <div className="text-[11px] text-gray-500 dark:text-gray-400">
                                  HĐH: {d.os_name || "Chưa rõ"}
                                  {d.hostname &&
                                  d.device_model &&
                                  d.hostname !== d.device_model
                                    ? ` · Tên máy: ${d.hostname}`
                                    : ""}
                                </div>
                                <div className="font-mono text-[11px] text-gray-400">
                                  {d.machine_fingerprint.slice(0, 14)}...
                                </div>
                              </div>
                              <div className="flex shrink-0 items-center gap-1.5">
                                {hasProfile && (
                                  <button
                                    type="button"
                                    onClick={() => {
                                      const text = formatAvdCopyText(d);
                                      void navigator.clipboard
                                        ?.writeText(text)
                                        .then(() =>
                                          onNotify(
                                            "Đã sao chép cấu hình thiết bị (AVD) vào clipboard.",
                                          ),
                                        )
                                        .catch(() =>
                                          onNotify(
                                            "Không thể truy cập clipboard trình duyệt.",
                                          ),
                                        );
                                    }}
                                    className="rounded-lg border border-emerald-200 bg-emerald-50 px-2.5 py-1 text-[11px] font-semibold text-emerald-700 hover:bg-emerald-100 dark:border-emerald-900/50 dark:bg-emerald-950/40 dark:text-emerald-300"
                                  >
                                    Chép cấu hình AVD
                                  </button>
                                )}
                                <button
                                  type="button"
                                  disabled={togglingDeviceId === d.id}
                                  onClick={() =>
                                    handleToggleDevice(d.id, d.is_blacklisted)
                                  }
                                  className={`shrink-0 rounded-lg px-2.5 py-1 text-xs font-semibold ${
                                    d.is_blacklisted
                                      ? "bg-success-600 text-white"
                                      : "border border-red-200 bg-red-50 text-red-600"
                                  }`}
                                >
                                  {d.is_blacklisted ? "Mở khóa" : "Khóa máy"}
                                </button>
                              </div>
                            </div>

                            {hasProfile ? (
                              <div className="rounded-lg border border-gray-100 bg-gray-50/80 p-2.5 dark:border-gray-800 dark:bg-gray-950/50">
                                <div className="mb-1.5 text-[11px] font-bold text-gray-700 dark:text-gray-300">
                                  Hồ sơ kỹ thuật thiết bị (Tái hiện máy ảo AVD)
                                </div>
                                <dl className="grid grid-cols-1 gap-x-4 gap-y-1.5 text-[11px] sm:grid-cols-2">
                                  <div>
                                    <dt className="text-gray-400">Hãng / Model</dt>
                                    <dd className="font-medium text-gray-800 dark:text-gray-200">
                                      {[dp.manufacturer, dp.model]
                                        .filter(Boolean)
                                        .join(" ") || "—"}
                                    </dd>
                                  </div>
                                  <div>
                                    <dt className="text-gray-400">Bản ROM / Build</dt>
                                    <dd className="font-mono text-gray-800 dark:text-gray-200 break-all">
                                      {dp.rom_build || "—"}
                                    </dd>
                                  </div>
                                  <div>
                                    <dt className="text-gray-400">Android / SDK</dt>
                                    <dd className="font-medium text-gray-800 dark:text-gray-200">
                                      {dp.android_release
                                        ? `Android ${dp.android_release}`
                                        : "—"}
                                      {dp.sdk_int ? ` (API ${dp.sdk_int})` : ""}
                                    </dd>
                                  </div>
                                  <div>
                                    <dt className="text-gray-400">ABI hỗ trợ</dt>
                                    <dd className="font-mono text-gray-800 dark:text-gray-200">
                                      {dp.abis && dp.abis.length > 0
                                        ? dp.abis.join(", ")
                                        : "—"}
                                    </dd>
                                  </div>
                                  <div>
                                    <dt className="text-gray-400">
                                      Màn hình (WxH · DPI · Font)
                                    </dt>
                                    <dd className="font-mono text-gray-800 dark:text-gray-200">
                                      {dp.screen_width_px && dp.screen_height_px
                                        ? `${dp.screen_width_px} × ${dp.screen_height_px} px`
                                        : "—"}
                                      {dp.density_dpi
                                        ? ` · ${dp.density_dpi} dpi`
                                        : ""}
                                      {typeof dp.font_scale === "number"
                                        ? ` · fontScale ${dp.font_scale}`
                                        : ""}
                                    </dd>
                                  </div>
                                  <div>
                                    <dt className="text-gray-400">
                                      Android System WebView
                                    </dt>
                                    <dd className="font-mono text-gray-800 dark:text-gray-200 break-all">
                                      {dp.webview_package || dp.webview_version
                                        ? [dp.webview_package, dp.webview_version]
                                            .filter(Boolean)
                                            .join(" · v")
                                        : "—"}
                                    </dd>
                                  </div>
                                  <div>
                                    <dt className="text-gray-400">Tổng RAM</dt>
                                    <dd className="font-medium text-gray-800 dark:text-gray-200">
                                      {dp.ram_total_mb
                                        ? `${formatMemoryMb(dp.ram_total_mb)} (${dp.ram_total_mb} MB)`
                                        : "—"}
                                    </dd>
                                  </div>
                                  <div>
                                    <dt className="text-gray-400">
                                      Bộ nhớ trong còn trống
                                    </dt>
                                    <dd
                                      className={`font-medium ${
                                        lowDisk
                                          ? "text-red-600 dark:text-red-300"
                                          : "text-gray-800 dark:text-gray-200"
                                      }`}
                                    >
                                      {typeof dp.free_disk_mb === "number" &&
                                      dp.free_disk_mb >= 0
                                        ? `${formatMemoryMb(dp.free_disk_mb)} (${dp.free_disk_mb} MB)`
                                        : "—"}
                                      {lowDisk && (
                                        <span className="ml-1.5 rounded bg-red-100 px-1.5 py-0.5 text-[10px] font-bold text-red-700 dark:bg-red-950/60 dark:text-red-300">
                                          Thiếu chỗ tải bản đồ (&lt;1.5 GB)
                                        </span>
                                      )}
                                    </dd>
                                  </div>
                                </dl>
                              </div>
                            ) : (
                              <div className="text-[11px] italic text-gray-400">
                                Thiết bị chạy phiên bản cũ (hoặc Windows) — chưa gửi hồ sơ kỹ thuật AVD chi tiết.
                              </div>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              </div>

              <div className="flex justify-end gap-2 border-t border-gray-100 px-6 py-4 dark:border-gray-800">
                <button
                  type="button"
                  onClick={() => setEditing(null)}
                  className="rounded-xl px-4 py-2 text-sm font-medium text-gray-600 hover:bg-gray-100"
                >
                  Hủy
                </button>
                <button
                  type="submit"
                  disabled={savingProfile}
                  className="rounded-xl bg-brand-500 px-5 py-2 text-sm font-semibold text-white hover:bg-brand-600 disabled:opacity-50"
                >
                  {savingProfile ? "Đang lưu..." : "Lưu thay đổi"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal Cấp bản quyền thủ công theo App của hồ sơ */}
      {issueProfile && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-xs">
          <form
            onSubmit={handleIssueLicense}
            className="w-full max-w-md space-y-4 rounded-2xl border border-gray-200 bg-white p-6 shadow-2xl dark:border-gray-800 dark:bg-gray-900"
          >
            <div className="flex items-center justify-between border-b border-gray-100 pb-3 dark:border-gray-800">
              <div className="flex flex-wrap items-center gap-2">
                <h3 className="text-base font-bold text-gray-900 dark:text-white">
                  Cấp hạn: {issueProfile.phone_number}
                </h3>
                <span
                  className={`inline-flex items-center rounded-md border px-2 py-0.5 text-[11px] font-bold ${appBadgeClass(issueProfile.product_code, issueProfile.product_id)}`}
                >
                  {issueProfile.product_name}
                </span>
              </div>
              <button
                type="button"
                onClick={() => setIssueProfile(null)}
                className="text-gray-400"
              >
                ✕
              </button>
            </div>

            <label className="block text-xs">
              <span className="font-semibold text-gray-700 dark:text-gray-300">
                Gói bản quyền ({issueProfile.product_name})
              </span>
              <select
                value={issueForm.plan_id ? String(issueForm.plan_id) : "TRIAL"}
                onChange={(e) => {
                  const val = e.target.value;
                  if (val === "TRIAL") {
                    setIssueForm((f) => ({
                      ...f,
                      plan_id: null,
                      license_type: "TRIAL",
                      duration_days: issueProductTrialDays ?? f.duration_days,
                    }));
                  } else {
                    const p = issueModalPlans.find(
                      (item) => item.id === Number(val),
                    );
                    if (p) {
                      setIssueForm({
                        product_id: issueProfile.product_id,
                        plan_id: p.id,
                        license_type: p.code,
                        duration_days: p.duration_days,
                      });
                    }
                  }
                }}
                className="mt-1 w-full rounded-xl border border-gray-200 bg-white px-3 py-2 text-sm dark:border-gray-700 dark:bg-gray-950 dark:text-white"
              >
                <option value="TRIAL">
                  {issueProductTrialDays
                    ? `Dùng thử (${issueProductTrialDays} ngày)`
                    : "Dùng thử"}
                </option>
                {issueModalPlans.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name} ({p.duration_days} ngày —{" "}
                    {p.price_vnd.toLocaleString("vi-VN")} đ)
                  </option>
                ))}
              </select>
            </label>

            <label className="block text-xs">
              <span className="font-semibold text-gray-700 dark:text-gray-300">
                Số ngày cấp thêm *
              </span>
              <input
                type="number"
                min={1}
                required
                value={issueForm.duration_days}
                onChange={(e) =>
                  setIssueForm((f) => ({
                    ...f,
                    duration_days: Number(e.target.value) || 0,
                  }))
                }
                className="mt-1 w-full rounded-xl border border-gray-200 bg-white px-3 py-2 text-sm font-bold dark:border-gray-700 dark:bg-gray-950 dark:text-white"
              />
            </label>

            <div className="flex justify-end gap-2 border-t border-gray-100 pt-3 dark:border-gray-800">
              <button
                type="button"
                onClick={() => setIssueProfile(null)}
                className="rounded-xl px-4 py-2 text-sm text-gray-600 hover:bg-gray-100"
              >
                Hủy
              </button>
              <button
                type="submit"
                className="rounded-xl bg-brand-500 px-4 py-2 text-sm font-semibold text-white hover:bg-brand-600"
              >
                Xác nhận cấp
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
