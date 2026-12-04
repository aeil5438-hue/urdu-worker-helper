import React, { useEffect, useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';

import { HubGrid, HubTile } from '../components/HubGrid';
import { Header } from '../components/Header';
import { HUB_CARDS } from '../data/stages';
import { useLanguage } from '../i18n/LanguageProvider';
import { colors, spacing, urduText } from '../theme/theme';
import type { OpenRequest } from '../types/navigation';
import { WorshipScreen, type WorshipSection } from './tools/WorshipScreen';

const SECTION_BY_KEY: Record<string, Exclude<WorshipSection, 'all'>> = {
  halal: 'halal',
  mosque: 'mosque',
  prayer: 'prayer',
  clinic: 'clinic',
};

type Props = { request?: OpenRequest };

/**
 * 🕌 할랄·주변 탭
 * 2열 카드 4개(할랄 식당 · 모스크 · 예배시간 · 무료진료소) → 카드를 누르면 그 항목만 집중해서 봅니다.
 */
export function LifeScreen({ request }: Props) {
  const { t, isRTL } = useLanguage();
  const [section, setSection] = useState<'hub' | Exclude<WorshipSection, 'all'>>('hub');

  useEffect(() => {
    if (!request || request.tab !== 'life') return;
    const next = SECTION_BY_KEY[request.key];
    if (next) setSection(next);
  }, [request]);

  if (section !== 'hub') {
    return <WorshipScreen section={section} onBack={() => setSection('hub')} />;
  }

  const textAlign = isRTL ? 'right' : 'left';
  const textDir = isRTL ? urduText : null;

  return (
    <View style={styles.screen}>
      <Header title={t('hubLifeTitle')} subtitle={t('appName')} />

      <ScrollView style={styles.scroll} contentContainerStyle={styles.content}>
        <Text style={[styles.intro, { textAlign }, textDir]}>{t('hubLifeSub')}</Text>

        <HubGrid>
          {HUB_CARDS.life.map((card) => (
            <HubTile
              key={card.key}
              card={card}
              onPress={() => {
                const next = SECTION_BY_KEY[card.key];
                if (next) setSection(next);
              }}
            />
          ))}
        </HubGrid>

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
  notice: { fontSize: 11, lineHeight: 18, color: colors.textFaint, marginTop: spacing.sm },
});
