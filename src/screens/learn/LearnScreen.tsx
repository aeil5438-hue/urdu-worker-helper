import React, { useEffect, useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';

import { CoupangPartners } from '../../components/CoupangPartners';
import { Header } from '../../components/Header';
import { HubGrid, HubTile } from '../../components/HubGrid';
import { PartnerSection } from '../../components/PartnerSection';
import { HUB_CARDS, LEARN_SECTIONS } from '../../data/stages';
import { useLanguage } from '../../i18n/LanguageProvider';
import { colors, radius, spacing, urduText } from '../../theme/theme';
import type { OpenRequest } from '../../types/navigation';
import { AppGuideScreen } from '../tools/AppGuideScreen';
import { CargoScreen } from '../tools/CargoScreen';
import { HousingBoardScreen } from '../tools/HousingBoardScreen';
import { LivingGuideScreen } from '../tools/LivingGuideScreen';
import { QuizScreen } from '../tools/QuizScreen';
import { RemittanceScreen } from '../tools/RemittanceScreen';
import { SpeakScreen } from '../tools/SpeakScreen';
import { VisaScreen } from '../tools/VisaScreen';

type LearnView =
  | 'home'
  | 'apps'
  | 'living'
  | 'speak'
  | 'quiz'
  | 'cargo'
  | 'housing'
  | 'visa'
  | 'remit'
  | 'goods';

const VIEW_BY_KEY: Record<string, LearnView> = {
  apps: 'apps',
  living: 'living',
  speak: 'speak',
  quiz: 'quiz',
  cargo: 'cargo',
  housing: 'housing',
  visa: 'visa',
  remit: 'remit',
  goods: 'goods',
};

type Props = { request?: OpenRequest };

/**
 * 🧭 생활 탭 — 구간 허브
 * ① 한국어 ② 교통·택배 ③ 주거·통신·송금 ④ 생활용품 [광고/제휴]
 * 공익 정보와 광고·제휴 링크를 구간으로 분리해 보여 줍니다.
 */
export function LearnScreen({ request }: Props) {
  const { t, bi, isRTL } = useLanguage();
  const [view, setView] = useState<LearnView>('home');

  useEffect(() => {
    if (!request || request.tab !== 'learn') return;
    const next = VIEW_BY_KEY[request.key];
    if (next) setView(next);
  }, [request]);

  const back = () => setView('home');

  if (view === 'quiz') return <QuizScreen onBack={back} />;
  if (view === 'speak') return <SpeakScreen onBack={back} />;
  if (view === 'living') return <LivingGuideScreen onBack={back} onOpenAppGuide={() => setView('apps')} />;
  if (view === 'apps') return <AppGuideScreen onBack={back} />;
  if (view === 'cargo') return <CargoScreen onBack={back} />;
  if (view === 'housing') return <HousingBoardScreen onBack={back} />;
  if (view === 'visa') return <VisaScreen onBack={back} />;
  if (view === 'remit') return <RemittanceScreen onBack={back} />;

  if (view === 'goods') {
    return (
      <View style={styles.screen}>
        <Header title={isRTL ? 'گھریلو سامان' : '생활용품'} subtitle={t('appName')} />
        <ScrollView style={styles.scroll} contentContainerStyle={styles.content}>
          <View style={styles.adCard}>
            <View style={[styles.adHead, { flexDirection: isRTL ? 'row-reverse' : 'row' }]}>
              <Text style={styles.adTitle}>{`🛒 ${isRTL ? 'گھریلو سامان اور شراکت' : '생활용품·송금·유심 제휴'}`}</Text>
              <Text style={styles.adBadge}>{t('adBadge')}</Text>
            </View>
            <Text style={styles.adIntro}>{t('goodsIntro')}</Text>
          </View>
          <PartnerSection />
          <CoupangPartners />
        </ScrollView>
      </View>
    );
  }

  const textAlign = isRTL ? 'right' : 'left';
  const textDir = isRTL ? urduText : null;

  return (
    <View style={styles.screen}>
      <Header title={t('hubLearnTitle')} subtitle={t('appName')} />

      <ScrollView style={styles.scroll} contentContainerStyle={styles.content}>
        <Text style={[styles.intro, { textAlign }, textDir]}>{t('hubLearnSub')}</Text>

        {LEARN_SECTIONS.map((section) => {
          const cards = HUB_CARDS.learn.filter((card) => card.section === section.id);
          if (cards.length === 0) return null;
          return (
            <View key={section.id} style={[styles.section, section.id === 'goods' && styles.sectionGoods]}>
              <View style={[styles.sectionHead, { flexDirection: isRTL ? 'row-reverse' : 'row' }]}>
                <Text style={styles.sectionEmoji}>{section.emoji}</Text>
                <Text style={[styles.sectionName, { textAlign }, textDir]}>{bi(section.title)}</Text>
                {section.ad ? <Text style={styles.adBadgeSmall}>{t('adBadge')}</Text> : null}
                <Text style={styles.sectionCount}>{cards.length}</Text>
                <View style={styles.sectionLine} />
              </View>
              {section.ad ? (
                <Text style={[styles.sectionNote, { textAlign }, textDir]}>{t('goodsNote')}</Text>
              ) : null}
              <HubGrid>
                {cards.map((card) => (
                  <HubTile
                    key={card.key}
                    card={card}
                    wide={section.id === 'korean'}
                    onPress={() => setView(VIEW_BY_KEY[card.key] ?? 'home')}
                  />
                ))}
              </HubGrid>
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
  intro: { fontSize: 11.5, lineHeight: 18, color: colors.textMuted, marginBottom: spacing.md },
  notice: { fontSize: 11, lineHeight: 18, color: colors.textFaint, marginTop: spacing.sm },

  section: { marginBottom: spacing.md },
  sectionGoods: { borderTopWidth: 1, borderTopColor: colors.border, paddingTop: spacing.md },
  sectionHead: { alignItems: 'center', gap: 6, marginBottom: spacing.sm },
  sectionEmoji: { fontSize: 15 },
  sectionName: { fontSize: 13.5, fontWeight: '900', color: colors.text },
  sectionCount: {
    fontSize: 9.5,
    fontWeight: '800',
    color: colors.primaryDark,
    backgroundColor: colors.primarySoft,
    borderRadius: radius.pill,
    paddingHorizontal: 7,
    paddingVertical: 1,
    overflow: 'hidden',
  },
  sectionLine: { flex: 1, height: 1, backgroundColor: colors.border, minWidth: 8 },
  sectionNote: { fontSize: 10.5, lineHeight: 15, color: colors.textMuted, marginTop: -4, marginBottom: spacing.sm },
  adBadgeSmall: {
    fontSize: 9,
    fontWeight: '800',
    color: '#92400E',
    backgroundColor: '#FEF3C7',
    borderWidth: 1,
    borderStyle: 'dashed',
    borderColor: '#F59E0B',
    borderRadius: radius.pill,
    paddingHorizontal: 6,
    paddingVertical: 1,
    overflow: 'hidden',
  },

  adCard: {
    backgroundColor: '#FFFBEB',
    borderWidth: 1,
    borderStyle: 'dashed',
    borderColor: '#F59E0B',
    borderRadius: radius.md,
    padding: spacing.md,
    marginBottom: spacing.md,
  },
  adHead: { alignItems: 'center', justifyContent: 'space-between', gap: spacing.sm },
  adTitle: { flex: 1, fontSize: 12.5, fontWeight: '800', color: '#92400E' },
  adBadge: {
    fontSize: 9.5,
    fontWeight: '800',
    color: '#92400E',
    backgroundColor: '#FEF3C7',
    borderRadius: radius.pill,
    paddingHorizontal: 7,
    paddingVertical: 2,
    overflow: 'hidden',
  },
  adIntro: { fontSize: 10.5, lineHeight: 16, color: '#92400E', marginTop: 5 },
});
