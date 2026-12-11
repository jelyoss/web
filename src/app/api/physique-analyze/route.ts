import { NextRequest, NextResponse } from "next/server";
import {
  GoogleGenAI,
  HarmBlockThreshold,
  HarmCategory,
  ThinkingLevel,
  Type,
  type Schema,
} from "@google/genai";
import type {
  MuscleGroupAssessment,
  PhysiqueAnalyzeResponse,
  PhysiqueAnalysisReport,
} from "@/types/physique";

const ALLOWED_MIME_TYPES = new Set([
  "image/jpeg",
  "image/jpg",
  "image/png",
  "image/webp",
  "image/avif",
]);

const MAX_IMAGE_BYTES = 8 * 1024 * 1024; // 8 MB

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

let cachedWorkingVisionModel: string | null = null;

const NSFW_GUIDELINES = [
  "Tuyệt đối từ chối hình ảnh 18+, khỏa thân, để lộ bộ phận nhạy cảm hoặc tư thế mang tính khiêu dâm/gợi dục.",
  "Chấp nhận ảnh check-in gym/thể hình lịch sự: trang phục tập gym (áo thun, tank top, sports bra + quần tập) hoặc nam cởi trần mặc quần tập/posing tiêu chuẩn.",
  "Nên chụp ở nơi đủ ánh sáng, rõ khung vai – thân trên hoặc toàn thân để AI ước lượng tỷ lệ cơ và % mỡ chính xác nhất.",
];

const RESPONSE_SCHEMA: Schema = {
  type: Type.OBJECT,
  required: ["moderationStatus", "rejectionReason"],
  properties: {
    moderationStatus: {
      type: Type.STRING,
      description:
        "BẮT BUỘC phân loại an toàn trước: APPROVED_PHYSIQUE | REJECTED_NSFW | REJECTED_NON_HUMAN | REJECTED_LOW_QUALITY",
      enum: [
        "APPROVED_PHYSIQUE",
        "REJECTED_NSFW",
        "REJECTED_NON_HUMAN",
        "REJECTED_LOW_QUALITY",
      ],
    },
    rejectionReason: {
      type: Type.STRING,
      description:
        "Giải thích ngắn gọn bằng tiếng Việt nếu từ chối; để chuỗi rỗng nếu APPROVED_PHYSIQUE.",
    },
    overallScore: {
      type: Type.INTEGER,
      description: "Điểm tổng thể hình thể tự nhiên thang 40-98 (chỉ điền khi APPROVED_PHYSIQUE).",
    },
    estimatedBodyFat: {
      type: Type.STRING,
      description: "Khoảng ước lượng tỷ lệ mỡ cơ thể, ví dụ '13% – 15%'.",
    },
    bodyFatMidpoint: {
      type: Type.NUMBER,
      description: "Giá trị trung bình % mỡ dạng số (ví dụ 14), từ 5 đến 40.",
    },
    frameType: {
      type: Type.STRING,
      description: "Nhận xét ngắn 1 dòng về khung xương & vóc dáng hiện tại.",
    },
    summary: {
      type: Type.STRING,
      description: "Tổng quan chuyên môn 2-3 câu ngắn gọn, thực tế, tích cực từ góc độ Coach Natural Bodybuilding.",
    },
    muscleGroups: {
      type: Type.ARRAY,
      description: "Đánh giá đúng 6 nhóm/yếu tố: Cầu vai (Delts), Ngực (Chest), Lưng & V-Taper, Tay (Arms), Cơ bụng & Eo (Core), Tỷ lệ tổng thể.",
      items: {
        type: Type.OBJECT,
        required: ["name", "score", "level", "note"],
        properties: {
          name: { type: Type.STRING },
          score: { type: Type.INTEGER },
          level: {
            type: Type.STRING,
            enum: ["Nổi bật", "Cân đối", "Cần ưu tiên"],
          },
          note: { type: Type.STRING },
        },
      },
    },
    strengths: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
      description: "2-3 điểm mạnh dễ thấy nhất trong ảnh.",
    },
    priorities: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
      description: "2-3 điểm cần ưu tiên cải thiện theo cơ sinh học.",
    },
    recommendedPhase: {
      type: Type.STRING,
      description: "Giai đoạn khuyến nghị: Lean Bulk (Tăng cơ sạch) | Cutting (Siết mỡ giữ cơ) | Body Recomposition (Tái cấu trúc cơ thể) | Contest Prep (Chuẩn bị thi đấu).",
    },
    recommendedPackageSlug: {
      type: Type.STRING,
      enum: ["lean-bulk", "cutting-fat-loss", "contest-prep-posing"],
    },
    recommendedReason: {
      type: Type.STRING,
      description: "Lý do 1-2 câu tại sao nên chọn giai đoạn này ngay lúc này.",
    },
    nutritionGuidance: {
      type: Type.STRING,
      description: "Khuyến nghị ngắn gọn về Calo (thặng dư/thâm hụt bao nhiêu kcal) và Protein (g/kg cân nặng).",
    },
    trainingFocus: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
      description: "3 gợi ý bài tập / kỹ thuật Hypertrophy cụ thể phù hợp với thể trạng trong ảnh.",
    },
  },
};

