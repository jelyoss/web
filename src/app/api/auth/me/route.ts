import { NextRequest } from "next/server";
import { FitnessGoal } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { ok, fail } from "@/lib/api-response";
import { getSessionUser } from "@/lib/auth";

const VALID_GOALS: FitnessGoal[] = ["BULK", "CUT", "CONTEST_PREP"];

export async function GET() {
  try {
    const user = await getSessionUser();
    if (!user) {
      return fail("Chưa đăng nhập.", 401);
    }
    return ok({ user });
  } catch (error) {
    console.error("GET /api/auth/me error:", error);
    return fail("Không thể lấy thông tin người dùng.", 500);
  }
}

export async function PATCH(request: NextRequest) {
  try {
    const sessionUser = await getSessionUser();
    if (!sessionUser) {
      return fail("Chưa đăng nhập.", 401);
    }

    const body = await request.json();
    const updateData: {
      fullName?: string;
      phone?: string | null;
      height?: number | null;
      weight?: number | null;
      goal?: FitnessGoal;
    } = {};

    if (typeof body?.fullName === "string" && body.fullName.trim()) {
      updateData.fullName = body.fullName.trim();
    }
    if (body?.phone !== undefined) {
      updateData.phone =
        typeof body.phone === "string" ? body.phone.trim() || null : null;
    }
    if (typeof body?.height === "number" && body.height > 0) {
      updateData.height = body.height;
    }
    if (typeof body?.weight === "number" && body.weight > 0) {
      updateData.weight = body.weight;
    }
    if (VALID_GOALS.includes(body?.goal)) {
      updateData.goal = body.goal;
    }

    const updated = await prisma.user.update({
      where: { id: sessionUser.id },
      data: updateData,
      select: {
        id: true,
        email: true,
        fullName: true,
        phone: true,
        role: true,
        height: true,
        weight: true,
        goal: true,
        createdAt: true,
      },
    });

    return ok({ user: updated });
  } catch (error) {
    console.error("PATCH /api/auth/me error:", error);
    return fail("Không thể cập nhật hồ sơ.", 500);
  }
}
