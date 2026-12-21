import { DEFAULT_DESCRIPTION, getSiteUrl } from "@/config/seo";
import { APP_NAME } from "@/constants/brand";
import type { Metadata } from "next";

export const ADMIN_ROBOTS = {
  index: false,
  follow: false,
} as const;

export function createRootMetadata(): Metadata {
  const siteUrl = getSiteUrl();
  return {
    ...(siteUrl ? { metadataBase: new URL(siteUrl) } : {}),
    title: {
      default: APP_NAME,
      template: `%s | ${APP_NAME}`,
    },
    description: DEFAULT_DESCRIPTION,
    icons: {
      icon: [
        {
          url: "/images/brand/cong-cu-nghe-favicon.png",
          type: "image/png",
          sizes: "40x40",
        },
      ],
      apple: [
        {
          url: "/images/brand/cong-cu-nghe-icon-512.png",
          type: "image/png",
          sizes: "512x512",
        },
      ],
    },
  };
}

export function createPublicMetadata(opts: {
  title: string;
  description?: string;
  path?: string;
  absoluteTitle?: boolean;
  keywords?: string[];
}): Metadata {
  const siteUrl = getSiteUrl();
  const canonical =
    opts.path && siteUrl ? `${siteUrl}${opts.path === "/" ? "" : opts.path}` : opts.path;

  return {
    title: opts.absoluteTitle ? { absolute: opts.title } : opts.title,
    description: opts.description,
    keywords: opts.keywords,
    ...(canonical ? { alternates: { canonical } } : {}),
  };
}
