import React from "react";
import type { Metadata } from "next";
import { OpenGymShowcaseClient } from "@/components/app/OpenGymShowcaseClient";
import { Footer } from "@/components/home/Footer";

export const metadata: Metadata = {
  title: "Ứng dụng OpenGym · Khuyên dùng bởi Jelyos Coaching",
  description:
    "OpenGym — Ứng dụng ghi chép & tối ưu buổi tập 100% mã nguồn mở trên GitHub khuyên dùng bởi Coach Nguyễn Trung Hậu: Muscle Heatmap, chấm 0–2 RIR, 5.632 bài tập và đồng bộ Đồng hồ Wear OS.",
  openGraph: {
    title: "OpenGym × JELYOS COACHING | Ứng dụng ghi chép buổi tập Open-Source",
    description:
      "Theo dõi bản đồ nhiệt nhóm cơ, cường độ RIR, tự động tăng tạ và đồng bộ Đồng hồ Wear OS — hoàn toàn miễn phí.",
    locale: "vi_VN",
    type: "website",
  },
};

export default function AppShowcasePage() {
  return (
    <div className="min-h-screen" style={{ backgroundColor: "var(--og-bg)" }}>
      <OpenGymShowcaseClient />
      <Footer />
    </div>
  );
}
