/**
 * The Daily Challenge changes at midnight in Asia/Bangkok (see getBangkokDateKey). Thailand has
 * no daylight saving, so that is a fixed UTC+7 offset and the next change can be computed from
 * the clock alone.
 */
const BANGKOK_OFFSET_MS = 7 * 60 * 60 * 1000;
const DAY_MS = 24 * 60 * 60 * 1000;

/** Milliseconds from `nowMs` until the next Bangkok midnight (a full day exactly at midnight). */
export function msUntilNextBangkokDay(nowMs: number): number {
  return DAY_MS - ((nowMs + BANGKOK_OFFSET_MS) % DAY_MS);
}

/** "05:12:33": whole hours, minutes and seconds, rounding the remainder up so it never shows 00:00:00 early. */
export function formatCountdown(ms: number): string {
  const total = Math.max(0, Math.ceil(ms / 1000));
  const h = Math.floor(total / 3600);
  const m = Math.floor((total % 3600) / 60);
  const s = total % 60;
  return [h, m, s].map((n) => String(n).padStart(2, '0')).join(':');
}
