import React, { useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

import { CallButton } from '../components/CallButton';
import { Header } from '../components/Header';
import { ToolCard } from '../components/ToolCard';
import { EMERGENCY_GROUPS } from '../data/emergency';
import { useLanguage } from '../i18n/LanguageProvider';
import { colors, radius, shadow, spacing, urduText } from '../theme/theme';
import { VisaScreen } from './tools/VisaScreen';
import { SpeakScreen } from './tools/SpeakScreen';

/**
 * 🆘 긴급·비자 탭: 119·112·1350 등 원터치 전화 + E-9/여권 D-Day 관리
 * + 병원·공장에서 바로 보여 줄 한국어 소리 카드 연결
 */
export function SafetyScreen() {
  const { bi, isRTL, t } = useLanguage();
  const [view, setView] = useState<'home' | 'visa' | 'speak'>('home');

  if (view === 'visa') return <VisaScreen onBack={() => setView('home')} />;
  if (view === 'speak') return <SpeakScreen onBack={() => setView('home')} />;

  const textAlign = isRTL ? 'right' : 'left';
  const textDir = isRTL ? urduText : null;

  return (
    <View style={styles.screen}>
      <Header title={t('safetyTabTitle')} subtitle={t('appName')} />

      <ScrollView style={styles.scroll} contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        <View style={styles.banner}>
          <Ionicons name="alert-circle" size={18} color={colors.danger} />
          <Text style={[styles.bannerText, { textAlign }, textDir]}>{t('emergencyIntro')}</Text>
        </View>

        <View style={styles.quickBox}>
          <ToolCard
            icon="volume-high-outline"
            title={t('speakQuickCardTitle')}
            description={t('speakQuickCardDesc')}
            onPress={() => setView('speak')}
            badge="TTS"
          />
        </View>

        {EMERGENCY_GROUPS.map((group) => (
          <View key={group.id} style={styles.group}>
            <Text style={[styles.groupTitle, { textAlign }, textDir]}>{bi(group.title)}</Text>
            {group.contacts.map((contact) => (
              <CallButton key={contact.id} contact={contact} />
            ))}
          </View>
        ))}

        <View style={styles.visaBox}>
          <ToolCard
            icon="calendar-outline"
            title={t('toolVisaTitle')}
            description={t('toolVisaDesc')}
            onPress={() => setView('visa')}
            badge="D-DAY"
          />
        </View>

        <Text style={[styles.notice, { textAlign }, textDir]}>{t('disclaimer')}</Text>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  scroll: { flex: 1 },
  content: { padding: spacing.lg, paddingBottom: spacing.xxl },
  banner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    backgroundColor: colors.dangerSoft,
    borderRadius: radius.md,
    padding: spacing.md,
    marginBottom: spacing.md,
  },
  bannerText: { flex: 1, fontSize: 12.5, lineHeight: 19, color: '#7F1D1D', fontWeight: '600' },
  group: { marginBottom: spacing.xs },
  quickBox: { marginBottom: spacing.sm },
  groupTitle: { fontSize: 14, fontWeight: '800', color: colors.text, marginBottom: spacing.sm },
  visaBox: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    padding: spacing.sm,
    marginTop: spacing.md,
    ...shadow.card,
  },
  notice: { fontSize: 11, lineHeight: 18, color: colors.textFaint, marginTop: spacing.md },
});
