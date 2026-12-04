import React, { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

import { BackButton } from '../../components/BackButton';
import { Header } from '../../components/Header';
import { LIVING_TOPICS } from '../../data/livingGuide';
import { useLanguage } from '../../i18n/LanguageProvider';
import { colors, radius, shadow, spacing, urduText } from '../../theme/theme';

type Props = { onBack: () => void; onOpenAppGuide?: () => void };

/**
 * 🚌 한국 생활 실전 가이드
 * 교통카드 · ATM · 택배 · 약국/병원 · KTX/고속버스 5개 주제를 단계별로 안내합니다.
 * 맨 위에서 📱 한국 생활 필수 앱 가이드(5개 카테고리·14개 앱)로 이동할 수 있습니다.
 */
export function LivingGuideScreen({ onBack, onOpenAppGuide }: Props) {
  const { t, bi, isRTL } = useLanguage();
  const [openId, setOpenId] = useState<string | null>(LIVING_TOPICS[0]?.id ?? null);

  const textAlign = isRTL ? 'right' : 'left';
  const textDir = isRTL ? urduText : null;

  return (
    <View style={styles.screen}>
      <Header
        title={t('livingTitle')}
        subtitle={t('appName')}
        right={<BackButton onPress={onBack} label={t('back')} />}
      />

      <ScrollView style={styles.scroll} contentContainerStyle={styles.content}>
        {onOpenAppGuide ? (
          <Pressable
            onPress={onOpenAppGuide}
            accessibilityRole="button"
            style={({ pressed }) => [
              styles.appLink,
              { flexDirection: isRTL ? 'row-reverse' : 'row' },
              pressed && { opacity: 0.9 },
            ]}
          >
            <Text style={styles.appLinkEmoji}>📱</Text>
            <View style={styles.appLinkBox}>
              <Text style={[styles.appLinkTitle, { textAlign }, textDir]}>{t('appGuideTitle')}</Text>
              <Text style={[styles.appLinkDesc, { textAlign }, textDir]}>{t('appGuideDesc')}</Text>
            </View>
            <Ionicons name={isRTL ? 'chevron-back' : 'chevron-forward'} size={17} color={colors.primaryDark} />
          </Pressable>
        ) : null}

        <Text style={[styles.intro, { textAlign }, textDir]}>{t('livingIntro')}</Text>

        {LIVING_TOPICS.map((topic) => {
          const open = openId === topic.id;
          return (
            <View key={topic.id} style={styles.card}>
              <Pressable
                onPress={() => setOpenId((prev) => (prev === topic.id ? null : topic.id))}
                accessibilityRole="button"
                style={({ pressed }) => [
                  styles.cardHead,
                  { flexDirection: isRTL ? 'row-reverse' : 'row' },
                  pressed && { opacity: 0.85 },
                ]}
              >
                <Text style={styles.emoji}>{topic.emoji}</Text>
                <View style={styles.headBox}>
                  <Text style={[styles.title, { textAlign }, textDir]}>{bi(topic.title)}</Text>
                  <Text style={[styles.subtitle, { textAlign }, textDir]}>{bi(topic.subtitle)}</Text>
                  <Text style={[styles.stepCount, { textAlign }]}>
                    {t('livingSteps', { count: topic.steps.length })}
                  </Text>
                </View>
                <Ionicons
                  name={open ? 'chevron-up' : isRTL ? 'chevron-back' : 'chevron-forward'}
                  size={18}
                  color={colors.textFaint}
                />
              </Pressable>

              {open ? (
                <View style={styles.body}>
                  {topic.steps.map((step, index) => (
                    <View key={`${topic.id}-${index}`} style={styles.step}>
                      <Text style={[styles.stepTitle, { textAlign }, textDir]}>{bi(step.title)}</Text>
                      <Text style={[styles.stepBody, { textAlign }, textDir]}>{bi(step.body)}</Text>
                    </View>
                  ))}

                  <View style={styles.phraseBox}>
                    <Text style={styles.phraseLabel}>{t('livingPhrase')}</Text>
                    <Text style={styles.phraseKo}>{topic.phrase.ko}</Text>
                    <Text style={styles.phraseRoman}>{topic.phrase.roman}</Text>
                    <Text style={styles.phraseUr}>{topic.phrase.ur}</Text>
                  </View>
                </View>
              ) : null}
            </View>
          );
        })}

        <Text style={[styles.notice, { textAlign }, textDir]}>{t('disclaimer')}</Text>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  scroll: { flex: 1 },
  content: { padding: spacing.lg, paddingBottom: spacing.xxl },
  appLink: {
    alignItems: 'center',
    gap: spacing.sm,
    backgroundColor: colors.primarySoft,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.primary,
    padding: spacing.md,
    marginBottom: spacing.md,
  },
  appLinkEmoji: { fontSize: 24 },
  appLinkBox: { flex: 1 },
  appLinkTitle: { fontSize: 14, fontWeight: '800', color: colors.primaryDark },
  appLinkDesc: { fontSize: 11.5, lineHeight: 17, color: colors.textMuted, marginTop: 2 },
  intro: { fontSize: 12.5, lineHeight: 20, color: colors.textMuted, marginBottom: spacing.md },
  card: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    marginBottom: spacing.sm,
    borderWidth: 1,
    borderColor: colors.border,
    ...shadow.card,
  },
  cardHead: { alignItems: 'center', gap: spacing.sm, padding: spacing.md },
  emoji: { fontSize: 24 },
  headBox: { flex: 1 },
  title: { fontSize: 14.5, fontWeight: '800', color: colors.text },
  subtitle: { fontSize: 11.5, lineHeight: 17, color: colors.textMuted, marginTop: 2 },
  stepCount: { fontSize: 10.5, fontWeight: '700', color: colors.primary, marginTop: 4 },
  body: {
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: colors.border,
    padding: spacing.md,
    gap: spacing.md,
  },
  step: { gap: 3 },
  stepTitle: { fontSize: 13, fontWeight: '800', color: colors.primaryDark },
  stepBody: { fontSize: 12, lineHeight: 19, color: colors.textMuted },
  phraseBox: {
    backgroundColor: colors.primarySoft,
    borderRadius: radius.md,
    padding: spacing.md,
    marginTop: spacing.xs,
  },
  phraseLabel: { fontSize: 10.5, fontWeight: '800', color: colors.primaryDark },
  phraseKo: { fontSize: 18, fontWeight: '800', color: colors.text, marginTop: 4, writingDirection: 'ltr' },
  phraseRoman: { fontSize: 11, color: colors.textFaint, marginTop: 2 },
  phraseUr: { fontSize: 13, fontWeight: '600', color: colors.primaryDark, marginTop: 3, textAlign: 'right', writingDirection: 'rtl' },
  notice: { fontSize: 11, lineHeight: 18, color: colors.textFaint, marginTop: spacing.md },
});
