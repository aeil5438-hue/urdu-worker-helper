import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

import { BadgeStrip } from '../components/BadgeStrip';
import { CoupangPartners } from '../components/CoupangPartners';
import { Header } from '../components/Header';
import { HubGrid, HubTile } from '../components/HubGrid';
import { VisitorBadge } from '../components/VisitorBadge';
import { CHECKLIST_GROUPS } from '../data/checklist';
import { STAGES, hubCard, stageById, type StageId } from '../data/stages';
import { useLanguage } from '../i18n/LanguageProvider';
import { loadChecklist, saveChecklist, type CheckedMap } from '../services/checklist';
import { loadStage, saveStage } from '../services/stage';
import { colors, radius, shadow, spacing, urduText } from '../theme/theme';

type Props = {
  /** 홈 탭이 보일 때마다 최신 체크 상태를 다시 읽습니다 */
  active: boolean;
  /** 다른 탭의 상세 화면으로 이동 */
  onOpen: (tab: 'pay' | 'learn' | 'life' | 'safety', key: string) => void;
};

/**
 * 🏠 홈 — 내 단계별 여정
 * 4단계(입국 준비 → 입국 첫 주 → 근무·월급 → 생활·비자) 중 내 단계를 고르면
 * 그 단계의 체크 항목과 바로가기 카드가 맨 위에 옵니다.
 */
export function HomeScreen({ active, onOpen }: Props) {
  const { t, bi, isRTL } = useLanguage();
  const [stageId, setStageId] = useState<StageId>(STAGES[0].id);
  const [checked, setChecked] = useState<CheckedMap>({});

  useEffect(() => {
    if (!active) return;
    let mounted = true;
    Promise.all([loadStage(), loadChecklist()]).then(([stage, map]) => {
      if (!mounted) return;
      setStageId(stage);
      setChecked(map);
    });
    return () => {
      mounted = false;
    };
  }, [active]);

  const stage = stageById(stageId);
  const group = useMemo(
    () => CHECKLIST_GROUPS.find((item) => item.id === stage.group) ?? CHECKLIST_GROUPS[0],
    [stage.group],
  );

  const stageCount = useMemo(() => {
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

  const pickStage = useCallback((id: StageId) => {
    setStageId(id);
    saveStage(id);
  }, []);

  const toggle = useCallback(
    (id: string) => {
      setChecked((prev) => {
        const next = { ...prev, [id]: !prev[id] };
        saveChecklist(next);
        return next;
      });
    },
    [],
  );

  const textAlign = isRTL ? 'right' : 'left';
  const textDir = isRTL ? urduText : null;
  const stagePercent = stageCount.total ? Math.round((stageCount.done / stageCount.total) * 100) : 0;
  const overallPercent = overall.total ? Math.round((overall.done / overall.total) * 100) : 0;

  return (
    <View style={styles.screen}>
      <Header title={t('homeTitle')} subtitle={t('appName')} />

      <ScrollView style={styles.scroll} contentContainerStyle={styles.content}>
        {/* 내 단계 */}
        <View style={styles.hero}>
          <View style={[styles.heroTop, { flexDirection: isRTL ? 'row-reverse' : 'row' }]}>
            <View style={styles.heroTextBox}>
              <Text style={[styles.kicker, { textAlign }, textDir]}>{t('homeStageHint')}</Text>
              <Text style={[styles.heroTitle, { textAlign }, textDir]}>
                {`${stage.emoji} ${bi(stage.title)}`}
              </Text>
            </View>
            <Text style={styles.stepPill}>
              {`${STAGES.findIndex((item) => item.id === stageId) + 1} / ${STAGES.length}`}
            </Text>
          </View>

          <View style={[styles.chipRow, { flexDirection: isRTL ? 'row-reverse' : 'row' }]}>
            {STAGES.map((item) => {
              const on = item.id === stageId;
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
                  <Text style={[styles.chipEmoji, on && styles.chipTextOn]}>{item.emoji}</Text>
                  <Text style={[styles.chipText, on && styles.chipTextOn]} numberOfLines={1}>
                    {bi(item.chip)}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        </View>

        {/* 지금 할 일 */}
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
                  style={[
                    styles.todoRow,
                    { flexDirection: isRTL ? 'row-reverse' : 'row' },
                  ]}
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
            onPress={() => onOpen('learn', 'checklist')}
            accessibilityRole="button"
            style={({ pressed }) => [styles.moreButton, pressed && { opacity: 0.85 }]}
          >
            <Text style={styles.moreText}>{t('homeViewAll')}</Text>
            <Ionicons name={isRTL ? 'chevron-back' : 'chevron-forward'} size={15} color={colors.primaryDark} />
          </Pressable>
        </View>

        {/* 바로가기 */}
        <Text style={[styles.sectionLabel, { textAlign }, textDir]}>{`🔗 ${t('homeLinks')}`}</Text>
        <HubGrid>
          {stage.links.map((link) => {
            const card = hubCard(link.tab, link.key);
            if (!card) return null;
            return (
              <HubTile key={`${link.tab}-${link.key}`} card={card} onPress={() => onOpen(link.tab, link.key)} />
            );
          })}
        </HubGrid>

        {/* 🛒 입국 첫 주에 필요한 생활용품(쿠팡 파트너스) — 이 단계를 골랐을 때만 */}
        {stage.id === 'arrival' ? <CoupangPartners /> : null}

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
            const on = item.id === stageId;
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

        {/* 뱃지 · 연속 기록 · 왓츠앱 공유 */}
        <BadgeStrip showShare />

        <VisitorBadge />

        <Text style={[styles.notice, { textAlign }, textDir]}>{t('disclaimer')}</Text>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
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
  chipOn: { backgroundColor: colors.white },
  chipEmoji: { fontSize: 12 },
  chipText: { flex: 1, fontSize: 10.5, fontWeight: '700', color: colors.white },
  chipTextOn: { color: colors.primaryDark, fontWeight: '800' },

  card: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    padding: spacing.lg,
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

  sectionLabel: { fontSize: 12.5, fontWeight: '800', color: colors.textMuted, marginBottom: spacing.sm },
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
