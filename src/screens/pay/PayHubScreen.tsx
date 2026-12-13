import React, { useCallback, useEffect, useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';

import { Header } from '../../components/Header';
import { HubGrid, HubTile } from '../../components/HubGrid';
import { TrustBadge, TrustNote } from '../../components/TrustBadge';
import { HUB_CARDS } from '../../data/stages';
import { useLanguage } from '../../i18n/LanguageProvider';
import { colors, radius, spacing, urduText } from '../../theme/theme';
import type { OpenRequest } from '../../types/navigation';
import { GuidesScreen } from '../GuidesScreen';
import { AttendanceScreen, type PayCalcPrefill } from '../tools/AttendanceScreen';
import { ContractScreen } from '../tools/ContractScreen';
import { DocumentAnalyzerScreen } from '../tools/DocumentAnalyzerScreen';
import { JobChangeScreen } from '../tools/JobChangeScreen';
import { PayCalcScreen } from '../tools/PayCalcScreen';

type PayView = 'home' | 'calendar' | 'salary' | 'doc' | 'contract' | 'warnings' | 'jobchange';

const VIEW_BY_KEY: Record<string, PayView> = {
  calendar: 'calendar',
  salary: 'salary',
  doc: 'doc',
  warnings: 'warnings',
  jobchange: 'jobchange',
};

type Props = { request?: OpenRequest };

/**
 * 💼 일·월급 탭
 * 카드: 출근·잔업 달력 / 급여·퇴직금 계산기 / 계약서·명세서 체크 /
 *       근로 주의사항 25 / 사업장 변경·퇴직금
 */
export function PayHubScreen({ request }: Props) {
  const { t, bi, isRTL } = useLanguage();
  const [view, setView] = useState<PayView>('home');
  const [prefill, setPrefill] = useState<PayCalcPrefill | null>(null);

  useEffect(() => {
    if (!request || request.tab !== 'pay') return;
    const next = VIEW_BY_KEY[request.key];
    if (next) setView(next);
  }, [request]);

  const sendToPayCalc = useCallback((data: PayCalcPrefill) => {
    setPrefill({ ...data, token: Date.now() });
    setView('salary');
  }, []);

  const back = useCallback(() => setView('home'), []);

  if (view === 'calendar') return <AttendanceScreen onBack={back} onSendToPayCalc={sendToPayCalc} />;
  if (view === 'salary') return <PayCalcScreen onBack={back} prefill={prefill} />;
  if (view === 'warnings') return <GuidesScreen onBack={back} />;
  if (view === 'jobchange') return <JobChangeScreen onBack={back} />;
  if (view === 'doc')
    return (
      <DocumentAnalyzerScreen
        onBack={back}
        onOpenContract={() => setView('contract')}
      />
    );
  if (view === 'contract') return <ContractScreen onBack={() => setView('doc')} />;

  const textAlign = isRTL ? 'right' : 'left';
  const textDir = isRTL ? urduText : null;

  return (
    <View style={styles.screen}>
      <Header title={t('hubPayTitle')} subtitle={t('appName')} />

      <ScrollView style={styles.scroll} contentContainerStyle={styles.content}>
        <Text style={[styles.intro, { textAlign }, textDir]}>{t('hubPaySub')}</Text>

        <View style={styles.trustCard}>
          <TrustBadge id="minwage" warn />
          <TrustNote text={t('trustNote')} />
        </View>

        <HubGrid>
          {HUB_CARDS.pay.map((card) => (
            <HubTile
              key={card.key}
              card={card}
              onPress={() => setView(VIEW_BY_KEY[card.key] ?? 'home')}
            />
          ))}
        </HubGrid>

        <Text style={[styles.notice, { textAlign }, textDir]}>{`${bi({ ur: 'حاضری، تنخواہ اور رقم — سب کچھ خود آپ کے فون میں محفوظ رہتا ہے۔', ko: '출근 기록·급여 계산은 이 기기에만 저장됩니다.' })}`}</Text>
        <Text style={[styles.notice, { textAlign }, textDir]}>{t('disclaimer')}</Text>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  scroll: { flex: 1 },
  content: { padding: spacing.lg, paddingBottom: spacing.xxl },
  intro: { fontSize: 11.5, lineHeight: 18, color: colors.textMuted, marginBottom: spacing.md },
  trustCard: {
    backgroundColor: colors.surface,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.border,
    borderRadius: radius.md,
    padding: spacing.sm + 2,
    marginBottom: spacing.md,
  },
  notice: { fontSize: 11, lineHeight: 18, color: colors.textFaint, marginTop: spacing.xs },
});
