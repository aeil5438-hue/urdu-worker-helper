import type { Bi } from '../i18n/strings';
import type { IconName } from '../types/icons';

/** 2열 카드 허브를 가진 탭 */
export type HubTab = 'pay' | 'learn' | 'life' | 'safety';

/** 홈까지 포함한 전체 탭 (홈에서 체크리스트·AI 질문도 카드로 엽니다) */
export type AppTab = 'home' | HubTab;

/** 여정 4단계 */
export type StageId = 'before' | 'arrival' | 'working' | 'living';

/** 홈에서 고르는 단계 필터 (전체 보기 포함) */
export type StageFilter = StageId | 'all';

export type StageLink = { tab: AppTab; key: string };

export type Stage = {
  id: StageId;
  emoji: string;
  /** CHECKLIST_GROUPS 의 id */
  group: 'before' | 'arrival' | 'working' | 'leaving';
  title: Bi;
  /** 단계 선택 칩에 쓰는 짧은 이름 */
  chip: Bi;
  /** 이 단계에서 먼저 보여 줄 카드 (탭별로 묶여서 홈에 나타납니다) */
  links: StageLink[];
};

/**
 * 홈의 단계별 여정.
 *  1 입국 준비(EPS) · 2 입국 첫 주 · 3 근무·월급 · 4 한국 생활·비자
 * 단계마다 체크리스트 그룹과 바로가기 카드가 붙습니다.
 */
export const STAGES: Stage[] = [
  {
    id: 'before',
    emoji: '1️⃣',
    group: 'before',
    title: { ur: 'کوریا آنے کی تیاری (EPS)', ko: '입국 준비 (EPS)' },
    chip: { ur: 'آنے سے پہلے', ko: '입국 준비' },
    links: [
      { tab: 'pay', key: 'doc' },
      { tab: 'home', key: 'checklist' },
      { tab: 'pay', key: 'warnings' },
      { tab: 'learn', key: 'apps' },
    ],
  },
  {
    id: 'arrival',
    emoji: '2️⃣',
    group: 'arrival',
    title: { ur: 'آمد کا پہلا ہفتہ (سم، ایپس، بینک)', ko: '입국 첫 주 (유심·필수앱·통장)' },
    chip: { ur: 'پہلا ہفتہ', ko: '입국 첫 주' },
    links: [
      { tab: 'learn', key: 'apps' },
      { tab: 'learn', key: 'living' },
      { tab: 'pay', key: 'calendar' },
      { tab: 'home', key: 'checklist' },
    ],
  },
  {
    id: 'working',
    emoji: '3️⃣',
    group: 'working',
    title: { ur: 'کام اور تنخواہ کا انتظام', ko: '근무·월급 관리' },
    chip: { ur: 'کام · تنخواہ', ko: '근무·월급' },
    links: [
      { tab: 'pay', key: 'salary' },
      { tab: 'pay', key: 'calendar' },
      { tab: 'learn', key: 'remit' },
      { tab: 'pay', key: 'warnings' },
    ],
  },
  {
    id: 'living',
    emoji: '4️⃣',
    group: 'leaving',
    title: { ur: 'کوریا کی زندگی اور ویزا', ko: '한국 생활·비자' },
    chip: { ur: 'زندگی · ویزا', ko: '생활·비자' },
    links: [
      { tab: 'learn', key: 'visa' },
      { tab: 'learn', key: 'housing' },
      { tab: 'life', key: 'clinic' },
      { tab: 'learn', key: 'remit' },
    ],
  },
];

/** 생활 탭 안의 구간 (공익 정보 → 광고·제휴 순서) */
export type LearnSection = 'korean' | 'transport' | 'home' | 'goods';

