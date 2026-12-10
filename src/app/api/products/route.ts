import { NextRequest } from "next/server";
import { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { ok, fail } from "@/lib/api-response";
import { getSessionUser } from "@/lib/auth";

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const categorySlug = searchParams.get("category")?.trim();
    const featuredParam = searchParams.get("featured");
    const query = searchParams.get("q")?.trim().toLowerCase();
    const sort = searchParams.get("sort");

    const where: Prisma.ProductWhereInput = {};
    if (categorySlug && categorySlug !== "all") {
      where.category = { slug: categorySlug };
    }
    if (featuredParam === "true") {
      where.isFeatured = true;
    }

    const [categories, rawProducts] = await Promise.all([
      prisma.category.findMany({ orderBy: { sortOrder: "asc" } }),
      prisma.product.findMany({
        where,
        include: {
          category: true,
          variants: {
            orderBy: [{ isDefault: "desc" }, { originalPrice: "asc" }],
          },
        },
        orderBy: [{ isFeatured: "desc" }, { createdAt: "desc" }],
      }),
    ]);

    let products = rawProducts;
    if (query) {
      products = products.filter(
        (p) =>
          p.name.toLowerCase().includes(query) ||
          p.brand.toLowerCase().includes(query) ||
          (p.subtitle ?? "").toLowerCase().includes(query) ||
          p.category.name.toLowerCase().includes(query)
      );
    }

    if (sort === "price_asc" || sort === "price_desc") {
      const getEffectivePrice = (p: (typeof products)[number]) => {
        const def = p.variants.find((v) => v.isDefault) ?? p.variants[0];
        return def ? (def.salePrice ?? def.originalPrice) : 0;
      };
      products = [...products].sort((a, b) =>
        sort === "price_asc"
          ? getEffectivePrice(a) - getEffectivePrice(b)
          : getEffectivePrice(b) - getEffectivePrice(a)
      );
    }

    return ok({ products, categories });
  } catch (error) {
    console.error("GET /api/products error:", error);
    return fail("Không thể tải danh sách sản phẩm.", 500);
  }
}

export async function POST(request: NextRequest) {
  try {
    const sessionUser = await getSessionUser();
    if (!sessionUser) {
      return fail("Chưa đăng nhập.", 401);
    }
    if (sessionUser.role !== "ADMIN") {
      return fail("Bạn không có quyền thêm sản phẩm.", 403);
    }

    const body = await request.json();
    const categoryId =
      typeof body?.categoryId === "string" ? body.categoryId.trim() : "";
    const name = typeof body?.name === "string" ? body.name.trim() : "";
    const slug = typeof body?.slug === "string" ? body.slug.trim() : "";
    const brand = typeof body?.brand === "string" ? body.brand.trim() : "";
    const subtitle =
      typeof body?.subtitle === "string" ? body.subtitle.trim() : null;
    const description =
      typeof body?.description === "string" ? body.description.trim() : "";
    const imageUrl =
      typeof body?.imageUrl === "string"
        ? body.imageUrl.trim()
        : "/images/products/whey-isolate.svg";
    const isFeatured = Boolean(body?.isFeatured);
    const nutritionFacts = body?.nutritionFacts ?? null;
    const variants = Array.isArray(body?.variants) ? body.variants : [];

    if (!categoryId || !name || !slug || !brand || variants.length === 0) {
      return fail(
        "Thiếu thông tin sản phẩm bắt buộc hoặc chưa có biến thể (variants).",
        400
      );
    }

    const category = await prisma.category.findUnique({
      where: { id: categoryId },
    });
    if (!category) {
      return fail("Danh mục không tồn tại.", 404);
    }

    const existingSlug = await prisma.product.findUnique({ where: { slug } });
    if (existingSlug) {
      return fail("Slug sản phẩm đã tồn tại.", 409);
    }

    const product = await prisma.product.create({
      data: {
        categoryId,
        name,
        slug,
        brand,
        subtitle,
        description: description || subtitle || name,
        imageUrl,
        isFeatured,
        nutritionFacts,
        variants: {
          create: variants.map(
            (
              v: {
                sku: string;
                flavor: string;
                weight: string;
                originalPrice: number;
                salePrice?: number | null;
                stock?: number;
                imageUrl?: string | null;
                isDefault?: boolean;
              },
              idx: number
            ) => ({
              sku: String(v.sku).trim(),
              flavor: String(v.flavor).trim(),
              weight: String(v.weight).trim(),
              originalPrice: Math.round(Number(v.originalPrice)),
              salePrice:
                v.salePrice !== undefined && v.salePrice !== null
                  ? Math.round(Number(v.salePrice))
                  : null,
              stock: Math.max(0, Math.round(Number(v.stock ?? 0))),
              imageUrl: v.imageUrl ?? null,
              isDefault: v.isDefault ?? idx === 0,
            })
          ),
        },
      },
      include: {
        category: true,
        variants: true,
      },
    });

    return ok({ product }, 201);
  } catch (error) {
    console.error("POST /api/products error:", error);
    return fail("Không thể tạo sản phẩm mới.", 500);
  }
}
