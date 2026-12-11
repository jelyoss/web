const DEFAULT_COACH_EMAIL = "taoiulmht@gmail.com";

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function formatVndSimple(amount: number): string {
  return `${Math.round(amount).toLocaleString("vi-VN")}₫`;
}

async function sendCoachEmail(subject: string, html: string): Promise<boolean> {
  const apiKey = process.env.RESEND_API_KEY?.trim();
  const toEmail = process.env.COACH_NOTIFY_EMAIL?.trim() || DEFAULT_COACH_EMAIL;
  const fromEmail =
    process.env.RESEND_FROM_EMAIL?.trim() ||
    "Jelyos Coaching <onboarding@resend.dev>";

  if (!apiKey) {
    console.info(
      `[CoachEmail] RESEND_API_KEY chưa cấu hình — bỏ qua gửi email tới ${toEmail}. Subject: ${subject}`
    );
    return false;
  }

  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from: fromEmail,
        to: [toEmail],
        subject,
        html,
      }),
    });

    if (!res.ok) {
      const errText = await res.text();
      console.error("[CoachEmail] Resend API error:", res.status, errText);
      return false;
    }

    return true;
  } catch (error) {
    console.error("[CoachEmail] Failed to send email:", error);
    return false;
  }
}

export async function notifyCoachOfCoachingRegistration(data: {
  studentName: string;
  studentEmail: string;
  studentPhone?: string | null;
  packageTitle: string;
  packagePrice: number;
  durationWeeks: number;
  startWeight?: number | null;
  targetWeight?: number | null;
  clientNotes?: string | null;
}): Promise<boolean> {
  const subject = `[JELYOS] Học viên mới đăng ký: ${data.packageTitle} — ${data.studentName}`;
  const html = `
    <div style="font-family:system-ui,-apple-system,sans-serif;max-width:560px;margin:0 auto;padding:24px;background:#0D0F0E;color:#FFFFFF;border-radius:16px;">
      <p style="font-size:11px;letter-spacing:2px;text-transform:uppercase;color:#9CA3AF;margin:0;">JELYOS COACHING · THÔNG BÁO ĐĂNG KÝ MỚI</p>
      <h2 style="margin:10px 0 18px;font-size:20px;color:#FFFFFF;">Có học viên vừa đăng ký gói Coaching!</h2>
      <table style="width:100%;border-collapse:collapse;font-size:14px;">
        <tr><td style="padding:8px 0;color:#9CA3AF;">Gói đăng ký</td><td style="padding:8px 0;font-weight:700;color:#FFFFFF;">${escapeHtml(data.packageTitle)}</td></tr>
        <tr><td style="padding:8px 0;color:#9CA3AF;">Học phí & Thời lượng</td><td style="padding:8px 0;font-weight:700;color:#FFFFFF;">${formatVndSimple(data.packagePrice)} · ${data.durationWeeks} tuần</td></tr>
        <tr><td style="padding:8px 0;color:#9CA3AF;">Học viên</td><td style="padding:8px 0;color:#FFFFFF;">${escapeHtml(data.studentName)}</td></tr>
        <tr><td style="padding:8px 0;color:#9CA3AF;">Email</td><td style="padding:8px 0;color:#FFFFFF;">${escapeHtml(data.studentEmail)}</td></tr>
        <tr><td style="padding:8px 0;color:#9CA3AF;">SĐT / Zalo</td><td style="padding:8px 0;font-weight:700;color:#FFFFFF;">${escapeHtml(data.studentPhone || "Chưa cung cấp")}</td></tr>
        <tr><td style="padding:8px 0;color:#9CA3AF;">Cân nặng</td><td style="padding:8px 0;color:#FFFFFF;">${data.startWeight ?? "—"} kg → Mục tiêu: ${data.targetWeight ?? "—"} kg</td></tr>
      </table>
      ${
        data.clientNotes
          ? `<div style="margin-top:16px;padding:12px 14px;background:#141615;border:1px solid rgba(255,255,255,0.12);border-radius:10px;font-size:13px;color:#D1D5DB;">
               <strong style="color:#FFFFFF;">Ghi chú & Mục tiêu:</strong><br/>${escapeHtml(data.clientNotes)}
             </div>`
          : ""
      }
      <p style="margin-top:20px;font-size:12px;color:#9CA3AF;">Đăng nhập trang quản trị <strong>/admin</strong> để duyệt và giao giáo án cho học viên.</p>
    </div>
  `;
  return sendCoachEmail(subject, html);
}

export async function notifyCoachOfConsultation(data: {
  name: string;
  phone: string;
  goals: string[];
}): Promise<boolean> {
  const goalList = data.goals.length > 0 ? data.goals.join(", ") : "Coaching 1-1";
  const subject = `[JELYOS] Yêu cầu tư vấn miễn phí — ${data.name} (${data.phone})`;
  const html = `
    <div style="font-family:system-ui,-apple-system,sans-serif;max-width:560px;margin:0 auto;padding:24px;background:#0D0F0E;color:#FFFFFF;border-radius:16px;">
      <p style="font-size:11px;letter-spacing:2px;text-transform:uppercase;color:#9CA3AF;margin:0;">JELYOS COACHING · TƯ VẤN MIỄN PHÍ 1-1</p>
      <h2 style="margin:10px 0 18px;font-size:20px;color:#FFFFFF;">Khách hàng mới để lại thông tin tư vấn</h2>
      <table style="width:100%;border-collapse:collapse;font-size:14px;">
        <tr><td style="padding:8px 0;color:#9CA3AF;">Họ và tên</td><td style="padding:8px 0;font-weight:700;color:#FFFFFF;">${escapeHtml(data.name)}</td></tr>
        <tr><td style="padding:8px 0;color:#9CA3AF;">SĐT / Zalo</td><td style="padding:8px 0;font-weight:700;color:#FFFFFF;">${escapeHtml(data.phone)}</td></tr>
        <tr><td style="padding:8px 0;color:#9CA3AF;">Mục tiêu quan tâm</td><td style="padding:8px 0;color:#FFFFFF;">${escapeHtml(goalList)}</td></tr>
      </table>
    </div>
  `;
  return sendCoachEmail(subject, html);
}
