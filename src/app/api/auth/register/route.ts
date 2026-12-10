import { NextRequest } from "next/server";
import bcrypt from "bcryptjs";
import { FitnessGoal, UserRole } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { ok, fail } from "@/lib/api-response";
import { setSessionCookie, signSessionToken } from "@/lib/auth";

const VALID_GOALS: FitnessGoal[] = ["BULK", "CUT", "CONTEST_PREP"];

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const email = typeof body?.email === "string" ? body.email.trim().toLowerCase() : "";
    const password = typeof body?.password === "string" ? body.password : "";
    const fullName = typeof body?.fullName === "string" ? body.fullName.trim() : "";
    const phone = typeof body?.phone === "string" ? body.phone.trim() : null;
    const height =
      typeof body?.height === "number" && body.height > 0 ? body.height : null;
    const weight =
      typeof body?.weight === "number" && body.weight > 0 ? body.weight : null;
    const goal: FitnessGoal = VALID_GOALS.includes(body?.goal)
      ? body.goal
      : "BULK";

    if (!email || !email.includes("@")) {
      return fail("Email không hợp lệ.", 400);
    }
    if (password.length < 6) {
      return fail("Mật khẩu phải có ít nhất 6 ký tự.", 400);
    }
    if (!fullName) {
      return fail("Vui lòng nhập họ và tên.", 400);
    }

    const existing = await prisma.user.findUnique({ where: { email } });
    if (existing) {
      return fail("Email này đã được đăng ký.", 409);
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const user = await prisma.user.create({
      data: {
        email,
        password: hashedPassword,
        fullName,
        phone,
        role: UserRole.CLIENT,
        height,
        weight,
        goal,
      },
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

    const token = await signSessionToken({
      userId: user.id,
      email: user.email,
      role: user.role,
    });
    await setSessionCookie(token);

    return ok({ user }, 201);
  } catch (error) {
    console.error("POST /api/auth/register error:", error);
    return fail("Không thể đăng ký tài khoản.", 500);
  }
}
