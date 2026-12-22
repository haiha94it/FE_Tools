import { getApiBaseUrl } from "@/config/env";

/** Base URL API chính (client relative "", SSR dùng INTERNAL_API_URL || NEXT_PUBLIC_API_URL) */
export const API_BASE_URL = getApiBaseUrl();

export const API_AUTH = {
  LOGIN: "/api/users/login",
  AGENCY_REGISTER: "/api/users/agency-register",
  REFRESH: "/api/token/refresh/",
  LOGOUT: "/api/users/logout",
  ME: "/api/users/me",
  CHANGE_PASSWORD: "/api/users/change-password",
} as const;

export const API_CATALOG = {
  PROFESSIONS: "/api/catalog/professions/",
  TOOLS: "/api/catalog/tools/",
  TOOL_DETAIL: (slug: string) => `/api/catalog/tools/${slug}/`,
  TOOL_USAGE: (slug: string) => `/api/catalog/tools/${slug}/usage/`,
  SAVED: "/api/catalog/saved/",
  ADMIN_ANALYTICS: "/api/catalog/admin/analytics/overview/",
} as const;

export const API_SYSTEM = {
  GET: "/api/system/get",
  EDIT: "/api/system/edit",
  PUBLIC_CONFIG: "/api/system/public-config/",
  SUPPORT: "/api/system/support",
  PUBLIC_UI_STATUS: "/api/system/public-ui-status/",
  BANKS: "/api/system/banks/",
} as const;

export const API_STOREFRONT = {
  PRODUCTS: "/api/licensing/public/products/",
  PRODUCT_DETAIL: (slug: string) => `/api/licensing/public/products/${slug}/`,
  CREATE_ORDER: "/api/licensing/public/orders/create/",
  ORDER_STATUS: (orderCode: string) =>
    `/api/licensing/public/orders/${encodeURIComponent(orderCode)}/status/`,
} as const;

export const API_USERS_ADMIN = {
  LIST: "/api/users/list",
  CREATE: "/api/users/create",
  LOCK: "/api/users/lock",
  UNLOCK: "/api/users/unlock",
  RESET_PASSWORD: (userId: number) => `/api/users/${userId}/reset-password/`,
} as const;

export const API_LICENSING_ADMIN = {
  PRODUCTS: "/api/licensing/admin/products/",
  PRODUCT_DETAIL: (id: number) => `/api/licensing/admin/products/${id}/`,
  CUSTOMERS: "/api/licensing/admin/customers/",
  CUSTOMER_DETAIL: (id: number) => `/api/licensing/admin/customers/${id}/`,
  CUSTOMER_PROFILES: "/api/licensing/admin/customer-profiles/",
  CUSTOMER_PROFILE_DETAIL: (id: number) =>
    `/api/licensing/admin/customer-profiles/${id}/`,
  ISSUE_LICENSE: "/api/licensing/admin/licenses/issue/",
  REVOKE_LICENSE: (id: number) => `/api/licensing/admin/licenses/${id}/revoke/`,
  ORDERS: "/api/licensing/admin/orders/",
  COMPLETE_ORDER: (id: number) => `/api/licensing/admin/orders/${id}/complete/`,
  REJECT_ORDER: (id: number) => `/api/licensing/admin/orders/${id}/reject/`,
  DELETE_ORDER: (id: number) => `/api/licensing/admin/orders/${id}/delete/`,
  DELETE_ALL_ORDERS: "/api/licensing/admin/orders/delete-all/",
  PRICING_PLANS: "/api/licensing/admin/pricing-plans/",
  PRICING_PLAN_DETAIL: (id: number) => `/api/licensing/admin/pricing-plans/${id}/`,
  AGENCY_BALANCES: "/api/licensing/admin/agency-balances/",
  UPDATE_AGENCY_BALANCE: "/api/licensing/admin/agency-balances/update/",
  GLOBAL_AGENCY_SETTINGS: "/api/licensing/admin/agency-settings/",
  AGENCY_PRICING_PLANS: (agencyId: number) =>
    `/api/licensing/admin/agencies/${agencyId}/pricing-plans/`,
  AGENCY_PRICING_PLAN_DETAIL: (agencyId: number, planId: number) =>
    `/api/licensing/admin/agencies/${agencyId}/pricing-plans/${planId}/`,
  ANNOUNCEMENTS: "/api/licensing/admin/announcements/",
  ANNOUNCEMENT_DETAIL: (id: number) => `/api/licensing/admin/announcements/${id}/`,
  APP_RELEASES: "/api/licensing/admin/app-releases/",
  APP_RELEASE_DETAIL: (id: number) => `/api/licensing/admin/app-releases/${id}/`,
  APP_RELEASE_UPLOAD: "/api/licensing/admin/app-releases/upload/",
  UPLOAD_INIT: "/api/licensing/admin/app-releases/uploads/init/",
  UPLOAD_CHUNK: (uploadId: string) =>
    `/api/licensing/admin/app-releases/uploads/${encodeURIComponent(uploadId)}/chunk/`,
  UPLOAD_COMPLETE: (uploadId: string) =>
    `/api/licensing/admin/app-releases/uploads/${encodeURIComponent(uploadId)}/complete/`,
  UPLOAD_STATUS: (uploadId: string) =>
    `/api/licensing/admin/app-releases/uploads/${encodeURIComponent(uploadId)}/status/`,
  TOGGLE_DEVICE_BLACKLIST: (deviceId: number) =>
    `/api/licensing/admin/devices/${deviceId}/toggle-blacklist/`,
} as const;

export const API_AGENCY = {
  ME: "/api/licensing/agency/me/",
  CUSTOMERS: "/api/licensing/agency/customers/",
  ORDERS: "/api/licensing/agency/orders/",
  APPROVE_ORDER: (id: number) => `/api/licensing/agency/orders/${id}/approve/`,
  REJECT_ORDER: (id: number) => `/api/licensing/agency/orders/${id}/reject/`,
  TOPUP: "/api/licensing/agency/topup/",
  ACTIVATE: "/api/licensing/agency/activate/",
  BANKING: "/api/licensing/agency/banking/",
  DISTRIBUTION_TAG: "/api/licensing/agency/distribution-tag/",
} as const;
