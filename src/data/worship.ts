import type { Bi } from '../i18n/strings';

/**
 * 예배 시간 기준표 · 모스크 · 무료 진료 · 할랄 음식점 기본 목록
 *
 * 예배 시간은 2026년 각 달 15일 기준으로 천문 계산한 참고값입니다
 * (파즈르 18°, 이샤 17°, 아스르는 표준 그림자 1배). 실제 시간은 모스크 게시판이나
 * 현지 예배 앱에서 확인해야 하며, 같은 날에도 지역에 따라 5~10분 차이가 납니다.
 */

export type PrayerMonth = {
  month: number;
  fajr: string;
  dhuhr: string;
  asr: string;
  maghrib: string;
  isha: string;
};

export type PrayerRegion = {
  id: 'seoul' | 'gyeonggi' | 'gyeongnam' | 'busan';
  name: Bi;
  cities: Bi;
  months: PrayerMonth[];
};

const m = (month: number, fajr: string, dhuhr: string, asr: string, maghrib: string, isha: string): PrayerMonth => ({
  month,
  fajr,
  dhuhr,
  asr,
  maghrib,
  isha,
});

export const PRAYER_REGIONS: PrayerRegion[] = [
  {
    id: 'seoul',
    name: { ur: 'سیول', ko: '서울' },
    cities: { ur: 'سیول اور قریبی علاقے', ko: '서울·수도권' },
    months: [
      m(1, '06:14', '12:41', '14:04', '17:36', '19:03'),
      m(2, '05:54', '12:46', '14:24', '18:10', '19:33'),
      m(3, '05:17', '12:41', '14:35', '18:38', '20:00'),
      m(4, '04:26', '12:32', '14:45', '19:06', '20:33'),
      m(5, '03:39', '12:28', '14:55', '19:34', '21:11'),
      m(6, '03:16', '12:32', '15:07', '19:55', '21:41'),
      m(7, '03:33', '12:38', '15:09', '19:54', '21:36'),
      m(8, '04:10', '12:37', '14:56', '19:26', '20:57'),
      m(9, '04:45', '12:28', '14:30', '18:42', '20:05'),
      m(10, '05:13', '12:18', '14:03', '17:57', '19:18'),
      m(11, '05:41', '12:17', '13:44', '17:22', '18:47'),
      m(12, '06:05', '12:27', '13:46', '17:15', '18:43'),
    ],
  },
  {
    id: 'gyeonggi',
    name: { ur: 'گیانگی (انسان، ہواسونگ)', ko: '경기(안산·화성)' },
    cities: { ur: 'انسان، ہواسونگ، شیہونگ', ko: '안산·화성·시흥' },
    months: [
      m(1, '06:14', '12:42', '14:05', '17:38', '19:04'),
      m(2, '05:55', '12:47', '14:25', '18:11', '19:34'),
      m(3, '05:18', '12:42', '14:36', '18:39', '20:00'),
      m(4, '04:27', '12:33', '14:46', '19:07', '20:33'),
      m(5, '03:41', '12:29', '14:56', '19:34', '21:10'),
      m(6, '03:18', '12:33', '15:08', '19:54', '21:40'),
      m(7, '03:34', '12:39', '15:10', '19:54', '21:35'),
      m(8, '04:12', '12:37', '14:57', '19:26', '20:57'),
      m(9, '04:46', '12:28', '14:31', '18:42', '20:05'),
      m(10, '05:13', '12:19', '14:04', '17:57', '19:19'),
      m(11, '05:41', '12:17', '13:45', '17:23', '18:48'),
      m(12, '06:05', '12:27', '13:47', '17:16', '18:44'),
    ],
  },
  {
    id: 'gyeongnam',
    name: { ur: 'گیانگنام (چانگوون، گمہے)', ko: '경남(창원·김해)' },
    cities: { ur: 'چانگوون، گمہے، یانگسان', ko: '창원·김해·양산' },
    months: [
      m(1, '06:04', '12:34', '14:01', '17:35', '19:00'),
      m(2, '05:47', '12:39', '14:21', '18:07', '19:27'),
      m(3, '05:13', '12:34', '14:32', '18:32', '19:51'),
      m(4, '04:25', '12:26', '14:42', '18:57', '20:21'),
      m(5, '03:43', '12:22', '14:52', '19:22', '20:54'),
      m(6, '03:23', '12:26', '15:04', '19:41', '21:21'),
      m(7, '03:38', '12:31', '15:07', '19:41', '21:18'),
      m(8, '04:11', '12:30', '14:53', '19:15', '20:43'),
      m(9, '04:42', '12:21', '14:27', '18:34', '19:55'),
      m(10, '05:06', '12:11', '14:00', '17:52', '19:11'),
      m(11, '05:32', '12:10', '13:42', '17:20', '18:43'),
      m(12, '05:55', '12:20', '13:43', '17:14', '18:40'),
    ],
  },
  {
    id: 'busan',
    name: { ur: 'بوسان', ko: '부산' },
    cities: { ur: 'بوسان اور قریبی علاقے', ko: '부산·울산' },
    months: [
      m(1, '06:02', '12:33', '14:00', '17:34', '18:58'),
      m(2, '05:45', '12:38', '14:19', '18:05', '19:25'),
      m(3, '05:11', '12:33', '14:31', '18:30', '19:50'),
      m(4, '04:23', '12:24', '14:40', '18:55', '20:19'),
      m(5, '03:41', '12:20', '14:51', '19:20', '20:52'),
      m(6, '03:22', '12:24', '15:02', '19:39', '21:19'),
      m(7, '03:36', '12:30', '15:05', '19:39', '21:16'),
      m(8, '04:10', '12:28', '14:52', '19:14', '20:41'),
      m(9, '04:40', '12:19', '14:26', '18:32', '19:53'),
      m(10, '05:05', '12:10', '13:58', '17:50', '19:10'),
      m(11, '05:30', '12:08', '13:40', '17:19', '18:41'),
      m(12, '05:53', '12:18', '13:42', '17:13', '18:38'),
    ],
  },
];


