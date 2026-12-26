import React, { Component, useCallback, useEffect, useRef, useState } from 'react';
import {
  ActivityIndicator,
  AppState,
  BackHandler,
  Linking,
  NativeModules,
  PermissionsAndroid,
  Platform,
  Share,
  StatusBar,
  StyleSheet,
  Text,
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

function Root() {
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
  // 앱으로 돌아오면 웹 화면에 아침 6시 자동 비우기 주기 확인도 요청한다 (v1.3.0).
  useEffect(() => {
    const sub = AppState.addEventListener('change', (state) => {
      if (state === 'active') {
        refreshAutoOpen();
        try {
          webRef.current?.injectJavaScript(
            'try { window.__memoResume && window.__memoResume(); } catch (e) {} true;',
          );
        } catch (_) {}
      }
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
        if (data && data.type === 'share') {
          const title = typeof data.title === 'string' && data.title ? data.title : '우드 메모';
          const text = typeof data.text === 'string' ? data.text : '';
          if (!text) return;
          Share.share({ title, message: text }).catch(() => {});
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
          } else if (data.action === 'batterySettings') {
            const mod = getAutoOpenModule();
            if (mod && typeof mod.openBatterySettings === 'function') {
              try {
                Promise.resolve(mod.openBatterySettings()).catch(() => {});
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
   * 이 앱은 바깥 링크가 없고, 공유하기는 WebView 메시지로 시스템 공유 시트를 엽니다.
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

/**
 * 최상위 오류 경계 — 화면을 그리다 예외가 나도 앱이 통째로 죽지 않고 안내 화면을 보여 준다.
 * (JS 모듈을 불러오는 단계의 오류는 여기까지 오지 않으므로, 네이티브 모듈 링크 상태가 더 중요하다.)
 */
class AppErrorBoundary extends Component<{ children: React.ReactNode }, { error: Error | null }> {
  state: { error: Error | null } = { error: null };

  static getDerivedStateFromError(error: Error) {
    return { error };
  }

  componentDidCatch(_error: Error) {}

  render() {
    if (this.state.error) {
      return (
        <View style={styles.fallback}>
          <Text style={styles.fallbackTitle}>우드 메모</Text>
          <Text style={styles.fallbackText}>
            화면을 여는 중 문제가 생겼어요.{'\n'}앱을 완전히 닫았다가 다시 열어 주세요.
          </Text>
        </View>
      );
    }
    return this.props.children;
  }
}

export default function App() {
  return (
    <AppErrorBoundary>
      <Root />
    </AppErrorBoundary>
  );
}

const styles = StyleSheet.create({
  fallback: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 28,
    backgroundColor: BG,
  },
  fallbackTitle: { color: '#fefae0', fontSize: 20, fontWeight: '700', marginBottom: 10 },
  fallbackText: { color: '#d9e4dc', fontSize: 14, lineHeight: 21, textAlign: 'center' },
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
