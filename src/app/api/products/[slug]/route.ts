import { NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { ok, fail } from "@/lib/api-response";
import { getSessionUser } from "@/lib/auth";

export async function GET(
  _request: NextRequest,
  context: { params: Promise<{ slug: string }> }
) {
  try {
    const { slug } = await context.params;
    const product = await prisma.product.findFirst({
      where: {
        OR: [{ slug }, { id: slug }],
      },
      include: {
        category: true,
        variants: {
          orderBy: [{ isDefault: "desc" }, { originalPrice: "asc" }],
        },
      },
    });

    if (!product) {
      return fail("Không tìm thấy sản phẩm.", 404);
    }

    return ok({ product });
  } catch (error) {
    console.error("GET /api/products/[slug] error:", error);
    return fail("Không thể tải chi tiết sản phẩm.", 500);
  }
}

export async function PATCH(
  request: NextRequest,
  context: { params: Promise<{ slug: string }> }
) {
  try {
    const sessionUser = await getSessionUser();
    if (!sessionUser) return fail("Chưa đăng nhập.", 401);
    if (sessionUser.role !== "ADMIN") {
      return fail("Bạn không có quyền chỉnh sửa sản phẩm.", 403);
    }

    const { slug } = await context.params;
    const existing = await prisma.product.findFirst({
      where: { OR: [{ slug }, { id: slug }] },
    });
    if (!existing) return fail("Không tìm thấy sản phẩm.", 404);

    const body = await request.json();
    const updated = await prisma.product.update({
      where: { id: existing.id },
      data: {
        ...(typeof body?.name === "string" ? { name: body.name.trim() } : {}),
        ...(typeof body?.subtitle === "string"
          ? { subtitle: body.subtitle.trim() }
          : {}),
        ...(typeof body?.description === "string"
          ? { description: body.description.trim() }
          : {}),
        ...(typeof body?.isFeatured === "boolean"
          ? { isFeatured: body.isFeatured }
          : {}),
        ...(body?.nutritionFacts !== undefined
          ? { nutritionFacts: body.nutritionFacts }
          : {}),
      },
      include: { category: true, variants: true },
    });

    return ok({ product: updated });
  } catch (error) {
    console.error("PATCH /api/products/[slug] error:", error);
    return fail("Không thể cập nhật sản phẩm.", 500);
  }
}

export async function DELETE(
  _request: NextRequest,
  context: { params: Promise<{ slug: string }> }
) {
  try {
    const sessionUser = await getSessionUser();
    if (!sessionUser) return fail("Chưa đăng nhập.", 401);
    if (sessionUser.role !== "ADMIN") {
      return fail("Bạn không có quyền xóa sản phẩm.", 403);
    }

    const { slug } = await context.params;
    const existing = await prisma.product.findFirst({
      where: { OR: [{ slug }, { id: slug }] },
    });
    if (!existing) return fail("Không tìm thấy sản phẩm.", 404);

    await prisma.product.delete({ where: { id: existing.id } });
    return ok({ message: "Đã xóa sản phẩm." });
  } catch (error) {
    console.error("DELETE /api/products/[slug] error:", error);
    return fail("Không thể xóa sản phẩm (có thể đã phát sinh đơn hàng).", 409);
  }
}