/**
 * 지역 선택(권역) — 기기 위치(GPS)를 쓰지 않고 이용자가 직접 고른 지역으로
 * 할랄 음식점·모스크·무료진료소 목록을 거릅니다.
 */
export type ZoneId = 'seoul' | 'gyeongnam' | 'busan' | 'daegu' | 'chungcheong' | 'honam';
export type ZoneFilter = 'all' | ZoneId;

export type KoreaZone = {
  id: ZoneFilter;
  label: Bi;
  /** 지도 검색어에 덧붙이는 대표 도시 이름(한국어) */
  mapHint?: string;
};

export const KOREA_ZONES: KoreaZone[] = [
  { id: 'all', label: { ur: 'سب', ko: '전체' } },
  { id: 'seoul', label: { ur: 'سیول/دارالحکومت علاقہ', ko: '서울/수도권' }, mapHint: '서울' },
  { id: 'gyeongnam', label: { ur: 'چانگوون/گیانگنام', ko: '창원/경남' }, mapHint: '창원' },
  { id: 'busan', label: { ur: 'بوسان/السان', ko: '부산·울산' }, mapHint: '부산' },
  { id: 'daegu', label: { ur: 'ڈائے گو/گیانگبوک', ko: '대구/경북' }, mapHint: '대구' },
  { id: 'chungcheong', label: { ur: 'چنگچونگ', ko: '충청' }, mapHint: '대전' },
  { id: 'honam', label: { ur: 'ہونام', ko: '호남' }, mapHint: '광주' },
];

export function zoneLabel(id: ZoneFilter): Bi {
  return (KOREA_ZONES.find((zone) => zone.id === id) ?? KOREA_ZONES[0]).label;
}

