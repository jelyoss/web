import type { Metadata, Viewport } from "next";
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
import { StoreAssistantWidget } from "@/components/StoreAssistantWidget";
import { GooQuickMenu } from "@/components/motion";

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

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#0D0F0E",
};

export const metadata: Metadata = {
  title: {
    default: "JELYOS COACHING | Natural Bodybuilding, AI Body Scan & Supplements",
    template: "%s | JELYOS COACHING",
  },
  description:
    "Huấn luyện thể hình tự nhiên 1-1 cùng Coach Nguyễn Trung Hậu (Top 1 Junior & Top 2 Open Bantamweight Global Classic / NPC Natural), tích hợp AI Phân tích Body qua ảnh, công cụ tính TDEE/Macro & Cửa hàng Supplements chính hãng.",
  keywords: [
    "Jelyos Coaching",
    "Nguyễn Trung Hậu",
    "Natural Bodybuilding",
    "Coaching 1-1",
    "AI phân tích body",
    "TDEE Macro",
    "Whey Isolate",
    "Creatine",
    "Supplements chính hãng",
  ],
  openGraph: {
    title: "JELYOS COACHING | The Natural Renaissance",
    description:
      "Coaching 1-1 Natural Bodybuilding chuẩn khoa học cùng Coach Nguyễn Trung Hậu, AI Phân tích hình thể qua ảnh và Supplements chính hãng.",
    locale: "vi_VN",
    type: "website",
    siteName: "JELYOS COACHING",
  },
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
          <StoreAssistantWidget />
          <GooQuickMenu />
          <ThemeAutoNoticeModal />
        </AppProvider>
      </body>
    </html>
  );
}
