import assert from "node:assert/strict";

function getUnlockTimestampMs(referenceIso) {
  const parsed = referenceIso ? Date.parse(referenceIso) : NaN;
  const baseMs = Number.isFinite(parsed) ? parsed : Date.now();
  const gmt7Date = new Date(baseMs + 7 * 3600 * 1000);
  const year = gmt7Date.getUTCFullYear();
  return Date.parse(`${year}-12-25T00:00:00+07:00`);
}

function sanitizeWishForClient(row, unlocked) {
  const base = {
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

// 1. Kiểm tra mốc 00:00 ngày 25/12/2026 GMT+7 (= 2026-12-24T17:00:00.000Z)
const target = getUnlockTimestampMs("2026-12-12T23:50:00+07:00");
assert.equal(new Date(target).toISOString(), "2026-12-24T17:00:00.000Z");

// 2. Trước 00:00 25/12 (ví dụ 23:59:59 24/12 GMT+7) -> phải khóa & không có trường message
const beforeMs = Date.parse("2026-12-24T23:59:59+07:00");
assert.equal(beforeMs < target, true);

const sampleRow = {
  id: "w-1",
  globe_id: "g-1",
  sender_name: "Minh",
  charm_type: "star",
  created_at: "2026-12-12T10:00:00Z",
  message: "Chúc bạn Giáng Sinh an lành!",
};

const lockedDto = sanitizeWishForClient(sampleRow, false);
assert.equal("message" in lockedDto, false);
assert.equal(JSON.stringify(lockedDto).includes("an lành"), false);

// 3. Đúng 00:00:00 25/12 GMT+7 -> mở khóa & có trường message
const exactMs = Date.parse("2026-12-25T00:00:00+07:00");
assert.equal(exactMs >= target, true);
const unlockedDto = sanitizeWishForClient(sampleRow, true);
assert.equal(unlockedDto.message, "Chúc bạn Giáng Sinh an lành!");

console.log("PASS: Time-lock GMT+7 & message stripping verified.");
