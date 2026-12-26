"use client";

import AnnouncementsTab from "@/features/licensing/AnnouncementsTab";
import CustomersTab from "@/features/licensing/CustomersTab";
import OrdersTab from "@/features/licensing/OrdersTab";
import PricingPlansTab from "@/features/licensing/PricingPlansTab";
import ProductsTab from "@/features/licensing/ProductsTab";
import ReleasesUploadTab from "@/features/licensing/ReleasesUploadTab";
import { fetchAdminProducts } from "@/services/licensing.service";
import type { AdminProduct } from "@/types/storefront";
import { useCallback, useEffect, useState } from "react";

type LicensingTab =
  | "products"
  | "customers"
  | "orders"
  | "pricing"
  | "announcements"
  | "releases";

const TABS: Array<{ id: LicensingTab; label: string }> = [
  { id: "products", label: "Sản phẩm" },
  { id: "customers", label: "Khách hàng" },
  { id: "orders", label: "Đơn hàng" },
  { id: "pricing", label: "Bảng giá" },
  { id: "announcements", label: "Thông báo" },
  { id: "releases", label: "Bản phát hành" },
];

/** Shell điều phối quản trị đa sản phẩm & bản quyền — chọn Product ở thanh trên + 6 tabs con. */
export default function AdminLicensingPage() {
  const [activeTab, setActiveTab] = useState<LicensingTab>("products");
  const [products, setProducts] = useState<AdminProduct[]>([]);
  const [selectedProductId, setSelectedProductId] = useState<number | null>(null);
  const [refreshSignal, setRefreshSignal] = useState(0);
  const [msg, setMsg] = useState<string | null>(null);

  const loadProducts = useCallback(async () => {
    try {
      const list = await fetchAdminProducts();
      setProducts(list);
    } catch {
      setMsg("Không thể tải danh sách sản phẩm.");
    }
  }, []);

  useEffect(() => {
    let active = true;
    fetchAdminProducts()
      .then((list) => {
        if (active) setProducts(list);
      })
      .catch(() => {
        if (active) setMsg("Không thể tải danh sách sản phẩm.");
      });
    return () => {
      active = false;
    };
  }, []);

  const handleRefresh = () => {
    void loadProducts();
    setRefreshSignal((n) => n + 1);
  };

  return (
    <div className="space-y-4">
      {msg && (
        <div className="flex items-center justify-between rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs font-medium text-emerald-800 dark:border-emerald-900 dark:bg-emerald-950/40 dark:text-emerald-200 sm:text-sm">
          <span>{msg}</span>
          <button
            type="button"
            onClick={() => setMsg(null)}
            className="font-bold"
          >
            ✕
          </button>
        </div>
      )}

      {/* Thanh chọn sản phẩm & điều hướng 6 tabs */}
      <div className="flex flex-col gap-3 rounded-2xl border border-gray-200 bg-white p-4 dark:border-gray-800 dark:bg-gray-900 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-wrap gap-1.5">
          {TABS.map((tab) => {
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`rounded-xl px-3.5 py-2 text-xs font-semibold transition sm:text-sm ${
                  active
                    ? "bg-emerald-600 text-white"
                    : "bg-gray-100 text-gray-600 hover:bg-gray-200 dark:bg-gray-800 dark:text-gray-300 dark:hover:bg-gray-700"
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <label className="flex items-center gap-2 text-xs font-semibold text-gray-600 dark:text-gray-300">
            <span>Lọc sản phẩm:</span>
            <select
              value={selectedProductId ?? ""}
              onChange={(e) =>
                setSelectedProductId(e.target.value ? Number(e.target.value) : null)
              }
              className="rounded-xl border border-gray-200 bg-white px-3 py-2 text-xs font-semibold text-gray-800 dark:border-gray-700 dark:bg-gray-950 dark:text-white"
            >
              <option value="">Tất cả sản phẩm ({products.length})</option>
              {products.map((p) => (
                <option key={p.id} value={p.id} title={p.code}>
                  {p.name}
                </option>
              ))}
            </select>
          </label>

          <button
            type="button"
            onClick={handleRefresh}
            className="rounded-xl border border-gray-200 bg-white px-3 py-2 text-xs font-semibold text-gray-700 hover:bg-gray-50 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-200"
          >
            Làm mới
          </button>
        </div>
      </div>

      {activeTab === "products" && (
        <ProductsTab
          products={products}
          onNotify={setMsg}
          onProductsChanged={loadProducts}
        />
      )}

      {activeTab === "customers" && (
        <CustomersTab
          products={products}
          selectedProductId={selectedProductId}
          onSelectProductId={setSelectedProductId}
          refreshSignal={refreshSignal}
          onNotify={setMsg}
        />
      )}

      {activeTab === "orders" && (
        <OrdersTab
          selectedProductId={selectedProductId}
          refreshSignal={refreshSignal}
          onNotify={setMsg}
        />
      )}

      {activeTab === "pricing" && (
        <PricingPlansTab
          products={products}
          selectedProductId={selectedProductId}
          refreshSignal={refreshSignal}
          onNotify={setMsg}
        />
      )}

      {activeTab === "announcements" && (
        <AnnouncementsTab
          products={products}
          selectedProductId={selectedProductId}
          refreshSignal={refreshSignal}
          onNotify={setMsg}
        />
      )}

      {activeTab === "releases" && (
        <ReleasesUploadTab
          products={products}
          selectedProductId={selectedProductId}
          refreshSignal={refreshSignal}
          onNotify={setMsg}
        />
      )}
    </div>
  );
}
