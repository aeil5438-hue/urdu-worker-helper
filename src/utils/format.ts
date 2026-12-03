/** 숫자·날짜 표시 도우미 (Intl 없이 동작하도록 직접 구현) */

/** 1234567 → "1,234,567" */
export function groupDigits(value: number): string {
  const negative = value < 0;
  const digits = Math.abs(Math.round(value)).toString();
  let out = '';
  for (let i = 0; i < digits.length; i += 1) {
    if (i > 0 && (digits.length - i) % 3 === 0) out += ',';
    out += digits[i];
  }
  return negative ? `-${out}` : out;
}

/** 원화 표기: "2,156,880원" */
export function won(value: number): string {
  return `${groupDigits(value)}원`;
}

/** 입력 문자열에서 숫자만 추출 (콤마·공백·문자 제거) */
export function parseNumber(text: string): number {
  const cleaned = text.replace(/[^0-9.]/g, '');
  const parsed = Number(cleaned);
  return Number.isFinite(parsed) ? parsed : 0;
}

/** Date → "YYYY-MM-DD" (한국 시간대와 무관하게 UTC 기준으로 계산) */
export function toISODate(date: Date): string {
  const y = date.getUTCFullYear();
  const m = `${date.getUTCMonth() + 1}`.padStart(2, '0');
  const d = `${date.getUTCDate()}`.padStart(2, '0');
  return `${y}-${m}-${d}`;
}

/** "YYYY-MM-DD" → Date(UTC 자정) | null */
export function parseISODate(text: string): Date | null {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(text.trim());
  if (!match) return null;
  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  const date = new Date(Date.UTC(year, month - 1, day));
  if (date.getUTCFullYear() !== year || date.getUTCMonth() !== month - 1 || date.getUTCDate() !== day) {
    return null;
  }
  return date;
}

/** 오늘(UTC 자정) */
export function todayUTC(): Date {
  const now = new Date();
  return new Date(Date.UTC(now.getFullYear(), now.getMonth(), now.getDate()));
}

/** target - from 의 일수 (음수 가능) */
export function daysBetween(from: Date, target: Date): number {
  return Math.round((target.getTime() - from.getTime()) / 86400000);
}

/** 날짜에 연·개월 더하기 */
export function addYearsMonths(date: Date, years: number, months: number): Date {
  const result = new Date(date.getTime());
  result.setUTCFullYear(result.getUTCFullYear() + years);
  result.setUTCMonth(result.getUTCMonth() + months);
  return result;
}

/** D-Day 문구: 0이면 D-DAY, 양수면 D-n, 음수면 D+n */
export function dDayLabel(days: number): string {
  if (days === 0) return 'D-DAY';
  if (days > 0) return `D-${days}`;
  return `D+${Math.abs(days)}`;
}
