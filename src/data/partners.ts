import type { Bi } from '../i18n/strings';

/**
 * 해외송금 · 알뜰폰/유심 제휴(Affiliate) 링크 — 2026-12-04 실제 조사 반영
 *
 * 구조 (미니앱 index.html 의 AFFILIATE_CONFIG 와 같은 내용)
 *  - 화면에는 PARTNER_LINKS 중 enabled === true 인 항목만 나옵니다.
 *  - referralUrl(우리 추천 링크) → affiliateUrl(구 제휴 링크) → officialUrl(공식 홈페이지)
 *    순서로 연결합니다. 지금은 공식 사이트로만 안전하게 보내고, 제휴가 확정되면
 *    referralUrl 과 referralCode 만 채우면 바로 적용됩니다.
 *  - referralNote 는 "코드를 어디서 찾는지 / 언제 입력하는지" 한 줄입니다.
 *  - referralCode 는 화면에 "추천인 코드"로 표시만 합니다. (서비스마다 코드를 넣는
 *    URL 규칙이 달라 자동으로 붙이지 않습니다. 규칙을 받으면 partnerUrl() 에서 붙여 주세요.)
 *
 * ⚠️ 광고 표시 의무: 제휴 링크로 가입하면 운영자에게 수수료가 지급될 수 있다는
 *    사실을 화면(PartnerSection)에 항상 함께 표시합니다. 공익 정보(1350·모스크·
 *    무료진료소)와 섞이지 않도록 별도 카드로 분리해 두었습니다.
 * ⚠️ 금융당국에 등록된 소액해외송금업자만 넣습니다. 환치기(사설 송금)는 절대 금지.
 *
 * ── 쿠팡 파트너스 (Coupang Partners) ──
 *  운영자 추적 ID: AF7910213 (2026-12-04 등록) — 아래 COUPANG_PARTNERS_ID
 *  상품 링크는 COUPANG_PARTNERS_ITEMS 에만 넣습니다(link.coupang.com 짧은 링크).
 *  상품을 화면에 보여 줄 때는 COUPANG_DISCLOSURE(대가성 문구)를 반드시 함께 표시합니다.
 */

export type PartnerCategory = 'remittance' | 'sim';

