/**
 * 🏆 퀴즈 연속 학습일 + 출근 기록으로 계산하는 레벨·뱃지
 *
 * 저장된 값을 읽어 뱃지를 계산하고, 왓츠앱 원터치 공유 문구를 만듭니다.
 * (로그인·서버 없이 기기 안의 기록만 사용합니다)
 */

import AsyncStorage from '@react-native-async-storage/async-storage';

import { ATTENDANCE_KEY } from './attendance';
import type { Bi } from '../i18n/strings';

export const QUIZ_STATS_KEY = 'uwh.quiz.v1';

/** 미니앱 공개 주소 — 친구에게 보낼 전용 링크 */
export const MINI_APP_URL = 'https://pickle.com/m/t2h27IWOhTmr-Ms4akoHRQ';

export type BadgeInput = {
  /** 연속 학습일 */
  streak: number;
  /** 누적 정답 수 */
  totalCorrect: number;
  /** 기록된 총 출근일수 */
  attendanceDays: number;
  /** 이번 달 출근일수 */
  monthWorkDays: number;
};

export type BadgeLevel = {
  id: 'seed' | 'worker' | 'master' | 'veteran';
  emoji: string;
  name: Bi;
  requirement: Bi;
  /** 이 단계에 도달하는 조건 */
  needStreak: number;
  needAttendance: number;
  needCorrect: number;
};

export const BADGE_LEVELS: BadgeLevel[] = [
  {
    id: 'seed',
    emoji: '🌱',
    name: { ur: 'نیا بیج', ko: '새싹' },
    requirement: { ur: 'پہلا قدم — کوئز یا حاضری شروع کریں', ko: '첫걸음 — 퀴즈나 출근 기록 시작' },
    needStreak: 0,
    needAttendance: 0,
    needCorrect: 0,
  },
  {
    id: 'worker',
    emoji: '💪',
    name: { ur: 'محنتی کارکن', ko: '성실 근로자' },
    requirement: { ur: '3 دن مسلسل کوئز یا 5 دن حاضری', ko: '3일 연속 퀴즈 또는 5일 출근' },
    needStreak: 3,
    needAttendance: 5,
    needCorrect: 0,
  },
  {
    id: 'master',
    emoji: '🎓',
    name: { ur: 'کورین ماسٹر', ko: '한국어 마스터' },
    requirement: { ur: '7 دن مسلسل + 15 درست جواب', ko: '7일 연속 학습 + 누적 정답 15개' },
    needStreak: 7,
    needAttendance: 10,
    needCorrect: 15,
  },
  {
    id: 'veteran',
    emoji: '🏅',
    name: { ur: 'تجربہ کار', ko: '베테랑' },
    requirement: { ur: '14 دن مسلسل + 20 دن حاضری', ko: '14일 연속 학습 + 누적 출근 20일' },
    needStreak: 14,
    needAttendance: 20,
    needCorrect: 30,
  },
];

export type BadgeState = {
  current: BadgeLevel;
  next: BadgeLevel | null;
  /** 다음 단계까지 남은 조건 안내 (이미 최고 단계면 null) */
  remaining: Bi | null;
  /** 다음 단계 진행률 0~100 */
  progress: number;
  input: BadgeInput;
};

function reached(level: BadgeLevel, input: BadgeInput): boolean {
  if (level.id === 'seed') return true;
  const streakOk = input.streak >= level.needStreak;
  const attendanceOk = input.attendanceDays >= level.needAttendance;
  const correctOk = input.totalCorrect >= level.needCorrect;
  // 두 갈래(학습·출근) 중 하나만으로도 도달하도록 하되, 마스터 이상은 학습 조건을 함께 봅니다.
  if (level.id === 'worker') return streakOk || attendanceOk;
  return streakOk && correctOk && (attendanceOk || input.monthWorkDays >= 5);
}