export const LEARN_SECTIONS: { id: LearnSection; emoji: string; title: Bi; ad?: boolean }[] = [
  {
    id: 'korean',
    emoji: '🗣️',
    title: { ur: 'کورین زبان', ko: '한국어' },
  },
  {
    id: 'transport',
    emoji: '🚌',
    title: { ur: 'سفر · پارسل · ایپس', ko: '교통·택배' },
  },
  {
    id: 'home',
    emoji: '🏠',
    title: { ur: 'رہائش · موبائل · ترسیل', ko: '주거·통신·송금' },
  },
  {
    id: 'goods',
    emoji: '🛒',
    title: { ur: 'گھریلو سامان', ko: '생활용품' },
    ad: true,
  },
];

export type HubCard = {
  key: string;
  emoji: string;
  icon: IconName;
  tag?: string;
  title: Bi;
  desc: Bi;
  /** 생활 탭에서 어느 구간에 놓을지 */
  section?: LearnSection;
  /** 다른 탭의 화면을 여는 카드 (예: 긴급 → 주변·할랄의 병원 문진) */
  go?: { tab: HubTab; key: string };
};

/** 탭별 2열 카드 허브 목록 */
export const HUB_CARDS: Record<AppTab, HubCard[]> = {
  home: [
    {
      key: 'checklist',
      emoji: '✅',
      icon: 'checkmark-done-outline',
      tag: '23',
      title: { ur: 'مرحلہ وار چیک لسٹ', ko: '단계별 체크리스트' },
      desc: { ur: '4 مراحل · 23 نکات — ٹک کرتے جائیں', ko: '4단계 · 23항목 진행률' },
    },
    {
      key: 'chat',
      emoji: '💬',
      icon: 'chatbubbles-outline',
      tag: 'AI',
      title: { ur: 'AI سے پوچھیں · FAQ', ko: 'AI에게 묻기·FAQ' },
      desc: { ur: 'اپنا سوال لکھیں، فوراً جواب', ko: '궁금한 점을 바로 물어보기' },
    },
  ],
  pay: [
    {
      key: 'calendar',
      emoji: '📅',
      icon: 'calendar-outline',
      tag: 'MONTH',
      title: { ur: 'حاضری اور اوور ٹائم کیلنڈر', ko: '출근·잔업 달력' },
      desc: { ur: 'کام کے دن، اوور ٹائم اور رات کی شفٹ لکھیں', ko: '일한 날·잔업·야간을 달력에 기록' },
    },
    {
      key: 'salary',
      emoji: '🧮',
      icon: 'calculator-outline',
      tag: '2026',
      title: { ur: 'تنخواہ اور ریٹائرمنٹ پے', ko: '급여·퇴직금 계산기' },
      desc: { ur: 'کم از کم اجرت، اوور ٹائم، کٹوتی کا حساب', ko: '2026 최저임금·잔업·공제 자동 계산' },
    },
    {
      key: 'doc',
      emoji: '📄',
      icon: 'document-text-outline',
      tag: '12',
      title: { ur: 'معاہدہ اور پے سلپ چیک', ko: '계약서·명세서 체크' },
      desc: { ur: '12 نکات + پے سلپ تصویر کی وضاحت', ko: '12항목 점검 + 명세서 사진 해석' },
    },
    {
      key: 'warnings',
      emoji: '⚠️',
      icon: 'warning-outline',
      tag: '25',
      title: { ur: 'کام کی احتیاطی تدابیر', ko: '근로 주의사항 25' },
      desc: { ur: 'تنخواہ، حادثہ، ویزا، معاہدہ', ko: '임금·산재·비자·계약 25항목' },
    },
    {
      key: 'jobchange',
      emoji: '⚖️',
      icon: 'scale-outline',
      tag: 'E-9',
      title: { ur: 'کمپنی تبدیلی اور ریٹائرمنٹ', ko: '사업장 변경·퇴직금' },
      desc: { ur: 'تبدیلی کے اسباب، 3 بار کی حد، بیمہ اور دوبارہ داخلہ', ko: '이직 사유·3회 규칙·출국만기보험·재입국' },
    },
  ],
  learn: [
    {
      key: 'speak',
      emoji: '🔊',
      icon: 'volume-high-outline',
      tag: '28',
      section: 'korean',
      title: { ur: 'آواز کارڈ · 28 جملے', ko: '소리 카드 · 28문장' },
      desc: { ur: 'بڑے حروف میں دکھائیں، آواز میں سنیں', ko: '큰 글씨로 보여 주고 소리로 듣기' },
    },
    {
      key: 'quiz',
      emoji: '🎯',
      icon: 'school-outline',
      tag: '1 MIN',
      section: 'korean',
      title: { ur: '1 منٹ کورین کوئز', ko: '1분 한국어 퀴즈' },
      desc: { ur: 'روز 3 جملے — مسلسل سیکھیں', ko: '매일 3문장 — 연속 학습 기록' },
    },
    {
      key: 'living',
      emoji: '🚌',
      icon: 'bus-outline',
      tag: '5',
      section: 'transport',
      title: { ur: 'روزمرہ زندگی کی رہنمائی', ko: '교통·생활 실전 가이드' },
      desc: { ur: 'ٹی مونی، اے ٹی ایم، پارسل، فارمیسی، KTX', ko: '교통카드·ATM·택배·약국·KTX' },
    },
    {
      key: 'cargo',
      emoji: '📦',
      icon: 'cube-outline',
      tag: 'EMS',
      section: 'transport',
      title: { ur: 'پاکستان بین الاقوامی پارسل', ko: '파키스탄 국제택배 비교' },
      desc: { ur: 'ای ایم ایس · ہوائی و سمندری کارگو کی فیس، دن اور ممنوع چیزیں', ko: 'EMS·항공·해상 카고 요금·소요일·금지품목' },
    },
    {
      key: 'apps',
      emoji: '📱',
      icon: 'phone-portrait-outline',
      tag: '14',
      section: 'transport',
      title: { ur: 'کوریا کی 14 ضروری ایپس', ko: '한국 필수 앱 14선' },
      desc: { ur: 'ٹیکسی، بس، بینک، رہائش، مترجم', ko: '택시·버스·은행·부동산·번역' },
    },
    {
      key: 'housing',
      emoji: '🏠',
      icon: 'home-outline',
      tag: 'ROOM',
      section: 'home',
      title: { ur: 'کرائے کا کمرہ اور بونگٹن', ko: '외국인 원룸·부동산' },
      desc: { ur: 'ڈپازٹ، کرایہ، مینٹیننس اور معاہدے کی احتیاطیں', ko: '보증금·월세·관리비·계약 주의사항' },
    },
    {
      key: 'visa',
      emoji: '🛂',
      icon: 'airplane-outline',
      tag: 'D-DAY',
      section: 'home',
      title: { ur: 'ویزا (E-9) اور پاسپورٹ D-Day', ko: '비자(E-9)·여권 D-Day' },
      desc: { ur: 'میعاد ختم ہونے تک کتنے دن باقی', ko: '만료일까지 남은 날 계산' },
    },
    {
      key: 'remit',
      emoji: '💱',
      icon: 'swap-horizontal-outline',
      tag: 'PKR',
      section: 'home',
      title: { ur: 'PKR ریٹ اور بیرون ملک رقم', ko: 'PKR 환율·해외송금' },
      desc: { ur: 'روپے میں حساب، سینٹبی · جی ایم ای · ہان پاس', ko: '루피 환산·센트비·GME·한패스' },
    },
    {
      key: 'goods',
      emoji: '🛒',
      icon: 'cart-outline',
      tag: 'AD',
      section: 'goods',
      title: { ur: 'گھریلو سامان اور شراکت', ko: '생활용품·송금·유심 제휴' },
      desc: { ur: 'اشتہار اور شراکت کے لنک — معلومات سے الگ', ko: '광고/제휴 링크 — 공익 정보와 분리' },
    },
  ],
  life: [
    {
      key: 'halal',
      emoji: '🍛',
      icon: 'restaurant-outline',
      tag: 'ZONE',
      title: { ur: 'علاقے کے حلال ریسٹورنٹ', ko: '지역별 할랄 음식점' },
      desc: { ur: 'علاقہ منتخب کر کے حلال ریسٹورنٹ اور مارٹ تلاش کریں', ko: '지역을 골라 할랄 식당·마트 찾기' },
    },
    {
      key: 'mosque',
      emoji: '🕌',
      icon: 'moon-outline',
      tag: 'MAP',
      title: { ur: 'مسجد کا مقام', ko: '모스크 위치' },
      desc: { ur: 'کوریا بھر کی مساجد اور اسلامک سینٹر', ko: '전국 모스크·이슬람센터' },
    },
    {
      key: 'prayer',
      emoji: '🕰️',
      icon: 'time-outline',
      tag: '2026',
      title: { ur: 'آج کے اوقات نماز', ko: '오늘의 예배시간' },
      desc: { ur: 'علاقے اور مہینے کے مطابق اوقات', ko: '지역·월별 예배 시간표' },
    },
    {
      key: 'clinic',
      emoji: '🏥',
      icon: 'medkit-outline',
      tag: '7',
      title: { ur: 'ہسپتال · کورین جملے · مفت کلینک', ko: '병원·문진·무료진료소' },
      desc: { ur: 'علامت کے مطابق شعبہ، ریسپشن کے لیے کورین جملہ اور مفت علاج', ko: '증상별 진료과·접수처 한국어 문장·무료 진료' },
    },
  ],
  safety: [
    {
      key: 'injured',
      emoji: '🦺',
      icon: 'medkit-outline',
      tag: '119',
      title: { ur: 'کام میں چوٹ · صنعتی حادثہ', ko: '산재·사고 — 지금 할 일' },
      desc: { ur: '119، ہسپتال، 산재 درخواست، ثبوت', ko: '119·병원·산재 신청·증거 보관' },
    },
    {
      key: 'unpaid',
      emoji: '💰',
      icon: 'cash-outline',
      tag: '1350',
      title: { ur: 'تنخواہ نہیں ملی', ko: '임금 체불 — 지금 할 일' },
      desc: { ur: 'پے سلپ، ثبوت، 1350 اور لیبر آفس میں شکایت', ko: '명세서·증거·1350·노동청 진정' },
    },
    {
      key: 'clinic',
      emoji: '🏥',
      icon: 'medkit-outline',
      tag: 'DOC',
      go: { tab: 'life', key: 'clinic' },
      title: { ur: 'ہسپتال میں دکھانے والا جملہ', ko: '병원 문진 카드' },
      desc: { ur: 'علامت منتخب کریں — کورین جملہ بڑے حروف میں', ko: '증상 고르면 큰 글씨 한국어 문장' },
    },
    {
      key: 'contacts',
      emoji: '☎️',
      icon: 'call-outline',
      tag: 'TEL',
      title: { ur: 'تمام ہنگامی نمبر', ko: '전체 긴급연락처' },
      desc: { ur: '1350 · 1345 · 1577-0071 وغیرہ', ko: '1350·1345·1577-0071 등' },
    },
  ],
};

export function hubCard(tab: AppTab, key: string): HubCard | undefined {
  return HUB_CARDS[tab].find((card) => card.key === key);
}

export function stageById(id: StageId): Stage {
  return STAGES.find((stage) => stage.id === id) ?? STAGES[0];
}

/** 고른 단계(또는 전체)에 해당하는 카드를 탭과 함께 돌려줍니다 */
export function cardsForStage(filter: StageFilter): { tab: AppTab; card: HubCard }[] {
  if (filter === 'all') {
    const out: { tab: AppTab; card: HubCard }[] = [];
    (['pay', 'learn', 'life', 'safety'] as HubTab[]).forEach((tab) =>
      HUB_CARDS[tab].forEach((card) => out.push({ tab, card })),
    );
    return out;
  }
  const stage = stageById(filter);
  return stage.links
    .map((link) => {
      const card = hubCard(link.tab, link.key);
      return card ? { tab: link.tab, card } : null;
    })
    .filter((item): item is { tab: AppTab; card: HubCard } => item !== null);
}
