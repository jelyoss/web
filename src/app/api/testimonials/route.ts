import { prisma } from "@/lib/prisma";
import { ok, fail } from "@/lib/api-response";

export async function GET() {
  try {
    const testimonials = await prisma.testimonial.findMany({
      orderBy: [{ isFeatured: "desc" }, { createdAt: "desc" }],
    });
    return ok({ testimonials });
  } catch (error) {
    console.error("GET /api/testimonials error:", error);
    return fail("Không thể tải đánh giá học viên.", 500);
  }
}
