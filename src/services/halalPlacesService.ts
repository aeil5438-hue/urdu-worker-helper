import { zoneMapHint, type ZoneFilter } from '../data/worship';

/**
 * 할랄 음식점·마트 지도 링크 도우미
 *
 * 기기 위치(GPS)를 조회하지 않습니다. 이용자가 고른 권역(zone)을
 * 지도 검색어에 덧붙여 외부 지도 앱으로 넘깁니다.
 */

export type MapProvider = 'google' | 'naver' | 'kakao';

/** 키워드와 선택 지역으로 외부 지도 앱 검색 열기 */
export function mapSearchUrl(provider: MapProvider, query: string, zone: ZoneFilter = 'all'): string {
  const hint = zone === 'all' ? '' : zoneMapHint(zone);
  const fullQuery = hint ? `${query} ${hint}` : query;
  const encoded = encodeURIComponent(fullQuery);
  if (provider === 'google') {
    return `https://www.google.com/maps/search/?api=1&query=${encoded}`;
  }
  if (provider === 'naver') {
    return `https://map.naver.com/p/search/${encoded}`;
  }
  return `https://map.kakao.com/link/search/${encoded}`;
}

/** 특정 업소를 지도에서 열기 (업소 자체의 좌표로 지도에 핀을 찍습니다 — 기기 위치 아님) */
export function placeMapUrl(
  provider: MapProvider,
  name: string,
  address: string,
  placeCoords?: { latitude: number; longitude: number },
): string {
  if (provider === 'google' && placeCoords) {
    return `https://www.google.com/maps/search/?api=1&query=${placeCoords.latitude},${placeCoords.longitude}`;
  }
  const query = [name, address].filter(Boolean).join(' ');
  return mapSearchUrl(provider, query);
}
