import type { CoachingPackageDTO, ProductDTO } from "@/types/domain";

export interface FallbackCategoryDTO {
  id: string;
  name: string;
  slug: string;
}

export const FALLBACK_CATEGORIES: FallbackCategoryDTO[] = [
  { id: "cat-iso", name: "Whey Isolate", slug: "whey-isolate" },
  { id: "cat-crea", name: "Creatine", slug: "creatine-monohydrate" },
  { id: "cat-blend", name: "Whey Blend", slug: "whey-blend" },
  { id: "cat-pre", name: "Pre-Workout", slug: "pre-workout" },
];

export const FALLBACK_PACKAGES: CoachingPackageDTO[] = [
  {
    id: "pkg-coaching-online",
    title: "Coaching Online · Plan Tự Tập",
    slug: "coaching-online-plan",
    subtitle: "Giáo án Hypertrophy & khung Macro cá nhân hóa cho người tự tập chủ động",
    description:
      "Lộ trình tiết kiệm dành cho người đã nắm kỹ thuật nền tảng muốn có giáo án bài bản 12 tuần, công thức tính TDEE/Macro món Việt và bảng log tăng tải tạ đồng bộ OpenGym.",
    price: 990000,
    durationWeeks: 12,
    badge: "Coaching Online",
    isHighlighted: false,
    sortOrder: 1,
    features: [
      "File giáo án Hypertrophy 12 tuần chia lịch 3–6 buổi kèm video mẫu kỹ thuật",
      "Bảng quy đổi TDEE, Macro & danh sách thực phẩm Việt dễ tự đi chợ",
      "Template theo dõi Progressive Overload & mức RIR tương thích app OpenGym",
      "Giải đáp kỹ thuật và tinh chỉnh định kỳ qua tin nhắn mỗi 2 tuần",
    ],
  },
  {
    id: "pkg-lean-bulk",
    title: "Coaching 1-1 Tăng Cơ Sạch (Lean Bulk)",
    slug: "lean-bulk",
    subtitle: "Thặng dư Calo thông minh phát triển khung cơ nạc V-taper, hạn chế mỡ bụng",
    description:
      "Phác đồ tăng cơ nạc chuyên sâu (Lean Surplus +150–250 kcal) dành cho người gầy khó tăng cân hoặc người tập muốn mở rộng vai, dày lưng xô và cải thiện nhóm cơ yếu cùng Coach 1-1.",
    price: 1990000,
    durationWeeks: 12,
    badge: "Coaching 1-1 · Tăng cơ",
    isHighlighted: false,
    sortOrder: 2,
    features: [
      "Chiến lược thặng dư Calo sạch tối ưu tỷ lệ tăng cơ nạc / hạn chế tích mỡ",
      "Phân bổ volume ưu tiên nhóm cơ yếu (vai, lưng xô, đùi) theo khung xương",
      "Chấm form kỹ thuật từng set nặng qua video hàng tuần cùng Coach Hậu",
      "Check-in cân nặng, số đo & tăng tải tạ mỗi Chủ Nhật (12 lần)",
      "Tối ưu nạp Carb quanh buổi tập & phác đồ Creatine / Whey hiệu quả",
    ],
  },
  {
    id: "pkg-cutting",
    title: "Coaching 1-1 Siết Mỡ & Tái Cấu Trúc (Cutting)",
    slug: "cutting-fat-loss",
    subtitle: "Giảm mỡ sâu về 8–12%, hiện rõ múi bụng nhưng giữ trọn khối cơ tự nhiên",
    description:
      "Chương trình Coaching 1-1 toàn diện nhất: thâm hụt Calo xoay vòng kết hợp Diet Breaks & Refeed chống chững cân, quản lý Cardio NEAT thông minh và đồng hành sát sao 24/7.",
    price: 2290000,
    durationWeeks: 12,
    badge: "Phổ biến nhất",
    isHighlighted: true,
    sortOrder: 3,
    features: [
      "Thâm hụt Calo theo từng giai đoạn kèm Diet Breaks & Refeed tránh chững mỡ",
      "Giáo án tạ giữ cơ chuẩn 0–2 RIR kết hợp phân bổ Cardio LISS/NEAT thông minh",
      "Thực đơn giàu Protein ít ngán, linh hoạt khi đi ăn ngoài cho dân văn phòng",
      "Check-in 1-1 mỗi tuần qua ảnh góc chuẩn & theo dõi vòng eo, tỷ lệ mỡ",
      "Hỗ trợ điều chỉnh thực đơn & giải đáp trực tiếp 24/7 cùng Coach Nguyễn Trung Hậu",
    ],
  },
  {
    id: "pkg-contest-prep",
    title: "Coaching 1-1 Chuyên Nghiệp (Contest Prep)",
    slug: "contest-prep-posing",
    subtitle: "Lộ trình 16 tuần Peak Week, cắt nước & Posing chuẩn NPC / Global Classic",
    description:
      "Đồng hành trực tiếp 1-1 cùng Coach Nguyễn Trung Hậu (Top 1 Junior & Top 2 Open Bantamweight Global Classic) từ giai đoạn Pre-Prep đến khi bước lên sàn đấu ở độ khô nét đỉnh cao.",
    price: 3990000,
    durationWeeks: 16,
    badge: "Thi đấu · Peak Week",
    isHighlighted: false,
    sortOrder: 4,
    features: [
      "Phác đồ 16 tuần Contest Prep cá nhân hóa cho hạng cân Natural Bodybuilding / Physique",
      "Kịch bản Peak Week từng giờ (Carb Load, Sodium & Water Manipulation)",
      "Huấn luyện Posing 1-1 (Mandatory Poses & Routine) trực tiếp hoặc Video Call",
      "Check-in mật độ cao 2–3 lần/tuần trong 4 tuần nước rút cuối trước giải",
      "Tư vấn màu nhuộm da (Tanning), quần thi đấu & chiến thuật hậu trường",
    ],
  },
];

