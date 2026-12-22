import { API_LICENSING_ADMIN } from "@/config/api";
import api from "@/lib/axios";
import type {
  AdminAnnouncement,
  AdminAppRelease,
  AdminCustomer,
  AdminCustomerProfile,
  AdminPaymentOrder,
  AdminPricingPlan,
  AdminProduct,
  ChunkUploadChunkResponse,
  ChunkUploadCompleteResponse,
  ChunkUploadInitPayload,
  ChunkUploadInitResponse,
  ChunkUploadStatusResponse,
} from "@/types/storefront";

function withProductParams(productId?: number | null) {
  return productId ? { params: { product_id: productId } } : undefined;
}

/* ==================== PRODUCTS ==================== */

export async function fetchAdminProducts(): Promise<AdminProduct[]> {
  const res = await api.get<AdminProduct[]>(API_LICENSING_ADMIN.PRODUCTS);
  return Array.isArray(res.data) ? res.data : [];
}

export async function createAdminProduct(
  payload: Partial<AdminProduct>,
): Promise<AdminProduct> {
  const res = await api.post<AdminProduct>(API_LICENSING_ADMIN.PRODUCTS, payload);
  return res.data;
}

export async function updateAdminProduct(
  id: number,
  payload: Partial<AdminProduct>,
): Promise<AdminProduct> {
  const res = await api.patch<AdminProduct>(
    API_LICENSING_ADMIN.PRODUCT_DETAIL(id),
    payload,
  );
  return res.data;
}

export async function deleteAdminProduct(id: number): Promise<void> {
  await api.delete(API_LICENSING_ADMIN.PRODUCT_DETAIL(id));
}

/* ==================== CUSTOMERS ==================== */

export async function fetchAdminCustomers(
  productId?: number | null,
): Promise<AdminCustomer[]> {
  const res = await api.get<AdminCustomer[]>(
    API_LICENSING_ADMIN.CUSTOMERS,
    withProductParams(productId),
  );
  return Array.isArray(res.data) ? res.data : [];
}

export async function updateAdminCustomer(
  id: number,
  payload: Record<string, unknown>,
): Promise<void> {
  await api.put(API_LICENSING_ADMIN.CUSTOMER_DETAIL(id), payload);
}

export async function deleteAdminCustomer(id: number): Promise<void> {
  await api.delete(API_LICENSING_ADMIN.CUSTOMER_DETAIL(id));
}

export async function fetchAdminCustomerProfiles(params?: {
  product_id?: number | null;
  status?: string;
  search?: string;
}): Promise<AdminCustomerProfile[]> {
  const query: Record<string, string | number> = {};
  if (params?.product_id) query.product_id = params.product_id;
  if (params?.status && params.status !== "ALL") query.status = params.status;
  if (params?.search && params.search.trim()) query.search = params.search.trim();
  const res = await api.get<AdminCustomerProfile[]>(
    API_LICENSING_ADMIN.CUSTOMER_PROFILES,
    Object.keys(query).length > 0 ? { params: query } : undefined,
  );
  return Array.isArray(res.data) ? res.data : [];
}

export async function deleteAdminCustomerProfile(
  profileId: number,
): Promise<void> {
  await api.delete(API_LICENSING_ADMIN.CUSTOMER_PROFILE_DETAIL(profileId));
}

export async function issueAdminLicense(
  payload: Record<string, unknown>,
): Promise<void> {
  await api.post(API_LICENSING_ADMIN.ISSUE_LICENSE, payload);
}

export async function toggleAdminDeviceBlacklist(
  deviceId: number,
): Promise<{ is_blacklisted?: boolean } | undefined> {
  const res = await api.post<{ is_blacklisted?: boolean }>(
    API_LICENSING_ADMIN.TOGGLE_DEVICE_BLACKLIST(deviceId),
  );
  return res.data;
}

/* ==================== ORDERS ==================== */

export async function fetchAdminOrders(
  productId?: number | null,
): Promise<AdminPaymentOrder[]> {
  const res = await api.get<AdminPaymentOrder[]>(
    API_LICENSING_ADMIN.ORDERS,
    withProductParams(productId),
  );
  return Array.isArray(res.data) ? res.data : [];
}

export async function completeAdminOrder(orderId: number): Promise<void> {
  await api.post(API_LICENSING_ADMIN.COMPLETE_ORDER(orderId));
}

export async function rejectAdminOrder(orderId: number): Promise<void> {
  await api.post(API_LICENSING_ADMIN.REJECT_ORDER(orderId));
}

export async function deleteAdminOrder(orderId: number): Promise<void> {
  await api.delete(API_LICENSING_ADMIN.DELETE_ORDER(orderId));
}

export async function deleteAllAdminOrders(): Promise<void> {
  await api.delete(API_LICENSING_ADMIN.DELETE_ALL_ORDERS);
}

