import React, { Suspense } from "react";
import { prisma } from "@/lib/prisma";
import { HeroSection } from "@/components/home/HeroSection";
import { Fixed3DBackdrop } from "@/components/home/Fixed3DBackdrop";
import { CoachingSection } from "@/components/home/CoachingSection";
import { AchievementsSection } from "@/components/home/AchievementsSection";
import { FeaturedSupplementsSection } from "@/components/home/FeaturedSupplementsSection";
import { FaqSection } from "@/components/home/FaqSection";
import { Footer } from "@/components/home/Footer";
import { ScrollPaginationDots } from "@/components/motion";
import {
  FALLBACK_PACKAGES,
  FALLBACK_PRODUCTS,
  normalizeCoachingPackages,
} from "@/lib/fallback-catalog";
import type {
  AchievementDTO,
  CoachingPackageDTO,
  ProductDTO,
} from "@/types/domain";

async function HomeDatabaseContent() {
  let packages: CoachingPackageDTO[] = FALLBACK_PACKAGES;
  let achievements: AchievementDTO[] = [];
  let products: ProductDTO[] = FALLBACK_PRODUCTS;

  try {
    const [rawPackages, rawAchievements, rawProducts] = await Promise.all([
      prisma.coachingPackage.findMany({ orderBy: { sortOrder: "asc" } }),
      prisma.achievement.findMany({
        orderBy: [{ sortOrder: "asc" }, { year: "desc" }],
      }),
      prisma.product.findMany({
        include: {
          category: true,
          variants: {
            orderBy: [{ isDefault: "desc" }, { originalPrice: "asc" }],
          },
        },
        orderBy: [{ isFeatured: "desc" }, { createdAt: "desc" }],
        take: 4,
      }),
    ]);

    if (rawPackages.length > 0) {
      packages = normalizeCoachingPackages(
        rawPackages.map((p) => ({
          id: p.id,
          title: p.title,
          slug: p.slug,
          subtitle: p.subtitle,
          description: p.description,
          price: p.price,
          durationWeeks: p.durationWeeks,
          badge: p.badge,
          features: Array.isArray(p.features)
            ? p.features.map((f) => String(f))
            : [],
          isHighlighted: p.isHighlighted,
          sortOrder: p.sortOrder,
        }))
      );
    }

    achievements = rawAchievements.map((a) => ({
      id: a.id,
      title: a.title,
      competition: a.competition,
      category: a.category,
      rank: a.rank,
      year: a.year,
      location: a.location,
      description: a.description,
      imageUrl: a.imageUrl,
      isFeatured: a.isFeatured,
      sortOrder: a.sortOrder,
    }));

    if (rawProducts.length > 0) {
      products = rawProducts.map((p) => ({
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
    }
  } catch {
    // Graceful fallback to bundled seed data when DATABASE_URL is not configured locally
  }

  return (
    <>
      <AchievementsSection achievements={achievements} />
      <CoachingSection packages={packages} />
      <FeaturedSupplementsSection products={products} />
      <FaqSection />
    </>
  );
}

function HomeSectionsSkeleton() {
  return (
    <div className="mx-auto max-w-7xl space-y-12 px-4 py-16 sm:px-6 lg:px-8">
      <div className="grid gap-6 lg:grid-cols-3">
        {[1, 2, 3].map((item) => (
          <div
            key={item}
            className="h-96 animate-pulse rounded-2xl border border-white/10 bg-[#141615]/70"
          />
        ))}
      </div>
    </div>
  );
}

export default function HomePage() {
  return (
    <div className="relative min-h-screen overflow-x-hidden bg-[#0D0F0E]">
      <Fixed3DBackdrop />
      <ScrollPaginationDots />
      <HeroSection />
      <Suspense fallback={<HomeSectionsSkeleton />}>
        <HomeDatabaseContent />
      </Suspense>
      <Footer />
    </div>
  );
}
