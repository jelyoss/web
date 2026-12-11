import { NextRequest } from "next/server";
import {
  GoogleGenAI,
  Type,
  type Content,
  type FunctionCall,
  type FunctionDeclaration,
  type Part,
} from "@google/genai";
import { prisma } from "@/lib/prisma";
import { getSessionUser } from "@/lib/auth";

interface IncomingMessage {
  role: "user" | "assistant";
  content: string;
}

interface AssistantRequestBody {
  messages?: IncomingMessage[];
  pathname?: string;
}

const MODEL_CANDIDATES = Array.from(
  new Set([
    ...(process.env.GEMINI_MODEL?.trim() ? [process.env.GEMINI_MODEL.trim()] : []),
    "gemini-3.5-flash-lite",
    "gemini-flash-lite-latest",
    "gemini-3-flash-preview",
    "gemini-3.5-flash",
    "gemini-flash-latest",
  ])
);

let cachedWorkingModel: string | null = null;

const TOOL_LABELS: Record<string, string> = {
  getProductsAndStock: "Đang tra cứu sản phẩm & tồn kho...",
  getOrdersSummary: "Đang tổng hợp đơn hàng & doanh thu...",
  getCoachingPackages: "Đang lấy thông tin gói Coaching 1-1...",
};

const FUNCTION_DECLARATIONS: FunctionDeclaration[] = [
  {
    name: "getProductsAndStock",
    description:
      "Lấy danh sách sản phẩm thực phẩm bổ sung trong /store, giá gốc, giá khuyến mãi (VND), số lượng tồn kho từng biến thể và cảnh báo các mặt hàng sắp hết hàng hoặc hết hàng.",
    parameters: {
      type: Type.OBJECT,
      properties: {
        query: {
          type: Type.STRING,
          description:
            "Từ khóa lọc theo tên sản phẩm, thương hiệu hoặc danh mục (ví dụ: whey, creatine, pre-workout, iso100). Bỏ trống để lấy toàn bộ.",
        },
        lowStockOnly: {
          type: Type.BOOLEAN,
          description:
            "Đặt true nếu chỉ muốn xem các mặt hàng sắp hết hoặc hết tồn kho.",
        },
        lowStockThreshold: {
          type: Type.INTEGER,
          description:
            "Ngưỡng cảnh báo sắp hết hàng (mặc định là 5 đơn vị).",
        },
      },
    },
  },
  {
    name: "getOrdersSummary",
    description:
      "Tra cứu danh sách đơn hàng gần đây, trạng thái thanh toán (PAID/UNPAID), trạng thái xử lý đơn (PENDING/CONFIRMED/SHIPPING/DELIVERED/CANCELLED) và thống kê doanh thu cơ bản cho khu vực /admin hoặc /dashboard.",
    parameters: {
      type: Type.OBJECT,
      properties: {
        limit: {
          type: Type.INTEGER,
          description: "Số lượng đơn hàng gần nhất cần lấy (mặc định 10, tối đa 25).",
        },
        status: {
          type: Type.STRING,
          description:
            "Lọc theo trạng thái đơn hàng: ALL, PENDING, CONFIRMED, SHIPPING, DELIVERED, CANCELLED.",
        },
      },
    },
  },
  {
    name: "getCoachingPackages",
    description:
      "Lấy chi tiết toàn bộ các gói Coaching của Coach Nguyễn Trung Hậu chia 2 loại: Coaching Online (Plan tập luyện 990.000₫ / 12 tuần) và Coaching 1-1 (Lean Bulk 1.990.000₫ / 12 tuần, Cutting 2.290.000₫ / 12 tuần, Thi đấu chuyên nghiệp 3.990.000₫ / 16 tuần).",
    parameters: {
      type: Type.OBJECT,
      properties: {
        goal: {
          type: Type.STRING,
          description:
            "Mục tiêu người hỏi: bulk (tăng cân tăng cơ), cut (giảm cân giảm mỡ), contest_prep (thi đấu), hoặc all (tất cả).",
        },
      },
    },
  },
];

