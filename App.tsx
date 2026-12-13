import React, { useCallback, useEffect, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { TabBar, type TabKey } from './src/components/TabBar';
import { SplashOverlay } from './src/components/SplashOverlay';
import type { AppTab } from './src/data/stages';
import { LanguageProvider, useLanguage } from './src/i18n/LanguageProvider';
import { HomeScreen } from './src/screens/HomeScreen';
import { LearnScreen } from './src/screens/learn/LearnScreen';
import { LifeScreen } from './src/screens/LifeScreen';
import { PayHubScreen } from './src/screens/pay/PayHubScreen';
import { SafetyScreen } from './src/screens/SafetyScreen';
import { ensureVisitRecorded } from './src/services/analytics';
import { colors } from './src/theme/theme';
import type { OpenRequest } from './src/types/navigation';

/**
 * 홈 + 목적별 4개 탭
 *  0. 홈 — 통합 검색 · 단계별 카드 필터 · 즐겨찾기 (체크리스트·AI 질문 포함)
 *  1. 일·월급 (달력·급여·계약서·주의사항·사업장 변경)
 *  2. 생활 (한국어 | 교통·택배 | 주거·통신·송금 | 생활용품[광고/제휴])
 *  3. 주변·할랄 (할랄·모스크·예배·병원)
 *  4. 긴급 (119/112/1350/1345 · 산재 · 임금체불 · 병원 문진)
 *
 * 화면은 탭을 바꿔도 state(채팅 기록·체크리스트·달력)가 유지되도록
 * 언마운트하지 않고 display 로만 숨깁니다.
 */
function Root() {
  const [tab, setTab] = useState<TabKey>('home');
  const [request, setRequest] = useState<OpenRequest>(null);
  const { ready } = useLanguage();

  // 방문자 집계는 앱을 열 때 한 번만 (기기 집계 또는 EXPO_PUBLIC_ANALYTICS_URL 서버)
  useEffect(() => {
    ensureVisitRecorded().catch(() => undefined);
  }, []);

  // 홈의 단계별 카드 → 해당 탭의 상세 화면을 펼친 채로 이동
  const openInTab = useCallback((next: AppTab, key: string) => {
    setTab(next);
    setRequest({ tab: next, key, token: Date.now() });
  }, []);

  // 저장된 언어를 읽기 전에는 잠깐 배경만 보여 주어 문구가 깜빡이지 않게 합니다.
  if (!ready) {
    return <View style={styles.splash} />;
  }

  return (
    <View style={styles.root}>
      <View style={[styles.screen, tab !== 'home' && styles.hidden]}>
        <HomeScreen active={tab === 'home'} onOpen={openInTab} request={request} />
      </View>
      <View style={[styles.screen, tab !== 'pay' && styles.hidden]}>
        <PayHubScreen request={request} />
      </View>
      <View style={[styles.screen, tab !== 'learn' && styles.hidden]}>
        <LearnScreen request={request} />
      </View>
      <View style={[styles.screen, tab !== 'life' && styles.hidden]}>
        <LifeScreen request={request} />
      </View>
      <View style={[styles.screen, tab !== 'safety' && styles.hidden]}>
        <SafetyScreen
          request={request}
          onOpenTab={(next, key) => openInTab(next, key)}
        />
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
