import React, { useEffect, useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';

import { HubGrid, HubTile } from '../../components/HubGrid';
import { Header } from '../../components/Header';
import { HUB_CARDS } from '../../data/stages';
import { useLanguage } from '../../i18n/LanguageProvider';
import { colors, spacing, urduText } from '../../theme/theme';
import type { OpenRequest } from '../../types/navigation';
import { GuidesScreen } from '../GuidesScreen';
import { ChecklistScreen } from './ChecklistScreen';
import { AppGuideScreen } from '../tools/AppGuideScreen';
import { CargoScreen } from '../tools/CargoScreen';
import { LivingGuideScreen } from '../tools/LivingGuideScreen';
import { QuizScreen } from '../tools/QuizScreen';
import { SpeakScreen } from '../tools/SpeakScreen';

type LearnView = 'home' | 'apps' | 'living' | 'speak' | 'quiz' | 'warnings' | 'checklist' | 'cargo';

const VIEW_BY_KEY: Record<string, LearnView> = {
  apps: 'apps',
  living: 'living',
  speak: 'speak',
  quiz: 'quiz',
  warnings: 'warnings',
  checklist: 'checklist',
  cargo: 'cargo',
};

type Props = { request?: OpenRequest };

/**
 * 📚 생활·한국어 탭
 * 2열 카드 7개(필수 앱 · 생활 가이드 · 소리 카드 · 퀴즈 · 주의사항 · 체크리스트 · 국제택배)를
 * 먼저 보여 주고, 카드를 누르면 그 기능만 집중해서 봅니다.
 */
export function LearnScreen({ request }: Props) {
  const { t, isRTL } = useLanguage();
  const [view, setView] = useState<LearnView>('home');

  useEffect(() => {
    if (!request || request.tab !== 'learn') return;
    const next = VIEW_BY_KEY[request.key];
    if (next) setView(next);
  }, [request]);

  const back = () => setView('home');

  if (view === 'quiz') return <QuizScreen onBack={back} />;
  if (view === 'warnings') return <GuidesScreen onBack={back} />;
  if (view === 'checklist') return <ChecklistScreen onBack={back} />;
  if (view === 'speak') return <SpeakScreen onBack={back} />;
  if (view === 'living')
    return <LivingGuideScreen onBack={back} onOpenAppGuide={() => setView('apps')} />;
  if (view === 'apps') return <AppGuideScreen onBack={back} />;
  if (view === 'cargo') return <CargoScreen onBack={back} />;

  const textAlign = isRTL ? 'right' : 'left';
  const textDir = isRTL ? urduText : null;

  return (
    <View style={styles.screen}>
      <Header title={t('hubLearnTitle')} subtitle={t('appName')} />

      <ScrollView style={styles.scroll} contentContainerStyle={styles.content}>
        <Text style={[styles.intro, { textAlign }, textDir]}>{t('hubLearnSub')}</Text>

        <HubGrid>
          {HUB_CARDS.learn.map((card, index) => (
            <HubTile
              key={card.key}
              card={card}
              wide={index === HUB_CARDS.learn.length - 1 && HUB_CARDS.learn.length % 2 === 1}
              onPress={() => setView(VIEW_BY_KEY[card.key] ?? 'home')}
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
