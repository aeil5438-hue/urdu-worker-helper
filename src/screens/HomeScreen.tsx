import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

import { BadgeStrip } from '../components/BadgeStrip';
import { Header } from '../components/Header';
import { HubGrid, HubTile } from '../components/HubGrid';
import { SearchBox } from '../components/SearchBox';
import { VisitorBadge } from '../components/VisitorBadge';
import { CHECKLIST_GROUPS } from '../data/checklist';
import {
  HUB_CARDS,
  STAGES,
  cardsForStage,
  hubCard,
  stageById,
  type AppTab,
  type StageFilter,
  type StageId,
} from '../data/stages';
import { useOnlineStatus } from '../hooks/useOnlineStatus';
import { useLanguage } from '../i18n/LanguageProvider';
import type { OpenRequest } from '../types/navigation';
import { loadChecklist, saveChecklist, type CheckedMap } from '../services/checklist';
import {
  loadFavorites,
  loadRecent,
  pushRecent,
  toggleFavorite,
  type CardRef,
} from '../services/favorites';
import { loadStage, saveStage } from '../services/stage';
import type { SearchResult } from '../services/search';
import { colors, radius, shadow, spacing, urduText } from '../theme/theme';
import { placeCall } from '../utils/call';
import { ChatScreen } from './ChatScreen';
import { ChecklistScreen } from './learn/ChecklistScreen';

type HomeView = 'hub' | 'checklist' | 'chat';

const HUB_TAB_ORDER: AppTab[] = ['pay', 'learn', 'life', 'safety'];

const TAB_LABEL_KEY: Record<AppTab, 'tabPay' | 'tabLearn' | 'tabLife' | 'tabSafety' | 'tabHome'> = {
  home: 'tabHome',
  pay: 'tabPay',
  learn: 'tabLearn',
  life: 'tabLife',
  safety: 'tabSafety',
};

type Props = {
  /** 홈 탭이 보일 때마다 최신 체크 상태를 다시 읽습니다 */
  active: boolean;
  /** 다른 화면으로 이동 */
  onOpen: (tab: AppTab, key: string) => void;
  /** 홈 안의 상세 화면(체크리스트·AI 질문)을 열어 달라는 요청 */
  request?: OpenRequest;
};

/**
 * 🏠 홈 — 통합 검색 · 단계별 카드 필터 · 즐겨찾기
 * 4단계(입국 준비 → 입국 첫 주 → 근무·월급 → 생활·비자) 중 고른 단계의 카드만
 * 탭별로 묶어 보여 주고, 체크리스트·AI 질문은 홈 안에서 엽니다.
 */
