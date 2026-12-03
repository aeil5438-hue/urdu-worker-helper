/**
 * 하루 1분 공장·생활 한국어 표현 24개
 *
 * ko    : 한국어 표현
 * roman : 로마자 발음 (한국어를 모르는 사용자가 바로 읽을 수 있게)
 * ur    : 우르두어 뜻
 * example: 현장/생활 예문 (한국어 + 우르두어)
 */

export type KoreanPhrase = {
  id: string;
  ko: string;
  roman: string;
  ur: string;
  example: { ko: string; ur: string };
};

export const KOREAN_PHRASES: KoreanPhrase[] = [
  {
    id: 'helmet',
    ko: '안전모를 쓰세요',
    roman: 'anjeonmoreul sseuseyo',
    ur: 'حفاظتی ہیلمٹ پہنیں',
    example: { ko: '작업 전에 안전모를 꼭 쓰세요.', ur: 'کام شروع کرنے سے پہلے حفاظتی ہیلمٹ ضرور پہنیں۔' },
  },
  {
    id: 'danger',
    ko: '위험해요',
    roman: 'wiheomhaeyo',
    ur: 'خطرناک ہے',
    example: { ko: '이 기계는 손이 위험해요.', ur: 'اس مشین پر ہاتھ ڈالنا خطرناک ہے۔' },
  },
  {
    id: 'careful',
    ko: '조심하세요',
    roman: 'josimhaseyo',
    ur: 'احتیاط کریں',
    example: { ko: '바닥이 미끄러우니 조심하세요.', ur: 'فرش پھسلا ہوا ہے، احتیاط کریں۔' },
  },
  {
    id: 'wait',
    ko: '잠깐만요',
    roman: 'jamkkanmanyo',
    ur: 'ذرا رکیں',
    example: { ko: '잠깐만요, 제가 확인해 볼게요.', ur: 'ذرا رکیں، میں دیکھ کر بتاتا ہوں۔' },
  },
  {
    id: 'help',
    ko: '도와주세요',
    roman: 'dowajuseyo',
    ur: 'مدد کریں',
    example: { ko: '혼자 들기 힘들어요. 도와주세요.', ur: 'اکیلا اٹھانا مشکل ہے۔ مدد کریں۔' },
  },
  {
    id: 'hurt',
    ko: '아파요',
    roman: 'apayo',
    ur: 'درد ہو رہا ہے',
    example: { ko: '허리가 아파요.', ur: 'کمر میں درد ہو رہا ہے۔' },
  },
  {
    id: 'hospital',
    ko: '병원에 가고 싶어요',
    roman: 'byeongwone gago sipeoyo',
    ur: 'میں ہسپتال جانا چاہتا ہوں',
    example: { ko: '열이 나서 병원에 가고 싶어요.', ur: 'بخار ہے، میں ہسپتال جانا چاہتا ہوں۔' },
  },
  {
    id: 'toilet',
    ko: '화장실이 어디예요?',
    roman: 'hwajangsiri eodiyeyo',
    ur: 'بیت الخلا کہاں ہے؟',
    example: { ko: '죄송한데 화장실이 어디예요?', ur: 'معاف کیجیے، بیت الخلا کہاں ہے؟' },
  },
  {
    id: 'time',
    ko: '몇 시예요?',
    roman: 'myeot siyeyo',
    ur: 'کیا وقت ہے؟',
    example: { ko: '지금 몇 시예요?', ur: 'ابھی کیا وقت ہے؟' },
  },
  {
    id: 'clock-in',
    ko: '출근했어요',
    roman: 'chulgeunhaesseoyo',
    ur: 'میں ڈیوٹی پر آ گیا ہوں',
    example: { ko: '오늘 아침 일곱 시에 출근했어요.', ur: 'آج صبح سات بجے ڈیوٹی شروع کی۔' },
  },
  {
    id: 'clock-out',
    ko: '퇴근합니다',
    roman: 'toegeunhamnida',
    ur: 'میں ڈیوٹی ختم کر رہا ہوں',
    example: { ko: '오늘은 여섯 시에 퇴근합니다.', ur: 'آج چھ بجے ڈیوٹی ختم ہوگی۔' },
  },
  {
    id: 'overtime',
    ko: '오늘 야근해요',
    roman: 'oneul yageunhaeyo',
    ur: 'آج رات کی اضافی ڈیوٹی ہے',
    example: { ko: '오늘 야근해요. 집에 늦게 갑니다.', ur: 'آج رات کی اضافی ڈیوٹی ہے، گھر دیر سے جاؤں گا۔' },
  },
  {
    id: 'rest',
    ko: '쉬고 싶어요',
    roman: 'swigo sipeoyo',
    ur: 'میں آرام کرنا چاہتا ہوں',
    example: { ko: '몸이 안 좋아서 쉬고 싶어요.', ur: 'طبیعت ٹھیک نہیں، آرام کرنا چاہتا ہوں۔' },
  },
  {
    id: 'understood',
    ko: '이해했어요',
    roman: 'ihaehaesseoyo',
    ur: 'میں سمجھ گیا',
    example: { ko: '설명 잘 들었어요. 이해했어요.', ur: 'وضاحت سن لی، میں سمجھ گیا۔' },
  },
  {
    id: 'again',
    ko: '다시 말해 주세요',
    roman: 'dasi malhae juseyo',
    ur: 'دوبارہ بتائیں',
    example: { ko: '잘 못 들었어요. 다시 말해 주세요.', ur: 'ٹھیک سے نہیں سنا۔ دوبارہ بتائیں۔' },
  },
  {
    id: 'slowly',
    ko: '천천히 말해 주세요',
    roman: 'cheoncheonhi malhae juseyo',
    ur: 'آہستہ بولیں',
    example: { ko: '한국어가 서툴러요. 천천히 말해 주세요.', ur: 'میری کورین کمزور ہے، آہستہ بولیں۔' },
  },
  {
    id: 'price',
    ko: '얼마예요?',
    roman: 'eolmayeyo',
    ur: 'کتنے پیسے؟',
    example: { ko: '이거 얼마예요?', ur: 'یہ کتنے کا ہے؟' },
  },
  {
    id: 'low-pay',
    ko: '월급이 적어요',
    roman: 'wolgeubi jeogeoyo',
    ur: 'تنخواہ کم ہے',
    example: { ko: '이번 달 월급이 적은 것 같아요.', ur: 'لگتا ہے اس ماہ تنخواہ کم ہے۔' },
  },
  {
    id: 'contract',
    ko: '계약서를 주세요',
    roman: 'gyeyakseoreul juseyo',
    ur: 'معاہدہ دیں',
    example: { ko: '근로계약서 사본을 주세요.', ur: 'معاہدے کی ایک کاپی دیں۔' },
  },
  {
    id: 'day-off',
    ko: '오늘 휴무예요',
    roman: 'oneul hyumuyeyo',
    ur: 'آج چھٹی ہے',
    example: { ko: '오늘은 공장이 휴무예요.', ur: 'آج فیکٹری بند ہے۔' },
  },
  {
    id: 'lunch',
    ko: '점심 먹었어요?',
    roman: 'jeomsim meogeosseoyo?',
    ur: 'کیا آپ نے دوپہر کا کھانا کھایا؟',
    example: { ko: '점심 먹었어요? 같이 먹어요.', ur: 'دوپہر کا کھانا کھایا؟ ساتھ کھاتے ہیں۔' },
  },
  {
    id: 'water',
    ko: '물 좀 주세요',
    roman: 'mul jom juseyo',
    ur: 'تھوڑا پانی دیں',
    example: { ko: '더워요. 물 좀 주세요.', ur: 'گرمی ہے، تھوڑا پانی دیں۔' },
  },
  {
    id: 'thanks',
    ko: '감사합니다',
    roman: 'gamsahamnida',
    ur: 'شکریہ',
    example: { ko: '도와주셔서 감사합니다.', ur: 'مدد کرنے کا شکریہ۔' },
  },
  {
    id: 'safe',
    ko: '안전하게 일하세요',
    roman: 'anjeonhage ilhaseyo',
    ur: 'محفوظ طریقے سے کام کریں',
    example: { ko: '모두 오늘도 안전하게 일하세요.', ur: 'سب آج بھی محفوظ طریقے سے کام کریں۔' },
  },
];

