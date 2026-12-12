"use client";

import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Sparkles, Trash2, X } from "lucide-react";
import { CHARM_OPTIONS, type WishPublicDTO } from "@/lib/types";
import { CharmIcon } from "@/components/icons/CharmIcon";

interface WishDetailModalProps {
  wish: WishPublicDTO | null;
  isOwner: boolean;
  onClose: () => void;
  onDeleted: (wishId: string) => void;
}

const SPARKLE_ANGLES = Array.from({ length: 12 }, (_, i) => (i * 30 * Math.PI) / 180);

export function WishDetailModal({
  wish,
  isOwner,
  onClose,
  onDeleted,
}: WishDetailModalProps) {
  const [deleting, setDeleting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const charmMeta = wish
    ? CHARM_OPTIONS.find((c) => c.id === wish.charm_type) ?? CHARM_OPTIONS[0]
    : CHARM_OPTIONS[0];

  const handleDelete = async () => {
    if (!wish) return;
    setDeleting(true);
    setError(null);
    try {
      const res = await fetch(`/api/wishes/${encodeURIComponent(wish.id)}`, {
        method: "DELETE",
      });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data.error || "Không thể xóa lời chúc này.");
      }
      onDeleted(wish.id);
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Lỗi khi xóa lời chúc.");
    } finally {
      setDeleting(false);
    }
  };

  return (
    <AnimatePresence>
      {wish && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-abyss/85 backdrop-blur-md"
          role="dialog"
          aria-modal="true"
          aria-labelledby="christmas-card-title"
        >
          {/* Hạt sáng bung tỏa khi mở thiệp Giáng Sinh */}
          <div className="fixed inset-0 flex items-center justify-center pointer-events-none">
            {SPARKLE_ANGLES.map((rad, idx) => (
              <motion.span
                key={`${wish.id}-${idx}`}
                initial={{ opacity: 1, x: 0, y: 0, scale: 1 }}
                animate={{
                  opacity: 0,
                  x: Math.cos(rad) * 145,
                  y: Math.sin(rad) * 145,
                  scale: 0.2,
                }}
                transition={{ duration: 0.85, ease: "easeOut" }}
                className="absolute w-2.5 h-2.5 rounded-full bg-gold shadow-[0_0_12px_#F5D076]"
              />
            ))}
          </div>

          <motion.div
            initial={{ opacity: 0, scale: 0.86, rotateX: 12 }}
            animate={{ opacity: 1, scale: 1, rotateX: 0 }}
            exit={{ opacity: 0, scale: 0.9 }}
            transition={{ duration: 0.28, ease: "easeOut" }}
            className="relative w-full max-w-[410px] rounded-3xl bg-gradient-to-b from-[#10274A] via-[#0A1A33] to-[#071324] border-2 border-gold/55 p-6 shadow-[0_24px_70px_rgba(0,0,0,0.85),0_0_40px_rgba(245,208,118,0.2)]"
          >
            {/* Khung viền mạ vàng bên trong thiệp */}
            <div className="absolute inset-2.5 rounded-2xl border border-gold/20 pointer-events-none" />

            <button
              type="button"
              onClick={onClose}
              aria-label="Đóng thiệp Giáng Sinh"
              className="absolute top-3 right-3 min-w-[44px] min-h-[44px] rounded-full flex items-center justify-center text-cream-muted hover:text-cream hover:bg-white/10 transition"
            >
              <X className="w-5 h-5" aria-hidden="true" />
            </button>

            <div className="flex flex-col items-center text-center pt-2">
              <div
                className="w-14 h-14 rounded-full bg-gold/15 border border-gold/45 flex items-center justify-center shadow-[0_0_24px_rgba(245,208,118,0.28)]"
                style={{ color: charmMeta.accent }}
              >
                <CharmIcon type={wish.charm_type} className="w-7 h-7" />
              </div>

              <p className="mt-3 text-[11px] uppercase tracking-[0.2em] text-gold flex items-center gap-1">
                <Sparkles className="w-3 h-3" aria-hidden="true" />
                <span>Thiệp Giáng Sinh Nhiệm Màu</span>
                <Sparkles className="w-3 h-3" aria-hidden="true" />
              </p>

              <h2
                id="christmas-card-title"
                className="mt-1 font-serif text-xl font-bold text-cream"
              >
                Gửi từ {wish.sender_name}
              </h2>

              <div className="w-16 h-[1px] bg-gradient-to-r from-transparent via-gold/60 to-transparent my-4" />

              <p className="text-sm sm:text-[15px] leading-relaxed text-cream whitespace-pre-wrap break-words px-2 max-h-[240px] overflow-y-auto">
                “{wish.message ?? "Lời chúc vẫn đang được niêm phong chờ đêm Giáng Sinh."}”
              </p>

              <p className="mt-5 text-[11px] text-cream-muted/80">
                Gửi ngày{" "}
                {new Date(wish.created_at).toLocaleDateString("vi-VN", {
                  day: "2-digit",
                  month: "2-digit",
                  year: "numeric",
                })}
              </p>

              {error && (
                <p role="alert" className="mt-3 text-xs text-rose-300">
                  {error}
                </p>
              )}

              {isOwner && (
                <button
                  type="button"
                  onClick={handleDelete}
                  disabled={deleting}
                  className="mt-5 min-h-[44px] px-4 rounded-xl bg-rose-950/60 hover:bg-rose-900/70 border border-rose-400/35 text-rose-200 text-xs font-medium inline-flex items-center gap-1.5 transition active:scale-95 disabled:opacity-50"
                >
                  <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>{deleting ? "Đang xóa..." : "Xóa lời chúc spam"}</span>
                </button>
              )}
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
