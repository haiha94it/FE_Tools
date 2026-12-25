/** Định nghĩa kiểu dữ liệu Storefront đa sản phẩm, cấu hình pháp lý & Quản trị bản quyền. */

export type ProductPlatform = "WINDOWS" | "ANDROID" | "CROSS" | string;

export interface LegalInfo {
  legal_entity_name?: string;
  business_type?: string;
  tax_code?: string;
  license_issue_date?: string;
  license_issue_place?: string;
  legal_representative?: string;
  registered_address?: string;
  support_hotline?: string;
  support_email?: string;
  working_hours?: string;
  show_moit_badge?: boolean;
  moit_verify_url?: string;
  moit_badge_image_url?: string;
  agency_channel_enabled?: boolean;
}

export interface SupportChannels {
  hotline?: string;
  email?: string;
  zalo_link?: string;
  telegram_link?: string;
  zalo_qr_url?: string;
  zalo_qr_hash?: string;
  working_hours?: string;
}

export interface PublicConfig {
  site_name: string;
  site_domain: string;
  legal_info: LegalInfo;
  moit_badge_visible: boolean;
  agency_channel_enabled: boolean;
  support_channels: SupportChannels;
  bank_configured: boolean;
  public_ui_enabled: boolean;
}

export interface StorefrontPlan {
  id: number;
  code: string;
  name: string;
  duration_days: number;
  price_vnd: number;
  device_limit?: number;
  description?: string;
  is_recommended?: boolean;
}

export interface StorefrontRelease {
  version: string;
  file_size_bytes: number;
  updated_at: string;
  supported_os_text?: string;
  download_url: string;
  download_count?: number;
  artifact_kind?: string;
  filename?: string;
}

export interface StorefrontProduct {
  id: number;
  code: string;
  slug: string;
  name: string;
  tagline: string;
  description: string;
  legal_disclaimer?: string;
  platform: ProductPlatform;
  supported_os_text?: string;
  default_trial_days: number;
  sort_order: number;
  plans: StorefrontPlan[];
  latest_release: StorefrontRelease | null;
  available_downloads?: StorefrontRelease[];
}

export interface PublicOrderBankInfo {
  bank_name?: string;
  bank_bin?: string;
  bank_account_number?: string;
  bank_account_name?: string;
  amount?: number;
  order_code?: string;
}

export interface PublicOrderCreateRequest {
  product_slug: string;
  plan_id: number;
  phone_number: string;
  full_name?: string;
}

export interface PublicOrderCreateResponse {
  order_code: string;
  amount_vnd: number;
  qr_image_base64: string;
  qr_content: string;
  status: "PENDING" | "COMPLETED" | "CANCELLED" | string;
  bank_info?: PublicOrderBankInfo;
}

export interface PublicOrderStatusResponse {
  order_code: string;
  status: "PENDING" | "COMPLETED" | "CANCELLED" | string;
  amount_vnd: number;
  updated_at?: string;
  completed_at?: string | null;
  product_name?: string;
  plan_name?: string;
}

/* ==================== ADMIN LICENSING TYPES ==================== */

export interface AdminProduct {
  id: number;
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
  created_at?: string;
  updated_at?: string;
}

export interface AdminDeviceItem {
  id: number;
  machine_fingerprint: string;
  os_name: string;
  hostname?: string;
  device_model?: string;
  app_version?: string;
  platform?: ProductPlatform;
  product_id?: number | null;
  product_code?: string;
  product_name?: string;
  is_blacklisted?: boolean;
  created_at?: string;
  first_seen_at?: string;
  last_seen_at: string;
}

export type AdminDevice = AdminDeviceItem;

export interface AdminCustomerLicense {
  id: number;
  license_type: string;
  valid_until: string;
  is_valid: boolean;
  status: string;
  product_id?: number | null;
  product_code?: string;
  product_slug?: string;
  product_name?: string;
}

