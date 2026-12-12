"use client";

import React from "react";
import { motion, AnimatePresence } from "framer-motion";
import type { AuroraColor, SceneType } from "@/lib/types";
import { AURORA_OPTIONS } from "@/lib/types";
import { SnowGlobeScene } from "./SnowGlobeScene";
import { SnowCanvas } from "./SnowCanvas";

interface SnowGlobeStageProps {
  scene: SceneType;
  auroraColor: AuroraColor;
  plaqueText?: string;
  shakeNonce?: number;
  isMusicPlaying?: boolean;
  onToggleMusic?: () => void;
  incomingOrbNonce?: number;
  size?: "md" | "lg";
}

export function SnowGlobeStage({
  scene,
  auroraColor,
  plaqueText = "Cầu Tuyết Nguyện Ước",
  shakeNonce = 0,
  isMusicPlaying = false,
  onToggleMusic,
  incomingOrbNonce = 0,
  size = "lg",
}: SnowGlobeStageProps) {
  const aurora =
    AURORA_OPTIONS.find((item) => item.id === auroraColor) ?? AURORA_OPTIONS[0];

  const domeSizeClass =
    size === "lg"
      ? "w-[264px] h-[264px] sm:w-[288px] sm:h-[288px]"
      : "w-[224px] h-[224px]";

  const pedestalWidthClass =
    size === "lg" ? "w-[228px] sm:w-[248px]" : "w-[196px]";

  return (
    <div className="relative flex flex-col items-center justify-center select-none">
      {/* Hào quang cực quang tỏa sau lưng cầu */}
      <div
        className="absolute -inset-6 rounded-full blur-3xl opacity-55 pointer-events-none transition-colors duration-700"
        style={{
          background: `radial-gradient(circle, ${aurora.primary}55 0%, ${aurora.secondary}38 48%, transparent 74%)`,
        }}
      />

      {/* Khối cầu + đế rung vật lý khi lắc */}
      <motion.div
        key={shakeNonce}
        animate={
          shakeNonce > 0
            ? {
                rotate: [0, -5, 5.5, -4, 3, -1.5, 0],
                x: [0, -7, 8, -6, 4, -2, 0],
              }
            : { rotate: 0, x: 0 }
        }
        transition={{ duration: 0.58, ease: "easeOut" }}
        className="relative flex flex-col items-center"
      >
        {/* QUẢ CẦU THỦY TINH KÍNH BÓNG */}
        <div
          className={`relative ${domeSizeClass} rounded-full overflow-hidden z-10`}
          style={{
            boxShadow: `
              0 18px 45px rgba(2, 8, 20, 0.78),
              0 0 36px ${aurora.glow},
              inset 0 0 26px rgba(255, 255, 255, 0.24),
              inset -14px -18px 32px rgba(7, 19, 36, 0.65),
              inset 10px 12px 24px rgba(255, 255, 255, 0.22)
            `,
            border: "1.5px solid rgba(253, 248, 238, 0.34)",
          }}
        >
          {/* 1. Cảnh bên trong cầu (đã tách riêng SnowGlobeScene.tsx) */}
          <SnowGlobeScene scene={scene} auroraColor={auroraColor} />

          {/* 2. Hiệu ứng Canvas 60fps tuyết + bụi vàng */}
          <SnowCanvas shakeNonce={shakeNonce} />

          {/* 3. Phản quang kính cong 3D (Specular Glass Highlights) */}
          <svg
            viewBox="0 0 280 280"
            className="absolute inset-0 w-full h-full pointer-events-none"
            aria-hidden="true"
          >
            {/* Vệt sáng vòm kính trái trên */}
            <path
              d="M46 96 C58 50, 98 24, 144 22 C110 30, 74 58, 58 102 C54 112, 43 108, 46 96 Z"
              fill="rgba(255, 255, 255, 0.34)"
            />
            {/* Chấm sáng phản chiếu nhỏ */}
            <ellipse
              cx="52"
              cy="122"
              rx="4.5"
              ry="8"
              transform="rotate(-18 52 122)"
              fill="rgba(255, 255, 255, 0.25)"
            />
            {/* Ánh viền khúc xạ bên phải */}
            <path
              d="M244 104 C258 148, 242 204, 204 236 C230 202, 244 152, 236 108 Z"
              fill="rgba(245, 208, 118, 0.16)"
            />
          </svg>

          {/* 4. Hiệu ứng đốm sáng điều ước bay vút vào lòng cầu & bung hạt vàng */}
          <AnimatePresence>
            {incomingOrbNonce > 0 && (
              <motion.div
                key={incomingOrbNonce}
                initial={{ opacity: 0, y: 130, scale: 0.4 }}
                animate={{
                  opacity: [0, 1, 1, 0],
                  y: [130, 10, -8, -14],
                  scale: [0.4, 1.15, 1.8, 2.4],
                }}
                exit={{ opacity: 0 }}
                transition={{ duration: 1.05, ease: "easeOut" }}
                className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 pointer-events-none"
              >
                <div
                  className="w-8 h-8 rounded-full"
                  style={{
                    background:
                      "radial-gradient(circle, #FFFBEB 0%, #F5D076 45%, rgba(245,208,118,0) 75%)",
                    boxShadow: "0 0 28px 10px rgba(245, 208, 118, 0.75)",
                  }}
                />
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* ĐẾ HỘP NHẠC ĐỒNG THAU CỔ ĐIỂN + TAY QUAY DÂY CÓT */}
        <div className={`relative -mt-5 z-20 flex items-center justify-center ${pedestalWidthClass}`}>
          {/* Thân đế đồng thau nhiều tầng */}
          <div className="relative w-full flex flex-col items-center">
            {/* Vành cổ đồng ôm đáy cầu */}
            <div
              className="w-[84%] h-3.5 rounded-t-full border-t border-gold/60"
              style={{
                background:
                  "linear-gradient(90deg, #5B3E11 0%, #C89B3C 24%, #FFF0B8 50%, #B68938 78%, #4A310B 100%)",
              }}
            />

            {/* Thân hộp nhạc hình thang bo mềm */}
            <div
              className="relative w-full h-14 rounded-xl border border-gold/45 flex items-center justify-center px-4 shadow-[0_14px_30px_rgba(0,0,0,0.72)]"
              style={{
                background:
                  "linear-gradient(90deg, #432C0A 0%, #9A6F21 18%, #E6BE6A 48%, #9A6F21 82%, #3D2808 100%)",
              }}
            >
              {/* Đường chỉ khắc chạm đồng thau */}
              <div className="absolute inset-x-2.5 top-1.5 h-[1px] bg-cream/35" />
              <div className="absolute inset-x-2.5 bottom-1.5 h-[1px] bg-abyss/55" />

              {/* Bảng tên khắc trên đế đồng */}
              <div
                className="w-[92%] px-2.5 py-1 rounded-md border border-gold/50 bg-[#1B1206]/80 shadow-inner"
              >
                <p className="font-serif text-[10.5px] sm:text-xs font-medium tracking-tight text-gold-bright truncate text-center">
                  {plaqueText}
                </p>
              </div>
            </div>

            {/* Chân đế dưới cùng */}
            <div
              className="w-[106%] h-3 -mt-0.5 rounded-b-xl rounded-t-sm border-t border-gold/40 shadow-lg"
              style={{
                background:
                  "linear-gradient(90deg, #2F1E05 0%, #855E1A 25%, #D5AC58 50%, #855E1A 75%, #2F1E05 100%)",
              }}
            />
          </div>

          {/* TAY QUAY LÊN DÂY CÓT HỘP NHẠC (xoay đều khi phát nhạc) */}
          <button
            type="button"
            onClick={onToggleMusic}
            aria-label={isMusicPlaying ? "Tắt hộp nhạc dây cót" : "Bật hộp nhạc dây cót"}
            aria-pressed={isMusicPlaying}
            title={isMusicPlaying ? "Đang phát hộp nhạc (Bấm để dừng)" : "Bấm để lên dây cót hộp nhạc"}
            className="absolute -right-8 top-2.5 w-11 h-11 flex items-center justify-start focus:outline-none focus-visible:ring-2 focus-visible:ring-gold rounded-full group"
          >
            {/* Trục nối ngang ra khỏi thân hộp nhạc */}
            <span
              className="w-3.5 h-2 rounded-r-sm border-y border-gold/50"
              style={{
                background: "linear-gradient(180deg, #F5D076 0%, #7C5816 100%)",
              }}
            />
            {/* Tai vặn dây cót hình cánh bướm cổ điển */}
            <motion.svg
              viewBox="0 0 28 28"
              className="w-7 h-7 -ml-1 text-gold drop-shadow-[0_2px_6px_rgba(245,208,118,0.45)] group-hover:scale-105 transition-transform"
              animate={isMusicPlaying ? { rotate: 360 } : { rotate: 0 }}
              transition={
                isMusicPlaying
                  ? { repeat: Infinity, duration: 3.2, ease: "linear" }
                  : { duration: 0.3 }
              }
              aria-hidden="true"
            >
              <circle cx="14" cy="14" r="3" fill="#F5D076" />
              <path
                d="M14 11 C9 4, 20 4, 14 11 Z M14 17 C9 24, 20 24, 14 17 Z"
                fill="none"
                stroke="#F5D076"
                strokeWidth="2.2"
              />
              <circle cx="14" cy="6.5" r="2.2" fill="none" stroke="#FFE59E" strokeWidth="1.6" />
              <circle cx="14" cy="21.5" r="2.2" fill="none" stroke="#FFE59E" strokeWidth="1.6" />
            </motion.svg>
          </button>
        </div>
      </motion.div>
    </div>
  );
}
