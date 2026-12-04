/**
 * 단계별 체크리스트 체크 상태 (홈 · 체크리스트 화면이 같은 값을 씁니다)
 */

import AsyncStorage from '@react-native-async-storage/async-storage';

export const CHECK_STORAGE_KEY = 'uwh.checklist.v1';

export type CheckedMap = Record<string, boolean>;

export async function loadChecklist(): Promise<CheckedMap> {
  try {
    const raw = await AsyncStorage.getItem(CHECK_STORAGE_KEY);
    if (!raw) return {};
    const parsed: unknown = JSON.parse(raw);
    if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) {
      return parsed as CheckedMap;
    }
  } catch {
    // 깨진 값은 빈 목록으로 취급합니다.
  }
  return {};
}

export function saveChecklist(map: CheckedMap): Promise<void> {
  return AsyncStorage.setItem(CHECK_STORAGE_KEY, JSON.stringify(map)).catch(() => undefined);
}
