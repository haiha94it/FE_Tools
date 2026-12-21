"use client";

import {
  deleteAdminCustomer,
  fetchAdminCustomers,
  fetchAdminPricingPlans,
  issueAdminLicense,
  toggleAdminDeviceBlacklist,
  updateAdminCustomer,
} from "@/services/licensing.service";
import type {
  AdminCustomer,
  AdminPricingPlan,
  AdminProduct,
} from "@/types/storefront";
import axios from "axios";
import { useCallback, useEffect, useState } from "react";
import * as XLSX from "xlsx";

interface CustomersTabProps {
  products: AdminProduct[];
  selectedProductId: number | null;
  refreshSignal: number;
  onNotify: (msg: string) => void;
}

function getErrorText(err: unknown, fallback: string): string {
  if (axios.isAxiosError(err)) {
    const body = err.response?.data as { message?: string; detail?: string } | undefined;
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

/** Tab quản lý khách hàng, cấp/gia hạn bản quyền và khóa thiết bị theo sản phẩm. */
export default function CustomersTab({
  products,
  selectedProductId,
  refreshSignal,
  onNotify,
}: CustomersTabProps) {
  const [customers, setCustomers] = useState<AdminCustomer[]>([]);
  const [plans, setPlans] = useState<AdminPricingPlan[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");

  // Edit customer modal
  const [editing, setEditing] = useState<AdminCustomer | null>(null);
  const [editForm, setEditForm] = useState({
    phone_number: "",
    full_name: "",
    email: "",
    referral_reward_days: 0,
    valid_until: "",
  });
  const [savingCustomer, setSavingCustomer] = useState(false);
  const [togglingDeviceId, setTogglingDeviceId] = useState<number | null>(null);

  // Issue license modal
  const [issueCustomer, setIssueCustomer] = useState<AdminCustomer | null>(null);
  const [issueForm, setIssueForm] = useState<{
    product_id: number | null;
    plan_id: number | null;
    license_type: string;
    duration_days: number;
  }>({
    product_id: selectedProductId,
    plan_id: null,
    license_type: "TRIAL",
    duration_days: 5,
  });

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const [custList, planList] = await Promise.all([
        fetchAdminCustomers(selectedProductId),
        fetchAdminPricingPlans(selectedProductId),
      ]);
      setCustomers(custList);
      setPlans(planList.filter((p) => p.is_active && !p.agency));
    } catch {
      onNotify("Không thể tải danh sách khách hàng.");
    } finally {
      setLoading(false);
    }
  }, [selectedProductId, onNotify]);

  const [prevFetchDeps, setPrevFetchDeps] = useState({
    selectedProductId,
    refreshSignal,
  });
  if (
    prevFetchDeps.selectedProductId !== selectedProductId ||
    prevFetchDeps.refreshSignal !== refreshSignal
  ) {
    setPrevFetchDeps({ selectedProductId, refreshSignal });
    setLoading(true);
  }

  useEffect(() => {
    let active = true;
    const run = async () => {
      try {
        const [custList, planList] = await Promise.all([
          fetchAdminCustomers(selectedProductId),
          fetchAdminPricingPlans(selectedProductId),
        ]);
        if (active) {
          setCustomers(custList);
          setPlans(planList.filter((p) => p.is_active && !p.agency));
        }
      } catch {
        if (active) onNotify("Không thể tải danh sách khách hàng.");
      } finally {
        if (active) setLoading(false);
      }
    };
    void run();
    return () => {
      active = false;
    };
  }, [selectedProductId, onNotify, refreshSignal]);

  const filtered = customers.filter((c) => {
    if (!search.trim()) return true;
    const q = search.trim().toLowerCase();
    return (
      c.phone_number.toLowerCase().includes(q) ||
      (c.full_name || "").toLowerCase().includes(q) ||
      (c.referral_code || "").toLowerCase().includes(q)
    );
  });

  const openEdit = (c: AdminCustomer) => {
    setEditing(c);
    setEditForm({
      phone_number: c.phone_number,
      full_name: c.full_name || "",
      email: c.email || "",
      referral_reward_days: c.referral_reward_days || 0,
      valid_until: formatDateInput(c.current_license?.valid_until),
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

  const handleSaveCustomer = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing) return;
    setSavingCustomer(true);
    try {
      await updateAdminCustomer(editing.id, {
        phone_number: editForm.phone_number,
        full_name: editForm.full_name,
        email: editForm.email,
        referral_reward_days: Number(editForm.referral_reward_days) || 0,
        valid_until: editForm.valid_until || null,
      });
      onNotify(`Đã cập nhật khách hàng ${editForm.phone_number}.`);
      setEditing(null);
      await loadData();
    } catch (err) {
      alert(getErrorText(err, "Không thể cập nhật khách hàng."));
    } finally {
      setSavingCustomer(false);
    }
  };

  const handleToggleDevice = async (deviceId: number, current?: boolean) => {
    if (!confirm(`Xác nhận ${current ? "mở khóa" : "khóa"} thiết bị này?`)) return;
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

  const openIssueModal = (c: AdminCustomer) => {
    setIssueCustomer(c);
    const defaultProduct =
      selectedProductId || c.product || products[0]?.id || null;
    const firstPlan = plans[0];
    if (firstPlan) {
      setIssueForm({
        product_id: firstPlan.product || defaultProduct,
        plan_id: firstPlan.id,
        license_type: firstPlan.code,
        duration_days: firstPlan.duration_days,
      });
    } else {
      setIssueForm({
        product_id: defaultProduct,
        plan_id: null,
        license_type: "TRIAL",
        duration_days: 5,
      });
    }
  };

  const handleIssueLicense = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!issueCustomer) return;
    try {
      await issueAdminLicense({
        customer_id: issueCustomer.id,
        product_id: issueForm.product_id || undefined,
        plan_id: issueForm.plan_id,
        license_type: issueForm.license_type,
        duration_days: issueForm.duration_days,
      });
      onNotify(`Đã cấp bản quyền cho ${issueCustomer.phone_number}.`);
      setIssueCustomer(null);
      await loadData();
    } catch (err) {
      alert(getErrorText(err, "Không thể cấp bản quyền."));
    }
  };

  const handleDeleteCustomer = async (c: AdminCustomer) => {
    if (!confirm(`Xác nhận xóa khách hàng ${c.phone_number}?`)) return;
    try {
      await deleteAdminCustomer(c.id);
      onNotify(`Đã xóa khách hàng ${c.phone_number}.`);
      await loadData();
    } catch (err) {
      alert(getErrorText(err, "Xóa khách hàng thất bại."));
    }
  };

  const handleExportExcel = () => {
    if (filtered.length === 0) return;
    const rows = filtered.map((c, idx) => ({
      STT: idx + 1,
      "Số điện thoại": c.phone_number,
      "Họ tên": c.full_name || "",
      "Sản phẩm": c.product_name || c.current_license?.product_name || "",
      "Gói bản quyền": c.current_license?.license_type || "Chưa có",
      "Trạng thái": c.current_license?.is_valid ? "Còn hạn" : "Hết hạn",
      "Hạn sử dụng": c.current_license
        ? new Date(c.current_license.valid_until).toLocaleDateString("vi-VN")
        : "—",
      "Thiết bị": c.devices?.length || 0,
      "Ngày đăng ký": new Date(c.created_at).toLocaleString("vi-VN"),
    }));
    const sheet = XLSX.utils.json_to_sheet(rows);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, sheet, "KhachHang");
    XLSX.writeFile(
      wb,
      `Danh_sach_khach_hang_${new Date().toISOString().slice(0, 10)}.xlsx`,
    );
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-3">
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Tìm SĐT, họ tên, mã giới thiệu..."
            className="w-72 rounded-xl border border-gray-200 bg-white px-3.5 py-2 text-xs text-gray-900 dark:border-gray-700 dark:bg-gray-900 dark:text-white"
          />
          <span className="text-xs text-gray-500">
            Hiển thị <strong>{filtered.length}</strong> / {customers.length} khách
          </span>
        </div>

        <button
          type="button"
          onClick={handleExportExcel}
          disabled={filtered.length === 0}
          className="rounded-xl border border-success-200 bg-success-50 px-3.5 py-2 text-xs font-semibold text-success-700 hover:bg-success-100 disabled:opacity-50 dark:border-success-900/50 dark:bg-success-950/40 dark:text-success-300"
        >
          Xuất Excel ({filtered.length})
        </button>
      </div>

      <div className="overflow-x-auto rounded-2xl border border-gray-200 bg-white dark:border-gray-800 dark:bg-gray-900">
        <table className="min-w-full text-left text-sm">
          <thead className="border-b border-gray-100 bg-gray-50/70 text-xs text-gray-500 dark:border-gray-800 dark:bg-gray-950/30 dark:text-gray-400">
            <tr>
              <th className="px-4 py-3">SĐT</th>
              <th className="px-4 py-3">Họ tên</th>
              <th className="px-4 py-3">Bản quyền hiện tại</th>
              <th className="px-4 py-3">Hạn sử dụng</th>
              <th className="px-4 py-3">Thiết bị</th>
              <th className="px-4 py-3">Hoạt động gần nhất</th>
              <th className="px-4 py-3 text-right">Thao tác</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100 dark:divide-gray-800">
            {loading ? (
              <tr>
                <td colSpan={7} className="px-4 py-8 text-center text-gray-400">
                  Đang tải...
                </td>
              </tr>
            ) : filtered.length === 0 ? (
              <tr>
                <td colSpan={7} className="px-4 py-8 text-center text-gray-400">
                  Không có khách hàng phù hợp.
                </td>
              </tr>
            ) : (
              filtered.map((c) => {
                const lic = c.current_license;
                return (
                  <tr
                    key={c.id}
                    className="hover:bg-gray-50/50 dark:hover:bg-gray-800/30"
                  >
                    <td className="px-4 py-3 font-semibold text-gray-900 dark:text-white">
                      {c.phone_number}
                    </td>
                    <td className="px-4 py-3 text-gray-700 dark:text-gray-200">
                      {c.full_name || "—"}
                    </td>
                    <td className="px-4 py-3">
                      {lic ? (
                        <span
                          className={`rounded-md px-2 py-0.5 text-xs font-bold ${
                            lic.is_valid
                              ? "bg-success-50 text-success-700 dark:bg-success-950/40 dark:text-success-300"
                              : "bg-error-50 text-error-700 dark:bg-error-950/40 dark:text-error-300"
                          }`}
                        >
                          {lic.license_type}
                        </span>
                      ) : (
                        <span className="text-xs text-gray-400">Chưa có</span>
                      )}
                    </td>
                    <td className="px-4 py-3 text-xs text-gray-700 dark:text-gray-300">
                      {lic
                        ? new Date(lic.valid_until).toLocaleDateString("vi-VN")
                        : "—"}
                    </td>
                    <td className="px-4 py-3 text-xs text-gray-500">
                      {c.devices?.length || 0} máy
                    </td>
                    <td className="px-4 py-3 text-xs text-gray-500">
                      {c.last_used_at
                        ? new Date(c.last_used_at).toLocaleString("vi-VN")
                        : "Chưa hoạt động"}
                    </td>
                    <td className="px-4 py-3 text-right">
                      <div className="inline-flex gap-1.5">
                        <button
                          type="button"
                          onClick={() => openIssueModal(c)}
                          className="rounded-lg bg-brand-50 px-2.5 py-1 text-xs font-semibold text-brand-600 hover:bg-brand-100 dark:bg-brand-950/40 dark:text-brand-300"
                        >
                          + Cấp hạn
                        </button>
                        <button
                          type="button"
                          onClick={() => openEdit(c)}
                          className="rounded-lg bg-gray-100 px-2.5 py-1 text-xs font-semibold text-gray-700 hover:bg-gray-200 dark:bg-gray-800 dark:text-gray-200"
                        >
                          Sửa
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteCustomer(c)}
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

      {/* Modal Sửa khách hàng & Khóa thiết bị */}
      {editing && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-xs">
          <div className="flex max-h-[85vh] w-full max-w-2xl flex-col overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-2xl dark:border-gray-800 dark:bg-gray-900">
            <div className="flex items-center justify-between border-b border-gray-100 px-6 py-4 dark:border-gray-800">
              <h3 className="text-base font-bold text-gray-900 dark:text-white">
                Chi tiết khách hàng: {editing.phone_number}
              </h3>
              <button
                type="button"
                onClick={() => setEditing(null)}
                className="text-gray-400 hover:text-gray-600"
              >
                ✕
              </button>
            </div>

            <form
              onSubmit={handleSaveCustomer}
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
                        setEditForm({ ...editForm, phone_number: e.target.value })
                      }
                      className="mt-1 w-full rounded-xl border border-gray-200 bg-white px-3 py-2 text-sm dark:border-gray-700 dark:bg-gray-950 dark:text-white"
                    />
                  </label>
                  <label className="block text-xs">
                    <span className="font-semibold text-gray-700 dark:text-gray-300">
                      Họ và tên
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
                      Ngày hết hạn bản quyền
                    </span>
                    <input
                      type="date"
                      value={editForm.valid_until}
                      onChange={(e) =>
                        setEditForm({ ...editForm, valid_until: e.target.value })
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
                      setEditForm((prev) => ({ ...prev, valid_until: "2099-12-31" }))
                    }
                    className="rounded-lg bg-amber-50 px-3 py-1 text-xs font-semibold text-amber-800"
                  >
                    Trọn đời (2099)
                  </button>
                </div>

                {/* Danh sách thiết bị */}
                <div className="space-y-2 border-t border-gray-100 pt-3 dark:border-gray-800">
                  <div className="text-xs font-bold text-gray-800 dark:text-gray-200">
                    Thiết bị đã đăng nhập ({editing.devices?.length || 0})
                  </div>
                  {!editing.devices?.length ? (
                    <p className="text-xs text-gray-400">Chưa có thiết bị.</p>
                  ) : (
                    <div className="divide-y divide-gray-100 rounded-xl border border-gray-200 dark:divide-gray-800 dark:border-gray-700">
                      {editing.devices.map((d) => (
                        <div
                          key={d.id}
                          className="flex items-center justify-between gap-2 px-3 py-2 text-xs"
                        >
                          <div>
                            <div className="font-semibold text-gray-900 dark:text-white">
                              {d.hostname || "Thiết bị"} ({d.os_name || "OS"})
                            </div>
                            <div className="font-mono text-[11px] text-gray-400">
                              {d.machine_fingerprint.slice(0, 14)}...
                            </div>
                          </div>
                          <button
                            type="button"
                            disabled={togglingDeviceId === d.id}
                            onClick={() =>
                              handleToggleDevice(d.id, d.is_blacklisted)
                            }
                            className={`rounded-lg px-2.5 py-1 text-xs font-semibold ${
                              d.is_blacklisted
                                ? "bg-success-600 text-white"
                                : "border border-red-200 bg-red-50 text-red-600"
                            }`}
                          >
                            {d.is_blacklisted ? "Mở khóa" : "Khóa máy"}
                          </button>
                        </div>
                      ))}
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
                  disabled={savingCustomer}
                  className="rounded-xl bg-brand-500 px-5 py-2 text-sm font-semibold text-white hover:bg-brand-600 disabled:opacity-50"
                >
                  {savingCustomer ? "Đang lưu..." : "Lưu thay đổi"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal Cấp bản quyền thủ công */}
      {issueCustomer && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-xs">
          <form
            onSubmit={handleIssueLicense}
            className="w-full max-w-md space-y-4 rounded-2xl border border-gray-200 bg-white p-6 shadow-2xl dark:border-gray-800 dark:bg-gray-900"
          >
            <div className="flex items-center justify-between border-b border-gray-100 pb-3 dark:border-gray-800">
              <h3 className="text-base font-bold text-gray-900 dark:text-white">
                Cấp hạn bản quyền: {issueCustomer.phone_number}
              </h3>
              <button
                type="button"
                onClick={() => setIssueCustomer(null)}
                className="text-gray-400"
              >
                ✕
              </button>
            </div>

            <label className="block text-xs">
              <span className="font-semibold text-gray-700 dark:text-gray-300">
                Gói bản quyền
              </span>
              <select
                value={
                  issueForm.plan_id
                    ? String(issueForm.plan_id)
                    : "TRIAL"
                }
                onChange={(e) => {
                  const val = e.target.value;
                  if (val === "TRIAL") {
                    setIssueForm((f) => ({
                      ...f,
                      plan_id: null,
                      license_type: "TRIAL",
                      duration_days: 5,
                    }));
                  } else {
                    const p = plans.find((item) => item.id === Number(val));
                    if (p) {
                      setIssueForm({
                        product_id: p.product || fProductFallback(selectedProductId, products),
                        plan_id: p.id,
                        license_type: p.code,
                        duration_days: p.duration_days,
                      });
                    }
                  }
                }}
                className="mt-1 w-full rounded-xl border border-gray-200 bg-white px-3 py-2 text-sm dark:border-gray-700 dark:bg-gray-950 dark:text-white"
              >
                <option value="TRIAL">Dùng thử (TRIAL — 5 ngày)</option>
                {plans.map((p) => (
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
                onClick={() => setIssueCustomer(null)}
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

function fProductFallback(
  selectedProductId: number | null,
  products: AdminProduct[],
): number | null {
  return selectedProductId || products[0]?.id || null;
}
