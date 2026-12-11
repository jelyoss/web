"use client";

import React, { useState } from "react";
import { ChevronDown, HelpCircle } from "lucide-react";
import { AnimatePresence, motion } from "framer-motion";
import {
  MaskedHeadlineReveal,
  ScrambleText,
  SPRING_SNAPPY,
  WordRoll,
  useTactileMotion,
} from "@/components/motion";

const FAQ_ITEMS = [
  {
    q: "Người mới bắt đầu tập gym chưa biết kỹ thuật có đăng ký Coaching 1-1 được không?",
    a: "Hoàn toàn được. Giáo án được thiết kế riêng từ nền tảng cơ bản nhất (tư thế cột sống, nhịp thở, cảm nhận cơ và lộ trình tăng tạ an toàn). Mỗi tuần bạn chỉ cần quay video các bài tập chính để Coach Nguyễn Trung Hậu sửa form chi tiết từng góc độ.",
  },
  {
    q: "Coaching Online sẽ theo dõi và check-in tiến độ như thế nào?",
    a: "Mỗi Chủ Nhật hàng tuần bạn sẽ gửi ảnh check-in, cân nặng trung bình tuần và video kỹ thuật các bài tập trọng điểm. Coach sẽ phản hồi trực tiếp, điều chỉnh lại lượng Calo/Macro, số set tập hoặc cardio để cơ thể tiến bộ đều đặn mà không bị chững cân.",
  },
  {
    q: "Tôi có bắt buộc phải mua hoặc dùng thực phẩm bổ sung (Whey, Creatine) không?",
    a: "Không bắt buộc. Nền tảng của Natural Bodybuilding luôn đến từ thực phẩm tự nhiên (thịt, cá, trứng, cơm, rau củ) đủ Protein và giấc ngủ. Whey Protein hay Creatine chỉ là công cụ hỗ trợ tiện lợi nếu bạn bận rộn không kịp nấu ăn hoặc muốn tối ưu thêm hiệu suất tập.",
  },
  {
    q: "Theo phương pháp 100% Natural thì bao lâu sẽ thấy rõ sự thay đổi?",
    a: "Trong 4 tuần đầu bạn sẽ thấy rõ sức mạnh tạ tăng, vòng eo gọn lại hoặc cơ bắp căng hơn. Sau trọn vẹn 12 tuần tuân thủ đúng giáo án và Macro, sự khác biệt về tỷ lệ mỡ và đường nét cơ bắp sẽ rất rõ ràng mà vẫn giữ được sức khỏe và nội tiết tự nhiên.",
  },
  {
    q: "Tính năng AI Phân tích Body qua ảnh có lưu trữ ảnh của tôi không?",
    a: "Không. Hình ảnh bạn tải lên chỉ được gửi tạm thời trên bộ nhớ RAM tới hệ thống Gemini Vision để kiểm duyệt an toàn (tự động từ chối ảnh 18+/nhạy cảm) và trả về báo cáo phân tích ngay lập tức — tuyệt đối không lưu trên ổ đĩa hay cơ sở dữ liệu.",
  },
  {
    q: "Cách thức đăng ký gói Coaching và thanh toán như thế nào?",
    a: "Bạn chỉ cần bấm nút 'Đăng ký Coaching 1-1' ngay trên trang, chọn gói 12 tuần hoặc 16 tuần phù hợp và điền thông tin cơ bản. Coach Nguyễn Trung Hậu sẽ trực tiếp liên hệ trao đổi mục tiêu trước khi bắt đầu lên giáo án cá nhân hóa.",
  },
];

export function FaqSection() {
  const { reduced } = useTactileMotion();
  const [openIdx, setOpenIdx] = useState<number | null>(0);

  return (
    <section
      id="faq"
      className="relative z-20 border-t border-white/10 bg-[#0D0F0E] pt-20 pb-28 lg:py-24"
    >
      <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
        <div className="text-center">
          <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-4 py-1.5 text-[11px] font-semibold tracking-widest text-[#D1D5DB] uppercase">
            <HelpCircle className="h-3.5 w-3.5 text-white" aria-hidden="true" />
            <ScrambleText text="05 · CÂU HỎI THƯỜNG GẶP" />
          </span>

          <MaskedHeadlineReveal className="mt-4">
            <h2 className="text-3xl font-extrabold leading-[1.2] tracking-tight text-white uppercase sm:text-5xl">
              <WordRoll text="GIẢI ĐÁP THẮC MẮC" />{" "}
              <span className="font-light text-[#9CA3AF]">
                <WordRoll text="COACHING 1-1" delay={0.14} />
              </span>
            </h2>
          </MaskedHeadlineReveal>
        </div>

        <div className="mt-10 space-y-3">
          {FAQ_ITEMS.map((item, idx) => {
            const isOpen = openIdx === idx;
            return (
              <div
                key={item.q}
                className={`overflow-hidden rounded-2xl border transition-colors ${
                  isOpen
                    ? "border-white/25 bg-[#141615]/95"
                    : "border-white/10 bg-[#141615]/70 hover:border-white/20"
                }`}
              >
                <button
                  type="button"
                  onClick={() => setOpenIdx(isOpen ? null : idx)}
                  aria-expanded={isOpen}
                  className="flex min-h-[58px] w-full cursor-pointer items-center justify-between gap-4 px-5 py-4 text-left sm:px-6"
                >
                  <span className="flex items-center gap-3 text-sm font-bold text-white sm:text-base">
                    <span className="font-numeric text-xs font-semibold text-[#9CA3AF]">
                      0{idx + 1}
                    </span>
                    <span>{item.q}</span>
                  </span>
                  <motion.span
                    animate={{ rotate: isOpen ? 180 : 0 }}
                    transition={reduced ? { duration: 0.1 } : SPRING_SNAPPY}
                    className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-white/15 bg-white/5 text-white"
                  >
                    <ChevronDown className="h-4 w-4" aria-hidden="true" />
                  </motion.span>
                </button>

                <AnimatePresence initial={false}>
                  {isOpen && (
                    <motion.div
                      initial={reduced ? { opacity: 0 } : { height: 0, opacity: 0 }}
                      animate={reduced ? { opacity: 1 } : { height: "auto", opacity: 1 }}
                      exit={reduced ? { opacity: 0 } : { height: 0, opacity: 0 }}
                      transition={
                        reduced
                          ? { duration: 0.12 }
                          : { duration: 0.28, ease: [0.22, 1, 0.36, 1] }
                      }
                      className="overflow-hidden"
                    >
                      <p className="border-t border-white/10 px-5 pt-3.5 pb-5 text-sm leading-relaxed text-[#9CA3AF] sm:px-6">
                        {item.a}
                      </p>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
