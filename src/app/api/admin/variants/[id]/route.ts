import { NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { ok, fail } from "@/lib/api-response";
import { getSessionUser } from "@/lib/auth";

export async function PATCH(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const sessionUser = await getSessionUser();
    if (!sessionUser) return fail("Chưa đăng nhập.", 401);
    if (sessionUser.role !== "ADMIN") {
      return fail("Chỉ Admin mới có quyền cập nhật biến thể sản phẩm.", 403);
    }

    const { id } = await context.params;
    const body = await request.json();

    const data: {
      stock?: number;
      originalPrice?: number;
      salePrice?: number | null;
    } = {};

    if (body?.stock !== undefined) {
      const s = Number(body.stock);
      if (!Number.isFinite(s) || s < 0) {
        return fail("Số lượng tồn kho không hợp lệ.", 400);
      }
      data.stock = Math.round(s);
    }
    if (body?.originalPrice !== undefined) {
      const p = Number(body.originalPrice);
      if (!Number.isFinite(p) || p <= 0) {
        return fail("Giá gốc không hợp lệ.", 400);
      }
      data.originalPrice = Math.round(p);
    }
    if (body?.salePrice !== undefined) {
      if (body.salePrice === null || body.salePrice === "") {
        data.salePrice = null;
      } else {
        const sp = Number(body.salePrice);
        if (!Number.isFinite(sp) || sp <= 0) {
          return fail("Giá khuyến mãi không hợp lệ.", 400);
        }
        data.salePrice = Math.round(sp);
      }
    }

    const variant = await prisma.productVariant.update({
      where: { id },
      data,
    });

    return ok({ variant });
  } catch (error) {
    console.error("PATCH /api/admin/variants/[id] error:", error);
    return fail("Không thể cập nhật tồn kho biến thể.", 500);
  }
}
