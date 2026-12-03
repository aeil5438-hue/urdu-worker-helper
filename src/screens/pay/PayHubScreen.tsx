import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

import { AdBannerSlot } from '../../components/AdBannerSlot';
import { BadgeStrip } from '../../components/BadgeStrip';
import { Header } from '../../components/Header';
import { PartnerSection } from '../../components/PartnerSection';
import { ToolCard } from '../../components/ToolCard';
import { VisitorBadge } from '../../components/VisitorBadge';
import { useLanguage } from '../../i18n/LanguageProvider';
import {
  estimateMonthPay,
  loadAttendance,
  monthTotals,
  type AttendanceMap,
} from '../../services/attendance';
import { colors, radius, shadow, spacing, urduText } from '../../theme/theme';
import { won } from '../../utils/format';
import { AttendanceScreen, type PayCalcPrefill } from '../tools/AttendanceScreen';
import { DocumentAnalyzerScreen } from '../tools/DocumentAnalyzerScreen';
import { PayCalcScreen } from '../tools/PayCalcScreen';
import { RemittanceScreen } from '../tools/RemittanceScreen';

type PayView = 'home' | 'calendar' | 'salary' | 'remit' | 'doc';

/**
 * 📅 출근·급여 탭
 * 출근 달력 · 2026 급여/야근/퇴직금 계산기 · 원화↔PKR 송금 계산기 · 해외송금/유심 제휴 카드
 */
