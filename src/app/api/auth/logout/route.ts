import { ok } from "@/lib/api-response";
import { clearSessionCookie } from "@/lib/auth";

export async function POST() {
  await clearSessionCookie();
  return ok({ message: "Đã đăng xuất thành công." });
}
