import PublicShell from "@/components/public/PublicShell";
import StorefrontHome from "@/components/public/StorefrontHome";
import { APP_NAME } from "@/constants/brand";
import { createPublicMetadata } from "@/lib/seo/metadata";
import {
  fetchPublicConfig,
  fetchStorefrontProducts,
} from "@/services/storefront.service";
import type { StorefrontProduct } from "@/types/storefront";
import type { Metadata } from "next";

export const dynamic = "force-dynamic";

export const metadata: Metadata = createPublicMetadata({
  title: `${APP_NAME} — Phần mềm bản quyền cho Windows và Android`,
  description:
    "Tải bộ cài phần mềm trực tiếp, dùng thử miễn phí trên thiết bị của bạn và mua bản quyền minh bạch qua chuyển khoản VietQR.",
  path: "/",
  absoluteTitle: true,
});

/** Trang chủ Storefront đa sản phẩm — dữ liệu lấy hoàn toàn từ API công khai. */
export default async function PublicHomePage() {
  const config = await fetchPublicConfig();
  let products: StorefrontProduct[] = [];
  let loadFailed = false;

  try {
    products = await fetchStorefrontProducts();
  } catch {
    loadFailed = true;
  }

  return (
    <PublicShell initialConfig={config} initialProducts={products}>
      <StorefrontHome
        products={products}
        supportChannels={config.support_channels}
        loadFailed={loadFailed}
      />
    </PublicShell>
  );
}