export function HomeScreen({ active, onOpen, request }: Props) {
  const { t, bi, isRTL, lang } = useLanguage();
  const online = useOnlineStatus();
  const [view, setView] = useState<HomeView>('hub');
  const [filter, setFilter] = useState<StageFilter>(STAGES[0].id);
  const [checked, setChecked] = useState<CheckedMap>({});
  const [favorites, setFavorites] = useState<CardRef[]>([]);
  const [recent, setRecent] = useState<CardRef[]>([]);
  const [chatQuestion, setChatQuestion] = useState<string | null>(null);

  useEffect(() => {
    if (!active) return;
    let mounted = true;
    Promise.all([loadStage(), loadChecklist(), loadFavorites(), loadRecent()]).then(
      ([stage, map, favs, recents]) => {
        if (!mounted) return;
        setFilter(stage);
        setChecked(map);
        setFavorites(favs);
        setRecent(recents);
      },
    );
    return () => {
      mounted = false;
    };
  }, [active]);

  useEffect(() => {
    if (!request || request.tab !== 'home') return;
    if (request.key === 'checklist') setView('checklist');
    if (request.key === 'chat') setView('chat');
  }, [request]);

  const stage = filter === 'all' ? null : stageById(filter);
  const group = useMemo(
    () =>
      stage
        ? CHECKLIST_GROUPS.find((item) => item.id === stage.group) ?? CHECKLIST_GROUPS[0]
        : null,
    [stage],
  );

  const stageCount = useMemo(() => {
    if (!group) return { done: 0, total: 0 };
    const done = group.items.filter((item) => checked[item.id]).length;
    return { done, total: group.items.length };
  }, [checked, group]);

  const overall = useMemo(() => {
    let done = 0;
    let total = 0;
    CHECKLIST_GROUPS.forEach((item) => {
      total += item.items.length;
      done += item.items.filter((row) => checked[row.id]).length;
    });
    return { done, total };
  }, [checked]);

  const pickStage = useCallback((id: StageFilter) => {
    setFilter(id);
    if (id !== 'all') saveStage(id);
  }, []);

  const toggle = useCallback((id: string) => {
    setChecked((prev) => {
      const next = { ...prev, [id]: !prev[id] };
      saveChecklist(next);
      return next;
    });
  }, []);

  const byTab = useCallback(
    (tab: AppTab) => cardsForStage(filter).filter((item) => item.tab === tab),
    [filter],
  );

  const isFavorite = useCallback(
    (ref: CardRef) => favorites.some((item) => item.tab === ref.tab && item.key === ref.key),
    [favorites],
  );

  const onToggleFavorite = useCallback((ref: CardRef) => {
    toggleFavorite(ref).then(setFavorites).catch(() => undefined);
  }, []);

  const openCard = useCallback(
    (tab: AppTab, key: string) => {
      pushRecent({ tab, key }).then(setRecent).catch(() => undefined);
      if (tab === 'home') {
        if (key === 'checklist') setView('checklist');
        if (key === 'chat') setView('chat');
        return;
      }
      onOpen(tab, key);
    },
    [onOpen],
  );

  const askAi = useCallback((question?: string) => {
    setChatQuestion(question ?? null);
    setView('chat');
  }, []);

  const handleSearchPick = useCallback(
    (result: SearchResult) => {
      if (result.kind === 'card') {
        openCard(result.tab, result.key);
        return;
      }
      if (result.kind === 'tel') {
        placeCall(result.number, {
          title: t('callConfirmTitle'),
          body: t('callConfirmBody', { name: bi(result.title), number: result.number }),
          cancel: t('cancel'),
          confirm: t('call'),
          failure: t('callFailed', { number: result.number }),
        });
        return;
      }
      if (result.kind === 'faq') {
        askAi(result.title[lang]);
        return;
      }
      if (result.kind === 'guide') {
        onOpen('pay', 'warnings');
        return;
      }
      onOpen('learn', 'speak');
    },
    [askAi, bi, lang, onOpen, openCard, t],
  );

  const textAlign = isRTL ? 'right' : 'left';
  const textDir = isRTL ? urduText : null;
  const stagePercent = stageCount.total ? Math.round((stageCount.done / stageCount.total) * 100) : 0;
  const overallPercent = overall.total ? Math.round((overall.done / overall.total) * 100) : 0;

  const favoriteItems = useMemo(
    () =>
      favorites
        .map((ref) => ({ ref, card: hubCard(ref.tab, ref.key) }))
        .filter((item): item is { ref: CardRef; card: NonNullable<ReturnType<typeof hubCard>> } =>
          !!item.card,
        ),
    [favorites],
  );

  const recentItems = useMemo(
    () =>
      recent
        .map((ref) => ({ ref, card: hubCard(ref.tab, ref.key) }))
        .filter((item): item is { ref: CardRef; card: NonNullable<ReturnType<typeof hubCard>> } =>
          !!item.card,
        )
        .slice(0, 5),
    [recent],
  );

  if (view === 'checklist') {
    return <ChecklistScreen onBack={() => setView('hub')} />;
  }

  return (
    <View style={styles.screen}>
      <Header title={t('homeTitle')} subtitle={t('appName')} />

      <View style={[styles.fill, view !== 'chat' && styles.hidden]}>
        <ChatScreen
          onBack={() => setView('hub')}
          initialQuestion={chatQuestion}
          onQuestionSent={() => setChatQuestion(null)}
        />
      </View>

      {view === 'hub' ? (
        <ScrollView style={styles.scroll} contentContainerStyle={styles.content}>
          <SearchBox onPick={handleSearchPick} onAskAi={() => askAi()} />

          {!online ? (
            <View style={styles.offlineStrip}>
              <Text style={styles.offlineText}>{`📴 ${t('offlineBanner')}`}</Text>
            </View>
          ) : null}

          {/* 내 단계 — 카드 필터 */}
          <View style={styles.hero}>
            <View style={[styles.heroTop, { flexDirection: isRTL ? 'row-reverse' : 'row' }]}>
              <View style={styles.heroTextBox}>
                <Text style={[styles.kicker, { textAlign }, textDir]}>{t('homeStageHint')}</Text>
                <Text style={[styles.heroTitle, { textAlign }, textDir]}>
                  {stage ? `${stage.emoji} ${bi(stage.title)}` : t('homeStageAllCards')}
                </Text>
              </View>
              <Text style={styles.stepPill}>
                {stage ? `${STAGES.findIndex((item) => item.id === stage.id) + 1} / ${STAGES.length}` : 'ALL'}
              </Text>
            </View>

            <View style={[styles.chipRow, { flexDirection: isRTL ? 'row-reverse' : 'row' }]}>
              {STAGES.map((item) => {
                const on = item.id === filter;
                return (
                  <Pressable
                    key={item.id}
                    onPress={() => pickStage(item.id)}
                    accessibilityRole="button"
                    accessibilityState={{ selected: on }}
                    style={({ pressed }) => [
                      styles.chip,
                      on && styles.chipOn,
                      pressed && { opacity: 0.85 },
                    ]}
                  >
                    <Text style={styles.chipEmoji}>{item.emoji}</Text>
                    <Text style={[styles.chipText, on && styles.chipTextOn]} numberOfLines={1}>
                      {bi(item.chip)}
                    </Text>
                  </Pressable>
                );
              })}
              <Pressable
                onPress={() => pickStage('all')}
                accessibilityRole="button"
                accessibilityState={{ selected: filter === 'all' }}
                style={({ pressed }) => [
                  styles.chip,
                  styles.allChip,
                  filter === 'all' && styles.chipOn,
                  pressed && { opacity: 0.85 },
                ]}
              >
                <Text style={styles.chipEmoji}>📚</Text>
                <Text style={[styles.chipText, filter === 'all' && styles.chipTextOn]} numberOfLines={1}>
                  {t('homeStageAll')}
                </Text>
              </Pressable>
            </View>

            <Text style={[styles.stageHint, { textAlign }, textDir]}>
              {filter === 'all' ? t('homeStageAllHint') : t('homeStageFilterHint')}
            </Text>
          </View>

          {/* 고른 단계의 카드 — 탭별로 묶어서 */}
          {HUB_TAB_ORDER.map((tab) => {
            const items = byTab(tab);
            if (items.length === 0) return null;
            return (
              <View key={tab} style={styles.sectionBlock}>
                <View style={[styles.sectionHead, { flexDirection: isRTL ? 'row-reverse' : 'row' }]}>
                  <Text style={[styles.sectionName, { textAlign }, textDir]}>{t(TAB_LABEL_KEY[tab])}</Text>
                  <Text style={styles.sectionCount}>{items.length}</Text>
                  <View style={styles.sectionLine} />
                </View>
                <HubGrid>
                  {items.map(({ card }) => {
                    const ref = { tab, key: card.key };
                    return (
                      <HubTile
                        key={`${tab}-${card.key}`}
                        card={card}
                        favorite={isFavorite(ref)}
                        onToggleFavorite={() => onToggleFavorite(ref)}
                        onPress={() => openCard(tab, card.key)}
                      />
                    );
                  })}
                </HubGrid>
              </View>
            );
          })}

          {/* 홈 전용 카드 (체크리스트 · AI 질문) */}
          <View style={styles.sectionBlock}>
            <View style={[styles.sectionHead, { flexDirection: isRTL ? 'row-reverse' : 'row' }]}>
              <Text style={[styles.sectionName, { textAlign }, textDir]}>{t('tabHome')}</Text>
              <View style={styles.sectionLine} />
            </View>
            <HubGrid>
              {HUB_CARDS.home.map((card) => {
                const ref = { tab: 'home' as AppTab, key: card.key };
                return (
                  <HubTile
                    key={card.key}
                    card={card}
                    favorite={isFavorite(ref)}
                    onToggleFavorite={() => onToggleFavorite(ref)}
                    onPress={() => openCard('home', card.key)}
                  />
                );
              })}
            </HubGrid>
          </View>

          {/* 지금 할 일 */}
          {group ? (
            <View style={styles.card}>
              <View style={[styles.cardHead, { flexDirection: isRTL ? 'row-reverse' : 'row' }]}>
                <Text style={styles.cardTitle}>{`✅ ${t('homeTodo')}`}</Text>
                <Text style={styles.countPill}>{`${stageCount.done}/${stageCount.total}`}</Text>
              </View>
              <Text style={[styles.helper, { textAlign }, textDir]}>{bi(group.caption)}</Text>
              <View style={styles.barBg}>
                <View style={[styles.barFill, { width: `${stagePercent}%` }]} />
              </View>

              <View style={styles.todoList}>
                {group.items.map((item) => {
                  const done = !!checked[item.id];
                  return (
                    <Pressable
                      key={item.id}
                      onPress={() => toggle(item.id)}
                      accessibilityRole="checkbox"
                      accessibilityState={{ checked: done }}
                      style={[styles.todoRow, { flexDirection: isRTL ? 'row-reverse' : 'row' }]}
                    >
                      <View style={[styles.checkBox, done && styles.checkBoxOn]}>
                        {done ? <Ionicons name="checkmark" size={13} color={colors.white} /> : null}
                      </View>
                      <Text style={[styles.todoText, done && styles.todoTextDone, { textAlign }, textDir]}>
                        {bi(item.text)}
                      </Text>
                    </Pressable>
                  );
                })}
              </View>

              {stageCount.done === stageCount.total ? (
                <Text style={[styles.doneNote, { textAlign }, textDir]}>{t('homeStageDone')}</Text>
              ) : null}

              <Pressable
                onPress={() => setView('checklist')}
                accessibilityRole="button"
                style={({ pressed }) => [styles.moreButton, pressed && { opacity: 0.85 }]}
              >
                <Text style={styles.moreText}>{t('homeViewAll')}</Text>
                <Ionicons name={isRTL ? 'chevron-back' : 'chevron-forward'} size={15} color={colors.primaryDark} />
              </Pressable>
            </View>
          ) : null}

          {/* 즐겨찾기 · 최근 본 카드 */}
          {favoriteItems.length > 0 ? (
            <View style={styles.sectionBlock}>
              <View style={[styles.sectionHead, { flexDirection: isRTL ? 'row-reverse' : 'row' }]}>
                <Text style={styles.sectionName}>{`⭐ ${t('homeFavorites')}`}</Text>
                <Text style={styles.sectionCount}>{favoriteItems.length}</Text>
                <View style={styles.sectionLine} />
              </View>
              <View style={[styles.favRow, { flexDirection: isRTL ? 'row-reverse' : 'row' }]}>
                {favoriteItems.map(({ ref, card }) => (
                  <Pressable
                    key={`fav-${ref.tab}-${ref.key}`}
                    onPress={() => openCard(ref.tab, ref.key)}
                    accessibilityRole="button"
                    style={({ pressed }) => [styles.favChip, pressed && { opacity: 0.85 }]}
                  >
                    <Text style={styles.favEmoji}>{card.emoji}</Text>
                    <Text style={styles.favText} numberOfLines={1}>
                      {bi(card.title)}
                    </Text>
                  </Pressable>
                ))}
              </View>
            </View>
          ) : null}

          {recentItems.length > 0 ? (
            <View style={styles.sectionBlock}>
              <View style={[styles.sectionHead, { flexDirection: isRTL ? 'row-reverse' : 'row' }]}>
                <Text style={styles.sectionName}>{`🕘 ${t('homeRecent')}`}</Text>
                <View style={styles.sectionLine} />
              </View>
              <View style={[styles.favRow, { flexDirection: isRTL ? 'row-reverse' : 'row' }]}>
                {recentItems.map(({ ref, card }) => (
                  <Pressable
                    key={`recent-${ref.tab}-${ref.key}`}
                    onPress={() => openCard(ref.tab, ref.key)}
                    accessibilityRole="button"
                    style={({ pressed }) => [styles.favChip, pressed && { opacity: 0.85 }]}
                  >
                    <Text style={styles.favEmoji}>{card.emoji}</Text>
                    <Text style={styles.favText} numberOfLines={1}>
                      {bi(card.title)}
                    </Text>
                  </Pressable>
                ))}
              </View>
            </View>
          ) : null}

          {/* 전체 여정 진행률 */}
          <View style={styles.card}>
            <View style={[styles.cardHead, { flexDirection: isRTL ? 'row-reverse' : 'row' }]}>
              <Text style={styles.cardTitle}>{`🧭 ${t('homeJourney')}`}</Text>
              <Text style={styles.countPill}>{`${overall.done}/${overall.total} · ${overallPercent}%`}</Text>
            </View>
            <View style={styles.barBg}>
              <View style={[styles.barFill, { width: `${overallPercent}%` }]} />
            </View>

            {STAGES.map((item) => {
              const grp = CHECKLIST_GROUPS.find((row) => row.id === item.group) ?? CHECKLIST_GROUPS[0];
              const done = grp.items.filter((row) => checked[row.id]).length;
              const percent = grp.items.length ? Math.round((done / grp.items.length) * 100) : 0;
              const on = item.id === filter;
              return (
                <Pressable
                  key={item.id}
                  onPress={() => pickStage(item.id)}
                  accessibilityRole="button"
                  style={({ pressed }) => [
                    styles.journeyRow,
                    on && styles.journeyRowOn,
                    { flexDirection: isRTL ? 'row-reverse' : 'row' },
                    pressed && { opacity: 0.85 },
                  ]}
                >
                  <Text style={styles.journeyEmoji}>{item.emoji}</Text>
                  <View style={styles.journeyBox}>
                    <Text style={[styles.journeyName, { textAlign }, textDir]} numberOfLines={1}>
                      {bi(item.chip)}
                    </Text>
                    <View style={styles.journeyBarBg}>
                      <View style={[styles.journeyBarFill, { width: `${percent}%` }]} />
                    </View>
                  </View>
                  <Text style={styles.journeyCount}>{`${done}/${grp.items.length}`}</Text>
                </Pressable>
              );
            })}
          </View>

          <BadgeStrip showShare />
          <VisitorBadge />

          <Text style={[styles.notice, { textAlign }, textDir]}>{t('disclaimer')}</Text>
        </ScrollView>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  fill: { flex: 1 },
  hidden: { display: 'none' },
  scroll: { flex: 1 },
  content: { padding: spacing.lg, paddingBottom: spacing.xxl },

  hero: {
    backgroundColor: colors.primaryDark,
    borderRadius: radius.xl,
    padding: spacing.lg,
    marginBottom: spacing.md,
    ...shadow.card,
  },
  heroTop: { alignItems: 'flex-start', justifyContent: 'space-between', gap: spacing.sm },
  heroTextBox: { flex: 1 },
  kicker: { fontSize: 10.5, fontWeight: '800', color: 'rgba(255,255,255,0.72)', letterSpacing: 0.3 },
  heroTitle: { fontSize: 16, fontWeight: '800', color: colors.white, marginTop: 3, lineHeight: 23 },
  stepPill: {
    fontSize: 10,
    fontWeight: '800',
    color: colors.white,
    backgroundColor: 'rgba(255,255,255,0.18)',
    borderRadius: radius.pill,
    paddingHorizontal: 10,
    paddingVertical: 4,
    overflow: 'hidden',
  },
  chipRow: { flexWrap: 'wrap', justifyContent: 'space-between', rowGap: 6, marginTop: spacing.md },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: 'rgba(255,255,255,0.12)',
    borderRadius: radius.md,
    paddingHorizontal: 9,
    paddingVertical: 8,
    width: '48.5%',
  },
  allChip: { borderWidth: 1, borderStyle: 'dashed', borderColor: 'rgba(255,255,255,0.35)' },
  chipOn: { backgroundColor: colors.white },
  chipEmoji: { fontSize: 12 },
  chipText: { flex: 1, fontSize: 10.5, fontWeight: '700', color: colors.white },
  chipTextOn: { color: colors.primaryDark, fontWeight: '800' },
  stageHint: { fontSize: 10.5, lineHeight: 15, color: '#A7F3D0', marginTop: spacing.sm },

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

  sectionBlock: { marginBottom: spacing.sm },
  sectionHead: { alignItems: 'center', gap: 6, marginTop: spacing.sm, marginBottom: spacing.sm },
  sectionName: { fontSize: 12.5, fontWeight: '900', color: colors.text },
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

  favRow: { flexWrap: 'wrap', gap: 6 },
  favChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: colors.surface,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.border,
    borderRadius: radius.pill,
    paddingVertical: 6,
    paddingHorizontal: 11,
    maxWidth: '100%',
  },
  favEmoji: { fontSize: 13 },
  favText: { fontSize: 11, fontWeight: '700', color: colors.text, maxWidth: 200 },

  card: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    padding: spacing.lg,
    marginTop: spacing.sm,
    marginBottom: spacing.md,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.border,
    ...shadow.card,
  },
  cardHead: { alignItems: 'center', justifyContent: 'space-between', gap: spacing.sm },
  cardTitle: { flex: 1, fontSize: 14, fontWeight: '800', color: colors.text },
  countPill: {
    fontSize: 10.5,
    fontWeight: '800',
    color: colors.primaryDark,
    backgroundColor: colors.primarySoft,
    borderRadius: radius.pill,
    paddingHorizontal: 9,
    paddingVertical: 3,
    overflow: 'hidden',
  },
  helper: { fontSize: 11.5, lineHeight: 17, color: colors.textMuted, marginTop: 4, marginBottom: spacing.sm },
  barBg: {
    height: 6,
    backgroundColor: colors.primarySoft,
    borderRadius: radius.pill,
    overflow: 'hidden',
  },
  barFill: { height: 6, backgroundColor: colors.primary, borderRadius: radius.pill },

  todoList: { marginTop: spacing.sm },
  todoRow: {
    alignItems: 'center',
    gap: spacing.sm,
    paddingVertical: 9,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.border,
  },
  checkBox: {
    width: 20,
    height: 20,
    borderRadius: 6,
    borderWidth: 1.5,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkBoxOn: { backgroundColor: colors.primary, borderColor: colors.primary },
  todoText: { flex: 1, fontSize: 12.5, lineHeight: 18, color: colors.text },
  todoTextDone: { color: colors.textFaint, textDecorationLine: 'line-through' },
  doneNote: {
    fontSize: 11.5,
    lineHeight: 17,
    fontWeight: '700',
    color: colors.primaryDark,
    backgroundColor: colors.primarySoft,
    borderRadius: radius.sm,
    padding: 9,
    marginTop: spacing.sm,
  },
  moreButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
    marginTop: spacing.sm,
    paddingVertical: 10,
    borderRadius: radius.md,
    backgroundColor: colors.primarySoft,
  },
  moreText: { fontSize: 12, fontWeight: '800', color: colors.primaryDark },

  journeyRow: {
    alignItems: 'center',
    gap: spacing.sm,
    paddingVertical: 8,
    borderRadius: radius.sm,
    paddingHorizontal: 4,
  },
  journeyRowOn: { backgroundColor: colors.primarySoft },
  journeyEmoji: { fontSize: 13, width: 20, textAlign: 'center' },
  journeyBox: { flex: 1 },
  journeyName: { fontSize: 11.5, fontWeight: '700', color: colors.text },
  journeyBarBg: {
    height: 5,
    backgroundColor: colors.primarySoft,
    borderRadius: radius.pill,
    overflow: 'hidden',
    marginTop: 4,
  },
  journeyBarFill: { height: 5, backgroundColor: colors.primary, borderRadius: radius.pill },
  journeyCount: { fontSize: 10.5, fontWeight: '800', color: colors.primaryDark },

  notice: { fontSize: 11, lineHeight: 18, color: colors.textFaint, marginTop: spacing.sm },
});
