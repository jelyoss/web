import { prisma } from "@/lib/prisma";
import { ok, fail } from "@/lib/api-response";
import { getSessionUser } from "@/lib/auth";

export async function GET() {
  try {
    const sessionUser = await getSessionUser();
    if (!sessionUser) return fail("Chưa đăng nhập.", 401);
    if (sessionUser.role !== "ADMIN") {
      return fail("Chỉ Admin mới có quyền xem thống kê tổng quan.", 403);
    }

    const [orders, subscriptions, products, categories, packages] =
      await Promise.all([
        prisma.order.findMany({
          include: {
            items: true,
            user: { select: { id: true, fullName: true, email: true } },
          },
          orderBy: { createdAt: "desc" },
        }),
        prisma.coachingSubscription.findMany({
          include: {
            package: true,
            user: {
              select: {
                id: true,
                fullName: true,
                email: true,
                phone: true,
                height: true,
                weight: true,
                goal: true,
              },
            },
          },
          orderBy: { createdAt: "desc" },
        }),
        prisma.product.findMany({
          include: {
            category: true,
            variants: {
              orderBy: [{ isDefault: "desc" }, { originalPrice: "asc" }],
            },
          },
          orderBy: { createdAt: "desc" },
        }),
        prisma.category.findMany({ orderBy: { sortOrder: "asc" } }),
        prisma.coachingPackage.findMany({ orderBy: { sortOrder: "asc" } }),
      ]);

    const storeRevenue = orders
      .filter((o) => o.status !== "CANCELLED")
      .reduce((sum, o) => sum + o.totalAmount, 0);

    const coachingRevenue = subscriptions
      .filter((s) => s.status === "ACTIVE" || s.status === "COMPLETED")
      .reduce((sum, s) => sum + s.package.price, 0);

    const pendingSubscriptions = subscriptions.filter(
      (s) => s.status === "PENDING"
    ).length;
    const pendingOrders = orders.filter((o) => o.status === "PENDING").length;

    return ok({
      stats: {
        totalRevenue: storeRevenue + coachingRevenue,
        storeRevenue,
        coachingRevenue,
        totalOrders: orders.length,
        pendingOrders,
        totalSubscriptions: subscriptions.length,
        pendingSubscriptions,
        totalProducts: products.length,
      },
      orders,
      subscriptions,
      products,
      categories,
      packages,
    });
  } catch (error) {
    console.error("GET /api/admin/overview error:", error);
    return fail("Không thể tải dữ liệu quản trị.", 500);
  }
}
