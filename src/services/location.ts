import * as Location from 'expo-location';

/**
 * 위치 조회 래퍼.
 * - 권한이 없으면 요청하고, 거부/실패/시간 초과를 구분해 돌려줍니다.
 * - 화면은 실패해도 멈추지 않고 대표 추천 목록으로 이어집니다.
 */

export type Coords = { latitude: number; longitude: number };

export type LocationResult =
  | { ok: true; coords: Coords }
  | { ok: false; reason: 'denied' | 'unavailable' | 'timeout' };

const TIMEOUT_MS = 12000;

export async function getCurrentCoords(): Promise<LocationResult> {
  try {
    const servicesEnabled = await Location.hasServicesEnabledAsync().catch(() => true);
    if (!servicesEnabled) return { ok: false, reason: 'unavailable' };

    const existing = await Location.getForegroundPermissionsAsync();
    let status = existing.status;
    if (status !== 'granted') {
      const requested = await Location.requestForegroundPermissionsAsync();
      status = requested.status;
    }
    if (status !== 'granted') return { ok: false, reason: 'denied' };

    const position = await Promise.race([
      Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Balanced }),
      new Promise<null>((resolve) => setTimeout(() => resolve(null), TIMEOUT_MS)),
    ]);

    if (!position) return { ok: false, reason: 'timeout' };

    return {
      ok: true,
      coords: {
        latitude: position.coords.latitude,
        longitude: position.coords.longitude,
      },
    };
  } catch {
    return { ok: false, reason: 'unavailable' };
  }
}
