import React, { useEffect, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

import { Header } from '../components/Header';
import { HubGrid, HubTile } from '../components/HubGrid';
import { HUB_CARDS } from '../data/stages';
import { useLanguage } from '../i18n/LanguageProvider';
import { colors, radius, shadow, spacing, urduText } from '../theme/theme';
import type { OpenRequest } from '../types/navigation';
import type { StringKey } from '../i18n/strings';
import { placeCall } from '../utils/call';
import { ChatScreen } from './ChatScreen';
import { EmergencyContactsScreen } from './tools/EmergencyContactsScreen';
import { HousingBoardScreen } from './tools/HousingBoardScreen';
import { JobChangeScreen } from './tools/JobChangeScreen';
import { VisaScreen } from './tools/VisaScreen';

type SafetyView = 'home' | 'chat' | 'visa' | 'contacts' | 'jobchange' | 'housing';

const VIEW_BY_KEY: Record<string, SafetyView> = {
  chat: 'chat',
  visa: 'visa',
  jobchange: 'jobchange',
  housing: 'housing',
  contacts: 'contacts',
};

const QUICK_CALLS: { number: string; labelKey: StringKey; emoji: string; tone: 'police' | 'danger' | 'labor' }[] = [
  { number: '112', labelKey: 'emergencyBarPolice', emoji: '🚨', tone: 'police' },
  { number: '119', labelKey: 'emergencyBarRescue', emoji: '🚑', tone: 'danger' },
  { number: '1350', labelKey: 'emergencyBarLabor', emoji: '📞', tone: 'labor' },
];

type Props = {
  request?: OpenRequest;
  /** 소리 카드(한국어 탭)로 바로 이동 */
  onOpenSpeak?: () => void;
};

/**
 * 🆘 질문·긴급 탭
 * 맨 위 원터치 긴급전화(112·119·1350) → 2열 카드(AI 질문 / 비자 D-Day / 사업장 변경·퇴직 / 원룸·부동산 / 전체 긴급연락처)
 * 채팅은 탭을 오가도 대화가 남도록 항상 마운트해 두고 display 로만 숨깁니다.
 */
export function SafetyScreen({ request, onOpenSpeak }: Props) {
  const { t, isRTL } = useLanguage();
  const [view, setView] = useState<SafetyView>('home');

  useEffect(() => {
    if (!request || request.tab !== 'safety') return;
    const next = VIEW_BY_KEY[request.key];
    if (next) setView(next);
  }, [request]);

  const back = () => setView('home');

  const textAlign = isRTL ? 'right' : 'left';
  const textDir = isRTL ? urduText : null;

  return (
    <View style={styles.screen}>
      {view === 'home' ? (
        <>
          <Header title={t('hubSafetyTitle')} subtitle={t('appName')} />
          <ScrollView style={styles.scroll} contentContainerStyle={styles.content}>
            <Text style={[styles.intro, { textAlign }, textDir]}>{t('hubSafetySub')}</Text>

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

            {onOpenSpeak ? (
              <Pressable
                onPress={onOpenSpeak}
                accessibilityRole="button"
                style={({ pressed }) => [
                  styles.speakBanner,
                  { flexDirection: isRTL ? 'row-reverse' : 'row' },
                  pressed && { opacity: 0.85 },
                ]}
              >
                <Text style={styles.speakEmoji}>🔊</Text>
                <View style={styles.speakBox}>
                  <Text style={[styles.speakTitle, { textAlign }, textDir]}>
                    {t('speakQuickCardTitle')}
                  </Text>
                  <Text style={[styles.speakDesc, { textAlign }, textDir]}>
                    {t('speakQuickCardDesc')}
                  </Text>
                </View>
                <Ionicons name={isRTL ? 'chevron-back' : 'chevron-forward'} size={16} color={colors.primary} />
              </Pressable>
            ) : null}

            <HubGrid>
              {HUB_CARDS.safety.map((card, index) => (
                <HubTile
                  key={card.key}
                  card={card}
                  wide={
                    index === HUB_CARDS.safety.length - 1 && HUB_CARDS.safety.length % 2 === 1
                  }
                  onPress={() => {
                    const next = VIEW_BY_KEY[card.key];
                    if (next) setView(next);
                  }}
                />
              ))}
            </HubGrid>

            <Text style={[styles.notice, { textAlign }, textDir]}>{t('disclaimer')}</Text>
          </ScrollView>
        </>
      ) : null}

      {view === 'visa' ? <VisaScreen onBack={back} /> : null}
      {view === 'jobchange' ? <JobChangeScreen onBack={back} /> : null}
      {view === 'housing' ? <HousingBoardScreen onBack={back} /> : null}
      {view === 'contacts' ? <EmergencyContactsScreen onBack={back} /> : null}

      <View style={[styles.fill, view !== 'chat' && styles.hidden]}>
        <ChatScreen onBack={back} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  scroll: { flex: 1 },
  content: { padding: spacing.lg, paddingBottom: spacing.xxl },
  intro: { fontSize: 11.5, lineHeight: 18, color: colors.textMuted, marginBottom: spacing.md },
  fill: { flex: 1 },
  hidden: { display: 'none' },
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
  speakBanner: {
    alignItems: 'center',
    gap: spacing.sm,
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.primarySoft,
    padding: spacing.md,
    marginBottom: spacing.md,
    ...shadow.card,
  },
  speakEmoji: { fontSize: 19 },
  speakBox: { flex: 1 },
  speakTitle: { fontSize: 12.5, fontWeight: '800', color: colors.text },
  speakDesc: { fontSize: 10.5, lineHeight: 15, color: colors.textMuted, marginTop: 1 },
  notice: { fontSize: 11, lineHeight: 18, color: colors.textFaint, marginTop: spacing.sm },
});
