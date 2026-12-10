# Design System: JELYOS COACHING — The New Renaissance x Editorial Athletic

> **Source of Truth** — Thiết kế theo định hướng **High-End Light Mode / Editorial Athletic** (lấy cảm hứng từ Nike Training, Built With Science & Stripe) kết hợp **Chapter 1: MengTo/threeui 3D Immersive Hero**.

---

## 1. Brand Direction & Scrollytelling Architecture

- **Brand Name:** JELYOS COACHING (Nguyễn Trung Hậu Coaching)
- **Domain:** Natural Bodybuilding Coaching & Supplement E-commerce
- **Visual Direction:**
  - **Light Mode Editorial (Toàn site & Chapters 02–05):** Nền trắng tinh khiết `#FFFFFF` kết hợp các mảng phân tách xám lạnh `#F8FAFC` (Slate 50), viền mảnh `1px solid #E2E8F0`, đổ bóng nhẹ `shadow-sm`, bo góc sắc sảo `rounded-lg` / `rounded-xl`.
  - **Chapter 1 — Hero 3D Stage (`#0B0E11`):** Không gian sân khấu 3D tương tác thời gian thực (React Three Fiber / Three.js theo cấu trúc renderer & hệ thống hạt của `MengTo/threeui`) với khối điêu khắc ánh kim đặt trên bệ đá và hàng nghìn hạt bụi vàng tương tác theo con trỏ chuột.
- **Sticky Chapter Navigation (Desktop):** `01. INTRO` → `02. CREDIBILITY` → `03. COACHING` → `04. SUPPLEMENTS` → `05. JOIN`.

---

## 2. Color System (High-End Light Mode)

Tất cả cặp màu chữ/nền đạt chuẩn tương phản **WCAG AA (>= 4.5:1)**. Tuyệt đối **không dùng đen tuyền `#000000`**.

| Role | Name | Hex | CSS Variable | Usage |
| :--- | :--- | :--- | :--- | :--- |
| **Background** | Pure White | `#FFFFFF` | `--color-background` | Nền chính toàn trang |
| **Surface / Section** | Cool Slate 50 | `#F8FAFC` | `--color-surface` | Mảng phân tách, nền phụ |
| **Card** | Pure White | `#FFFFFF` | `--color-card` | Nền thẻ sản phẩm, gói tập, modal |
| **Card Elevated** | Slate 100 | `#F1F5F9` | `--color-card-elevated` | Hover row, badge nền nhẹ, table header |
| **Primary Text** | Slate 900 | `#0F172A` | `--color-foreground` | Tiêu đề & văn bản chính |
| **Secondary Text** | Slate 600 | `#475569` | `--color-muted-foreground` | Mô tả, thông số phụ |
| **Subtle Text** | Slate 500 | `#64748B` | `--color-subtle` | Caption, metadata |
| **Primary CTA** | Sporty Crimson | `#DC2626` | `--color-primary` | Nút CTA chính (Đăng ký, Mua ngay) |
| **Primary Hover** | Burnt Orange | `#EA580C` | `--color-primary-hover` | Hover CTA chính & điểm nhấn năng lượng |
| **On Primary** | Pure White | `#FFFFFF` | `--color-on-primary` | Chữ trên nền CTA Đỏ/Cam |
| **Achievement Gold** | Muted Amber | `#B45309` | `--color-gold` | **Chỉ dùng riêng** cho huy hiệu thành tích (Top 1 Junior, Global Classic) |
| **Achievement Gold Light** | Amber 600 | `#D97706` | `--color-gold-light` | Viền / icon huy chương thành tích |
| **Border** | Slate 200 | `#E2E8F0` | `--color-border` | Đường viền mảnh 1px |
| **Success** | Emerald 600 | `#16A34A` | `--color-accent` | Còn hàng, hoàn thành, xác nhận |
| **Destructive** | Red 600 | `#DC2626` | `--color-destructive` | Lỗi form, xóa, hết hàng |

---

## 3. Typography (Chuẩn Tiếng Việt Tuyệt Đối)

- **Primary Font (Headings & Body):** `Be Vietnam Pro` (`subsets: ["latin", "vietnamese"]`, weights `400, 500, 600, 700, 800, 900`) — Hỗ trợ dấu nặng, dấu mũ, dấu thanh tiếng Việt sắc nét, không bị lệch baseline khi in đậm ExtraBold/Black.
- **Display / Numeric Accent:** `Space Grotesk` (`subsets: ["latin", "vietnamese"]`, weights `500, 600, 700`) kết hợp `tabular-nums` cho thông số Macro, Calories, giá VNĐ và số thứ tự chương (`01`–`05`).

---

## 4. Component & Engineering Rules

1. **Crisp Borders & Whitespace:** Ưu tiên `rounded-lg` / `rounded-xl`, viền mảnh `border border-[#E2E8F0]`, bóng nhẹ `shadow-sm`, khoảng cách giữa các section rộng rãi (`py-20 lg:py-28`).
2. **Custom Select Component:** Thay thế **100% thẻ `<select>` mặc định** của trình duyệt bằng `CustomSelect` (`src/components/ui/CustomSelect.tsx`) sử dụng dropdown tùy chỉnh, hỗ trợ bàn phím và căn giữa hoàn hảo (không bị trùng 2 mũi tên hay lệch chữ).
3. **3D Performance & Fallback:**
   - Hero 3D sử dụng `@react-three/fiber` + `@react-three/drei` với `dpr={[1, 1.5]}`, `ResizeObserver`, tự động tạm dừng khi tab ẩn (`visibilitychange`), hỗ trợ `prefers-reduced-motion`, fallback mượt mà nếu WebGL không khả dụng, và nút bật/tắt chế độ 3D ngay trên Navbar.
4. **No Emoji Icons:** Chỉ dùng SVG icons từ `lucide-react`.
5. **Minimum Touch Target (`44x44px`):** Mọi nút bấm, link hành động, trigger `CustomSelect` đều đạt tối thiểu `min-h-[44px]`.