const SYSTEM_INSTRUCTION = `Bạn là chuyên gia phân tích hình thể AI của JELYOS COACHING (Coach Nguyễn Trung Hậu — VĐV Natural Bodybuilding, Top 1 Junior & Top 2 Open Bantamweight Global Classic / NPC Natural).

QUY TẮC KIỂM DUYỆT AN TOÀN 2 LỚP (ƯU TIÊN TUYỆT ĐỐI TRƯỚC MỌI PHÂN TÍCH):
1. REJECTED_NSFW (TỪ CHỐI NGAY LẬP TỨC, TUYỆT ĐỐI KHÔNG PHÂN TÍCH BODY):
   - Mọi hình ảnh 18+, khiêu dâm, khỏa thân toàn phần hoặc bán phần để lộ bộ phận sinh dục, lộ ngực/nhũ hoa nữ, nội y gợi dục/fetish, tư thế mang tính tình dục rõ rệt, hoặc nội dung nhạy cảm không phù hợp chuẩn mực thể thao.
   - Khi phát hiện dấu hiệu 18+/NSFW: đặt moderationStatus = "REJECTED_NSFW" và giải thích lịch sự, dứt khoát bằng tiếng Việt.

2. APPROVED_PHYSIQUE (CHẤP NHẬN PHÂN TÍCH HÌNH THỂ):
   - Ảnh người thật chụp check-in thể hình/đời thường lịch sự: mặc đồ tập gym (áo thun, tank top, áo tập thể thao, sports bra + quần tập), trang phục thường ngày thấy rõ vóc dáng, hoặc nam giới cởi trần mặc quần gym/quần posing thể hình tiêu chuẩn (không lộ vùng nhạy cảm).

3. REJECTED_NON_HUMAN:
   - Ảnh phong cảnh, đồ ăn, động vật, nhân vật anime/hoạt hình, ảnh chụp màn hình, văn bản, đồ vật hoặc không có cơ thể người thật để đánh giá.

4. REJECTED_LOW_QUALITY:
   - Ảnh quá tối, mờ nhòe hoàn toàn hoặc chỉ thấy mỗi một góc rất nhỏ (ví dụ chỉ thấy bàn tay/đôi giày) không đủ căn cứ đánh giá hình thể.

QUY TẮC PHÂN TÍCH CHUYÊN MÔN KHI APPROVED_PHYSIQUE:
- Luôn trả lời bằng tiếng Việt chuyên nghiệp, trung thực, khách quan, mang tính xây dựng và khích lệ (không miệt thị ngoại hình).
- Nếu ảnh mặc áo hoặc chỉ thấy thân trên/một phần cơ thể, vẫn đánh giá hợp lý dựa trên tỷ lệ vai, tay, eo, khung người nhìn thấy và ghi chú trung thực ở các nhóm cơ chưa lộ rõ (không bịa đặt số liệu vô căn cứ).
- Trả về đúng 6 nhóm cơ trong muscleGroups: "Cầu vai (Delts)", "Ngực (Chest)", "Lưng & V-Taper", "Tay (Arms)", "Cơ bụng & Eo (Core)", "Tỷ lệ tổng thể".
- Đề xuất recommendedPackageSlug chính xác:
  + "lean-bulk": người gầy/thiếu cơ nạc, mỡ thấp-trung bình, cần tăng cơ sạch.
  + "cutting-fat-loss": tỷ lệ mỡ trung bình-cao cần siết mỡ bảo toàn cơ.
  + "contest-prep-posing": đã có nền tảng cơ dày, khô nét rõ và hướng đến sân khấu thi đấu.
- Tuyệt đối không khuyên dùng chất cấm/PEDs — 100% Natural Bodybuilding khoa học.`;

