import { APP_NAME, LEGAL_BRAND_NAME } from "@/constants/brand";

/** URL gốc site — đọc động từ NEXT_PUBLIC_SITE_URL, tuyệt đối không hardcode domain. */
export function getSiteUrl(): string {
  const configured = process.env.NEXT_PUBLIC_SITE_URL?.trim();
  if (!configured) return "";
  try {
    new URL(configured);
    return configured.replace(/\/$/, "");
  } catch {
    return "";
  }
}

export const SITE_NAME = APP_NAME;
export const SITE_TAGLINE = "Phần mềm tiện ích cho Windows và Android";
export const DEFAULT_DESCRIPTION =
  "Công Cụ Nghề — phần mềm tiện ích dễ dùng cho máy tính Windows và điện thoại Android. Tải trực tiếp, cài nhanh, có ảnh hướng dẫn từng bước và hỗ trợ tận tình.";

export const DEFAULT_KEYWORDS = [
  "phần mềm tiện ích",
  "phần mềm Windows",
  "ứng dụng Android",
  APP_NAME,
  LEGAL_BRAND_NAME,
] as const;

export const PUBLIC_ROUTES = [
  { path: "/", changeFrequency: "weekly" as const, priority: 1 },
  { path: "/dieu-khoan", changeFrequency: "yearly" as const, priority: 0.3 },
  { path: "/bao-mat", changeFrequency: "yearly" as const, priority: 0.3 },
  { path: "/chinh-sach-thanh-toan", changeFrequency: "yearly" as const, priority: 0.3 },
  { path: "/chinh-sach-giao-nhan", changeFrequency: "yearly" as const, priority: 0.3 },
  { path: "/chinh-sach-hoan-tien", changeFrequency: "yearly" as const, priority: 0.3 },
  { path: "/giai-quyet-khieu-nai", changeFrequency: "yearly" as const, priority: 0.3 },
];

export const ROBOTS_DISALLOW = [
  "/dashboard",
  "/licensing",
  "/agency-portal",
  "/agency-register",
  "/signup",
  "/me",
  "/users",
  "/settings",
  "/login",
  "/signin",
  "/django-admin",
  "/api",
] as const;
