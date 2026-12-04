import type { Bi } from '../i18n/strings';

/**
 * 📆 2026~2027 한국 법정공휴일 · 대체공휴일 · 이슬람 주요 명절
 *
 * - 한국 공휴일: 우주항공청 「2027년 월력요항」(2026-06-29 발표) 기준.
 *   모든 요일을 Python `calendar`로 대조해 확인했습니다. (2026-12-25 성탄절 포함)
 * - 이슬람 명절: 움물 꾸라 달력 기준 예상일. 초승달 관측에 따라 ±1일 달라질 수 있습니다.
 * - 정부가 임시공휴일을 추가 지정하면 내용이 달라질 수 있습니다.
 */

export type HolidayKind = 'kr' | 'eid';

export type HolidayInfo = {
  kind: HolidayKind;
  name: Bi;
  /** 대체공휴일의 원래 공휴일 이름 */
  sub?: Bi;
  /** 이드·라마단 기간 등 참고 문구 */
  note?: Bi;
  /** 같은 날 이드가 겹칠 때의 이드 이름 */
  eidName?: Bi;
};

type HolidayEntry = { name: Bi; sub?: Bi; note?: Bi };

export const KR_HOLIDAYS: Record<string, HolidayEntry> = {
  '2026-12-25': { name: { ur: 'کرسمس', ko: '성탄절' } },
  '2027-01-01': { name: { ur: 'نیا سال', ko: '신정' } },
  '2027-02-06': { name: { ur: 'سیول نال (قمری نیا سال)', ko: '설날 연휴' } },
  '2027-02-07': { name: { ur: 'سیول نال (قمری نیا سال)', ko: '설날' } },
  '2027-02-08': { name: { ur: 'سیول نال (قمری نیا سال)', ko: '설날 연휴' } },
  '2027-02-09': { name: { ur: 'متبادل چھٹی', ko: '대체공휴일' }, sub: { ur: 'سیول نال', ko: '설날' } },
  '2027-03-01': { name: { ur: '삼일절 (آزادی تحریک کا دن)', ko: '삼일절' } },
  '2027-05-01': { name: { ur: 'یومِ مزدور', ko: '노동절' } },
  '2027-05-03': { name: { ur: 'متبادل چھٹی', ko: '대체공휴일' }, sub: { ur: 'یومِ مزدور', ko: '노동절' } },
  '2027-05-05': { name: { ur: 'یومِ اطفال', ko: '어린이날' } },
  '2027-05-13': { name: { ur: 'بدھ کا یومِ پیدائش', ko: '부처님오신날' } },
  '2027-06-06': { name: { ur: 'یومِ شہدا', ko: '현충일' } },
  '2027-07-17': { name: { ur: 'یومِ آئین', ko: '제헌절' } },
  '2027-07-19': { name: { ur: 'متبادل چھٹی', ko: '대체공휴일' }, sub: { ur: 'یومِ آئین', ko: '제헌절' } },
  '2027-08-15': { name: { ur: 'یومِ آزادی', ko: '광복절' } },
  '2027-08-16': { name: { ur: 'متبادل چھٹی', ko: '대체공휴일' }, sub: { ur: 'یومِ آزادی', ko: '광복절' } },
  '2027-09-14': { name: { ur: 'چوسوک (قمری فصل کی عید)', ko: '추석 연휴' } },
  '2027-09-15': { name: { ur: 'چوسوک (قمری فصل کی عید)', ko: '추석' } },
  '2027-09-16': { name: { ur: 'چوسوک (قمری فصل کی عید)', ko: '추석 연휴' } },
  '2027-10-03': { name: { ur: 'یومِ قیامِ ملک', ko: '개천절' } },
  '2027-10-04': { name: { ur: 'متبادل چھٹی', ko: '대체공휴일' }, sub: { ur: 'یومِ قیامِ ملک', ko: '개천절' } },
  '2027-10-09': { name: { ur: 'یومِ ہنگل', ko: '한글날' } },
  '2027-10-11': { name: { ur: 'متبادل چھٹی', ko: '대체공휴일' }, sub: { ur: 'یومِ ہنگل', ko: '한글날' } },
  '2027-12-25': { name: { ur: 'کرسمس', ko: '기독탄신일' } },
  '2027-12-27': { name: { ur: 'متبادل چھٹی', ko: '대체공휴일' }, sub: { ur: 'کرسمس', ko: '기독탄신일' } },
};