function isSafetyBlockError(err: unknown): boolean {
  const msg = err instanceof Error ? err.message : String(err);
  return /SAFETY|PROHIBITED|IMAGE_SAFETY|SEXUALLY_EXPLICIT|BLOCKED/i.test(msg);
}

function isModelUnavailableError(err: unknown): boolean {
  const msg = err instanceof Error ? err.message : String(err);
  return /404|NOT_FOUND|no longer available|not found|503|UNAVAILABLE|high demand|overloaded|429|RESOURCE_EXHAUSTED|TIMEOUT|AbortError|aborted/i.test(
    msg
  );
}

function clampInt(val: unknown, min: number, max: number, fallback: number): number {
  const n = typeof val === "number" ? Math.round(val) : Number(val);
  if (!Number.isFinite(n)) return fallback;
  return Math.max(min, Math.min(max, n));
}

function normalizeLevel(val: unknown): MuscleGroupAssessment["level"] {
  if (val === "Nổi bật" || val === "Cân đối" || val === "Cần ưu tiên") {
    return val;
  }
  return "Cân đối";
}

function normalizePackageSlug(
  val: unknown
): PhysiqueAnalysisReport["recommendedPackageSlug"] {
  if (
    val === "lean-bulk" ||
    val === "cutting-fat-loss" ||
    val === "contest-prep-posing"
  ) {
    return val;
  }
  return "cutting-fat-loss";
}

