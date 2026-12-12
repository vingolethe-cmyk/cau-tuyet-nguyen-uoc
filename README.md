# Cầu Tuyết Nguyện Ước (Wishing Snow Globe)

Ứng dụng web Giáng Sinh tương tác 100% tiếng Việt cho phép người dùng tạo quả cầu tuyết hộp nhạc cá nhân hóa (`/g/[slug]`), chia sẻ đường dẫn cho bạn bè gửi những điều ước phát sáng và bảo mật **Time-lock phía Server** cho đến đúng **00:00 ngày 25/12 (GMT+7)**.

- **Demo trực tuyến:** https://cau-tuyet-nguyen-uoc.vercel.app

## Tính năng chính
- **Tạo cầu tuyết cá nhân hóa (`/create`):** Chọn tên hiển thị, 3 phong cảnh (*Làng tuyết đêm*, *Cây thông & tàu hỏa*, *Rừng thông cực quang*) và 4 dải màu cực quang, tự sinh link ngắn 8 ký tự `/g/[slug]`.
- **Hiệu ứng vật lý 60fps & Hộp nhạc dây cót:** Tuyết rơi + bụi vàng lấp lánh trên HTML5 Canvas phản ứng theo nút **Lắc cầu tuyết** và cảm biến `DeviceMotionEvent`; giai điệu hộp nhạc Giáng Sinh tổng hợp trực tiếp bằng **Web Audio API** kết hợp tay quay đồng thau xoay đều.
- **Khóa bảo mật Time-lock 2 lớp (Server + PostgreSQL):** Trước `00:00 ngày 25/12 (GMT+7)`, mọi truy vấn Server Component / API Route và phân quyền cột PostgreSQL (`REVOKE SELECT (message)`) tuyệt đối không trả nội dung `message` về trình duyệt.
- **Dễ dàng thay cảnh bằng ảnh PNG tách nền:** Cảnh bên trong cầu được tách riêng tại `components/globe/SnowGlobeScene.tsx`.

## Công nghệ sử dụng
- **Next.js 15 (App Router)** + **TypeScript** + **Tailwind CSS** + **Framer Motion**
- **HTML5 Canvas 2D** & **Web Audio API**
- **Supabase** (Auth Email/Password + PostgreSQL + Row Level Security)

## Chạy ở máy cá nhân
1. Cài đặt thư viện:
   ```bash
   npm install
   ```
2. Tạo file `.env.local` theo mẫu `.env.example` và chạy `supabase/schema.sql` trên Supabase SQL Editor.
3. Khởi động môi trường phát triển:
   ```bash
   npm run dev
   ```
