"use client";

import React from "react";
import type { AuroraColor, SceneType } from "@/lib/types";
import { AURORA_OPTIONS } from "@/lib/types";

export interface SnowGlobeSceneProps {
  scene: SceneType;
  auroraColor: AuroraColor;
}

/**
 * HƯỚNG DẪN THAY BẰNG ẢNH PNG TÁCH NỀN SAU NÀY:
 * Đặt ảnh PNG tách nền của bạn vào thư mục `public/scenes/` (ví dụ `public/scenes/village.png`)
 * rồi điền đường dẫn tương ứng vào `CUSTOM_SCENE_PNG` bên dưới.
 * Khi có đường dẫn ảnh, component sẽ tự động render ảnh PNG thay cho cảnh vector mặc định.
 */
const CUSTOM_SCENE_PNG: Partial<Record<SceneType, string>> = {
  // village: "/scenes/village.png",
  // train: "/scenes/train.png",
  // forest: "/scenes/forest.png",
};

export function SnowGlobeScene({ scene, auroraColor }: SnowGlobeSceneProps) {
  const aurora =
    AURORA_OPTIONS.find((item) => item.id === auroraColor) ?? AURORA_OPTIONS[0];
  const customPng = CUSTOM_SCENE_PNG[scene];

  return (
    <div className="relative w-full h-full overflow-hidden select-none pointer-events-none">
      {/* Bầu trời đêm sâu & dải cực quang bên trong cầu */}
      <div
        className="absolute inset-0"
        style={{
          background:
            "radial-gradient(circle at 50% 25%, #102647 0%, #071324 62%, #030914 100%)",
        }}
      />

      {/* Làn sóng Cực Quang chuyển động êm */}
      <div
        className="absolute -top-8 -left-10 -right-10 h-44 opacity-70 blur-xl animate-aurora-drift"
        style={{
          background: `radial-gradient(ellipse at 35% 40%, ${aurora.primary}88 0%, transparent 62%), radial-gradient(ellipse at 70% 55%, ${aurora.secondary}88 0%, transparent 65%)`,
        }}
      />

      {/* Bầu trời sao nhỏ lấp lánh */}
      <svg
        viewBox="0 0 260 260"
        className="absolute inset-0 w-full h-full opacity-75"
        aria-hidden="true"
      >
        <circle cx="48" cy="52" r="1.1" fill="#FDF8EE" />
        <circle cx="88" cy="34" r="1.4" fill="#F5D076" />
        <circle cx="136" cy="28" r="1" fill="#FDF8EE" />
        <circle cx="182" cy="42" r="1.5" fill="#FDF8EE" />
        <circle cx="212" cy="68" r="1.1" fill="#F5D076" />
        <circle cx="64" cy="82" r="0.9" fill="#FDF8EE" />
        <circle cx="158" cy="66" r="1.1" fill="#F5D076" />
        {/* Trăng lưỡi liềm mảnh */}
        <path
          d="M196 38a13 13 0 1012 19 10.5 10.5 0 01-12-19z"
          fill="#FDF8EE"
          fillOpacity="0.88"
        />
      </svg>

      {/* Nếu người dùng cấu hình ảnh PNG tách nền thì ưu tiên hiển thị PNG */}
      {customPng ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={customPng}
          alt=""
          className="absolute inset-x-3 bottom-3 w-[calc(100%-24px)] h-[78%] object-contain object-bottom drop-shadow-[0_8px_16px_rgba(0,0,0,0.5)]"
        />
      ) : (
        <>
          {scene === "village" && <VillageIllustration />}
          {scene === "train" && <TrainPineIllustration />}
          {scene === "forest" && (
            <AuroraForestIllustration
              primary={aurora.primary}
              secondary={aurora.secondary}
            />
          )}
        </>
      )}

      {/* Nền tuyết đọng dày dưới đáy cầu */}
      <svg
        viewBox="0 0 260 70"
        className="absolute inset-x-0 bottom-0 w-full h-[27%]"
        preserveAspectRatio="none"
        aria-hidden="true"
      >
        <defs>
          <linearGradient id="snow-bank" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#F8FAFC" />
            <stop offset="55%" stopColor="#DBEAFE" />
            <stop offset="100%" stopColor="#93C5FD" />
          </linearGradient>
        </defs>
        <path
          d="M0 24 Q65 6 130 20 T260 16 L260 70 L0 70 Z"
          fill="url(#snow-bank)"
          opacity="0.95"
        />
        <path
          d="M0 36 Q95 20 170 34 T260 28 L260 70 L0 70 Z"
          fill="#FFFFFF"
          opacity="0.85"
        />
      </svg>
    </div>
  );
}