export function computeBadge(input: BadgeInput): BadgeState {
  let current = BADGE_LEVELS[0];
  BADGE_LEVELS.forEach((level) => {
    if (reached(level, input)) current = level;
  });
  const index = BADGE_LEVELS.findIndex((level) => level.id === current.id);
  const next = index >= 0 && index < BADGE_LEVELS.length - 1 ? BADGE_LEVELS[index + 1] : null;

  if (!next) {
    return { current, next: null, remaining: null, progress: 100, input };
  }

  const streakPart = next.needStreak > 0 ? Math.min(1, input.streak / next.needStreak) : 1;
  const correctPart = next.needCorrect > 0 ? Math.min(1, input.totalCorrect / next.needCorrect) : 1;
  const attendancePart = next.needAttendance > 0 ? Math.min(1, input.attendanceDays / next.needAttendance) : 1;
  const progress = Math.round(((streakPart + correctPart + attendancePart) / 3) * 100);

  const remainingUr = `اگلا: ${next.name.ur} — ${next.requirement.ur}`;
  const remainingKo = `다음 단계: ${next.name.ko} — ${next.requirement.ko}`;

  return { current, next, remaining: { ur: remainingUr, ko: remainingKo }, progress, input };
}

/** 기기에 저장된 퀴즈 기록과 출근 기록을 읽어 뱃지를 계산합니다 */
export async function loadBadgeState(): Promise<BadgeState> {
  const input: BadgeInput = { streak: 0, totalCorrect: 0, attendanceDays: 0, monthWorkDays: 0 };

  try {
    const rawQuiz = await AsyncStorage.getItem(QUIZ_STATS_KEY);
    if (rawQuiz) {
      const parsed: unknown = JSON.parse(rawQuiz);
      if (parsed && typeof parsed === 'object') {
        const value = parsed as { streak?: unknown; totalCorrect?: unknown };
        input.streak = Math.max(0, Number(value.streak) || 0);
        input.totalCorrect = Math.max(0, Number(value.totalCorrect) || 0);
      }
    }
  } catch {
    // 기록이 없거나 깨져도 뱃지는 '새싹'으로 표시
  }

  try {
    const rawAttendance = await AsyncStorage.getItem(ATTENDANCE_KEY);
    if (rawAttendance) {
      const parsed: unknown = JSON.parse(rawAttendance);
      if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) {
        const now = new Date();
        const prefix = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-`;
        Object.entries(parsed as Record<string, { type?: string; regular?: number; overtime?: number; night?: number; holiday?: number }>).forEach(
          ([key, day]) => {
            if (!day) return;
            const hours =
              (Number(day.regular) || 0) + (Number(day.overtime) || 0) + (Number(day.night) || 0) + (Number(day.holiday) || 0);
            if (day.type === 'off' || hours <= 0) return;
            input.attendanceDays += 1;
            if (key.startsWith(prefix)) input.monthWorkDays += 1;
          },
        );
      }
    }
  } catch {
    // 출근 기록 없음 → 0일
  }

  return computeBadge(input);
}

/** 왓츠앱 공유 문구 (우르두어 + 한국어 + 미니앱 링크) */
export function buildShareText(badge: BadgeState): { ur: string; ko: string } {
  const level = badge.current;
  return {
    ur:
      `السلام علیکم! میں «${level.emoji} ${level.name.ur}» لیول پر پہنچ گیا ہوں۔\n` +
      `کوریا دوست (Korea Dost) — کوریا میں کام اور تنخواہ کی مکمل معلومات اردو میں دیکھیں:\n${MINI_APP_URL}`,
    ko:
      `안녕하세요! 저는 「${level.emoji} ${level.name.ko}」 단계에 도달했어요.\n` +
      `Korea Dost — 한국 근무·급여 정보를 우르두어로 볼 수 있는 앱입니다:\n${MINI_APP_URL}`,
  };
}

/** https://wa.me/?text=... 형태의 원터치 공유 주소 */
export function whatsappShareUrl(text: string): string {
  return `https://wa.me/?text=${encodeURIComponent(text)}`;
}