/* ============================================================================
 * LOCAL FALLBACK SNAPSHOTS (only used if DATABASE_URL is unavailable locally)
 * ============================================================================ */
const FALLBACK_PRODUCTS = [
  {
    name: "Dymatize ISO100 Hydrolyzed Whey Isolate",
    brand: "Dymatize",
    category: "Whey Isolate",
    subtitle: "25g Protein tinh khiết · 5.5g BCAA · Hấp thu siêu nhanh",
    variants: [
      { sku: "ISO100-CHOC-5LB", flavor: "Gourmet Chocolate", weight: "5 lbs (2.3kg)", originalPrice: 2350000, salePrice: 2150000, stock: 14 },
      { sku: "ISO100-VAN-5LB", flavor: "Gourmet Vanilla", weight: "5 lbs (2.3kg)", originalPrice: 2350000, salePrice: 2150000, stock: 3 },
    ],
  },
  {
    name: "OstroVit Creatine Monohydrate Micronized",
    brand: "OstroVit",
    category: "Creatine Monohydrate",
    subtitle: "5g Creatine tinh khiết/serving · Bùng nổ sức mạnh ATP",
    variants: [
      { sku: "OSTRO-CREA-500", flavor: "Unflavored", weight: "500g (100 servings)", originalPrice: 520000, salePrice: 450000, stock: 28 },
    ],
  },
  {
    name: "Applied Nutrition Critical Whey Blend",
    brand: "Applied Nutrition",
    category: "Whey Blend",
    subtitle: "21g Protein · 4.8g BCAA · Tối ưu chi phí hằng ngày",
    variants: [
      { sku: "CW-CHOC-2KG", flavor: "Chocolate Milkshake", weight: "2kg (67 servings)", originalPrice: 1650000, salePrice: 1490000, stock: 19 },
      { sku: "CW-STR-2KG", flavor: "Strawberry", weight: "2kg (67 servings)", originalPrice: 1650000, salePrice: 1490000, stock: 2 },
    ],
  },
  {
    name: "Cellucor C4 Original Pre-Workout",
    brand: "Cellucor",
    category: "Pre-Workout",
    subtitle: "150mg Caffeine · 1.6g Beta-Alanine · Tỉnh táo & Pump cơ",
    variants: [
      { sku: "C4-FP-60", flavor: "Fruit Punch", weight: "60 servings", originalPrice: 980000, salePrice: 890000, stock: 4 },
    ],
  },
];

const FALLBACK_PACKAGES = [
  {
    title: "Coaching Online — Plan Tập Luyện & Dinh Dưỡng",
    slug: "coaching-online-plan",
    durationWeeks: 12,
    price: 990000,
    badge: "Coaching Online",
    subtitle: "Lịch tập Hypertrophy & khung Macro cá nhân hóa cho người chủ động tự tập",
    features: [
      "Thiết kế Plan tập luyện Hypertrophy cá nhân hóa trọn lộ trình 12 tuần",
      "Tính chuẩn TDEE, Macro & khung thực đơn món Việt linh hoạt theo mục tiêu",
      "Hướng dẫn kỹ thuật bài tập & bảng theo dõi tăng tải Progressive Overload",
      "Giải đáp thắc mắc cơ bản qua tin nhắn trong suốt quá trình tự tập",
    ],
  },
  {
    title: "Coaching 1-1 Tăng Cơ Sạch (Lean Bulk)",
    slug: "lean-bulk",
    durationWeeks: 12,
    price: 1990000,
    badge: "Coaching 1-1 · Tăng cơ sạch",
    subtitle: "Xây dựng khối cơ nạc bền vững, hạn chế tích mỡ thừa",
    features: [
      "Thiết kế lịch tập Hypertrophy cá nhân hóa theo số buổi/tuần",
      "Tính toán TDEE, Macro & thực đơn tăng cơ sạch linh hoạt theo món Việt",
      "Chấm form kỹ thuật từng bài tập qua video hàng tuần",
      "Check-in cân nặng, số đo & điều chỉnh Macro mỗi Chủ Nhật",
    ],
  },
  {
    title: "Coaching 1-1 Giảm Mỡ Giữ Cơ (Cutting / Fat Loss)",
    slug: "cutting-fat-loss",
    durationWeeks: 12,
    price: 2290000,
    badge: "Coaching 1-1 · Phổ biến nhất",
    subtitle: "Siết mỡ sắc nét, bảo toàn tối đa khối lượng cơ bắp tự nhiên",
    features: [
      "Chiến lược thâm hụt Calo theo từng giai đoạn (Diet Breaks & Refeed)",
      "Lịch tập tạ giữ cơ + lộ trình Cardio đốt mỡ tối ưu",
      "Thực đơn giàu Protein, dễ nấu, phù hợp dân văn phòng & sinh viên",
      "Check-in 1-1 mỗi tuần qua ảnh thể hình & chỉ số vòng eo",
    ],
  },
  {
    title: "Coaching 1-1 Chuyên Nghiệp (Contest Prep & Posing)",
    slug: "contest-prep-posing",
    durationWeeks: 16,
    price: 3990000,
    badge: "Coaching 1-1 · Chuyên nghiệp",
    subtitle: "Lộ trình Peak Week, cắt nước và Posing sân khấu chuẩn NPC/Global Classic",
    features: [
      "Lộ trình 16 tuần Contest Prep cá nhân hóa cho hạng cân Natural Bodybuilding / Physique",
      "Chiến lược Peak Week chi tiết từng giờ (Carb Load, Sodium, Water Manipulation)",
      "Hướng dẫn Posing 1-1 (Mandatory Poses & Routine) trực tiếp hoặc Video Call",
      "Kiểm tra tình trạng cơ thể 2-3 lần/tuần trong 4 tuần cuối trước giải",
    ],
  },
];