function VillageIllustration() {
  return (
    <svg
      viewBox="0 0 260 260"
      className="absolute inset-0 w-full h-full"
      aria-hidden="true"
    >
      {/* Đồi tuyết xa */}
      <path
        d="M10 198 Q85 154 165 186 T255 188 L255 240 L10 240 Z"
        fill="#1E3A5F"
        opacity="0.7"
      />

      {/* Rừng thông nền sau */}
      <g fill="#12354B">
        <polygon points="46,136 32,188 60,188" />
        <polygon points="68,144 55,190 81,190" />
        <polygon points="196,132 180,190 212,190" />
        <polygon points="218,146 205,192 231,192" />
      </g>

      {/* Khói ống khói ấm */}
      <g fill="#FDF8EE" opacity="0.35">
        <circle cx="147" cy="112" r="4" />
        <circle cx="152" cy="102" r="5.5" />
        <circle cx="159" cy="91" r="7" />
      </g>

      {/* Ngôi nhà gỗ chính ở giữa */}
      <g>
        {/* Ống khói */}
        <rect x="142" y="118" width="10" height="22" rx="1" fill="#7C2D12" />
        <rect x="140" y="116" width="14" height="4" rx="2" fill="#F8FAFC" />

        {/* Thân nhà gỗ */}
        <rect x="96" y="146" width="68" height="46" rx="3" fill="#6D3B24" />
        {/* Hiên nhà nhỏ bên trái */}
        <rect x="70" y="160" width="30" height="32" rx="2" fill="#582F1D" />

        {/* Mái tuyết trắng dày */}
        <path
          d="M88 150 L130 116 L172 150 Z"
          fill="#7F1D1D"
        />
        <path
          d="M86 150 Q108 132 130 115 Q152 132 174 150 Q164 155 154 150 Q142 155 130 149 Q118 155 106 150 Q96 155 86 150 Z"
          fill="#F8FAFC"
        />
        <path d="M65 162 L85 144 L103 162 Z" fill="#F1F5F9" />

        {/* Cửa chính & Ô cửa sổ vàng ấm áp */}
        <rect x="123" y="166" width="14" height="26" rx="7" fill="#451A03" />
        <circle cx="133" cy="179" r="1.3" fill="#F5D076" />

        {/* Ánh sáng cửa sổ tỏa ấm */}
        <rect x="104" y="157" width="13" height="14" rx="2" fill="#FDE047" />
        <rect x="143" y="157" width="13" height="14" rx="2" fill="#FDE047" />
        <rect x="78" y="168" width="12" height="12" rx="2" fill="#F5D076" />
        {/* Khung cửa sổ */}
        <path
          d="M110.5 157v14M104 164h13M149.5 157v14M143 164h13"
          stroke="#6D3B24"
          strokeWidth="1.4"
        />
      </g>

      {/* Cây thông nhỏ phủ tuyết bên cạnh nhà */}
      <g>
        <polygon points="184,132 167,188 201,188" fill="#0F5132" />
        <polygon points="184,122 170,164 198,164" fill="#157347" />
        <polygon points="184,114 174,144 194,144" fill="#198754" />
        {/* Sao đỉnh thông */}
        <circle cx="184" cy="112" r="3.2" fill="#F5D076" />
        {/* Đèn trang trí */}
        <circle cx="180" cy="138" r="1.8" fill="#F5D076" />
        <circle cx="189" cy="149" r="1.8" fill="#FB7185" />
        <circle cx="177" cy="160" r="1.8" fill="#38BDF8" />
        <circle cx="188" cy="172" r="2" fill="#F5D076" />
      </g>

      {/* Cột đèn đường cổ điển */}
      <g>
        <rect x="55" y="156" width="2.6" height="34" fill="#1E293B" />
        <polygon points="51,156 61.5,156 59,147 53.5,147" fill="#FDE047" />
        <circle cx="56.3" cy="152" r="8" fill="#F5D076" opacity="0.28" />
      </g>
    </svg>
  );
}

