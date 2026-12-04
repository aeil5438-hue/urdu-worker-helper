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
 *
 * ── 쿠팡 파트너스 ──
 *  운영자 추적 ID: AF7910213 (2026-12-04 등록, partners.ts 의 COUPANG_PARTNERS_ID 와 같은 값)
 *  쿠팡 상품 목록은 이 파일이 아니라 partners.ts 의 COUPANG_PARTNERS_ITEMS 에서 관리합니다.
 *  스폰서 카드와 쿠팡 상품 모두 [추천·광고] 배지와 대가성 문구를 함께 표시합니다.
 */

export type SponsorKind = 'restaurant' | 'mart' | 'agency' | 'phone';

/**
 * 매장 안에서 보여 주는 쿠폰 (2026-12 추가)
 *  · 실제 입점 매장에 coupon 을 넣으면 카드에 [🎟️ 할인 쿠폰] 버튼이 생기고,
 *    누르면 큰 화면 모달로 매장명·혜택·"사장님께 이 화면을 보여주세요"가 뜹니다.
 *  · 입점 전에는 SAMPLE_COUPON 이 [입점 예시 쿠폰] 배지와 함께 나옵니다.
 */
export type SponsorCoupon = {
  /** 화면 가운데 크게 보이는 혜택 (예: 음료 1캔 무료 / 5% 할인) */
  benefit: Bi;
  /** 유효·이용 조건 한 줄 */
  valid?: Bi;
  /** 하단 작은 안내 */
  note?: Bi;
};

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
  /** 있으면 카드에 할인 쿠폰 버튼이 생깁니다. */
  coupon?: SponsorCoupon;
  enabled: boolean;
};

export const SPONSOR_PLACES: SponsorPlace[] = [];

/** 입점 전에 보여 주는 예시 쿠폰 — 실제 매장이 아닙니다. 배지로 오해를 막습니다. */
export const SAMPLE_COUPON = {
  id: 'sample-coupon',
  badge: { ur: 'داخل ہونے کی مثال · نمونہ کوپن', ko: '입점 예시 쿠폰' } as Bi,
  name: { ur: 'نمونہ پارٹنر (مثال)', ko: '샘플 파트너 (입점 예시)' } as Bi,
  benefit: { ur: 'مفت ایک کین مشروب / 5% رعایت', ko: '음료 1캔 무료 / 5% 할인' } as Bi,
  valid: { ur: 'یہ صرف مثال ہے — اصل کوپن نہیں', ko: '실제 쿠폰이 아닌 화면 예시입니다' } as Bi,
  note: {
    ur: 'جب کوئی دکان شامل ہو گی تو یہاں اس کا نام اور اصل کوپن آئے گا۔',
    ko: '실제 매장이 입점하면 이 자리에 매장 이름과 실제 쿠폰이 표시됩니다.',
  } as Bi,
};

/** couponId 로 쿠폰 찾기 ('<placeId>-coupon' 또는 'sample-coupon') */
export function couponById(couponId: string): {
  id: string;
  badge: Bi;
  name: Bi;
  benefit: Bi;
  valid?: Bi;
  note?: Bi;
} | null {
  if (!couponId) return null;
  if (couponId === SAMPLE_COUPON.id) return SAMPLE_COUPON;
  const base = couponId.replace(/-coupon$/, '');
  const place = SPONSOR_PLACES.find((item) => item.id === base && item.coupon);
  if (!place || !place.coupon) return null;
  return {
    id: `${place.id}-coupon`,
    badge: { ur: 'اسپانسر · رعایت کوپن', ko: '스폰서 · 할인 쿠폰' },
    name: place.name,
    benefit: place.coupon.benefit,
    valid: place.coupon.valid || { ur: 'شرائط دکان پر پوچھیں', ko: '자세한 조건은 매장에서 확인하세요' },
    note: place.coupon.note,
  };
}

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