/* ============================================================================
 * PRISMA TOOL IMPLEMENTATIONS
 * ============================================================================ */
async function execGetProductsAndStock(args: Record<string, unknown>) {
  const query = typeof args.query === "string" ? args.query.trim().toLowerCase() : "";
  const lowStockOnly = Boolean(args.lowStockOnly);
  const threshold =
    typeof args.lowStockThreshold === "number" && args.lowStockThreshold >= 0
      ? Math.min(50, Math.floor(args.lowStockThreshold))
      : 5;

  try {
    const rawProducts = await prisma.product.findMany({
      include: {
        category: true,
        variants: {
          orderBy: [{ stock: "asc" }, { originalPrice: "asc" }],
        },
      },
      orderBy: [{ isFeatured: "desc" }, { createdAt: "desc" }],
    });

    const formatted = rawProducts
      .filter((p) => {
        if (!query) return true;
        const haystack = `${p.name} ${p.brand} ${p.category.name} ${p.subtitle ?? ""}`.toLowerCase();
        return haystack.includes(query);
      })
      .map((p) => {
        const variants = p.variants
          .filter((v) => (!lowStockOnly ? true : v.stock <= threshold))
          .map((v) => ({
            sku: v.sku,
            flavor: v.flavor,
            weight: v.weight,
            originalPrice: v.originalPrice,
            salePrice: v.salePrice,
            effectivePrice: v.salePrice ?? v.originalPrice,
            stock: v.stock,
            stockStatus:
              v.stock === 0
                ? "OUT_OF_STOCK"
                : v.stock <= threshold
                ? "LOW_STOCK"
                : "IN_STOCK",
          }));

        return {
          name: p.name,
          brand: p.brand,
          category: p.category.name,
          subtitle: p.subtitle,
          totalStock: variants.reduce((s, v) => s + v.stock, 0),
          variants,
        };
      })
      .filter((p) => !lowStockOnly || p.variants.length > 0);

    const lowStockAlerts = formatted.flatMap((p) =>
      p.variants
        .filter((v) => v.stock <= threshold)
        .map((v) => ({
          productName: p.name,
          sku: v.sku,
          variant: `${v.flavor} · ${v.weight}`,
          stock: v.stock,
          status: v.stockStatus,
        }))
    );

    return {
      source: "database",
      lowStockThreshold: threshold,
      totalProductsMatched: formatted.length,
      lowStockAlertsCount: lowStockAlerts.length,
      lowStockAlerts,
      products: formatted.slice(0, 20),
    };
  } catch {
    const filtered = FALLBACK_PRODUCTS.filter((p) => {
      if (!query) return true;
      return `${p.name} ${p.brand} ${p.category} ${p.subtitle}`.toLowerCase().includes(query);
    }).map((p) => ({
      ...p,
      variants: p.variants
        .filter((v) => (!lowStockOnly ? true : v.stock <= threshold))
        .map((v) => ({
          ...v,
          effectivePrice: v.salePrice ?? v.originalPrice,
          stockStatus:
            v.stock === 0 ? "OUT_OF_STOCK" : v.stock <= threshold ? "LOW_STOCK" : "IN_STOCK",
        })),
    })).filter((p) => !lowStockOnly || p.variants.length > 0);

    const lowStockAlerts = filtered.flatMap((p) =>
      p.variants
        .filter((v) => v.stock <= threshold)
        .map((v) => ({
          productName: p.name,
          sku: v.sku,
          variant: `${v.flavor} · ${v.weight}`,
          stock: v.stock,
          status: v.stockStatus,
        }))
    );

    return {
      source: "local-fallback",
      note: "Chưa kết nối DATABASE_URL cục bộ — đang hiển thị dữ liệu danh mục chuẩn của cửa hàng.",
      lowStockThreshold: threshold,
      totalProductsMatched: filtered.length,
      lowStockAlertsCount: lowStockAlerts.length,
      lowStockAlerts,
      products: filtered,
    };
  }
}

