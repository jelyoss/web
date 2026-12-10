import { NextRequest } from "next/server";
import { Prisma, SubscriptionStatus } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { ok, fail } from "@/lib/api-response";
import { getSessionUser } from "@/lib/auth";

const VALID_STATUSES: SubscriptionStatus[] = ["PENDING", "ACTIVE", "COMPLETED"];

export async function GET(
  _request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const sessionUser = await getSessionUser();
    if (!sessionUser) return fail("Chưa đăng nhập.", 401);

    const { id } = await context.params;
    const subscription = await prisma.coachingSubscription.findUnique({
      where: { id },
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
    });

    if (!subscription) {
      return fail("Không tìm thấy hồ sơ Coaching.", 404);
    }
    if (
      sessionUser.role !== "ADMIN" &&
      subscription.userId !== sessionUser.id
    ) {
      return fail("Bạn không có quyền xem hồ sơ Coaching này.", 403);
    }

    return ok({ subscription });
  } catch (error) {
    console.error("GET /api/subscriptions/[id] error:", error);
    return fail("Không thể tải hồ sơ Coaching.", 500);
  }
}

export async function PATCH(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const sessionUser = await getSessionUser();
    if (!sessionUser) return fail("Chưa đăng nhập.", 401);

    const { id } = await context.params;
    const existing = await prisma.coachingSubscription.findUnique({
      where: { id },
    });
    if (!existing) {
      return fail("Không tìm thấy hồ sơ Coaching.", 404);
    }

    const isOwner = existing.userId === sessionUser.id;
    const isAdmin = sessionUser.role === "ADMIN";
    if (!isOwner && !isAdmin) {
      return fail("Bạn không có quyền cập nhật hồ sơ Coaching này.", 403);
    }

    const body = await request.json();
    const updateData: Prisma.CoachingSubscriptionUpdateInput = {};

    // Only Coach/Admin can change status, workout plan URL, or meal plan notes
    if (isAdmin) {
      if (VALID_STATUSES.includes(body?.status)) {
        updateData.status = body.status;
      }
      if (typeof body?.workoutPlanUrl === "string") {
        updateData.workoutPlanUrl = body.workoutPlanUrl.trim() || null;
      }
      if (typeof body?.mealPlanNotes === "string") {
        updateData.mealPlanNotes = body.mealPlanNotes.trim() || null;
      }
      if (typeof body?.targetWeight === "number" && body.targetWeight > 0) {
        updateData.targetWeight = body.targetWeight;
      }
      if (Array.isArray(body?.weeklyCheckins)) {
        updateData.weeklyCheckins = body.weeklyCheckins;
      }
    }

    // Both Admin and owning Client can append a weekly check-in entry
    if (body?.newCheckin && typeof body.newCheckin === "object") {
      const currentCheckins = Array.isArray(existing.weeklyCheckins)
        ? (existing.weeklyCheckins as Prisma.JsonArray)
        : [];
      const weightVal = Number(body.newCheckin.weight);
      if (!Number.isFinite(weightVal) || weightVal <= 0) {
        return fail("Cân nặng check-in không hợp lệ.", 400);
      }
      const nextEntry = {
        week:
          Number.isFinite(Number(body.newCheckin.week)) &&
          Number(body.newCheckin.week) > 0
            ? Number(body.newCheckin.week)
            : currentCheckins.length + 1,
        weight: weightVal,
        waistCm:
          typeof body.newCheckin.waistCm === "number"
            ? body.newCheckin.waistCm
            : null,
        date:
          typeof body.newCheckin.date === "string"
            ? body.newCheckin.date
            : new Date().toISOString().slice(0, 10),
        note:
          typeof body.newCheckin.note === "string"
            ? body.newCheckin.note.trim()
            : "",
      };
      updateData.weeklyCheckins = [...currentCheckins, nextEntry];
    }

    if (typeof body?.clientNotes === "string" && (isOwner || isAdmin)) {
      updateData.clientNotes = body.clientNotes.trim();
    }

    const updated = await prisma.coachingSubscription.update({
      where: { id },
      data: updateData,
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

    return ok({ subscription: updated });
  } catch (error) {
    console.error("PATCH /api/subscriptions/[id] error:", error);
    return fail("Không thể cập nhật hồ sơ Coaching.", 500);
  }
}