export const EID_DAYS: Record<string, HolidayEntry> = {
  '2026-02-18': { name: { ur: 'رمضان کا آغاز', ko: '라마단 시작' }, note: { ur: 'تقریباً ایک ماہ روزے', ko: '약 한 달간 단식' } },
  '2026-03-20': { name: { ur: 'عید الفطر', ko: '이드 알 피트르' }, note: { ur: 'تین دن (20–22 مارچ)', ko: '3일간(3/20~3/22 예상)' } },
  '2026-05-27': { name: { ur: 'عید الاضحیٰ', ko: '이드 알 아드하' }, note: { ur: 'چار دن (27–30 مئی)', ko: '4일간(5/27~5/30 예상)' } },
  '2027-02-08': { name: { ur: 'رمضان کا آغاز', ko: '라마단 시작' }, note: { ur: 'تقریباً ایک ماہ روزے', ko: '약 한 달간 단식' } },
  '2027-03-09': { name: { ur: 'عید الفطر', ko: '이드 알 피트르' }, note: { ur: 'تین دن (9–11 مارچ)', ko: '3일간(3/9~3/11 예상)' } },
  '2027-05-16': { name: { ur: 'عید الاضحیٰ', ko: '이드 알 아드하' }, note: { ur: 'چار دن (16–19 مئی)', ko: '4일간(5/16~5/19 예상)' } },
};

/** 'YYYY-MM-DD' → 공휴일·이드 정보 (같은 날이면 두 정보를 합쳐 돌려줍니다) */
export function holidayFor(dateKey: string): HolidayInfo | null {
  const kr = KR_HOLIDAYS[dateKey];
  const eid = EID_DAYS[dateKey];
  if (kr && eid) {
    return { kind: 'kr', name: kr.name, sub: kr.sub, note: eid.note, eidName: eid.name };
  }
  if (kr) return { kind: 'kr', name: kr.name, sub: kr.sub };
  if (eid) return { kind: 'eid', name: eid.name, note: eid.note };
  return null;
}

export function isEidDay(dateKey: string): boolean {
  return Boolean(EID_DAYS[dateKey]);
}

export function isKoreanHoliday(dateKey: string): boolean {
  return Boolean(KR_HOLIDAYS[dateKey]);
}

/** 공휴일 표시용 이름: 대체공휴일이면 "대체공휴일(설날)" 처럼 원 공휴일을 붙입니다. */
export function holidayLabel(name: Bi, sub: Bi | undefined, lang: 'ur' | 'ko'): string {
  return sub ? `${name[lang]} (${sub[lang]})` : name[lang];
}

export type MonthEvent = { day: number; dateKey: string; info: HolidayInfo };

/** 해당 연·월의 공휴일·이드 목록 (달력 요약용, 같은 날짜의 공휴일+이드는 두 줄로) */
export function monthEvents(year: number, month: number): MonthEvent[] {
  const days = new Date(year, month, 0).getDate();
  const prefix = `${year}-${String(month).padStart(2, '0')}-`;
  const out: MonthEvent[] = [];
  for (let day = 1; day <= days; day += 1) {
    const dateKey = prefix + String(day).padStart(2, '0');
    const kr = KR_HOLIDAYS[dateKey];
    const eid = EID_DAYS[dateKey];
    if (kr) out.push({ day, dateKey, info: { kind: 'kr', name: kr.name, sub: kr.sub } });
    if (eid) out.push({ day, dateKey, info: { kind: 'eid', name: eid.name, note: eid.note } });
  }
  return out;
}
