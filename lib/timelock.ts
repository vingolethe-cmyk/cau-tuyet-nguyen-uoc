import type { CharmType, WishPublicDTO } from "./types";

/**
 * Trả về mốc mở khóa 00:00:00 ngày 25/12 (GMT+7) theo năm tạo cầu (hoặc năm hiện tại theo GMT+7).
 */
export function getUnlockTimestampMs(referenceIso?: string): number {
  const parsed = referenceIso ? Date.parse(referenceIso) : NaN;
  const baseMs = Number.isFinite(parsed) ? parsed : Date.now();
  const gmt7Date = new Date(baseMs + 7 * 3600 * 1000);
  const year = gmt7Date.getUTCFullYear();
  return Date.parse(`${year}-12-25T00:00:00+07:00`);
}

export function isUnlockOverrideEnabled(): boolean {
  return process.env.NEXT_PUBLIC_UNLOCK_OVERRIDE === "true";
}

export function isGlobeUnlocked(
  globeCreatedAt?: string,
  nowMs: number = Date.now()
): boolean {
  if (isUnlockOverrideEnabled()) {
    return true;
  }
  return nowMs >= getUnlockTimestampMs(globeCreatedAt);
}

/**
 * Chốt chặn Time-lock phía Server: tuyệt đối loại bỏ trường `message`
 * khi chưa đến 00:00 25/12 (GMT+7) và không bật NEXT_PUBLIC_UNLOCK_OVERRIDE=true.
 */
export function sanitizeWishForClient(
  row: {
    id: string;
    globe_id: string;
    sender_name: string;
    charm_type: CharmType;
    created_at: string;
    message?: string | null;
  },
  unlocked: boolean
): WishPublicDTO {
  const base: WishPublicDTO = {
    id: row.id,
    globe_id: row.globe_id,
    sender_name: row.sender_name,
    charm_type: row.charm_type,
    created_at: row.created_at,
  };

  if (unlocked && typeof row.message === "string") {
    base.message = row.message;
  }

  return base;
}
