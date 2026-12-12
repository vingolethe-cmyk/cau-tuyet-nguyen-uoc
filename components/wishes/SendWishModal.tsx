"use client";

import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Send, Sparkles, X } from "lucide-react";
import { CHARM_OPTIONS, type CharmType, type WishPublicDTO } from "@/lib/types";
import { CharmIcon } from "@/components/icons/CharmIcon";

interface SendWishModalProps {
  isOpen: boolean;
  slug: string;
  globeTitle: string;
  onClose: () => void;
  onWishCreated: (wish: WishPublicDTO) => void;
}

export function SendWishModal({
  isOpen,
  slug,
  globeTitle,
  onClose,
  onWishCreated,
}: SendWishModalProps) {
  const [charmType, setCharmType] = useState<CharmType>("star");
  const [senderName, setSenderName] = useState("");
  const [message, setMessage] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedName = senderName.trim();
    const trimmedMsg = message.trim();

    if (!trimmedName || trimmedName.length > 20) {
      setError("Vui lòng nhập tên của bạn (1–20 ký tự).");
      return;
    }
    if (!trimmedMsg || trimmedMsg.length > 300) {
      setError("Vui lòng nhập lời chúc (1–300 ký tự).");
      return;
    }

    setSubmitting(true);
    setError(null);

    try {
      const res = await fetch(`/api/globes/${encodeURIComponent(slug)}/wishes`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          sender_name: trimmedName,
          charm_type: charmType,
          message: trimmedMsg,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Không thể gửi điều ước lúc này.");
      }

      setSenderName("");
      setMessage("");
      setCharmType("star");
      onWishCreated(data.wish as WishPublicDTO);
      onClose();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Đã có lỗi xảy ra, vui lòng thử lại."
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-3 bg-abyss/80 backdrop-blur-md"
          role="dialog"
          aria-modal="true"
          aria-labelledby="send-wish-title"
        >
          <motion.div
            initial={{ opacity: 0, y: 36, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 28, scale: 0.96 }}
            transition={{ duration: 0.24, ease: "easeOut" }}
            className="w-full max-w-[430px] max-h-[90dvh] overflow-y-auto rounded-3xl bg-[#0B1C35]/95 border border-gold/35 p-5 shadow-[0_20px_60px_rgba(0,0,0,0.85)]"
          >
            <div className="flex items-start justify-between gap-3 mb-4">
              <div>
                <p className="text-[11px] uppercase tracking-widest text-gold font-medium flex items-center gap-1">
                  <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Gửi gắm phép màu</span>
                </p>
                <h2
                  id="send-wish-title"
                  className="font-serif text-xl font-bold text-cream mt-0.5"
                >
                  Gửi Điều Ước Của Bạn
                </h2>
                <p className="text-xs text-cream-muted mt-0.5 line-clamp-1">
                  Tới: {globeTitle}
                </p>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Đóng cửa sổ gửi điều ước"
                className="min-w-[44px] min-h-[44px] -mr-1 -mt-1 rounded-full flex items-center justify-center text-cream-muted hover:text-cream hover:bg-white/10 transition"
              >
                <X className="w-5 h-5" aria-hidden="true" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              {/* Chọn 1 trong 8 Charm */}
              <fieldset>
                <legend className="text-xs font-semibold text-cream mb-2">
                  1. Chọn biểu tượng Charm phát sáng
                </legend>
                <div className="grid grid-cols-4 gap-2">
                  {CHARM_OPTIONS.map((item) => {
                    const active = charmType === item.id;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => setCharmType(item.id)}
                        aria-pressed={active}
                        className={`min-h-[60px] rounded-2xl p-2 flex flex-col items-center justify-center gap-1 border transition active:scale-95 ${
                          active
                            ? "bg-gold/20 border-gold text-cream shadow-[0_0_16px_rgba(245,208,118,0.28)]"
                            : "bg-white/[0.04] border-white/10 text-cream-muted hover:border-white/25"
                        }`}
                      >
                        <span style={{ color: item.accent }}>
                          <CharmIcon type={item.id} className="w-5 h-5" />
                        </span>
                        <span className="text-[11px] font-medium leading-tight text-center">
                          {item.label}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </fieldset>

              {/* Nhập tên người gửi */}
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label
                    htmlFor="wish-sender-name"
                    className="text-xs font-semibold text-cream"
                  >
                    2. Tên của bạn
                  </label>
                  <span className="text-[11px] text-cream-muted tabular-nums">
                    {senderName.length}/20
                  </span>
                </div>
                <input
                  id="wish-sender-name"
                  type="text"
                  required
                  maxLength={20}
                  value={senderName}
                  onChange={(e) => setSenderName(e.target.value)}
                  placeholder="VD: Minh Anh"
                  className="w-full min-h-[46px] rounded-2xl bg-midnight/90 border border-white/15 px-3.5 text-sm text-cream placeholder:text-cream-muted/45 focus:outline-none focus:border-gold focus:ring-1 focus:ring-gold"
                />
              </div>

              {/* Nhập lời chúc */}
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label
                    htmlFor="wish-message"
                    className="text-xs font-semibold text-cream"
                  >
                    3. Lời chúc đêm Giáng Sinh
                  </label>
                  <span className="text-[11px] text-cream-muted tabular-nums">
                    {message.length}/300
                  </span>
                </div>
                <textarea
                  id="wish-message"
                  required
                  rows={4}
                  maxLength={300}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Viết điều ước ấm áp gửi vào quả cầu tuyết... Lời chúc sẽ được niêm phong bí mật tới 00:00 ngày 25/12."
                  className="w-full rounded-2xl bg-midnight/90 border border-white/15 p-3.5 text-sm text-cream placeholder:text-cream-muted/45 focus:outline-none focus:border-gold focus:ring-1 focus:ring-gold resize-none"
                />
              </div>

              {error && (
                <p
                  role="alert"
                  className="text-xs text-rose-300 bg-rose-950/60 border border-rose-500/40 rounded-xl px-3 py-2"
                >
                  {error}
                </p>
              )}

              <button
                type="submit"
                disabled={submitting}
                className="w-full min-h-[50px] rounded-2xl bg-gradient-to-r from-[#E5B955] via-[#F5D076] to-[#FFE29A] text-midnight font-bold text-sm shadow-[0_6px_26px_rgba(245,208,118,0.42)] hover:brightness-105 active:scale-[0.98] transition flex items-center justify-center gap-2 disabled:opacity-55"
              >
                <Send className="w-4 h-4" aria-hidden="true" />
                <span>
                  {submitting ? "Đang thả điều ước vào cầu..." : "Thả Điều Ước Vào Cầu Tuyết"}
                </span>
              </button>
            </form>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
