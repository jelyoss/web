import { NextRequest } from "next/server";
import { ok, fail } from "@/lib/api-response";
import { notifyCoachOfConsultation } from "@/lib/notify-coach";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const name = typeof body?.name === "string" ? body.name.trim() : "";
    const phone = typeof body?.phone === "string" ? body.phone.trim() : "";
    const goals = Array.isArray(body?.goals)
      ? body.goals.map((g: unknown) => String(g).trim()).filter(Boolean)
      : [];

    if (!name || !phone) {
      return fail("Vui lòng nhập đầy đủ họ tên và số điện thoại / Zalo.", 400);
    }

    const emailSent = await notifyCoachOfConsultation({ name, phone, goals });
    return ok({ received: true, emailSent }, 201);
  } catch (error) {
    console.error("POST /api/consultations error:", error);
    return fail("Không thể gửi yêu cầu tư vấn lúc này.", 500);
  }
}
