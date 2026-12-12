# Kế hoạch Triển khai — Cầu Tuyết Nguyện Ước

## Giai đoạn 1: Define & Plan (`addy-engineering-workflow`)
- [x] Khởi tạo đặc tả `SPEC.md`, Design System `MASTER.md` (`ui-ux-pro-max`) và kế hoạch `tasks/plan.md`.
- [x] Thiết kế `supabase/schema.sql` với bảng `globes`, `wishes`, khóa ngoại, index `slug`, RLS và phân quyền cột bảo vệ `message` (Defense-in-Depth Time-lock).

## Giai đoạn 2: Build (`ui-ux-pro-max` + `ponytail` lite)
- [ ] Khởi tạo Next.js 15 App Router, TypeScript, Tailwind CSS, Framer Motion, Supabase SSR.
- [ ] Xây dựng `lib/timelock.ts`, `lib/musicBox.ts` (Web Audio API hộp nhạc Giáng Sinh), `lib/supabase/*`.
- [ ] Xây dựng `components/globe/SnowGlobeScene.tsx` (3 cảnh độc lập dễ thay PNG), `SnowCanvas.tsx` (60fps tuyết + bụi vàng + lực lắc), `SnowGlobeStage.tsx` (cầu kính bóng + đế đồng thau + tay quay).
- [ ] Xây dựng các API Route Handlers (`/api/globes`, `/api/globes/[slug]/wishes`, `/api/wishes/[id]`) đảm bảo Time-lock phía Server.
- [ ] Xây dựng Trang chủ `/` (cầu demo + Auth Email/Password), Trang tạo cầu `/create`, Trang xem công khai `/g/[slug]` (đếm ngược 25/12 GMT+7, charm bay phân trang, gửi điều ước bay vào cầu, lắc cầu + `DeviceMotionEvent`, hộp nhạc, thiệp Giáng Sinh & xóa spam).

## Giai đoạn 3: Hạ tầng Supabase Miễn phí
- [ ] Đăng nhập Supabase, tạo project Free tại region `ap-southeast-1` (Singapore).
- [ ] Thực thi `supabase/schema.sql` lên database thật và tắt xác thực email nếu cần để đăng ký chạy ngay.
- [ ] Ghi `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY` vào `.env.local`.

## Giai đoạn 4: Verify & Review
- [ ] Chạy `npm run build` xác nhận 0 lỗi TypeScript & build.
- [ ] Kiểm thử thực tế trên trình duyệt khung `390x844`: Auth -> Tạo cầu -> Gửi điều ước -> Kiểm tra Network không rò rỉ `message` -> Lắc cầu & Nhạc hộp.
- [ ] Rà soát thẩm mỹ & khả năng truy cập theo checklist `ui-ux-pro-max`.

## Giai đoạn 5: Ship lên Vercel Production
- [ ] Khởi tạo Git repository sạch, commit mã nguồn.
- [ ] Deploy lên Vercel Hobby, cấu hình biến môi trường Production và chạy `vercel --prod`.
- [ ] Cập nhật Supabase Authentication `Site URL` & `Redirect URLs` về domain `.vercel.app`.
- [ ] Kiểm thử trực tiếp trên đường link `.vercel.app` thật.
