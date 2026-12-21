"use client";

import {
  createAdminProduct,
  deleteAdminProduct,
  updateAdminProduct,
} from "@/services/licensing.service";
import type { AdminProduct, ProductPlatform } from "@/types/storefront";
import axios from "axios";
import { useState } from "react";

interface ProductsTabProps {
  products: AdminProduct[];
  onNotify: (msg: string) => void;
  onProductsChanged: () => Promise<void>;
}

interface ProductFormState {
  code: string;
  slug: string;
  name: string;
  tagline: string;
  description: string;
  legal_disclaimer: string;
  platform: ProductPlatform;
  supported_os_text: string;
  order_prefix: string;
  default_trial_days: number;
  offline_grace_days: number;
  is_active: boolean;
  show_on_storefront: boolean;
  sort_order: number;
}

const EMPTY_FORM: ProductFormState = {
  code: "",
  slug: "",
  name: "",
  tagline: "",
  description: "",
  legal_disclaimer: "",
  platform: "WINDOWS",
  supported_os_text: "Máy tính Windows",
  order_prefix: "ORD",
  default_trial_days: 5,
  offline_grace_days: 7,
  is_active: true,
  show_on_storefront: true,
  sort_order: 1,
};

function getErrorText(err: unknown, fallback: string): string {
  if (axios.isAxiosError(err)) {
    const body = err.response?.data as { message?: string; detail?: string } | undefined;
    return body?.message || body?.detail || err.message || fallback;
  }
  return fallback;
}

