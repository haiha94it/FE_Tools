import ProductDetailClient from "@/components/public/ProductDetailClient";
import PublicShell from "@/components/public/PublicShell";
import { createPublicMetadata } from "@/lib/seo/metadata";
import {
  fetchPublicConfig,
  fetchStorefrontProduct,
  fetchStorefrontProducts,
} from "@/services/storefront.service";
import type { StorefrontProduct } from "@/types/storefront";
import type { Metadata } from "next";
import { notFound } from "next/navigation";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  try {
    const product = await fetchStorefrontProduct(slug);
    return createPublicMetadata({
      title: product.name,
      description: product.tagline || product.description,
      path: `/san-pham/${product.slug}`,
    });
  } catch {
    return { title: "Không tìm thấy phần mềm" };
  }
}

/** Trang chi tiết từng phần mềm trên storefront. */
export default async function ProductDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const [config, products] = await Promise.all([
    fetchPublicConfig(),
    fetchStorefrontProducts().catch(() => [] as StorefrontProduct[]),
  ]);

  let product: StorefrontProduct | null = null;
  try {
    product = await fetchStorefrontProduct(slug);
  } catch {
    product = null;
  }

  if (!product) {
    notFound();
  }

  return (
    <PublicShell initialConfig={config} initialProducts={products}>
      <ProductDetailClient
        product={product}
        supportChannels={config.support_channels}
      />
    </PublicShell>
  );
}
