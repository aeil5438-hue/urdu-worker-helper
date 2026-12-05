import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Linking, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';

import { BackButton } from '../../components/BackButton';
import { FormField } from '../../components/FormField';
import { Header } from '../../components/Header';
import {
  HOUSING_AREAS,
  HOUSING_AREA_NOTE,
  HOUSING_AREA_TITLE,
  HOUSING_CALC_HINT,
  HOUSING_CALC_LABELS,
  HOUSING_CALC_TITLE,
  HOUSING_CHECKLIST,
  HOUSING_CHECKLIST_TITLE,
  HOUSING_CHECKS,
  HOUSING_CHECKS_TITLE,
  HOUSING_COSTS,
  HOUSING_COST_TITLE,
  HOUSING_INTRO,
  HOUSING_SPONSOR,
} from '../../data/housingBoard';
import { useLanguage } from '../../i18n/LanguageProvider';
import { colors, radius, shadow, spacing, urduText } from '../../theme/theme';
import { parseNumber, won } from '../../utils/format';

type Props = { onBack: () => void };

const CALC_KEY = 'uwh.housing.calc.v1';
const CHECK_PREFIX = 'uwh.housingchk.v1.';
const INQUIRY_MAIL =
  'mailto:aeil5427@naver.com?subject=%5B%EC%9A%B0%EB%A5%B4%EB%91%90%EC%96%B4%20%EA%B7%BC%EB%AC%B4%20%EB%8F%84%EC%9A%B0%EB%AF%B8%5D%20%EB%B6%80%EB%8F%99%EC%82%B0%C2%B7%EB%B0%A9%20%EB%93%B1%EB%A1%9D%20%EB%AC%B8%EC%9D%98';

/**
 * 🏠 공단 주변 외국인 원룸·부동산 보드
 * 지역 참고 → 비용 구조 → 첫 달 필요액 계산 → 계약 전 확인 8가지 → 체크리스트 → 등록 문의
 */
