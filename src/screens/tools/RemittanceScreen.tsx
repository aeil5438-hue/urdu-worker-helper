import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';

import { BackButton } from '../../components/BackButton';
import { FormField } from '../../components/FormField';
import { Header } from '../../components/Header';
import { PartnerCompare } from '../../components/PartnerCompare';
import { PartnerSection } from '../../components/PartnerSection';
import { useLanguage } from '../../i18n/LanguageProvider';
import { colors, radius, shadow, spacing, urduText } from '../../theme/theme';
import { groupDigits, parseNumber, won } from '../../utils/format';

type Props = { onBack: () => void };

const RATE_KEY = 'uwh.remit.rate.v1';
/** 2026-12 기준 대략적인 참고 환율: 1 KRW ≈ 0.196 PKR */
const DEFAULT_RATE = 0.2;
const QUICK_AMOUNTS = [100000, 500000, 1000000, 2000000];

function pkr(value: number): string {
  return `${groupDigits(value)} PKR`;
}

/** 원화 ↔ 파키스탄 루피(PKR) 양방향 송금 계산기 */
export function RemittanceScreen({ onBack }: Props) {
  const { t, isRTL } = useLanguage();

  const [rateText, setRateText] = useState(String(DEFAULT_RATE));
  const [krwText, setKrwText] = useState('1000000');
  const [pkrText, setPkrText] = useState('');
  const [rateNotice, setRateNotice] = useState('');

  useEffect(() => {
    let mounted = true;
    AsyncStorage.getItem(RATE_KEY)
      .then((raw) => {
        if (!mounted || !raw) return;
        const value = Number(raw);
        if (Number.isFinite(value) && value > 0) {
          setRateText(String(value));
          setPkrText(String(Math.round(parseNumber(krwText) * value)));
        }
      })
      .catch(() => undefined);
    return () => {
      mounted = false;
    };
    // 최초 1회만 저장된 환율을 불러옵니다.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const rate = parseNumber(rateText);
  const rateValid = rate > 0;

  const changeKrw = useCallback(
    (text: string) => {
      setKrwText(text);
      const value = parseNumber(text);
      setPkrText(rateValid ? String(Math.round(value * rate)) : '');
      setRateNotice('');
    },
    [rate, rateValid],
  );

  const changePkr = useCallback(
    (text: string) => {
      setPkrText(text);
      const value = parseNumber(text);
      setKrwText(rateValid ? String(Math.round(value / rate)) : '');
      setRateNotice('');
    },
    [rate, rateValid],
  );

  const applyQuick = useCallback(
    (amount: number) => {
      setKrwText(String(amount));
      setPkrText(rateValid ? String(Math.round(amount * rate)) : '');
      setRateNotice('');
    },
    [rate, rateValid],
  );

  const saveRate = useCallback(async () => {
    if (!rateValid) {
      setRateNotice(t('remitRateInvalid'));
      return;
    }
    try {
      await AsyncStorage.setItem(RATE_KEY, String(rate));
    } catch {
      // 저장 실패해도 이번 계산은 유지
    }
    setPkrText(String(Math.round(parseNumber(krwText) * rate)));
    setRateNotice(t('remitRateSaved'));
  }, [krwText, rate, rateValid, t]);

  const krwValue = useMemo(() => parseNumber(krwText), [krwText]);
  const pkrValue = useMemo(() => parseNumber(pkrText), [pkrText]);

  const textAlign = isRTL ? 'right' : 'left';
  const textDir = isRTL ? urduText : null;

  return (
    <View style={styles.screen}>
      <Header title={t('remitTitle')} subtitle={t('appName')} right={<BackButton onPress={onBack} label={t('back')} />} />

      <ScrollView style={styles.scroll} contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        <Text style={[styles.intro, { textAlign }, textDir]}>{t('remitIntro')}</Text>

        <View style={styles.rateCard}>
          <FormField
            label={t('remitRateLabel')}
            value={rateText}
            onChangeText={(text) => {
              setRateText(text);
              setRateNotice('');
            }}
            suffix="PKR"
            invalid={!rateValid}
          />
          <Pressable
            onPress={saveRate}
            accessibilityRole="button"
            style={({ pressed }) => [styles.rateButton, pressed && { opacity: 0.8 }]}
          >
            <Ionicons name="save-outline" size={15} color={colors.primaryDark} />
            <Text style={styles.rateButtonText}>{t('remitRateSave')}</Text>
          </Pressable>
          {rateNotice ? (
            <Text style={[styles.rateNotice, { textAlign }, textDir]}>{rateNotice}</Text>
          ) : null}
        </View>

        <View style={styles.resultCard}>
          <Text style={[styles.resultLabel, { textAlign }, textDir]}>{t('remitKrw')} → {t('remitPkr')}</Text>
          <Text style={styles.resultValue}>{pkr(krwValue * (rateValid ? rate : 0))}</Text>
          <Text style={styles.resultSub}>
            {won(krwValue)} × {rateValid ? rate : '-'}
          </Text>
          <View style={styles.divider} />
          <Text style={[styles.reverseLabel, { textAlign }, textDir]}>{t('remitPkr')} → {t('remitKrw')}</Text>
          <Text style={styles.reverseValue}>{won(rateValid ? pkrValue / rate : 0)}</Text>
        </View>

        <View style={styles.card}>
          <FormField label={t('remitKrw')} value={krwText} onChangeText={changeKrw} suffix="원" />
          <FormField label={t('remitPkr')} value={pkrText} onChangeText={changePkr} suffix="PKR" />

          <Text style={[styles.quickLabel, { textAlign }, textDir]}>{t('remitQuick')}</Text>
          <View style={[styles.quickRow, { flexDirection: isRTL ? 'row-reverse' : 'row' }]}>
            {QUICK_AMOUNTS.map((amount) => (
              <Pressable
                key={amount}
                onPress={() => applyQuick(amount)}
                style={({ pressed }) => [styles.quickChip, krwValue === amount && styles.quickChipActive, pressed && { opacity: 0.8 }]}
              >
                <Text style={[styles.quickText, krwValue === amount && styles.quickTextActive]}>
                  {amount >= 10000 ? `${amount / 10000}만` : groupDigits(amount)}
                </Text>
              </Pressable>
            ))}
          </View>
        </View>

        <View style={styles.warnCard}>
          <Ionicons name="alert-circle-outline" size={17} color="#B45309" />
          <Text style={[styles.warnText, { textAlign }, textDir]}>{t('remitWarn')}</Text>
        </View>

        <PartnerCompare category="remittance" showCalc />
        <PartnerCompare category="sim" />

        <Text style={[styles.partnerNote, { textAlign }, textDir]}>{t('remitPartnerNote')}</Text>
        <PartnerSection only="remittance" />
        <PartnerSection only="sim" />

        <Text style={[styles.notice, { textAlign }, textDir]}>{t('estimateNotice')}</Text>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  scroll: { flex: 1 },
  content: { padding: spacing.lg, paddingBottom: spacing.xxl },
  intro: { fontSize: 13, lineHeight: 21, color: colors.textMuted, marginBottom: spacing.md },
  rateCard: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    padding: spacing.lg,
    marginBottom: spacing.md,
    ...shadow.card,
  },
  rateButton: {
    alignSelf: 'flex-start',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    borderWidth: 1,
    borderColor: colors.primarySoft,
    backgroundColor: colors.primarySoft,
    borderRadius: radius.pill,
    paddingHorizontal: spacing.md,
    paddingVertical: 8,
  },
  rateButtonText: { fontSize: 12, fontWeight: '800', color: colors.primaryDark },
  rateNotice: { fontSize: 11.5, color: colors.primaryDark, fontWeight: '700', marginTop: spacing.sm },
  resultCard: {
    backgroundColor: colors.primary,
    borderRadius: radius.lg,
    padding: spacing.lg,
    marginBottom: spacing.md,
    ...shadow.card,
  },
  resultLabel: { fontSize: 11.5, color: 'rgba(255,255,255,0.85)', fontWeight: '700' },
  resultValue: { fontSize: 27, fontWeight: '800', color: colors.white, marginTop: 3 },
  resultSub: { fontSize: 11.5, color: 'rgba(255,255,255,0.8)', marginTop: 3 },
  divider: { height: 1, backgroundColor: 'rgba(255,255,255,0.25)', marginVertical: spacing.md },
  reverseLabel: { fontSize: 11.5, color: 'rgba(255,255,255,0.85)', fontWeight: '700' },
  reverseValue: { fontSize: 18, fontWeight: '800', color: colors.white, marginTop: 2 },
  card: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    padding: spacing.lg,
    marginBottom: spacing.md,
    ...shadow.card,
  },
  quickLabel: { fontSize: 11.5, fontWeight: '700', color: colors.textMuted, marginBottom: 6 },
  quickRow: { gap: 6 },
  quickChip: {
    flex: 1,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.background,
    borderRadius: radius.pill,
    paddingVertical: 9,
    alignItems: 'center',
  },
  quickChipActive: { backgroundColor: colors.primary, borderColor: colors.primary },
  quickText: { fontSize: 12, fontWeight: '700', color: colors.textMuted },
  quickTextActive: { color: colors.white },
  warnCard: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: spacing.sm,
    backgroundColor: colors.accentSoft,
    borderWidth: 1,
    borderColor: '#FCD34D',
    borderRadius: radius.md,
    padding: spacing.md,
    marginBottom: spacing.md,
  },
  warnText: { flex: 1, fontSize: 11.5, lineHeight: 18, color: '#78350F' },
  partnerNote: { fontSize: 11.5, lineHeight: 18, color: colors.textMuted, marginBottom: spacing.xs },
  notice: { fontSize: 11, lineHeight: 18, color: colors.textFaint, marginTop: spacing.md },
});
