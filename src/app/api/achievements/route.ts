import { prisma } from "@/lib/prisma";
import { ok, fail } from "@/lib/api-response";

export async function GET() {
  try {
    const achievements = await prisma.achievement.findMany({
      orderBy: [{ sortOrder: "asc" }, { year: "desc" }],
    });
    return ok({ achievements });
  } catch (error) {
    console.error("GET /api/achievements error:", error);
    return fail("Không thể tải thành tích thi đấu.", 500);
  }
}