export function zoneMapHint(id: ZoneFilter): string {
  return KOREA_ZONES.find((zone) => zone.id === id)?.mapHint ?? '';
}

export type Mosque = {
  id: string;
  name: Bi;
  city: Bi;
  address: string;
  phone?: string;
  note: Bi;
  zone: ZoneId;
};

export const MOSQUES: Mosque[] = [
  {
    id: 'seoul-central',
    name: { ur: 'سیول مرکزی مسجد (کوریا اسلامک فیڈریشن)', ko: '서울중앙성원(한국이슬람교중앙회)' },
    city: { ur: 'سیول', ko: '서울' },
    address: '서울 용산구 우사단로10길 39',
    phone: '02-793-6908',
    note: {
      ur: 'ایتھوون اسٹیشن 3 نمبر ایگزٹ سے پیدل 10–15 منٹ۔ ارد گرد حلال ریستوران، قصائی اور مارکیٹیں ہیں۔ جمعہ کی نماز میں رش زیادہ ہوتا ہے۔',
      ko: '이태원역 3번 출구에서 도보 10~15분. 주변에 할랄 식당·정육점·마트가 모여 있고 금요 예배는 인원이 많습니다.',
    },
    zone: 'seoul',
  },
  {
    id: 'ansan',
    name: { ur: 'انسان مسجد', ko: '안산성원' },
    city: { ur: 'گیانگی', ko: '경기' },
    address: '경기 안산시 단원구 원곡공원로 16-1',
    phone: '031-492-1948',
    note: {
      ur: 'انسان صنعتی علاقے (وونگوک-ڈونگ) کی مرکزی مسجد۔ بنگلہ دیشی، پاکستانی اور انڈونیشی مزدوروں کی بڑی تعداد۔ پیدل قریب حلال دکانیں۔',
      ko: '원곡동 공단 지역의 중심 성원. 방글라데시·파키스탄·인도네시아 근로자가 많고 주변에 할랄 상점이 밀집해 있습니다.',
    },
    zone: 'seoul',
  },
  {
    id: 'hwaseong-paltan',
    name: { ur: 'ہواسونگ پالتان بیت اللہ مسجد', ko: '화성 팔탄 바이툴 팔라성원' },
    city: { ur: 'گیانگی', ko: '경기' },
    address: '경기 화성시 팔탄면 온천로 549-3',
    phone: '010-2132-8050',
    note: {
      ur: 'پالتان صنعتی علاقے میں، بنگلہ دیشی برادری کی مسجد۔ چھوٹی مسجد ہے، نماز سے پہلے فون کر کے وقت معلوم کر لیں۔',
      ko: '팔탄 산업단지 인근의 작은 성원. 예배 시간은 전화로 확인하는 것이 안전합니다.',
    },
    zone: 'seoul',
  },
  {
    id: 'hwaseong-balan',
    name: { ur: 'ہواسونگ بالان دارالسلام مسجد', ko: '화성 발안 다룻살람성원' },
    city: { ur: 'گیانگی', ko: '경기' },
    address: '경기 화성시 향남읍 3.1만세로 1109-3 404호',
    phone: '010-8193-0990',
    note: {
      ur: 'ہیانگنام علاقے میں انڈونیشی برادری کی مسجد۔ عمارت کی چوتھی منزل پر۔',
      ko: '향남읍 건물 4층에 있는 인도네시아 무슬림 중심 성원입니다.',
    },
    zone: 'seoul',
  },
  {
    id: 'changwon',
    name: { ur: 'چانگوون مسجد', ko: '창원성원' },
    city: { ur: 'گیانگنام', ko: '경남' },
    address: '경남 창원시 성산구 외동반림로 74',
    phone: '055-263-5510',
    note: {
      ur: 'انڈونیشی مسلمانوں کی زیرِ انتظام۔ چانگوون صنعتی علاقے کے قریب۔',
      ko: '창원 성산구의 성원으로 인도네시아 무슬림이 중심이 되어 운영합니다.',
    },
    zone: 'gyeongnam',
  },
  {
    id: 'changwon-palyong',
    name: { ur: 'چانگوون کنزول ایمان اسلامک سنٹر', ko: '창원 칸줄이만 이슬람센터' },
    city: { ur: 'گیانگنام', ko: '경남' },
    address: '경남 창원시 의창구 팔용동 17-13 2층',
    phone: '010-8428-0786',
    note: {
      ur: 'پال یونگ-ڈونگ میں چھوٹا اسلامک سنٹر، روزمرہ نماز کے لیے۔',
      ko: '팔용동의 작은 이슬람센터로 일상 예배에 이용합니다. 방문 전 전화 확인을 권합니다.',
    },
    zone: 'gyeongnam',
  },
  {
    id: 'gimhae',
    name: { ur: 'گمہے مسجد', ko: '김해성원' },
    city: { ur: 'گیانگنام', ko: '경남' },
    address: '경남 김해시 분성로317번길 7 1층',
    phone: '010-9563-0161',
    note: {
      ur: 'گمہے اور چانگوون صنعتی راہداری کے مسلم مزدوروں کی مسجد۔ قریب ہی حلال ریستوران اور دکانیں ہیں۔',
      ko: '김해·창원 산업단지 무슬림 근로자의 성원. 주변 서상동에 할랄 식당과 마트가 모여 있습니다.',
    },
    zone: 'gyeongnam',
  },
  {
    id: 'busan',
    name: { ur: 'بوسان الفتح مسجد', ko: '부산성원(알-파타흐)' },
    city: { ur: 'بوسان', ko: '부산' },
    address: '부산 금정구 금단로 113-13',
    phone: '051-518-9991',
    note: {
      ur: 'کوریا کی دوسری قدیم مسجد (1980)۔ بوسان اور قریبی علاقوں کے لیے مرکزی مسجد۔',
      ko: '1980년에 세워진 한국 두 번째 성원으로 부산·경남 지역의 중심 성원입니다.',
    },
    zone: 'busan',
  },
  {
    id: 'busan-sasang',
    name: { ur: 'بوسان ساسانگ اسلامک سنٹر', ko: '부산 사상 이슬람센터' },
    city: { ur: 'بوسان', ko: '부산' },
    address: '부산 사상구 괘법동 525-1',
    phone: '010-2433-4119',
    note: {
      ur: 'ساسانگ بس ٹرمینل کے قریب، پاکستانی اور وسطی ایشیائی کمیونٹی کی مسجد۔',
      ko: '부산 서부시외버스터미널 인근으로 파키스탄·중앙아시아 커뮤니티가 이용합니다.',
    },
    zone: 'busan',
  },
];

