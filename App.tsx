import React, { useEffect, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { TabBar, type TabKey } from './src/components/TabBar';
import { SplashOverlay } from './src/components/SplashOverlay';
import { LanguageProvider, useLanguage } from './src/i18n/LanguageProvider';
import { ChatScreen } from './src/screens/ChatScreen';
import { LearnScreen } from './src/screens/learn/LearnScreen';
import { PayHubScreen } from './src/screens/pay/PayHubScreen';
import { SafetyScreen } from './src/screens/SafetyScreen';
import { WorshipScreen } from './src/screens/tools/WorshipScreen';
import { ensureVisitRecorded } from './src/services/analytics';
import { colors } from './src/theme/theme';

/**
 * 목적별 5개 탭
 *  1. 출근·급여 (달력·급여·송금·제휴)
 *  2. 할랄·주변 (예배·모스크·무료진료·GPS 할랄)
 *  3. 한국어·가이드 (퀴즈·가이드·계약서·체크리스트)
 *  4. AI 질문
 *  5. 긴급·비자 (긴급연락처·D-Day)
 *
 * 화면은 탭을 바꿔도 state(채팅 기록·체크리스트·달력)가 유지되도록
 * 언마운트하지 않고 display 로만 숨깁니다.
 */
function Root() {
  const [tab, setTab] = useState<TabKey>('learn');
  const { ready } = useLanguage();

  // 방문자 집계는 앱을 열 때 한 번만 (기기 집계 또는 EXPO_PUBLIC_ANALYTICS_URL 서버)
  useEffect(() => {
    ensureVisitRecorded().catch(() => undefined);
  }, []);

  // 저장된 언어를 읽기 전에는 잠깐 배경만 보여 주어 문구가 깜빡이지 않게 합니다.
  if (!ready) {
    return <View style={styles.splash} />;
  }

  return (
    <View style={styles.root}>
      <View style={[styles.screen, tab !== 'pay' && styles.hidden]}>
        <PayHubScreen />
      </View>
      <View style={[styles.screen, tab !== 'life' && styles.hidden]}>
        <WorshipScreen />
      </View>
      <View style={[styles.screen, tab !== 'learn' && styles.hidden]}>
        <LearnScreen />
      </View>
      <View style={[styles.screen, tab !== 'chat' && styles.hidden]}>
        <ChatScreen />
      </View>
      <View style={[styles.screen, tab !== 'safety' && styles.hidden]}>
        <SafetyScreen />
      </View>
      <TabBar active={tab} onChange={setTab} />
      {/* 인트로 대기면: 약 1.8초 뒤 사라지고, 화면을 누르면 즉시 건너뜁니다 */}
      <SplashOverlay />
    </View>
  );
}

export default function App() {
  return (
    <SafeAreaProvider>
      <LanguageProvider>
        <StatusBar style="light" backgroundColor={colors.primary} />
        <Root />
      </LanguageProvider>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: colors.background,
  },
  screen: {
    flex: 1,
  },
  hidden: {
    display: 'none',
  },
  splash: {
    flex: 1,
    backgroundColor: colors.primary,
  },
});
