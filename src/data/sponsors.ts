import type { Bi } from '../i18n/strings';

/**
 * 공단 지역 상권 스폰서 카드 (할랄 식당·마트 목록 최상단)
 *
 * - SPONSOR_PLACES 에 enabled === true 인 업소가 있으면 그 카드가 목록 위에 나옵니다.
 * - 등록된 스폰서가 없으면 SHOW_SPONSOR_CTA 가 true 일 때 "입점·제휴 문의" 안내 카드가
 *   나옵니다. (할랄 식당·마트·행정사·휴대폰 매장 홍보 자리)
 * - 공익 정보(1350·모스크·무료진료소)와 섞이지 않도록 [추천 · Sponsor] 배지를 달고
 *   점선 테두리의 별도 카드로 그립니다.
 *
 * 실제 업소를 받으면 아래 형식으로 한 줄만 추가하면 됩니다.
 * {
 *   id: 'changwon-halal-mart',
 *   kind: 'mart',
 *   name: { ur: 'چانگوون حلال مارٹ', ko: '창원 할랄마트' },
 *   area: 'changwon',
 *   description: { ur: '...', ko: '...' },
 *   address: '경남 창원시 ...',
 *   phone: '055-000-0000',
 *   url: '',
 *   enabled: true,
 * }
 *
 * ⚠️ 광고(스폰서) 표시는 반드시 유지하세요. 대가성 표시를 빼면 표시광고법 위반이 될 수 있습니다.
 */

export type SponsorKind = 'restaurant' | 'mart' | 'agency' | 'phone';

export type SponsorPlace = {
  id: string;
  kind: SponsorKind;
  name: Bi;
  /** 'seoul' | 'ansan' | 'hwaseong' | 'changwon' | 'gimhae' | 'busan' 등 (자유 문자열) */
  area: string;
  description: Bi;
  address: string;
  phone?: string;
  url?: string;
  enabled: boolean;
};

export const SPONSOR_PLACES: SponsorPlace[] = [];

/** 스폰서가 없을 때 입점·제휴 안내 카드를 보여 줄지 */
export const SHOW_SPONSOR_CTA = true;

/** 입점 문의를 받을 이메일. 비우면 "앱 운영자에게 문의" 문구만 나옵니다. */
export const SPONSOR_CONTACT_EMAIL = 'aeil5427@naver.com';

export function activeSponsors(): SponsorPlace[] {
  return SPONSOR_PLACES.filter((place) => place.enabled);
}

export const SPONSOR_KIND_LABEL: Record<SponsorKind, Bi> = {
  restaurant: { ur: 'ریستوران', ko: '식당' },
  mart: { ur: 'مارٹ', ko: '마트' },
  agency: { ur: 'ایجنسی', ko: '행정사' },
  phone: { ur: 'موبائل شاپ', ko: '휴대폰 매장' },
};
