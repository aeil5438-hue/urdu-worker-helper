import { HALAL_PLACES, type HalalSeedPlace } from '../data/worship';
import type { Coords } from './location';

/**
 * GPS 기반 인근 할랄 음식점·마트 조회
 *
 * 구조
 *  1) Kakao Local 키워드 검색 (EXPO_PUBLIC_KAKAO_REST_API_KEY) — 국내 업소 정확도 높음
 *  2) Google Places 주변 검색 (EXPO_PUBLIC_GOOGLE_PLACES_API_KEY) — 외국어 상호·지도 연동
 *  3) 키가 없거나 호출 실패 → 앱에 내장된 주요 공단 대표 목록(seed)으로 자연스럽게 대체
 *
 * 키는 Expo 빌드 시 EXPO_PUBLIC_ 접두사로 앱에 포함됩니다. 공개 배포 시에는
 * 프록시 서버(server/)를 두고 키를 서버에만 두는 구성을 권장합니다.
 */

export type HalalApiSource = 'kakao' | 'google';

export type HalalPlace = {
  id: string;
  name: string;
  address: string;
  phone?: string;
  latitude: number;
  longitude: number;
  category?: string;
  source: HalalApiSource | 'seed';
  cert?: HalalSeedPlace['cert'];
  kind?: HalalSeedPlace['kind'];
  distanceKm?: number;
};

export type HalalSearchOutcome = {
  places: HalalPlace[];
  usedSources: HalalApiSource[];
  failures: string[];
};

const REQUEST_TIMEOUT_MS = 8000;
const DEFAULT_RADIUS_M = 5000;

export function distanceKm(a: Coords, b: Coords): number {
  const R = 6371;
  const dLat = ((b.latitude - a.latitude) * Math.PI) / 180;
  const dLng = ((b.longitude - a.longitude) * Math.PI) / 180;
  const lat1 = (a.latitude * Math.PI) / 180;
  const lat2 = (b.latitude * Math.PI) / 180;
  const h =
    Math.sin(dLat / 2) ** 2 + Math.cos(lat1) * Math.cos(lat2) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.min(1, Math.sqrt(h)));
}

export function getHalalApiKeys(): { kakao?: string; google?: string } {
  return {
    kakao: process.env.EXPO_PUBLIC_KAKAO_REST_API_KEY || undefined,
    google: process.env.EXPO_PUBLIC_GOOGLE_PLACES_API_KEY || undefined,
  };
}

async function fetchJson(url: string, headers?: Record<string, string>): Promise<any> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);
  try {
    const response = await fetch(url, { headers, signal: controller.signal });
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    return await response.json();
  } finally {
    clearTimeout(timer);
  }
}

/** Kakao Local 키워드 검색 */
export async function searchKakao(
  coords: Coords,
  apiKey: string,
  radiusM = DEFAULT_RADIUS_M,
): Promise<HalalPlace[]> {
  const queries = ['할랄', '할랄마트'];
  const collected: HalalPlace[] = [];

  for (const query of queries) {
    const url =
      'https://dapi.kakao.com/v2/local/search/keyword.json' +
      `?query=${encodeURIComponent(query)}` +
      `&x=${coords.longitude}&y=${coords.latitude}` +
      `&radius=${Math.min(radiusM, 20000)}&sort=distance&size=15`;

    const data = await fetchJson(url, { Authorization: `KakaoAK ${apiKey}` });
    const documents: any[] = Array.isArray(data?.documents) ? data.documents : [];

    for (const doc of documents) {
      const latitude = Number(doc.y);
      const longitude = Number(doc.x);
      if (!Number.isFinite(latitude) || !Number.isFinite(longitude)) continue;
      collected.push({
        id: `kakao-${doc.id}`,
        name: String(doc.place_name ?? ''),
        address: String(doc.road_address_name || doc.address_name || ''),
        phone: doc.phone ? String(doc.phone) : undefined,
        latitude,
        longitude,
        category: doc.category_name ? String(doc.category_name) : undefined,
        source: 'kakao',
        distanceKm: doc.distance ? Number(doc.distance) / 1000 : distanceKm(coords, { latitude, longitude }),
      });
    }
  }

  return collected;
}

