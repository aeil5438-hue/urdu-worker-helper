import { useEffect, useState } from 'react';
import * as Network from 'expo-network';

/**
 * 📴 오프라인 여부 — 인터넷이 끊기면 홈·긴급 화면에 안내 배너를 띄웁니다.
 * expo-network 는 기기 자체의 연결 상태를 알려 주므로 서버 호출 없이 판단합니다.
 */
export function useOnlineStatus(): boolean {
  const [online, setOnline] = useState(true);

  useEffect(() => {
    let alive = true;

    const apply = (state: Network.NetworkState) => {
      if (!alive) return;
      const connected =
        state.isConnected !== false && state.isInternetReachable !== false;
      setOnline(connected);
    };

    Network.getNetworkStateAsync()
      .then(apply)
      .catch(() => undefined);

    let subscription: { remove: () => void } | null = null;
    try {
      subscription = Network.addNetworkStateListener(apply);
    } catch {
      subscription = null;
    }

    return () => {
      alive = false;
      subscription?.remove();
    };
  }, []);

  return online;
}