async function execGetOrdersSummary(
  args: Record<string, unknown>,
  pathname: string
) {
  const limit =
    typeof args.limit === "number" && args.limit > 0
      ? Math.min(25, Math.floor(args.limit))
      : 10;
  const statusFilter =
    typeof args.status === "string" && args.status.trim()
      ? args.status.trim().toUpperCase()
      : "ALL";

  let sessionUser: Awaited<ReturnType<typeof getSessionUser>> = null;
  try {
    sessionUser = await getSessionUser();
  } catch {
    sessionUser = null;
  }

  const isAdminArea = pathname.startsWith("/admin");
  const isDashboardArea = pathname.startsWith("/dashboard");
  const isAdmin = sessionUser?.role === "ADMIN";

  // Protect customer order records outside /admin when user is not logged in
  if (!sessionUser && !isAdminArea) {
    return {
      authorized: false,
      message:
        "Để xem đơn hàng của bạn, vui lòng đăng nhập và truy cập /dashboard. Để xem thống kê toàn cửa hàng, vui lòng truy cập /admin với tài khoản quản trị.",
    };
  }

  const validStatuses = ["PENDING", "CONFIRMED", "SHIPPING", "DELIVERED", "CANCELLED"] as const;
  const matchedStatus = validStatuses.find((s) => s === statusFilter);

  try {
    const whereClause: Record<string, unknown> = {};
    if (!isAdmin && sessionUser && isDashboardArea) {
      whereClause.userId = sessionUser.id;
    } else if (!isAdmin && sessionUser && !isAdminArea) {
      whereClause.userId = sessionUser.id;
    }
    if (matchedStatus) {
      whereClause.status = matchedStatus;
    }

    const [orders, allScopedOrders] = await Promise.all([
      prisma.order.findMany({
        where: whereClause,
        include: {
          items: {
            select: {
              productName: true,
              variantLabel: true,
              quantity: true,
              unitPrice: true,
            },
          },
        },
        orderBy: { createdAt: "desc" },
        take: limit,
      }),
      prisma.order.findMany({
        where: !isAdmin && sessionUser ? { userId: sessionUser.id } : undefined,
        select: {
          status: true,
          paymentStatus: true,
          totalAmount: true,
        },
      }),
    ]);

    const statusCounts: Record<string, number> = {
      PENDING: 0,
      CONFIRMED: 0,
      SHIPPING: 0,
      DELIVERED: 0,
      CANCELLED: 0,
    };
    let totalGrossRevenue = 0;
    let paidRevenue = 0;
    let unpaidRevenue = 0;

    for (const o of allScopedOrders) {
      statusCounts[o.status] = (statusCounts[o.status] ?? 0) + 1;
      if (o.status !== "CANCELLED") {
        totalGrossRevenue += o.totalAmount;
        if (o.paymentStatus === "PAID") {
          paidRevenue += o.totalAmount;
        } else {
          unpaidRevenue += o.totalAmount;
        }
      }
    }

    return {
      source: "database",
      scope: isAdmin || isAdminArea ? "store-admin" : "client-personal",
      totalOrders: allScopedOrders.length,
      statusCounts,
      revenue: {
        totalGrossVND: totalGrossRevenue,
        paidVND: paidRevenue,
        unpaidVND: unpaidRevenue,
      },
      recentOrders: orders.map((o) => ({
        orderCode: o.orderCode,
        customerName: o.customerName,
        status: o.status,
        paymentMethod: o.paymentMethod,
        paymentStatus: o.paymentStatus,
        totalAmount: o.totalAmount,
        createdAt: o.createdAt.toISOString(),
        itemsCount: o.items.reduce((s, it) => s + it.quantity, 0),
        itemsSummary: o.items
          .map((it) => `${it.productName} (${it.variantLabel}) x${it.quantity}`)
          .join(", "),
      })),
    };
  } catch {
    return {
      source: "local-fallback",
      scope: isAdminArea ? "store-admin" : "client-personal",
      note: "Chưa kết nối được PostgreSQL (DATABASE_URL chưa cấu hình trên môi trường local). Khi kết nối Neon/PostgreSQL, số liệu đơn hàng thật sẽ tự động hiển thị tại đây.",
      totalOrders: 0,
      statusCounts: { PENDING: 0, CONFIRMED: 0, SHIPPING: 0, DELIVERED: 0, CANCELLED: 0 },
      revenue: { totalGrossVND: 0, paidVND: 0, unpaidVND: 0 },
      recentOrders: [],
    };
  }
}

