import React, { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

import { AdBannerSlot } from '../../components/AdBannerSlot';
import { BadgeStrip } from '../../components/BadgeStrip';
import { Header } from '../../components/Header';
import { ToolCard } from '../../components/ToolCard';
import { VisitorBadge } from '../../components/VisitorBadge';
import { todayPhrases } from '../../data/koreanQuiz';
import { useLanguage } from '../../i18n/LanguageProvider';
import { colors, radius, shadow, spacing, urduText } from '../../theme/theme';
import { ChecklistScreen } from './ChecklistScreen';
import { ContractScreen } from '../tools/ContractScreen';
import { GuidesScreen } from '../GuidesScreen';
import { AppGuideScreen } from '../tools/AppGuideScreen';
import { LivingGuideScreen } from '../tools/LivingGuideScreen';
import { QuizScreen } from '../tools/QuizScreen';
import { SpeakScreen } from '../tools/SpeakScreen';

type LearnView = 'home' | 'quiz' | 'guides' | 'contract' | 'checklist' | 'speak' | 'living' | 'apps';

/**
 * 🇰🇷 한국어·가이드 탭
 * 하루 1분 한국어 퀴즈 · 근무/EPS 입국 가이드 · 계약서 체크 · 입국·생활 체크리스트
 */
export function LearnScreen() {
  const { t, isRTL } = useLanguage();
  const [view, setView] = useState<LearnView>('home');
  const phrases = todayPhrases();

  if (view === 'quiz') return <QuizScreen onBack={() => setView('home')} />;
  if (view === 'guides') return <GuidesScreen onBack={() => setView('home')} />;
  if (view === 'contract') return <ContractScreen onBack={() => setView('home')} />;
  if (view === 'checklist') return <ChecklistScreen onBack={() => setView('home')} />;
  if (view === 'speak') return <SpeakScreen onBack={() => setView('home')} />;
  if (view === 'living') return <LivingGuideScreen onBack={() => setView('home')} onOpenAppGuide={() => setView('apps')} />;
  if (view === 'apps') return <AppGuideScreen onBack={() => setView('home')} />;

  const textAlign = isRTL ? 'right' : 'left';
  const textDir = isRTL ? urduText : null;

  return (
    <View style={styles.screen}>
      <Header title={t('learnTabTitle')} subtitle={t('appSubtitle')} />

      <ScrollView style={styles.scroll} contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        <VisitorBadge />

        {/* 🏆 퀴즈 연속 학습일 + 출근 기록 뱃지 · 왓츠앱 공유 */}
        <BadgeStrip showShare />

        <Pressable
          onPress={() => setView('quiz')}
          accessibilityRole="button"
          style={({ pressed }) => [styles.quizCard, pressed && { opacity: 0.92 }]}
        >
          <View style={[styles.quizHead, { flexDirection: isRTL ? 'row-reverse' : 'row' }]}>
            <View style={styles.quizBadge}>
              <Text style={styles.quizBadgeText}>1 MIN</Text>
            </View>
            <Text style={[styles.quizTitle, { textAlign }, textDir]}>{t('quizTitle')}</Text>
          </View>

          <Text style={[styles.quizDesc, { textAlign }, textDir]}>{t('quizDesc')}</Text>

          {phrases.map((phrase, index) => (
            <View
              key={phrase.id}
              style={[styles.phraseRow, { flexDirection: isRTL ? 'row-reverse' : 'row' }]}
            >
              <Text style={styles.phraseIndex}>{index + 1}</Text>
              <Text style={[styles.phraseKo, { textAlign }]}>{phrase.ko}</Text>
              <Text style={styles.phraseUr} numberOfLines={1}>{phrase.ur}</Text>
            </View>
          ))}

          <View style={[styles.quizCta, { flexDirection: isRTL ? 'row-reverse' : 'row' }]}>
            <Ionicons name="school-outline" size={16} color={colors.primaryDark} />
            <Text style={styles.quizCtaText}>{t('quizStart')}</Text>
            <Ionicons name={isRTL ? 'arrow-back' : 'arrow-forward'} size={15} color={colors.primaryDark} />
          </View>
        </Pressable>

        <ToolCard
          icon="volume-high-outline"
          title={t('speakScreenTitle')}
          description={t('speakScreenDesc')}
          onPress={() => setView('speak')}
          badge="TTS"
        />
        <ToolCard
          icon="bus-outline"
          title={t('livingTitle')}
          description={t('livingDesc')}
          onPress={() => setView('living')}
          badge="5"
        />
        <ToolCard
          icon="phone-portrait-outline"
          title={t('appGuideTitle')}
          description={t('appGuideDesc')}
          onPress={() => setView('apps')}
          badge="14"
        />
        <ToolCard
          icon="book-outline"
          title={t('tabGuides')}
          description={t('guidesIntro')}
          onPress={() => setView('guides')}
        />
        <ToolCard
          icon="document-text-outline"
          title={t('toolContractTitle')}
          description={t('toolContractDesc')}
          onPress={() => setView('contract')}
        />
        <ToolCard
          icon="checkmark-done-outline"
          title={t('checklistScreenTitle')}
          description={t('checklistHint')}
          onPress={() => setView('checklist')}
        />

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
  quizCard: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    padding: spacing.lg,
    marginBottom: spacing.md,
    borderWidth: 1,
    borderColor: colors.primarySoft,
    ...shadow.card,
  },
  quizHead: { alignItems: 'center', gap: spacing.sm },
  quizBadge: {
    backgroundColor: colors.accent,
    borderRadius: radius.pill,
    paddingHorizontal: 8,
    paddingVertical: 3,
  },
  quizBadgeText: { fontSize: 9.5, fontWeight: '800', color: '#78350F' },
  quizTitle: { flex: 1, fontSize: 15, fontWeight: '800', color: colors.text },
  quizDesc: { fontSize: 11.5, lineHeight: 17, color: colors.textMuted, marginTop: 4 },
  phraseRow: {
    alignItems: 'center',
    gap: spacing.sm,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: colors.border,
    paddingTop: 7,
    marginTop: 7,
  },
  phraseIndex: {
    width: 18,
    height: 18,
    borderRadius: 9,
    backgroundColor: colors.primarySoft,
    color: colors.primaryDark,
    fontSize: 10,
    fontWeight: '800',
    textAlign: 'center',
    lineHeight: 18,
    overflow: 'hidden',
  },
  phraseKo: { flex: 1, fontSize: 13.5, fontWeight: '700', color: colors.text },
  phraseUr: { flex: 1, fontSize: 12.5, color: colors.primaryDark, textAlign: 'right', writingDirection: 'rtl' },
  quizCta: { alignItems: 'center', justifyContent: 'center', gap: 7, marginTop: spacing.md },
  quizCtaText: { fontSize: 13, fontWeight: '800', color: colors.primaryDark },
  notice: { fontSize: 11, lineHeight: 18, color: colors.textFaint, marginTop: spacing.sm },
});
