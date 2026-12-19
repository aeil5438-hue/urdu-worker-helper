import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  ActivityIndicator,
  AppState,
  BackHandler,
  Linking,
  NativeModules,
  PermissionsAndroid,
  Platform,
  StatusBar,
  StyleSheet,
  View,
} from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { WebView, WebViewMessageEvent } from 'react-native-webview';

import { APP_HTML } from './src/appHtml';

const BG = '#1b4332';
const LOCAL_HOST = 'woodmemo.local';

type AutoOpenStatus = {
  supported?: boolean;
  enabled?: boolean;
  overlay?: boolean;
  running?: boolean;
  notifications?: boolean;
  needOverlay?: boolean;
};

/** 잠금 해제 시 자동 열기 네이티브 모듈 (없으면 기능만 꺼진 채로 앱은 정상 동작) */
function getAutoOpenModule(): any | null {
  try {
    const mod = NativeModules ? NativeModules.WoodMemoAutoOpen : null;
    return mod || null;
  } catch (_) {
    return null;
  }
}

export default function App() {
  const webRef = useRef<WebView>(null);
  const [loading, setLoading] = useState(true);
  const sheetOpen = useRef(false);

  const sendAutoOpenState = useCallback((st: AutoOpenStatus) => {
    try {
      const payload = JSON.stringify({
        supported: st.supported !== false,
        enabled: !!st.enabled,
        overlay: !!st.overlay,
        running: !!st.running,
      });
      webRef.current?.injectJavaScript(
        `try { window.__autoOpenState && window.__autoOpenState(${payload}); } catch (e) {} true;`,
      );
    } catch (_) {}
  }, []);

  const refreshAutoOpen = useCallback(() => {
    const mod = getAutoOpenModule();
    if (!mod) {
      sendAutoOpenState({ supported: false });
      return;
    }
    try {
      Promise.resolve(mod.getStatus())
        .then((st: AutoOpenStatus) => sendAutoOpenState({ ...st, supported: true }))
        .catch(() => {});
    } catch (_) {
      sendAutoOpenState({ supported: false });
    }
  }, [sendAutoOpenState]);

  const setAutoOpen = useCallback(
    async (enabled: boolean) => {
      const mod = getAutoOpenModule();
      if (!mod) {
        sendAutoOpenState({ supported: false });
        return;
      }
      try {
        if (enabled && Platform.OS === 'android' && typeof Platform.Version === 'number' && Platform.Version >= 33) {
          try {
            const perm = (PermissionsAndroid.PERMISSIONS as any).POST_NOTIFICATIONS;
            if (perm) await PermissionsAndroid.request(perm);
          } catch (_) {}
        }
        const st: AutoOpenStatus = await mod.setEnabled(enabled);
        sendAutoOpenState({ ...(st || {}), supported: true });
        if (enabled && st && st.needOverlay) {
          try {
            await mod.openOverlaySettings();
          } catch (_) {}
        }
      } catch (_) {
        refreshAutoOpen();
      }
    },
    [refreshAutoOpen, sendAutoOpenState],
  );

  useEffect(() => {
    const sub = BackHandler.addEventListener('hardwareBackPress', () => {
      if (sheetOpen.current) {
        webRef.current?.injectJavaScript('window.__memoBack && window.__memoBack(); true;');
        return true;
      }
      return false;
    });
    return () => sub.remove();
  }, []);

  // 설정 화면(다른 앱 위에 표시)에서 돌아오면 권한 상태를 다시 확인한다.
  useEffect(() => {
    const sub = AppState.addEventListener('change', (state) => {
      if (state === 'active') refreshAutoOpen();
    });
    return () => sub.remove();
  }, [refreshAutoOpen]);

  const onMessage = useCallback(
    (e: WebViewMessageEvent) => {
      try {
        const data = JSON.parse(e.nativeEvent.data || '{}');
        if (data && data.type === 'sheet') {
          sheetOpen.current = !!data.open;
          return;
        }
        if (data && data.type === 'autoOpen') {
          if (data.action === 'get') {
            refreshAutoOpen();
          } else if (data.action === 'set') {
            setAutoOpen(!!data.enabled);
          } else if (data.action === 'overlaySettings') {
            const mod = getAutoOpenModule();
            if (mod) {
              try {
                Promise.resolve(mod.openOverlaySettings()).catch(() => {});
              } catch (_) {}
            }
          }
        }
      } catch (_) {}
    },
    [refreshAutoOpen, setAutoOpen],
  );

  /**
   * 앱 안의 페이지(https://woodmemo.local)만 WebView에서 열고, 바깥 주소는 기본 앱으로 넘깁니다.
   * 이 앱은 바깥 링크가 없고, 단톡방 보내기도 페이지만의 fetch로 처리합니다.
   */
  const onShouldStartLoadWithRequest = useCallback((req: { url: string }) => {
    const url = req.url || '';
    if (url === 'about:blank' || url.indexOf(LOCAL_HOST) >= 0) return true;
    if (/^(tel|sms|mailto):/i.test(url)) {
      Linking.openURL(url).catch(() => {});
      return false;
    }
    if (/^https?:/i.test(url)) {
      Linking.openURL(url).catch(() => {});
      return false;
    }
    return false;
  }, []);

  return (
    <SafeAreaProvider>
      <StatusBar barStyle="light-content" backgroundColor={BG} />
      <SafeAreaView style={styles.safe} edges={['top', 'left', 'right', 'bottom']}>
        <View style={styles.wrap}>
          <WebView
            ref={webRef}
            source={{ html: APP_HTML, baseUrl: `https://${LOCAL_HOST}/` }}
            originWhitelist={['*']}
            onShouldStartLoadWithRequest={onShouldStartLoadWithRequest}
            javaScriptEnabled
            domStorageEnabled
            allowFileAccess
            cacheEnabled
            cacheMode="LOAD_DEFAULT"
            setSupportMultipleWindows={false}
            javaScriptCanOpenWindowsAutomatically={false}
            setBuiltInZoomControls={false}
            setDisplayZoomControls={false}
            mixedContentMode="compatibility"
            textZoom={100}
            overScrollMode="never"
            bounces={false}
            onMessage={onMessage}
            style={styles.web}
            containerStyle={styles.web}
            onLoadEnd={() => setLoading(false)}
            onError={() => setLoading(false)}
            androidLayerType={Platform.OS === 'android' ? 'hardware' : undefined}
          />
          {loading ? (
            <View style={styles.loading} pointerEvents="none">
              <ActivityIndicator color="#d4a373" />
            </View>
          ) : null}
        </View>
      </SafeAreaView>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: BG },
  wrap: { flex: 1, backgroundColor: BG },
  web: { flex: 1, backgroundColor: BG },
  loading: {
    ...StyleSheet.absoluteFillObject,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: BG,
  },
});
