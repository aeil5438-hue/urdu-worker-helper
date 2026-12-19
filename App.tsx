import React, { useCallback, useEffect, useRef, useState } from 'react';
import { ActivityIndicator, BackHandler, Linking, Platform, StatusBar, StyleSheet, View } from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { WebView, WebViewMessageEvent } from 'react-native-webview';

import { APP_HTML } from './src/appHtml';

const BG = '#1b4332';
const LOCAL_HOST = 'woodmemo.local';

export default function App() {
  const webRef = useRef<WebView>(null);
  const [loading, setLoading] = useState(true);
  const sheetOpen = useRef(false);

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

  const onMessage = useCallback((e: WebViewMessageEvent) => {
    try {
      const data = JSON.parse(e.nativeEvent.data || '{}');
      if (data && data.type === 'sheet') sheetOpen.current = !!data.open;
    } catch (_) {}
  }, []);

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
            displayZoomControls={false}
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
