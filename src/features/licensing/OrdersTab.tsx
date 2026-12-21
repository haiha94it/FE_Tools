"use client";

import {
  completeAdminOrder,
  deleteAdminOrder,
  deleteAllAdminOrders,
  fetchAdminOrders,
  rejectAdminOrder,
} from "@/services/licensing.service";
import type { AdminPaymentOrder } from "@/types/storefront";
import { useCallback, useEffect, useState } from "react";

interface OrdersTabProps {
  selectedProductId: number | null;
  refreshSignal: number;
  onNotify: (msg: string) => void;
}

/** Tab quản lý đơn hàng VietQR theo sản phẩm. */
export default function OrdersTab({
  selectedProductId,
  refreshSignal,
  onNotify,
}: OrdersTabProps) {
  const [orders, setOrders] = useState<AdminPaymentOrder[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");

  const loadOrders = useCallback(async () => {
    setLoading(true);
    try {
      const data = await fetchAdminOrders(selectedProductId);
      setOrders(data);
    } catch {
      onNotify("Không thể tải danh sách đơn hàng.");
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
        const data = await fetchAdminOrders(selectedProductId);
        if (active) setOrders(data);
      } catch {
        if (active) onNotify("Không thể tải danh sách đơn hàng.");
      } finally {
        if (active) setLoading(false);
      }
    };
    void run();
    return () => {
      active = false;
    };
  }, [selectedProductId, onNotify, refreshSignal]);

  const filtered = orders.filter((o) => {
    if (statusFilter !== "ALL" && o.status !== statusFilter) return false;
    if (!search.trim()) return true;
    const q = search.trim().toLowerCase();
    return (
      (o.order_code || "").toLowerCase().includes(q) ||
      (o.customer_phone || "").toLowerCase().includes(q) ||
      (o.plan_name || "").toLowerCase().includes(q)
    );
  });

  const handleComplete = async (id: number) => {
    if (!confirm("Xác nhận duyệt hoàn thành đơn hàng này?")) return;
    try {
      await completeAdminOrder(id);
      onNotify("Đã duyệt đơn hàng thành công.");
      await loadOrders();
    } catch {
      onNotify("Duyệt đơn hàng thất bại.");
    }
  };

  const handleReject = async (id: number) => {
    if (!confirm("Xác nhận từ chối / hủy đơn hàng này?")) return;
    try {
      await rejectAdminOrder(id);
      onNotify("Đã từ chối đơn hàng.");
      await loadOrders();
    } catch {
      onNotify("Từ chối đơn hàng thất bại.");
    }
  };

  const handleDelete = async (id: number, code: string) => {
    if (!confirm(`Xác nhận xóa vĩnh viễn đơn hàng "${code}"?`)) return;
    try {
      await deleteAdminOrder(id);
      onNotify(`Đã xóa đơn hàng ${code}.`);
      await loadOrders();
    } catch {
      onNotify("Xóa đơn hàng thất bại.");
    }
  };

  const handleDeleteAll = async () => {
    if (!confirm("Xác nhận xóa TẤT CẢ đơn hàng trong hệ thống?")) return;
    try {
      await deleteAllAdminOrders();
      onNotify("Đã xóa tất cả đơn hàng.");
      await loadOrders();
    } catch {
      onNotify("Xóa tất cả đơn hàng thất bại.");
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-3">
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Tìm mã đơn, SĐT, tên gói..."
            className="w-72 rounded-xl border border-gray-200 bg-white px-3.5 py-2 text-xs text-gray-900 dark:border-gray-700 dark:bg-gray-900 dark:text-white"
          />
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="rounded-xl border border-gray-200 bg-white px-3 py-2 text-xs font-semibold text-gray-700 dark:border-gray-700 dark:bg-gray-900 dark:text-gray-200"
          >
            <option value="ALL">Tất cả trạng thái ({orders.length})</option>
            <option value="PENDING">
              Chờ duyệt ({orders.filter((o) => o.status === "PENDING").length})
            </option>
            <option value="COMPLETED">
              Đã duyệt ({orders.filter((o) => o.status === "COMPLETED").length})
            </option>
            <option value="CANCELLED">
              Đã hủy ({orders.filter((o) => o.status === "CANCELLED").length})
            </option>
          </select>
        </div>

        {orders.length > 0 && (
          <button
            type="button"
            onClick={handleDeleteAll}
            className="rounded-xl border border-red-200 bg-red-50 px-3.5 py-2 text-xs font-semibold text-red-600 hover:bg-red-100 dark:border-red-900/50 dark:bg-red-950/40 dark:text-red-300"
          >
            Xóa tất cả đơn
          </button>
        )}
      </div>

      <div className="overflow-x-auto rounded-2xl border border-gray-200 bg-white dark:border-gray-800 dark:bg-gray-900">
        <table className="min-w-full text-left text-sm">
          <thead className="border-b border-gray-100 bg-gray-50/70 text-xs text-gray-500 dark:border-gray-800 dark:bg-gray-950/30 dark:text-gray-400">
            <tr>
              <th className="px-4 py-3">Mã đơn</th>
              <th className="px-4 py-3">Sản phẩm / Gói</th>
              <th className="px-4 py-3">Khách hàng</th>
              <th className="px-4 py-3">Số tiền</th>
              <th className="px-4 py-3">Trạng thái</th>
              <th className="px-4 py-3">Thời gian</th>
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
                  Chưa có đơn hàng phù hợp.
                </td>
              </tr>
            ) : (
              filtered.map((o) => (
                <tr
                  key={o.id}
                  className="hover:bg-gray-50/50 dark:hover:bg-gray-800/30"
                >
                  <td className="px-4 py-3 font-mono font-bold text-brand-600 dark:text-brand-400">
                    {o.order_code}
                  </td>
                  <td className="px-4 py-3 text-xs">
                    {o.product_name && (
                      <div className="font-semibold text-emerald-700 dark:text-emerald-400">
                        {o.product_name}
                      </div>
                    )}
                    <div className="text-gray-700 dark:text-gray-300">
                      {o.plan_name || "—"}
                    </div>
                  </td>
                  <td className="px-4 py-3 font-medium text-gray-900 dark:text-white">
                    {o.customer_phone || o.agency_username || "—"}
                  </td>
                  <td className="px-4 py-3 font-bold text-gray-900 dark:text-white">
                    {o.amount_vnd.toLocaleString("vi-VN")} đ
                  </td>
                  <td className="px-4 py-3">
                    <span
                      className={`rounded-md px-2 py-0.5 text-xs font-bold ${
                        o.status === "COMPLETED"
                          ? "bg-success-50 text-success-700 dark:bg-success-950/40 dark:text-success-300"
                          : o.status === "PENDING"
                            ? "bg-warning-50 text-warning-700 dark:bg-warning-950/40 dark:text-warning-300"
                            : "bg-red-50 text-red-700 dark:bg-red-950/40 dark:text-red-300"
                      }`}
                    >
                      {o.status === "COMPLETED"
                        ? "Đã duyệt"
                        : o.status === "PENDING"
                          ? "Chờ duyệt"
                          : "Đã hủy"}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-xs text-gray-500">
                    {new Date(o.created_at).toLocaleString("vi-VN")}
                  </td>
                  <td className="px-4 py-3 text-right">
                    <div className="inline-flex gap-1.5">
                      {o.status === "PENDING" && (
                        <>
                          <button
                            type="button"
                            onClick={() => handleComplete(o.id)}
                            className="rounded-lg bg-success-500 px-2.5 py-1 text-xs font-semibold text-white hover:bg-success-600"
                          >
                            Duyệt
                          </button>
                          <button
                            type="button"
                            onClick={() => handleReject(o.id)}
                            className="rounded-lg border border-warning-200 bg-warning-50 px-2.5 py-1 text-xs font-semibold text-warning-700"
                          >
                            Từ chối
                          </button>
                        </>
                      )}
                      <button
                        type="button"
                        onClick={() => handleDelete(o.id, o.order_code)}
                        className="rounded-lg border border-red-200 bg-red-50 px-2.5 py-1 text-xs font-semibold text-red-600"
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
    </div>
  );
}
