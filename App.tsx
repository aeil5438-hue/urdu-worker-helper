import React, { useCallback, useRef, useState } from 'react';
import { ActivityIndicator, Linking, Platform, StatusBar, StyleSheet, View } from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { WebView } from 'react-native-webview';

import { APP_HTML } from './src/appHtml';

const BG = '#0B1020';
const LOCAL_HOST = 'yeolyak.local';

export default function App() {
  const webRef = useRef<WebView>(null);
  const [loading, setLoading] = useState(true);

  /**
   * 앱 안의 페이지(https://yeolyak.local)만 WebView에서 열고,
   * tel:·https: 등 바깥으로 나가는 링크는 폰의 기본 앱(전화·브라우저)으로 넘깁니다.
   */
  const onShouldStartLoadWithRequest = useCallback((req: { url: string }) => {
    const url = req.url || '';
    if (url === 'about:blank' || url.indexOf(LOCAL_HOST) >= 0) return true;

    if (/^(tel|sms|mailto|kakaomap|nmap|geo):/i.test(url)) {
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
            allowFileAccessFromFileURLs
            allowUniversalAccessFromFileURLs
            cacheEnabled
            cacheMode="LOAD_DEFAULT"
            setSupportMultipleWindows={false}
            javaScriptCanOpenWindowsAutomatically={false}
            mixedContentMode="compatibility"
            mediaPlaybackRequiresUserAction={false}
            textZoom={100}
            overScrollMode="never"
            bounces={false}
            style={styles.web}
            containerStyle={styles.web}
            onOpenWindow={({ nativeEvent }) => {
              const url = nativeEvent?.targetUrl || '';
              if (url) Linking.openURL(url).catch(() => {});
            }}
            onLoadEnd={() => setLoading(false)}
            onError={() => setLoading(false)}
            androidLayerType={Platform.OS === 'android' ? 'hardware' : undefined}
          />
          {loading ? (
            <View style={styles.loading} pointerEvents="none">
              <ActivityIndicator color="#F4B860" />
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