export function HousingBoardScreen({ onBack }: Props) {
  const { t, bi, isRTL } = useLanguage();
  const [deposit, setDeposit] = useState('');
  const [rent, setRent] = useState('');
  const [maint, setMaint] = useState('');
  const [fee, setFee] = useState('');
  const [checked, setChecked] = useState<Record<string, boolean>>({});
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    let mounted = true;
    const keys = [
      CALC_KEY,
      ...HOUSING_CHECKLIST.map((item) => CHECK_PREFIX + item.id),
    ];
    AsyncStorage.multiGet(keys)
      .then((pairs) => {
        if (!mounted) return;
        const map = new Map(pairs);
        const raw = map.get(CALC_KEY);
        if (raw) {
          try {
            const saved = JSON.parse(raw) as Partial<Record<'deposit' | 'rent' | 'maint' | 'fee', string>>;
            setDeposit(saved.deposit ?? '');
            setRent(saved.rent ?? '');
            setMaint(saved.maint ?? '');
            setFee(saved.fee ?? '');
          } catch {
            // 저장값이 깨졌으면 빈 칸으로 시작합니다.
          }
        }
        const next: Record<string, boolean> = {};
        HOUSING_CHECKLIST.forEach((item) => {
          if (map.get(CHECK_PREFIX + item.id) === '1') next[item.id] = true;
        });
        setChecked(next);
      })
      .catch(() => undefined)
      .finally(() => {
        if (mounted) setHydrated(true);
      });
    return () => {
      mounted = false;
    };
  }, []);

  const saveCalc = useCallback(
    (next: { deposit: string; rent: string; maint: string; fee: string }) => {
      if (!hydrated) return;
      AsyncStorage.setItem(CALC_KEY, JSON.stringify(next)).catch(() => undefined);
    },
    [hydrated],
  );

  const total = useMemo(
    () =>
      parseNumber(deposit) + parseNumber(rent) + parseNumber(maint) + parseNumber(fee),
    [deposit, rent, maint, fee],
  );

  const toggle = useCallback((id: string) => {
    setChecked((prev) => {
      const next = { ...prev, [id]: !prev[id] };
      AsyncStorage.setItem(CHECK_PREFIX + id, next[id] ? '1' : '0').catch(() => undefined);
      return next;
    });
  }, []);

  const done = useMemo(() => HOUSING_CHECKLIST.filter((item) => checked[item.id]).length, [checked]);
  const percent = Math.round((done / HOUSING_CHECKLIST.length) * 100);

  const textAlign = isRTL ? 'right' : 'left';
  const textDir = isRTL ? urduText : null;

  return (
    <View style={styles.screen}>
      <Header
        title={t('housingTitle')}
        subtitle={t('appName')}
        right={<BackButton onPress={onBack} label={t('back')} />}
      />

      <ScrollView style={styles.scroll} contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        <Text style={[styles.intro, { textAlign }, textDir]}>{bi(HOUSING_INTRO)}</Text>

        <View style={styles.card}>
          <Text style={[styles.cardTitle, { textAlign }, textDir]}>📍 {bi(HOUSING_AREA_TITLE)}</Text>
          {HOUSING_AREAS.map((area) => (
            <View key={bi(area.name)} style={styles.item}>
              <Text style={[styles.itemTitle, { textAlign }, textDir]}>{bi(area.name)}</Text>
              <Text style={[styles.itemBody, { textAlign }, textDir]}>{bi(area.note)}</Text>
            </View>
          ))}
          <View style={styles.noteBox}>
            <Ionicons name="information-circle-outline" size={15} color={colors.info} />
            <Text style={[styles.noteText, { flex: 1, textAlign }, textDir]}>{bi(HOUSING_AREA_NOTE)}</Text>
          </View>
        </View>

        <View style={styles.card}>
          <Text style={[styles.cardTitle, { textAlign }, textDir]}>💵 {bi(HOUSING_COST_TITLE)}</Text>
          {HOUSING_COSTS.map((cost) => (
            <View key={bi(cost.t)} style={styles.item}>
              <Text style={[styles.itemTitle, { textAlign }, textDir]}>{bi(cost.t)}</Text>
              <Text style={[styles.itemBody, { textAlign }, textDir]}>{bi(cost.d)}</Text>
            </View>
          ))}
        </View>

        <View style={styles.card}>
          <Text style={[styles.cardTitle, { textAlign }, textDir]}>🧮 {bi(HOUSING_CALC_TITLE)}</Text>
          <Text style={[styles.lead, { textAlign }, textDir]}>{bi(HOUSING_CALC_HINT)}</Text>
          <FormField
            label={bi(HOUSING_CALC_LABELS.deposit)}
            value={deposit}
            onChangeText={(text) => {
              setDeposit(text);
              saveCalc({ deposit: text, rent, maint, fee });
            }}
            suffix="원"
          />
          <FormField
            label={bi(HOUSING_CALC_LABELS.rent)}
            value={rent}
            onChangeText={(text) => {
              setRent(text);
              saveCalc({ deposit, rent: text, maint, fee });
            }}
            suffix="원"
          />
          <FormField
            label={bi(HOUSING_CALC_LABELS.maint)}
            value={maint}
            onChangeText={(text) => {
              setMaint(text);
              saveCalc({ deposit, rent, maint: text, fee });
            }}
            suffix="원"
          />
          <FormField
            label={bi(HOUSING_CALC_LABELS.fee)}
            value={fee}
            onChangeText={(text) => {
              setFee(text);
              saveCalc({ deposit, rent, maint, fee: text });
            }}
            suffix="원"
          />
          <View style={[styles.totalRow, { flexDirection: isRTL ? 'row-reverse' : 'row' }]}>
            <Text style={[styles.totalLabel, { textAlign }, textDir]}>{bi(HOUSING_CALC_LABELS.total)}</Text>
            <Text style={styles.totalValue}>{won(total)}</Text>
          </View>
          <Text style={styles.estimateHint}>{t('estimateNotice')}</Text>
        </View>

        <View style={styles.card}>
          <Text style={[styles.cardTitle, { textAlign }, textDir]}>🔍 {bi(HOUSING_CHECKS_TITLE)}</Text>
          {HOUSING_CHECKS.map((check) => (
            <View key={bi(check.t)} style={styles.item}>
              <Text style={[styles.itemTitle, { textAlign }, textDir]}>{bi(check.t)}</Text>
              <Text style={[styles.itemBody, { textAlign }, textDir]}>{bi(check.d)}</Text>
            </View>
          ))}
        </View>

        <View style={styles.card}>
          <Text style={[styles.cardTitle, { textAlign }, textDir]}>✅ {bi(HOUSING_CHECKLIST_TITLE)}</Text>
          <View style={[styles.progressRow, { flexDirection: isRTL ? 'row-reverse' : 'row' }]}>
            <View style={styles.progressBar}>
              <View style={[styles.progressFill, { width: `${percent}%` }]} />
            </View>
            <Text style={styles.progressNum}>
              {done}/{HOUSING_CHECKLIST.length}
            </Text>
          </View>
          {HOUSING_CHECKLIST.map((item) => {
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

        <View style={styles.sponsorCard}>
          <View style={[styles.sponsorHead, { flexDirection: isRTL ? 'row-reverse' : 'row' }]}>
            <Text style={[styles.sponsorTitle, { flex: 1, textAlign }, textDir]}>
              🏘️ {isRTL ? 'بونگٹن / ہاسٹل رجسٹریشن' : '부동산·방 등록'}
            </Text>
            <Text style={styles.sponsorBadge}>{isRTL ? 'اشتہار' : '광고'}</Text>
          </View>
          <Text style={[styles.sponsorBody, { textAlign }, textDir]}>{bi(HOUSING_SPONSOR)}</Text>
          <Pressable
            onPress={() => Linking.openURL(INQUIRY_MAIL).catch(() => undefined)}
            accessibilityRole="link"
            style={({ pressed }) => [styles.mailButton, pressed && { opacity: 0.85 }]}
          >
            <Ionicons name="mail-outline" size={15} color={colors.primaryDark} />
            <Text style={styles.mailText}>{isRTL ? 'ای میل کریں' : '이메일로 문의'}</Text>
          </Pressable>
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
  cardTitle: { fontSize: 14, fontWeight: '800', color: colors.text },
  lead: { fontSize: 11.5, lineHeight: 18, color: colors.textMuted, marginTop: 4 },
  item: { borderTopWidth: 1, borderTopColor: colors.border, borderStyle: 'dashed', paddingTop: 9, marginTop: 9 },
  itemTitle: { fontSize: 12.5, fontWeight: '800', color: colors.text, lineHeight: 18 },
  itemBody: { fontSize: 11.5, lineHeight: 19, color: colors.textMuted, marginTop: 3 },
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
  totalRow: {
    alignItems: 'center',
    justifyContent: 'space-between',
    borderTopWidth: 1,
    borderTopColor: colors.border,
    paddingTop: spacing.sm,
    marginTop: spacing.sm,
  },
  totalLabel: { fontSize: 12.5, fontWeight: '800', color: colors.text },
  totalValue: { fontSize: 16, fontWeight: '900', color: colors.primaryDark },
  estimateHint: { fontSize: 10, lineHeight: 15, color: colors.textFaint, marginTop: 6 },
  progressRow: { alignItems: 'center', gap: 8, marginTop: 8, marginBottom: 6 },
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
  sponsorCard: {
    borderWidth: 1,
    borderStyle: 'dashed',
    borderColor: '#E4C87E',
    backgroundColor: '#FFFDF5',
    borderRadius: radius.lg,
    padding: spacing.lg,
  },
  sponsorHead: { alignItems: 'center', gap: spacing.sm },
  sponsorTitle: { fontSize: 13.5, fontWeight: '800', color: '#92400E' },
  sponsorBadge: {
    fontSize: 9.5,
    fontWeight: '800',
    color: '#92400E',
    backgroundColor: colors.accentSoft,
    paddingHorizontal: 7,
    paddingVertical: 3,
    borderRadius: radius.pill,
    overflow: 'hidden',
  },
  sponsorBody: { fontSize: 11.5, lineHeight: 18, color: colors.textMuted, marginTop: 6 },
  mailButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    alignSelf: 'flex-start',
    borderWidth: 1,
    borderColor: colors.primarySoft,
    backgroundColor: colors.surface,
    borderRadius: radius.pill,
    paddingHorizontal: 12,
    paddingVertical: 7,
    marginTop: spacing.sm,
  },
  mailText: { fontSize: 11.5, fontWeight: '700', color: colors.primaryDark },
  notice: { fontSize: 11, lineHeight: 18, color: colors.textFaint, marginTop: spacing.md },
});