function TrainPineIllustration() {
  return (
    <svg
      viewBox="0 0 260 260"
      className="absolute inset-0 w-full h-full"
      aria-hidden="true"
    >
      {/* Đồi tuyết nền */}
      <ellipse cx="130" cy="202" rx="105" ry="26" fill="#163252" />

      {/* Cây thông Giáng Sinh đại thụ ở trung tâm */}
      <g>
        <rect x="123" y="176" width="14" height="18" fill="#5C3317" />
        <polygon points="130,96 86,180 174,180" fill="#0D4A34" />
        <polygon points="130,82 94,154 166,154" fill="#136847" />
        <polygon points="130,68 104,126 156,126" fill="#1B855B" />

        {/* Dải ruy băng vàng kim uốn quanh thông */}
        <path
          d="M112 108 Q130 118 149 112 M101 136 Q130 148 159 138 M92 164 Q130 177 167 166"
          fill="none"
          stroke="#F5D076"
          strokeWidth="2.2"
          strokeLinecap="round"
        />

        {/* Ngôi sao Bethlehem tỏa sáng trên đỉnh */}
        <circle cx="130" cy="64" r="11" fill="#F5D076" opacity="0.28" />
        <path
          d="M130 53l2.6 6.2 6.7.6-5.1 4.4 1.5 6.6-5.7-3.5-5.7 3.5 1.5-6.6-5.1-4.4 6.7-.6L130 53z"
          fill="#F5D076"
        />

        {/* Quả châu lấp lánh */}
        <circle cx="122" cy="102" r="2.5" fill="#FB7185" />
        <circle cx="139" cy="122" r="2.7" fill="#38BDF8" />
        <circle cx="114" cy="145" r="2.8" fill="#F5D076" />
        <circle cx="145" cy="152" r="2.8" fill="#FB7185" />
        <circle cx="127" cy="164" r="2.8" fill="#FDE047" />
      </g>

      {/* Đường ray vòng cung dưới chân thông */}
      <path
        d="M52 192 Q130 205 208 192"
        fill="none"
        stroke="#94A3B8"
        strokeWidth="2.4"
      />

      {/* Đoàn tàu hỏa cổ tích Bắc Cực */}
      <g>
        {/* Khói đầu máy */}
        <circle cx="177" cy="157" r="3.6" fill="#FDF8EE" opacity="0.55" />
        <circle cx="170" cy="148" r="5" fill="#FDF8EE" opacity="0.38" />
        <circle cx="161" cy="140" r="6.2" fill="#FDF8EE" opacity="0.24" />

        {/* Toa quà phía sau */}
        <rect x="66" y="175" width="28" height="15" rx="2.5" fill="#1D4ED8" />
        <rect x="71" y="167" width="9" height="8" fill="#F5D076" />
        <rect x="81" y="169" width="9" height="6" fill="#FB7185" />

        {/* Toa hành khách ấm sáng */}
        <rect x="100" y="172" width="34" height="18" rx="3" fill="#991B1B" />
        <rect x="105" y="176" width="7" height="6" rx="1" fill="#FDE047" />
        <rect x="115" y="176" width="7" height="6" rx="1" fill="#FDE047" />
        <rect x="124" y="176" width="6" height="6" rx="1" fill="#FDE047" />

        {/* Đầu máy xe lửa đỏ-vàng kim */}
        <rect x="140" y="168" width="20" height="22" rx="2" fill="#B91C1C" />
        <rect x="158" y="174" width="22" height="16" rx="3" fill="#DC2626" />
        <rect x="172" y="163" width="6" height="11" rx="1" fill="#334155" />
        <rect x="144" y="172" width="11" height="8" rx="1.5" fill="#FDE047" />
        <rect x="138" y="166" width="24" height="3" rx="1.5" fill="#F5D076" />
        {/* Đèn pha vàng */}
        <polygon points="180,179 198,173 198,187" fill="#FDE047" opacity="0.35" />

        {/* Bánh tàu vàng đồng */}
        <circle cx="73" cy="191" r="4" fill="#F5D076" />
        <circle cx="87" cy="191" r="4" fill="#F5D076" />
        <circle cx="109" cy="191" r="4" fill="#F5D076" />
        <circle cx="126" cy="191" r="4" fill="#F5D076" />
        <circle cx="149" cy="191" r="4.8" fill="#F5D076" />
        <circle cx="165" cy="191" r="4" fill="#F5D076" />
        <circle cx="176" cy="191" r="4" fill="#F5D076" />
      </g>
    </svg>
  );
}

