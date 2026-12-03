import type { Bi } from '../i18n/strings';

/**
 * 해외송금 · 알뜰폰/유심 제휴(Affiliate) 링크
 *
 * 구조
 *  - 화면에는 PARTNER_LINKS 중 enabled === true 인 항목만 나옵니다.
 *  - affiliateUrl 이 비어 있으면 officialUrl(공식 홈페이지) 로 연결됩니다.
 *    → 지금은 공식 사이트로만 안전하게 보내고, 제휴가 확정되면
 *      affiliateUrl 과 referralCode 만 채우면 바로 적용됩니다.
 *  - referralCode 는 화면에 "추천인 코드"로 표시만 합니다.
 *    (서비스마다 코드를 넣는 URL 규칙이 달라 자동으로 붙이지 않습니다.
 *     제휴처에서 URL 규칙을 받으면 partnerUrl() 에서 붙여 주세요.)
 *
 * ⚠️ 광고 표시 의무: 제휴 링크로 가입하면 운영자에게 수수료가 지급될 수 있다는
 *    사실을 화면(PartnerSection)에 항상 함께 표시합니다. 공익 정보(1350·모스크·
 *    무료진료소)와 섞이지 않도록 별도 카드로 분리해 두었습니다.
 */

export type PartnerCategory = 'remittance' | 'sim';

export type PartnerLink = {
  id: string;
  category: PartnerCategory;
  /** 화면에 보이는 이름 (우르두어/한국어) */
  name: Bi;
  /** 한 줄 설명 (우르두어/한국어) */
  summary: Bi;
  /** 제휴·추천인 링크. 비어 있으면 officialUrl 사용 */
  affiliateUrl: string;
  /** 추천인 코드. 비어 있으면 표시하지 않음 */
  referralCode: string;
  /** 제휴 전에도 안전하게 연결할 공식 홈페이지 */
  officialUrl: string;
  /** false 로 바꾸면 목록에서 숨김 */
  enabled: boolean;
};

export const PARTNER_CATEGORY_LABEL: Record<PartnerCategory, Bi> = {
  remittance: { ur: 'بیرون ملک رقم بھیجنا', ko: '해외송금' },
  sim: { ur: 'سِم اور موبائل', ko: '유심·알뜰폰' },
};

export const PARTNER_CATEGORY_ORDER: PartnerCategory[] = ['remittance', 'sim'];

/**
 * 합법 해외송금: 금융당국에 등록된 소액해외송금업자만 넣습니다.
 * (등록 여부는 각 사 공식 홈페이지에서 확인 — 2026-12 기준)
 */
export const PARTNER_LINKS: PartnerLink[] = [
  {
    id: 'sentbe',
    category: 'remittance',
    name: { ur: 'سینٹ بی (SentBe)', ko: '센트비(SentBe)' },
    summary: {
      ur: 'پاسپورٹ یا ARC سے موبائل پر رجسٹر کریں، 50 سے زیادہ ممالک میں ترسیل۔ 15 زبانوں میں معاونت (پاکستانی زبان شامل)۔',
      ko: '여권·외국인등록증으로 앱 가입, 50개국 이상 송금. 파키스탄어 포함 15개 언어 상담.',
    },
    affiliateUrl: '',
    referralCode: '',
    officialUrl: 'https://www.sentbe.com',
    enabled: true,
  },
  {
    id: 'gme',
    category: 'remittance',
    name: { ur: 'جی ایم ای (GME Remittance)', ko: 'GME 리미턴스' },
    summary: {
      ur: 'پاکستان، نیپال، بنگلہ دیش اور سری لنکا کے لیے سستا اور تیز۔ کوریا میں دفتر بھی موجود ہے۔',
      ko: '파키스탄·네팔·방글라데시·스리랑카 송금에 강점. 한국 내 지점 상담 가능.',
    },
    affiliateUrl: '',
    referralCode: '',
    officialUrl: 'https://www.gmeremit.com',
    enabled: true,
  },
  {
    id: 'hanpass',
    category: 'remittance',
    name: { ur: 'ہان پاس (Hanpass)', ko: '한패스(Hanpass)' },
    summary: {
      ur: '200 سے زیادہ ممالک، اوسطاً 3 منٹ میں ترسیل۔ غیر ملکیوں کے لیے پری پیڈ کارڈ اور انتظامی مشورہ بھی۔',
      ko: '200개국 이상, 평균 3분 송금. 외국인 전용 선불카드·행정상담도 제공.',
    },
    affiliateUrl: '',
    referralCode: '',
    officialUrl: 'https://www.hanpass.com/kr',
    enabled: true,
  },
  {
    id: 'mvno-sim',
    category: 'sim',
    name: { ur: 'کوریا سِم رہنما (MVNO Hub)', ko: '한국 유심·알뜰폰 안내' },
    summary: {
      ur: 'ایئرپورٹ یا کنبنی اسٹور سے پاسپورٹ پر پری پیڈ سِم لیں۔ ARC ملنے کے بعد اسی نمبر کو اپنے نام پر بدلوائیں۔',
      ko: '공항·편의점에서 여권으로 선불 유심 구매. ARC 발급 후 같은 번호를 본인 명의로 전환. 알뜰폰 요금제 비교.',
    },
    affiliateUrl: '',
    referralCode: '',
    officialUrl: 'https://www.mvnohub.kr',
    enabled: true,
  },
];

/** 화면에 실제로 노출할 항목만 */
export function activePartners(): PartnerLink[] {
  return PARTNER_LINKS.filter((link) => link.enabled);
}

/**
 * 열어야 할 주소. 제휴 링크가 있으면 그쪽으로, 없으면 공식 홈페이지로.
 * 제휴처가 "?ref=코드" 같은 규칙을 주면 이 함수에서 붙이세요.
 */
export function partnerUrl(link: PartnerLink): string {
  const base = link.affiliateUrl.trim() || link.officialUrl.trim();
  return base;
}
