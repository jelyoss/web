import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

interface ChatMessage {
  role: "user" | "assistant";
  content: string;
}

interface QuickAction {
  label: string;
  href?: string;
  action?: "coaching" | "tdee" | "store";
}

interface CatalogContext {
  packagesText: string;
  productsText: string;
}

const CONTACT_INFO = {
  facebook: "https://www.facebook.com/hau.hau.56884761",
  gmail: "taoiulmht@gmail.com",
  location: "Quận 3 & Quận 10, TP. Hồ Chí Minh (và Online toàn quốc)",
};

function stripAccents(input: string): string {
  return input
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/đ/g, "d");
}

function formatVnd(amount: number): string {
  return `${amount.toLocaleString("vi-VN")}đ`;
}

async function loadCatalogContext(): Promise<CatalogContext> {
  try {
    const [packages, products] = await Promise.all([
      prisma.coachingPackage.findMany({
        orderBy: { sortOrder: "asc" },
        take: 4,
      }),
      prisma.product.findMany({
        include: {
          variants: {
            orderBy: [{ isDefault: "desc" }, { originalPrice: "asc" }],
            take: 1,
          },
        },
        orderBy: [{ isFeatured: "desc" }, { createdAt: "desc" }],
        take: 6,
      }),
    ]);

    const packagesText = packages
      .map(
        (p) =>
          `• ${p.title} (${p.durationWeeks} tuần): ${formatVnd(p.price)} — ${p.subtitle}`
      )
      .join("\n");

    const productsText = products
      .map((p) => {
        const v = p.variants[0];
        const price = v ? formatVnd(v.salePrice ?? v.originalPrice) : "Liên hệ";
        return `• ${p.name} (${p.brand}): ${price}`;
      })
      .join("\n");

    return { packagesText, productsText };
  } catch {
    return {
      packagesText:
        "• Online Coaching (12 tuần): tối ưu lịch tập, macro & check-in hàng tuần\n• 1-on-1 Coaching (TP.HCM): tập trực tiếp tại Quận 3 / Quận 10\n• Contest Prep: chuẩn bị thi đấu Natural Bodybuilding",
      productsText:
        "• Whey Protein Isolate\n• Creatine Monohydrate\n• Pre-Workout & Omega-3 chính hãng",
    };
  }
}

async function tryGeminiMiniModel(
  messages: ChatMessage[],
  catalog: CatalogContext
): Promise<string | null> {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) return null;

  const systemPrompt = [
    "Bạn là JELYOS Mini AI — trợ lý tư vấn thể hình tự nhiên (Natural Bodybuilding) của Coach Nguyễn Trung Hậu (Top 1 Men's Bodybuilding Junior & Top 2 Open Bantamweight Global Classic).",
    "Trả lời ngắn gọn, tự nhiên bằng tiếng Việt (3-5 câu), rõ ràng, không bịa thông tin.",
    `Liên hệ trực tiếp: Facebook ${CONTACT_INFO.facebook} | Gmail ${CONTACT_INFO.gmail} | Khu vực: ${CONTACT_INFO.location}.`,
    `Các gói Coaching hiện có:\n${catalog.packagesText}`,
    `Thực phẩm bổ sung nổi bật:\n${catalog.productsText}`,
  ].join("\n\n");

  const contents = messages.slice(-6).map((m) => ({
    role: m.role === "assistant" ? "model" : "user",
    parts: [{ text: m.content }],
  }));

  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 6000);
    const res = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash-lite:generateContent?key=${encodeURIComponent(
        apiKey
      )}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        signal: controller.signal,
        body: JSON.stringify({
          systemInstruction: { parts: [{ text: systemPrompt }] },
          contents,
          generationConfig: {
            temperature: 0.5,
            maxOutputTokens: 320,
          },
        }),
      }
    );
    clearTimeout(timer);
    if (!res.ok) return null;
    const data = (await res.json()) as {
      candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }>;
    };
    const text = data.candidates?.[0]?.content?.parts?.[0]?.text?.trim();
    return text || null;
  } catch {
    return null;
  }
}