const DAY_MS = 24 * 60 * 60 * 1000;

/** 로컬 날짜(YYYY-MM-DD) */
export function localDateKey(now: Date = new Date()): string {
  const mm = String(now.getMonth() + 1).padStart(2, '0');
  const dd = String(now.getDate()).padStart(2, '0');
  return `${now.getFullYear()}-${mm}-${dd}`;
}

/** 날짜를 일련번호로 (매일 다른 표현이 나오도록) */
export function dayNumber(now: Date = new Date()): number {
  const utc = Date.UTC(now.getFullYear(), now.getMonth(), now.getDate());
  return Math.floor(utc / DAY_MS);
}

/** 오늘의 표현 3개 (모든 사용자가 같은 날 같은 표현을 봅니다) */
export function todayPhrases(now: Date = new Date(), count = 3): KoreanPhrase[] {
  const total = KOREAN_PHRASES.length;
  const start = (dayNumber(now) * count) % total;
  return Array.from({ length: count }, (_, index) => KOREAN_PHRASES[(start + index) % total]);
}

/** 4지선다 보기: 정답 + 다른 표현의 뜻 3개 (안정적인 순서로 섞음) */
export function quizOptions(correct: KoreanPhrase, seed: number): KoreanPhrase[] {
  const others = KOREAN_PHRASES.filter((phrase) => phrase.id !== correct.id);
  const picks: KoreanPhrase[] = [];
  let cursor = (seed * 7 + correct.ko.length) % others.length;
  while (picks.length < 3) {
    const candidate = others[cursor % others.length];
    if (!picks.some((item) => item.id === candidate.id)) picks.push(candidate);
    cursor += 5;
  }
  const options = [...picks];
  const insertAt = (seed + correct.ur.length) % 4;
  options.splice(insertAt, 0, correct);
  return options;
}
