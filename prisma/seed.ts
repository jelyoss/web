import {
  PrismaClient,
  UserRole,
  FitnessGoal,
  SubscriptionStatus,
  PaymentMethod,
  PaymentStatus,
  OrderStatus,
} from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  console.log("Seeding JELYOS COACHING database...");

  // 1. Clean existing data in dependency order for idempotent seeding
  await prisma.orderItem.deleteMany();
  await prisma.order.deleteMany();
  await prisma.coachingSubscription.deleteMany();
  await prisma.productVariant.deleteMany();
  await prisma.product.deleteMany();
  await prisma.category.deleteMany();
  await prisma.coachingPackage.deleteMany();
  await prisma.achievement.deleteMany();
  await prisma.testimonial.deleteMany();
  await prisma.user.deleteMany();

  // 2. Users (Admin Coach + Clients)
  const adminPassword = await bcrypt.hash("Jelyos@2026", 10);
  const clientPassword = await bcrypt.hash("Client@2026", 10);

  const adminCoach = await prisma.user.create({
    data: {
      email: "admin@jelyos.vn",
      password: adminPassword,
      fullName: "Nguyễn Trung Hậu (Coach Jelyos)",
      phone: "0909123456",
      role: UserRole.ADMIN,
      height: 172,
      weight: 72,
      goal: FitnessGoal.CONTEST_PREP,
    },
  });

  const clientCut = await prisma.user.create({
    data: {
      email: "minh.nguyen@jelyos.vn",
      password: clientPassword,
      fullName: "Nguyễn Hoàng Minh",
      phone: "0912345678",
      role: UserRole.CLIENT,
      height: 175,
      weight: 84.5,
      goal: FitnessGoal.CUT,
    },
  });

  const clientBulk = await prisma.user.create({
    data: {
      email: "khang.tran@jelyos.vn",
      password: clientPassword,
      fullName: "Trần Gia Khang",
      phone: "0987654321",
      role: UserRole.CLIENT,
      height: 178,
      weight: 63.0,
      goal: FitnessGoal.BULK,
    },
  });

  // 3. Coaching Packages (4 distinct plans: Online 990k + 3 Coaching 1-1 plans)
  await prisma.coachingPackage.create({
    data: {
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
  });

  const pkgBulk = await prisma.coachingPackage.create({
    data: {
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
  });

  const pkgCut = await prisma.coachingPackage.create({
    data: {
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
  });

  const pkgContest = await prisma.coachingPackage.create({
    data: {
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
  });

  // 4. Coaching Subscriptions
  await prisma.coachingSubscription.createMany({
    data: [
      {
        userId: clientCut.id,
        packageId: pkgCut.id,
        status: SubscriptionStatus.ACTIVE,
        startWeight: 84.5,
        targetWeight: 74.0,
        workoutPlanUrl: "https://jelyos.vn/plans/minh-upper-lower-4d",
        mealPlanNotes:
          "2.150 kcal/ngày | 180g Protein - 210g Carb - 65g Fat. Ưu tiên ức gà, cá basa phi lê, cơm trắng & Whey Isolate sau tập.",
        clientNotes: "Mục tiêu xuống 74kg trước tháng 6, bụng dưới nhiều mỡ.",
        weeklyCheckins: [
          {
            week: 1,
            weight: 84.5,
            waistCm: 92,
            date: "2026-11-16",
            note: "Tuần khởi động, làm quen mức calo 2.250 kcal và tập đủ 4 buổi.",
          },
          {
            week: 2,
            weight: 83.4,
            waistCm: 90.5,
            date: "2026-11-23",
            note: "Giảm 1.1kg đầu tiên, sức đẩy tạ vẫn giữ nguyên, ngủ đủ 7.5 tiếng.",
          },
          {
            week: 3,
            weight: 82.6,
            waistCm: 89.2,
            date: "2026-11-30",
            note: "Hạ nhẹ xuống 2.150 kcal, thêm 2 buổi cardio LISS 25 phút sau tạ.",
          },
        ],
      },
      {
        userId: clientBulk.id,
        packageId: pkgBulk.id,
        status: SubscriptionStatus.PENDING,
        startWeight: 63.0,
        targetWeight: 71.0,
        workoutPlanUrl: "https://jelyos.vn/plans/khang-push-pull-legs",
        mealPlanNotes:
          "2.850 kcal/ngày | 150g Protein - 380g Carb - 80g Fat. Bổ sung thêm 1 muỗng Creatine 5g mỗi ngày.",
        clientNotes: "Cơ địa khó tăng cân, tập được 6 tháng nhưng chưa lên ký.",
        weeklyCheckins: [],
      },
      {
        userId: adminCoach.id,
        packageId: pkgContest.id,
        status: SubscriptionStatus.COMPLETED,
        startWeight: 76.0,
        targetWeight: 65.0,
        workoutPlanUrl: "https://jelyos.vn/plans/peak-week-bantamweight",
        mealPlanNotes:
          "Peak week carb load 450g/ngày ở 2 ngày cuối trước cân ký giải Global Classic.",
        clientNotes: "Chuẩn bị giải Global Classic / NPC Natural Open Bantamweight.",
        weeklyCheckins: [
          {
            week: 16,
            weight: 65.0,
            waistCm: 71.0,
            date: "2025-10-12",
            note: "Đạt hạng cân Bantamweight 65kg, độ nét đạt đỉnh - Top 2 Open Bantamweight.",
          },
        ],
      },
    ],
  });

  // 5. Categories
  const catWheyIsolate = await prisma.category.create({
    data: {
      name: "Whey Isolate",
      slug: "whey-isolate",
      description: "Đạm tinh khiết hấp thu nhanh, ít lactose và ít chất béo cho giai đoạn siết cơ.",
      sortOrder: 1,
    },
  });

  const catWheyBlend = await prisma.category.create({
    data: {
      name: "Whey Blend",
      slug: "whey-blend",
      description: "Kết hợp Whey Isolate & Concentrate tối ưu chi phí và phục hồi cơ bắp.",
      sortOrder: 2,
    },
  });

  const catCreatine = await prisma.category.create({
    data: {
      name: "Creatine Monohydrate",
      slug: "creatine-monohydrate",
      description: "Tăng sức mạnh bùng nổ ATP, hỗ trợ phát triển kích thước tế bào cơ.",
      sortOrder: 3,
    },
  });

  const catPreWorkout = await prisma.category.create({
    data: {
      name: "Pre-Workout",
      slug: "pre-workout",
      description: "Tăng sự tập trung, sức bền và pump cơ mạnh mẽ trước buổi tập.",
      sortOrder: 4,
    },
  });

  const catVitamin = await prisma.category.create({
    data: {
      name: "Vitamin & Dầu Cá",
      slug: "vitamin-dau-ca",
      description: "Hỗ trợ khớp, tim mạch, miễn dịch và tối ưu phục hồi cho người tập nặng.",
      sortOrder: 5,
    },
  });

  const catAccessories = await prisma.category.create({
    data: {
      name: "Phụ kiện",
      slug: "phu-kien",
      description: "Bình lắc Shaker, đai lưng tập tạ, dây kéo lưng hỗ trợ buổi tập nặng.",
      sortOrder: 6,
    },
  });

  // 6. Products & Variants
  const prodR1 = await prisma.product.create({
    data: {
      categoryId: catWheyIsolate.id,
      name: "Rule 1 R1 Protein Whey Isolate",
      slug: "rule-1-r1-protein-whey-isolate",
      brand: "Rule One Proteins",
      subtitle: "25g Protein · 0g Fat · 1g Carb · Hydrolyzed & Isolate",
      description:
        "Dòng Whey Isolate & Hydrolyzed siêu tinh khiết không chứa đường, không kem béo, hấp thu cực nhanh sau buổi tập. Được Coach Jelyos tin dùng xuyên suốt mùa Contest Prep.",
      imageUrl: "/images/products/whey-isolate.jpg",
      isFeatured: true,
      nutritionFacts: {
        servingSize: "29g (1 muỗng)",
        servingsPerContainer: 76,
        calories: 110,
        protein: "25g",
        carbs: "1g",
        fat: "0g",
        bcaa: "6g+",
      },
      variants: {
        create: [
          {
            sku: "R1-CHOC-5LBS",
            flavor: "Chocolate",
            weight: "5lbs",
            originalPrice: 2150000,
            salePrice: 1890000,
            stock: 24,
            isDefault: true,
          },
          {
            sku: "R1-VAN-5LBS",
            flavor: "Vanilla",
            weight: "5lbs",
            originalPrice: 2150000,
            salePrice: 1890000,
            stock: 15,
            isDefault: false,
          },
          {
            sku: "R1-MAT-2LBS",
            flavor: "Matcha",
            weight: "2lbs",
            originalPrice: 1090000,
            salePrice: 950000,
            stock: 18,
            isDefault: false,
          },
          {
            sku: "R1-CHOC-2LBS",
            flavor: "Chocolate",
            weight: "2lbs",
            originalPrice: 1050000,
            salePrice: 920000,
            stock: 20,
            isDefault: false,
          },
        ],
      },
    },
    include: { variants: true },
  });

  const prodIso100 = await prisma.product.create({
    data: {
      categoryId: catWheyIsolate.id,
      name: "Dymatize ISO100 Hydrolyzed",
      slug: "dymatize-iso100-hydrolyzed",
      brand: "Dymatize",
      subtitle: "25g Hydrolyzed Isolate · 5.5g BCAAs · Siêu mịn dễ tan",
      description:
        "Whey Isolate thủy phân cao cấp hàng đầu thế giới, loại bỏ hầu hết lactose giúp tiêu hóa nhẹ bụng, phù hợp cả người nhạy cảm sữa.",
      imageUrl: "/images/products/iso100.jpg",
      isFeatured: true,
      nutritionFacts: {
        servingSize: "30g (1 muỗng)",
        servingsPerContainer: 71,
        calories: 110,
        protein: "25g",
        carbs: "1g",
        fat: "0.5g",
        bcaa: "5.5g",
      },
      variants: {
        create: [
          {
            sku: "ISO100-CHOC-5LBS",
            flavor: "Chocolate",
            weight: "5lbs",
            originalPrice: 2450000,
            salePrice: 2190000,
            stock: 12,
            isDefault: true,
          },
          {
            sku: "ISO100-VAN-5LBS",
            flavor: "Vanilla",
            weight: "5lbs",
            originalPrice: 2450000,
            salePrice: 2190000,
            stock: 9,
            isDefault: false,
          },
        ],
      },
    },
    include: { variants: true },
  });

  await prisma.product.create({
    data: {
      categoryId: catWheyBlend.id,
      name: "Optimum Nutrition Gold Standard 100% Whey",
      slug: "on-gold-standard-100-whey",
      brand: "Optimum Nutrition",
      subtitle: "24g Protein · 5.5g BCAAs · Best-Selling Whey Blend",
      description:
        "Dòng Whey Blend kinh điển cân bằng hoàn hảo giữa Isolate, Concentrate và Peptides, thích hợp cho cả Lean Bulk lẫn duy trì vóc dáng hàng ngày.",
      imageUrl: "/images/products/whey-blend.jpg",
      isFeatured: true,
      nutritionFacts: {
        servingSize: "31g (1 muỗng)",
        servingsPerContainer: 73,
        calories: 120,
        protein: "24g",
        carbs: "3g",
        fat: "1.5g",
        bcaa: "5.5g",
      },
      variants: {
        create: [
          {
            sku: "ON-CHOC-5LBS",
            flavor: "Chocolate",
            weight: "5lbs",
            originalPrice: 1990000,
            salePrice: 1750000,
            stock: 30,
            isDefault: true,
          },
          {
            sku: "ON-VAN-5LBS",
            flavor: "Vanilla",
            weight: "5lbs",
            originalPrice: 1990000,
            salePrice: 1750000,
            stock: 19,
            isDefault: false,
          },
          {
            sku: "ON-MAT-2LBS",
            flavor: "Matcha",
            weight: "2lbs",
            originalPrice: 980000,
            salePrice: 860000,
            stock: 14,
            isDefault: false,
          },
        ],
      },
    },
  });

  const prodCreatine = await prisma.product.create({
    data: {
      categoryId: catCreatine.id,
      name: "Jelyos Micronized Creatine Monohydrate",
      slug: "jelyos-micronized-creatine-monohydrate",
      brand: "Jelyos Lab",
      subtitle: "5g Creatine Monohydrate tinh khiết 99.9% · Không mùi dễ pha",
      description:
        "Creatine hạt siêu mịn Micronized giúp hòa tan nhanh, không gây cặn. Hỗ trợ tái tạo năng lượng ATP, cải thiện sức mạnh và độ phồng cơ bắp tự nhiên.",
      imageUrl: "/images/products/creatine.jpg",
      isFeatured: true,
      nutritionFacts: {
        servingSize: "5g (1 muỗng)",
        servingsPerContainer: 60,
        calories: 0,
        protein: "0g",
        carbs: "0g",
        fat: "0g",
        creatine: "5000mg",
      },
      variants: {
        create: [
          {
            sku: "JLY-CRE-300G",
            flavor: "Unflavored",
            weight: "300g (60 Servings)",
            originalPrice: 550000,
            salePrice: 450000,
            stock: 45,
            isDefault: true,
          },
          {
            sku: "JLY-CRE-500G",
            flavor: "Unflavored",
            weight: "500g (100 Servings)",
            originalPrice: 790000,
            salePrice: 670000,
            stock: 28,
            isDefault: false,
          },
        ],
      },
    },
    include: { variants: true },
  });

  await prisma.product.create({
    data: {
      categoryId: catPreWorkout.id,
      name: "Redcon1 Total War Pre-Workout",
      slug: "redcon1-total-war-pre-workout",
      brand: "Redcon1",
      subtitle: "6g Citrulline Malate · 3.2g Beta-Alanine · 320mg Caffeine",
      description:
        "Công thức Pre-Workout toàn diện mang lại độ tập trung sắc bén, pump máu cơ bắp căng tràn và duy trì cường độ tập nặng suốt 90 phút.",
      imageUrl: "/images/products/preworkout.jpg",
      isFeatured: true,
      nutritionFacts: {
        servingSize: "14.7g (1 muỗng)",
        servingsPerContainer: 30,
        calories: 0,
        citrullineMalate: "6000mg",
        betaAlanine: "3200mg",
        caffeine: "320mg",
      },
      variants: {
        create: [
          {
            sku: "TW-BLUE-30SV",
            flavor: "Blue Raspberry",
            weight: "441g (30 Servings)",
            originalPrice: 950000,
            salePrice: 820000,
            stock: 22,
            isDefault: true,
          },
          {
            sku: "TW-WATER-30SV",
            flavor: "Watermelon",
            weight: "441g (30 Servings)",
            originalPrice: 950000,
            salePrice: 820000,
            stock: 16,
            isDefault: false,
          },
        ],
      },
    },
  });

  await prisma.product.create({
    data: {
      categoryId: catVitamin.id,
      name: "Now Sports Ultra Omega-3 & D3+K2 Pack",
      slug: "now-ultra-omega-3-vitamin-pack",
      brand: "NOW Sports",
      subtitle: "500 EPA / 250 DHA mỗi viên · Giảm viêm khớp & bảo vệ tim mạch",
      description:
        "Dầu cá cô đặc phân tử chuẩn GMP giúp giảm đau nhức khớp khi nâng tạ nặng, hỗ trợ tim mạch và tăng hiệu suất phục hồi hệ thần kinh.",
      imageUrl: "/images/products/vitamin.jpg",
      isFeatured: false,
      nutritionFacts: {
        servingSize: "1 viên Softgel",
        servingsPerContainer: 90,
        calories: 10,
        epa: "500mg",
        dha: "250mg",
      },
      variants: {
        create: [
          {
            sku: "NOW-OM3-90",
            flavor: "Natural Lemon",
            weight: "90 Softgels",
            originalPrice: 520000,
            salePrice: 440000,
            stock: 35,
            isDefault: true,
          },
          {
            sku: "NOW-OM3-180",
            flavor: "Natural Lemon",
            weight: "180 Softgels",
            originalPrice: 890000,
            salePrice: 760000,
            stock: 19,
            isDefault: false,
          },
        ],
      },
    },
  });

  await prisma.product.create({
    data: {
      categoryId: catAccessories.id,
      name: "Jelyos Pro Stainless Shaker 700ml",
      slug: "jelyos-pro-stainless-shaker-700ml",
      brand: "Jelyos Gear",
      subtitle: "Inox 304 giữ nhiệt · Nắp khóa chống rò rỉ · Lưới đánh tan Whey",
      description:
        "Bình lắc thể thao cao cấp phiên bản Jelyos Black-Gold, chống bám mùi Whey và giữ lạnh suốt buổi tập.",
      imageUrl: "/images/products/shaker.jpg",
      isFeatured: false,
      nutritionFacts: {
        capacity: "700ml",
        material: "Stainless Steel 304",
      },
      variants: {
        create: [
          {
            sku: "JLY-SHK-BLK",
            flavor: "Obsidian Black",
            weight: "700ml",
            originalPrice: 350000,
            salePrice: 290000,
            stock: 40,
            isDefault: true,
          },
          {
            sku: "JLY-SHK-GLD",
            flavor: "Championship Gold",
            weight: "700ml",
            originalPrice: 390000,
            salePrice: 320000,
            stock: 22,
            isDefault: false,
          },
        ],
      },
    },
  });

  await prisma.product.create({
    data: {
      categoryId: catWheyBlend.id,
      name: "Applied Nutrition Critical Whey",
      slug: "applied-nutrition-critical-whey",
      brand: "Applied Nutrition",
      subtitle: "21g Protein · 4.8g BCAA · 67 Servings (2kg)",
      description:
        "Whey Blend cao cấp từ Anh Quốc kết hợp Isolate, Concentrate và Hydrolyzed giúp phục hồi và xây dựng cơ bắp toàn diện.",
      nutritionFacts: {
        servingSize: "30g (2 muỗng)",
        protein: "21g",
        calories: "110 kcal",
        bcaa: "4.8g",
        servingsPerContainer: 67,
      },
      imageUrl: "/images/products/critical-whey.jpg",
      isFeatured: false,
      variants: {
        create: [
          {
            sku: "AN-CW-2KG-CHOC",
            flavor: "Chocolate Milkshake",
            weight: "2kg (67 Servings)",
            originalPrice: 1550000,
            salePrice: 1390000,
            stock: 18,
            isDefault: true,
          },
          {
            sku: "AN-CW-2KG-STRAW",
            flavor: "Strawberry Milkshake",
            weight: "2kg (67 Servings)",
            originalPrice: 1550000,
            salePrice: 1420000,
            stock: 12,
            isDefault: false,
          },
        ],
      },
    },
  });

  await prisma.product.create({
    data: {
      categoryId: catPreWorkout.id,
      name: "Cellucor C4 Original Pre-Workout",
      slug: "cellucor-c4-original-preworkout",
      brand: "Cellucor",
      subtitle: "150mg Caffeine · 1.6g Beta-Alanine · 30 Servings",
      description:
        "Pre-Workout huyền thoại giúp bùng nổ năng lượng, tăng sức bền và độ tập trung cho người mới lẫn vận động viên.",
      nutritionFacts: {
        servingSize: "6.5g (1 muỗng)",
        caffeine: "150mg",
        betaAlanine: "1.6g",
        creatineNitrate: "1g",
        servingsPerContainer: 30,
      },
      imageUrl: "/images/products/c4-original.jpg",
      isFeatured: false,
      variants: {
        create: [
          {
            sku: "C4-ORIG-30-FP",
            flavor: "Fruit Punch",
            weight: "30 Servings",
            originalPrice: 750000,
            salePrice: 650000,
            stock: 22,
            isDefault: true,
          },
          {
            sku: "C4-ORIG-30-IBR",
            flavor: "Icy Blue Razz",
            weight: "30 Servings",
            originalPrice: 750000,
            salePrice: 650000,
            stock: 15,
            isDefault: false,
          },
        ],
      },
    },
  });

  await prisma.product.create({
    data: {
      categoryId: catPreWorkout.id,
      name: "Kevin Levrone Gold EAAmino",
      slug: "kevin-levrone-gold-eaamino",
      brand: "Kevin Levrone",
      subtitle: "9.7g EAA & BCAA · Điện giải trong buổi tập · 30 Servings",
      description:
        "Bổ sung đầy đủ 9 axit amin thiết yếu chống dị hóa cơ bắp trong suốt buổi tập nặng.",
      nutritionFacts: {
        servingSize: "13g (2 muỗng)",
        eaa: "9.7g",
        bcaa: "4.5g",
        electrolytes: "500mg",
        servingsPerContainer: 30,
      },
      imageUrl: "/images/products/gold-eaa.jpg",
      isFeatured: false,
      variants: {
        create: [
          {
            sku: "KL-EAA-390-TROP",
            flavor: "Tropical Punch",
            weight: "390g (30 Servings)",
            originalPrice: 790000,
            salePrice: 690000,
            stock: 16,
            isDefault: true,
          },
        ],
      },
    },
  });

  await prisma.product.create({
    data: {
      categoryId: catCreatine.id,
      name: "OstroVit Creatine Monohydrate 500g",
      slug: "ostrovit-creatine-monohydrate-500g",
      brand: "OstroVit",
      subtitle: "5g Micronized Creatine · Siêu tiết kiệm 100 Servings",
      description:
        "Creatine Monohydrate tinh khiết từ Ba Lan, tối ưu hóa sức mạnh bùng nổ và phục hồi ATP.",
      nutritionFacts: {
        servingSize: "5g (1 muỗng)",
        creatineMonohydrate: "4.6g",
        servingsPerContainer: 100,
      },
      imageUrl: "/images/products/ostrovit-creatine.jpg",
      isFeatured: false,
      variants: {
        create: [
          {
            sku: "OV-CRE-500-UNFL",
            flavor: "Unflavored",
            weight: "500g (100 Servings)",
            originalPrice: 450000,
            salePrice: 380000,
            stock: 28,
            isDefault: true,
          },
        ],
      },
    },
  });

  await prisma.product.create({
    data: {
      categoryId: catCreatine.id,
      name: "Amix Creatine Monohydrate Creapure",
      slug: "amix-creatine-creapure-300g",
      brand: "Amix Nutrition",
      subtitle: "100% Creapure® Đức · Độ tinh khiết 99.99% · 100 Servings",
      description:
        "Chuẩn Creapure® sản xuất tại Đức, hòa tan hoàn toàn không cặn, an toàn tuyệt đối cho dạ dày.",
      nutritionFacts: {
        servingSize: "3g (1 muỗng)",
        creapure: "3000mg",
        servingsPerContainer: 100,
      },
      imageUrl: "/images/products/amix-creapure.jpg",
      isFeatured: false,
      variants: {
        create: [
          {
            sku: "AMX-CRE-300-UNFL",
            flavor: "Unflavored",
            weight: "300g (100 Servings)",
            originalPrice: 620000,
            salePrice: 540000,
            stock: 20,
            isDefault: true,
          },
        ],
      },
    },
  });

  // 7. Sample Orders
  const r1DefaultVariant = prodR1.variants[0];
  const creDefaultVariant = prodCreatine.variants[0];
  const isoDefaultVariant = prodIso100.variants[0];

  await prisma.order.create({
    data: {
      orderCode: "JLY-20261208-001",
      userId: clientCut.id,
      customerName: clientCut.fullName,
      customerPhone: clientCut.phone ?? "0912345678",
      customerEmail: clientCut.email,
      shippingAddress: "128 Nguyễn Thị Minh Khai, Quận 3, TP. Hồ Chí Minh",
      note: "Giao giờ hành chính, gọi trước 15 phút.",
      paymentMethod: PaymentMethod.VIETQR,
      paymentStatus: PaymentStatus.PAID,
      status: OrderStatus.DELIVERED,
      totalAmount:
        (r1DefaultVariant.salePrice ?? r1DefaultVariant.originalPrice) +
        (creDefaultVariant.salePrice ?? creDefaultVariant.originalPrice),
      items: {
        create: [
          {
            productId: prodR1.id,
            variantId: r1DefaultVariant.id,
            productName: prodR1.name,
            variantLabel: `${r1DefaultVariant.flavor} · ${r1DefaultVariant.weight}`,
            unitPrice: r1DefaultVariant.salePrice ?? r1DefaultVariant.originalPrice,
            quantity: 1,
          },
          {
            productId: prodCreatine.id,
            variantId: creDefaultVariant.id,
            productName: prodCreatine.name,
            variantLabel: `${creDefaultVariant.flavor} · ${creDefaultVariant.weight}`,
            unitPrice: creDefaultVariant.salePrice ?? creDefaultVariant.originalPrice,
            quantity: 1,
          },
        ],
      },
    },
  });

  await prisma.order.create({
    data: {
      orderCode: "JLY-20261210-002",
      userId: clientBulk.id,
      customerName: clientBulk.fullName,
      customerPhone: clientBulk.phone ?? "0987654321",
      customerEmail: clientBulk.email,
      shippingAddress: "45 Lê Lợi, Quận Hải Châu, Đà Nẵng",
      note: "Đóng gói kỹ giúp mình.",
      paymentMethod: PaymentMethod.COD,
      paymentStatus: PaymentStatus.UNPAID,
      status: OrderStatus.CONFIRMED,
      totalAmount: isoDefaultVariant.salePrice ?? isoDefaultVariant.originalPrice,
      items: {
        create: [
          {
            productId: prodIso100.id,
            variantId: isoDefaultVariant.id,
            productName: prodIso100.name,
            variantLabel: `${isoDefaultVariant.flavor} · ${isoDefaultVariant.weight}`,
            unitPrice: isoDefaultVariant.salePrice ?? isoDefaultVariant.originalPrice,
            quantity: 1,
          },
        ],
      },
    },
  });

  // 8. Achievements (Competition History & Natural Bodybuilding Credibility)
  await prisma.achievement.createMany({
    data: [
      {
        title: "Top 1 Men's Bodybuilding Junior",
        competition: "National Natural Bodybuilding Championship",
        category: "Men's Bodybuilding Junior",
        rank: "Quán quân (Top 1)",
        year: 2024,
        location: "TP. Hồ Chí Minh, Việt Nam",
        description:
          "Giành ngôi vị Quán quân hạng mục Men's Bodybuilding Junior với tỷ lệ mỡ sân khấu dưới 6%, giữ trọn khối cơ nạc bằng phương pháp tập luyện và dinh dưỡng tự nhiên 100%.",
        imageUrl: "/images/achievements/stage-top1-junior.svg",
        isFeatured: true,
        sortOrder: 1,
      },
      {
        title: "Top 2 Open Bantamweight",
        competition: "Global Classic / NPC Natural International",
        category: "Men's Bodybuilding Open Bantamweight",
        rank: "Á quân (Top 2)",
        year: 2025,
        location: "International Stage",
        description:
          "Đạt vị trí Top 2 chung cuộc hạng cân Open Bantamweight tại đấu trường quốc tế Global Classic / NPC Natural trước các đối thủ dày dạn kinh nghiệm khu vực.",
        imageUrl: "/images/achievements/stage-top2-bantamweight.svg",
        isFeatured: true,
        sortOrder: 2,
      },
      {
        title: ">5 Năm Tập Luyện & Coaching Tự Nhiên",
        competition: "Natural Bodybuilding Philosophy",
        category: "Evidence-Based Natural Coaching",
        rank: "5+ Năm Natural",
        year: 2026,
        location: "JELYOS COACHING",
        description:
          "Hơn 5 năm nghiên cứu thực nghiệm về Biomechanics, Hypertrophy và tối ưu dinh dưỡng không chất cấm (100% Natural), đồng hành cùng hơn 150 học viên thay đổi hình thể.",
        imageUrl: "/images/achievements/natural-athlete.svg",
        isFeatured: true,
        sortOrder: 3,
      },
    ],
  });

  // 9. Testimonials (Before / After Transformations)
  await prisma.testimonial.createMany({
    data: [
      {
        clientName: "Nguyễn Hoàng Minh",
        programTitle: "Giảm cân - Giảm mỡ (Cutting / Fat Loss)",
        durationWeeks: 12,
        startWeight: 86.0,
        endWeight: 73.5,
        bodyFatChange: "24% → 11.5% Body Fat",
        quote:
          "Trước khi theo Coach Nguyễn Trung Hậu mình ăn kiêng cực đoan nên hay kiệt sức. Với lịch tập 4 buổi và thực đơn linh hoạt của Jelyos, mình giảm 12.5kg mà tạ Bench Press vẫn tăng đều.",
        beforeImageUrl: "/images/transformations/minh-before.jpg",
        afterImageUrl: "/images/transformations/minh-after.jpg",
        rating: 5,
        isFeatured: true,
      },
      {
        clientName: "Lê Quốc Bảo",
        programTitle: "Tăng cân - Tăng cơ (Lean Bulk)",
        durationWeeks: 16,
        startWeight: 59.5,
        endWeight: 69.0,
        bodyFatChange: "12% → 13.5% (Tăng +9.5kg cơ nạc)",
        quote:
          "Từng nghĩ tạng người gầy kinh niên không thể lên cơ đẹp. Coach Hậu chỉnh từng góc độ kéo lưng, đẩy ngực và tính Macro chuẩn từng gram giúp mình lột xác hoàn toàn.",
        beforeImageUrl: "/images/transformations/bao-before.jpg",
        afterImageUrl: "/images/transformations/bao-after.jpg",
        rating: 5,
        isFeatured: true,
      },
      {
        clientName: "Phạm Tuấn Kiệt",
        programTitle: "Coaching Thi Đấu Chuyên Nghiệp (Contest Prep)",
        durationWeeks: 16,
        startWeight: 77.0,
        endWeight: 66.5,
        bodyFatChange: "16% → 5.8% Stage Condition",
        quote:
          "Chiến lược Peak Week và sửa Posing của anh Hậu thực sự ở đẳng cấp thi đấu. Mình bước lên sân khấu lần đầu tiên với trạng thái sắc nét nhất và lọt Top 3 hạng cân Men's Physique.",
        beforeImageUrl: "/images/transformations/kiet-before.jpg",
        afterImageUrl: "/images/transformations/kiet-after.jpg",
        rating: 5,
        isFeatured: true,
      },
    ],
  });

  console.log("Seeding completed successfully!");
}

main()
  .catch((error) => {
    console.error("Seed error:", error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
