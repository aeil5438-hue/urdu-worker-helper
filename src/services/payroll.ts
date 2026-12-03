/**
 * 2026년 급여·수당·퇴직금 간이 계산
 *
 * - 기준 최저임금: 2026년 시간급 10,320원 (고용노동부 고시 제2025-47호)
 * - 월 소정근로시간 209시간 = 주 40시간 + 주휴 8시간(월 평균 4.345주)
 * - 연장·휴일 1.5배, 야간(22:00~06:00) 0.5배 가산. 야간이 연장과 겹치면 합계 2.0배.
 * - 계산은 참고용 간이식이며, 실제 급여는 사업장 규정·근로계약에 따라 달라질 수 있습니다.
 */

export const MIN_HOURLY_WAGE_2026 = 10320;
export const DEFAULT_MONTHLY_HOURS = 209;
/** 근로자 부담 4대보험·소득세의 대략적인 비율(국민연금 4.5 + 건강 3.545 + 요양 0.459 + 고용 0.9 ≒ 9.4%) */
export const ESTIMATED_INSURANCE_RATE = 0.094;

export type PayInput = {
  hourlyWage: number;
  monthlyHours: number;
  overtimeHours: number;
  nightHours: number;
  holidayHours: number;
  dormFee: number;
  mealFee: number;
  monthsWorked: number;
  includeInsurance: boolean;
};

export type PayResult = {
  basePay: number;
  overtimePay: number;
  nightPay: number;
  holidayPay: number;
  grossPay: number;
  insurance: number;
  totalDeductions: number;
  netPay: number;
  severancePay: number;
  severanceEligible: boolean;
  belowMinimumWage: boolean;
  minimumWageMonthly: number;
  deductionRatio: number;
  deductionTooHigh: boolean;
};

export const DEFAULT_PAY_INPUT: PayInput = {
  hourlyWage: MIN_HOURLY_WAGE_2026,
  monthlyHours: DEFAULT_MONTHLY_HOURS,
  overtimeHours: 0,
  nightHours: 0,
  holidayHours: 0,
  dormFee: 0,
  mealFee: 0,
  monthsWorked: 12,
  includeInsurance: true,
};

/** 숙식비 공제가 급여의 20%를 넘으면 확인이 필요하다는 참고 기준 */
export const DEDUCTION_ALERT_RATIO = 0.2;

export function calculatePay(input: PayInput): PayResult {
  const hourly = Math.max(0, input.hourlyWage);
  const hours = Math.max(0, input.monthlyHours);
  const basePay = hourly * hours;

  const overtimePay = hourly * 1.5 * Math.max(0, input.overtimeHours);
  const nightPay = hourly * 0.5 * Math.max(0, input.nightHours);
  const holidayPay = hourly * 1.5 * Math.max(0, input.holidayHours);

  const grossPay = basePay + overtimePay + nightPay + holidayPay;
  const insurance = input.includeInsurance ? Math.round(grossPay * ESTIMATED_INSURANCE_RATE) : 0;
  const dorm = Math.max(0, input.dormFee);
  const meal = Math.max(0, input.mealFee);
  const totalDeductions = insurance + dorm + meal;
  const netPay = Math.max(0, grossPay - totalDeductions);

  const months = Math.max(0, input.monthsWorked);
  // 간이 계산: 1일 평균임금(월 급여 ÷ 30) × 30일 × 근속연수
  const severanceEligible = months >= 12;
  const severancePay = severanceEligible ? Math.round((grossPay / 30) * 30 * (months / 12)) : 0;

  const deductionRatio = grossPay > 0 ? (dorm + meal) / grossPay : 0;

  return {
    basePay: Math.round(basePay),
    overtimePay: Math.round(overtimePay),
    nightPay: Math.round(nightPay),
    holidayPay: Math.round(holidayPay),
    grossPay: Math.round(grossPay),
    insurance,
    totalDeductions: Math.round(totalDeductions),
    netPay: Math.round(netPay),
    severancePay,
    severanceEligible,
    belowMinimumWage: hourly > 0 && hourly < MIN_HOURLY_WAGE_2026,
    minimumWageMonthly: MIN_HOURLY_WAGE_2026 * DEFAULT_MONTHLY_HOURS,
    deductionRatio,
    deductionTooHigh: deductionRatio > DEDUCTION_ALERT_RATIO,
  };
}
