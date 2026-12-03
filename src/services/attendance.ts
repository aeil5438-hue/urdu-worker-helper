/**
 * 매일 출근·잔업 달력 데이터와 월 합산 급여 계산
 *
 * 저장: AsyncStorage 의 전용 키 하나에 { 'YYYY-MM-DD': DayRecord } 형태로 보관합니다.
 * 계산: 2026년 최저시급 10,320원 기준 간이 추정치입니다.
 *   - 정규: 시급 × 시간
 *   - 연장: 시급 × 1.5
 *   - 야간(22~06시): 시급 × 0.5 가산 (연장과 겹치면 2.0배가 됨)
 *   - 휴일·특근: 시급 × 1.5
 *   - 주휴수당: 주 평균 정규시간이 15시간 이상일 때 (정규시간 ÷ 40) × 8시간 × 시급
 */

import AsyncStorage from '@react-native-async-storage/async-storage';

import { MIN_HOURLY_WAGE_2026 } from './payroll';

export type WorkType = 'work' | 'off' | 'special';

export type DayRecord = {
  type: WorkType;
  /** 정규 근무시간 */
  regular: number;
  overtime: number;
  night: number;
  holiday: number;
};

export type AttendanceMap = Record<string, DayRecord>;

export const ATTENDANCE_KEY = 'uwh.attendance.v1';
/** 한 달 평균 주 수 (365 ÷ 7 ÷ 12) */
const WEEKS_PER_MONTH = 4.345;
/** 주휴수당 최소 조건: 1주 소정근로 15시간 */
const WEEKLY_HOLIDAY_MIN_HOURS = 15;

export function emptyDay(type: WorkType = 'off'): DayRecord {
  if (type === 'work') return { type, regular: 8, overtime: 0, night: 0, holiday: 0 };
  if (type === 'special') return { type, regular: 0, overtime: 0, night: 0, holiday: 8 };
  return { type: 'off', regular: 0, overtime: 0, night: 0, holiday: 0 };
}

export function dateKey(year: number, month: number, day: number): string {
  const mm = String(month).padStart(2, '0');
  const dd = String(day).padStart(2, '0');
  return `${year}-${mm}-${dd}`;
}

export function daysInMonth(year: number, month: number): number {
  return new Date(year, month, 0).getDate();
}

/** 0=일요일 … 6=토요일 (달력 첫 칸 계산용) */
export function weekdayOfFirst(year: number, month: number): number {
  return new Date(year, month - 1, 1).getDay();
}

export async function loadAttendance(): Promise<AttendanceMap> {
  try {
    const raw = await AsyncStorage.getItem(ATTENDANCE_KEY);
    if (!raw) return {};
    const parsed: unknown = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) return {};
    const result: AttendanceMap = {};
    Object.entries(parsed as Record<string, Partial<DayRecord>>).forEach(([key, value]) => {
      if (!/^\d{4}-\d{2}-\d{2}$/.test(key) || !value) return;
      const type: WorkType =
        value.type === 'work' || value.type === 'special' || value.type === 'off' ? value.type : 'off';
      result[key] = {
        type,
        regular: Math.max(0, Number(value.regular) || 0),
        overtime: Math.max(0, Number(value.overtime) || 0),
        night: Math.max(0, Number(value.night) || 0),
        holiday: Math.max(0, Number(value.holiday) || 0),
      };
    });
    return result;
  } catch {
    return {};
  }
}

export async function saveAttendance(map: AttendanceMap): Promise<void> {
  try {
    await AsyncStorage.setItem(ATTENDANCE_KEY, JSON.stringify(map));
  } catch {
    // 저장 실패는 화면 동작을 막지 않음 (다음 저장 때 다시 시도)
  }
}

export type MonthTotals = {
  /** 출근일수 (정상 + 특근) */
  workDays: number;
  regular: number;
  overtime: number;
  night: number;
  holiday: number;
};

export function monthTotals(map: AttendanceMap, year: number, month: number): MonthTotals {
  const prefix = `${year}-${String(month).padStart(2, '0')}-`;
  const totals: MonthTotals = { workDays: 0, regular: 0, overtime: 0, night: 0, holiday: 0 };

  Object.entries(map).forEach(([key, day]) => {
    if (!key.startsWith(prefix)) return;
    if (day.type !== 'off' && (day.regular > 0 || day.overtime > 0 || day.night > 0 || day.holiday > 0)) {
      totals.workDays += 1;
    }
    totals.regular += day.regular;
    totals.overtime += day.overtime;
    totals.night += day.night;
    totals.holiday += day.holiday;
  });

  return totals;
}

export type MonthPayEstimate = {
  hourlyWage: number;
  basePay: number;
  overtimePay: number;
  nightPay: number;
  holidayPay: number;
  weeklyHolidayHours: number;
  weeklyHolidayPay: number;
  grossPay: number;
};

export function estimateMonthPay(totals: MonthTotals, hourlyWage = MIN_HOURLY_WAGE_2026): MonthPayEstimate {
  const hourly = Math.max(0, hourlyWage);
  const basePay = hourly * totals.regular;
  const overtimePay = hourly * 1.5 * totals.overtime;
  const nightPay = hourly * 0.5 * totals.night;
  const holidayPay = hourly * 1.5 * totals.holiday;

  const weeklyAverage = totals.regular / WEEKS_PER_MONTH;
  // 주휴시간 = 주 소정근로시간 ÷ 40 × 8 (주 8시간이 상한)
  const weeklyHolidayHours =
    weeklyAverage >= WEEKLY_HOLIDAY_MIN_HOURS
      ? Math.min((totals.regular / 40) * 8, 8 * WEEKS_PER_MONTH)
      : 0;
  const weeklyHolidayPay = hourly * weeklyHolidayHours;

  return {
    hourlyWage: hourly,
    basePay: Math.round(basePay),
    overtimePay: Math.round(overtimePay),
    nightPay: Math.round(nightPay),
    holidayPay: Math.round(holidayPay),
    weeklyHolidayHours: Math.round(weeklyHolidayHours * 10) / 10,
    weeklyHolidayPay: Math.round(weeklyHolidayPay),
    grossPay: Math.round(basePay + overtimePay + nightPay + holidayPay + weeklyHolidayPay),
  };
}