export type PartnerLink = {
  id: string;
  category: PartnerCategory;
  /** 화면에 보이는 이름 (우르두어/한국어) */
  name: Bi;
  /** 한 줄 설명 (우르두어/한국어) */
  summary: Bi;
  /** 우리(운영자) 추천 링크. 비어 있으면 affiliateUrl → officialUrl 사용 */
  referralUrl: string;
  /** 제휴 링크. 비어 있으면 officialUrl 사용 */
  affiliateUrl: string;
  /** 추천인 코드. 비어 있으면 표시하지 않음 */
  referralCode: string;
  /** 코드를 찾는 위치·입력 시점 안내 */
  referralNote?: Bi;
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
    referralUrl: '',
    affiliateUrl: '',
    referralCode: '',
    referralNote: {
      ur: 'کوڈ کہاں ہے: MY ٹیب → دوستوں کو دعوت → میرا کوڈ',
      ko: '코드 위치: MY 탭 → 친구 초대 → 내 초대코드',
    },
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
    referralUrl: '',
    affiliateUrl: '',
    referralCode: '',
    referralNote: {
      ur: 'کوڈ: پہلی ترسیل کے بعد ایپ میں «دوستوں کو دعوت»',
      ko: '코드 위치: 첫 송금 후 앱 → 친구 초대(추천 링크)',
    },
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
    referralUrl: '',
    affiliateUrl: '',
    referralCode: '',
    referralNote: {
      ur: 'کوڈ: اکاؤنٹ بناتے وقت «ریفرل کوڈ» خانہ (بعد میں شامل نہیں ہوتا)',
      ko: '코드 입력: 가입 신청서의 추천인 코드 칸(가입 후에는 추가 불가)',
    },
    officialUrl: 'https://www.hanpass.com/kr',
    enabled: true,
  },
  {
    id: 'hello-mobile',
    category: 'sim',
    name: { ur: 'ایل جی ہیلو موبائل — غیر ملکی پلان', ko: 'LG헬로모바일 외국인 요금제' },
    summary: {
      ur: 'ARC (اقامت 30 دن سے زیادہ) اور اپنے نام کا کارڈ ہو تو کال کے بغیر خود سم/ای سم کھولیں۔ ماہانہ 22,900 وون (7GB + 3Mbps)۔',
      ko: '외국인등록증(체류 30일 이상)+본인 명의 카드로 상담 없이 셀프개통. 월 22,900원(7GB+3Mbps) 요금제 있음.',
    },
    referralUrl: '',
    affiliateUrl: '',
    referralCode: '',
    referralNote: {
      ur: 'کوڈ: دوست کا ریفرل لنک کھولیں، درخواست کے نیچے LT سے شروع ہونے والا نمبر',
      ko: '코드 위치: 추천 링크로 들어가 신청서 맨 아래 LT로 시작하는 추천인 ID',
    },
    officialUrl: 'https://direct.lghellovision.net',
    enabled: true,
  },
  {
    id: 'freet',
    category: 'sim',
    name: { ur: 'فریٹی (FreeT)', ko: '프리티(FreeT)' },
    summary: {
      ur: 'ARC اور اپنے کارڈ سے غیر ملکی پوسٹ پےڈ ایک لائن۔ ریفرل: دوست 5,000 پوائنٹ، نیا صارف 1,000 پوائنٹ (پوسٹ پےڈ، 120 دن)۔',
      ko: '외국인 후불 1회선(ARC+본인 카드). 추천 시 추천인 5,000P·피추천인 1,000P(5천원 이상 후불, 120일 유지).',
    },
    referralUrl: '',
    affiliateUrl: '',
    referralCode: '',
    referralNote: {
      ur: 'کوڈ: مائی پیج → دوستوں کو دعوت (RC سے شروع ہونے والا کوڈ)',
      ko: '코드 위치: 마이페이지 → 친구 추천(RC로 시작하는 코드)',
    },
    officialUrl: 'https://www.freet.co.kr',
    enabled: true,
  },
  {
    id: 'dosirak-mobile',
    category: 'sim',
    name: { ur: 'ڈوسرک موبائل (وائی فائی ڈوسرک)', ko: '도시락모바일(와이드모바일)' },
    summary: {
      ur: 'انچیون/گمہے ایئرپورٹ رومنگ سینٹر پر پاسپورٹ سے فوری پری پیڈ سم (90 دن)۔ ARC ملنے پر اسی نمبر کا نام تبدیل کریں۔',
      ko: '인천·김해공항 로밍센터에서 여권으로 입국 즉시 선불유심 개통(90일). ARC 발급 후 같은 번호 명의변경.',
    },
    referralUrl: '',
    affiliateUrl: '',
    referralCode: '',
    referralNote: {
      ur: 'ٹریول ایجنسی/ایئرلائن کے لیے B2B پارٹنرشپ دستیاب ہے (ذاتی ریفرل کوڈ نہیں)۔',
      ko: '개인 추천인 코드는 없고, 여행사·항공사 대상 B2B 제휴 창구만 있습니다.',
    },
    officialUrl: 'https://www.wifidosirak.com',
    enabled: true,
  },
];

/** 화면에 실제로 노출할 항목만 */
export function activePartners(): PartnerLink[] {
  return PARTNER_LINKS.filter((link) => link.enabled);
}

/**
 * 열어야 할 주소. 우리 추천 링크 → 제휴 링크 → 공식 홈페이지 순서.
 * 제휴처가 "?ref=코드" 같은 규칙을 주면 이 함수에서 붙이세요.
 */
export function partnerUrl(link: PartnerLink): string {
  return (link.referralUrl || link.affiliateUrl || link.officialUrl).trim();
}

