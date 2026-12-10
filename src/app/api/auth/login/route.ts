import { NextRequest } from "next/server";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";
import { ok, fail } from "@/lib/api-response";
import { setSessionCookie, signSessionToken } from "@/lib/auth";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const email = typeof body?.email === "string" ? body.email.trim().toLowerCase() : "";
    const password = typeof body?.password === "string" ? body.password : "";

    if (!email || !password) {
      return fail("Vui lòng nhập email và mật khẩu.", 400);
    }

    const user = await prisma.user.findUnique({
      where: { email },
    });

    if (!user) {
      return fail("Email hoặc mật khẩu không chính xác.", 401);
    }

    const isPasswordValid = await bcrypt.compare(password, user.password);
    if (!isPasswordValid) {
      return fail("Email hoặc mật khẩu không chính xác.", 401);
    }

    const token = await signSessionToken({
      userId: user.id,
      email: user.email,
      role: user.role,
    });
    await setSessionCookie(token);

    return ok({
      user: {
        id: user.id,
        email: user.email,
        fullName: user.fullName,
        phone: user.phone,
        role: user.role,
        height: user.height,
        weight: user.weight,
        goal: user.goal,
        createdAt: user.createdAt,
      },
    });
  } catch (error) {
    console.error("POST /api/auth/login error:", error);
    return fail("Đăng nhập thất bại.", 500);
  }
}