export type Clinic = {
  id: string;
  name: Bi;
  address: string;
  phone: string;
  when: Bi;
  note: Bi;
  /** 없으면 전국 어디서나 전화로 이용하는 안내처 */
  zone?: ZoneId;
};

export const CLINICS: Clinic[] = [
  {
    id: 'ansan-wongok',
    name: { ur: 'انسان وونگوک ہیلتھ برانچ (غیر ملکی مزدوروں کے لیے مفت)', ko: '안산 원곡보건지소(외국인 무료 진료)' },
    address: '경기 안산시 단원구 부부로 43, 3층',
    phone: '031-481-6833',
    when: { ur: 'پیر تا جمعہ 09:00–18:00', ko: '평일 09:00~18:00' },
    note: {
      ur: 'غیر ملکی مزدوروں کے لیے مفت: عمومی/ہانبنگ (کوریائی طب) اور ماہ کے دوسرے اور چوتھے منگل کو دانتوں کا علاج۔ ARC یا پاسپورٹ لائیں۔',
      ko: '외국인 근로자 무료 진료. 한방 진료 상시, 치과는 매월 둘째·넷째 화요일. 외국인등록증이나 여권을 지참하세요.',
    },
    zone: 'seoul',
  },
  {
    id: 'raphael',
    name: { ur: 'رافائیل کلینک (سیول)', ko: '라파엘클리닉(서울)' },
    address: '서울 성북구 창경궁로 43길 7',
    phone: '02-763-7595',
    when: { ur: 'اتوار 10:00–15:00 (شیڈول بدل سکتا ہے)', ko: '일요일 10:00~15:00(일정 변동 가능)' },
    note: {
      ur: 'مہاجر مزدوروں کے لیے مفت علاج (عمومی، دانت وغیرہ)۔ جانے سے پہلے فون کر کے تصدیق کریں۔',
      ko: '이주노동자 무료 진료(내과·치과 등). 방문 전 전화로 당일 진료 여부를 확인하세요.',
    },
    zone: 'seoul',
  },
  {
    id: 'onnurim',
    name: { ur: 'اونّوریم سنٹر (انسان)', ko: '온누림센터(안산)' },
    address: '경기 안산시 단원구 신천로 8',
    phone: '031-491-9650',
    when: { ur: 'اتوار (ہفتہ وار شیڈول)', ko: '일요일(주차별 일정)' },
    note: {
      ur: 'رضاکار ڈاکٹروں کی مفت کلینک۔ شیڈول ہر ماہ بدلتا ہے، فون کر کے وقت لیں۔',
      ko: '자원봉사 의료진의 무료 진료. 주차별 일정이 바뀌므로 전화로 확인하세요.',
    },
    zone: 'seoul',
  },
  {
    id: 'busan-on',
    name: { ur: 'بوسان اون ہسپتال (گرین ڈاکٹرز مفت)', ko: '부산 온종합병원(그린닥터스 무료진료)' },
    address: '부산 부산진구 가야대로 719',
    phone: '051-607-0114',
    when: { ur: 'اتوار 14:00–16:00', ko: '일요일 14:00~16:00' },
    note: {
      ur: 'غیر ملکی طلبہ اور مزدوروں کے لیے ہفتہ وار مفت علاج۔',
      ko: '외국인 유학생·근로자 대상 주 1회 무료 진료입니다.',
    },
    zone: 'busan',
  },
  {
    id: 'changwon-migrant',
    name: { ur: 'چانگوون مہاجر سینٹر (کیتھولک) ', ko: '창원이주민센터(천주교 마산교구)' },
    address: '경남 창원시 의창구 창이대로 600번길 2',
    phone: '055-275-8203',
    when: { ur: 'پیر تا جمعہ (دورے سے پہلے فون)', ko: '평일(방문 전 전화)' },
    note: {
      ur: 'مشورہ، کوریائی کلاس اور طبی/قانونی مدد سے رابطہ۔ مفت۔',
      ko: '상담·한국어 교실·의료·법률 기관 연계를 지원합니다. 무료 상담.',
    },
    zone: 'gyeongnam',
  },
  {
    id: 'danuri',
    name: { ur: 'دانوری کال سینٹر (خاندانی مراکز)', ko: '다누리콜센터(가족센터 안내)' },
    address: '전국 가족센터·다문화가족지원센터 안내',
    phone: '1577-1366',
    when: { ur: '365 دن، 24 گھنٹے', ko: '365일 24시간' },
    note: {
      ur: '15 زبانوں میں مشورہ اور تین طرفہ ترجمانی (ہسپتال، پولیس، بینک)۔ قریبی غیر ملکی مزدور سپورٹ سینٹر بھی بتا سکتے ہیں۔',
      ko: '15개 언어 상담과 3자 통역(병원·경찰·은행) 지원. 가까운 외국인근로자지원센터도 안내받을 수 있습니다.',
    },
  },
  {
    id: '1345',
    name: { ur: 'غیر ملکیوں کی جامع معلومات 1345', ko: '외국인종합안내센터 1345' },
    address: '전국(전화 상담)',
    phone: '1345',
    when: { ur: 'پیر تا جمعہ 09:00–22:00 (فون چارج)', ko: '평일 09:00~22:00 · 유료' },
    note: {
      ur: 'ویزا، رہائش، ہسپتال، مفت کلینک اور مترجم کی معلومات۔ فون چارج ہے۔ 18:00 کے بعد صرف کورین/انگریزی/چینی۔',
      ko: '비자·체류·병원·무료 진료소·통역 안내. 유료 통화이며 18시 이후에는 한·영·중만 상담합니다.',
    },
  },
];

