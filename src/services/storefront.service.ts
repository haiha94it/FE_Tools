import { API_STOREFRONT, API_SYSTEM } from "@/config/api";
import { APP_NAME } from "@/constants/brand";
import publicApi from "@/lib/public-api";
import type {
  ProductPlatform,
  PublicConfig,
  PublicOrderCreateRequest,
  PublicOrderCreateResponse,
  PublicOrderStatusResponse,
  StorefrontProduct,
} from "@/types/storefront";

export const DEFAULT_PUBLIC_CONFIG: PublicConfig = {
  site_name: APP_NAME,
  site_domain: "",
  legal_info: {},
  moit_badge_visible: false,
  agency_channel_enabled: false,
  support_channels: {},
  bank_configured: false,
  public_ui_enabled: true,
};

/** Lấy cấu hình công khai (thông tin pháp nhân, kênh hỗ trợ, trạng thái BCT). */
export async function fetchPublicConfig(): Promise<PublicConfig> {
  try {
    const res = await publicApi.get<PublicConfig>(API_SYSTEM.PUBLIC_CONFIG);
    const data = res.data;
    if (!data || typeof data !== "object") return DEFAULT_PUBLIC_CONFIG;
    return {
      ...DEFAULT_PUBLIC_CONFIG,
      ...data,
      legal_info: data.legal_info ?? {},
      support_channels: data.support_channels ?? {},
    };
  } catch {
    return DEFAULT_PUBLIC_CONFIG;
  }
}

/** Lấy danh sách sản phẩm hiển thị trên storefront công khai. */
export async function fetchStorefrontProducts(): Promise<StorefrontProduct[]> {
  const res = await publicApi.get<StorefrontProduct[]>(API_STOREFRONT.PRODUCTS);
  return Array.isArray(res.data) ? res.data : [];
}

/** Lấy chi tiết 1 sản phẩm theo slug. */
export async function fetchStorefrontProduct(slug: string): Promise<StorefrontProduct> {
  const res = await publicApi.get<StorefrontProduct>(
    API_STOREFRONT.PRODUCT_DETAIL(slug),
  );
  return res.data;
}

/** Tạo đơn hàng thanh toán VietQR trên storefront. */
export async function createPublicOrder(
  payload: PublicOrderCreateRequest,
): Promise<PublicOrderCreateResponse> {
  const res = await publicApi.post<PublicOrderCreateResponse>(
    API_STOREFRONT.CREATE_ORDER,
    payload,
  );
  return res.data;
}

/** Kiểm tra trạng thái thanh toán đơn hàng công khai. */
export async function fetchPublicOrderStatus(
  orderCode: string,
): Promise<PublicOrderStatusResponse> {
  const res = await publicApi.get<PublicOrderStatusResponse>(
    API_STOREFRONT.ORDER_STATUS(orderCode),
  );
  return res.data;
}

/** Định dạng dung lượng tệp thân thiện tiếng Việt (dấu phẩy thập phân: 65,4 MB, 1,12 GB). */
export function formatFileSizeVi(bytes?: number | null): string {
  if (!bytes || bytes <= 0) return "Đang cập nhật";
  const kb = 1024;
  const mb = kb * 1024;
  const gb = mb * 1024;
  if (bytes >= gb) {
    return `${(bytes / gb).toFixed(2).replace(".", ",")} GB`;
  }
  if (bytes >= mb) {
    return `${(bytes / mb).toFixed(1).replace(".", ",")} MB`;
  }
  if (bytes >= kb) {
    return `${Math.round(bytes / kb)} KB`;
  }
  return `${bytes} B`;
}

/** Định dạng ngày cập nhật chuẩn DD/MM/YYYY. */
export function formatDateVi(isoString?: string | null): string {
  if (!isoString) return "Đang cập nhật";
  const d = new Date(isoString);
  if (Number.isNaN(d.getTime())) return "Đang cập nhật";
  const day = String(d.getDate()).padStart(2, "0");
  const month = String(d.getMonth() + 1).padStart(2, "0");
  const year = d.getFullYear();
  return `${day}/${month}/${year}`;
}

/** Hiển thị tên thiết bị hỗ trợ đời thường (không lộ thuật ngữ kỹ thuật như API 26+, APK 64-bit). */
export function formatDeviceSupport(
  platform?: ProductPlatform,
  supportedOsText?: string,
): string {
  const normalized = (platform || "").toUpperCase();
  if (normalized === "ANDROID") return "Điện thoại Android";
  if (normalized === "WINDOWS") return "Máy tính Windows";
  const clean = (supportedOsText || "").trim();
  if (clean && !/api\s*\d+|64-?bit|x86|arm|apk|ed25519|ota/i.test(clean)) {
    return clean;
  }
  return "Máy tính Windows";
}

/** Định dạng giá VNĐ dễ đọc. */
export function formatCurrencyVnd(amount: number): string {
  return `${Math.round(amount || 0).toLocaleString("vi-VN")} đ`;
}

/** Định dạng thời hạn gói thân thiện. */
export function formatDurationVi(days: number): string {
  if (days >= 36500) return "Trọn đời";
  if (days === 365 || days === 360) return "1 năm";
  if (days % 30 === 0 && days >= 30) {
    const months = days / 30;
    return `${months} tháng`;
  }
  return `${days} ngày`;
}
