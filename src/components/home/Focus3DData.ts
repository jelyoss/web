export type FocusStageId = "focus-arms" | "focus-back" | "focus-core" | "focus-legs";

export interface FocusStageMetric {
  label: string;
  value: string;
}

export interface FocusStageConfig {
  id: FocusStageId;
  stageIndex: 1 | 2 | 3 | 4;
  code: string;
  shortLabel: string;
  pillSide: "left" | "right";
  badge: string;
  titleMain: string;
  titleLight: string;
  description: string;
  metrics?: FocusStageMetric[];
  ctaType?: "tdee" | "coaching";
  /** Local-space 3D anchor point on the statue (in modelGroupRef space) */
  anchor3D: [number, number, number];
  /** Fallback 2D viewport percentages [x%, y%] before WebGL projection settles */
  fallback2D: [number, number];
}

export const FOCUS_STAGES: FocusStageConfig[] = [
  {
    id: "focus-arms",
    stageIndex: 1,
    code: "01",
    shortLabel: "Bắp tay",
    pillSide: "left",
    badge: "FOCUS 01 · HYPERTROPHY PRECISION",
    titleMain: "TỐI ƯU BẮP TAY &",
    titleLight: "CẦU VAI V-TAPER",
    description:
      "Mọi bài tập trong giáo án Jelyos đều được lập trình theo lực căng cơ học (Mechanical Tension) và đường kháng lực chuẩn giải phẫu — tập trung cô lập cầu vai 3 bó và đỉnh bắp tay trước để tạo độ tách nét sắc sảo ngay cả khi hoàn toàn tự nhiên.",
    metrics: [
      { label: "Biên độ tăng tải", value: "RIR 0–2 · Chuẩn Form" },
      { label: "Chấm kỹ thuật", value: "Video 1-1 Hàng Tuần" },
    ],
    anchor3D: [-0.33, 0.56, 0.08],
    fallback2D: [39, 49],
  },
  {
    id: "focus-back",
    stageIndex: 2,
    code: "02",
    shortLabel: "Lưng & Xô",
    pillSide: "right",
    badge: "FOCUS 02 · POSTERIOR DENSITY",
    titleMain: "ĐỘ DÀY LƯNG &",
    titleLight: "ĐỘ RỘNG XÔ V-TAPER",
    description:
      "Hệ thống bài kéo đa góc (Vertical & Horizontal Pull) tối ưu từng bó cơ Xô (Lats), Cầu vai sau và Dựng sống — tạo phom lưng chữ V mở rộng và độ dày cơ lưng 3D chuẩn sân khấu Natural Bodybuilding.",
    metrics: [
      { label: "Phân bổ góc kéo", value: "Độ rộng Xô + Độ dày" },
      { label: "Kiểm soát bả vai", value: "Full ROM · 0 Đung Đưa" },
    ],
    anchor3D: [-0.19, 0.52, -0.14],
    fallback2D: [58, 49],
  },
  {
    id: "focus-core",
    stageIndex: 3,
    code: "03",
    shortLabel: "Cơ bụng",
    pillSide: "left",
    badge: "FOCUS 03 · CORE & CONDITIONING",
    titleMain: "CƠ BỤNG SẮC NÉT &",
    titleLight: "TỶ LỆ CÂN ĐỐI",
    description:
      "Độ khô nét vùng cơ bụng và vòng eo gọn gàng đến từ chiến lược kiểm soát thâm hụt Calo thông minh kết hợp nạp 2.0–2.2g Protein/kg — giữ tối đa cơ nạc, loại bỏ mỡ dưới da và tuyệt đối không cắt ăn cực đoan.",
    ctaType: "tdee",
    anchor3D: [-0.03, 0.22, 0.16],
    fallback2D: [49, 50],
  },
  {
    id: "focus-legs",
    stageIndex: 4,
    code: "04",
    shortLabel: "Cơ chân",
    pillSide: "right",
    badge: "FOCUS 04 · LOWER BODY BALANCE",
    titleMain: "ĐÙI QUADS SẮC NÉT &",
    titleLight: "BẮP CHÂN CÂN ĐỐI",
    description:
      "Lập trình lực căng đỉnh cho Đùi trước (Quads), Đùi sau (Hamstrings) và Bắp chân với biên độ gập gối an toàn — hoàn thiện tỷ lệ tổng thể đối xứng từ cầu vai xuống chân, vững chắc chuẩn thi đấu.",
    metrics: [
      { label: "Tỷ lệ thân dưới", value: "Quads · Hams · Calves" },
      { label: "An toàn khớp gối", value: "Chuẩn Biomechanics" },
    ],
    ctaType: "coaching",
    anchor3D: [0.15, -0.44, 0.14],
    fallback2D: [55, 52],
  },
];

export const FOCUS_STAGE_IDS: FocusStageId[] = FOCUS_STAGES.map((s) => s.id);
