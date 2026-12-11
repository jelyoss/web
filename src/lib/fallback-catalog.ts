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
    title: "Coaching Online — Plan Tập Luyện & Dinh Dưỡng",
    slug: "coaching-online-plan",
    subtitle: "Lịch tập Hypertrophy & khung Macro cá nhân hóa cho người chủ động tự tập",
    description:
      "Gói Coaching Online tiết kiệm gồm trọn bộ Plan tập luyện Hypertrophy cá nhân hóa theo lịch sinh hoạt, mục tiêu tăng cơ hoặc giảm mỡ, đi kèm hướng dẫn kỹ thuật và khung Macro món Việt dễ áp dụng.",
    price: 990000,
    durationWeeks: 12,
    badge: "Coaching Online",
    isHighlighted: false,
    sortOrder: 1,
    features: [
      "Thiết kế Plan tập luyện Hypertrophy cá nhân hóa trọn lộ trình 12 tuần",
      "Tính chuẩn TDEE, Macro & khung thực đơn món Việt linh hoạt theo mục tiêu",
      "Hướng dẫn kỹ thuật bài tập & bảng theo dõi tăng tải Progressive Overload",
      "Giải đáp thắc mắc cơ bản qua tin nhắn trong suốt quá trình tự tập",
    ],
  },
  {
    id: "pkg-lean-bulk",
    title: "Coaching 1-1 Tăng Cơ Sạch (Lean Bulk)",
    slug: "lean-bulk",
    subtitle: "Xây dựng khối cơ nạc bền vững, hạn chế tích mỡ thừa",
    description:
      "Phác đồ tập luyện Hypertrophy chuẩn khoa học kết hợp chiến lược thặng dư Calo thông minh (Lean Surplus) dành cho người gầy khó tăng cân hoặc VĐV muốn nâng tầm khung cơ cùng sự đồng hành 1-1.",
    price: 1990000,
    durationWeeks: 12,
    badge: "Coaching 1-1 · Tăng cơ sạch",
    isHighlighted: false,
    sortOrder: 2,
    features: [
      "Thiết kế lịch tập Hypertrophy cá nhân hóa theo số buổi/tuần",
      "Tính toán TDEE, Macro & thực đơn tăng cơ sạch linh hoạt theo món Việt",
      "Chấm form kỹ thuật từng bài tập qua video hàng tuần cùng Coach",
      "Check-in cân nặng, số đo & điều chỉnh Macro mỗi Chủ Nhật",
      "Tư vấn lộ trình Supplement tối ưu (Whey, Creatine)",
    ],
  },
  {
    id: "pkg-cutting",
    title: "Coaching 1-1 Giảm Mỡ Giữ Cơ (Cutting / Fat Loss)",
    slug: "cutting-fat-loss",
    subtitle: "Siết mỡ sắc nét, bảo toàn tối đa khối lượng cơ bắp tự nhiên",
    description:
      "Chương trình Coaching 1-1 thâm hụt Calo có kiểm soát kết hợp quản lý Cardio thông minh, giúp giảm tỷ lệ mỡ cơ thể xuống mức 8-12% mà không gây mệt mỏi hay mất cơ.",
    price: 2290000,
    durationWeeks: 12,
    badge: "Coaching 1-1 · Phổ biến nhất",
    isHighlighted: false,
    sortOrder: 3,
    features: [
      "Chiến lược thâm hụt Calo theo từng giai đoạn (Diet Breaks & Refeed)",
      "Lịch tập tạ giữ cơ + lộ trình Cardio đốt mỡ tối ưu",
      "Thực đơn giàu Protein, dễ nấu, phù hợp dân văn phòng & sinh viên",
      "Check-in 1-1 mỗi tuần qua ảnh thể hình & chỉ số vòng eo",
      "Hỗ trợ giải đáp trực tiếp 24/7 cùng Coach Nguyễn Trung Hậu",
    ],
  },
  {
    id: "pkg-contest-prep",
    title: "Coaching 1-1 Chuyên Nghiệp (Contest Prep & Posing)",
    slug: "contest-prep-posing",
    subtitle:
      "Lộ trình Peak Week, cắt nước và Posing sân khấu chuẩn NPC/Global Classic",
    description:
      "Đồng hành trực tiếp 1-1 cùng Coach Nguyễn Trung Hậu (Top 1 Junior & Top 2 Open Bantamweight Global Classic) từ giai đoạn Pre-Prep đến khi bước lên sàn đấu với trạng thái khô nét nhất.",
    price: 3990000,
    durationWeeks: 16,
    badge: "Coaching 1-1 · Chuyên nghiệp",
    isHighlighted: true,
    sortOrder: 4,
    features: [
      "Lộ trình 16 tuần Contest Prep cá nhân hóa cho hạng cân Natural Bodybuilding / Physique",
      "Chiến lược Peak Week chi tiết từng giờ (Carb Load, Sodium, Water Manipulation)",
      "Hướng dẫn Posing 1-1 (Mandatory Poses & Routine) trực tiếp hoặc Video Call",
      "Kiểm tra tình trạng cơ thể 2-3 lần/tuần trong 4 tuần cuối trước giải",
      "Hỗ trợ chọn trang phục, màu nhuộm da (Tanning) và tâm lý hậu trường ngày thi",
    ],
  },
];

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