async function execGetCoachingPackages(args: Record<string, unknown>) {
  const goal = typeof args.goal === "string" ? args.goal.trim().toLowerCase() : "all";

  const pickRecommendedSlug = (g: string) => {
    if (g.includes("bulk") || g.includes("tang")) return "lean-bulk";
    if (g.includes("contest") || g.includes("thi")) return "contest-prep-posing";
    if (g.includes("cut") || g.includes("giam") || g.includes("siet")) return "cutting-fat-loss";
    return null;
  };

  const recommendedSlug = pickRecommendedSlug(goal);

  try {
    const rawPackages = await prisma.coachingPackage.findMany({
      orderBy: { sortOrder: "asc" },
    });

    const packages = rawPackages.map((p) => ({
      title: p.title,
      slug: p.slug,
      durationWeeks: p.durationWeeks,
      priceVND: p.price,
      weeklyCostVND: Math.round(p.price / Math.max(p.durationWeeks, 1)),
      badge: p.badge,
      subtitle: p.subtitle,
      description: p.description,
      features: Array.isArray(p.features) ? p.features.map(String) : [],
      recommendedForGoal: recommendedSlug ? p.slug === recommendedSlug : p.isHighlighted,
    }));

    return {
      source: "database",
      requestedGoal: goal,
      totalPackages: packages.length,
      packages,
    };
  } catch {
    const packages = FALLBACK_PACKAGES.map((p) => ({
      ...p,
      priceVND: p.price,
      weeklyCostVND: Math.round(p.price / p.durationWeeks),
      recommendedForGoal: recommendedSlug
        ? p.slug === recommendedSlug
        : p.slug === "cutting-fat-loss",
    }));

    return {
      source: "local-fallback",
      requestedGoal: goal,
      totalPackages: packages.length,
      packages,
    };
  }
}

async function executeToolCall(
  call: FunctionCall,
  pathname: string
): Promise<Record<string, unknown>> {
  const args = (call.args ?? {}) as Record<string, unknown>;
  switch (call.name) {
    case "getProductsAndStock":
      return execGetProductsAndStock(args);
    case "getOrdersSummary":
      return execGetOrdersSummary(args, pathname);
    case "getCoachingPackages":
      return execGetCoachingPackages(args);
    default:
      return { error: `Unknown tool: ${call.name}` };
  }
}

