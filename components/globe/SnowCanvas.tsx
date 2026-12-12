"use client";

import React, { useEffect, useRef } from "react";

interface SnowCanvasProps {
  shakeNonce: number;
}

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  r: number;
  phase: number;
  isGold: boolean;
  alpha: number;
}

/**
 * HTML5 Canvas 60fps mô phỏng tuyết rơi + bụi vàng lấp lánh bên trong quả cầu.
 * Không cấp phát bộ nhớ trong vòng lặp frame để giữ 60fps ổn định trên điện thoại.
 */
export function SnowCanvas({ shakeNonce }: SnowCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const energyRef = useRef<number>(0);
  const lastShakeRef = useRef<number>(0);

  useEffect(() => {
    if (shakeNonce > 0 && shakeNonce !== lastShakeRef.current) {
      lastShakeRef.current = shakeNonce;
      energyRef.current = 1.0;
    }
  }, [shakeNonce]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const prefersReduced =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    let width = 280;
    let height = 280;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      if (rect.width > 0 && rect.height > 0) {
        width = rect.width;
        height = rect.height;
        canvas.width = Math.round(width * dpr);
        canvas.height = Math.round(height * dpr);
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      }
    };

    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(canvas);

    const count = prefersReduced ? 42 : 96;
    const particles: Particle[] = Array.from({ length: count }, (_, i) => {
      const isGold = i % 4 === 0;
      return {
        x: Math.random() * width,
        y: Math.random() * height,
        vx: (Math.random() - 0.5) * 0.4,
        vy: isGold ? 0.25 + Math.random() * 0.45 : 0.45 + Math.random() * 0.85,
        r: isGold ? 1.1 + Math.random() * 1.6 : 1.3 + Math.random() * 2.4,
        phase: Math.random() * Math.PI * 2,
        isGold,
        alpha: isGold ? 0.55 + Math.random() * 0.45 : 0.45 + Math.random() * 0.5,
      };
    });

    let rafId = 0;
    let prevTime = performance.now();

    const render = (now: number) => {
      const dt = Math.min((now - prevTime) / 16.667, 2.2);
      prevTime = now;

      ctx.clearRect(0, 0, width, height);

      const energy = energyRef.current;
      if (energy > 0.005) {
        // Khi vừa lắc mạnh (energy >= 0.96), truyền xung xoáy lốc cho từng hạt
        if (energy > 0.95) {
          for (let i = 0; i < particles.length; i++) {
            const p = particles[i];
            const angle = Math.random() * Math.PI * 2;
            const speed = (2.8 + Math.random() * 4.5) * (prefersReduced ? 0.4 : 1);
            p.vx += Math.cos(angle) * speed;
            p.vy += Math.sin(angle) * speed - 1.6;
          }
        }
        energyRef.current *= Math.pow(0.965, dt);
      } else {
        energyRef.current = 0;
      }

      const cx = width * 0.5;
      const cy = height * 0.5;
      const maxR = Math.min(width, height) * 0.485;

      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        p.phase += 0.028 * dt;

        // Lực hồi tiếp về tốc độ rơi tự nhiên êm ái
        const targetVy = p.isGold ? 0.36 : 0.72;
        const sway = Math.sin(p.phase) * (p.isGold ? 0.35 : 0.28);
        p.vx = p.vx * Math.pow(0.94, dt) + sway * 0.06 * dt;
        p.vy = p.vy * Math.pow(0.95, dt) + targetVy * 0.05 * dt;

        p.x += p.vx * dt;
        p.y += p.vy * dt;

        // Giữ hạt trong lòng cầu tròn
        const dx = p.x - cx;
        const dy = p.y - cy;
        const dist = Math.hypot(dx, dy);

        if (p.y > height * 0.89 || dist > maxR) {
          if (energyRef.current > 0.25 && dist > maxR) {
            // Bật nhẹ lại từ vách kính cầu khi đang bão tuyết
            const nx = dx / (dist || 1);
            const ny = dy / (dist || 1);
            p.x = cx + nx * (maxR - 2);
            p.y = cy + ny * (maxR - 2);
            p.vx = -p.vx * 0.65;
            p.vy = -Math.abs(p.vy) * 0.55;
          } else {
            // Tái sinh hạt tuyết từ vòm trên của cầu
            const spread = (Math.random() - 0.5) * width * 0.72;
            p.x = cx + spread;
            p.y = height * 0.08 + Math.random() * 14;
            p.vx = (Math.random() - 0.5) * 0.4;
            p.vy = targetVy;
          }
        }

        const twinkle = p.isGold
          ? 0.55 + 0.45 * Math.sin(p.phase * 2.4)
          : 0.82 + 0.18 * Math.sin(p.phase);
        const boost = p.isGold && energyRef.current > 0.1 ? 1.25 : 1;
        const finalAlpha = Math.min(1, p.alpha * twinkle * boost);

        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        if (p.isGold) {
          ctx.fillStyle = `rgba(245, 208, 118, ${finalAlpha.toFixed(3)})`;
        } else {
          ctx.fillStyle = `rgba(253, 248, 238, ${finalAlpha.toFixed(3)})`;
        }
        ctx.fill();
      }

      rafId = window.requestAnimationFrame(render);
    };

    rafId = window.requestAnimationFrame(render);

    return () => {
      window.cancelAnimationFrame(rafId);
      ro.disconnect();
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      className="absolute inset-0 w-full h-full rounded-full pointer-events-none"
      aria-hidden="true"
    />
  );
}