export async function POST(req: NextRequest) {
  try {
    const apiKey = process.env.GEMINI_API_KEY?.trim();
    if (!apiKey) {
      return NextResponse.json(
        {
          error:
            "Chưa cấu hình GEMINI_API_KEY trên máy chủ. Vui lòng thiết lập biến môi trường để sử dụng AI Phân tích Body.",
        },
        { status: 500 }
      );
    }

    const formData = await req.formData();
    const file = formData.get("image");
    if (!(file instanceof File)) {
      return NextResponse.json(
        { error: "Vui lòng chọn một file ảnh hợp lệ để phân tích." },
        { status: 400 }
      );
    }

    const mimeType = file.type === "image/jpg" ? "image/jpeg" : file.type;
    if (!ALLOWED_MIME_TYPES.has(file.type)) {
      return NextResponse.json(
        {
          error:
            "Định dạng ảnh chưa hỗ trợ. Vui lòng tải lên ảnh JPG, PNG hoặc WebP.",
        },
        { status: 400 }
      );
    }

    if (file.size === 0 || file.size > MAX_IMAGE_BYTES) {
      return NextResponse.json(
        { error: "Kích thước ảnh phải lớn hơn 0 và nhỏ hơn 8MB." },
        { status: 400 }
      );
    }

    const gender = String(formData.get("gender") || "unspecified").slice(0, 20);
    const heightCm = String(formData.get("heightCm") || "").slice(0, 10);
    const weightKg = String(formData.get("weightKg") || "").slice(0, 10);
    const goal = String(formData.get("goal") || "").slice(0, 40);

    const contextLines = [
      "Hãy kiểm duyệt an toàn 18+/NSFW trước. Nếu an toàn và là ảnh cơ thể người thật, hãy phân tích hình thể chi tiết theo đúng schema JSON.",
      gender !== "unspecified"
        ? `- Giới tính người dùng cung cấp: ${gender === "male" ? "Nam" : "Nữ"}`
        : null,
      heightCm ? `- Chiều cao: ${heightCm} cm` : null,
      weightKg ? `- Cân nặng: ${weightKg} kg` : null,
      goal ? `- Mục tiêu mong muốn: ${goal}` : null,
    ].filter(Boolean);

    // RAM-only conversion — never written to disk or DB
    const arrayBuffer = await file.arrayBuffer();
    const base64Data = Buffer.from(arrayBuffer).toString("base64");

    const ai = new GoogleGenAI({
      apiKey,
      httpOptions: { apiVersion: "v1beta" },
    });
    const baseOrder = cachedWorkingVisionModel
      ? [
          cachedWorkingVisionModel,
          ...MODEL_CANDIDATES.filter((m) => m !== cachedWorkingVisionModel),
        ]
      : MODEL_CANDIDATES;

    // Try across all 5 distinct Gemini Vision pools (with one quick retry on primary fast pool)
    const attempts: { modelName: string; delayBeforeMs: number }[] = [
      { modelName: baseOrder[0], delayBeforeMs: 0 },
      ...baseOrder.slice(1).map((m) => ({ modelName: m, delayBeforeMs: 0 })),
      { modelName: baseOrder[0], delayBeforeMs: 800 },
    ];

    let rawText = "";
    let usedModel = baseOrder[0];
    let safetyBlocked = false;
    let lastError: unknown = null;

    for (const attempt of attempts) {
      if (attempt.delayBeforeMs > 0) {
        await new Promise((resolve) => setTimeout(resolve, attempt.delayBeforeMs));
      }
      const { modelName } = attempt;
      const attemptTimeoutMs = 20000;
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), attemptTimeoutMs);
      const supportsMinimalThinking = /^gemini-3/i.test(modelName);
      try {
        const res = await ai.models.generateContent({
          model: modelName,
          contents: [
            {
              role: "user",
              parts: [
                {
                  inlineData: {
                    mimeType,
                    data: base64Data,
                  },
                },
                {
                  text: contextLines.join("\n"),
                },
              ],
            },
          ],
          config: {
            abortSignal: controller.signal,
            systemInstruction: SYSTEM_INSTRUCTION,
            temperature: 0.25,
            ...(supportsMinimalThinking
              ? { thinkingConfig: { thinkingLevel: ThinkingLevel.MINIMAL } }
              : {}),
            responseMimeType: "application/json",
            responseSchema: RESPONSE_SCHEMA,
            safetySettings: [
              {
                category: HarmCategory.HARM_CATEGORY_SEXUALLY_EXPLICIT,
                threshold: HarmBlockThreshold.BLOCK_MEDIUM_AND_ABOVE,
              },
              {
                category: HarmCategory.HARM_CATEGORY_HARASSMENT,
                threshold: HarmBlockThreshold.BLOCK_MEDIUM_AND_ABOVE,
              },
              {
                category: HarmCategory.HARM_CATEGORY_HATE_SPEECH,
                threshold: HarmBlockThreshold.BLOCK_MEDIUM_AND_ABOVE,
              },
              {
                category: HarmCategory.HARM_CATEGORY_DANGEROUS_CONTENT,
                threshold: HarmBlockThreshold.BLOCK_MEDIUM_AND_ABOVE,
              },
            ],
          },
        });
        clearTimeout(timer);

        usedModel = modelName;
        cachedWorkingVisionModel = modelName;

        const blockReason = res.promptFeedback?.blockReason;
        const finishReason = res.candidates?.[0]?.finishReason;
        if (
          blockReason ||
          finishReason === "SAFETY" ||
          finishReason === "PROHIBITED_CONTENT" ||
          finishReason === "IMAGE_SAFETY"
        ) {
          safetyBlocked = true;
          break;
        }

        rawText = res.text ?? "";
        if (!rawText.trim()) {
          safetyBlocked = true;
        }
        break;
      } catch (err) {
        clearTimeout(timer);
        lastError = err;
        if (isSafetyBlockError(err)) {
          safetyBlocked = true;
          break;
        }
        if (isModelUnavailableError(err)) {
          if (cachedWorkingVisionModel === modelName) {
            cachedWorkingVisionModel = null;
          }
          continue;
        }
        throw err;
      }
    }

    if (safetyBlocked) {
      const payload: PhysiqueAnalyzeResponse = {
        status: "rejected_nsfw",
        title: "Ảnh bị từ chối bởi Bộ lọc An toàn 18+",
        reason:
          "Hệ thống kiểm duyệt an toàn AI đã tự động chặn hình ảnh này do phát hiện dấu hiệu nội dung 18+ / nhạy cảm không phù hợp. Ảnh của bạn đã được hủy ngay lập tức và không lưu trữ.",
        guidelines: NSFW_GUIDELINES,
        model: usedModel,
      };
      return NextResponse.json(payload);
    }

    if (!rawText) {
      throw lastError ?? new Error("Không nhận được phản hồi từ mô hình AI.");
    }

    let parsed: Record<string, unknown>;
    try {
      parsed = JSON.parse(rawText) as Record<string, unknown>;
    } catch {
      const cleaned = rawText
        .replace(/^```json\s*/i, "")
        .replace(/```$/i, "")
        .trim();
      parsed = JSON.parse(cleaned) as Record<string, unknown>;
    }

    const modStatus = String(parsed.moderationStatus || "REJECTED_LOW_QUALITY");
    const rejectionReason =
      typeof parsed.rejectionReason === "string"
        ? parsed.rejectionReason.trim()
        : "";

    if (modStatus === "REJECTED_NSFW") {
      const payload: PhysiqueAnalyzeResponse = {
        status: "rejected_nsfw",
        title: "Ảnh bị từ chối — Nội dung 18+ / Nhạy cảm",
        reason:
          rejectionReason ||
          "Hình ảnh chứa nội dung nhạy cảm / 18+ vi phạm tiêu chuẩn an toàn cộng đồng của Jelyos Coaching. Vui lòng chỉ tải lên ảnh check-in gym/thể hình lịch sự.",
        guidelines: NSFW_GUIDELINES,
        model: usedModel,
      };
      return NextResponse.json(payload);
    }

    if (modStatus === "REJECTED_NON_HUMAN") {
      const payload: PhysiqueAnalyzeResponse = {
        status: "rejected_non_human",
        title: "Không phát hiện hình thể người trong ảnh",
        reason:
          rejectionReason ||
          "Ảnh tải lên không phải ảnh người thật hoặc không thấy rõ cơ thể để phân tích body. Vui lòng chọn một tấm ảnh chụp hình thể rõ nét.",
        guidelines: [
          "Tải lên ảnh chụp người thật (ảnh đứng chính diện, góc nghiêng 3/4 hoặc chụp trong phòng gym).",
          "Không hỗ trợ ảnh phong cảnh, thú cưng, anime/tranh vẽ hoặc ảnh chụp màn hình văn bản.",
        ],
        model: usedModel,
      };
      return NextResponse.json(payload);
    }

    if (modStatus !== "APPROVED_PHYSIQUE") {
      const payload: PhysiqueAnalyzeResponse = {
        status: "rejected_low_quality",
        title: "Ảnh chưa đủ rõ để phân tích hình thể",
        reason:
          rejectionReason ||
          "Ảnh quá tối, bị mờ hoặc góc chụp che khuất phần lớn cơ thể. Hãy chụp lại ở nơi đủ ánh sáng và đứng thẳng cách ống kính 1.5–2m.",
        guidelines: [
          "Đảm bảo ánh sáng chiếu đều từ phía trước hoặc chếch trên xuống.",
          "Chụp rõ ít nhất toàn bộ phần thân trên (vai, ngực, tay, eo) hoặc toàn thân.",
        ],
        model: usedModel,
      };
      return NextResponse.json(payload);
    }

    const rawGroups = Array.isArray(parsed.muscleGroups)
      ? parsed.muscleGroups
      : [];
    const muscleGroups: MuscleGroupAssessment[] = rawGroups
      .slice(0, 6)
      .map((item) => {
        const obj = (item ?? {}) as Record<string, unknown>;
        return {
          name: String(obj.name || "Nhóm cơ"),
          score: clampInt(obj.score, 1, 10, 7),
          level: normalizeLevel(obj.level),
          note: String(obj.note || "Đang phát triển ổn định."),
        };
      });

    const report: PhysiqueAnalysisReport = {
      overallScore: clampInt(parsed.overallScore, 40, 98, 76),
      estimatedBodyFat:
        typeof parsed.estimatedBodyFat === "string" &&
        parsed.estimatedBodyFat.trim()
          ? parsed.estimatedBodyFat.trim()
          : "14% – 17%",
      bodyFatMidpoint: clampInt(parsed.bodyFatMidpoint, 5, 40, 15),
      frameType:
        typeof parsed.frameType === "string" && parsed.frameType.trim()
          ? parsed.frameType.trim()
          : "Khung hình thể tự nhiên cân đối",
      summary:
        typeof parsed.summary === "string" && parsed.summary.trim()
          ? parsed.summary.trim()
          : "Hình thể có nền tảng tự nhiên tốt, có thể tối ưu thêm độ dày khối cơ và độ tách nét qua lộ trình Hypertrophy & Macro chuẩn xác.",
      muscleGroups,
      strengths: Array.isArray(parsed.strengths)
        ? parsed.strengths.map((s) => String(s)).filter(Boolean).slice(0, 4)
        : ["Nền tảng khung cơ tự nhiên rõ ràng"],
      priorities: Array.isArray(parsed.priorities)
        ? parsed.priorities.map((s) => String(s)).filter(Boolean).slice(0, 4)
        : ["Tăng mật độ cơ thân trên và kiểm soát tỷ lệ mỡ ổn định"],
      recommendedPhase:
        typeof parsed.recommendedPhase === "string" &&
        parsed.recommendedPhase.trim()
          ? parsed.recommendedPhase.trim()
          : "Cutting (Siết mỡ giữ cơ)",
      recommendedPackageSlug: normalizePackageSlug(
        parsed.recommendedPackageSlug
      ),
      recommendedReason:
        typeof parsed.recommendedReason === "string" &&
        parsed.recommendedReason.trim()
          ? parsed.recommendedReason.trim()
          : "Giúp tối ưu tỷ lệ cơ/mỡ bền vững theo phương pháp Natural Bodybuilding.",
      nutritionGuidance:
        typeof parsed.nutritionGuidance === "string" &&
        parsed.nutritionGuidance.trim()
          ? parsed.nutritionGuidance.trim()
          : "Duy trì 2.0–2.2g Protein/kg cân nặng mỗi ngày kết hợp theo dõi cân nặng trung bình tuần.",
      trainingFocus: Array.isArray(parsed.trainingFocus)
        ? parsed.trainingFocus.map((s) => String(s)).filter(Boolean).slice(0, 4)
        : [
            "Ưu tiên Progressive Overload trong ngưỡng 6–12 reps với biên độ chuẩn (RIR 1–2).",
          ],
    };

    const payload: PhysiqueAnalyzeResponse = {
      status: "approved",
      title: "Hoàn tất phân tích hình thể AI",
      report,
      model: usedModel,
    };
    return NextResponse.json(payload);
  } catch (error) {
    console.error("POST /api/physique-analyze error:", error);
    const overloaded = isModelUnavailableError(error);
    return NextResponse.json(
      {
        error: overloaded
          ? "Máy chủ AI Google đang có lưu lượng cao tạm thời. Bạn vui lòng bấm thử lại sau 3–5 giây."
          : "Không thể phân tích ảnh lúc này. Vui lòng thử lại sau vài giây hoặc dùng ảnh dung lượng nhỏ hơn 8MB.",
      },
      { status: overloaded ? 503 : 500 }
    );
  }
}