function buildSystemInstruction(pathname: string): string {
  return [
    "Bạn là Jelyos Store & Coaching Assistant — trợ lý AI quản lý cửa hàng thực phẩm bổ sung và tư vấn huấn luyện thể hình tự nhiên (Natural Bodybuilding) của Coach Nguyễn Trung Hậu (Top 1 Men's Bodybuilding Junior & Top 2 Open Bantamweight NPC Natural / Global Classic).",
    `Ngữ cảnh trang người dùng đang mở: "${pathname || "/"}".`,
    "Nguyên tắc bắt buộc:",
    "1. Trả lời bằng tiếng Việt ngắn gọn, rõ ràng, thực tế, chuyên nghiệp, dùng gạch đầu dòng khi liệt kê số liệu.",
    "2. LUÔN gọi các công cụ Function Calling (getProductsAndStock, getOrdersSummary, getCoachingPackages) để lấy số liệu THẬT từ hệ thống trước khi trả lời về sản phẩm, giá bán, tồn kho, đơn hàng, doanh thu hoặc gói Coaching. Tuyệt đối không tự bịa giá hoặc số lượng tồn kho.",
    "3. Khi liệt kê giá tiền, định dạng chuẩn VND (ví dụ: 2.150.000₫). Khi thấy mặt hàng tồn kho <= 5 hoặc = 0, chủ động đánh dấu cảnh báo sắp hết/hết hàng.",
    "4. Nếu người dùng muốn đăng ký hoặc cần tư vấn chuyên sâu hơn, gợi ý liên hệ Coach Nguyễn Trung Hậu qua Facebook (https://www.facebook.com/hau.hau.56884761), Gmail (taoiulmht@gmail.com) hoặc mở biểu mẫu đăng ký Coaching 1-1 trên web.",
    "5. Nếu công cụ trả về source='local-fallback', hãy trả lời bình thường bằng dữ liệu hiện có và ghi chú ngắn 1 dòng rằng đang hiển thị dữ liệu cục bộ do chưa kết nối DATABASE_URL.",
  ].join("\n");
}

function isModelNotFoundError(err: unknown): boolean {
  const msg = String(err instanceof Error ? err.message : err);
  return /404|NOT_FOUND|no longer available|503|UNAVAILABLE|high demand|overloaded|429|RESOURCE_EXHAUSTED/i.test(
    msg
  );
}

