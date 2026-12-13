/**
 * 🔍 통합 검색 — 카드 · 긴급연락처 · 내장 FAQ · 가이드 · 소리 카드
 *
 * 우르두어/한국어/영어 동의어를 하나로 묶어서, 사용자가 어느 언어로
 * 기억하든 같은 결과를 찾게 합니다. (예: 임금 = تنخواہ = wage)
 */

import { ALL_CONTACTS } from '../data/emergency';
import { GUIDE_CATEGORIES } from '../data/guides';
import { SPEAK_CATEGORIES } from '../data/speakCards';
import { HUB_CARDS, type AppTab, type HubTab } from '../data/stages';
import type { Bi } from '../i18n/strings';
import { FAQ_ENTRIES } from './faq';

export type SearchResult =
  | { kind: 'card'; emoji: string; tab: AppTab; key: string; title: Bi; sub: Bi }
  | { kind: 'tel'; emoji: string; number: string; title: Bi; sub: Bi }
  | { kind: 'faq'; emoji: string; faqId: string; title: Bi; sub: Bi }
  | { kind: 'guide'; emoji: string; guideTitle: string; title: Bi; sub: Bi }
  | { kind: 'phrase'; emoji: string; phraseId: string; title: Bi; sub: Bi };

/** 한국어·우르두어·영어를 한 묶음으로 보는 동의어 사전 */
export const SEARCH_SYNONYMS: string[][] = [
  ['임금', '월급', '급여', '체불', 'wage', 'salary', 'تنخواہ', 'معاوضہ', 'پیسے'],
  ['최저임금', 'minimum wage', 'کم از کم اجرت', 'کم سے کم تنخواہ'],
  ['계약서', '근로계약', 'contract', 'معاہدہ', 'کنٹریکٹ'],
  ['산재', '재해', 'industrial', 'حادثہ', 'چوٹ', 'زخمی'],
  ['비자', '체류', 'visa', 'ویزا', 'اقامت'],
  ['외국인등록', '등록증', 'arc', 'رجسٹریشن', 'کارڈ'],
  ['병원', '진료', '의원', 'hospital', 'ہسپتال', 'ڈاکٹر', 'علاج', 'کلینک'],
  ['약국', '약', 'pharmacy', 'دوا', 'فارمیسی'],
  ['통역', '번역', 'interpreter', 'مترجم', 'ترجمان', 'ترجمہ'],
  ['송금', '환전', 'remittance', 'ترسیل', 'پیسے بھیجنا', 'ہنڈی'],
  ['유심', '요금제', '휴대폰', 'sim', 'سم', 'موبائل'],
  ['기숙사', '숙소', 'dorm', 'ہاسٹل', 'رہائش'],
  ['집', '월세', '부동산', '원룸', 'rent', 'کرایہ', 'کمرہ', 'گھر'],
  ['교통', '버스', '지하철', '택시', 'bus', 'subway', 'taxi', 'بس', 'ٹیکسی'],
  ['택배', '배송', 'ems', 'parcel', 'پارسل', 'ڈاک'],
  ['할랄', '음식', 'halal', 'food', 'حلال', 'کھانا'],
  ['모스크', '예배', 'mosque', 'prayer', 'مسجد', 'نماز'],
  ['퇴직금', '퇴사', 'severance', 'ریٹائرمنٹ'],
  ['휴가', '연차', 'vacation', 'چھٹی'],
  ['해고', 'dismissal', 'نکال', 'نوکری ختم'],
  ['안전', '보호구', 'safety', 'حفاظت', 'ہیلمٹ'],
  ['긴급', '응급', 'emergency', 'ہنگامی', 'ایمبولینس'],
  ['경찰', 'police', 'پولیس'],
  ['세금', '환급', 'tax', 'ٹیکس', 'واپسی'],
  ['은행', '계좌', 'bank', 'بینک', 'اکاؤنٹ'],
  ['보험', 'insurance', 'بیمہ'],
  ['출근', '근무시간', '연장', 'overtime', 'حاضری', 'اوور ٹائم'],
  ['증상', '문진', 'symptom', 'علامت', 'درد'],
  ['비자연장', '체류연장', 'ویزا بڑھانا'],
  ['1345', '1350', '1577-0071', '119', '112'],
];

type Indexed = SearchResult & { haystack: string; titleText: string };

let cachedIndex: Indexed[] | null = null;
let cachedLang: 'ur' | 'ko' | null = null;

