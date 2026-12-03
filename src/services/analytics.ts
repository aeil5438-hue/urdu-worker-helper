/**
 * 방문자 집계 (오늘·누적·고유 방문자)
 *
 * · 기본값은 기기 안(AsyncStorage) 집계입니다. 인터넷·서버 없이도 오늘/누적 숫자가 쌓입니다.
 * · EXPO_PUBLIC_ANALYTICS_URL 을 지정하면 그 서버의 POST {URL}/api/visit 를 호출해
 *   여러 사람의 방문을 한곳에서 합산합니다(미니앱 app.py 와 같은 응답 형식).
 *   서버가 응답하지 않으면 조용히 기기 집계로 돌아갑니다.
 *
 * 응답 형식(미니앱 app.py 와 동일)
 *   { today_visits, today_unique, total_visits, date }
 */

import AsyncStorage from '@react-native-async-storage/async-storage';

export type VisitStats = {
  /** KST 기준 날짜 YYYY-MM-DD */
  date: string;
  todayVisits: number;
  todayUnique: number;
  totalVisits: number;
  /** 'remote' = 서버 집계, 'local' = 이 기기 집계 */
  source: 'remote' | 'local';
};

const LOCAL_KEY = 'uwh.analytics.v1';
const USER_KEY = 'uwh.analytics.user.v1';

type LocalRecord = {
  date: string;
  todayVisits: number;
  totalVisits: number;
};

let cached: VisitStats | null = null;
const listeners = new Set<(stats: VisitStats | null) => void>();

/** KST(UTC+9) 날짜. 기기 시간대와 무관하게 한국 날짜로 셉니다. */
export function kstDate(now: Date = new Date()): string {
  const shifted = new Date(now.getTime() + 9 * 60 * 60 * 1000);
  return shifted.toISOString().slice(0, 10);
}

function analyticsBaseUrl(): string {
  const raw = process.env.EXPO_PUBLIC_ANALYTICS_URL;
  return (raw ?? '').trim().replace(/\/+$/, '');
}

/** 원격 집계 서버가 설정되어 있는지 (설정 화면·안내 문구용) */
export function hasRemoteAnalytics(): boolean {
  return analyticsBaseUrl().length > 0;
}

function emit(): void {
  listeners.forEach((fn) => fn(cached));
}

/** 현재까지 확인된 방문 현황(없으면 null). 화면 첫 표시에 사용합니다. */
export function currentVisitStats(): VisitStats | null {
  return cached;
}

/** 방문 현황이 갱신될 때 알림을 받습니다. 구독 즉시 현재 값을 한 번 전달합니다. */
export function subscribeVisitStats(fn: (stats: VisitStats | null) => void): () => void {
  listeners.add(fn);
  fn(cached);
  return () => {
    listeners.delete(fn);
  };
}

async function deviceUserId(): Promise<string> {
  try {
    const saved = await AsyncStorage.getItem(USER_KEY);
    if (saved) return saved;
  } catch {
    // 저장소를 읽지 못하면 임시 id 로 계속 진행
  }
  const id = `and-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
  try {
    await AsyncStorage.setItem(USER_KEY, id);
  } catch {
    // 저장 실패는 무시 (한 번의 방문만 임시 id 가 됨)
  }
  return id;
}

async function countLocally(date: string): Promise<VisitStats> {
  let record: LocalRecord = { date, todayVisits: 0, totalVisits: 0 };
  try {
    const raw = await AsyncStorage.getItem(LOCAL_KEY);
    if (raw) {
      const parsed: unknown = JSON.parse(raw);
      if (parsed && typeof parsed === 'object') {
        const value = parsed as Partial<LocalRecord>;
        record = {
          date: typeof value.date === 'string' ? value.date : date,
          todayVisits: Math.max(0, Number(value.todayVisits) || 0),
          totalVisits: Math.max(0, Number(value.totalVisits) || 0),
        };
      }
    }
  } catch {
    // 깨진 값은 새로 시작
  }

  const todayVisits = record.date === date ? record.todayVisits + 1 : 1;
  const next: LocalRecord = {
    date,
    todayVisits,
    totalVisits: record.totalVisits + 1,
  };
  try {
    await AsyncStorage.setItem(LOCAL_KEY, JSON.stringify(next));
  } catch {
    // 저장 실패해도 이번 화면 표시는 계속
  }

  return {
    date,
    todayVisits: next.todayVisits,
    todayUnique: next.todayVisits,
    totalVisits: next.totalVisits,
    source: 'local',
  };
}

function normalizeRemote(data: unknown, fallbackDate: string): VisitStats | null {
  if (!data || typeof data !== 'object') return null;
  const value = data as Record<string, unknown>;
  const todayVisits = Number(value.today_visits);
  const totalVisits = Number(value.total_visits);
  if (!Number.isFinite(todayVisits) || !Number.isFinite(totalVisits)) return null;
  return {
    date: typeof value.date === 'string' && value.date ? value.date : fallbackDate,
    todayVisits: Math.max(0, Math.round(todayVisits)),
    todayUnique: Math.max(0, Math.round(Number(value.today_unique) || todayVisits)),
    totalVisits: Math.max(0, Math.round(totalVisits)),
    source: 'remote',
  };
}

/**
 * 이번 실행에서 한 번만 방문으로 기록합니다.
 * (Root 에서 호출 — 화면이 다시 그려져도 중복으로 세지 않습니다.)
 */
let recordedThisRun = false;

export async function recordVisit(): Promise<VisitStats> {
  const date = kstDate();
  const base = analyticsBaseUrl();

  if (base) {
    try {
      const userId = await deviceUserId();
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), 6000);
      const response = await fetch(`${base}/api/visit`, {
        method: 'POST',
        headers: { 'X-User': userId },
        signal: controller.signal,
      });
      clearTimeout(timer);
      if (response.ok) {
        const stats = normalizeRemote(await response.json(), date);
        if (stats) {
          cached = stats;
          recordedThisRun = true;
          emit();
          return stats;
        }
      }
    } catch {
      // 서버·네트워크 문제 → 기기 집계로 대체 (화면에 오류를 띄우지 않음)
    }
  }

  const stats = await countLocally(date);
  cached = stats;
  recordedThisRun = true;
  emit();
  return stats;
}

/** 앱 시작 시 한 번 호출: 이미 이번 실행에서 셌다면 그대로 반환합니다. */
export async function ensureVisitRecorded(): Promise<VisitStats> {
  if (recordedThisRun && cached) return cached;
  return recordVisit();
}
