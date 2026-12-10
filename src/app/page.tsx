import React, { Suspense } from "react";
import { prisma } from "@/lib/prisma";
import { HeroSection } from "@/components/home/HeroSection";
import { Fixed3DBackdrop } from "@/components/home/Fixed3DBackdrop";
import { CoachingSection } from "@/components/home/CoachingSection";
import { AchievementsSection } from "@/components/home/AchievementsSection";
import { FeaturedSupplementsSection } from "@/components/home/FeaturedSupplementsSection";
import { Footer } from "@/components/home/Footer";
import type {
  AchievementDTO,
  CoachingPackageDTO,
  ProductDTO,
  TestimonialDTO,
} from "@/types/domain";

async function HomeDatabaseContent() {
  const [rawPackages, rawAchievements, rawTestimonials, rawProducts] =
    await Promise.all([
      prisma.coachingPackage.findMany({ orderBy: { sortOrder: "asc" } }),
      prisma.achievement.findMany({
        orderBy: [{ sortOrder: "asc" }, { year: "desc" }],
      }),
      prisma.testimonial.findMany({
        orderBy: [{ isFeatured: "desc" }, { createdAt: "desc" }],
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

  const packages: CoachingPackageDTO[] = rawPackages.map((p) => ({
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
  }));

  const achievements: AchievementDTO[] = rawAchievements.map((a) => ({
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

  const testimonials: TestimonialDTO[] = rawTestimonials.map((t) => ({
    id: t.id,
    clientName: t.clientName,
    programTitle: t.programTitle,
    durationWeeks: t.durationWeeks,
    startWeight: t.startWeight,
    endWeight: t.endWeight,
    bodyFatChange: t.bodyFatChange,
    quote: t.quote,
    beforeImageUrl: t.beforeImageUrl,
    afterImageUrl: t.afterImageUrl,
    rating: t.rating,
  }));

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
    <>
      <AchievementsSection
        achievements={achievements}
        testimonials={testimonials}
      />
      <CoachingSection packages={packages} />
      <FeaturedSupplementsSection products={products} />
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
      <HeroSection />
      <Suspense fallback={<HomeSectionsSkeleton />}>
        <HomeDatabaseContent />
      </Suspense>
      <Footer />
    </div>
  );
}
