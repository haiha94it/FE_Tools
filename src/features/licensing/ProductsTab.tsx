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
  name: string;
  tagline: string;
  description: string;
  legal_disclaimer: string;
  platform: ProductPlatform;
  supported_os_text: string;
  default_trial_days: number;
  is_active: boolean;
  show_on_storefront: boolean;
  sort_order: number;
}

const PLATFORM_OPTIONS: Array<{ value: ProductPlatform; label: string }> = [
  { value: "windows", label: "Máy tính Windows" },
  { value: "android", label: "Điện thoại Android" },
  { value: "cross_platform", label: "Đa nền tảng" },
];

const EMPTY_FORM: ProductFormState = {
  name: "",
  tagline: "",
  description: "",
  legal_disclaimer: "",
  platform: "windows",
  supported_os_text: "Máy tính Windows",
  default_trial_days: 5,
  is_active: true,
  show_on_storefront: true,
  sort_order: 1,
};

/** Chuẩn hóa giá trị nền tảng về đúng choices viết thường của BE. */
function normalizePlatform(raw?: string | null): ProductPlatform {
  const lower = (raw || "").trim().toLowerCase();
  if (lower === "android") return "android";
  if (lower === "cross_platform" || lower === "cross") return "cross_platform";
  return "windows";
}

/** Nhãn tiếng Việt tương ứng cho nền tảng sản phẩm. */
function getPlatformLabel(raw?: string | null): string {
  const normalized = normalizePlatform(raw);
  if (normalized === "android") return "Điện thoại Android";
  if (normalized === "cross_platform") return "Đa nền tảng";
  return "Máy tính Windows";
}

/** Bỏ dấu tiếng Việt và chuyển sang chữ thường ASCII. */
function toAsciiLower(input: string): string {
  return input
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/đ/g, "d")
    .replace(/Đ/g, "d")
    .toLowerCase();
}

/** Tự động sinh âm thầm code (snake_case), slug (kebab-case) và order_prefix (2 ký tự hoa) khi tạo sản phẩm mới. */
function generateProductIdentifiers(
  name: string,
  existingProducts: AdminProduct[],
): { code: string; slug: string; order_prefix: string } {
  const ascii = toAsciiLower(name)
    .replace(/[^a-z0-9\s]+/g, " ")
    .trim();
  const words = ascii.split(/\s+/).filter(Boolean);

  const baseCode = (words.join("_") || "san_pham").slice(0, 44);
  const baseSlug = (words.join("-") || "san-pham").slice(0, 58);

  const existingCodes = new Set(
    existingProducts.map((p) => (p.code || "").trim().toLowerCase()),
  );
  const existingSlugs = new Set(
    existingProducts.map((p) => (p.slug || "").trim().toLowerCase()),
  );

  let code = baseCode;
  let codeIndex = 2;
  while (existingCodes.has(code)) {
    code = `${baseCode}_${codeIndex}`;
    codeIndex += 1;
  }

  let slug = baseSlug;
  let slugIndex = 2;
  while (existingSlugs.has(slug)) {
    slug = `${baseSlug}-${slugIndex}`;
    slugIndex += 1;
  }

  let rawPrefix = "";
  if (words.length >= 2) {
    rawPrefix = `${words[0][0] || ""}${words[1][0] || ""}`;
  } else if (words.length === 1) {
    rawPrefix = words[0].slice(0, 2);
  }
  const cleanedPrefix = rawPrefix.toUpperCase().replace(/[^A-Z0-9]/g, "");
  const order_prefix =
    cleanedPrefix.length >= 2
      ? cleanedPrefix.slice(0, 2)
      : cleanedPrefix.length === 1
        ? `${cleanedPrefix}P`
        : "SP";

  return { code, slug, order_prefix };
}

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
    const normalizedPlatform = normalizePlatform(item.platform);
    setEditing(item);
    setForm({
      name: item.name || "",
      tagline: item.tagline || "",
      description: item.description || "",
      legal_disclaimer: item.legal_disclaimer || "",
      platform: normalizedPlatform,
      supported_os_text:
        item.supported_os_text || getPlatformLabel(normalizedPlatform),
      default_trial_days: item.default_trial_days ?? 5,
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
      const commonPayload: Partial<AdminProduct> = {
        name: form.name.trim(),
        tagline: form.tagline.trim(),
        description: form.description.trim(),
        legal_disclaimer: form.legal_disclaimer.trim(),
        platform: normalizePlatform(form.platform),
        supported_os_text: form.supported_os_text.trim(),
        default_trial_days: Number(form.default_trial_days) || 0,
        is_active: form.is_active,
        show_on_storefront: form.show_on_storefront,
        sort_order: Number(form.sort_order) || 1,
      };
      if (editing) {
        // Giữ nguyên code, slug, order_prefix hiện có — không gửi lên khi PATCH
        await updateAdminProduct(editing.id, commonPayload);
        onNotify(`Đã cập nhật sản phẩm "${commonPayload.name}".`);
      } else {
        const generated = generateProductIdentifiers(form.name, products);
        await createAdminProduct({
          ...commonPayload,
          ...generated,
        });
        onNotify(`Đã tạo sản phẩm "${commonPayload.name}".`);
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
    if (!confirm(`Xác nhận xóa sản phẩm "${item.name}"?`)) return;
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
            Quản lý từng phần mềm, đường dẫn tải ngắn (/dl/slug), thời gian dùng thử và hiển thị trên trang giới thiệu công khai.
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
              <th className="px-4 py-3">Đường dẫn tải</th>
              <th className="px-4 py-3">Nền tảng</th>
              <th className="px-4 py-3">Tiền tố đơn</th>
              <th className="px-4 py-3">Dùng thử</th>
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
                      {getPlatformLabel(item.platform)}
                    </span>
                  </td>
                  <td className="px-4 py-3 font-mono text-xs font-semibold text-gray-700 dark:text-gray-300">
                    {item.order_prefix}
                  </td>
                  <td className="px-4 py-3 text-xs text-gray-600 dark:text-gray-300">
                    {item.default_trial_days} ngày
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
                        {item.is_active ? "Đang hoạt động" : "Tạm tắt"}
                      </span>
                      {item.show_on_storefront && (
                        <span className="rounded-full bg-emerald-50 px-2 py-0.5 font-semibold text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-300">
                          Trang giới thiệu công khai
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
                      Nền tảng *
                    </span>
                    <select
                      value={form.platform}
                      onChange={(e) => {
                        const platform = normalizePlatform(e.target.value);
                        setForm({
                          ...form,
                          platform,
                          supported_os_text: getPlatformLabel(platform),
                        });
                      }}
                      className="mt-1 w-full rounded-xl border border-gray-200 bg-white px-3 py-2 text-sm dark:border-gray-700 dark:bg-gray-950 dark:text-white"
                    >
                      {PLATFORM_OPTIONS.map((opt) => (
                        <option key={opt.value} value={opt.value}>
                          {opt.label}
                        </option>
                      ))}
                    </select>
                  </label>
                </div>

                <label className="block text-xs">
                  <span className="font-semibold text-gray-700 dark:text-gray-300">
                    Câu giới thiệu ngắn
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

                <div className="grid gap-4 sm:grid-cols-3">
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
                    Hiển thị trên Trang giới thiệu công khai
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
