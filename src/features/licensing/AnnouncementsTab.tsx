"use client";

import {
  createAdminAnnouncement,
  deleteAdminAnnouncement,
  fetchAdminAnnouncements,
  updateAdminAnnouncement,
} from "@/services/licensing.service";
import type { AdminAnnouncement, AdminProduct } from "@/types/storefront";
import { useCallback, useEffect, useState } from "react";

interface AnnouncementsTabProps {
  products: AdminProduct[];
  selectedProductId: number | null;
  refreshSignal: number;
  onNotify: (msg: string) => void;
}

/** Tab quản lý thông báo phát cho từng sản phẩm. */
export default function AnnouncementsTab({
  products,
  selectedProductId,
  refreshSignal,
  onNotify,
}: AnnouncementsTabProps) {
  const [items, setItems] = useState<AdminAnnouncement[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [targetProductId, setTargetProductId] = useState<number | "">(
    selectedProductId || "",
  );

  const [prevSelectedProductId, setPrevSelectedProductId] = useState<
    number | null
  >(selectedProductId);
  if (prevSelectedProductId !== selectedProductId) {
    setPrevSelectedProductId(selectedProductId);
    setTargetProductId(selectedProductId || "");
  }

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const data = await fetchAdminAnnouncements(selectedProductId);
      setItems(data);
    } catch {
      onNotify("Không thể tải danh sách thông báo.");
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
        const data = await fetchAdminAnnouncements(selectedProductId);
        if (active) setItems(data);
      } catch {
        if (active) onNotify("Không thể tải danh sách thông báo.");
      } finally {
        if (active) setLoading(false);
      }
    };
    void run();
    return () => {
      active = false;
    };
  }, [selectedProductId, onNotify, refreshSignal]);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !content.trim()) return;
    setSaving(true);
    try {
      await createAdminAnnouncement({
        product: targetProductId || null,
        product_id: targetProductId || null,
        title: title.trim(),
        content: content.trim(),
        is_active: true,
        is_ticker: true,
      });
      setTitle("");
      setContent("");
      onNotify("Đã tạo thông báo thành công.");
      await loadData();
    } catch {
      onNotify("Không thể tạo thông báo.");
    } finally {
      setSaving(false);
    }
  };

  const handleToggle = async (ann: AdminAnnouncement) => {
    try {
      await updateAdminAnnouncement(ann.id, { is_active: !ann.is_active });
      onNotify(`Đã ${!ann.is_active ? "bật" : "tắt"} thông báo.`);
      await loadData();
    } catch {
      onNotify("Cập nhật thông báo thất bại.");
    }
  };

  const handleDelete = async (id: number) => {
    if (!confirm("Xác nhận xóa thông báo này?")) return;
    try {
      await deleteAdminAnnouncement(id);
      onNotify("Đã xóa thông báo.");
      await loadData();
    } catch {
      onNotify("Xóa thông báo thất bại.");
    }
  };

  return (
    <div className="space-y-6">
      <form
        onSubmit={handleCreate}
        className="space-y-4 rounded-2xl border border-gray-200 bg-white p-6 dark:border-gray-800 dark:bg-gray-900"
      >
        <h2 className="text-base font-bold text-gray-900 dark:text-white">
          Tạo thông báo mới
        </h2>

        <div className="grid gap-4 sm:grid-cols-2">
          <label className="block text-xs">
            <span className="font-semibold text-gray-700 dark:text-gray-300">
              Tiêu đề *
            </span>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Ví dụ: Cập nhật phiên bản mới"
              className="mt-1 w-full rounded-xl border border-gray-200 bg-white px-3 py-2 text-sm dark:border-gray-700 dark:bg-gray-950 dark:text-white"
            />
          </label>

          <label className="block text-xs">
            <span className="font-semibold text-gray-700 dark:text-gray-300">
              Áp dụng cho sản phẩm
            </span>
            <select
              value={targetProductId}
              onChange={(e) =>
                setTargetProductId(e.target.value ? Number(e.target.value) : "")
              }
              className="mt-1 w-full rounded-xl border border-gray-200 bg-white px-3 py-2 text-sm dark:border-gray-700 dark:bg-gray-950 dark:text-white"
            >
              <option value="">Tất cả sản phẩm</option>
              {products.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name}
                </option>
              ))}
            </select>
          </label>
        </div>

        <label className="block text-xs">
          <span className="font-semibold text-gray-700 dark:text-gray-300">
            Nội dung thông báo *
          </span>
          <textarea
            rows={2}
            required
            value={content}
            onChange={(e) => setContent(e.target.value)}
            placeholder="Nhập nội dung ngắn gọn hiển thị trong ứng dụng..."
            className="mt-1 w-full rounded-xl border border-gray-200 bg-white px-3 py-2 text-sm dark:border-gray-700 dark:bg-gray-950 dark:text-white"
          />
        </label>

        <div className="flex justify-end">
          <button
            type="submit"
            disabled={saving}
            className="rounded-xl bg-brand-500 px-5 py-2 text-sm font-semibold text-white hover:bg-brand-600 disabled:opacity-50"
          >
            {saving ? "Đang lưu..." : "Lưu và phát thông báo"}
          </button>
        </div>
      </form>

      <div className="overflow-x-auto rounded-2xl border border-gray-200 bg-white dark:border-gray-800 dark:bg-gray-900">
        <table className="min-w-full text-left text-sm">
          <thead className="border-b border-gray-100 bg-gray-50/70 text-xs text-gray-500 dark:border-gray-800 dark:bg-gray-950/30 dark:text-gray-400">
            <tr>
              <th className="px-4 py-3">Tiêu đề</th>
              <th className="px-4 py-3">Sản phẩm</th>
              <th className="px-4 py-3">Nội dung</th>
              <th className="px-4 py-3">Trạng thái</th>
              <th className="px-4 py-3">Ngày tạo</th>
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
            ) : items.length === 0 ? (
              <tr>
                <td colSpan={6} className="px-4 py-8 text-center text-gray-400">
                  Chưa có thông báo nào.
                </td>
              </tr>
            ) : (
              items.map((ann) => (
                <tr key={ann.id}>
                  <td className="px-4 py-3 font-semibold text-gray-900 dark:text-white">
                    {ann.title}
                  </td>
                  <td className="px-4 py-3 text-xs text-gray-500">
                    {ann.product_name || "Tất cả"}
                  </td>
                  <td className="max-w-xs truncate px-4 py-3 text-xs text-gray-600 dark:text-gray-300">
                    {ann.content}
                  </td>
                  <td className="px-4 py-3">
                    <button
                      type="button"
                      onClick={() => handleToggle(ann)}
                      className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                        ann.is_active
                          ? "bg-success-50 text-success-700"
                          : "bg-gray-100 text-gray-500"
                      }`}
                    >
                      {ann.is_active ? "Đang bật" : "Đã tắt"}
                    </button>
                  </td>
                  <td className="px-4 py-3 text-xs text-gray-400">
                    {new Date(ann.created_at).toLocaleString("vi-VN")}
                  </td>
                  <td className="px-4 py-3 text-right">
                    <button
                      type="button"
                      onClick={() => handleDelete(ann.id)}
                      className="text-xs font-semibold text-red-600 hover:underline"
                    >
                      Xóa
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
