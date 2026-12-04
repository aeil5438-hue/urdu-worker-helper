/**
 * 홈의 "내 단계" 선택을 기기에 저장합니다.
 * 앱을 다시 열어도 마지막으로 고른 단계가 그대로 보입니다.
 */

import AsyncStorage from '@react-native-async-storage/async-storage';

import { STAGES, type StageId } from '../data/stages';

export const STAGE_KEY = 'uwh.stage.v1';

export async function loadStage(): Promise<StageId> {
  try {
    const raw = await AsyncStorage.getItem(STAGE_KEY);
    if (raw && STAGES.some((stage) => stage.id === raw)) return raw as StageId;
  } catch {
    // 저장값을 읽지 못하면 첫 단계로 시작합니다.
  }
  return STAGES[0].id;
}

export async function saveStage(id: StageId): Promise<void> {
  try {
    await AsyncStorage.setItem(STAGE_KEY, id);
  } catch {
    // 저장 실패는 화면 동작을 막지 않습니다.
  }
}