export async function POST(req: NextRequest) {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey) {
    return new Response(
      JSON.stringify({
        error: "Thiếu cấu hình GEMINI_API_KEY ở phía máy chủ (.env.local).",
      }),
      { status: 500, headers: { "Content-Type": "application/json" } }
    );
  }

  let body: AssistantRequestBody;
  try {
    body = (await req.json()) as AssistantRequestBody;
  } catch {
    return new Response(
      JSON.stringify({ error: "Dữ liệu yêu cầu không hợp lệ." }),
      { status: 400, headers: { "Content-Type": "application/json" } }
    );
  }

  const incomingMessages = Array.isArray(body.messages) ? body.messages : [];
  const pathname = typeof body.pathname === "string" ? body.pathname : "/";

  if (incomingMessages.length === 0) {
    return new Response(
      JSON.stringify({ error: "Vui lòng nhập nội dung câu hỏi." }),
      { status: 400, headers: { "Content-Type": "application/json" } }
    );
  }

  const ai = new GoogleGenAI({
    apiKey,
    httpOptions: { apiVersion: "v1beta" },
  });
  const systemInstruction = buildSystemInstruction(pathname);

  const initialContents: Content[] = incomingMessages.slice(-10).map((m) => ({
    role: m.role === "assistant" ? "model" : "user",
    parts: [{ text: String(m.content || "").slice(0, 2000) }],
  }));

  const encoder = new TextEncoder();

  const stream = new ReadableStream<Uint8Array>({
    async start(controller) {
      const sendEvent = (payload: Record<string, unknown>) => {
        controller.enqueue(encoder.encode(`${JSON.stringify(payload)}\n`));
      };

      const candidateOrder = cachedWorkingModel
        ? [
            cachedWorkingModel,
            ...MODEL_CANDIDATES.filter((m) => m !== cachedWorkingModel),
          ]
        : MODEL_CANDIDATES;

      const toolsUsed = new Set<string>();
      const contents: Content[] = [...initialContents];

      try {
        let activeModel = candidateOrder[0];

        // Allow up to 3 tool-calling rounds before final streamed answer
        for (let round = 0; round < 4; round++) {
          let collectedCalls: FunctionCall[] = [];
          let modelParts: Part[] = [];
          let roundSuccess = false;
          let lastRoundErr: unknown;

          const toTry = cachedWorkingModel
            ? [
                cachedWorkingModel,
                ...candidateOrder.filter((m) => m !== cachedWorkingModel),
              ]
            : candidateOrder;

          for (const candidate of toTry) {
            collectedCalls = [];
            modelParts = [];
            let streamedAnyDelta = false;
            try {
              const responseStream = await ai.models.generateContentStream({
                model: candidate,
                contents,
                config: {
                  systemInstruction,
                  temperature: 0.4,
                  tools: [{ functionDeclarations: FUNCTION_DECLARATIONS }],
                },
              });

              for await (const chunk of responseStream) {
                const rawParts = chunk.candidates?.[0]?.content?.parts ?? [];
                for (const part of rawParts) {
                  // Preserve verbatim parts (including Gemini 3.x thoughtSignature!)
                  modelParts.push(part);
                  if (part.functionCall) {
                    collectedCalls.push(part.functionCall);
                  }
                }
                if (chunk.text) {
                  streamedAnyDelta = true;
                  sendEvent({ type: "delta", text: chunk.text });
                }
              }

              activeModel = candidate;
              cachedWorkingModel = candidate;
              roundSuccess = true;
              break;
            } catch (err) {
              lastRoundErr = err;
              if (!streamedAnyDelta && isModelNotFoundError(err)) {
                if (cachedWorkingModel === candidate) {
                  cachedWorkingModel = null;
                }
                continue;
              }
              throw err;
            }
          }

          if (!roundSuccess) {
            throw lastRoundErr;
          }

          if (collectedCalls.length === 0) {
            break;
          }

          // Record model's verbatim tool-call turn (with thoughtSignature intact)
          contents.push({ role: "model", parts: modelParts });

          // Execute all requested Prisma tools concurrently with live status updates
          const toolResponseParts: Part[] = await Promise.all(
            collectedCalls.map(async (fc) => {
              const name = fc.name || "unknown";
              toolsUsed.add(name);
              sendEvent({
                type: "status",
                tool: name,
                label: TOOL_LABELS[name] ?? `Đang chạy ${name}...`,
              });
              const result = await executeToolCall(fc, pathname);
              return {
                functionResponse: {
                  id: fc.id,
                  name,
                  response: { result },
                },
              };
            })
          );

          contents.push({ role: "user", parts: toolResponseParts });
        }

        sendEvent({
          type: "meta",
          model: activeModel,
          toolsUsed: Array.from(toolsUsed),
        });
        sendEvent({ type: "done" });
      } catch (err) {
        const rawMsg = err instanceof Error ? err.message : "Lỗi gọi Gemini API";
        sendEvent({
          type: "error",
          message:
            rawMsg.includes("429") || rawMsg.includes("RESOURCE_EXHAUSTED")
              ? "Trợ lý AI đang đạt giới hạn lượt gọi tạm thời. Vui lòng thử lại sau vài giây."
              : "Không thể kết nối tới trợ lý AI lúc này. Vui lòng thử lại sau.",
        });
      } finally {
        controller.close();
      }
    },
  });

  return new Response(stream, {
    headers: {
      "Content-Type": "application/x-ndjson; charset=utf-8",
      "Cache-Control": "no-cache, no-transform",
      Connection: "keep-alive",
    },
  });
}
