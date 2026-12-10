import type { Metadata } from "next";
import { Be_Vietnam_Pro, Space_Grotesk } from "next/font/google";
import "./globals.css";
import { AppProvider } from "@/components/providers/AppProvider";
import { Navbar } from "@/components/Navbar";
import { CartDrawer } from "@/components/CartDrawer";
import { AuthModal } from "@/components/AuthModal";
import { CoachingModal } from "@/components/CoachingModal";
import { TdeeModal } from "@/components/TdeeModal";
import { SupplementTransitionScene } from "@/components/SupplementTransitionScene";
import { TransitionMainWrapper } from "@/components/TransitionMainWrapper";
import { ThemeAutoNoticeModal } from "@/components/ThemeAutoNoticeModal";
import { ChatbotDrawer } from "@/components/ChatbotDrawer";

const beVietnamPro = Be_Vietnam_Pro({
  subsets: ["latin", "vietnamese"],
  weight: ["400", "500", "600", "700", "800", "900"],
  variable: "--font-body",
});

const spaceGrotesk = Space_Grotesk({
  subsets: ["latin", "vietnamese"],
  weight: ["500", "600", "700"],
  variable: "--font-heading",
});

export const metadata: Metadata = {
  title: "JELYOS COACHING | Natural Bodybuilding & Supplement Store",
  description:
    "Huấn luyện thể hình cá nhân hóa chuẩn Natural Bodybuilding cùng Coach Nguyễn Trung Hậu (Top 1 Junior & Top 2 Open Bantamweight Global Classic) & Cửa hàng Supplements chính hãng.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="vi"
      className={`${spaceGrotesk.variable} ${beVietnamPro.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-[#0D0F0E] text-white selection:bg-white selection:text-[#0D0F0E]">
        <AppProvider>
          <Navbar />
          <TransitionMainWrapper>{children}</TransitionMainWrapper>
          <CartDrawer />
          <AuthModal />
          <CoachingModal />
          <TdeeModal />
          <SupplementTransitionScene />
          <ChatbotDrawer />
          <ThemeAutoNoticeModal />
        </AppProvider>
      </body>
    </html>
  );
}