function buildLocalMiniResponse(
  query: string,
  catalog: CatalogContext
): { reply: string; quickActions: QuickAction[] } {
  const q = stripAccents(query);

  if (
    /\b(facebook|fb|gmail|email|mail|lien he|contact|dia chi|quan 3|quan 10|o dau)\b/.test(
      q
    )
  ) {
    return {
      reply: `Bạn có thể liên hệ trực tiếp với Coach Nguyễn Trung Hậu qua:\n• Facebook: ${CONTACT_INFO.facebook}\n• Gmail: ${CONTACT_INFO.gmail}\n• Tập trực tiếp 1-1: ${CONTACT_INFO.location}`,
      quickActions: [
        { label: "Mở Facebook Coach", href: CONTACT_INFO.facebook },
        { label: "Gửi Gmail", href: `mailto:${CONTACT_INFO.gmail}` },
      ],
    };
  }

  if (
    /\b(coaching|goi tap|hoc phi|gia|1-1|1 on 1|online|contest|thi dau|dang ky)\b/.test(
      q
    ) &&
    !/\b(whey|creatine|pre|supplement|thuc pham|uong)\b/.test(q)
  ) {
    return {
      reply: `Hiện JELYOS COACHING có các lộ trình cá nhân hóa 100% Natural:\n${catalog.packagesText}\n\nBạn có thể bấm nút bên dưới để mở form đăng ký mục tiêu (cân nặng, chiều cao) và nhận tư vấn từ Coach.`,
      quickActions: [
        { label: "Đăng ký Coaching ngay", action: "coaching" },
        { label: "Nhắn Facebook", href: CONTACT_INFO.facebook },
      ],
    };
  }

  if (
    /\b(whey|creatine|pre|supplement|thuc pham|bo sung|shop|cua hang|mua)\b/.test(
      q
    )
  ) {
    return {
      reply: `Các sản phẩm Supplements chính hãng nổi bật tại JELYOS Store:\n${catalog.productsText}\n\nNếu bạn đang phân vân chọn Whey Isolate hay Creatine theo mục tiêu tăng cơ/siết mỡ, mình có thể gợi ý hoặc mở thẳng gian hàng cho bạn xem bảng thành phần.`,
      quickActions: [
        { label: "Mở Cửa hàng Supplements", action: "store" },
        { label: "Tính TDEE & Macro", action: "tdee" },
      ],
    };
  }

  if (/\b(tdee|macro|calo|calories|protein|giam mo|tang co|siet|bulk|cut)\b/.test(q)) {
    return {
      reply:
        "Nguyên tắc chuẩn Natural tại JELYOS:\n• Giảm mỡ (Cut): ăn thâm hụt ~350–450 kcal dưới TDEE, giữ Protein ~2.0–2.2g/kg cân nặng.\n• Tăng cơ sạch (Lean Bulk): dư nhẹ ~250–300 kcal trên TDEE để hạn chế tích mỡ.\n\nBạn dùng công cụ tính TDEE & Macro miễn phí bên dưới để ra con số chính xác theo chỉ số cơ thể của mình nhé!",
      quickActions: [
        { label: "Mở công cụ TDEE & Macro", action: "tdee" },
        { label: "Tư vấn lộ trình 1-1", action: "coaching" },
      ],
    };
  }

  if (/\b(hau|coach|thanh tich|global classic|natural|giai|huy chuong)\b/.test(q)) {
    return {
      reply:
        "Coach Nguyễn Trung Hậu theo đuổi 100% Natural Bodybuilding (không chất cấm), đạt thành tích Top 1 Men's Bodybuilding Junior & Top 2 Open Bantamweight tại Global Classic / NPC Natural, với hơn 5 năm kinh nghiệm huấn luyện thực chiến.",
      quickActions: [
        { label: "Xem gói Coaching", action: "coaching" },
        { label: "Facebook Coach Hậu", href: CONTACT_INFO.facebook },
      ],
    };
  }

  return {
    reply:
      "Xin chào! Mình là trợ lý AI mô hình nhỏ của JELYOS COACHING. Mình có thể hỗ trợ nhanh cho bạn về:\n1. Lộ trình Coaching 1-1 / Online / Contest Prep\n2. Tính chỉ số TDEE & Macro tăng cơ, giảm mỡ\n3. Tư vấn Whey Isolate, Creatine & Supplements\n4. Kết nối trực tiếp qua Facebook hoặc Gmail (taoiulmht@gmail.com)",
    quickActions: [
      { label: "Xem gói Coaching", action: "coaching" },
      { label: "Tính TDEE & Macro", action: "tdee" },
      { label: "Cửa hàng Supplements", action: "store" },
    ],
  };
}

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as { messages?: ChatMessage[] };
    const messages = Array.isArray(body.messages) ? body.messages : [];
    const lastUser = [...messages].reverse().find((m) => m.role === "user");

    if (!lastUser || !lastUser.content.trim()) {
      return NextResponse.json(
        { error: "Vui lòng nhập nội dung câu hỏi." },
        { status: 400 }
      );
    }

    const catalog = await loadCatalogContext();
    const geminiReply = await tryGeminiMiniModel(messages, catalog);

    if (geminiReply) {
      return NextResponse.json({
        reply: geminiReply,
        model: "gemini-2.0-flash-lite",
        quickActions: [
          { label: "Facebook Coach", href: CONTACT_INFO.facebook },
          { label: "Gửi Gmail", href: `mailto:${CONTACT_INFO.gmail}` },
        ] satisfies QuickAction[],
      });
    }

    const localResult = buildLocalMiniResponse(lastUser.content, catalog);
    return NextResponse.json({
      reply: localResult.reply,
      model: "jelyos-mini-v1",
      quickActions: localResult.quickActions,
    });
  } catch {
    return NextResponse.json(
      { error: "Không thể xử lý tin nhắn lúc này." },
      { status: 500 }
    );
  }
}
