"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, Check, LogOut, Sparkles } from "lucide-react";
import {
  AURORA_OPTIONS,
  SCENE_OPTIONS,
  type AuroraColor,
  type SceneType,
} from "@/lib/types";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";
import { SnowGlobeStage } from "@/components/globe/SnowGlobeStage";

interface CreateGlobeFormProps {
  defaultNameHint: string;
}

export function CreateGlobeForm({ defaultNameHint }: CreateGlobeFormProps) {
  const router = useRouter();
  const [title, setTitle] = useState(
    `Cầu Tuyết Nguyện Ước của ${defaultNameHint}`
  );
  const [scene, setScene] = useState<SceneType>("village");
  const [auroraColor, setAuroraColor] = useState<AuroraColor>("emerald-violet");
  const [shakeNonce, setShakeNonce] = useState(0);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSignOut = async () => {
    const supabase = createSupabaseBrowserClient();
    await supabase.auth.signOut();
    router.push("/");
    router.refresh();
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanTitle = title.trim();
    if (!cleanTitle || cleanTitle.length > 80) {
      setError("Tên cầu tuyết cần từ 1 đến 80 ký tự.");
      return;
    }

    setSubmitting(true);
    setError(null);

    try {
      const res = await fetch("/api/globes", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: cleanTitle,
          scene,
          aurora_color: auroraColor,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Không thể tạo cầu tuyết lúc này.");
      }

      router.push(`/g/${data.globe.slug}`);
      router.refresh();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Đã xảy ra lỗi khi tạo cầu."
      );
      setSubmitting(false);
    }
  };

  return (
    <main className="w-full min-h-[100dvh] px-4 pt-4 pb-8 flex flex-col justify-between overflow-x-hidden">
      {/* Thanh điều hướng */}
      <div className="flex items-center justify-between">
        <Link
          href="/"
          className="min-h-[44px] px-3 rounded-xl bg-white/[0.04] border border-white/10 inline-flex items-center gap-1.5 text-xs text-cream-muted hover:text-cream transition"
        >
          <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
          <span>Quay lại</span>
        </Link>

        <button
          type="button"
          onClick={handleSignOut}
          className="min-h-[44px] px-3 rounded-xl bg-white/[0.04] border border-white/10 inline-flex items-center gap-1.5 text-xs text-cream-muted hover:text-cream transition"
        >
          <LogOut className="w-3.5 h-3.5" aria-hidden="true" />
          <span>Đăng xuất</span>
        </button>
      </div>

      {/* Tiêu đề & Bản xem trước cầu tuyết thời gian thực */}
      <div className="text-center mt-2 mb-3">
        <h1 className="font-serif text-2xl font-bold text-cream">
          Chế Tác Cầu Tuyết Của Bạn
        </h1>
        <p className="text-xs text-cream-muted mt-1">
          Tùy chỉnh phong cảnh & sắc màu cực quang bên trong quả cầu
        </p>
      </div>

      <div className="my-1 flex justify-center">
        <SnowGlobeStage
          scene={scene}
          auroraColor={auroraColor}
          plaqueText={title.trim() || "Cầu Tuyết Nguyện Ước"}
          shakeNonce={shakeNonce}
          size="md"
        />
      </div>

      <form onSubmit={handleSubmit} className="space-y-4 mt-3">
        {/* 1. Tên hiển thị */}
        <div>
          <div className="flex items-center justify-between mb-1.5">
            <label
              htmlFor="globe-title"
              className="text-xs font-semibold text-cream"
            >
              1. Tên hiển thị trên cầu tuyết
            </label>
            <span className="text-[11px] text-cream-muted tabular-nums">
              {title.length}/80
            </span>
          </div>
          <input
            id="globe-title"
            type="text"
            required
            maxLength={80}
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Cầu Tuyết Nguyện Ước của..."
            className="w-full min-h-[46px] rounded-2xl bg-[#0B1D36]/90 border border-white/15 px-3.5 text-sm text-cream placeholder:text-cream-muted/45 focus:outline-none focus:border-gold focus:ring-1 focus:ring-gold"
          />
        </div>

        {/* 2. Chọn phong cảnh trong cầu */}
        <fieldset>
          <legend className="text-xs font-semibold text-cream mb-2">
            2. Chọn phong cảnh bên trong cầu
          </legend>
          <div className="space-y-2">
            {SCENE_OPTIONS.map((item) => {
              const active = scene === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    setScene(item.id);
                    setShakeNonce((n) => n + 1);
                  }}
                  aria-pressed={active}
                  className={`w-full min-h-[54px] px-3.5 py-2.5 rounded-2xl border text-left flex items-center justify-between gap-3 transition active:scale-[0.99] ${
                    active
                      ? "bg-gold/15 border-gold text-cream shadow-[0_0_20px_rgba(245,208,118,0.18)]"
                      : "bg-[#0B1D36]/65 border-white/10 text-cream-muted hover:border-white/25"
                  }`}
                >
                  <div>
                    <div className="text-xs sm:text-sm font-semibold text-cream">
                      {item.name}
                    </div>
                    <div className="text-[11px] text-cream-muted mt-0.5">
                      {item.subtitle}
                    </div>
                  </div>
                  {active && (
                    <span className="w-6 h-6 rounded-full bg-gold text-midnight flex items-center justify-center shrink-0">
                      <Check className="w-3.5 h-3.5" aria-hidden="true" />
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </fieldset>

        {/* 3. Chọn màu cực quang */}
        <fieldset>
          <legend className="text-xs font-semibold text-cream mb-2">
            3. Chọn sắc màu Cực Quang
          </legend>
          <div className="grid grid-cols-2 gap-2">
            {AURORA_OPTIONS.map((item) => {
              const active = auroraColor === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setAuroraColor(item.id)}
                  aria-pressed={active}
                  className={`min-h-[48px] px-3 py-2 rounded-2xl border flex items-center gap-2.5 text-left transition active:scale-95 ${
                    active
                      ? "bg-white/10 border-gold text-cream shadow-[0_0_16px_rgba(245,208,118,0.2)]"
                      : "bg-[#0B1D36]/65 border-white/10 text-cream-muted hover:border-white/25"
                  }`}
                >
                  <span
                    className="w-5 h-5 rounded-full shrink-0 border border-white/30"
                    style={{
                      background: `linear-gradient(135deg, ${item.primary} 0%, ${item.secondary} 100%)`,
                    }}
                  />
                  <span className="text-xs font-medium leading-tight">
                    {item.name}
                  </span>
                </button>
              );
            })}
          </div>
        </fieldset>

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
          className="w-full min-h-[52px] rounded-2xl bg-gradient-to-r from-[#E4B752] via-[#F5D076] to-[#FFE59E] text-midnight font-bold text-sm shadow-[0_8px_28px_rgba(245,208,118,0.42)] hover:brightness-105 active:scale-[0.98] transition flex items-center justify-center gap-2 disabled:opacity-55"
        >
          <Sparkles className="w-4 h-4" aria-hidden="true" />
          <span>
            {submitting ? "Đang niêm phong & tạo link..." : "Hoàn Tất & Tạo Link Cầu Tuyết"}
          </span>
        </button>
      </form>
    </main>
  );
}