/* ══════════ 쿠팡 파트너스 (Coupang Partners) ══════════
   운영자 추적 ID: 2026-12-04 보민님 계정 등록
     · 상품 링크는 쿠팡 파트너스 대시보드 → [상품 링크]에서 복사한
       https://link.coupang.com/... 짧은 링크만 넣습니다. (직접 상품 주소는 수수료가 잡히지 않음)
     · 2026-12-04 현재 상품 4개(휴지·생수·겨울이불·작업용 핫팩)가 파트너스 링크로 연결되어 있습니다.
     · 링크가 없는 항목은 그리지 않고, 목록이 비면 카드 자체가 나오지 않습니다.
     · 표시 위치: 「입국 첫 주 → 필수 앱」 맨 아래, 홈에서 「2️⃣ 입국 첫 주」를 골랐을 때.
     · ⚠️ 공정위 추천·보증 심사지침: 대가성 문구를 빼면 표시광고법 위반이 될 수 있습니다. */
export const COUPANG_PARTNERS_ID = 'AF7910213';

export const COUPANG_DISCLOSURE: Bi = {
  ko: '이 게시물은 쿠팡 파트너스 활동의 일환으로, 이에 따른 일정액의 수수료를 제공받습니다.',
  ur: 'یہ پوسٹ کوپنگ پارٹنرز کی سرگرمی کا حصہ ہے، جس کے بدلے ہمیں ایک مقررہ کمیشن دیا جاتا ہے۔',
};

export type CoupangPartnerItem = {
  id: string;
  emoji?: string;
  title: Bi;
  price?: Bi;
  note?: Bi;
  /** 쿠팡 파트너스에서 발급받은 짧은 링크 (https://link.coupang.com/...) */
  url: string;
};

export const COUPANG_PARTNERS_ITEMS: CoupangPartnerItem[] = [
  /* 2026-12-04 보민님이 전달한 실제 쿠팡 파트너스 링크 4개.
     가격은 링크 페이지에서 바뀔 수 있어 앱에 적지 않습니다(잘못된 가격 표시 방지). */
  {
    id: 'toilet-paper',
    emoji: '🧻',
    title: { ko: '휴지(화장지)', ur: 'ٹوائلٹ پیپر' },
    note: { ko: '입국 직후 장보기 필수품', ur: 'آمد کے فوراً بعد گھر کی ضرورت' },
    url: 'https://link.coupang.com/a/jcM6SWrrvU',
  },
  {
    id: 'bottled-water',
    emoji: '💧',
    title: { ko: '생수(먹는 물)', ur: 'پینے کا پانی' },
    note: { ko: '첫날부터 필요한 물', ur: 'پہلے دن سے ضروری پانی' },
    url: 'https://link.coupang.com/a/jcNdoWLzrM',
  },
  {
    id: 'winter-blanket',
    emoji: '🛏️',
    title: { ko: '겨울이불', ur: 'سردیوں کا کمبل' },
    note: { ko: '기숙사·월세방 이불 준비', ur: 'ہاسٹل یا کرائے کے کمرے کے لیے' },
    url: 'https://link.coupang.com/a/jcNiOAgamO',
  },
  {
    id: 'work-hot-pack',
    emoji: '🔥',
    title: { ko: '작업용 겨울 핫팩', ur: 'کام کے لیے ہیٹ پیک' },
    note: { ko: '겨울 현장 작업에', ur: 'سردیوں میں کام کے دوران' },
    url: 'https://link.coupang.com/a/jcNmwgUiQe',
  },
];

/** 화면에 그려도 되는 항목만: 파트너스 짧은 링크가 확인된 것 */
const COUPANG_URL_PATTERN = /^https:\/\/link\.coupang\.com\//;

export function activeCoupangItems(): CoupangPartnerItem[] {
  return COUPANG_PARTNERS_ITEMS.filter((item) => COUPANG_URL_PATTERN.test(item.url.trim()));
}
