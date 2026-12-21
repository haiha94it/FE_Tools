function readUrl(value: string | undefined): string {
  const trimmed = value?.trim();
  if (!trimmed) return "";
  try {
    new URL(trimmed);
    return trimmed.replace(/\/$/, "");
  } catch {
    return "";
  }
}

export const env = {
  NEXT_PUBLIC_API_URL: readUrl(process.env.NEXT_PUBLIC_API_URL),
  NEXT_PUBLIC_SITE_URL: readUrl(process.env.NEXT_PUBLIC_SITE_URL),
  NEXT_PUBLIC_AGENCY_CHANNEL_ENABLED:
    process.env.NEXT_PUBLIC_AGENCY_CHANNEL_ENABLED === "true",
} as const;

/**
 * Base URL cho API:
 * - Client-side: luôn dùng đường dẫn tương đối `/api/...` (tránh hardcode domain).
 * - Server-side (SSR): ưu tiên INTERNAL_API_URL (mạng nội bộ Docker), fallback NEXT_PUBLIC_API_URL hoặc localhost.
 */
export function getApiBaseUrl(): string {
  if (typeof window !== "undefined") {
    return "";
  }
  const internalUrl = readUrl(process.env.INTERNAL_API_URL);
  if (internalUrl) return internalUrl;
  if (env.NEXT_PUBLIC_API_URL) return env.NEXT_PUBLIC_API_URL;
  return "http://127.0.0.1:8000";
}
