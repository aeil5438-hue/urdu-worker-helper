import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';

import { BackButton } from '../../components/BackButton';
import { Header } from '../../components/Header';
import {
  JOB_CALLS,
  JOB_CHECKLIST,
  JOB_CHECKLIST_TITLE,
  JOB_INTRO,
  JOB_SECTIONS,
  type GuideStep,
  type JobSection,
} from '../../data/jobChange';
import { useLanguage } from '../../i18n/LanguageProvider';
import { colors, radius, shadow, spacing, urduText } from '../../theme/theme';
import { placeCall } from '../../utils/call';

type Props = { onBack: () => void };

const CHECK_PREFIX = 'uwh.jobchk.v1.';

/**
 * ⚖️ E-9 사업장 변경·퇴직 체크 가이드
 * - 변경 사유·3회 원칙(예외 포함) → 이직 절차 타임라인 → 출국만기·귀국비용보험 → 재고용·재입국
 * - 맨 아래 체크리스트는 항목별로 따로 저장해 다음에 열어도 남습니다.
 */
export function JobChangeScreen({ onBack }: Props) {
  const { t, bi, isRTL } = useLanguage();
  const [checked, setChecked] = useState<Record<string, boolean>>({});

  useEffect(() => {
    let mounted = true;
    AsyncStorage.multiGet(JOB_CHECKLIST.map((item) => CHECK_PREFIX + item.id))
      .then((pairs) => {
        if (!mounted) return;
        const next: Record<string, boolean> = {};
        pairs.forEach(([key, value]) => {
          if (value === '1') next[key.slice(CHECK_PREFIX.length)] = true;
        });
        setChecked(next);
      })
      .catch(() => undefined);
    return () => {
      mounted = false;
    };
  }, []);

  const toggle = useCallback((id: string) => {
    setChecked((prev) => {
      const next = { ...prev, [id]: !prev[id] };
      AsyncStorage.setItem(CHECK_PREFIX + id, next[id] ? '1' : '0').catch(() => undefined);
      return next;
    });
  }, []);

  const done = useMemo(() => JOB_CHECKLIST.filter((item) => checked[item.id]).length, [checked]);
  const percent = Math.round((done / JOB_CHECKLIST.length) * 100);

  const textAlign = isRTL ? 'right' : 'left';
  const textDir = isRTL ? urduText : null;

  const renderStep = (step: GuideStep, index: number) => (
    <View key={`step-${index}`} style={styles.step}>
      <View style={styles.stepTime}>
        <Text style={[styles.stepWhen, { textAlign }, textDir]}>{bi(step.when)}</Text>
        <View style={styles.stepLine} />
      </View>
      <View style={styles.stepBody}>
        <Text style={[styles.itemTitle, { textAlign }, textDir]}>{bi(step.title)}</Text>
        <Text style={[styles.itemBody, { textAlign }, textDir]}>{bi(step.body)}</Text>
      </View>
    </View>
  );

  const renderSection = (section: JobSection) => (
    <View key={section.id} style={styles.card}>
      <Text style={[styles.cardTitle, { textAlign }, textDir]}>
        {section.emoji} {bi(section.title)}
      </Text>
      {section.lead ? (
        <Text style={[styles.lead, { textAlign }, textDir]}>{bi(section.lead)}</Text>
      ) : null}

      {section.kind === 'steps'
        ? section.steps.map(renderStep)
        : section.items.map((item, index) => (
            <View
              key={`${section.id}-${index}`}
              style={[styles.item, index === 0 && styles.itemFirst]}
            >
              <View style={[styles.itemHead, { flexDirection: isRTL ? 'row-reverse' : 'row' }]}>
                {item.flag ? (
                  <Text
                    style={[
                      styles.flag,
                      item.flag.tone === 'count' ? styles.flagCount : styles.flagFree,
                    ]}
                  >
                    {bi(item.flag.label)}
                  </Text>
                ) : null}
                <Text style={[styles.itemTitle, { flex: 1, textAlign }, textDir]}>
                  {bi(item.title)}
                </Text>
              </View>
              <Text style={[styles.itemBody, { textAlign }, textDir]}>{bi(item.body)}</Text>
            </View>
          ))}

      {section.rule ? (
        <View style={styles.ruleBox}>
          <Text style={[styles.ruleLabel, { textAlign }, textDir]}>{bi(section.rule.title)}</Text>
          <Text style={[styles.ruleBody, { textAlign }, textDir]}>{bi(section.rule.body)}</Text>
        </View>
      ) : null}

      {section.note ? (
        <View style={styles.noteBox}>
          <Ionicons name="information-circle-outline" size={15} color={colors.info} />
          <Text style={[styles.noteText, { flex: 1, textAlign }, textDir]}>{bi(section.note)}</Text>
        </View>
      ) : null}
    </View>
  );

  return (
    <View style={styles.screen}>
      <Header
        title={t('jobTitle')}
        subtitle={t('appName')}
        right={<BackButton onPress={onBack} label={t('back')} />}
      />

      <ScrollView style={styles.scroll} contentContainerStyle={styles.content}>
        <Text style={[styles.intro, { textAlign }, textDir]}>{bi(JOB_INTRO)}</Text>

        {JOB_SECTIONS.map(renderSection)}

        <View style={styles.card}>
          <Text style={[styles.cardTitle, { textAlign }, textDir]}>✅ {bi(JOB_CHECKLIST_TITLE)}</Text>
          <View style={[styles.progressRow, { flexDirection: isRTL ? 'row-reverse' : 'row' }]}>
            <View style={styles.progressBar}>
              <View style={[styles.progressFill, { width: `${percent}%` }]} />
            </View>
            <Text style={styles.progressNum}>
              {done}/{JOB_CHECKLIST.length}
            </Text>
          </View>
          {JOB_CHECKLIST.map((item) => {
            const isDone = !!checked[item.id];
            return (
              <Pressable
                key={item.id}
                onPress={() => toggle(item.id)}
                accessibilityRole="checkbox"
                accessibilityState={{ checked: isDone }}
                style={({ pressed }) => [
                  styles.checkRow,
                  { flexDirection: isRTL ? 'row-reverse' : 'row' },
                  pressed && { opacity: 0.8 },
                ]}
              >
                <View style={[styles.checkBox, isDone && styles.checkBoxDone]}>
                  {isDone ? <Ionicons name="checkmark" size={12} color={colors.white} /> : null}
                </View>
                <Text style={[styles.checkText, isDone && styles.checkTextDone, { flex: 1, textAlign }, textDir]}>
                  {bi(item.text)}
                </Text>
              </Pressable>
            );
          })}
        </View>

        <View style={[styles.callRow, { flexDirection: isRTL ? 'row-reverse' : 'row' }]}>
          {JOB_CALLS.map((call) => (
            <Pressable
              key={call.number}
              onPress={() =>
                placeCall(call.number, {
                  title: t('callConfirmTitle'),
                  body: t('callConfirmBody', { name: bi(call.label), number: call.number }),
                  cancel: t('cancel'),
                  confirm: t('call'),
                  failure: t('callFailed', { number: call.number }),
                })
              }
              accessibilityRole="button"
              accessibilityLabel={`${call.number} ${bi(call.label)}`}
              style={({ pressed }) => [styles.callButton, pressed && { opacity: 0.85 }]}
            >
              <Text style={styles.callNumber}>📞 {call.number}</Text>
              <Text style={[styles.callLabel, { textAlign }]} numberOfLines={1}>
                {bi(call.label)}
              </Text>
            </Pressable>
          ))}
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
  intro: { fontSize: 12.5, lineHeight: 20, color: colors.textMuted, marginBottom: spacing.md },
  card: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.border,
    padding: spacing.lg,
    marginBottom: spacing.md,
    ...shadow.card,
  },
  cardTitle: { fontSize: 14, fontWeight: '800', color: colors.text, marginBottom: 6 },
  lead: { fontSize: 11.5, lineHeight: 18, color: colors.textMuted, marginBottom: 4 },
  item: { borderTopWidth: 1, borderTopColor: colors.border, borderStyle: 'dashed', paddingTop: 9, marginTop: 9 },
  itemFirst: { borderTopWidth: 0, paddingTop: 4, marginTop: 0 },
  itemHead: { alignItems: 'flex-start', gap: 6 },
  flag: {
    fontSize: 9.5,
    fontWeight: '800',
    borderRadius: 6,
    paddingHorizontal: 5,
    paddingVertical: 2,
    overflow: 'hidden',
    marginTop: 1,
  },
  flagCount: { backgroundColor: '#FEF3C7', color: '#92400E' },
  flagFree: { backgroundColor: colors.primarySoft, color: colors.primaryDark },
  itemTitle: { fontSize: 12.5, fontWeight: '800', color: colors.text, lineHeight: 18 },
  itemBody: { fontSize: 11.5, lineHeight: 19, color: colors.textMuted, marginTop: 3 },
  step: { flexDirection: 'row', gap: spacing.sm, marginBottom: 12 },
  stepTime: { width: 62, alignItems: 'flex-start' },
  stepWhen: {
    fontSize: 10,
    fontWeight: '800',
    color: colors.primaryDark,
    backgroundColor: colors.primarySoft,
    borderRadius: 7,
    paddingHorizontal: 7,
    paddingVertical: 3,
    overflow: 'hidden',
  },
  stepLine: { flex: 1, width: 2, backgroundColor: colors.primarySoft, marginTop: 4, marginStart: 6 },
  stepBody: { flex: 1 },
  ruleBox: {
    backgroundColor: colors.primarySoft,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.primary,
    padding: spacing.md,
    marginTop: spacing.md,
  },
  ruleLabel: { fontSize: 11, fontWeight: '900', color: colors.primary, marginBottom: 3 },
  ruleBody: { fontSize: 12, lineHeight: 19, fontWeight: '700', color: colors.primaryDark },
  noteBox: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 6,
    backgroundColor: colors.infoSoft,
    borderRadius: radius.md,
    padding: spacing.md,
    marginTop: spacing.md,
  },
  noteText: { fontSize: 11, lineHeight: 18, color: '#1E3A8A' },
  progressRow: { alignItems: 'center', gap: 8, marginTop: 6, marginBottom: 8 },
  progressBar: { flex: 1, height: 7, borderRadius: 999, backgroundColor: colors.border, overflow: 'hidden' },
  progressFill: { height: '100%', borderRadius: 999, backgroundColor: colors.primary },
  progressNum: { fontSize: 11, fontWeight: '800', color: colors.primaryDark },
  checkRow: { alignItems: 'center', gap: 8, paddingVertical: 6 },
  checkBox: {
    width: 20,
    height: 20,
    borderRadius: 6,
    borderWidth: 1.5,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.surface,
  },
  checkBoxDone: { backgroundColor: colors.primary, borderColor: colors.primary },
  checkText: { fontSize: 12, lineHeight: 18, color: colors.text },
  checkTextDone: { color: colors.textFaint, textDecorationLine: 'line-through' },
  callRow: { gap: spacing.sm, marginTop: spacing.xs },
  callButton: {
    flex: 1,
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.primarySoft,
    paddingVertical: spacing.sm,
    ...shadow.card,
  },
  callNumber: { fontSize: 11.5, fontWeight: '800', color: colors.primaryDark },
  callLabel: { fontSize: 9.5, color: colors.textMuted, marginTop: 1 },
  notice: { fontSize: 11, lineHeight: 18, color: colors.textFaint, marginTop: spacing.md },
});
