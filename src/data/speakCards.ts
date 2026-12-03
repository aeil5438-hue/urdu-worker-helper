/**
 * 🔊 병원·약국·공장·생활에서 바로 쓰는 한국어 소리 카드
 *
 * ko    : 한국어 문장 (그대로 읽어 주는 문장)
 * roman : 로마자 발음 (한국어를 모르는 사용자가 읽을 수 있게)
 * ur    : 우르두어 뜻
 *
 * 화면에서 "소리 듣기"를 누르면 ko 를 ko-KR 음성으로 읽고,
 * "큰 화면으로 보여주기"를 누르면 한국인에게 보여 줄 큰 글씨 카드가 열립니다.
 */

import type { Bi } from '../i18n/strings';
import type { IconName } from '../types/icons';

export type SpeakCard = {
  id: string;
  ko: string;
  roman: string;
  ur: string;
  /** 큰 화면 카드 아래에 함께 보여 줄 짧은 안내(선택) */
  tip?: Bi;
};

export type SpeakCategory = {
  id: 'hospital' | 'pharmacy' | 'factory' | 'daily';
  icon: IconName;
  title: Bi;
  caption: Bi;
  cards: SpeakCard[];
};

export const SPEAK_CATEGORIES: SpeakCategory[] = [
  {
    id: 'hospital',
    icon: 'medkit-outline',
    title: { ur: 'ہسپتال میں درد کی جگہ', ko: '병원·아픈 부위' },
    caption: {
      ur: 'درد کی جگہ بتانے کے لیے 10 جملے — ڈاکٹر کو یہ سکرین دکھائیں۔',
      ko: '아픈 부위를 말하는 10문장 — 의사에게 이 화면을 그대로 보여 주세요.',
    },
    cards: [
      { id: 'h-head', ko: '머리가 아파요', roman: 'meoriga apayo', ur: 'میرے سر میں درد ہے' },
      { id: 'h-belly', ko: '배가 아파요', roman: 'baega apayo', ur: 'میرے پیٹ میں درد ہے' },
      { id: 'h-chest', ko: '가슴이 아파요', roman: 'gaseumi apayo', ur: 'میرے سینے میں درد ہے' },
      { id: 'h-back', ko: '허리가 아파요', roman: 'heoriga apayo', ur: 'میری کمر میں درد ہے' },
      { id: 'h-arm', ko: '팔이 아파요', roman: 'pari apayo', ur: 'میرے بازو میں درد ہے' },
      { id: 'h-leg', ko: '다리가 아파요', roman: 'dariga apayo', ur: 'میری ٹانگ میں درد ہے' },
      { id: 'h-fever', ko: '열이 나요', roman: 'yeori nayo', ur: 'مجھے بخار ہے' },
      { id: 'h-cough', ko: '기침이 나요', roman: 'gichimi nayo', ur: 'مجھے کھانسی ہے' },
      { id: 'h-dizzy', ko: '어지러워요', roman: 'eojireowoyo', ur: 'مجھے چکر آ رہے ہیں' },
      { id: 'h-breath', ko: '숨쉬기 힘들어요', roman: 'sumswigi himdeureoyo', ur: 'مجھے سانس لینے میں دشواری ہے' },
    ],
  },
  {
    id: 'pharmacy',
    icon: 'bandage-outline',
    title: { ur: 'فارمیسی میں', ko: '약국' },
    caption: {
      ur: 'دوا لینے کے 5 جملے — نسخہ دکھانے اور کھانے کا طریقہ پوچھنے کے لیے۔',
      ko: '약국에서 쓰는 5문장 — 처방전을 보여 주고 복용법을 물어보세요.',
    },
    cards: [
      { id: 'p-give', ko: '이 약 주세요', roman: 'i yak juseyo', ur: 'یہ دوا دیں' },
      { id: 'p-script', ko: '처방전 있어요', roman: 'cheobangjeon isseoyo', ur: 'میرے پاس نسخہ ہے' },
      { id: 'p-howmany', ko: '하루에 몇 번 먹어요?', roman: 'harue myeot beon meogeoyo?', ur: 'دن میں کتنی بار کھانی ہے؟' },
      { id: 'p-aftermeal', ko: '식후에 먹어요?', roman: 'sikhu-e meogeoyo?', ur: 'کیا کھانے کے بعد کھانی ہے؟' },
      { id: 'p-digest', ko: '소화제 주세요', roman: 'sohwaje juseyo', ur: 'ہاضمے کی دوا دیں' },
    ],
  },
  {
    id: 'factory',
    icon: 'shield-checkmark-outline',
    title: { ur: 'فیکٹری میں حفاظت', ko: '공장·안전' },
    caption: {
      ur: 'خطرے یا چوٹ کے وقت 8 جملے — منیجر کو فوراً یہ سکرین دکھائیں۔',
      ko: '위험·부상 상황 8문장 — 관리자에게 즉시 이 화면을 보여 주세요.',
    },
    cards: [
      { id: 'f-helmet', ko: '안전모를 쓰세요', roman: 'anjeonmoreul sseuseyo', ur: 'حفاظتی ہیلمٹ پہنیں' },
      { id: 'f-stop', ko: '위험해요, 멈춰 주세요', roman: 'wiheomhaeyo, meomchwo juseyo', ur: 'خطرناک ہے، رک جائیں' },
      { id: 'f-broken', ko: '기계가 고장 났어요', roman: 'gigyega gojang nasseoyo', ur: 'مشین خراب ہو گئی ہے' },
      { id: 'f-hand', ko: '손을 다쳤어요', roman: 'soneul dachyeosseoyo', ur: 'میرا ہاتھ زخمی ہو گیا' },
      { id: 'f-help', ko: '도와주세요', roman: 'dowajuseyo', ur: 'مدد کریں' },
      { id: 'f-edu', ko: '안전교육을 받고 싶어요', roman: 'anjeongyoyugeul batgo sipeoyo', ur: 'میں حفاظتی تربیت لینا چاہتا ہوں' },
      { id: 'f-gear', ko: '보호구가 없어요', roman: 'bohoguga eopseoyo', ur: 'حفاظتی سامان موجود نہیں ہے' },
      { id: 'f-manager', ko: '관리자님을 불러 주세요', roman: 'gwallijamimeul bulleo juseyo', ur: 'منیجر کو بلا دیں' },
    ],
  },
  {
    id: 'daily',
    icon: 'cart-outline',
    title: { ur: 'مارٹ اور روزمرہ', ko: '마트·생활' },
    caption: {
      ur: 'خریداری اور راستے کے 5 جملے — دکان، بس، کھانا۔',
      ko: '마트·생활 5문장 — 계산·길 안내·천천히 말해 달라고 할 때.',
    },
    cards: [
      { id: 'd-price', ko: '이거 얼마예요?', roman: 'igeo eolmayeyo', ur: 'یہ کتنے کا ہے؟' },
      { id: 'd-card', ko: '카드로 될까요?', roman: 'kadeuro doelkkayo', ur: 'کارڈ سے ادائیگی ہو سکتی ہے؟' },
      { id: 'd-bag', ko: '봉투 하나 주세요', roman: 'bongtu hana juseyo', ur: 'ایک تھیلا دیں' },
      { id: 'd-toilet', ko: '화장실이 어디예요?', roman: 'hwajangsiri eodiyeyo', ur: 'بیت الخلا کہاں ہے؟' },
      { id: 'd-slow', ko: '천천히 말해 주세요', roman: 'cheoncheonhi malhae juseyo', ur: 'آہستہ بولیں' },
    ],
  },
];

export const SPEAK_CARD_TOTAL = SPEAK_CATEGORIES.reduce((sum, category) => sum + category.cards.length, 0);

/** 오늘 바로 쓸 카드 3개 (병원 → 공장 → 생활 순서로 골라 보여 줌) */
export function quickSpeakCards(): SpeakCard[] {
  return [SPEAK_CATEGORIES[0]?.cards[0], SPEAK_CATEGORIES[2]?.cards[3], SPEAK_CATEGORIES[3]?.cards[4]].filter(
    (card): card is SpeakCard => Boolean(card),
  );
}
