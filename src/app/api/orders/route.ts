import { NextRequest } from "next/server";
import { PaymentMethod, PaymentStatus, OrderStatus } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { ok, fail } from "@/lib/api-response";
import { getSessionUser } from "@/lib/auth";

const VALID_PAYMENT_METHODS: PaymentMethod[] = ["COD", "VIETQR"];

function generateOrderCode(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, "0");
  const d = String(now.getDate()).padStart(2, "0");
  const rand = Math.floor(1000 + Math.random() * 9000);
  return `JLY-${y}${m}${d}-${rand}`;
}

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const orderCode = searchParams.get("orderCode")?.trim();
    const phone = searchParams.get("phone")?.trim();

    if (orderCode && phone) {
      const order = await prisma.order.findFirst({
        where: { orderCode, customerPhone: phone },
        include: { items: true },
      });
      if (!order) {
        return fail("Không tìm thấy đơn hàng khớp mã và số điện thoại.", 404);
      }
      return ok({ orders: [order] });
    }

    const sessionUser = await getSessionUser();
    if (!sessionUser) {
      return fail("Chưa đăng nhập.", 401);
    }

    const orders = await prisma.order.findMany({
      where: sessionUser.role === "ADMIN" ? {} : { userId: sessionUser.id },
      include: {
        items: true,
        user: {
          select: { id: true, fullName: true, email: true },
        },
      },
      orderBy: { createdAt: "desc" },
    });

    return ok({ orders });
  } catch (error) {
    console.error("GET /api/orders error:", error);
    return fail("Không thể tải danh sách đơn hàng.", 500);
  }
}

export async function POST(request: NextRequest) {
  try {
    const sessionUser = await getSessionUser();
    const body = await request.json();

    const customerName =
      typeof body?.customerName === "string"
        ? body.customerName.trim()
        : sessionUser?.fullName ?? "";
    const customerPhone =
      typeof body?.customerPhone === "string"
        ? body.customerPhone.trim()
        : sessionUser?.phone ?? "";
    const customerEmail =
      typeof body?.customerEmail === "string"
        ? body.customerEmail.trim()
        : sessionUser?.email ?? null;
    const shippingAddress =
      typeof body?.shippingAddress === "string"
        ? body.shippingAddress.trim()
        : "";
    const note = typeof body?.note === "string" ? body.note.trim() : null;
    const paymentMethod: PaymentMethod = VALID_PAYMENT_METHODS.includes(
      body?.paymentMethod
    )
      ? body.paymentMethod
      : "COD";

    const rawItems = Array.isArray(body?.items) ? body.items : [];

    if (!customerName || !customerPhone || !shippingAddress) {
      return fail(
        "Vui lòng điền đầy đủ họ tên, số điện thoại và địa chỉ giao hàng.",
        400
      );
    }
    if (rawItems.length === 0) {
      return fail("Giỏ hàng trống, không thể tạo đơn hàng.", 400);
    }

    // Aggregate duplicate variantId quantities
    const quantityByVariant = new Map<string, number>();
    for (const item of rawItems) {
      const variantId =
        typeof item?.variantId === "string" ? item.variantId.trim() : "";
      const qty = Number(item?.quantity);
      if (!variantId || !Number.isInteger(qty) || qty <= 0) {
        return fail("Dữ liệu sản phẩm trong giỏ hàng không hợp lệ.", 400);
      }
      quantityByVariant.set(
        variantId,
        (quantityByVariant.get(variantId) ?? 0) + qty
      );
    }

    const order = await prisma.$transaction(async (tx) => {
      const variantIds = Array.from(quantityByVariant.keys());
      const variants = await tx.productVariant.findMany({
        where: { id: { in: variantIds } },
        include: { product: true },
      });

      if (variants.length !== variantIds.length) {
        throw new Error("VARIANT_NOT_FOUND");
      }

      let totalAmount = 0;
      const orderItemsData: Array<{
        productId: string;
        variantId: string;
        productName: string;
        variantLabel: string;
        unitPrice: number;
        quantity: number;
      }> = [];

      for (const variant of variants) {
        const qty = quantityByVariant.get(variant.id) ?? 0;
        const updated = await tx.productVariant.updateMany({
          where: { id: variant.id, stock: { gte: qty } },
          data: { stock: { decrement: qty } },
        });
        if (updated.count === 0) {
          throw new Error(
            `INSUFFICIENT_STOCK:${variant.product.name} (${variant.flavor} - ${variant.weight})`
          );
        }

        const unitPrice = variant.salePrice ?? variant.originalPrice;
        totalAmount += unitPrice * qty;
        orderItemsData.push({
          productId: variant.productId,
          variantId: variant.id,
          productName: variant.product.name,
          variantLabel: `${variant.flavor} · ${variant.weight}`,
          unitPrice,
          quantity: qty,
        });
      }

      return tx.order.create({
        data: {
          orderCode: generateOrderCode(),
          userId: sessionUser?.id ?? null,
          customerName,
          customerPhone,
          customerEmail,
          shippingAddress,
          note,
          paymentMethod,
          paymentStatus: PaymentStatus.UNPAID,
          status: OrderStatus.PENDING,
          totalAmount,
          items: {
            create: orderItemsData,
          },
        },
        include: { items: true },
      });
    });

    const vietqrInfo =
      paymentMethod === "VIETQR"
        ? {
            bankId: "MB",
            accountNo: "0909123456",
            accountName: "NGUYEN TRUNG HAU - JELYOS",
            amount: order.totalAmount,
            transferContent: order.orderCode,
          }
        : null;

    return ok({ order, vietqrInfo }, 201);
  } catch (error) {
    if (error instanceof Error) {
      if (error.message === "VARIANT_NOT_FOUND") {
        return fail("Một hoặc nhiều phiên bản sản phẩm không tồn tại.", 404);
      }
      if (error.message.startsWith("INSUFFICIENT_STOCK:")) {
        const label = error.message.replace("INSUFFICIENT_STOCK:", "");
        return fail(`Sản phẩm "${label}" không đủ tồn kho.`, 409);
      }
    }
    console.error("POST /api/orders error:", error);
    return fail("Không thể tạo đơn hàng.", 500);
  }
}