export function PayHubScreen() {
  const { t, isRTL } = useLanguage();
  const [view, setView] = useState<PayView>('home');
  const [prefill, setPrefill] = useState<PayCalcPrefill | null>(null);
  const [map, setMap] = useState<AttendanceMap>({});
  const [badgeTick, setBadgeTick] = useState(0);
  const now = useMemo(() => new Date(), []);

  useEffect(() => {
    if (view !== 'home') return;
    let mounted = true;
    loadAttendance().then((loaded) => {
      if (mounted) setMap(loaded);
    });
    return () => {
      mounted = false;
    };
  }, [view]);

  const totals = useMemo(() => monthTotals(map, now.getFullYear(), now.getMonth() + 1), [map, now]);
  const estimate = useMemo(() => estimateMonthPay(totals), [totals]);

  const sendToPayCalc = useCallback((data: PayCalcPrefill) => {
    setPrefill({ ...data, token: Date.now() });
    setView('salary');
  }, []);

  const back = useCallback(() => {
    setView('home');
    setBadgeTick((prev) => prev + 1);
  }, []);

  if (view === 'calendar') return <AttendanceScreen onBack={back} onSendToPayCalc={sendToPayCalc} />;
  if (view === 'salary') return <PayCalcScreen onBack={back} prefill={prefill} />;
  if (view === 'remit') return <RemittanceScreen onBack={back} />;
  if (view === 'doc') return <DocumentAnalyzerScreen onBack={back} />;

  const textAlign = isRTL ? 'right' : 'left';
  const textDir = isRTL ? urduText : null;

  return (
    <View style={styles.screen}>
      <Header title={t('payTabTitle')} subtitle={t('appSubtitle')} />

      <ScrollView style={styles.scroll} contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        <VisitorBadge />

        <Pressable
          onPress={() => setView('calendar')}
          accessibilityRole="button"
          style={({ pressed }) => [styles.snapshot, pressed && { opacity: 0.9 }]}
        >
          <View style={[styles.snapshotHead, { flexDirection: isRTL ? 'row-reverse' : 'row' }]}>
            <View style={styles.snapshotTitleBox}>
              <Text style={[styles.snapshotTitle, { textAlign }, textDir]}>{t('attendanceTitle')}</Text>
              <Text style={[styles.snapshotSub, { textAlign }, textDir]}>
                {now.getFullYear()}. {String(now.getMonth() + 1).padStart(2, '0')}
              </Text>
            </View>
            <Ionicons name={isRTL ? 'chevron-back' : 'chevron-forward'} size={18} color="rgba(255,255,255,0.8)" />
          </View>

          <View style={[styles.snapshotRow, { flexDirection: isRTL ? 'row-reverse' : 'row' }]}>
            <View style={styles.snapshotStat}>
              <Text style={styles.snapshotValue}>{totals.workDays}</Text>
              <Text style={styles.snapshotLabel}>{t('workDays')}</Text>
            </View>
            <View style={styles.snapshotStat}>
              <Text style={styles.snapshotValue}>{Math.round(totals.overtime)}h</Text>
              <Text style={styles.snapshotLabel}>{t('overtimeHoursShort')}</Text>
            </View>
            <View style={styles.snapshotStat}>
              <Text style={styles.snapshotValue}>{Math.round(totals.night)}h</Text>
              <Text style={styles.snapshotLabel}>{t('nightHoursShort')}</Text>
            </View>
          </View>

          <Text style={[styles.snapshotPayLabel, { textAlign }, textDir]}>{t('expectedPayGross')}</Text>
          <Text style={[styles.snapshotPay, { textAlign: isRTL ? 'right' : 'left' }]}>{won(estimate.grossPay)}</Text>

          {/* 🏆 퀴즈·출근 기록 뱃지 요약 */}
          <BadgeStrip compact refreshKey={badgeTick} />

          <Text style={[styles.snapshotHint, { textAlign }, textDir]}>{t('attendanceHint')}</Text>
        </Pressable>

        <ToolCard
          icon="calendar-outline"
          title={t('attendanceTitle')}
          description={t('attendanceDesc')}
          onPress={() => setView('calendar')}
          badge="MONTH"
        />
        <ToolCard
          icon="calculator-outline"
          title={t('toolPayTitle')}
          description={t('toolPayDesc')}
          onPress={() => setView('salary')}
          badge="2026"
        />
        <ToolCard
          icon="document-text-outline"
          title={t('docScreenTitle')}
          description={t('docScreenDesc')}
          onPress={() => setView('doc')}
          badge="AI"
        />
        <ToolCard
          icon="swap-horizontal-outline"
          title={t('remitTitle')}
          description={t('remitDesc')}
          onPress={() => setView('remit')}
          badge="PKR"
        />

        <PartnerSection />

        <AdBannerSlot />

        <Text style={[styles.notice, { textAlign }, textDir]}>{t('disclaimer')}</Text>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  scroll: { flex: 1 },
  content: { padding: spacing.lg, paddingBottom: spacing.xxl },
  snapshot: {
    backgroundColor: colors.primaryDark,
    borderRadius: radius.lg,
    padding: spacing.lg,
    marginBottom: spacing.md,
    ...shadow.card,
  },
  snapshotHead: { alignItems: 'center', justifyContent: 'space-between', gap: spacing.sm },
  snapshotTitleBox: { flex: 1 },
  snapshotTitle: { fontSize: 15, fontWeight: '800', color: colors.white },
  snapshotSub: { fontSize: 11, color: 'rgba(255,255,255,0.75)', marginTop: 1 },
  snapshotRow: { gap: spacing.sm, marginTop: spacing.md },
  snapshotStat: {
    flex: 1,
    backgroundColor: 'rgba(255,255,255,0.12)',
    borderRadius: radius.md,
    paddingVertical: 8,
    alignItems: 'center',
  },
  snapshotValue: { fontSize: 16, fontWeight: '800', color: colors.white },
  snapshotLabel: { fontSize: 10, color: 'rgba(255,255,255,0.8)', marginTop: 1 },
  snapshotPayLabel: { fontSize: 11, color: 'rgba(255,255,255,0.8)', marginTop: spacing.md },
  snapshotPay: { fontSize: 24, fontWeight: '800', color: colors.white, marginTop: 1 },
  snapshotHint: { fontSize: 10.5, color: 'rgba(255,255,255,0.7)', marginTop: 6 },
  notice: { fontSize: 11, lineHeight: 18, color: colors.textFaint, marginTop: spacing.sm },
});