export interface AdminCustomer {
  id: number;
  product?: number | null;
  product_name?: string;
  product_code?: string;
  phone_number: string;
  full_name: string;
  email?: string;
  agency?: number | null;
  agency_username?: string;
  agency_fullname?: string;
  referral_code: string;
  referral_reward_days: number;
  trial_granted: boolean;
  last_used_at?: string | null;
  scan_count?: number;
  records_count?: number;
  devices: AdminDeviceItem[];
  current_license?: AdminCustomerLicense | null;
  licenses_by_product?:
    | AdminCustomerLicense[]
    | Record<string, AdminCustomerLicense>;
  created_at: string;
}

export type AdminLicenseStatusFilter =
  | "ALL"
  | "ACTIVE"
  | "PAID"
  | "TRIAL"
  | "EXPIRED"
  | "REVOKED"
  | "NONE";

export interface AdminCustomerProfile {
  id: number;
  profile_id: number;
  customer: number;
  customer_id: number;
  phone_number: string;
  full_name: string;
  customer_full_name?: string;
  email?: string | null;
  agency?: number | null;
  agency_username?: string;
  agency_fullname?: string;
  referral_code: string;
  referral_reward_days: number;
  product: number;
  product_id: number;
  product_code: string;
  product_name: string;
  product_platform: ProductPlatform;
  trial_granted: boolean;
  is_sharing_locked: boolean;
  scan_count?: number;
  records_count?: number;
  last_used_at?: string | null;
  devices: AdminDeviceItem[];
  current_license?: AdminCustomerLicense | null;
  license_status: "PAID" | "TRIAL" | "EXPIRED" | "REVOKED" | "NONE" | string;
  created_at: string;
  updated_at: string;
}

export interface AdminPaymentOrder {
  id: number;
  product?: number | null;
  product_name?: string;
  order_code: string;
  customer_phone?: string;
  customer_name?: string;
  agency_username?: string;
  plan_name?: string;
  order_type: string;
  amount_vnd: number;
  status: "PENDING" | "COMPLETED" | "CANCELLED";
  qr_image_base64?: string;
  created_at: string;
  completed_at?: string;
}

export interface AdminPricingPlan {
  id: number;
  product?: number | null;
  product_name?: string;
  name: string;
  code: string;
  duration_days: number;
  price_vnd: number;
  device_limit?: number;
  description?: string;
  is_active: boolean;
  is_recommended?: boolean;
  sort_order: number;
  agency?: number | null;
}

export interface AdminAnnouncement {
  id: number;
  product?: number | null;
  product_name?: string;
  title: string;
  content: string;
  is_active: boolean;
  is_ticker: boolean;
  created_at: string;
}

export interface AdminAppRelease {
  id: number;
  product?: number | null;
  product_name?: string;
  product_slug?: string;
  app_name: string;
  platform?: ProductPlatform;
  artifact_kind?: string;
  version: string;
  filename?: string;
  download_url: string;
  release_notes: string;
  is_published: boolean;
  update_policy: "OPTIONAL" | "RECOMMENDED" | "MANDATORY";
  file_hash: string;
  file_size_bytes: number;
  download_count?: number;
  is_mandatory: boolean;
  created_at: string;
  updated_at?: string;
}

export interface ChunkUploadInitPayload {
  product_id: number;
  platform: string;
  artifact_kind: string;
  version: string;
  filename: string;
  total_size: number;
  chunk_size: number;
  release_notes: string;
  update_policy: "OPTIONAL" | "RECOMMENDED" | "MANDATORY";
  is_mandatory: boolean;
  is_published: boolean;
}

export interface ChunkUploadInitResponse {
  upload_id: string;
  chunk_size: number;
  total_chunks: number;
}

export interface ChunkUploadChunkResponse {
  received_count: number;
  total_chunks: number;
  status: string;
}

export interface ChunkUploadCompleteResponse {
  status: string;
  release: AdminAppRelease;
}

export interface ChunkUploadStatusResponse {
  status: string;
  error_message?: string;
  received_chunks: number[];
  total_chunks: number;
  release?: AdminAppRelease | null;
}