export type HalalCert = 'kmf' | 'muslim' | 'self';
export type HalalKind = 'restaurant' | 'mart';
export type HalalArea = 'seoul' | 'ansan' | 'hwaseong' | 'changwon' | 'gimhae' | 'busan';

export type HalalSeedPlace = {
  id: string;
  name: Bi;
  area: HalalArea;
  kind: HalalKind;
  cert: HalalCert;
  address: string;
  phone?: string;
  latitude: number;
  longitude: number;
  tip?: Bi;
};

export const HALAL_AREA_LABEL: Record<HalalArea, Bi> = {
  seoul: { ur: 'سیول ایتھوون', ko: '서울 이태원' },
  ansan: { ur: 'انسان', ko: '안산' },
  hwaseong: { ur: 'ہواسونگ', ko: '화성' },
  changwon: { ur: 'چانگوون', ko: '창원' },
  gimhae: { ur: 'گمہے', ko: '김해' },
  busan: { ur: 'بوسان', ko: '부산' },
};

/** 할랄 장소의 세부 지역(HalalArea)을 권역(ZoneId)으로 묶습니다. */
export const HALAL_AREA_ZONE: Record<HalalArea, ZoneId> = {
  seoul: 'seoul',
  ansan: 'seoul',
  hwaseong: 'seoul',
  changwon: 'gyeongnam',
  gimhae: 'gyeongnam',
  busan: 'busan',
};

