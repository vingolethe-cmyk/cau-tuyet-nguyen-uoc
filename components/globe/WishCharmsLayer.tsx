"use client";

import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ChevronLeft, ChevronRight, Lock, Sparkles } from "lucide-react";
import type { WishPublicDTO } from "@/lib/types";
import { CHARM_OPTIONS } from "@/lib/types";
import { CharmIcon } from "@/components/icons/CharmIcon";

export const WISHES_PER_PAGE = 8;

interface WishCharmsLayerProps {
  wishes: WishPublicDTO[];
  isUnlocked: boolean;
  onSelectUnlockedWish: (wish: WishPublicDTO) => void;
  children: React.ReactNode; // Quả cầu tuyết ở trung tâm
}

// 4 vị trí góc ôm quanh vòm cầu tròn (không che cảnh trung tâm, không tràn khung 390px)
const ORBIT_SLOTS = [
  "top-1 left-0",
  "top-1 right-0",
  "bottom-16 left-0",
  "bottom-16 right-0",
];

export function WishCharmsLayer({
  wishes,
  isUnlocked,
  onSelectUnlockedWish,
  children,
}: WishCharmsLayerProps) {
  const [page, setPage] = useState(0);
  const [shakingWishId, setShakingWishId] = useState<string | null>(null);
  const [lockedNotice, setLockedNotice] = useState<{
    id: string;
    senderName: string;
  } | null>(null);

  const totalPages = Math.max(1, Math.ceil(wishes.length / WISHES_PER_PAGE));
  const safePage = Math.min(page, totalPages - 1);
  const pageWishes = wishes.slice(
    safePage * WISHES_PER_PAGE,
    (safePage + 1) * WISHES_PER_PAGE
  );

  const orbitWishes = pageWishes.slice(0, 4);
  const lowerConstellationWishes = pageWishes.slice(4, 8);

  const handleCharmClick = (wish: WishPublicDTO) => {
    if (!isUnlocked) {
      setShakingWishId(wish.id);
      setLockedNotice({ id: wish.id, senderName: wish.sender_name });
      window.setTimeout(() => {
        setShakingWishId((curr) => (curr === wish.id ? null : curr));
      }, 520);
      return;
    }
    onSelectUnlockedWish(wish);
  };

  return (
    <div className="relative w-full flex flex-col items-center">
      {/* Vùng sân khấu cầu tuyết + 4 charm bay quanh vòm cầu */}
      <div className="relative w-full flex items-center justify-center py-5 min-h-[340px]">
        {children}

        {orbitWishes.map((wish, idx) => (
          <div
            key={wish.id}
            className={`absolute ${ORBIT_SLOTS[idx]} z-30 max-w-[136px]`}
          >
            <CharmPill
              wish={wish}
              index={idx}
              isUnlocked={isUnlocked}
              isShaking={shakingWishId === wish.id}
              onClick={() => handleCharmClick(wish)}
            />
          </div>
        ))}
      </div>

      {/* Các charm thứ 5–8 bay lơ lửng thành dải chòm sao ngay dưới đế cầu */}
      {lowerConstellationWishes.length > 0 && (
        <div className="w-full flex flex-wrap items-center justify-center gap-2 px-1 mt-1 z-30">
          {lowerConstellationWishes.map((wish, idx) => (
            <CharmPill
              key={wish.id}
              wish={wish}
              index={idx + 4}
              isUnlocked={isUnlocked}
              isShaking={shakingWishId === wish.id}
              onClick={() => handleCharmClick(wish)}
            />
          ))}
        </div>
      )}

      {/* Khi chưa có lời chúc nào */}
      {wishes.length === 0 && (
        <p className="text-xs text-cream-muted/85 italic mt-1 text-center px-4">
          Quả cầu đang chờ điều ước đầu tiên tỏa sáng đêm nay...
        </p>
      )}

      {/* Thông báo khóa Time-lock khi bấm vào charm trước 25/12 */}
      <AnimatePresence mode="wait">
        {lockedNotice && !isUnlocked && (
          <motion.div
            key={lockedNotice.id}
            initial={{ opacity: 0, y: 6, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -4, scale: 0.96 }}
            transition={{ duration: 0.22 }}
            role="status"
            aria-live="polite"
            className="mt-2.5 inline-flex items-center gap-2 px-3.5 py-2 rounded-2xl bg-[#0D2240]/90 backdrop-blur-md border border-gold/40 text-xs text-cream shadow-[0_8px_24px_rgba(0,0,0,0.45)]"
          >
            <Lock className="w-3.5 h-3.5 text-gold shrink-0" aria-hidden="true" />
            <span>
              Điều ước của <strong className="text-gold">{lockedNotice.senderName}</strong>{" "}
              • Chờ đêm Giáng Sinh 25/12
            </span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Điều hướng phân trang nếu có nhiều hơn 8 lời chúc */}
      {totalPages > 1 && (
        <nav
          aria-label="Phân trang lời chúc"
          className="mt-3 flex items-center justify-center gap-3"
        >
          <button
            type="button"
            onClick={() => setPage((p) => Math.max(0, p - 1))}
            disabled={safePage === 0}
            aria-label="Trang lời chúc trước"
            className="min-w-[44px] min-h-[44px] rounded-xl bg-white/[0.06] border border-white/15 flex items-center justify-center text-cream disabled:opacity-35 hover:border-gold/50 active:scale-95 transition"
          >
            <ChevronLeft className="w-4 h-4" aria-hidden="true" />
          </button>
          <span className="text-xs text-cream-muted font-medium tabular-nums">
            Trang {safePage + 1} / {totalPages}
          </span>
          <button
            type="button"
            onClick={() => setPage((p) => Math.min(totalPages - 1, p + 1))}
            disabled={safePage >= totalPages - 1}
            aria-label="Trang lời chúc tiếp theo"
            className="min-w-[44px] min-h-[44px] rounded-xl bg-white/[0.06] border border-white/15 flex items-center justify-center text-cream disabled:opacity-35 hover:border-gold/50 active:scale-95 transition"
          >
            <ChevronRight className="w-4 h-4" aria-hidden="true" />
          </button>
        </nav>
      )}
    </div>
  );
}

function CharmPill({
  wish,
  index,
  isUnlocked,
  isShaking,
  onClick,
}: {
  wish: WishPublicDTO;
  index: number;
  isUnlocked: boolean;
  isShaking: boolean;
  onClick: () => void;
}) {
  const charmMeta =
    CHARM_OPTIONS.find((c) => c.id === wish.charm_type) ?? CHARM_OPTIONS[0];

  return (
    <motion.button
      type="button"
      onClick={onClick}
      animate={
        isShaking
          ? {
              x: [0, -6, 6, -4, 4, -2, 0],
              rotate: [0, -4, 4, -3, 3, 0],
            }
          : {
              y: [0, -5, 0],
            }
      }
      transition={
        isShaking
          ? { duration: 0.45, ease: "easeInOut" }
          : {
              duration: 3.6 + (index % 3) * 0.5,
              repeat: Infinity,
              ease: "easeInOut",
              delay: index * 0.25,
            }
      }
      aria-label={
        isUnlocked
          ? `Mở lời chúc từ ${wish.sender_name}`
          : `Lời chúc từ ${wish.sender_name}, đang khóa chờ đêm Giáng Sinh 25/12`
      }
      className="min-h-[44px] max-w-[146px] px-3 py-2 rounded-2xl bg-[#0D213F]/75 backdrop-blur-md border border-gold/35 hover:border-gold shadow-[0_6px_20px_rgba(0,0,0,0.42),0_0_15px_rgba(245,208,118,0.14)] flex items-center gap-2 text-left active:scale-95 transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-gold"
    >
      <span
        className="w-7 h-7 rounded-full flex items-center justify-center shrink-0 bg-white/[0.07] border border-white/10"
        style={{ color: charmMeta.accent }}
      >
        <CharmIcon type={wish.charm_type} className="w-4 h-4" />
      </span>
      <span className="min-w-0 flex-1">
        <span className="block text-xs font-semibold text-cream truncate">
          {wish.sender_name}
        </span>
        <span className="flex items-center gap-1 text-[10px] text-gold/90">
          {isUnlocked ? (
            <>
              <Sparkles className="w-2.5 h-2.5 shrink-0" aria-hidden="true" />
              <span>Mở thiệp</span>
            </>
          ) : (
            <>
              <Lock className="w-2.5 h-2.5 shrink-0" aria-hidden="true" />
              <span>25/12</span>
            </>
          )}
        </span>
      </span>
    </motion.button>
  );
}