/** Google Places 주변 검색 (Nearby Search) */
export async function searchGoogle(
  coords: Coords,
  apiKey: string,
  radiusM = DEFAULT_RADIUS_M,
): Promise<HalalPlace[]> {
  const url =
    'https://maps.googleapis.com/maps/api/place/nearbysearch/json' +
    `?location=${coords.latitude},${coords.longitude}` +
    `&radius=${Math.min(radiusM, 50000)}&keyword=halal&language=ko&key=${apiKey}`;

  const data = await fetchJson(url);
  const status = String(data?.status ?? '');
  if (status !== 'OK' && status !== 'ZERO_RESULTS') {
    throw new Error(`Google Places: ${status}`);
  }
  const results: any[] = Array.isArray(data?.results) ? data.results : [];

  return results.map((item) => {
    const latitude = Number(item?.geometry?.location?.lat);
    const longitude = Number(item?.geometry?.location?.lng);
    return {
      id: `google-${item.place_id}`,
      name: String(item.name ?? ''),
      address: String(item.vicinity ?? ''),
      latitude,
      longitude,
      category: Array.isArray(item.types) ? item.types.slice(0, 2).join(', ') : undefined,
      source: 'google' as const,
      distanceKm: distanceKm(coords, { latitude, longitude }),
    };
  });
}

function dedupe(places: HalalPlace[]): HalalPlace[] {
  const seen = new Set<string>();
  const out: HalalPlace[] = [];
  for (const place of places) {
    const key = `${place.name.replace(/\s+/g, '')}|${Math.round(place.latitude * 1000)}|${Math.round(
      place.longitude * 1000,
    )}`;
    if (seen.has(key)) continue;
    seen.add(key);
    out.push(place);
  }
  return out.sort((a, b) => (a.distanceKm ?? 999) - (b.distanceKm ?? 999));
}

/** 위치 기준 인근 할랄 음식점: Kakao → Google 순으로 시도하고 실패 사유를 함께 돌려줍니다. */
export async function searchHalalPlaces(
  coords: Coords,
  radiusM = DEFAULT_RADIUS_M,
): Promise<HalalSearchOutcome> {
  const keys = getHalalApiKeys();
  const failures: string[] = [];
  const usedSources: HalalApiSource[] = [];
  let collected: HalalPlace[] = [];

  if (keys.kakao) {
    try {
      const found = await searchKakao(coords, keys.kakao, radiusM);
      collected = collected.concat(found);
      usedSources.push('kakao');
    } catch (error) {
      failures.push(`kakao:${error instanceof Error ? error.message : 'error'}`);
    }
  }

  if (keys.google) {
    try {
      const found = await searchGoogle(coords, keys.google, radiusM);
      collected = collected.concat(found);
      usedSources.push('google');
    } catch (error) {
      failures.push(`google:${error instanceof Error ? error.message : 'error'}`);
    }
  }

  if (!keys.kakao && !keys.google) failures.push('no-api-key');

  return { places: dedupe(collected), usedSources, failures };
}

/** 거리순 대표 추천 목록 (API 없이도 항상 표시) */
export function seedPlacesNear(coords: Coords, limit = 20): HalalPlace[] {
  return HALAL_PLACES.map((place) => ({
    id: `seed-${place.id}`,
    name: place.name.ko,
    address: place.address,
    phone: place.phone,
    latitude: place.latitude,
    longitude: place.longitude,
    source: 'seed' as const,
    cert: place.cert,
    kind: place.kind,
    distanceKm: distanceKm(coords, { latitude: place.latitude, longitude: place.longitude }),
  }))
    .sort((a, b) => (a.distanceKm ?? 999) - (b.distanceKm ?? 999))
    .slice(0, limit);
}

const MAP_PROVIDERS = {
  google: 'google',
  naver: 'naver',
  kakao: 'kakao',
} as const;

export type MapProvider = keyof typeof MAP_PROVIDERS;

/** 키워드·좌표로 외부 지도 앱 검색 열기 */
export function mapSearchUrl(provider: MapProvider, query: string, coords?: Coords): string {
  const encoded = encodeURIComponent(query);
  if (provider === 'google') {
    const center = coords ? `&center=${coords.latitude},${coords.longitude}` : '';
    return `https://www.google.com/maps/search/?api=1&query=${encoded}${center}`;
  }
  if (provider === 'naver') {
    return `https://map.naver.com/p/search/${encoded}`;
  }
  return `https://map.kakao.com/link/search/${encoded}`;
}

/** 특정 업소를 지도에서 열기 */
export function placeMapUrl(provider: MapProvider, name: string, address: string, coords?: Coords): string {
  if (provider === 'google' && coords) {
    return `https://www.google.com/maps/search/?api=1&query=${coords.latitude},${coords.longitude}`;
  }
  const query = [name, address].filter(Boolean).join(' ');
  return mapSearchUrl(provider, query, coords);
}
