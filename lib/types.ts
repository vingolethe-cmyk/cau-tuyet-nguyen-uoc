export type SceneType = "village" | "train" | "forest";

export type AuroraColor =
  | "emerald-violet"
  | "cyan-gold"
  | "rose-violet"
  | "arctic-blue";

export type CharmType =
  | "star"
  | "bell"
  | "snowflake"
  | "pine"
  | "gift"
  | "reindeer"
  | "candle"
  | "angel";

export interface GlobeRecord {
  id: string;
  owner_id: string;
  slug: string;
  title: string;
  scene: SceneType;
  aurora_color: AuroraColor;
  created_at: string;
}

export interface WishPublicDTO {
  id: string;
  globe_id: string;
  sender_name: string;
  charm_type: CharmType;
  created_at: string;
  message?: string;
}

export const SCENE_OPTIONS: {
  id: SceneType;
  name: string;
  subtitle: string;
}[] = [
  {
    id: "village",
    name: "Làng tuyết đêm",
    subtitle: "Mái nhà gỗ ấm sáng ánh đèn vàng giữa đồi tuyết",
  },
  {
    id: "train",
    name: "Cây thông & tàu hỏa",
    subtitle: "Đoàn tàu cổ tích lăn bánh quanh cây thông Giáng Sinh",
  },
  {
    id: "forest",
    name: "Rừng thông cực quang",
    subtitle: "Rừng thông bạc tĩnh lặng dưới dải sao băng phương Bắc",
  },
];

export const AURORA_OPTIONS: {
  id: AuroraColor;
  name: string;
  primary: string;
  secondary: string;
  glow: string;
}[] = [
  {
    id: "emerald-violet",
    name: "Ngọc lục bảo & Tím",
    primary: "#2DD4BF",
    secondary: "#A855F7",
    glow: "rgba(45, 212, 191, 0.32)",
  },
  {
    id: "cyan-gold",
    name: "Băng lam & Vàng sao",
    primary: "#38BDF8",
    secondary: "#F5D076",
    glow: "rgba(56, 189, 248, 0.32)",
  },
  {
    id: "rose-violet",
    name: "Hồng đông & Tím đêm",
    primary: "#F472B6",
    secondary: "#8B5CF6",
    glow: "rgba(244, 114, 182, 0.30)",
  },
  {
    id: "arctic-blue",
    name: "Lam Bắc Cực",
    primary: "#22D3EE",
    secondary: "#3B82F6",
    glow: "rgba(34, 211, 238, 0.32)",
  },
];

export const CHARM_OPTIONS: {
  id: CharmType;
  label: string;
  accent: string;
}[] = [
  { id: "star", label: "Sao ước", accent: "#F5D076" },
  { id: "bell", label: "Chuông vàng", accent: "#FBBF24" },
  { id: "snowflake", label: "Hoa tuyết", accent: "#7DD3FC" },
  { id: "pine", label: "Cây thông", accent: "#34D399" },
  { id: "gift", label: "Hộp quà", accent: "#FB7185" },
  { id: "reindeer", label: "Tuần lộc", accent: "#F59E0B" },
  { id: "candle", label: "Nến ấm", accent: "#FDE047" },
  { id: "angel", label: "Thiên thần", accent: "#DDD6FE" },
];

export const VALID_SCENES = new Set<SceneType>(["village", "train", "forest"]);
export const VALID_AURORAS = new Set<AuroraColor>([
  "emerald-violet",
  "cyan-gold",
  "rose-violet",
  "arctic-blue",
]);
export const VALID_CHARMS = new Set<CharmType>([
  "star",
  "bell",
  "snowflake",
  "pine",
  "gift",
  "reindeer",
  "candle",
  "angel",
]);
