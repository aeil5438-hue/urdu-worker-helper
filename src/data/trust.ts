import type { Bi } from '../i18n/strings';

/**
 * 신뢰 배지 — "마지막 확인일 + 요약 + 출처".
 * 숫자·운영시간처럼 바뀌는 정보는 이 기준일과 함께 보여 줍니다.
 * 2026-12-13 기준으로 1345·1350·최저임금·비자 안내를 다시 확인했습니다.
 */
export type TrustId = 'minwage' | 'h1345' | 'visa';

export type TrustEntry = {
  /** 마지막 확인일 (YYYY-MM-DD) */
  checked: string;
  label: Bi;
  source: Bi;
};

export const TRUST_CHECKED = '2026-12-13';

export const TRUST: Record<TrustId, TrustEntry> = {
  minwage: {
    checked: TRUST_CHECKED,
    label: {
      ur: '2026: 10,320 وون فی گھنٹہ · 1 جنوری 2027 سے 10,700 وون',
      ko: '2026년 시급 10,320원 · 2027-01-01부터 10,700원',
    },
    source: {
      ur: 'وزارت محنت کا نوٹیفکیشن 2025-08-05 · 2026-08-05',
      ko: '고용노동부 고시 2025-08-05 · 2026-08-05',
    },
  },
  h1345: {
    checked: TRUST_CHECKED,
    label: {
      ur: 'پیر تا جمعہ 09:00–22:00 · فون چارج · 18:00 کے بعد کورین/انگریزی/چینی',
      ko: '평일 09:00~22:00 · 유료 · 18시 이후 한·영·중',
    },
    source: {
      ur: 'وزارت انصاف (امیگریشن)',
      ko: '법무부 출입국·외국인정책본부',
    },
  },
  visa: {
    checked: TRUST_CHECKED,
    label: {
      ur: 'E-9 توسیع: میعاد ختم ہونے سے 4 ماہ پہلے',
      ko: 'E-9 체류연장: 만료 4개월 전부터 신청',
    },
    source: {
      ur: 'شعبہ امیگریشن',
      ko: '출입국·외국인정책본부',
    },
  },
};
