/**
 * ⭐ 카드 즐겨찾기 · 🕘 최근 본 카드 — 기기에만 저장 (AsyncStorage)
 *
 * 카드는 "탭 + 키"로 구분합니다. 즐겨찾기는 카드마다 따로 켜고 끌 수 있고,
 * 최근 본 카드는 최대 6개까지 최신 순으로 남깁니다.
 */

import AsyncStorage from '@react-native-async-storage/async-storage';

import type { AppTab } from '../data/stages';

export type CardRef = { tab: AppTab; key: string };

const FAV_KEY = 'uwh.favorites.v1';
const RECENT_KEY = 'uwh.recent.v1';
const RECENT_MAX = 6;

function sameRef(a: CardRef, b: CardRef) {
  return a.tab === b.tab && a.key === b.key;
}

export async function loadFavorites(): Promise<CardRef[]> {
  try {
    const raw = await AsyncStorage.getItem(FAV_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (item): item is CardRef =>
        !!item && typeof item.tab === 'string' && typeof item.key === 'string',
    );
  } catch {
    return [];
  }
}

export async function saveFavorites(list: CardRef[]): Promise<void> {
  try {
    await AsyncStorage.setItem(FAV_KEY, JSON.stringify(list));
  } catch {
    // 저장 실패는 화면 동작을 막지 않습니다.
  }
}

export async function toggleFavorite(ref: CardRef): Promise<CardRef[]> {
  const list = await loadFavorites();
  const next = list.some((item) => sameRef(item, ref))
    ? list.filter((item) => !sameRef(item, ref))
    : [...list, ref];
  await saveFavorites(next);
  return next;
}

export async function loadRecent(): Promise<CardRef[]> {
  try {
    const raw = await AsyncStorage.getItem(RECENT_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed
      .filter(
        (item): item is CardRef =>
          !!item && typeof item.tab === 'string' && typeof item.key === 'string',
      )
      .slice(0, RECENT_MAX);
  } catch {
    return [];
  }
}

export async function pushRecent(ref: CardRef): Promise<CardRef[]> {
  const list = await loadRecent();
  const next = [ref, ...list.filter((item) => !sameRef(item, ref))].slice(0, RECENT_MAX);
  try {
    await AsyncStorage.setItem(RECENT_KEY, JSON.stringify(next));
  } catch {
    // 무시
  }
  return next;
}
