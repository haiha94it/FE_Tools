import { getSiteUrl, PUBLIC_ROUTES } from "@/config/seo";
import { fetchProfessions, fetchTools } from "@/services/catalog.service";
import { fetchStorefrontProducts } from "@/services/storefront.service";
import type { MetadataRoute } from "next";

/** Sitemap public gồm route tĩnh, sản phẩm storefront và slug catalog lấy từ API. */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const siteUrl = getSiteUrl();
  const lastModified = new Date();
  const makeUrl = (path: string) =>
    `${siteUrl}${path === "/" ? "" : path}` || "/";

  const staticRoutes: MetadataRoute.Sitemap = PUBLIC_ROUTES.map((route) => ({
    url: makeUrl(route.path),
    lastModified,
    changeFrequency: route.changeFrequency,
    priority: route.priority,
  }));

  const [products, professions, tools] = await Promise.all([
    fetchStorefrontProducts().catch(() => []),
    fetchProfessions().catch(() => []),
    fetchTools().catch(() => []),
  ]);

  return [
    ...staticRoutes,
    ...products.map((item) => ({
      url: makeUrl(`/san-pham/${item.slug}`),
      lastModified,
      changeFrequency: "weekly" as const,
      priority: 0.9,
    })),
    ...professions.map((item) => ({
      url: makeUrl(`/${item.slug}`),
      lastModified,
      changeFrequency: "weekly" as const,
      priority: 0.7,
    })),
    ...tools.map((item) => ({
      url: makeUrl(`/${item.slug}`),
      lastModified,
      changeFrequency: "monthly" as const,
      priority: 0.6,
    })),
  ];
}
