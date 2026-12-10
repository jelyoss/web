import { NextRequest } from "next/server";
import { OrderStatus, PaymentStatus } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { ok, fail } from "@/lib/api-response";
import { getSessionUser } from "@/lib/auth";

const VALID_ORDER_STATUSES: OrderStatus[] = [
  "PENDING",
  "CONFIRMED",
  "SHIPPING",
  "DELIVERED",
  "CANCELLED",
];
const VALID_PAYMENT_STATUSES: PaymentStatus[] = ["UNPAID", "PAID"];

export async function PATCH(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const sessionUser = await getSessionUser();
    if (!sessionUser) return fail("Chưa đăng nhập.", 401);
    if (sessionUser.role !== "ADMIN") {
      return fail("Chỉ Admin mới có quyền cập nhật trạng thái đơn hàng.", 403);
    }

    const { id } = await context.params;
    const body = await request.json();

    const nextStatus: OrderStatus | undefined = VALID_ORDER_STATUSES.includes(
      body?.status
    )
      ? body.status
      : undefined;
    const nextPaymentStatus: PaymentStatus | undefined =
      VALID_PAYMENT_STATUSES.includes(body?.paymentStatus)
        ? body.paymentStatus
        : undefined;

    if (!nextStatus && !nextPaymentStatus) {
      return fail("Không có trạng thái hợp lệ để cập nhật.", 400);
    }

    const existing = await prisma.order.findUnique({
      where: { id },
      include: { items: true },
    });
    if (!existing) {
      return fail("Không tìm thấy đơn hàng.", 404);
    }

    const updatedOrder = await prisma.$transaction(async (tx) => {
      // Restore stock if cancelling an active order
      if (
        nextStatus === "CANCELLED" &&
        existing.status !== "CANCELLED"
      ) {
        for (const item of existing.items) {
          await tx.productVariant.update({
            where: { id: item.variantId },
            data: { stock: { increment: item.quantity } },
          });
        }
      }

      return tx.order.update({
        where: { id },
        data: {
          ...(nextStatus ? { status: nextStatus } : {}),
          ...(nextPaymentStatus ? { paymentStatus: nextPaymentStatus } : {}),
        },
        include: { items: true },
      });
    });

    return ok({ order: updatedOrder });
  } catch (error) {
    console.error("PATCH /api/orders/[id] error:", error);
    return fail("Không thể cập nhật đơn hàng.", 500);
  }
}