function AuroraForestIllustration({
  primary,
  secondary,
}: {
  primary: string;
  secondary: string;
}) {
  return (
    <svg
      viewBox="0 0 260 260"
      className="absolute inset-0 w-full h-full"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="ribbon-a" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor={primary} stopOpacity="0.65" />
          <stop offset="100%" stopColor={secondary} stopOpacity="0.12" />
        </linearGradient>
      </defs>

      {/* Dải lụa cực quang uốn lượn rõ nét trên đỉnh rừng */}
      <path
        d="M18 92 Q78 52 134 84 T242 66 L242 108 Q182 126 132 102 T18 122 Z"
        fill="url(#ribbon-a)"
      />

      {/* Dãy núi tuyết Bắc Cực phía xa */}
      <polygon
        points="24,190 82,126 138,190"
        fill="#162E4D"
        opacity="0.85"
      />
      <polygon
        points="110,190 172,118 236,190"
        fill="#102540"
        opacity="0.9"
      />
      <polygon points="82,126 68,142 96,142" fill="#E2E8F0" opacity="0.6" />
      <polygon points="172,118 156,138 188,138" fill="#E2E8F0" opacity="0.65" />

      {/* Quần thể rừng thông bạc phủ sương */}
      {[
        { x: 52, y: 136, s: 0.82, c: "#0F3D3E" },
        { x: 78, y: 122, s: 1.0, c: "#134E4A" },
        { x: 108, y: 138, s: 0.78, c: "#115E59" },
        { x: 156, y: 134, s: 0.85, c: "#134E4A" },
        { x: 184, y: 118, s: 1.05, c: "#0F3D3E" },
        { x: 210, y: 140, s: 0.75, c: "#115E59" },
      ].map((t, idx) => (
        <g
          key={idx}
          transform={`translate(${t.x}, ${t.y}) scale(${t.s})`}
        >
          <polygon points="0,0 -20,56 20,56" fill={t.c} />
          <polygon points="0,-12 -16,32 16,32" fill="#176B63" />
          <polygon points="0,-20 -11,12 11,12" fill="#E2E8F0" opacity="0.85" />
        </g>
      ))}

      {/* Bóng hươu sao vàng kim tỏa sáng giữa rừng tuyết */}
      <g transform="translate(128, 174)" fill="#F5D076">
        <circle cx="0" cy="-6" r="13" fill="#F5D076" opacity="0.18" />
        {/* Thân & chân hươu */}
        <ellipse cx="0" cy="2" rx="8.5" ry="4.5" />
        <rect x="-6.5" y="5" width="1.8" height="10" rx="0.8" />
        <rect x="-3" y="5" width="1.6" height="9.5" rx="0.8" />
        <rect x="3" y="5" width="1.8" height="10" rx="0.8" />
        <rect x="6" y="5" width="1.6" height="9.5" rx="0.8" />
        {/* Cổ, đầu & gạc hươu */}
        <path d="M5 0 L8 -9 L12.5 -8 L8.5 2 Z" />
        <path
          d="M9 -9 L7 -16 M9 -12 L5 -14 M10 -9 L13 -16 M11 -12 L15 -13"
          stroke="#F5D076"
          strokeWidth="1.3"
          strokeLinecap="round"
        />
      </g>
    </svg>
  );
}
