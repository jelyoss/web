import React, { Suspense } from "react";
import { prisma } from "@/lib/prisma";
import { MacroCalculatorClient } from "@/components/calculator/MacroCalculatorClient";
import { Footer } from "@/components/home/Footer";
import {
  FALLBACK_PACKAGES,
  normalizeCoachingPackages,
} from "@/lib/fallback-catalog";
import type { CoachingPackageDTO } from "@/types/domain";

async function CalculatorData() {
  let packages: CoachingPackageDTO[] = FALLBACK_PACKAGES;

  try {
    const rawPackages = await prisma.coachingPackage.findMany({
      orderBy: { sortOrder: "asc" },
    });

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
  } catch {
    // Graceful fallback when DATABASE_URL is not configured locally
  }

  return <MacroCalculatorClient packages={packages} />;
}

export default function CalculatorPage() {
  return (
    <div className="min-h-screen bg-[#0D0F0E]">
      <Suspense
        fallback={
          <div className="mx-auto max-w-7xl px-4 py-16 text-sm text-[#9CA3AF]">
            Đang tải công cụ tính TDEE &amp; Macro...
          </div>
        }
      >
        <CalculatorData />
      </Suspense>
      <Footer />
    </div>
  );
}
