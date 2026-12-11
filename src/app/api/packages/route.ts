import { NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { ok, fail } from "@/lib/api-response";
import { getSessionUser } from "@/lib/auth";
import { normalizeCoachingPackages } from "@/lib/fallback-catalog";

export async function GET() {
  try {
    const rawPackages = await prisma.coachingPackage.findMany({
      orderBy: { sortOrder: "asc" },
    });
    const packages = normalizeCoachingPackages(
      rawPackages.map((p) => ({
        id: p.id,
        title: p.title,
        slug: p.slug,
        subtitle: p.subtitle,
        description: p.description,
        price: p.price,
        durationWeeks: p.durationWeeks,
        badge: p.badge,
        features: Array.isArray(p.features) ? p.features.map((f) => String(f)) : [],
        isHighlighted: p.isHighlighted,
        sortOrder: p.sortOrder,
      }))
    );
    return ok({ packages });
  } catch (error) {
    console.error("GET /api/packages error:", error);
    return ok({ packages: normalizeCoachingPackages([]) });
  }
}

export async function POST(request: NextRequest) {
  try {
    const sessionUser = await getSessionUser();
    if (!sessionUser) {
      return fail("Chưa đăng nhập.", 401);
    }
    if (sessionUser.role !== "ADMIN") {
      return fail("Bạn không có quyền thực hiện thao tác này.", 403);
    }

    const body = await request.json();
    const title = typeof body?.title === "string" ? body.title.trim() : "";
    const slug = typeof body?.slug === "string" ? body.slug.trim() : "";
    const subtitle = typeof body?.subtitle === "string" ? body.subtitle.trim() : "";
    const description =
      typeof body?.description === "string" ? body.description.trim() : "";
    const price = Number(body?.price);
    const durationWeeks = Number(body?.durationWeeks);
    const badge = typeof body?.badge === "string" ? body.badge.trim() : null;
    const features = Array.isArray(body?.features) ? body.features : [];
    const isHighlighted = Boolean(body?.isHighlighted);
    const sortOrder = Number.isFinite(Number(body?.sortOrder))
      ? Number(body.sortOrder)
      : 0;

    if (!title || !slug || !subtitle || !Number.isFinite(price) || price <= 0) {
      return fail("Thiếu thông tin gói Coaching bắt buộc.", 400);
    }
    if (!Number.isFinite(durationWeeks) || durationWeeks <= 0) {
      return fail("Thời lượng tuần không hợp lệ.", 400);
    }

    const existing = await prisma.coachingPackage.findUnique({ where: { slug } });
    if (existing) {
      return fail("Slug gói Coaching đã tồn tại.", 409);
    }

    const pkg = await prisma.coachingPackage.create({
      data: {
        title,
        slug,
        subtitle,
        description: description || subtitle,
        price: Math.round(price),
        durationWeeks: Math.round(durationWeeks),
        badge,
        features,
        isHighlighted,
        sortOrder,
      },
    });

    return ok({ package: pkg }, 201);
  } catch (error) {
    console.error("POST /api/packages error:", error);
    return fail("Không thể tạo gói Coaching mới.", 500);
  }
}