/* ==================== PRICING PLANS ==================== */

export async function fetchAdminPricingPlans(
  productId?: number | null,
): Promise<AdminPricingPlan[]> {
  const res = await api.get<AdminPricingPlan[]>(
    API_LICENSING_ADMIN.PRICING_PLANS,
    withProductParams(productId),
  );
  return Array.isArray(res.data) ? res.data : [];
}

export async function createAdminPricingPlan(
  payload: Record<string, unknown>,
): Promise<AdminPricingPlan> {
  const res = await api.post<AdminPricingPlan>(
    API_LICENSING_ADMIN.PRICING_PLANS,
    payload,
  );
  return res.data;
}

export async function updateAdminPricingPlan(
  id: number,
  payload: Record<string, unknown>,
): Promise<AdminPricingPlan> {
  const res = await api.patch<AdminPricingPlan>(
    API_LICENSING_ADMIN.PRICING_PLAN_DETAIL(id),
    payload,
  );
  return res.data;
}

export async function deleteAdminPricingPlan(id: number): Promise<void> {
  await api.delete(API_LICENSING_ADMIN.PRICING_PLAN_DETAIL(id));
}

/* ==================== ANNOUNCEMENTS ==================== */

export async function fetchAdminAnnouncements(
  productId?: number | null,
): Promise<AdminAnnouncement[]> {
  const res = await api.get<AdminAnnouncement[]>(
    API_LICENSING_ADMIN.ANNOUNCEMENTS,
    withProductParams(productId),
  );
  return Array.isArray(res.data) ? res.data : [];
}

export async function createAdminAnnouncement(
  payload: Record<string, unknown>,
): Promise<AdminAnnouncement> {
  const res = await api.post<AdminAnnouncement>(
    API_LICENSING_ADMIN.ANNOUNCEMENTS,
    payload,
  );
  return res.data;
}

export async function updateAdminAnnouncement(
  id: number,
  payload: Record<string, unknown>,
): Promise<AdminAnnouncement> {
  const res = await api.patch<AdminAnnouncement>(
    API_LICENSING_ADMIN.ANNOUNCEMENT_DETAIL(id),
    payload,
  );
  return res.data;
}

export async function deleteAdminAnnouncement(id: number): Promise<void> {
  await api.delete(API_LICENSING_ADMIN.ANNOUNCEMENT_DETAIL(id));
}

/* ==================== APP RELEASES & CHUNKED UPLOAD ==================== */

export async function fetchAdminReleases(
  productId?: number | null,
): Promise<AdminAppRelease[]> {
  const res = await api.get<AdminAppRelease[]>(
    API_LICENSING_ADMIN.APP_RELEASES,
    withProductParams(productId),
  );
  return Array.isArray(res.data) ? res.data : [];
}

export async function updateAdminRelease(
  id: number,
  payload: Record<string, unknown>,
): Promise<AdminAppRelease> {
  const res = await api.patch<AdminAppRelease>(
    API_LICENSING_ADMIN.APP_RELEASE_DETAIL(id),
    payload,
  );
  return res.data;
}

export async function deleteAdminRelease(id: number): Promise<void> {
  await api.delete(API_LICENSING_ADMIN.APP_RELEASE_DETAIL(id));
}

export async function initReleaseChunkUpload(
  payload: ChunkUploadInitPayload,
): Promise<ChunkUploadInitResponse> {
  const res = await api.post<ChunkUploadInitResponse>(
    API_LICENSING_ADMIN.UPLOAD_INIT,
    payload,
    { timeout: 60_000 },
  );
  return res.data;
}

export async function uploadReleaseChunk(
  uploadId: string,
  chunkIndex: number,
  chunkBlob: Blob,
  signal?: AbortSignal,
): Promise<ChunkUploadChunkResponse> {
  const form = new FormData();
  form.append("chunk_index", String(chunkIndex));
  form.append("chunk", chunkBlob, `chunk_${chunkIndex}.part`);
  const res = await api.post<ChunkUploadChunkResponse>(
    API_LICENSING_ADMIN.UPLOAD_CHUNK(uploadId),
    form,
    { timeout: 120_000, signal },
  );
  return res.data;
}

export async function completeReleaseChunkUpload(
  uploadId: string,
): Promise<ChunkUploadCompleteResponse> {
  const res = await api.post<ChunkUploadCompleteResponse>(
    API_LICENSING_ADMIN.UPLOAD_COMPLETE(uploadId),
    {},
    { timeout: 300_000 },
  );
  return res.data;
}

export async function getReleaseChunkUploadStatus(
  uploadId: string,
): Promise<ChunkUploadStatusResponse> {
  const res = await api.get<ChunkUploadStatusResponse>(
    API_LICENSING_ADMIN.UPLOAD_STATUS(uploadId),
  );
  return res.data;
}
