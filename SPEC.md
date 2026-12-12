# Spec: Cầu Tuyết Nguyện Ước (Wishing Snow Globe) — V1

## Objective
Xây dựng và triển khai ứng dụng web Giáng Sinh tương tác **"Cầu Tuyết Nguyện Ước"** (100% tiếng Việt, chuẩn Mobile-First `max-width: 460px`), cho phép người dùng đăng ký/đăng nhập tạo quả cầu tuyết cá nhân hóa (`/g/[slug]`), chia sẻ đường dẫn cho bạn bè gửi lời chúc kèm charm phát sáng, lắc cầu tuyết vật lý 60fps (Canvas + `DeviceMotionEvent`), nghe hộp nhạc Giáng Sinh tổng hợp bằng Web Audio API, và bảo mật **Time-lock phía Server** tuyệt đối không lộ nội dung `message` trước **00:00 ngày 25/12 (GMT+7)**.

## Assumptions
1. Người dùng tạo cầu đăng nhập qua **Supabase Auth (Email/Password)**; khách gửi điều ước không cần đăng nhập.
2. Mỗi tài khoản sở hữu 1 quả cầu tuyết chính (nếu đã có cầu, truy cập `/` hoặc `/create` sẽ tự chuyển hướng về `/g/[slug]`).
3. Mốc mở khóa Time-lock mặc định là `00:00:00 ngày 25/12` theo múi giờ Việt Nam (`GMT+7` / `+07:00`) của mùa Giáng Sinh hiện tại, có thể ghi đè để kiểm thử bằng `NEXT_PUBLIC_UNLOCK_OVERRIDE=true`.

## Tech Stack
- **Framework**: Next.js 15 (App Router, Server Components + Route Handlers)
- **Language**: TypeScript 5 (strict mode)
- **Styling & Motion**: Tailwind CSS 3.4, Framer Motion 11, Lucide React (SVG icons)
- **Graphics & Audio**: HTML5 Canvas 2D (60fps snow & gold dust physics), Web Audio API (procedural music box)
- **Backend & Auth**: Supabase (`@supabase/supabase-js`, `@supabase/ssr`, PostgreSQL + RLS + Column Grants)

## Commands
- Install: `npm install`
- Dev: `npm run dev`
- Build: `npm run build`
- Lint / Typecheck: `npx tsc --noEmit`

## Project Structure
```text
app/
  layout.tsx                  → Root layout (fonts, metadata, mobile-first shell)
  page.tsx                    → Trang chủ (Demo cầu tuyết + Auth modal / CTA)
  create/page.tsx             → Trang tạo cầu tuyết (/create)
  g/[slug]/page.tsx           → Trang cầu tuyết công khai (Server Component, Time-lock)
  api/
    globes/route.ts           → POST tạo cầu tuyết mới (sinh slug 8 ký tự duy nhất)
    globes/[slug]/wishes/route.ts → GET danh sách điều ước (Time-lock) & POST gửi điều ước
    wishes/[id]/route.ts      → DELETE xóa điều ước spam (chỉ chủ cầu)
  auth/callback/route.ts      → Xử lý callback xác thực Supabase
components/
  globe/
    SnowGlobeScene.tsx        → Tách riêng cảnh bên trong cầu (dễ thay ảnh PNG tách nền)
    SnowCanvas.tsx            → HTML5 Canvas 60fps tuyết rơi + bụi vàng + lực lắc vật lý
    SnowGlobeStage.tsx        → Quả cầu kính bóng + đế đồng thau + tay quay hộp nhạc
    WishCharmsLayer.tsx       → Charm lời chúc bay lơ lửng quanh cầu + phân trang (9/trang)
  home/
    HomeClient.tsx            → Trang chủ + Form Đăng nhập / Đăng ký Supabase Email/Password
  create/
    CreateGlobeForm.tsx       → Form chọn tên cầu, 3 cảnh, 4 màu cực quang + live preview
  wishes/
    SendWishModal.tsx         → Modal chọn 1/8 charm + nhập tên (<=20) + lời chúc (<=300)
    WishDetailModal.tsx       → Thiệp Giáng Sinh khi đã mở khóa + nút xóa cho chủ cầu
lib/
  supabase/
    client.ts                 → Browser Supabase client
    server.ts                 → Server Supabase client + Admin client (đọc message sau mở khóa)
  timelock.ts                 → Logic kiểm tra 00:00 25/12 (GMT+7) & NEXT_PUBLIC_UNLOCK_OVERRIDE
  musicBox.ts                 → Web Audio API synthesizer giai điệu hộp nhạc Giáng Sinh
  types.ts                    → TypeScript contracts & danh sách cảnh / màu / charm
supabase/
  schema.sql                  → DDL bảng globes, wishes, index, RLS & phân quyền cột message
```

## Boundaries
- **Always**: Kiểm tra dữ liệu đầu vào ở cả Client lẫn Server Route Handler; lọc tuyệt đối trường `message` phía Server khi chưa mở khóa; giữ kích thước nút chạm >= 44x44px; tôn trọng `prefers-reduced-motion`.
- **Never**: Lộ `SUPABASE_SERVICE_ROLE_KEY` ra client; trả `message` trong HTML/RSC/JSON khi chưa tới 00:00 25/12 (GMT+7) và `NEXT_PUBLIC_UNLOCK_OVERRIDE !== 'true'`; commit `.env.local` hoặc tạo khóa API giả.

## Success Criteria
1. `npm run build` đạt 0 lỗi TypeScript, 0 lỗi build.
2. Toàn bộ giao diện 100% tiếng Việt, chuẩn khung `max-width: 460px`, độ tương phản chữ kem `#FDF8EE` trên nền `#071324` đạt chuẩn WCAG AAA, không tràn ngang ở `390x844`.
3. Luồng Đăng ký/Đăng nhập -> Tạo cầu `/create` -> Xem `/g/[slug]` -> Gửi điều ước -> Lắc cầu -> Bật nhạc hộp hoạt động mượt không có lỗi đỏ Console.
4. Kiểm tra Network & HTML source trước 25/12 xác nhận không tồn tại chuỗi `message` của bất kỳ lời chúc nào.
5. Triển khai thành công lên Vercel Production (`.vercel.app`), đồng bộ biến môi trường và cập nhật Supabase Auth URL Configuration.

## Out of Scope (Deferred)
- Đăng nhập mạng xã hội OAuth bên thứ ba (Google/Facebook): hoãn sang V2 để chạy ngay không cần cấu hình OAuth app phức tạp.
- Tải ảnh nền tùy chỉnh của người dùng lên Supabase Storage: V1 tách sẵn `SnowGlobeScene.tsx` để thay PNG dễ dàng.
