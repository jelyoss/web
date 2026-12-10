import { NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { ok, fail } from "@/lib/api-response";

export async function GET(
  _request: NextRequest,
  context: { params: Promise<{ slug: string }> }
) {
  try {
    const { slug } = await context.params;
    const pkg = await prisma.coachingPackage.findFirst({
      where: {
        OR: [{ slug }, { id: slug }],
      },
    });

    if (!pkg) {
      return fail("Không tìm thấy gói Coaching.", 404);
    }

    return ok({ package: pkg });
  } catch (error) {
    console.error("GET /api/packages/[slug] error:", error);
    return fail("Không thể tải chi tiết gói Coaching.", 500);
  }
}