/** Tab quản trị danh mục sản phẩm (CRUD Product). */
export default function ProductsTab({
  products,
  onNotify,
  onProductsChanged,
}: ProductsTabProps) {
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<AdminProduct | null>(null);
  const [form, setForm] = useState<ProductFormState>(EMPTY_FORM);
  const [saving, setSaving] = useState(false);

  const openCreate = () => {
    setEditing(null);
    setForm({
      ...EMPTY_FORM,
      sort_order: products.length + 1,
    });
    setModalOpen(true);
  };

  const openEdit = (item: AdminProduct) => {
    setEditing(item);
    setForm({
      code: item.code || "",
      slug: item.slug || "",
      name: item.name || "",
      tagline: item.tagline || "",
      description: item.description || "",
      legal_disclaimer: item.legal_disclaimer || "",
      platform: item.platform || "WINDOWS",
      supported_os_text: item.supported_os_text || "",
      order_prefix: item.order_prefix || "ORD",
      default_trial_days: item.default_trial_days ?? 5,
      offline_grace_days: item.offline_grace_days ?? 7,
      is_active: item.is_active ?? true,
      show_on_storefront: item.show_on_storefront ?? true,
      sort_order: item.sort_order ?? 1,
    });
    setModalOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const payload: Partial<AdminProduct> = {
        ...form,
        code: form.code.trim().toUpperCase(),
        slug: form.slug.trim().toLowerCase(),
        name: form.name.trim(),
        tagline: form.tagline.trim(),
        description: form.description.trim(),
        legal_disclaimer: form.legal_disclaimer.trim(),
        supported_os_text: form.supported_os_text.trim(),
        order_prefix: form.order_prefix.trim().toUpperCase(),
        default_trial_days: Number(form.default_trial_days) || 0,
        offline_grace_days: Number(form.offline_grace_days) || 0,
        sort_order: Number(form.sort_order) || 1,
      };
      if (editing) {
        await updateAdminProduct(editing.id, payload);
        onNotify(`Đã cập nhật sản phẩm "${payload.name}".`);
      } else {
        await createAdminProduct(payload);
        onNotify(`Đã tạo sản phẩm "${payload.name}".`);
      }
      setModalOpen(false);
      await onProductsChanged();
    } catch (err) {
      alert(getErrorText(err, "Không thể lưu sản phẩm."));
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (item: AdminProduct) => {
    if (!confirm(`Xác nhận xóa sản phẩm "${item.name}" (${item.code})?`)) return;
    try {
      await deleteAdminProduct(item.id);
      onNotify(`Đã xóa sản phẩm "${item.name}".`);
      await onProductsChanged();
    } catch (err) {
      alert(getErrorText(err, "Không thể xóa sản phẩm đang có dữ liệu liên kết."));
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-gray-200 bg-white p-5 dark:border-gray-800 dark:bg-gray-900">
        <div>
          <h2 className="text-lg font-bold text-gray-900 dark:text-white">
            Danh mục sản phẩm ({products.length})
          </h2>
          <p className="mt-0.5 text-xs text-gray-500 dark:text-gray-400">
            Quản lý từng phần mềm, đường dẫn tải ngắn (/dl/slug), thời gian dùng thử và hiển thị storefront.
          </p>
        </div>
        <button
          type="button"
          onClick={openCreate}
          className="rounded-xl bg-brand-500 px-4 py-2 text-xs font-semibold text-white transition hover:bg-brand-600"
        >
          + Thêm sản phẩm
        </button>
      </div>

      <div className="overflow-x-auto rounded-2xl border border-gray-200 bg-white dark:border-gray-800 dark:bg-gray-900">
        <table className="min-w-full text-left text-sm">
          <thead className="border-b border-gray-100 bg-gray-50/70 text-xs text-gray-500 dark:border-gray-800 dark:bg-gray-950/30 dark:text-gray-400">
            <tr>
              <th className="px-4 py-3">Sản phẩm</th>
              <th className="px-4 py-3">Code / Slug</th>
              <th className="px-4 py-3">Nền tảng</th>
              <th className="px-4 py-3">Tiền tố đơn</th>
              <th className="px-4 py-3">Dùng thử / Grace</th>
              <th className="px-4 py-3">Hiển thị</th>
              <th className="px-4 py-3 text-right">Thao tác</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100 dark:divide-gray-800">
            {products.length === 0 ? (
              <tr>
                <td colSpan={7} className="px-4 py-8 text-center text-gray-400">
                  Chưa có sản phẩm nào.
                </td>
              </tr>
            ) : (
              products.map((item) => (
                <tr
                  key={item.id}
                  className="hover:bg-gray-50/50 dark:hover:bg-gray-800/30"
                >
                  <td className="px-4 py-3">
                    <div className="font-semibold text-gray-900 dark:text-white">
                      {item.name}
                    </div>
                    {item.tagline && (
                      <div className="max-w-xs truncate text-xs text-gray-500">
                        {item.tagline}
                      </div>
                    )}
                  </td>
                  <td className="px-4 py-3 text-xs">
                    <div className="font-mono font-bold text-brand-600 dark:text-brand-400">
                      {item.code}
                    </div>
                    <div className="font-mono text-gray-500">/dl/{item.slug}</div>
                  </td>
                  <td className="px-4 py-3 text-xs">
                    <span className="rounded-md bg-gray-100 px-2 py-0.5 font-semibold text-gray-700 dark:bg-gray-800 dark:text-gray-300">
                      {item.platform}
                    </span>
                  </td>
                  <td className="px-4 py-3 font-mono text-xs font-semibold text-gray-700 dark:text-gray-300">
                    {item.order_prefix}
                  </td>
                  <td className="px-4 py-3 text-xs text-gray-600 dark:text-gray-300">
                    {item.default_trial_days} ngày / {item.offline_grace_days} ngày
                  </td>
                  <td className="px-4 py-3 text-xs">
                    <div className="flex flex-wrap gap-1.5">
                      <span
                        className={`rounded-full px-2 py-0.5 font-semibold ${
                          item.is_active
                            ? "bg-success-50 text-success-700 dark:bg-success-950/40 dark:text-success-300"
                            : "bg-gray-100 text-gray-500 dark:bg-gray-800"
                        }`}
                      >
                        {item.is_active ? "Active" : "Tắt"}
                      </span>
                      {item.show_on_storefront && (
                        <span className="rounded-full bg-emerald-50 px-2 py-0.5 font-semibold text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-300">
                          Storefront
                        </span>
                      )}
                    </div>
                  </td>
                  <td className="px-4 py-3 text-right">
                    <div className="inline-flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => openEdit(item)}
                        className="rounded-lg bg-gray-100 px-2.5 py-1 text-xs font-semibold text-gray-700 hover:bg-gray-200 dark:bg-gray-800 dark:text-gray-200"
                      >
                        Sửa
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDelete(item)}
                        className="rounded-lg border border-red-200 bg-red-50 px-2.5 py-1 text-xs font-semibold text-red-600 hover:bg-red-100 dark:border-red-900/50 dark:bg-red-950/40 dark:text-red-300"
                      >
                        Xóa
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-xs">
          <div className="flex max-h-[90vh] w-full max-w-2xl flex-col overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-2xl dark:border-gray-800 dark:bg-gray-900">
            <div className="flex items-center justify-between border-b border-gray-100 px-6 py-4 dark:border-gray-800">
              <h3 className="text-base font-bold text-gray-900 dark:text-white">
                {editing ? `Chỉnh sửa: ${editing.name}` : "Thêm sản phẩm mới"}
              </h3>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="rounded-lg px-2 py-1 text-sm font-bold text-gray-400 hover:bg-gray-100 hover:text-gray-700 dark:hover:bg-gray-800"
              >
                ✕
              </button>
            </div>

            <form
              onSubmit={handleSave}
              className="flex flex-1 flex-col overflow-hidden"
            >
              <div className="flex-1 space-y-4 overflow-y-auto p-6">
                <div className="grid gap-4 sm:grid-cols-2">
                  <label className="block text-xs">
                    <span className="font-semibold text-gray-700 dark:text-gray-300">
                      Tên sản phẩm *
                    </span>
                    <input
                      type="text"
                      required
                      value={form.name}
                      onChange={(e) => setForm({ ...form, name: e.target.value })}
                      className="mt-1 w-full rounded-xl border border-gray-200 bg-white px-3 py-2 text-sm dark:border-gray-700 dark:bg-gray-950 dark:text-white"
                    />
                  </label>

                  <label className="block text-xs">
                    <span className="font-semibold text-gray-700 dark:text-gray-300">
                      Mã nội bộ (Code) *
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
                      placeholder="VD: GGMAPS"
                      className="mt-1 w-full rounded-xl border border-gray-200 bg-white px-3 py-2 font-mono text-sm uppercase dark:border-gray-700 dark:bg-gray-950 dark:text-white"
                    />
                  </label>
                </div>

                <div className="grid gap-4 sm:grid-cols-3">
                  <label className="block text-xs">
                    <span className="font-semibold text-gray-700 dark:text-gray-300">
                      Slug URL *
                    </span>
                    <input
                      type="text"
                      required
                      value={form.slug}
                      onChange={(e) =>
                        setForm({
                          ...form,
                          slug: e.target.value.toLowerCase().replace(/\s+/g, "-"),
                        })
                      }
                      placeholder="vd: ggmaps"
                      className="mt-1 w-full rounded-xl border border-gray-200 bg-white px-3 py-2 font-mono text-sm dark:border-gray-700 dark:bg-gray-950 dark:text-white"
                    />
                  </label>

                  <label className="block text-xs">
                    <span className="font-semibold text-gray-700 dark:text-gray-300">
                      Nền tảng *
                    </span>
                    <select
                      value={form.platform}
                      onChange={(e) => {
                        const platform = e.target.value as ProductPlatform;
                        setForm({
                          ...form,
                          platform,
                          supported_os_text:
                            platform === "ANDROID"
                              ? "Điện thoại Android"
                              : "Máy tính Windows",
                        });
                      }}
                      className="mt-1 w-full rounded-xl border border-gray-200 bg-white px-3 py-2 text-sm dark:border-gray-700 dark:bg-gray-950 dark:text-white"
                    >
                      <option value="WINDOWS">WINDOWS</option>
                      <option value="ANDROID">ANDROID</option>
                      <option value="CROSS">CROSS</option>
                    </select>
                  </label>

                  <label className="block text-xs">
                    <span className="font-semibold text-gray-700 dark:text-gray-300">
                      Tiền tố mã đơn *
                    </span>
                    <input
                      type="text"
                      required
                      value={form.order_prefix}
                      onChange={(e) =>
                        setForm({
                          ...form,
                          order_prefix: e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, ""),
                        })
                      }
                      placeholder="VD: GM, CA, QH"
                      className="mt-1 w-full rounded-xl border border-gray-200 bg-white px-3 py-2 font-mono text-sm uppercase dark:border-gray-700 dark:bg-gray-950 dark:text-white"
                    />
                  </label>
                </div>

                <label className="block text-xs">
                  <span className="font-semibold text-gray-700 dark:text-gray-300">
                    Tagline (dòng mô tả ngắn)
                  </span>
                  <input
                    type="text"
                    value={form.tagline}
                    onChange={(e) => setForm({ ...form, tagline: e.target.value })}
                    className="mt-1 w-full rounded-xl border border-gray-200 bg-white px-3 py-2 text-sm dark:border-gray-700 dark:bg-gray-950 dark:text-white"
                  />
                </label>

                <label className="block text-xs">
                  <span className="font-semibold text-gray-700 dark:text-gray-300">
                    Mô tả công dụng
                  </span>
                  <textarea
                    rows={3}
                    value={form.description}
                    onChange={(e) =>
                      setForm({ ...form, description: e.target.value })
                    }
                    className="mt-1 w-full rounded-xl border border-gray-200 bg-white px-3 py-2 text-sm dark:border-gray-700 dark:bg-gray-950 dark:text-white"
                  />
                </label>

                <label className="block text-xs">
                  <span className="font-semibold text-gray-700 dark:text-gray-300">
                    Lưu ý tham khảo / pháp lý
                  </span>
                  <textarea
                    rows={2}
                    value={form.legal_disclaimer}
                    onChange={(e) =>
                      setForm({ ...form, legal_disclaimer: e.target.value })
                    }
                    className="mt-1 w-full rounded-xl border border-gray-200 bg-white px-3 py-2 text-sm dark:border-gray-700 dark:bg-gray-950 dark:text-white"
                  />
                </label>

                <div className="grid gap-4 sm:grid-cols-4">
                  <label className="block text-xs sm:col-span-2">
                    <span className="font-semibold text-gray-700 dark:text-gray-300">
                      Thiết bị hỗ trợ hiển thị
                    </span>
                    <input
                      type="text"
                      value={form.supported_os_text}
                      onChange={(e) =>
                        setForm({ ...form, supported_os_text: e.target.value })
                      }
                      placeholder="Máy tính Windows"
                      className="mt-1 w-full rounded-xl border border-gray-200 bg-white px-3 py-2 text-sm dark:border-gray-700 dark:bg-gray-950 dark:text-white"
                    />
                  </label>

                  <label className="block text-xs">
                    <span className="font-semibold text-gray-700 dark:text-gray-300">
                      Ngày dùng thử
                    </span>
                    <input
                      type="number"
                      min={0}
                      value={form.default_trial_days}
                      onChange={(e) =>
                        setForm({
                          ...form,
                          default_trial_days: Number(e.target.value) || 0,
                        })
                      }
                      className="mt-1 w-full rounded-xl border border-gray-200 bg-white px-3 py-2 text-sm dark:border-gray-700 dark:bg-gray-950 dark:text-white"
                    />
                  </label>

                  <label className="block text-xs">
                    <span className="font-semibold text-gray-700 dark:text-gray-300">
                      Offline grace (ngày)
                    </span>
                    <input
                      type="number"
                      min={0}
                      value={form.offline_grace_days}
                      onChange={(e) =>
                        setForm({
                          ...form,
                          offline_grace_days: Number(e.target.value) || 0,
                        })
                      }
                      className="mt-1 w-full rounded-xl border border-gray-200 bg-white px-3 py-2 text-sm dark:border-gray-700 dark:bg-gray-950 dark:text-white"
                    />
                  </label>
                </div>

                <div className="grid gap-4 sm:grid-cols-3">
                  <label className="block text-xs">
                    <span className="font-semibold text-gray-700 dark:text-gray-300">
                      Thứ tự hiển thị
                    </span>
                    <input
                      type="number"
                      min={1}
                      value={form.sort_order}
                      onChange={(e) =>
                        setForm({
                          ...form,
                          sort_order: Number(e.target.value) || 1,
                        })
                      }
                      className="mt-1 w-full rounded-xl border border-gray-200 bg-white px-3 py-2 text-sm dark:border-gray-700 dark:bg-gray-950 dark:text-white"
                    />
                  </label>

                  <label className="flex items-center gap-2 pt-5 text-xs font-medium text-gray-700 dark:text-gray-300">
                    <input
                      type="checkbox"
                      checked={form.is_active}
                      onChange={(e) =>
                        setForm({ ...form, is_active: e.target.checked })
                      }
                      className="h-4 w-4 rounded border-gray-300 text-brand-600"
                    />
                    Kích hoạt sản phẩm
                  </label>

                  <label className="flex items-center gap-2 pt-5 text-xs font-medium text-gray-700 dark:text-gray-300">
                    <input
                      type="checkbox"
                      checked={form.show_on_storefront}
                      onChange={(e) =>
                        setForm({
                          ...form,
                          show_on_storefront: e.target.checked,
                        })
                      }
                      className="h-4 w-4 rounded border-gray-300 text-brand-600"
                    />
                    Hiển thị trên Storefront
                  </label>
                </div>
              </div>

              <div className="flex justify-end gap-2 border-t border-gray-100 px-6 py-4 dark:border-gray-800">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="rounded-xl px-4 py-2 text-sm font-medium text-gray-600 hover:bg-gray-100 dark:text-gray-300 dark:hover:bg-gray-800"
                >
                  Hủy
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="rounded-xl bg-brand-500 px-5 py-2 text-sm font-semibold text-white hover:bg-brand-600 disabled:opacity-50"
                >
                  {saving ? "Đang lưu..." : editing ? "Lưu thay đổi" : "Tạo sản phẩm"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
