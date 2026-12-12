# Design System Master — Cầu Tuyết Nguyện Ước

## 1. Visual Direction
- **Style**: Midnight Christmas Aurora + Luminous Glassmorphism
- **Layout**: Mobile-First Centered Stage (`max-width: 460px` trên desktop, full-bleed `100dvh` trên mobile, không cuộn ngang)
- **Icons**: Vector SVG nhất quán (`lucide-react` + custom SVG charms), tuyệt đối không dùng emoji làm icon hệ thống

## 2. Color Tokens
- `--bg-midnight`: `#071324` (Nền xanh đêm Giáng Sinh chủ đạo)
- `--bg-abyss`: `#040B16` (Đổ bóng rìa sâu tạo chiều sâu không gian)
- `--gold-primary`: `#F5D076` (Vàng kim phát sáng cho nút CTA chính, viền charm, bụi phép thuật)
- `--gold-brass`: `#B68938` → `#6E4E16` (Đồng thau cổ điển cho đế hộp nhạc & tay quay)
- `--text-cream`: `#FDF8EE` (Chữ chính màu kem ấm — độ tương phản > 16:1 trên `#071324`)
- `--text-muted`: `rgba(253, 248, 238, 0.75)` (Chữ phụ đảm bảo >= 4.5:1)
- **Aurora Variants**:
  1. `emerald-violet`: `#2DD4BF` (Xanh ngọc) + `#A855F7` (Tím cực quang)
  2. `cyan-gold`: `#38BDF8` (Băng lam) + `#F5D076` (Vàng sao)
  3. `rose-violet`: `#F472B6` (Hồng đông) + `#8B5CF6` (Tím đêm)
  4. `arctic-blue`: `#22D3EE` (Lam bắc cực) + `#3B82F6` (Xanh đại dương)

## 3. Typography
- **Heading (`--font-serif`)**: `Playfair Display` (hỗ trợ đầy đủ dấu tiếng Việt, sang trọng, cổ tích lễ hội)
- **Body & UI (`--font-sans`)**: `Be Vietnam Pro` (tối ưu dấu tiếng Việt, rõ nét ở 14px–16px trên màn hình di động)

## 4. Interaction & Motion Rules
- Vùng chạm tối thiểu `44x44px`, khoảng cách giữa các nút >= `8px`.
- Phản hồi nhấn nút mượt (`scale: 0.97` hoặc đổi độ sáng, không gây nhảy bố cục).
- Hỗ trợ đầy đủ `prefers-reduced-motion`: giảm mật độ hạt chuyển động nhanh và tắt hiệu ứng rung mạnh khi người dùng bật giảm chuyển động.