export function zoneOfHalalArea(area: HalalArea): ZoneId {
  return HALAL_AREA_ZONE[area];
}

export function halalPlacesInZone(zone: ZoneFilter): HalalSeedPlace[] {
  if (zone === 'all') return HALAL_PLACES;
  return HALAL_PLACES.filter((place) => HALAL_AREA_ZONE[place.area] === zone);
}

export function mosquesInZone(zone: ZoneFilter): Mosque[] {
  if (zone === 'all') return MOSQUES;
  return MOSQUES.filter((mosque) => mosque.zone === zone);
}

export function clinicsInZone(zone: ZoneFilter): Clinic[] {
  if (zone === 'all') return CLINICS;
  // zone이 없는 항목은 전국 전화 안내처라 어느 지역에서나 보여 줍니다.
  return CLINICS.filter((clinic) => !clinic.zone || clinic.zone === zone);
}

export const HALAL_PLACES: HalalSeedPlace[] = [
  {
    id: 'eid',
    name: { ur: 'ایڈ (EID) حلال کورین ریستوران', ko: '이드(EID) 할랄 한식당' },
    area: 'seoul',
    kind: 'restaurant',
    cert: 'kmf',
    address: '서울 용산구 우사단로10길 15',
    phone: '0507-1404-8219',
    latitude: 37.53326,
    longitude: 126.99642,
    tip: {
      ur: 'KMF تصدیق شدہ حلال کورین کھانا (بلوگی، دکگلبی)۔ نماز کے لیے مسجد قریب ہے۔',
      ko: 'KMF 인증 할랄 한식(불고기·닭강정). 중앙성원이 도보 거리입니다.',
    },
  },
  {
    id: 'kervan',
    name: { ur: 'کروان (Kervan) ترکی ریستوران', ko: '케르반 이태원점(터키 음식)' },
    area: 'seoul',
    kind: 'restaurant',
    cert: 'kmf',
    address: '서울 용산구 이태원로 192 1층',
    phone: '0507-1412-4767',
    latitude: 37.53437,
    longitude: 126.99537,
    tip: { ur: 'KMF تصدیق، کیباب اور پیڈے۔ رات دیر تک کھلا۔', ko: 'KMF 인증 케밥·피데. 늦은 시간까지 영업합니다.' },
  },
  {
    id: 'jipbab',
    name: { ur: 'جپ‌باب کم سنسینگ (حلال گھریلو کھانا)', ko: '집밥김선생(할랄 가정식)' },
    area: 'seoul',
    kind: 'restaurant',
    cert: 'kmf',
    address: '서울 용산구 녹사평대로32길 3',
    phone: '02-792-3731',
    latitude: 37.53368,
    longitude: 126.98902,
    tip: { ur: 'حلال کورین گھریلو کھانا اور ڈبہ۔ اتوار بند۔', ko: '할랄 한식 가정식·도시락. 일요일 휴무입니다.' },
  },
  {
    id: 'albaraka',
    name: { ur: 'البرکہ حلال مارکیٹ (ایتھوون)', ko: '알바라카 할랄마트(이태원)' },
    area: 'seoul',
    kind: 'mart',
    cert: 'muslim',
    address: '서울 용산구 우사단로10가길 2',
    latitude: 37.5333,
    longitude: 126.99713,
    tip: { ur: 'حلال گوشت، مصالحے، باسمتی چاول اور عربی سامان۔', ko: '할랄 육류·향신료·쌀·중동 식품을 판매합니다.' },
  },
  {
    id: 'new-taj',
    name: { ur: 'نیو تاج محل (New Taj Mahel)', ko: '뉴타지마할(New Taj Mahel)' },
    area: 'ansan',
    kind: 'restaurant',
    cert: 'muslim',
    address: '경기 안산시 단원구 다문화1길 49',
    phone: '031-492-7861',
    latitude: 37.33059,
    longitude: 126.79174,
    tip: { ur: 'بھارتی حلال کھانا، چکن بریانی مشہور۔ وونگوک-ڈونگ مرکز۔', ko: '인도·파키스탄 할랄 음식. 치킨 비리야니가 대표 메뉴입니다.' },
  },
  {
    id: 'rm-batavia',
    name: { ur: 'آر ایم باٹاویہ (انڈونیشی)', ko: 'RM Batavia(인도네시아 음식)' },
    area: 'ansan',
    kind: 'restaurant',
    cert: 'muslim',
    address: '경기 안산시 단원구 다문화길 4',
    phone: '031-493-6626',
    latitude: 37.3285,
    longitude: 126.78981,
    tip: { ur: 'انڈونیشی حلال کھانا، جمعرات بند۔', ko: '인도네시아 할랄 식당. 목요일 휴무입니다.' },
  },
  {
    id: 'almadina-mart',
    name: { ur: 'المدینہ حلال مارٹ', ko: '알머디나 할랄마트' },
    area: 'ansan',
    kind: 'mart',
    cert: 'muslim',
    address: '경기 안산시 단원구 원곡동 785-22 1층',
    phone: '070-8234-1658',
    latitude: 37.33111,
    longitude: 126.79016,
    tip: { ur: 'حلال گوشت اور روزمرہ سامان، روزانہ 10:00–22:30۔', ko: '할랄 육류·생활용품. 매일 10:00~22:30 영업.' },
  },
  {
    id: 'suembu-dongtan',
    name: { ur: 'سویمبو (دونگتان شاخ)', ko: '수엠부 동탄점(인도 음식)' },
    area: 'hwaseong',
    kind: 'restaurant',
    cert: 'self',
    address: '경기 화성시 노작로4길 18-15',
    latitude: 37.19814,
    longitude: 127.07786,
    tip: { ur: 'خود تصدیق شدہ حلال بھارتی کھانا۔ کھانے سے پہلے حلال کی تصدیق کریں۔', ko: '자체 인증 인도 음식점. 방문 시 할랄 여부를 한 번 더 확인하세요.' },
  },
  {
    id: 'taj-mahal-changwon',
    name: { ur: 'تاج محل (چانگوون)', ko: '타지마할(창원)' },
    area: 'changwon',
    kind: 'restaurant',
    cert: 'self',
    address: '경남 창원시 성산구 용지로 74',
    phone: '055-268-5342',
    latitude: 35.22244,
    longitude: 126.67664,
    tip: { ur: 'بھارتی کری اور نان، خود تصدیق شدہ حلال۔', ko: '인도 커리·난 전문점. 자체 인증 할랄입니다.' },
  },
  {
    id: 'mechta',
    name: { ur: 'میختہ (وسطی ایشیائی)', ko: '메흐타(중앙아시아 음식)' },
    area: 'changwon',
    kind: 'restaurant',
    cert: 'self',
    address: '경남 창원시 성산구 중앙동 70-11',
    latitude: 35.22728,
    longitude: 126.67687,
    tip: { ur: 'ازبک/وسطی ایشیائی حلال کھانا۔', ko: '우즈베크·중앙아시아 할랄 음식점입니다.' },
  },
  {
    id: 'warung-mbok',
    name: { ur: 'وارونگ مبک مومن (انڈونیشی)', ko: 'Warung Mbok Mumun(인도네시아)' },
    area: 'gimhae',
    kind: 'restaurant',
    cert: 'muslim',
    address: '경남 김해시 분성로335번길 24-5',
    latitude: 35.2359,
    longitude: 128.88247,
    tip: { ur: 'مسلم تصدیق شدہ انڈونیشی کھانا، گمہے مسجد کے قریب۔', ko: '무슬림 인증 인도네시아 식당. 김해성원과 가깝습니다.' },
  },
  {
    id: 'krakatau',
    name: { ur: 'کراکاتاؤ انڈونیشیا', ko: '크라카타우 인도네시아' },
    area: 'gimhae',
    kind: 'restaurant',
    cert: 'muslim',
    address: '경남 김해시 가락로93번길 4',
    latitude: 35.23481,
    longitude: 128.88123,
    tip: { ur: 'انڈونیشی حلال کھانا، سستا اور تیز۔', ko: '인도네시아 할랄 식당. 가격이 저렴하고 회전이 빠릅니다.' },
  },
  {
    id: 'urgut',
    name: { ur: 'اُرگُت (URGUT)', ko: 'URGUT(우즈베크 음식)' },
    area: 'gimhae',
    kind: 'restaurant',
    cert: 'muslim',
    address: '경남 김해시 분성로335번길 6',
    latitude: 35.23417,
    longitude: 128.88307,
    tip: { ur: 'ازبک پلوف اور شاشلیک، مسلم تصدیق شدہ۔', ko: '우즈베크 플로프·샤슬릭. 무슬림 인증 업소입니다.' },
  },
  {
    id: 'samarkand-busan',
    name: { ur: 'سمرقند (بوسان شاخ)', ko: '사마르칸트 부산점' },
    area: 'busan',
    kind: 'restaurant',
    cert: 'muslim',
    address: '부산 동구 대영로243번길 37',
    phone: '051-465-4734',
    latitude: 35.1139,
    longitude: 129.03793,
    tip: { ur: 'وسطی ایشیائی حلال کھانا، بوسان اسٹیشن کے قریب۔', ko: '중앙아시아 할랄 음식. 부산역 인근입니다.' },
  },
  {
    id: 'namaste-busan',
    name: { ur: 'نمستے (ہیونڈے)', ko: '나마스테 해운대점' },
    area: 'busan',
    kind: 'restaurant',
    cert: 'self',
    address: '부산 해운대구 해운대해변로265번길 7',
    phone: '051-746-1946',
    latitude: 35.16022,
    longitude: 129.16061,
    tip: { ur: 'بھارتی حلال کھانا، خود تصدیق شدہ۔', ko: '인도 음식점. 자체 인증 할랄입니다.' },
  },
];
