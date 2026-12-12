import type { Metadata, Viewport } from "next";
import { Be_Vietnam_Pro, Playfair_Display } from "next/font/google";
import "./globals.css";

const playfair = Playfair_Display({
  subsets: ["latin", "vietnamese"],
  weight: ["600", "700"],
  variable: "--font-serif",
  display: "swap",
});

const beVietnam = Be_Vietnam_Pro({
  subsets: ["latin", "vietnamese"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-sans",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Cầu Tuyết Nguyện Ước — Hộp Nhạc Phép Màu Đêm Giáng Sinh",
  description:
    "Tạo quả cầu tuyết hộp nhạc của riêng bạn và nhận những điều ước bí mật từ bạn bè, mở khóa đúng 00:00 đêm Giáng Sinh 25/12.",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#071324",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="vi" className={`${playfair.variable} ${beVietnam.variable} overflow-x-clip`}>
      <body className="font-sans bg-abyss text-cream antialiased selection:bg-gold/30 selection:text-cream overflow-x-clip">
        {/* Nền không gian đêm Giáng Sinh cho màn hình rộng, căn giữa khung 460px */}
        <div className="relative min-h-[100dvh] w-full max-w-[100vw] overflow-x-clip flex justify-center bg-gradient-to-b from-[#040B16] via-[#071324] to-[#040A14]">
          {/* Khung chuẩn điện thoại max-width: 460px trên desktop, full-screen trên mobile */}
          <div
            className="relative w-full max-w-[460px] min-h-[100dvh] bg-midnight sm:border-x sm:border-white/[0.08] sm:shadow-[0_0_80px_rgba(0,0,0,0.85)] overflow-x-hidden"
            style={{
              backgroundImage: `
                radial-gradient(ellipse at 20% 8%, rgba(45, 212, 191, 0.13) 0%, transparent 52%),
                radial-gradient(ellipse at 82% 14%, rgba(168, 85, 247, 0.14) 0%, transparent 55%),
                radial-gradient(circle at 50% 50%, #0A1B33 0%, #071324 72%, #050E1B 100%)
              `,
            }}
          >
            {children}
          </div>
        </div>
      </body>
    </html>
  );
}