/**
 * Guarantees all 4 distinct Jelyos Coaching packages are always rendered without
 * duplicates or missing tiers — even if the remote database has an older 3-package seed
 * or accidentally duplicated rows. Preserves DB row IDs for matching slugs so Prisma
 * subscriptions remain intact.
 */
export function normalizeCoachingPackages(
  rawPackages?: CoachingPackageDTO[] | null
): CoachingPackageDTO[] {
  const input = Array.isArray(rawPackages) ? rawPackages : [];
  const bySlug = new Map<string, CoachingPackageDTO>();

  for (const pkg of input) {
    if (!pkg || !pkg.slug) continue;
    const slugKey = pkg.slug.trim().toLowerCase();
    if (!bySlug.has(slugKey)) {
      bySlug.set(slugKey, pkg);
    }
  }

  const canonical = FALLBACK_PACKAGES.map((canon) => {
    const dbMatch = bySlug.get(canon.slug);
    if (!dbMatch) return canon;
    // Keep DB record ID so subscription foreign keys work, while enforcing distinct canonical tiers & pricing
    return {
      ...canon,
      id: dbMatch.id,
    };
  });

  const seenSlugs = new Set(canonical.map((p) => p.slug.toLowerCase()));
  const seenTitles = new Set(canonical.map((p) => p.title.trim().toLowerCase()));
  const seenDescriptions = new Set(
    canonical.map((p) => p.description.trim().toLowerCase())
  );

  // Append any genuinely distinct custom packages created by Admin without allowing duplicates
  const extras: CoachingPackageDTO[] = [];
  for (const pkg of input) {
    const slug = (pkg.slug ?? "").trim().toLowerCase();
    const title = (pkg.title ?? "").trim().toLowerCase();
    const desc = (pkg.description ?? "").trim().toLowerCase();
    if (!slug || seenSlugs.has(slug) || seenTitles.has(title) || seenDescriptions.has(desc)) {
      continue;
    }
    seenSlugs.add(slug);
    seenTitles.add(title);
    seenDescriptions.add(desc);
    extras.push({ ...pkg, isHighlighted: false });
  }

  return [...canonical, ...extras].sort((a, b) => a.sortOrder - b.sortOrder);
}

