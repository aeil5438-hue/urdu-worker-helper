import React, { useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

import { BackButton } from '../../components/BackButton';
import { CoupangPartners } from '../../components/CoupangPartners';
import { Chip } from '../../components/Chip';
import { Header } from '../../components/Header';
import {
  APP_GUIDE_APP_COUNT,
  APP_GUIDE_CATEGORIES,
  APP_GUIDE_INTRO,
  type AppGuideApp,
} from '../../data/appGuide';
import { useLanguage } from '../../i18n/LanguageProvider';
import { colors, radius, shadow, spacing, urduText } from '../../theme/theme';

type Props = { onBack: () => void };

/**
 * 📱 한국 생활 필수 앱 가이드
 * 5개 카테고리 · 14개 앱을 "설치·가입 조건 → 사용 방법 → 주의점 → 한국어 한마디" 순서로 안내합니다.
 */
export function AppGuideScreen({ onBack }: Props) {
  const { t, bi, isRTL } = useLanguage();
  const [categoryId, setCategoryId] = useState<'all' | string>('all');
  const [openId, setOpenId] = useState<string | null>(null);

  const categories = useMemo(
    () => (categoryId === 'all' ? APP_GUIDE_CATEGORIES : APP_GUIDE_CATEGORIES.filter((c) => c.id === categoryId)),
    [categoryId],
  );

  const textAlign = isRTL ? 'right' : 'left';
  const textDir = isRTL ? urduText : null;

  return (
    <View style={styles.screen}>
      <Header
        title={t('appGuideTitle')}
        subtitle={t('appGuideSubtitle')}
        right={<BackButton onPress={onBack} label={t('back')} />}
      />

      <ScrollView style={styles.scroll} contentContainerStyle={styles.content}>
        <View style={styles.hero}>
          <Text style={styles.heroEmoji}>📱</Text>
          <View style={styles.heroBox}>
            <Text style={[styles.heroTitle, { textAlign }, textDir]}>{t('appGuideTitle')}</Text>
            <Text style={styles.heroCount}>{t('appGuideCount', { count: APP_GUIDE_APP_COUNT })}</Text>
          </View>
        </View>

        <Text style={[styles.intro, { textAlign }, textDir]}>{bi(APP_GUIDE_INTRO)}</Text>

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={[styles.chipRow, { flexDirection: isRTL ? 'row-reverse' : 'row' }]}
        >
          <Chip label={t('all')} active={categoryId === 'all'} onPress={() => setCategoryId('all')} rtl={isRTL} />
          {APP_GUIDE_CATEGORIES.map((category) => (
            <Chip
              key={category.id}
              label={`${category.emoji} ${bi(category.title)}`}
              active={categoryId === category.id}
              onPress={() => setCategoryId(category.id)}
              rtl={isRTL}
            />
          ))}
        </ScrollView>

        {categories.map((category) => (
          <View key={category.id} style={styles.section}>
            <View style={[styles.sectionHeader, { flexDirection: isRTL ? 'row-reverse' : 'row' }]}>
              <Text style={styles.sectionEmoji}>{category.emoji}</Text>
              <View style={styles.sectionBox}>
                <Text style={[styles.sectionTitle, { textAlign }, textDir]}>{bi(category.title)}</Text>
                <Text style={[styles.sectionSub, { textAlign }, textDir]}>{bi(category.subtitle)}</Text>
              </View>
            </View>

            {category.apps.map((app) => (
              <AppCard
                key={app.id}
                app={app}
                open={openId === app.id}
                onToggle={() => setOpenId((prev) => (prev === app.id ? null : app.id))}
              />
            ))}
          </View>
        ))}

        {/* 🛒 쿠팡 파트너스 상품 — 앱 목록 맨 아래, 대가성 문구와 함께 */}
        <CoupangPartners />

        <Text style={[styles.notice, { textAlign }, textDir]}>{t('disclaimer')}</Text>
      </ScrollView>
    </View>
  );
}

function AppCard({ app, open, onToggle }: { app: AppGuideApp; open: boolean; onToggle: () => void }) {
  const { t, bi, isRTL } = useLanguage();
  const textAlign = isRTL ? 'right' : 'left';
  const textDir = isRTL ? urduText : null;

  return (
    <View style={[styles.card, open && styles.cardOpen]}>
      <Pressable
        onPress={onToggle}
        accessibilityRole="button"
        accessibilityState={{ expanded: open }}
        style={({ pressed }) => [
          styles.cardHead,
          { flexDirection: isRTL ? 'row-reverse' : 'row' },
          pressed && { opacity: 0.85 },
        ]}
      >
        <View style={styles.appEmojiBox}>
          <Text style={styles.appEmoji}>{app.emoji}</Text>
        </View>
        <View style={styles.cardHeadBox}>
          <Text style={[styles.appName, { textAlign }, textDir]}>{bi(app.name)}</Text>
          <Text style={[styles.appTagline, { textAlign }, textDir]} numberOfLines={open ? 3 : 2}>
            {bi(app.tagline)}
          </Text>
        </View>
        <View style={styles.stepPill}>
          <Text style={styles.stepPillText}>{app.steps.length}</Text>
        </View>
        <Ionicons
          name={open ? 'chevron-up' : isRTL ? 'chevron-back' : 'chevron-forward'}
          size={17}
          color={colors.textFaint}
        />
      </Pressable>

      {open ? (
        <View style={styles.body}>
          {/* 설치·가입 조건 */}
          <View style={styles.installBox}>
            <Text style={styles.installLabel}>🔑 {t('appGuideInstall')}</Text>
            <Text style={[styles.installText, { textAlign }, textDir]}>{bi(app.install)}</Text>
          </View>

          {/* 사용 방법 */}
          <Text style={[styles.blockLabel, { textAlign }, textDir]}>{t('appGuideHowTo')}</Text>
          <View style={styles.steps}>
            {app.steps.map((step, index) => (
              <View key={`${app.id}-${index}`} style={styles.step}>
                <Text style={[styles.stepTitle, { textAlign }, textDir]}>{bi(step.title)}</Text>
                <Text style={[styles.stepBody, { textAlign }, textDir]}>{bi(step.body)}</Text>
              </View>
            ))}
          </View>

          {/* 주의점 */}
          <Text style={[styles.blockLabel, { textAlign }, textDir]}>⚠️ {t('appGuideCaution')}</Text>
          <View style={styles.cautions}>
            {app.cautions.map((caution, index) => (
              <View
                key={`${app.id}-caution-${index}`}
                style={[styles.cautionRow, { flexDirection: isRTL ? 'row-reverse' : 'row' }]}
              >
                <View style={styles.cautionDot} />
                <Text style={[styles.cautionText, { textAlign }, textDir]}>{bi(caution)}</Text>
              </View>
            ))}
          </View>

          {/* 한국어 한마디 */}
          <View style={styles.phraseBox}>
            <Text style={styles.phraseLabel}>🗣️ {t('appGuidePhrase')}</Text>
            <Text style={styles.phraseKo}>{app.phrase.ko}</Text>
            <Text style={styles.phraseRoman}>{app.phrase.roman}</Text>
            <Text style={styles.phraseUr}>{app.phrase.ur}</Text>
          </View>
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  scroll: { flex: 1 },
  content: { padding: spacing.lg, paddingBottom: spacing.xxl },
  hero: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    backgroundColor: colors.primary,
    borderRadius: radius.lg,
    padding: spacing.md,
    marginBottom: spacing.md,
    ...shadow.card,
  },
  heroEmoji: { fontSize: 28 },
  heroBox: { flex: 1 },
  heroTitle: { fontSize: 15, fontWeight: '800', color: colors.white },
  heroCount: { fontSize: 11.5, fontWeight: '700', color: '#D1FAE5', marginTop: 3 },
  intro: { fontSize: 12.5, lineHeight: 20, color: colors.textMuted, marginBottom: spacing.md },
  chipRow: { paddingVertical: 2, marginBottom: spacing.xs },
  section: { marginTop: spacing.md, marginBottom: spacing.md },
  sectionHeader: { alignItems: 'center', gap: spacing.sm, marginBottom: spacing.sm, marginTop: spacing.xs },
  sectionEmoji: { fontSize: 22 },
  sectionBox: { flex: 1 },
  sectionTitle: { fontSize: 15, fontWeight: '800', color: colors.text },
  sectionSub: { fontSize: 11.5, color: colors.textFaint, marginTop: 1 },
  card: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    marginBottom: spacing.sm,
    borderWidth: 1,
    borderColor: colors.border,
    overflow: 'hidden',
  },
  cardOpen: { borderColor: colors.primarySoft },
  cardHead: { alignItems: 'center', gap: spacing.sm, padding: spacing.md },
  appEmojiBox: {
    width: 36,
    height: 36,
    borderRadius: 12,
    backgroundColor: colors.primarySoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  appEmoji: { fontSize: 19 },
  cardHeadBox: { flex: 1 },
  appName: { fontSize: 14, fontWeight: '800', color: colors.text },
  appTagline: { fontSize: 11.5, lineHeight: 17, color: colors.textMuted, marginTop: 2 },
  stepPill: {
    minWidth: 22,
    height: 20,
    paddingHorizontal: 6,
    borderRadius: radius.pill,
    backgroundColor: colors.primarySoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepPillText: { fontSize: 10.5, fontWeight: '800', color: colors.primaryDark },
  body: {
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: colors.border,
    padding: spacing.md,
    gap: spacing.sm,
  },
  installBox: {
    backgroundColor: colors.accentSoft,
    borderRadius: radius.md,
    padding: spacing.md,
    gap: 3,
  },
  installLabel: { fontSize: 10.5, fontWeight: '800', color: '#92400E' },
  installText: { fontSize: 12, lineHeight: 19, color: '#78350F' },
  blockLabel: { fontSize: 10.5, fontWeight: '800', color: colors.primaryDark, marginTop: spacing.xs },
  steps: { gap: spacing.sm },
  step: { gap: 2 },
  stepTitle: { fontSize: 12.5, fontWeight: '800', color: colors.text },
  stepBody: { fontSize: 12, lineHeight: 19, color: colors.textMuted },
  cautions: { gap: 6 },
  cautionRow: { alignItems: 'flex-start', gap: 7 },
  cautionDot: {
    width: 5,
    height: 5,
    borderRadius: 3,
    backgroundColor: colors.danger,
    marginTop: 7,
  },
  cautionText: { flex: 1, fontSize: 12, lineHeight: 19, color: colors.textMuted },
  phraseBox: {
    backgroundColor: colors.primarySoft,
    borderRadius: radius.md,
    padding: spacing.md,
    marginTop: spacing.xs,
    gap: 2,
  },
  phraseLabel: { fontSize: 10.5, fontWeight: '800', color: colors.primaryDark },
  phraseKo: { fontSize: 18, lineHeight: 26, fontWeight: '800', color: colors.text, marginTop: 4, writingDirection: 'ltr' },
  phraseRoman: { fontSize: 11, lineHeight: 17, color: colors.textFaint },
  phraseUr: { fontSize: 13, lineHeight: 21, fontWeight: '600', color: colors.primaryDark, marginTop: 3, textAlign: 'right', writingDirection: 'rtl' },
  notice: { fontSize: 11, lineHeight: 18, color: colors.textFaint, marginTop: spacing.md },
});
