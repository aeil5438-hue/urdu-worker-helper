import React, { useEffect, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

import { EmergencyCardModal } from '../components/EmergencyCardModal';
import { Header } from '../components/Header';
import { HubGrid, HubTile } from '../components/HubGrid';
import { TrustBadge, TrustNote } from '../components/TrustBadge';
import { HUB_CARDS, type HubTab } from '../data/stages';
import { useOnlineStatus } from '../hooks/useOnlineStatus';
import { useLanguage } from '../i18n/LanguageProvider';
import type { StringKey } from '../i18n/strings';
import { colors, radius, shadow, spacing, urduText } from '../theme/theme';
import type { OpenRequest } from '../types/navigation';
import { placeCall } from '../utils/call';
import { EmergencyContactsScreen } from './tools/EmergencyContactsScreen';
import { UrgentScreen, type UrgentKind } from './tools/UrgentScreen';

type SafetyView = 'home' | 'injured' | 'unpaid' | 'contacts';

const VIEW_BY_KEY: Record<string, SafetyView> = {
  injured: 'injured',
  unpaid: 'unpaid',
  contacts: 'contacts',
};

const QUICK_CALLS: { number: string; labelKey: StringKey; emoji: string; tone: 'police' | 'danger' | 'labor' }[] = [
  { number: '112', labelKey: 'emergencyBarPolice', emoji: '🚨', tone: 'police' },
  { number: '119', labelKey: 'emergencyBarRescue', emoji: '🚑', tone: 'danger' },
  { number: '1350', labelKey: 'emergencyBarLabor', emoji: '📞', tone: 'labor' },
];

type Props = {
  request?: OpenRequest;
  /** 병원 문진 카드처럼 다른 탭 화면으로 넘어가는 카드 */
  onOpenTab?: (tab: HubTab, key: string) => void;
};

/**
 * 🆘 긴급 탭 — 정말 급한 것만
 * 119·112·1350 원터치, 1345(통역) 카드, 오프라인 큰 글씨 카드,
 * 산재·사고 / 임금 체불 / 병원 문진 / 전체 긴급연락처.
 */
export function SafetyScreen({ request, onOpenTab }: Props) {
  const { t, isRTL } = useLanguage();
  const online = useOnlineStatus();
  const [view, setView] = useState<SafetyView>('home');
  const [cardOpen, setCardOpen] = useState(false);

  useEffect(() => {
    if (!request || request.tab !== 'safety') return;
    const next = VIEW_BY_KEY[request.key];
    if (next) setView(next);
  }, [request]);

  const back = () => setView('home');

  const textAlign = isRTL ? 'right' : 'left';
  const textDir = isRTL ? urduText : null;

  if (view === 'injured' || view === 'unpaid') {
    return <UrgentScreen kind={view as UrgentKind} onBack={back} />;
  }
  if (view === 'contacts') {
    return <EmergencyContactsScreen onBack={back} />;
  }

  return (
    <View style={styles.screen}>
      <Header title={t('hubSafetyTitle')} subtitle={t('appName')} />

      <ScrollView style={styles.scroll} contentContainerStyle={styles.content}>
        <Text style={[styles.intro, { textAlign }, textDir]}>{t('hubSafetySub')}</Text>

        {!online ? (
          <View style={styles.offlineStrip}>
            <Text style={styles.offlineText}>{`📴 ${t('offlineBanner')}`}</Text>
          </View>
        ) : null}

        <View style={styles.heroBox}>
          <Text style={[styles.heroTitle, { textAlign }, textDir]}>{t('safetyHeroTitle')}</Text>
          <Text style={[styles.heroSub, { textAlign }, textDir]}>{t('safetyHeroSub')}</Text>
        </View>

        <View style={[styles.emBar, { flexDirection: isRTL ? 'row-reverse' : 'row' }]}>
          {QUICK_CALLS.map((item) => (
            <Pressable
              key={item.number}
              onPress={() =>
                placeCall(item.number, {
                  title: t('callConfirmTitle'),
                  body: t('callConfirmBody', { name: t(item.labelKey), number: item.number }),
                  cancel: t('cancel'),
                  confirm: t('call'),
                  failure: t('callFailed', { number: item.number }),
                })
              }
              accessibilityRole="button"
              accessibilityLabel={`${item.number} ${t(item.labelKey)}`}
              style={({ pressed }) => [
                styles.emButton,
                item.tone === 'police' && styles.emPolice,
                item.tone === 'danger' && styles.emDanger,
                item.tone === 'labor' && styles.emLabor,
                pressed && { opacity: 0.85 },
              ]}
            >
              <Text style={styles.emEmoji}>{item.emoji}</Text>
              <Text style={styles.emNumber}>{item.number}</Text>
              <Text style={styles.emLabel} numberOfLines={1}>
                {t(item.labelKey)}
              </Text>
            </Pressable>
          ))}
        </View>

        {/* 1345 통역 — 운영시간·기준일을 함께 */}
        <View style={styles.h1345}>
          <View style={[styles.h1345Top, { flexDirection: isRTL ? 'row-reverse' : 'row' }]}>
            <Text style={styles.h1345Number}>1345</Text>
            <Text style={[styles.h1345Name, { textAlign }, textDir]} numberOfLines={2}>
              {t('interpretName')}
            </Text>
            <Pressable
              onPress={() =>
                placeCall('1345', {
                  title: t('callConfirmTitle'),
                  body: t('callConfirmBody', { name: t('interpretName'), number: '1345' }),
                  cancel: t('cancel'),
                  confirm: t('call'),
                  failure: t('callFailed', { number: '1345' }),
                })
              }
              accessibilityRole="button"
              accessibilityLabel="1345"
              style={({ pressed }) => [styles.roundCall, pressed && { opacity: 0.85 }]}
            >
              <Ionicons name="call" size={16} color={colors.white} />
            </Pressable>
          </View>
          <Text style={[styles.h1345Hours, { textAlign }, textDir]}>{t('interpretHours')}</Text>
          <Text style={[styles.h1345When, { textAlign }, textDir]}>{t('interpretNote')}</Text>
          <TrustBadge id="h1345" />
        </View>

        {/* 오프라인 큰 글씨 카드 */}
        <Pressable
          onPress={() => setCardOpen(true)}
          accessibilityRole="button"
          style={({ pressed }) => [styles.offlineButton, pressed && { opacity: 0.9 }]}
        >
          <Text style={styles.offlineIcon}>🪪</Text>
          <View style={styles.offlineBox}>
            <Text style={[styles.offlineTitle, { textAlign }, textDir]}>{t('offlineCardTitle')}</Text>
            <Text style={[styles.offlineSub, { textAlign }, textDir]}>{t('offlineCardSub')}</Text>
          </View>
          <Ionicons name={isRTL ? 'chevron-back' : 'chevron-forward'} size={16} color="rgba(255,255,255,0.7)" />
        </Pressable>

        <HubGrid>
          {HUB_CARDS.safety.map((card, index) => (
            <HubTile
              key={card.key}
              card={card}
              wide={index === HUB_CARDS.safety.length - 1 && HUB_CARDS.safety.length % 2 === 1}
              onPress={() => {
                if (card.go) {
                  onOpenTab?.(card.go.tab, card.go.key);
                  return;
                }
                const next = VIEW_BY_KEY[card.key];
                if (next) setView(next);
              }}
            />
          ))}
        </HubGrid>

        <View style={styles.trustCard}>
          <TrustNote text={t('trustNote')} />
        </View>

        <Text style={[styles.notice, { textAlign }, textDir]}>{t('disclaimer')}</Text>
      </ScrollView>

      <EmergencyCardModal visible={cardOpen} onClose={() => setCardOpen(false)} />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  scroll: { flex: 1 },
  content: { padding: spacing.lg, paddingBottom: spacing.xxl },
  intro: { fontSize: 11.5, lineHeight: 18, color: colors.textMuted, marginBottom: spacing.md },

  offlineStrip: {
    backgroundColor: '#FFFBEB',
    borderWidth: 1,
    borderColor: '#FDE68A',
    borderRadius: radius.sm + 2,
    paddingVertical: 7,
    paddingHorizontal: 10,
    marginBottom: spacing.md,
  },
  offlineText: { fontSize: 10.5, lineHeight: 16, fontWeight: '700', color: '#92400E' },

  heroBox: {
    backgroundColor: '#FEF2F2',
    borderWidth: 1,
    borderColor: '#FECACA',
    borderLeftWidth: 4,
    borderLeftColor: colors.danger,
    borderRadius: radius.md,
    padding: spacing.md,
    marginBottom: spacing.md,
  },
  heroTitle: { fontSize: 13.5, fontWeight: '900', color: '#991B1B' },
  heroSub: { fontSize: 10.5, lineHeight: 16, color: '#7F1D1D', marginTop: 3 },

  emBar: { gap: spacing.sm, marginBottom: spacing.md },
  emButton: {
    flex: 1,
    alignItems: 'center',
    borderRadius: radius.lg,
    paddingVertical: spacing.md,
    paddingHorizontal: 6,
    borderWidth: StyleSheet.hairlineWidth,
    ...shadow.card,
  },
  emPolice: { backgroundColor: colors.infoSoft, borderColor: '#BFDBFE' },
  emDanger: { backgroundColor: colors.dangerSoft, borderColor: '#FCA5A5' },
  emLabor: { backgroundColor: colors.primarySoft, borderColor: colors.primarySoft },
  emEmoji: { fontSize: 15 },
  emNumber: { fontSize: 17, fontWeight: '800', color: colors.text, marginTop: 1 },
  emLabel: { fontSize: 10, fontWeight: '700', color: colors.textMuted, marginTop: 1 },

  h1345: {
    backgroundColor: colors.surface,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.border,
    borderRadius: radius.md,
    padding: spacing.md,
    marginBottom: spacing.md,
  },
  h1345Top: { alignItems: 'center', gap: spacing.sm },
  h1345Number: { fontSize: 22, fontWeight: '900', color: colors.primaryDark, letterSpacing: -0.5 },
  h1345Name: { flex: 1, fontSize: 12, fontWeight: '800', color: colors.text },
  roundCall: {
    width: 34,
    height: 34,
    borderRadius: radius.pill,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  h1345Hours: { fontSize: 11.5, fontWeight: '800', color: colors.primaryDark, marginTop: 6 },
  h1345When: { fontSize: 10.5, lineHeight: 16, color: colors.textMuted, marginTop: 4 },

  offlineButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 9,
    backgroundColor: '#0F172A',
    borderRadius: radius.md,
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.md,
    marginBottom: spacing.md,
  },
  offlineIcon: { fontSize: 20 },
  offlineBox: { flex: 1 },
  offlineTitle: { fontSize: 12.5, fontWeight: '800', color: colors.white },
  offlineSub: { fontSize: 10, color: 'rgba(255,255,255,0.72)', marginTop: 1 },

  trustCard: {
    backgroundColor: colors.surface,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.border,
    borderRadius: radius.md,
    padding: spacing.sm + 2,
    marginTop: spacing.xs,
  },
  notice: { fontSize: 11, lineHeight: 18, color: colors.textFaint, marginTop: spacing.sm },
});