export const FALLBACK_PRODUCTS: ProductDTO[] = [
  {
    id: "prod-iso100",
    categoryId: "cat-iso",
    name: "Dymatize ISO100 Hydrolyzed Whey Isolate",
    slug: "dymatize-iso100",
    brand: "Dymatize",
    subtitle: "25g Protein tinh khiết · 5.5g BCAA · Hấp thu siêu nhanh",
    description:
      "Whey Isolate thủy phân cao cấp cho giai đoạn siết cơ, cực ít đường và lactose, hấp thu nhanh ngay sau buổi tập.",
    nutritionFacts: {
      "Serving Size": "32g (1 muỗng)",
      Calories: "120 kcal",
      Protein: "25g",
      Carbs: "2g",
      Fat: "0.5g",
      BCAA: "5.5g",
    },
    imageUrl: "/images/products/iso100.jpg",
    isFeatured: true,
    category: { id: "cat-iso", name: "Whey Isolate", slug: "whey-isolate" },
    variants: [
      {
        id: "var-iso-5lb",
        productId: "prod-iso100",
        sku: "ISO100-CHOC-5LB",
        flavor: "Gourmet Chocolate",
        weight: "5 lbs (2.3kg)",
        originalPrice: 2350000,
        salePrice: 2150000,
        stock: 14,
        imageUrl: "/images/products/iso100.jpg",
        isDefault: true,
      },
      {
        id: "var-iso-van-5lb",
        productId: "prod-iso100",
        sku: "ISO100-VAN-5LB",
        flavor: "Gourmet Vanilla",
        weight: "5 lbs (2.3kg)",
        originalPrice: 2350000,
        salePrice: 2150000,
        stock: 6,
        imageUrl: "/images/products/iso100.jpg",
        isDefault: false,
      },
    ],
  },
  {
    id: "prod-creatine",
    categoryId: "cat-crea",
    name: "OstroVit Creatine Monohydrate Micronized",
    slug: "ostrovit-creatine",
    brand: "OstroVit",
    subtitle: "5g Creatine tinh khiết/serving · Bùng nổ sức mạnh ATP",
    description:
      "Creatine Monohydrate dạng bột mịn dễ hòa tan, hỗ trợ tăng sức mạnh tạ, tăng thể tích tế bào cơ và phục hồi ATP tối ưu cho VĐV Natural.",
    nutritionFacts: {
      "Serving Size": "5g",
      "Creatine Monohydrate": "5000mg",
      Calories: "0 kcal",
      Servings: "100 lần dùng",
    },
    imageUrl: "/images/products/ostrovit-creatine.jpg",
    isFeatured: true,
    category: { id: "cat-crea", name: "Creatine", slug: "creatine-monohydrate" },
    variants: [
      {
        id: "var-crea-500g",
        productId: "prod-creatine",
        sku: "OSTRO-CREA-500",
        flavor: "Unflavored",
        weight: "500g (100 servings)",
        originalPrice: 520000,
        salePrice: 450000,
        stock: 28,
        imageUrl: "/images/products/ostrovit-creatine.jpg",
        isDefault: true,
      },
    ],
  },
  {
    id: "prod-critical-whey",
    categoryId: "cat-blend",
    name: "Applied Nutrition Critical Whey Blend",
    slug: "critical-whey",
    brand: "Applied Nutrition",
    subtitle: "21g Protein · 4.8g BCAA · Tối ưu chi phí hằng ngày",
    description:
      "Whey Protein Blend kết hợp Concentrate, Isolate và Hydrolyzed vị ngon dễ uống cho người tập tăng cơ sạch hằng ngày.",
    nutritionFacts: {
      "Serving Size": "30g",
      Calories: "110 kcal",
      Protein: "21g",
      Carbs: "2.1g",
      Fat: "1.9g",
      BCAA: "4.8g",
    },
    imageUrl: "/images/products/critical-whey.jpg",
    isFeatured: true,
    category: { id: "cat-blend", name: "Whey Blend", slug: "whey-blend" },
    variants: [
      {
        id: "var-cw-2kg",
        productId: "prod-critical-whey",
        sku: "CW-CHOC-2KG",
        flavor: "Chocolate Milkshake",
        weight: "2kg (67 servings)",
        originalPrice: 1650000,
        salePrice: 1490000,
        stock: 19,
        imageUrl: "/images/products/critical-whey.jpg",
        isDefault: true,
      },
    ],
  },
  {
    id: "prod-c4",
    categoryId: "cat-pre",
    name: "Cellucor C4 Original Pre-Workout",
    slug: "c4-original",
    brand: "Cellucor",
    subtitle: "150mg Caffeine · 1.6g Beta-Alanine · Tỉnh táo & Pump cơ",
    description:
      "Pre-Workout kinh điển giúp bứt phá sự tập trung, tăng sức bền và độ bơm cơ mỗi buổi tập tạ nặng.",
    nutritionFacts: {
      "Serving Size": "6.5g (1 muỗng)",
      "Caffeine Anhydrous": "150mg",
      "Beta-Alanine": "1.6g",
      "Creatine Nitrate": "1g",
      Servings: "60 lần dùng",
    },
    imageUrl: "/images/products/c4-original.jpg",
    isFeatured: true,
    category: { id: "cat-pre", name: "Pre-Workout", slug: "pre-workout" },
    variants: [
      {
        id: "var-c4-60",
        productId: "prod-c4",
        sku: "C4-FP-60",
        flavor: "Fruit Punch",
        weight: "60 servings",
        originalPrice: 980000,
        salePrice: 890000,
        stock: 11,
        imageUrl: "/images/products/c4-original.jpg",
        isDefault: true,
      },
    ],
  },
];
