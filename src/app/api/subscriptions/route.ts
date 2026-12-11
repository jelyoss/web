import { NextRequest } from "next/server";
import { SubscriptionStatus } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { ok, fail } from "@/lib/api-response";
import { getSessionUser } from "@/lib/auth";
import { notifyCoachOfCoachingRegistration } from "@/lib/notify-coach";

export async function GET() {
  try {
    const sessionUser = await getSessionUser();
    if (!sessionUser) {
      return fail("Chưa đăng nhập.", 401);
    }

    const subscriptions = await prisma.coachingSubscription.findMany({
      where: sessionUser.role === "ADMIN" ? {} : { userId: sessionUser.id },
      include: {
        package: true,
        user: {
          select: {
            id: true,
            email: true,
            fullName: true,
            phone: true,
            height: true,
            weight: true,
            goal: true,
          },
        },
      },
      orderBy: { createdAt: "desc" },
    });

    return ok({ subscriptions });
  } catch (error) {
    console.error("GET /api/subscriptions error:", error);
    return fail("Không thể tải danh sách đăng ký Coaching.", 500);
  }
}

export async function POST(request: NextRequest) {
  try {
    const sessionUser = await getSessionUser();
    if (!sessionUser) {
      return fail("Vui lòng đăng nhập để đăng ký gói Coaching.", 401);
    }

    const body = await request.json();
    const packageId =
      typeof body?.packageId === "string" ? body.packageId.trim() : "";
    const startWeight =
      typeof body?.startWeight === "number" && body.startWeight > 0
        ? body.startWeight
        : sessionUser.weight ?? null;
    const targetWeight =
      typeof body?.targetWeight === "number" && body.targetWeight > 0
        ? body.targetWeight
        : null;
    const clientNotes =
      typeof body?.clientNotes === "string" ? body.clientNotes.trim() : null;

    if (!packageId) {
      return fail("Vui lòng chọn gói Coaching.", 400);
    }

    const pkg = await prisma.coachingPackage.findFirst({
      where: { OR: [{ id: packageId }, { slug: packageId }] },
    });
    if (!pkg) {
      return fail("Gói Coaching không tồn tại.", 404);
    }

    const targetUserId =
      sessionUser.role === "ADMIN" && typeof body?.userId === "string"
        ? body.userId
        : sessionUser.id;

    const subscription = await prisma.coachingSubscription.create({
      data: {
        userId: targetUserId,
        packageId: pkg.id,
        status: SubscriptionStatus.PENDING,
        startWeight,
        targetWeight,
        clientNotes,
        weeklyCheckins: [],
      },
      include: {
        package: true,
        user: {
          select: {
            id: true,
            email: true,
            fullName: true,
            phone: true,
            goal: true,
          },
        },
      },
    });

    // Send real-time email notification to Coach (non-blocking if RESEND_API_KEY is not yet configured)
    const emailSent = await notifyCoachOfCoachingRegistration({
      studentName: subscription.user.fullName,
      studentEmail: subscription.user.email,
      studentPhone: subscription.user.phone,
      packageTitle: subscription.package.title,
      packagePrice: subscription.package.price,
      durationWeeks: subscription.package.durationWeeks,
      startWeight: subscription.startWeight,
      targetWeight: subscription.targetWeight,
      clientNotes: subscription.clientNotes,
    });

    return ok({ subscription, emailSent }, 201);
  } catch (error) {
    console.error("POST /api/subscriptions error:", error);
    return fail("Không thể tạo đăng ký Coaching.", 500);
  }
}
