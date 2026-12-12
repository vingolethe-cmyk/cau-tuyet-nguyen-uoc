"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  Check,
  Copy,
  Music,
  PlusCircle,
  Smartphone,
  Sparkles,
  VolumeX,
  Wind,
} from "lucide-react";
import type { GlobeRecord, WishPublicDTO } from "@/lib/types";
import { getMusicBox } from "@/lib/musicBox";
import { SnowGlobeStage } from "./SnowGlobeStage";
import { CountdownHeader } from "./CountdownHeader";
import { WishCharmsLayer } from "./WishCharmsLayer";
import { SendWishModal } from "@/components/wishes/SendWishModal";
import { WishDetailModal } from "@/components/wishes/WishDetailModal";

interface DeviceMotionEventIOS extends DeviceMotionEvent {
  requestPermission?: () => Promise<"granted" | "denied">;
}

interface PublicGlobeClientProps {
  globe: GlobeRecord;
  initialWishes: WishPublicDTO[];
  isOwner: boolean;
  isUnlocked: boolean;
  unlockTimestampMs: number;
}

export function PublicGlobeClient({
  globe,
  initialWishes,
  isOwner,
  isUnlocked,
  unlockTimestampMs,
}: PublicGlobeClientProps) {
  const [wishes, setWishes] = useState<WishPublicDTO[]>(initialWishes);
  const [shakeNonce, setShakeNonce] = useState(0);
  const [incomingOrbNonce, setIncomingOrbNonce] = useState(0);
  const [isMusicPlaying, setIsMusicPlaying] = useState(false);
  const [isSendOpen, setIsSendOpen] = useState(false);
  const [activeWish, setActiveWish] = useState<WishPublicDTO | null>(null);
  const [copied, setCopied] = useState(false);
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  // Hỗ trợ xin quyền cảm biến chuyển động trên iOS 13+
  const [needsIosMotionPerm, setNeedsIosMotionPerm] = useState(false);
  const [motionGranted, setMotionGranted] = useState(false);
  const lastShakeAtRef = useRef(0);

  const showToast = useCallback((msg: string) => {
    setToastMsg(msg);
    window.setTimeout(() => {
      setToastMsg((curr) => (curr === msg ? null : curr));
    }, 3200);
  }, []);

  const triggerShake = useCallback(() => {
    const now = Date.now();
    if (now - lastShakeAtRef.current < 550) return;
    lastShakeAtRef.current = now;
    setShakeNonce((n) => n + 1);
  }, []);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const dm = window.DeviceMotionEvent as unknown as
      | { requestPermission?: () => Promise<"granted" | "denied"> }
      | undefined;

    if (dm && typeof dm.requestPermission === "function") {
      setNeedsIosMotionPerm(true);
    } else if (dm) {
      setMotionGranted(true);
    }
  }, []);

  useEffect(() => {
    if (!motionGranted || typeof window === "undefined") return;

    let lastX = 0;
    let lastY = 0;
    let lastZ = 0;
    let hasSample = false;

    const onMotion = (event: DeviceMotionEventIOS) => {
      const acc = event.accelerationIncludingGravity;
      if (!acc || acc.x === null || acc.y === null || acc.z === null) return;
      if (hasSample) {
        const delta =
          Math.abs(acc.x - lastX) +
          Math.abs(acc.y - lastY) +
          Math.abs(acc.z - lastZ);
        if (delta > 23) {
          triggerShake();
        }
      }
      lastX = acc.x;
      lastY = acc.y;
      lastZ = acc.z;
      hasSample = true;
    };

    window.addEventListener("devicemotion", onMotion);
    return () => window.removeEventListener("devicemotion", onMotion);
  }, [motionGranted, triggerShake]);

  // Khởi tạo sẵn trình phát nhạc YouTube ẩn & dừng nhạc khi rời trang
  useEffect(() => {
    getMusicBox().preload();
    return () => {
      getMusicBox().stop();
    };
  }, []);

  const handleRequestIosMotion = async () => {
    try {
      const dm = window.DeviceMotionEvent as unknown as {
        requestPermission?: () => Promise<"granted" | "denied">;
      };
      if (dm && typeof dm.requestPermission === "function") {
        const state = await dm.requestPermission();
        if (state === "granted") {
          setMotionGranted(true);
          setNeedsIosMotionPerm(false);
          showToast("Đã bật cảm biến lắc điện thoại!");
        } else {
          showToast("Bạn đã từ chối quyền cảm biến chuyển động.");
        }
      }
    } catch {
      showToast("Thiết bị không hỗ trợ xin quyền cảm biến lúc này.");
    }
  };

  const handleToggleMusic = () => {
    const nextState = getMusicBox().toggle();
    setIsMusicPlaying(nextState);
  };

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      showToast("Đã sao chép link cầu tuyết để gửi bạn bè!");
      window.setTimeout(() => setCopied(false), 2400);
    } catch {
      showToast("Hãy sao chép đường dẫn trên thanh địa chỉ trình duyệt.");
    }
  };

  const handleWishCreated = (newWish: WishPublicDTO) => {
    setWishes((prev) => [newWish, ...prev]);
    setIncomingOrbNonce((n) => n + 1);
    window.setTimeout(() => {
      setShakeNonce((n) => n + 1);
    }, 360);
    showToast("Điều ước của bạn đã bay vào quả cầu tuyết!");
  };

  const handleWishDeleted = (wishId: string) => {
    setWishes((prev) => prev.filter((w) => w.id !== wishId));
    showToast("Đã xóa lời chúc khỏi quả cầu.");
  };

  return (
    <main className="relative w-full min-h-[100dvh] flex flex-col justify-between px-4 pt-3 pb-6 overflow-x-hidden">
      {/* Thanh điều hướng nhỏ trên cùng */}
      <div className="flex items-center justify-between gap-2">
        <Link
          href="/"
          className="min-h-[44px] px-3 rounded-xl bg-white/[0.04] hover:bg-white/[0.08] border border-white/10 inline-flex items-center gap-1.5 text-xs text-cream-muted hover:text-cream transition"
        >
          <Sparkles className="w-3.5 h-3.5 text-gold" aria-hidden="true" />
          <span>Trang chủ</span>
        </Link>

        {isOwner ? (
          <span className="px-3 py-1.5 rounded-full bg-gold/15 border border-gold/40 text-[11px] font-semibold text-gold">
            Cầu tuyết của bạn
          </span>
        ) : (
          <Link
            href="/"
            className="min-h-[44px] px-3 rounded-xl bg-white/[0.04] hover:bg-white/[0.08] border border-gold/25 inline-flex items-center gap-1.5 text-xs text-gold transition"
          >
            <PlusCircle className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Tạo cầu riêng</span>
          </Link>
        )}
      </div>

      {/* Header: Tên cầu + Đồng hồ đếm ngược 00:00 25/12 (GMT+7) */}
      <CountdownHeader
        title={globe.title}
        unlockTimestampMs={unlockTimestampMs}
        isUnlocked={isUnlocked}
        wishCount={wishes.length}
      />

      {/* Trung tâm: Quả cầu kính bóng + Đế hộp nhạc đồng thau + Charm bay lơ lửng */}
      <section aria-label="Quả cầu tuyết và các lời chúc" className="my-1">
        <WishCharmsLayer
          wishes={wishes}
          isUnlocked={isUnlocked}
          onSelectUnlockedWish={(w) => setActiveWish(w)}
        >
          <SnowGlobeStage
            scene={globe.scene}
            auroraColor={globe.aurora_color}
            plaqueText={globe.title}
            shakeNonce={shakeNonce}
            isMusicPlaying={isMusicPlaying}
            onToggleMusic={handleToggleMusic}
            incomingOrbNonce={incomingOrbNonce}
            size="lg"
          />
        </WishCharmsLayer>
      </section>

      {/* Cụm nút tương tác dưới cùng */}
      <section aria-label="Điều khiển cầu tuyết" className="w-full space-y-2.5 pt-2">
        {toastMsg && (
          <div
            role="status"
            aria-live="polite"
            className="w-full text-center py-2 px-3 rounded-xl bg-gold/15 border border-gold/40 text-xs font-medium text-gold-bright"
          >
            {toastMsg}
          </div>
        )}

        {/* Nút chính vàng kim phát sáng (+ nút Sao chép link cho chủ cầu) */}
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setIsSendOpen(true)}
            className="flex-1 min-h-[52px] px-4 rounded-2xl bg-gradient-to-r from-[#E4B752] via-[#F5D076] to-[#FFE59E] text-midnight font-bold text-sm shadow-[0_6px_28px_rgba(245,208,118,0.45)] hover:brightness-105 active:scale-[0.98] transition flex items-center justify-center gap-2"
          >
            <Sparkles className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>Gửi Lời Chúc</span>
          </button>

          {isOwner && (
            <button
              type="button"
              onClick={handleCopyLink}
              aria-label="Sao chép link cầu tuyết"
              className="min-h-[52px] px-3.5 rounded-2xl bg-[#0F2444]/85 hover:bg-[#153059] border border-gold/45 text-gold font-semibold text-xs inline-flex items-center justify-center gap-1.5 active:scale-95 transition shrink-0"
            >
              {copied ? (
                <>
                  <Check className="w-4 h-4 text-emerald-300" aria-hidden="true" />
                  <span>Đã chép</span>
                </>
              ) : (
                <>
                  <Copy className="w-4 h-4" aria-hidden="true" />
                  <span>Sao chép link</span>
                </>
              )}
            </button>
          )}
        </div>

        {/* Hàng nút phụ: Bật/Tắt nhạc hộp & Lắc cầu tuyết */}
        <div className="grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={handleToggleMusic}
            aria-pressed={isMusicPlaying}
            className={`min-h-[46px] px-3 rounded-2xl border text-xs font-semibold inline-flex items-center justify-center gap-2 active:scale-95 transition ${
              isMusicPlaying
                ? "bg-gold/20 border-gold text-gold-bright shadow-[0_0_18px_rgba(245,208,118,0.22)]"
                : "bg-white/[0.05] border-white/15 text-cream hover:border-gold/40"
            }`}
          >
            {isMusicPlaying ? (
              <>
                <Music className="w-4 h-4 text-gold animate-pulse" aria-hidden="true" />
                <span>Tắt nhạc hộp</span>
              </>
            ) : (
              <>
                <VolumeX className="w-4 h-4 text-cream-muted" aria-hidden="true" />
                <span>Bật nhạc hộp</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={triggerShake}
            className="min-h-[46px] px-3 rounded-2xl bg-white/[0.05] hover:bg-white/[0.09] border border-white/15 hover:border-gold/40 text-cream text-xs font-semibold inline-flex items-center justify-center gap-2 active:scale-95 transition"
          >
            <Wind className="w-4 h-4 text-sky-300" aria-hidden="true" />
            <span>Lắc cầu tuyết</span>
          </button>
        </div>

        {/* Nút xin quyền cảm biến lắc trên iOS (chỉ hiện trên thiết bị iOS cần cấp quyền) */}
        {needsIosMotionPerm && !motionGranted && (
          <button
            type="button"
            onClick={handleRequestIosMotion}
            className="w-full min-h-[44px] px-3 rounded-xl bg-white/[0.04] border border-white/10 text-[11px] text-cream-muted hover:text-cream inline-flex items-center justify-center gap-1.5 transition"
          >
            <Smartphone className="w-3.5 h-3.5 text-gold" aria-hidden="true" />
            <span>Cho phép cảm biến lắc điện thoại (iOS)</span>
          </button>
        )}
      </section>

      {/* Modal gửi điều ước */}
      <SendWishModal
        isOpen={isSendOpen}
        slug={globe.slug}
        globeTitle={globe.title}
        onClose={() => setIsSendOpen(false)}
        onWishCreated={handleWishCreated}
      />

      {/* Modal mở thiệp Giáng Sinh sau khi mở khóa */}
      <WishDetailModal
        wish={activeWish}
        isOwner={isOwner}
        onClose={() => setActiveWish(null)}
        onDeleted={handleWishDeleted}
      />
    </main>
  );
}
