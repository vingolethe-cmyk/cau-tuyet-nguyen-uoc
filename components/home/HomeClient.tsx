"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import {
  KeyRound,
  LogIn,
  Mail,
  Music,
  Sparkles,
  UserPlus,
  Wind,
  X,
} from "lucide-react";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";
import { getMusicBox } from "@/lib/musicBox";
import { SnowGlobeStage } from "@/components/globe/SnowGlobeStage";

interface HomeClientProps {
  isAuthenticated: boolean;
}

export function HomeClient({ isAuthenticated }: HomeClientProps) {
  const router = useRouter();
  const [shakeNonce, setShakeNonce] = useState(0);
  const [isMusicPlaying, setIsMusicPlaying] = useState(false);
  const [authOpen, setAuthOpen] = useState(false);
  const [authMode, setAuthMode] = useState<"signup" | "signin">("signup");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [info, setInfo] = useState<string | null>(null);

  useEffect(() => {
    getMusicBox().preload();
    return () => {
      getMusicBox().stop();
    };
  }, []);

  const handlePrimaryCta = () => {
    if (isAuthenticated) {
      router.push("/create");
      return;
    }
    setAuthOpen(true);
  };

  const handleAuthSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setInfo(null);

    try {
      const supabase = createSupabaseBrowserClient();
      const cleanEmail = email.trim().toLowerCase();

      if (authMode === "signup") {
        const { data, error: signUpErr } = await supabase.auth.signUp({
          email: cleanEmail,
          password,
        });

        if (signUpErr) {
          // Nếu email đã tồn tại, gợi ý hoặc chuyển qua đăng nhập
          if (
            signUpErr.message.toLowerCase().includes("already registered") ||
            signUpErr.message.toLowerCase().includes("already exists")
          ) {
            setAuthMode("signin");
            throw new Error(
              "Email này đã có tài khoản. Vui lòng nhập mật khẩu để đăng nhập."
            );
          }
          throw signUpErr;
        }

        if (data.session) {
          router.push("/create");
          router.refresh();
          return;
        }

        // Trường hợp dự phòng nếu project bật xác nhận email
        setInfo(
          "Đăng ký thành công! Hãy kiểm tra hộp thư xác nhận rồi bấm Đăng nhập."
        );
        setAuthMode("signin");
      } else {
        const { error: signInErr } = await supabase.auth.signInWithPassword({
          email: cleanEmail,
          password,
        });
        if (signInErr) {
          throw new Error("Email hoặc mật khẩu chưa chính xác.");
        }
        router.push("/create");
        router.refresh();
      }
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Không thể xác thực tài khoản lúc này."
      );
    } finally {
      setLoading(false);
    }
  };

  const handleToggleMusic = () => {
    setIsMusicPlaying(getMusicBox().toggle());
  };

  return (
    <main className="relative w-full min-h-[100dvh] flex flex-col justify-between px-5 pt-6 pb-7 overflow-x-hidden">
      {/* Tiêu đề mở đầu */}
      <header className="text-center space-y-2.5">
        <div className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-white/[0.06] border border-gold/30 text-[11px] font-semibold tracking-widest uppercase text-gold">
          <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
          <span>Mùa Giáng Sinh Nhiệm Màu</span>
        </div>

        <h1 className="font-serif text-3xl sm:text-[34px] font-bold text-cream leading-tight drop-shadow-[0_4px_20px_rgba(245,208,118,0.22)]">
          Cầu Tuyết Nguyện Ước
        </h1>

        <p className="text-xs sm:text-sm text-cream-muted leading-relaxed max-w-[360px] mx-auto">
          Tạo quả cầu tuyết hộp nhạc của riêng bạn, chia sẻ link để bạn bè gửi
          những điều ước bí mật chỉ mở khóa vào đúng{" "}
          <strong className="text-gold font-semibold">00:00 đêm 25/12</strong>.
        </p>
      </header>

      {/* Quả cầu tuyết Demo ở trung tâm */}
      <section
        aria-label="Quả cầu tuyết minh họa"
        className="my-3 flex flex-col items-center"
      >
        <SnowGlobeStage
          scene="village"
          auroraColor="emerald-violet"
          plaqueText="Đêm Giáng Sinh 25/12"
          shakeNonce={shakeNonce}
          isMusicPlaying={isMusicPlaying}
          onToggleMusic={handleToggleMusic}
          size="lg"
        />

        <div className="mt-4 flex items-center justify-center gap-2.5">
          <button
            type="button"
            onClick={() => setShakeNonce((n) => n + 1)}
            className="min-h-[44px] px-3.5 rounded-xl bg-white/[0.05] hover:bg-white/[0.09] border border-white/15 text-xs font-medium text-cream inline-flex items-center gap-1.5 active:scale-95 transition"
          >
            <Wind className="w-3.5 h-3.5 text-sky-300" aria-hidden="true" />
            <span>Lắc thử cầu</span>
          </button>

          <button
            type="button"
            onClick={handleToggleMusic}
            aria-pressed={isMusicPlaying}
            className={`min-h-[44px] px-3.5 rounded-xl border text-xs font-medium inline-flex items-center gap-1.5 active:scale-95 transition ${
              isMusicPlaying
                ? "bg-gold/20 border-gold text-gold-bright"
                : "bg-white/[0.05] border-white/15 text-cream"
            }`}
          >
            <Music className="w-3.5 h-3.5 text-gold" aria-hidden="true" />
            <span>{isMusicPlaying ? "Tắt nhạc hộp" : "Nghe nhạc hộp"}</span>
          </button>
        </div>
      </section>

      {/* Nút CTA chính */}
      <footer className="space-y-3">
        <button
          type="button"
          onClick={handlePrimaryCta}
          className="w-full min-h-[54px] rounded-2xl bg-gradient-to-r from-[#E4B752] via-[#F5D076] to-[#FFE59E] text-midnight font-bold text-base shadow-[0_8px_32px_rgba(245,208,118,0.45)] hover:brightness-105 active:scale-[0.98] transition flex items-center justify-center gap-2"
        >
          <Sparkles className="w-5 h-5" aria-hidden="true" />
          <span>Tạo Cầu Tuyết của bạn</span>
        </button>

        {!isAuthenticated && (
          <p className="text-center text-xs text-cream-muted">
            Đã tạo cầu trước đó?{" "}
            <button
              type="button"
              onClick={() => {
                setAuthMode("signin");
                setAuthOpen(true);
              }}
              className="text-gold font-semibold underline underline-offset-4 hover:text-gold-bright min-h-[44px] px-1 inline-flex items-center"
            >
              Đăng nhập ngay
            </button>
          </p>
        )}
      </footer>

      {/* Modal Đăng ký / Đăng nhập bằng Email & Mật khẩu */}
      <AnimatePresence>
        {authOpen && (
          <div
            className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-3 bg-abyss/80 backdrop-blur-md"
            role="dialog"
            aria-modal="true"
            aria-labelledby="auth-modal-title"
          >
            <motion.div
              initial={{ opacity: 0, y: 32, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 24, scale: 0.96 }}
              transition={{ duration: 0.22 }}
              className="w-full max-w-[420px] rounded-3xl bg-[#0B1C35]/95 border border-gold/35 p-5 shadow-[0_24px_64px_rgba(0,0,0,0.85)]"
            >
              <div className="flex items-start justify-between gap-2 mb-4">
                <div>
                  <p className="text-[11px] uppercase tracking-widest text-gold font-medium">
                    Tài khoản chủ cầu tuyết
                  </p>
                  <h2
                    id="auth-modal-title"
                    className="font-serif text-xl font-bold text-cream mt-0.5"
                  >
                    {authMode === "signup"
                      ? "Tạo tài khoản nhanh"
                      : "Đăng nhập cầu tuyết"}
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={() => setAuthOpen(false)}
                  aria-label="Đóng cửa sổ đăng nhập"
                  className="min-w-[44px] min-h-[44px] -mr-1 -mt-1 rounded-full flex items-center justify-center text-cream-muted hover:text-cream hover:bg-white/10 transition"
                >
                  <X className="w-5 h-5" aria-hidden="true" />
                </button>
              </div>

              {/* Chuyển đổi Đăng ký / Đăng nhập */}
              <div className="grid grid-cols-2 gap-1.5 p-1 rounded-2xl bg-midnight/90 border border-white/10 mb-4">
                <button
                  type="button"
                  onClick={() => {
                    setAuthMode("signup");
                    setError(null);
                  }}
                  className={`min-h-[44px] rounded-xl text-xs font-semibold inline-flex items-center justify-center gap-1.5 transition ${
                    authMode === "signup"
                      ? "bg-gold text-midnight shadow"
                      : "text-cream-muted hover:text-cream"
                  }`}
                >
                  <UserPlus className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Đăng ký mới</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setAuthMode("signin");
                    setError(null);
                  }}
                  className={`min-h-[44px] rounded-xl text-xs font-semibold inline-flex items-center justify-center gap-1.5 transition ${
                    authMode === "signin"
                      ? "bg-gold text-midnight shadow"
                      : "text-cream-muted hover:text-cream"
                  }`}
                >
                  <LogIn className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Đăng nhập</span>
                </button>
              </div>

              <form onSubmit={handleAuthSubmit} className="space-y-3.5">
                <div>
                  <label
                    htmlFor="auth-email"
                    className="block text-xs font-semibold text-cream mb-1.5"
                  >
                    Địa chỉ Email
                  </label>
                  <div className="relative">
                    <Mail
                      className="w-4 h-4 text-cream-muted absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                      aria-hidden="true"
                    />
                    <input
                      id="auth-email"
                      type="email"
                      required
                      autoComplete="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="ban@vidu.com"
                      className="w-full min-h-[46px] rounded-2xl bg-midnight/90 border border-white/15 pl-10 pr-3.5 text-sm text-cream placeholder:text-cream-muted/45 focus:outline-none focus:border-gold focus:ring-1 focus:ring-gold"
                    />
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="auth-password"
                    className="block text-xs font-semibold text-cream mb-1.5"
                  >
                    Mật khẩu (tối thiểu 6 ký tự)
                  </label>
                  <div className="relative">
                    <KeyRound
                      className="w-4 h-4 text-cream-muted absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                      aria-hidden="true"
                    />
                    <input
                      id="auth-password"
                      type="password"
                      required
                      minLength={6}
                      autoComplete={
                        authMode === "signup"
                          ? "new-password"
                          : "current-password"
                      }
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="••••••"
                      className="w-full min-h-[46px] rounded-2xl bg-midnight/90 border border-white/15 pl-10 pr-3.5 text-sm text-cream placeholder:text-cream-muted/45 focus:outline-none focus:border-gold focus:ring-1 focus:ring-gold"
                    />
                  </div>
                </div>

                {error && (
                  <p
                    role="alert"
                    className="text-xs text-rose-300 bg-rose-950/60 border border-rose-500/40 rounded-xl px-3 py-2"
                  >
                    {error}
                  </p>
                )}

                {info && (
                  <p
                    role="status"
                    className="text-xs text-emerald-200 bg-emerald-950/60 border border-emerald-500/40 rounded-xl px-3 py-2"
                  >
                    {info}
                  </p>
                )}

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full min-h-[50px] rounded-2xl bg-gradient-to-r from-[#E4B752] via-[#F5D076] to-[#FFE59E] text-midnight font-bold text-sm shadow-[0_6px_24px_rgba(245,208,118,0.4)] hover:brightness-105 active:scale-[0.98] transition disabled:opacity-55"
                >
                  {loading
                    ? "Đang xử lý..."
                    : authMode === "signup"
                      ? "Đăng ký & Bắt đầu tạo cầu"
                      : "Đăng nhập vào cầu tuyết"}
                </button>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </main>
  );
}
