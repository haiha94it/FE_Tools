"use client";

import {
  createAdminPricingPlan,
  deleteAdminPricingPlan,
  fetchAdminPricingPlans,
  updateAdminPricingPlan,
} from "@/services/licensing.service";
import type { AdminPricingPlan, AdminProduct } from "@/types/storefront";
import axios from "axios";
import { useCallback, useEffect, useState } from "react";

interface PricingPlansTabProps {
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

/** Tab quản lý bảng giá bản quyền theo từng sản phẩm (không giới hạn số gói). */
export default function PricingPlansTab({
  products,
  selectedProductId,
  refreshSignal,
  onNotify,
}: PricingPlansTabProps) {
  const [plans, setPlans] = useState<AdminPricingPlan[]>([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<AdminPricingPlan | null>(null);
  const [saving, setSaving] = useState(false);

  const [form, setForm] = useState({
    product_id: selectedProductId || products[0]?.id || 0,
    name: "",
    code: "",
    price_vnd: "",
    duration_days: "30",
    device_limit: "1",
    description: "",
    is_lifetime: false,
    is_active: true,
    is_recommended: false,
    sort_order: "1",
  });

  const loadPlans = useCallback(async () => {
    setLoading(true);
    try {
      const data = await fetchAdminPricingPlans(selectedProductId);
      setPlans(data.filter((p) => !p.agency));
    } catch {
      onNotify("Không thể tải bảng giá.");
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
        const data = await fetchAdminPricingPlans(selectedProductId);
        if (active) setPlans(data.filter((p) => !p.agency));
      } catch {
        if (active) onNotify("Không thể tải bảng giá.");
      } finally {
        if (active) setLoading(false);
      }
    };
    void run();
    return () => {
      active = false;
    };
  }, [selectedProductId, onNotify, refreshSignal]);

  const openCreate = () => {
    setEditing(null);
    setForm({
      product_id: selectedProductId || products[0]?.id || 0,
      name: "",
      code: "",
      price_vnd: "",
      duration_days: "30",
      device_limit: "1",
      description: "",
      is_lifetime: false,
      is_active: true,
      is_recommended: false,
      sort_order: String(plans.length + 1),
    });
    setModalOpen(true);
  };

  const openEdit = (p: AdminPricingPlan) => {
    const isLife = p.duration_days >= 36500;
    setEditing(p);
    setForm({
      product_id: p.product || selectedProductId || products[0]?.id || 0,
      name: p.name,
      code: p.code,
      price_vnd: String(p.price_vnd),
      duration_days: isLife ? "" : String(p.duration_days),
      device_limit: String(p.device_limit || 1),
      description: p.description || "",
      is_lifetime: isLife,
      is_active: p.is_active,
      is_recommended: Boolean(p.is_recommended),
      sort_order: String(p.sort_order || 1),
    });
    setModalOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    const price = Number(form.price_vnd);
    const duration = form.is_lifetime ? 36500 : Number(form.duration_days);
    if (!form.name.trim() || !form.code.trim()) {
      alert("Vui lòng nhập đầy đủ tên gói và mã gói.");
      return;
    }
    if (Number.isNaN(price) || price < 0) {
      alert("Giá bán phải là số không âm.");
      return;
    }
    if (!form.is_lifetime && (Number.isNaN(duration) || duration < 1)) {
      alert("Số ngày sử dụng phải từ 1 ngày trở lên.");
      return;
    }

    setSaving(true);
    try {
      const payload = {
        product: form.product_id || undefined,
        product_id: form.product_id || undefined,
        name: form.name.trim(),
        code: form.code.trim().toUpperCase(),
        price_vnd: price,
        duration_days: duration,
        device_limit: Number(form.device_limit) || 1,
        description: form.description.trim(),
        is_active: form.is_active,
        is_recommended: form.is_recommended,
        sort_order: Number(form.sort_order) || 1,
      };
      if (editing) {
        await updateAdminPricingPlan(editing.id, payload);
        onNotify(`Đã cập nhật gói "${payload.name}".`);
      } else {
        await createAdminPricingPlan(payload);
        onNotify(`Đã tạo gói "${payload.name}".`);
      }
      setModalOpen(false);
      await loadPlans();
    } catch (err) {
      alert(getErrorText(err, "Không thể lưu gói giá."));
    } finally {
      setSaving(false);
    }
  };

  const handleToggleActive = async (p: AdminPricingPlan) => {
    try {
      await updateAdminPricingPlan(p.id, { is_active: !p.is_active });
      onNotify(`Đã ${!p.is_active ? "mở bán" : "tạm ngưng"} gói "${p.name}".`);
      await loadPlans();
    } catch (err) {
      alert(getErrorText(err, "Không thể đổi trạng thái gói giá."));
    }
  };

  /** Bật/tắt gói khuyên dùng và tải lại danh sách để phản ánh quy tắc duy nhất mỗi sản phẩm từ BE. */
  const handleToggleRecommended = async (p: AdminPricingPlan) => {
    const nextValue = !p.is_recommended;
    try {
      await updateAdminPricingPlan(p.id, { is_recommended: nextValue });
      onNotify(
        nextValue
          ? `Đã đặt "${p.name}" làm gói khuyên dùng.`
          : `Đã bỏ gắn gói khuyên dùng cho "${p.name}".`,
      );
      await loadPlans();
    } catch (err) {
      alert(getErrorText(err, "Không thể cập nhật trạng thái gói khuyên dùng."));
    }
  };

  const handleDelete = async (p: AdminPricingPlan) => {
    if (!confirm(`Xác nhận xóa gói giá "${p.name}" (${p.code})?`)) return;
    try {
      await deleteAdminPricingPlan(p.id);
      onNotify(`Đã xóa gói giá "${p.name}".`);
      await loadPlans();
    } catch (err) {
      alert(
        getErrorText(
          err,
          "Gói đã có giao dịch liên kết, hãy tắt bán thay vì xóa.",
        ),
      );
    }
  };

  const getProductName = (p: AdminPricingPlan) =>
    p.product_name ||
    products.find((prod) => prod.id === p.product)?.name ||
    "Mặc định";

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-gray-200 bg-white p-5 dark:border-gray-800 dark:bg-gray-900">
        <div>
          <h2 className="text-lg font-bold text-gray-900 dark:text-white">
            Bảng giá niêm yết ({plans.length} gói)
          </h2>
          <p className="text-xs text-gray-500 dark:text-gray-400">
            Tạo và chỉnh sửa gói bản quyền theo từng sản phẩm. Không giới hạn số lượng gói.
          </p>
        </div>
        <button
          type="button"
          onClick={openCreate}
          className="rounded-xl bg-brand-500 px-4 py-2 text-xs font-semibold text-white transition hover:bg-brand-600"
        >
          + Thêm gói giá
        </button>
      </div>

      {loading ? (
        <div className="rounded-2xl border border-gray-200 bg-white p-10 text-center text-sm text-gray-400 dark:border-gray-800 dark:bg-gray-900">
          Đang tải bảng giá...
        </div>
      ) : plans.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-gray-300 bg-white p-10 text-center dark:border-gray-700 dark:bg-gray-900">
          <p className="text-sm text-gray-500">
            Chưa có gói giá nào cho sản phẩm đang chọn.
          </p>
          <button
            type="button"
            onClick={openCreate}
            className="mt-4 rounded-xl bg-brand-500 px-4 py-2 text-xs font-semibold text-white hover:bg-brand-600"
          >
            Tạo gói giá đầu tiên
          </button>
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {plans.map((p) => (
            <div
              key={p.id}
              className={`flex flex-col justify-between rounded-2xl border bg-white p-5 shadow-2xs dark:bg-gray-900 ${
                p.is_recommended
                  ? "border-emerald-500 ring-1 ring-emerald-500/20 dark:border-emerald-500"
                  : "border-gray-200 dark:border-gray-800"
              }`}
            >
              <div>
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="inline-block rounded bg-emerald-50 px-2 py-0.5 text-[11px] font-semibold text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-300">
                        {getProductName(p)}
                      </span>
                      {p.is_recommended && (
                        <span className="inline-block rounded-full bg-emerald-600 px-2 py-0.5 text-[11px] font-semibold text-white">
                          ★ Khuyên dùng
                        </span>
                      )}
                    </div>
                    <h3 className="mt-2 text-base font-bold text-gray-900 dark:text-white">
                      {p.name}
                    </h3>
                    <p className="font-mono text-xs text-gray-400">
                      Mã: {p.code}
                    </p>
                  </div>
                  <span
                    className={`shrink-0 rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                      p.is_active
                        ? "bg-success-50 text-success-700 dark:bg-success-950/40 dark:text-success-300"
                        : "bg-gray-100 text-gray-500 dark:bg-gray-800"
                    }`}
                  >
                    {p.is_active ? "Mở bán" : "Tạm ngưng"}
                  </span>
                </div>

                <div className="my-4">
                  <span className="text-2xl font-extrabold text-brand-600 dark:text-brand-400">
                    {p.price_vnd.toLocaleString("vi-VN")} đ
                  </span>
                  <span className="text-xs text-gray-500">
                    {" "}
                    /{" "}
                    {p.duration_days >= 36500
                      ? "Trọn đời"
                      : `${p.duration_days} ngày`}{" "}
                    · {p.device_limit || 1} thiết bị
                  </span>
                </div>
                {p.description && (
                  <p className="text-xs text-gray-500 dark:text-gray-400">
                    {p.description}
                  </p>
                )}
              </div>

              <div className="mt-4 flex flex-wrap items-center justify-end gap-2 border-t border-gray-100 pt-3 dark:border-gray-800">
                <button
                  type="button"
                  role="switch"
                  aria-checked={Boolean(p.is_recommended)}
                  onClick={() => handleToggleRecommended(p)}
                  className={`rounded-lg px-2.5 py-1.5 text-xs font-semibold transition ${
                    p.is_recommended
                      ? "bg-emerald-600 text-white hover:bg-emerald-700"
                      : "bg-emerald-50 text-emerald-700 hover:bg-emerald-100 dark:bg-emerald-950/40 dark:text-emerald-300"
                  }`}
                >
                  {p.is_recommended ? "★ Đang khuyên dùng" : "☆ Khuyên dùng"}
                </button>
                <button
                  type="button"
                  onClick={() => handleToggleActive(p)}
                  className="rounded-lg bg-amber-50 px-2.5 py-1.5 text-xs font-semibold text-amber-700 hover:bg-amber-100 dark:bg-amber-950/40 dark:text-amber-300"
                >
                  {p.is_active ? "Tắt bán" : "Mở bán"}
                </button>
                <button
                  type="button"
                  onClick={() => openEdit(p)}
                  className="rounded-lg bg-gray-100 px-2.5 py-1.5 text-xs font-semibold text-gray-700 hover:bg-gray-200 dark:bg-gray-800 dark:text-gray-200"
                >
                  Sửa
                </button>
                <button
                  type="button"
                  onClick={() => handleDelete(p)}
                  className="rounded-lg bg-error-50 px-2.5 py-1.5 text-xs font-semibold text-error-600 hover:bg-error-100 dark:bg-error-950/40 dark:text-error-400"
                >
                  Xóa
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-xs">
          <div className="w-full max-w-md rounded-2xl border border-gray-200 bg-white p-6 shadow-2xl dark:border-gray-800 dark:bg-gray-900">
            <div className="flex items-center justify-between border-b border-gray-100 pb-3 dark:border-gray-800">
              <h3 className="text-base font-bold text-gray-900 dark:text-white">
                {editing ? "Chỉnh sửa gói giá" : "Thêm gói giá mới"}
              </h3>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="text-gray-400 hover:text-gray-600"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleSave} className="mt-4 space-y-3.5">
              <label className="block text-xs">
                <span className="font-semibold text-gray-700 dark:text-gray-300">
                  Sản phẩm *
                </span>
                <select
                  value={form.product_id}
                  onChange={(e) =>
                    setForm({ ...form, product_id: Number(e.target.value) })
                  }
                  className="mt-1 w-full rounded-xl border border-gray-200 bg-white px-3 py-2 text-sm dark:border-gray-700 dark:bg-gray-950 dark:text-white"
                >
                  {products.map((prod) => (
                    <option key={prod.id} value={prod.id}>
                      {prod.name}
                    </option>
                  ))}
                </select>
              </label>

              <div className="grid grid-cols-2 gap-3">
                <label className="block text-xs">
                  <span className="font-semibold text-gray-700 dark:text-gray-300">
                    Tên gói *
                  </span>
                  <input
                    type="text"
                    required
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    placeholder="Gói 1 tháng"
                    className="mt-1 w-full rounded-xl border border-gray-200 bg-white px-3 py-2 text-sm dark:border-gray-700 dark:bg-gray-950 dark:text-white"
                  />
                </label>

                <label className="block text-xs">
                  <span className="font-semibold text-gray-700 dark:text-gray-300">
                    Mã gói *
                  </span>
                  <input
                    type="text"
                    required
                    value={form.code}
                    onChange={(e) =>
                      setForm({
                        ...form,
                        code: e.target.value.toUpperCase().replace(/\s+/g, "_"),
                      })
                    }
                    placeholder="MONTH_1"
                    className="mt-1 w-full rounded-xl border border-gray-200 bg-white px-3 py-2 font-mono text-sm uppercase dark:border-gray-700 dark:bg-gray-950 dark:text-white"
                  />
                </label>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <label className="block text-xs">
                  <span className="font-semibold text-gray-700 dark:text-gray-300">
                    Giá bán (VNĐ) *
                  </span>
                  <input
                    type="number"
                    required
                    min={0}
                    step={1000}
                    value={form.price_vnd}
                    onChange={(e) =>
                      setForm({ ...form, price_vnd: e.target.value })
                    }
                    className="mt-1 w-full rounded-xl border border-gray-200 bg-white px-3 py-2 text-sm dark:border-gray-700 dark:bg-gray-950 dark:text-white"
                  />
                </label>

                <label className="block text-xs">
                  <span className="font-semibold text-gray-700 dark:text-gray-300">
                    Số thiết bị
                  </span>
                  <input
                    type="number"
                    min={1}
                    value={form.device_limit}
                    onChange={(e) =>
                      setForm({ ...form, device_limit: e.target.value })
                    }
                    className="mt-1 w-full rounded-xl border border-gray-200 bg-white px-3 py-2 text-sm dark:border-gray-700 dark:bg-gray-950 dark:text-white"
                  />
                </label>
              </div>

              <label className="flex items-center gap-2 text-xs font-medium text-gray-700 dark:text-gray-300">
                <input
                  type="checkbox"
                  checked={form.is_lifetime}
                  onChange={(e) =>
                    setForm({ ...form, is_lifetime: e.target.checked })
                  }
                  className="h-4 w-4 rounded border-gray-300 text-brand-600"
                />
                Gói trọn đời
              </label>

              {!form.is_lifetime && (
                <label className="block text-xs">
                  <span className="font-semibold text-gray-700 dark:text-gray-300">
                    Số ngày sử dụng *
                  </span>
                  <input
                    type="number"
                    required
                    min={1}
                    value={form.duration_days}
                    onChange={(e) =>
                      setForm({ ...form, duration_days: e.target.value })
                    }
                    className="mt-1 w-full rounded-xl border border-gray-200 bg-white px-3 py-2 text-sm dark:border-gray-700 dark:bg-gray-950 dark:text-white"
                  />
                </label>
              )}

              <label className="block text-xs">
                <span className="font-semibold text-gray-700 dark:text-gray-300">
                  Mô tả ngắn
                </span>
                <input
                  type="text"
                  value={form.description}
                  onChange={(e) =>
                    setForm({ ...form, description: e.target.value })
                  }
                  className="mt-1 w-full rounded-xl border border-gray-200 bg-white px-3 py-2 text-sm dark:border-gray-700 dark:bg-gray-950 dark:text-white"
                />
              </label>

              <div className="space-y-2.5">
                <label className="flex items-center gap-2 text-xs font-medium text-gray-700 dark:text-gray-300">
                  <input
                    type="checkbox"
                    checked={form.is_active}
                    onChange={(e) =>
                      setForm({ ...form, is_active: e.target.checked })
                    }
                    className="h-4 w-4 rounded border-gray-300 text-brand-600"
                  />
                  Mở bán ngay
                </label>

                <label className="flex items-start gap-2 text-xs font-medium text-gray-700 dark:text-gray-300">
                  <input
                    type="checkbox"
                    checked={form.is_recommended}
                    onChange={(e) =>
                      setForm({ ...form, is_recommended: e.target.checked })
                    }
                    className="mt-0.5 h-4 w-4 rounded border-gray-300 text-emerald-600"
                  />
                  <span>
                    Gói khuyên dùng{" "}
                    <span className="font-normal text-gray-500 dark:text-gray-400">
                      (hiển thị nổi bật; tự động tắt ở các gói khác cùng sản phẩm)
                    </span>
                  </span>
                </label>
              </div>

              <div className="flex justify-end gap-2 border-t border-gray-100 pt-4 dark:border-gray-800">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="rounded-xl px-4 py-2 text-sm font-medium text-gray-600 hover:bg-gray-100 dark:text-gray-300"
                >
                  Hủy
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="rounded-xl bg-brand-500 px-5 py-2 text-sm font-semibold text-white hover:bg-brand-600 disabled:opacity-50"
                >
                  {saving ? "Đang lưu..." : editing ? "Lưu thay đổi" : "Tạo gói"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
