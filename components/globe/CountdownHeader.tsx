"use client";

import React, { useEffect, useState } from "react";
import { Lock, Sparkles } from "lucide-react";

interface CountdownHeaderProps {
  title: string;
  unlockTimestampMs: number;
  isUnlocked: boolean;
  wishCount: number;
}

interface TimeLeft {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
}

function calcTimeLeft(targetMs: number): TimeLeft {
  const diff = Math.max(0, targetMs - Date.now());
  const totalSeconds = Math.floor(diff / 1000);
  return {
    days: Math.floor(totalSeconds / 86400),
    hours: Math.floor((totalSeconds % 86400) / 3600),
    minutes: Math.floor((totalSeconds % 3600) / 60),
    seconds: totalSeconds % 60,
  };
}

export function CountdownHeader({
  title,
  unlockTimestampMs,
  isUnlocked,
  wishCount,
}: CountdownHeaderProps) {
  const [mounted, setMounted] = useState(false);
  const [timeLeft, setTimeLeft] = useState<TimeLeft>(() =>
    calcTimeLeft(unlockTimestampMs)
  );

  useEffect(() => {
    setMounted(true);
    setTimeLeft(calcTimeLeft(unlockTimestampMs));
    const timer = window.setInterval(() => {
      setTimeLeft(calcTimeLeft(unlockTimestampMs));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [unlockTimestampMs]);

  const pad = (n: number) => String(n).padStart(2, "0");

  return (
    <header className="w-full text-center space-y-2.5 pt-2">
      <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/[0.06] border border-gold/25 text-[11px] font-medium tracking-wider uppercase text-gold">
        <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
        <span>{wishCount} điều ước đã gửi gắm</span>
      </div>

      <h1 className="font-serif text-2xl sm:text-[26px] font-bold leading-snug text-cream px-2 drop-shadow-[0_2px_12px_rgba(245,208,118,0.22)]">
        {title}
      </h1>

      {isUnlocked ? (
        <div className="mx-auto inline-flex items-center gap-2 px-4 py-2 rounded-2xl bg-gold/15 border border-gold/45 text-gold-bright text-xs sm:text-sm font-medium shadow-[0_0_24px_rgba(245,208,118,0.2)]">
          <Sparkles className="w-4 h-4 shrink-0 text-gold" aria-hidden="true" />
          <span>Giáng Sinh đã mở khóa — chạm vào charm để đọc thiệp!</span>
        </div>
      ) : (
        <div
          className="mx-auto max-w-[340px] rounded-2xl px-3.5 py-2.5 bg-[#0B1D36]/75 backdrop-blur-md border border-gold/25 shadow-[0_8px_24px_rgba(0,0,0,0.35)]"
          aria-label="Đồng hồ đếm ngược đến 00:00 ngày 25/12 giờ Việt Nam"
        >
          <div className="flex items-center justify-center gap-1.5 text-[11px] text-cream-muted mb-1.5">
            <Lock className="w-3.5 h-3.5 text-gold" aria-hidden="true" />
            <span>Mở khóa lúc 00:00 ngày 25/12 (GMT+7)</span>
          </div>

          <div className="grid grid-cols-4 gap-2">
            {[
              { label: "Ngày", val: mounted ? pad(timeLeft.days) : "--" },
              { label: "Giờ", val: mounted ? pad(timeLeft.hours) : "--" },
              { label: "Phút", val: mounted ? pad(timeLeft.minutes) : "--" },
              { label: "Giây", val: mounted ? pad(timeLeft.seconds) : "--" },
            ].map((item) => (
              <div
                key={item.label}
                className="rounded-xl bg-midnight/85 border border-white/10 py-1.5 px-1"
              >
                <div className="font-serif text-base sm:text-lg font-bold text-gold tabular-nums leading-none">
                  {item.val}
                </div>
                <div className="text-[10px] text-cream-muted mt-1">
                  {item.label}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </header>
  );
}
