import type { Bi } from '../i18n/strings';
import type { IconName } from '../types/icons';

/** 2열 카드 허브를 가진 탭 */
export type HubTab = 'pay' | 'learn' | 'life' | 'safety';

/** 여정 4단계 */
export type StageId = 'before' | 'arrival' | 'working' | 'living';

export type StageLink = { tab: HubTab; key: string };

export type Stage = {
  id: StageId;
  emoji: string;
  /** CHECKLIST_GROUPS 의 id */
  group: 'before' | 'arrival' | 'working' | 'leaving';
  title: Bi;
  /** 단계 선택 칩에 쓰는 짧은 이름 */
  chip: Bi;
  links: StageLink[];
};

/**
 * 홈의 단계별 여정.
 *  1 입국 준비(EPS) · 2 입국 첫 주 · 3 근무·월급 · 4 한국 생활·비자
 * 단계마다 체크리스트 그룹과 바로가기 카드 4개가 붙습니다.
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
      { tab: 'learn', key: 'checklist' },
      { tab: 'learn', key: 'warnings' },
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
      { tab: 'learn', key: 'checklist' },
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
      { tab: 'pay', key: 'remit' },
      { tab: 'learn', key: 'warnings' },
    ],
  },
  {
    id: 'living',
    emoji: '4️⃣',
    group: 'leaving',
    title: { ur: 'کوریا کی زندگی اور ویزا', ko: '한국 생활·비자' },
    chip: { ur: 'زندگی · ویزا', ko: '생활·비자' },
    links: [
      { tab: 'safety', key: 'visa' },
      { tab: 'safety', key: 'chat' },
      { tab: 'learn', key: 'checklist' },
      { tab: 'life', key: 'clinic' },
    ],
  },
];

export type HubCard = {
  key: string;
  emoji: string;
  icon: IconName;
  tag?: string;
  title: Bi;
  desc: Bi;
};

/** 탭별 2열 카드 허브 목록 */
export const HUB_CARDS: Record<HubTab, HubCard[]> = {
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
      desc: { ur: 'کم از کم اجرت، اوور ٹائم، کٹوتی کا حساب', ko: '최저임금·잔업·공제 자동 계산' },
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
      key: 'remit',
      emoji: '💱',
      icon: 'swap-horizontal-outline',
      tag: 'PKR',
      title: { ur: 'PKR ریٹ اور بیرون ملک رقم', ko: 'PKR 환율·해외송금' },
      desc: { ur: 'روپے میں حساب، سینٹبی · جی ایم ای · ہان پاس', ko: '루피 환산·센트비·GME·한패스' },
    },
  ],
  learn: [
    {
      key: 'apps',
      emoji: '📱',
      icon: 'phone-portrait-outline',
      tag: '14',
      title: { ur: 'کوریا کی 14 ضروری ایپس', ko: '한국 필수 앱 14선' },
      desc: { ur: 'ٹیکسی، بس، بینک، رہائش، مترجم', ko: '택시·버스·은행·부동산·번역' },
    },
    {
      key: 'living',
      emoji: '🚌',
      icon: 'bus-outline',
      tag: '5',
      title: { ur: 'روزمرہ زندگی کی رہنمائی', ko: '생활 실전 가이드' },
      desc: { ur: 'ٹی مونی، اے ٹی ایم، پارسل، فارمیسی، KTX', ko: '교통카드·ATM·택배·약국·KTX' },
    },
    {
      key: 'speak',
      emoji: '🔊',
      icon: 'volume-high-outline',
      tag: 'TTS',
      title: { ur: 'آواز کارڈ · 28 جملے', ko: '소리 카드 · 28문장' },
      desc: { ur: 'بڑے حروف میں دکھائیں، آواز میں سنیں', ko: '큰 글씨로 보여 주고 소리로 듣기' },
    },
    {
      key: 'quiz',
      emoji: '🎯',
      icon: 'school-outline',
      tag: '1 MIN',
      title: { ur: '1 منٹ کورین کوئز', ko: '1분 한국어 퀴즈' },
      desc: { ur: 'روز 3 جملے — مسلسل سیکھیں', ko: '매일 3문장 — 연속 학습 기록' },
    },
    {
      key: 'warnings',
      emoji: '⚠️',
      icon: 'warning-outline',
      tag: '25',
      title: { ur: 'کام کی احتیاطی تدابیر', ko: '근로 주의사항' },
      desc: { ur: 'تنخواہ، حادثہ، ویزا، معاہدہ', ko: '임금·산재·비자·계약 25항목' },
    },
    {
      key: 'checklist',
      emoji: '✅',
      icon: 'checkmark-done-outline',
      tag: '23',
      title: { ur: 'مرحلہ وار چیک لسٹ', ko: '단계별 체크리스트' },
      desc: { ur: '4 مراحل · 23 نکات', ko: '4단계 · 23항목' },
    },
    {
      key: 'cargo',
      emoji: '📦',
      icon: 'cube-outline',
      tag: 'EMS',
      title: { ur: 'پاکستان بین الاقوامی پارسل', ko: '파키스탄 국제택배 비교' },
      desc: { ur: 'ای ایم ایس · ہوائی و سمندری کارگو کی فیس، دن اور ممنوع چیزیں', ko: 'EMS·항공·해상 카고 요금·소요일·금지품목' },
    },
  ],
  life: [
    {
      key: 'halal',
      emoji: '🍛',
      icon: 'restaurant-outline',
      tag: 'GPS',
      title: { ur: 'قریبی حلال ریستوران', ko: '주변 할랄 식당' },
      desc: { ur: 'لوکیشن سے 5 کلومیٹر کے اندر تلاش', ko: '내 위치 5km 안에서 찾기' },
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
      key: 'chat',
      emoji: '💬',
      icon: 'chatbubbles-outline',
      tag: 'AI',
      title: { ur: 'AI سے سوال · FAQ', ko: 'AI 질문·FAQ' },
      desc: { ur: 'اردو میں پوچھیں — فوراً جواب', ko: '궁금한 점을 바로 물어보기' },
    },
    {
      key: 'visa',
      emoji: '🛂',
      icon: 'airplane-outline',
      tag: 'D-DAY',
      title: { ur: 'ویزا (E-9) اور پاسپورٹ D-Day', ko: '비자(E-9)·여권 D-Day' },
      desc: { ur: 'میعاد ختم ہونے تک کتنے دن باقی', ko: '만료일까지 남은 날 계산' },
    },
    {
      key: 'jobchange',
      emoji: '⚖️',
      icon: 'scale-outline',
      tag: 'E-9',
      title: { ur: 'کمپنی تبدیلی اور ریٹائرمنٹ', ko: '사업장 변경·퇴직금' },
      desc: { ur: 'تبدیلی کے اسباب، 3 بار کی حد، بیمہ اور دوبارہ داخلہ', ko: '이직 사유·3회 규칙·출국만기보험·재입국' },
    },
    {
      key: 'housing',
      emoji: '🏠',
      icon: 'home-outline',
      tag: 'ROOM',
      title: { ur: 'کرائے کا کمرہ اور بونگٹن', ko: '외국인 원룸·부동산' },
      desc: { ur: 'ڈپازٹ، کرایہ، مینٹیننس اور معاہدے کی احتیاطیں', ko: '보증금·월세·관리비·계약 주의사항' },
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

export function hubCard(tab: HubTab, key: string): HubCard | undefined {
  return HUB_CARDS[tab].find((card) => card.key === key);
}

export function stageById(id: StageId): Stage {
  return STAGES.find((stage) => stage.id === id) ?? STAGES[0];
}
