export type PhysiqueModerationStatus =
  | "approved"
  | "rejected_nsfw"
  | "rejected_non_human"
  | "rejected_low_quality";

export interface MuscleGroupAssessment {
  name: string;
  score: number; // 1..10
  level: "Nổi bật" | "Cân đối" | "Cần ưu tiên";
  note: string;
}

export interface PhysiqueAnalysisReport {
  overallScore: number; // 0..100
  estimatedBodyFat: string; // e.g. "13% – 15%"
  bodyFatMidpoint: number; // 5..40
  frameType: string;
  summary: string;
  muscleGroups: MuscleGroupAssessment[];
  strengths: string[];
  priorities: string[];
  recommendedPhase: string;
  recommendedPackageSlug: "lean-bulk" | "cutting-fat-loss" | "contest-prep-posing";
  recommendedReason: string;
  nutritionGuidance: string;
  trainingFocus: string[];
}

export interface PhysiqueAnalyzeResponse {
  status: PhysiqueModerationStatus;
  title: string;
  reason?: string;
  guidelines?: string[];
  report?: PhysiqueAnalysisReport;
  model?: string;
}
