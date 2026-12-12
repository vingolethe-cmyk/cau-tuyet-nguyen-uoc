import Link from "next/link";
import { Sparkles } from "lucide-react";

export default function NotFoundPage() {
  return (
    <main className="min-h-[100dvh] flex flex-col items-center justify-center text-center px-6 space-y-4">
      <div className="w-14 h-14 rounded-full bg-gold/15 border border-gold/40 flex items-center justify-center text-gold">
        <Sparkles className="w-6 h-6" aria-hidden="true" />
      </div>
      <h1 className="font-serif text-2xl font-bold text-cream">
        Không Tìm Thấy Quả Cầu Tuyết
      </h1>
      <p className="text-xs sm:text-sm text-cream-muted max-w-[320px] leading-relaxed">
        Đường dẫn cầu tuyết bạn mở không tồn tại hoặc đã bị chủ nhân đóng lại.
      </p>
      <Link
        href="/"
        className="min-h-[48px] px-6 rounded-2xl bg-gradient-to-r from-[#E4B752] via-[#F5D076] to-[#FFE59E] text-midnight font-bold text-sm inline-flex items-center justify-center shadow-[0_6px_24px_rgba(245,208,118,0.35)]"
      >
        Về Trang Chủ Tạo Cầu Mới
      </Link>
    </main>
  );
}
