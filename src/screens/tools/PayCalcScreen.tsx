import React, { useEffect, useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Switch, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

import { BackButton } from '../../components/BackButton';
import { FormField } from '../../components/FormField';
import { Header } from '../../components/Header';
import { useLanguage } from '../../i18n/LanguageProvider';
import { calculatePay, DEFAULT_PAY_INPUT } from '../../services/payroll';
import { colors, radius, shadow, spacing, urduText } from '../../theme/theme';
import { parseNumber, won } from '../../utils/format';
import { placeCall } from '../../utils/call';

type Props = {
  onBack: () => void;
  /** 출근 달력에서 넘겨준 이번 달 시간 (전달 시 입력값을 채웁니다) */
  prefill?: {
    monthlyHours: number;
    overtimeHours: number;
    nightHours: number;
    holidayHours: number;
    token?: number;
  } | null;
};

export function PayCalcScreen({ onBack, prefill }: Props) {
  const { t, isRTL } = useLanguage();

  const [hourly, setHourly] = useState(String(DEFAULT_PAY_INPUT.hourlyWage));
  const [monthlyHours, setMonthlyHours] = useState(String(DEFAULT_PAY_INPUT.monthlyHours));
  const [overtime, setOvertime] = useState('0');
  const [night, setNight] = useState('0');
  const [holiday, setHoliday] = useState('0');
  const [dorm, setDorm] = useState('0');
  const [meal, setMeal] = useState('0');
  const [monthsWorked, setMonthsWorked] = useState(String(DEFAULT_PAY_INPUT.monthsWorked));
  const [includeInsurance, setIncludeInsurance] = useState(true);

  // 출근 달력에서 "급여 계산기로 불러오기"를 누르면 이번 달 시간을 채웁니다.
  useEffect(() => {
    if (!prefill) return;
    if (prefill.monthlyHours > 0) setMonthlyHours(String(prefill.monthlyHours));
    setOvertime(String(prefill.overtimeHours));
    setNight(String(prefill.nightHours));
    setHoliday(String(prefill.holidayHours));
  }, [prefill]);

  const result = useMemo(
    () =>
      calculatePay({
        hourlyWage: parseNumber(hourly),
        monthlyHours: parseNumber(monthlyHours),
        overtimeHours: parseNumber(overtime),
        nightHours: parseNumber(night),
        holidayHours: parseNumber(holiday),
        dormFee: parseNumber(dorm),
        mealFee: parseNumber(meal),
        monthsWorked: parseNumber(monthsWorked),
        includeInsurance,
      }),
    [hourly, monthlyHours, overtime, night, holiday, dorm, meal, monthsWorked, includeInsurance],
  );

  const reset = () => {
    setHourly(String(DEFAULT_PAY_INPUT.hourlyWage));
    setMonthlyHours(String(DEFAULT_PAY_INPUT.monthlyHours));
    setOvertime('0');
    setNight('0');
    setHoliday('0');
    setDorm('0');
    setMeal('0');
    setMonthsWorked(String(DEFAULT_PAY_INPUT.monthsWorked));
    setIncludeInsurance(true);
  };

  const textAlign = isRTL ? 'right' : 'left';
  const textDir = isRTL ? urduText : null;

  const rows: { label: string; value: string; strong?: boolean }[] = [
    { label: t('basePay'), value: won(result.basePay) },
    { label: t('overtimePay'), value: won(result.overtimePay) },
    { label: t('nightPay'), value: won(result.nightPay) },
    { label: t('holidayPay'), value: won(result.holidayPay) },
    { label: t('grossPay'), value: won(result.grossPay), strong: true },
  ];

  return (
    <View style={styles.screen}>
      <Header title={t('toolPayTitle')} subtitle={t('appName')} right={<BackButton onPress={onBack} label={t('back')} />} />

      <ScrollView style={styles.scroll} contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        <Text style={[styles.intro, { textAlign }, textDir]}>{t('payIntro')}</Text>

        <View style={styles.banner}>
          <Ionicons name="information-circle" size={18} color={colors.primaryDark} />
          <Text style={[styles.bannerText, { textAlign }, textDir]}>{t('minWageInfo')}</Text>
        </View>

        <View style={styles.card}>
          <View style={[styles.cardHeader, { flexDirection: isRTL ? 'row-reverse' : 'row' }]}>
            <Text style={[styles.cardTitle, { textAlign }, textDir]}>{t('toolPayTitle')}</Text>
            <Pressable onPress={reset} hitSlop={8} style={({ pressed }) => [styles.reset, pressed && { opacity: 0.6 }]}>
              <Ionicons name="refresh" size={16} color={colors.textMuted} />
              <Text style={styles.resetText}>{t('resetDefault')}</Text>
            </Pressable>
          </View>

          <FormField label={t('hourlyWage')} value={hourly} onChangeText={setHourly} suffix="원" />
          <FormField label={t('monthlyHours')} value={monthlyHours} onChangeText={setMonthlyHours} suffix="h" />
          <FormField label={t('overtimeHours')} value={overtime} onChangeText={setOvertime} suffix="h" />
          <FormField label={t('nightHours')} value={night} onChangeText={setNight} suffix="h" hint={t('nightOverlapHint')} />
          <FormField label={t('holidayHours')} value={holiday} onChangeText={setHoliday} suffix="h" />
          <FormField label={t('dormFee')} value={dorm} onChangeText={setDorm} suffix="원" />
          <FormField label={t('mealFee')} value={meal} onChangeText={setMeal} suffix="원" />
          <FormField label={t('monthsWorked')} value={monthsWorked} onChangeText={setMonthsWorked} suffix="개월" />

          <View style={[styles.switchRow, { flexDirection: isRTL ? 'row-reverse' : 'row' }]}>
            <Text style={[styles.switchLabel, { textAlign }, textDir]}>{t('includeInsurance')}</Text>
            <Switch
              value={includeInsurance}
              onValueChange={setIncludeInsurance}
              trackColor={{ false: colors.border, true: colors.primary }}
              thumbColor={colors.white}
            />
          </View>
        </View>

        <View style={styles.resultCard}>
          <Text style={[styles.resultLabel, { textAlign }, textDir]}>{t('netPay')}</Text>
          <Text style={[styles.resultValue, { textAlign: isRTL ? 'right' : 'left' }]}>{won(result.netPay)}</Text>

          <View style={styles.divider} />

          {rows.map((row) => (
            <View key={row.label} style={[styles.row, { flexDirection: isRTL ? 'row-reverse' : 'row' }]}>
              <Text style={[styles.rowLabel, row.strong && styles.rowLabelStrong, { textAlign }, textDir]}>
                {row.label}
              </Text>
              <Text style={[styles.rowValue, row.strong && styles.rowValueStrong]}>{row.value}</Text>
            </View>
          ))}
          <View style={[styles.row, { flexDirection: isRTL ? 'row-reverse' : 'row' }]}>
            <Text style={[styles.rowLabel, { textAlign }, textDir]}>{t('insuranceDeduction')}</Text>
            <Text style={styles.rowValue}>-{won(result.insurance)}</Text>
          </View>
          <View style={[styles.row, { flexDirection: isRTL ? 'row-reverse' : 'row' }]}>
            <Text style={[styles.rowLabel, { textAlign }, textDir]}>{t('dormMealDeduction')}</Text>
            <Text style={styles.rowValue}>
              -{won(parseNumber(dorm) + parseNumber(meal))}
            </Text>
          </View>
          <View style={[styles.row, { flexDirection: isRTL ? 'row-reverse' : 'row' }]}>
            <Text style={[styles.rowLabel, styles.rowLabelStrong, { textAlign }, textDir]}>
              {t('totalDeductions')}
            </Text>
            <Text style={[styles.rowValue, styles.rowValueStrong]}>-{won(result.totalDeductions)}</Text>
          </View>
        </View>

        <View style={styles.card}>
          <Text style={[styles.cardTitle, { textAlign }, textDir]}>{t('severanceTitle')}</Text>
          <Text style={[styles.severanceValue, { textAlign: isRTL ? 'right' : 'left' }]}>
            {result.severanceEligible ? won(result.severancePay) : '—'}
          </Text>
          <Text style={[styles.helper, { textAlign }, textDir]}>
            {result.severanceEligible ? t('severanceHint') : t('severanceNotEligible')}
          </Text>
        </View>

        {result.belowMinimumWage ? (
          <View style={[styles.warnCard, styles.warnDanger]}>
            <View style={[styles.warnHeader, { flexDirection: isRTL ? 'row-reverse' : 'row' }]}>
              <Ionicons name="alert-circle" size={18} color={colors.danger} />
              <Text style={[styles.warnTitle, { textAlign }, textDir]}>{t('minWageTitle')}</Text>
            </View>
            <Text style={[styles.warnBody, { textAlign }, textDir]}>{t('minWageBody')}</Text>
            <Pressable
              onPress={() =>
                placeCall('1350', {
                  title: t('callConfirmTitle'),
                  body: t('callConfirmBody', { name: '1350', number: '1350' }),
                  cancel: t('cancel'),
                  confirm: t('call'),
                  failure: t('callFailed', { number: '1350' }),
                })
              }
              style={({ pressed }) => [styles.callButton, pressed && { opacity: 0.8 }]}
            >
              <Ionicons name="call" size={16} color={colors.white} />
              <Text style={styles.callButtonText}>1350</Text>
            </Pressable>
          </View>
        ) : null}

        {result.deductionTooHigh ? (
          <View style={[styles.warnCard, styles.warnAccent]}>
            <View style={[styles.warnHeader, { flexDirection: isRTL ? 'row-reverse' : 'row' }]}>
              <Ionicons name="warning" size={18} color="#B45309" />
              <Text style={[styles.warnTitle, styles.warnTitleAccent, { textAlign }, textDir]}>
                {t('deductionWarnTitle')}
              </Text>
            </View>
            <Text style={[styles.warnBody, styles.warnBodyAccent, { textAlign }, textDir]}>
              {t('deductionWarnBody')}
            </Text>
          </View>
        ) : null}

        <Text style={[styles.notice, { textAlign }, textDir]}>
          {t('estimateNotice')} {t('disclaimer')}
        </Text>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  scroll: { flex: 1 },
  content: { padding: spacing.lg, paddingBottom: spacing.xxl },
  intro: { fontSize: 13, lineHeight: 21, color: colors.textMuted, marginBottom: spacing.md },
  banner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    backgroundColor: colors.primarySoft,
    borderRadius: radius.md,
    padding: spacing.md,
    marginBottom: spacing.md,
  },
  bannerText: { flex: 1, fontSize: 12, lineHeight: 18, color: colors.primaryDark, fontWeight: '600' },
  card: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    padding: spacing.lg,
    marginBottom: spacing.md,
    ...shadow.card,
  },
  cardHeader: { alignItems: 'center', justifyContent: 'space-between', marginBottom: spacing.md },
  cardTitle: { fontSize: 15, fontWeight: '800', color: colors.text },
  reset: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  resetText: { fontSize: 11, color: colors.textMuted, fontWeight: '600' },
  switchRow: { alignItems: 'center', justifyContent: 'space-between', gap: spacing.md, marginTop: spacing.xs },
  switchLabel: { flex: 1, fontSize: 13, color: colors.text, fontWeight: '600', lineHeight: 20 },
  resultCard: {
    backgroundColor: colors.primary,
    borderRadius: radius.lg,
    padding: spacing.lg,
    marginBottom: spacing.md,
    ...shadow.card,
  },
  resultLabel: { fontSize: 12, color: 'rgba(255,255,255,0.85)', fontWeight: '600' },
  resultValue: { fontSize: 28, fontWeight: '800', color: colors.white, marginTop: 2 },
  divider: { height: 1, backgroundColor: 'rgba(255,255,255,0.25)', marginVertical: spacing.md },
  row: { alignItems: 'center', justifyContent: 'space-between', paddingVertical: 3, gap: spacing.sm },
  rowLabel: { fontSize: 12.5, color: 'rgba(255,255,255,0.85)', flex: 1 },
  rowLabelStrong: { fontWeight: '800', color: colors.white },
  rowValue: { fontSize: 12.5, color: colors.white, fontWeight: '600' },
  rowValueStrong: { fontSize: 14, fontWeight: '800' },
  severanceValue: { fontSize: 22, fontWeight: '800', color: colors.primaryDark, marginTop: 6 },
  helper: { fontSize: 12, lineHeight: 18, color: colors.textFaint, marginTop: 6 },
  warnCard: {
    borderRadius: radius.md,
    padding: spacing.md,
    marginBottom: spacing.md,
    borderWidth: 1,
  },
  warnDanger: { backgroundColor: colors.dangerSoft, borderColor: '#FCA5A5' },
  warnAccent: { backgroundColor: colors.accentSoft, borderColor: '#FCD34D' },
  warnHeader: { alignItems: 'center', gap: spacing.sm, marginBottom: 6 },
  warnTitle: { fontSize: 13.5, fontWeight: '800', color: colors.danger },
  warnTitleAccent: { color: '#B45309' },
  warnBody: { fontSize: 12.5, lineHeight: 19, color: '#7F1D1D' },
  warnBodyAccent: { color: '#78350F' },
  callButton: {
    marginTop: spacing.sm,
    alignSelf: 'flex-start',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: colors.danger,
    paddingHorizontal: spacing.md,
    paddingVertical: 8,
    borderRadius: radius.pill,
  },
  callButtonText: { color: colors.white, fontSize: 13, fontWeight: '800' },
  notice: { fontSize: 11, lineHeight: 18, color: colors.textFaint, marginTop: spacing.sm },
});
