import React, { Suspense } from "react";
import { prisma } from "@/lib/prisma";
import { StoreCatalog } from "@/components/store/StoreCatalog";
import { Footer } from "@/components/home/Footer";
import type { ProductDTO } from "@/types/domain";

async function StoreDatabaseContent() {
  const [categories, rawProducts] = await Promise.all([
    prisma.category.findMany({ orderBy: { sortOrder: "asc" } }),
    prisma.product.findMany({
      include: {
        category: true,
        variants: {
          orderBy: [{ isDefault: "desc" }, { originalPrice: "asc" }],
        },
      },
      orderBy: [{ isFeatured: "desc" }, { createdAt: "desc" }],
    }),
  ]);

  const products: ProductDTO[] = rawProducts.map((p) => ({
    id: p.id,
    categoryId: p.categoryId,
    name: p.name,
    slug: p.slug,
    brand: p.brand,
    subtitle: p.subtitle,
    description: p.description,
    nutritionFacts:
      p.nutritionFacts && typeof p.nutritionFacts === "object"
        ? (p.nutritionFacts as Record<string, string | number>)
        : null,
    imageUrl: p.imageUrl,
    isFeatured: p.isFeatured,
    category: {
      id: p.category.id,
      name: p.category.name,
      slug: p.category.slug,
    },
    variants: p.variants.map((v) => ({
      id: v.id,
      productId: v.productId,
      sku: v.sku,
      flavor: v.flavor,
      weight: v.weight,
      originalPrice: v.originalPrice,
      salePrice: v.salePrice,
      stock: v.stock,
      imageUrl: v.imageUrl,
      isDefault: v.isDefault,
    })),
  }));

  return (
    <StoreCatalog
      products={products}
      categories={categories.map((c) => ({
        id: c.id,
        name: c.name,
        slug: c.slug,
      }))}
    />
  );
}

export default function StorePage() {
  return (
    <div className="min-h-screen bg-[#0D0F0E]">
      <Suspense
        fallback={
          <div className="mx-auto max-w-7xl px-4 py-16 text-sm text-[#9CA3AF]">
            Đang tải cửa hàng Supplements...
          </div>
        }
      >
        <StoreDatabaseContent />
      </Suspense>
      <Footer />
    </div>
  );
}