function normalize(value: string): string {
  return value
    .toLowerCase()
    .replace(/[\s·.,!?؟۔:;'"()[\]/\\-]+/g, '');
}

function both(a: string, b: string) {
  return `${a} ${b}`;
}

function buildIndex(lang: 'ur' | 'ko'): Indexed[] {
  const items: Indexed[] = [];
  const dir: AppTab[] = ['home', 'pay', 'learn', 'life', 'safety'];

  dir.forEach((tab) => {
    HUB_CARDS[tab].forEach((card) => {
      const titleText = normalize(both(card.title.ko, card.title.ur));
      items.push({
        kind: 'card',
        emoji: card.emoji,
        tab,
        key: card.key,
        title: card.title,
        sub: card.desc,
        titleText,
        haystack: normalize(
          [card.title.ko, card.title.ur, card.desc.ko, card.desc.ur, card.tag ?? ''].join(' '),
        ),
      });
    });
  });

  FAQ_ENTRIES.forEach((entry) => {
    const titleText = normalize(both(entry.question.ko, entry.question.ur));
    items.push({
      kind: 'faq',
      emoji: '💡',
      faqId: entry.id,
      title: entry.question,
      sub: {
        ko: entry.answer.ko.split('\n')[0].slice(0, 70),
        ur: entry.answer.ur.split('\n')[0].slice(0, 70),
      },
      titleText,
      haystack: normalize(
        [
          entry.question.ko,
          entry.question.ur,
          entry.answer.ko,
          entry.answer.ur,
          entry.keywords.ko.join(' '),
          entry.keywords.ur.join(' '),
        ].join(' '),
      ),
    });
  });

  ALL_CONTACTS.forEach((contact) => {
    const titleText = normalize(
      `${contact.number} ${contact.name.ko} ${contact.name.ur}`.trim(),
    );
    items.push({
      kind: 'tel',
      emoji: '☎️',
      number: contact.number,
      title: {
        ko: `${contact.number} · ${contact.name.ko}`,
        ur: `${contact.number} · ${contact.name.ur}`,
      },
      sub: contact.when,
      titleText,
      haystack: normalize(
        [
          contact.number,
          contact.name.ko,
          contact.name.ur,
          contact.when.ko,
          contact.when.ur,
          contact.hours.ko,
          contact.hours.ur,
        ].join(' '),
      ),
    });
  });

  GUIDE_CATEGORIES.forEach((category) =>
    category.items.forEach((item) => {
      const titleText = normalize(both(item.title.ko, item.title.ur));
      items.push({
        kind: 'guide',
        emoji: '📘',
        guideTitle: item.title[lang],
        title: item.title,
        sub: item.summary,
        titleText,
        haystack: normalize(
          [item.title.ko, item.title.ur, item.summary.ko, item.summary.ur, item.body.ko, item.body.ur].join(
            ' ',
          ),
        ),
      });
    }),
  );

  SPEAK_CATEGORIES.forEach((category) =>
    category.cards.forEach((card) => {
      const titleText = normalize(both(card.ko, card.ur));
      items.push({
        kind: 'phrase',
        emoji: '🔊',
        phraseId: card.id,
        title: { ko: card.ko, ur: card.ur },
        sub: { ko: card.roman, ur: card.roman },
        titleText,
        haystack: normalize([card.ko, card.ur, card.roman].join(' ')),
      });
    }),
  );

  return items;
}

function expandTerms(raw: string): string[] {
  const base = normalize(raw);
  if (!base) return [];
  const terms = new Set<string>([base]);
  SEARCH_SYNONYMS.forEach((group) => {
    const normalized = group.map(normalize).filter(Boolean);
    if (normalized.some((token) => base.includes(token) || token.includes(base))) {
      normalized.forEach((token) => terms.add(token));
    }
  });
  return Array.from(terms);
}

/** 검색 실행 — 최대 8개, 제목 일치를 더 높게 */
export function searchAll(raw: string, lang: 'ur' | 'ko'): SearchResult[] {
  const base = normalize(raw);
  if (!base) return [];
  if (!cachedIndex || cachedLang !== lang) {
    cachedIndex = buildIndex(lang);
    cachedLang = lang;
  }
  const terms = expandTerms(raw);
  const scored: { item: Indexed; score: number }[] = [];

  cachedIndex.forEach((item) => {
    let score = 0;
    if (item.titleText.includes(base)) score = 4;
    else if (item.haystack.includes(base)) score = 2;
    terms.forEach((token) => {
      if (item.titleText.includes(token)) score = Math.max(score, 3);
      else if (item.haystack.includes(token)) score = Math.max(score, 1);
    });
    if (score > 0) scored.push({ item, score });
  });

  scored.sort((a, b) => b.score - a.score);
  return scored.slice(0, 8).map(({ item }) => {
    const { haystack: _haystack, titleText: _titleText, ...result } = item;
    return result;
  });
}
