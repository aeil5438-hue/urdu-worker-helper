import React, { useCallback, useEffect, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';

import { BackButton } from '../../components/BackButton';
import { FormField } from '../../components/FormField';
import { Header } from '../../components/Header';
import { TrustBadge } from '../../components/TrustBadge';
import { useLanguage } from '../../i18n/LanguageProvider';
import { colors, radius, shadow, spacing, urduText } from '../../theme/theme';
import {
  addYearsMonths,
  dDayLabel,
  daysBetween,
  parseISODate,
  toISODate,
  todayUTC,
} from '../../utils/format';
import { placeCall } from '../../utils/call';

type Props = { onBack: () => void };

const STORAGE = {
  entry: 'uwh.visa.entry.v1',
  expiry: 'uwh.visa.expiry.v1',
  passport: 'uwh.visa.passport.v1',
};

export function VisaScreen({ onBack }: Props) {
  const { t, isRTL } = useLanguage();
  const textAlign = isRTL ? 'right' : 'left';
  const textDir = isRTL ? urduText : null;

  const [entry, setEntry] = useState('');
  const [expiry, setExpiry] = useState('');
  const [passport, setPassport] = useState('');
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    let mounted = true;
    AsyncStorage.multiGet([STORAGE.entry, STORAGE.expiry, STORAGE.passport])
      .then((pairs) => {
        if (!mounted) return;
        const map = new Map(pairs);
        setEntry(map.get(STORAGE.entry) ?? '');
        setExpiry(map.get(STORAGE.expiry) ?? '');
        setPassport(map.get(STORAGE.passport) ?? '');
      })
      .catch(() => undefined)
      .finally(() => {
        if (mounted) setHydrated(true);
      });
    return () => {
      mounted = false;
    };
  }, []);

  const update = useCallback(
    (key: keyof typeof STORAGE, value: string) => {
      const storageKey = STORAGE[key];
      if (key === 'entry') setEntry(value);
      if (key === 'expiry') setExpiry(value);
      if (key === 'passport') setPassport(value);
      if (hydrated) {
        AsyncStorage.setItem(storageKey, value).catch(() => undefined);
      }
    },
    [hydrated],
  );

  const today = todayUTC();
  const entryDate = parseISODate(entry);
  const expiryDate = parseISODate(expiry);
  const passportDate = parseISODate(passport);

  const stayDays = entryDate ? daysBetween(entryDate, today) + 1 : null;
  const visaDays = expiryDate ? daysBetween(today, expiryDate) : null;
  const passportDays = passportDate ? daysBetween(today, passportDate) : null;

  const autoFillExpiry = (years: number, months: number) => {
    if (!entryDate) return;
    update('expiry', toISODate(addYearsMonths(entryDate, years, months)));
  };

  const statusColor = (days: number) => {
    if (days < 0) return '#7F1D1D';
    if (days <= 60) return colors.danger;
    if (days <= 90) return '#B45309';
    return colors.primary;
  };

  return (
    <View style={styles.screen}>
      <Header title={t('toolVisaTitle')} subtitle={t('appName')} right={<BackButton onPress={onBack} label={t('back')} />} />

      <ScrollView style={styles.scroll} contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        <Text style={[styles.intro, { textAlign }, textDir]}>{t('visaIntro')}</Text>
        <View style={styles.trustRow}>
          <TrustBadge id="visa" />
        </View>

        <View style={styles.card}>
          <FormField
            label={t('entryDate')}
            value={entry}
            onChangeText={(next) => update('entry', next)}
            placeholder={t('datePlaceholder')}
            numeric={false}
            maxLength={10}
          />

          <FormField
            label={t('visaExpiry')}
            value={expiry}
            onChangeText={(next) => update('expiry', next)}
            placeholder={t('datePlaceholder')}
            numeric={false}
            maxLength={10}
            invalid={Boolean(expiry) && !expiryDate}
            hint={expiry && !expiryDate ? t('dateInvalid') : undefined}
          />
          <View style={[styles.quickRow, { flexDirection: isRTL ? 'row-reverse' : 'row' }]}>
            <Pressable
              onPress={() => autoFillExpiry(3, 0)}
              style={({ pressed }) => [styles.quickButton, !entryDate && styles.quickDisabled, pressed && { opacity: 0.8 }]}
            >
              <Text style={styles.quickText}>{t('visa3y')}</Text>
            </Pressable>
            <Pressable
              onPress={() => autoFillExpiry(4, 10)}
              style={({ pressed }) => [styles.quickButton, !entryDate && styles.quickDisabled, pressed && { opacity: 0.8 }]}
            >
              <Text style={styles.quickText}>{t('visa4y10m')}</Text>
            </Pressable>
          </View>

          <FormField
            label={t('passportExpiry')}
            value={passport}
            onChangeText={(next) => update('passport', next)}
            placeholder={t('datePlaceholder')}
            numeric={false}
            maxLength={10}
            invalid={Boolean(passport) && !passportDate}
            hint={passport && !passportDate ? t('dateInvalid') : undefined}
          />
          <Text style={[styles.savedHint, { textAlign }, textDir]}>{t('visaSaved')}</Text>
        </View>

        <View style={[styles.ddayCard, { backgroundColor: visaDays === null ? colors.primary : statusColor(visaDays) }]}>
          <Text style={styles.ddayLabel}>{t('visaDday')}</Text>
          <Text style={styles.ddayValue}>
            {visaDays === null ? '—' : dDayLabel(visaDays)}
          </Text>
          <Text style={styles.ddaySub}>
            {visaDays === null
              ? t('dateNotSet')
              : visaDays >= 0
                ? t('remainingDays', { days: visaDays })
                : t('expiredDays', { days: Math.abs(visaDays) })}
          </Text>
          {stayDays !== null ? (
            <Text style={styles.ddaySub}>{t('stayDays', { days: stayDays })}</Text>
          ) : null}
        </View>

        {visaDays !== null && visaDays <= 90 ? (
          <View style={styles.warn}>
            <Ionicons name="alert-circle" size={18} color={colors.danger} />
            <Text style={[styles.warnText, { textAlign }, textDir]}>
              {visaDays <= 60 ? t('visaWarn60') : t('visaWarn90')}
            </Text>
          </View>
        ) : null}

        <View style={styles.card}>
          <Text style={[styles.cardTitle, { textAlign }, textDir]}>{t('passportDday')}</Text>
          <Text style={[styles.passportValue, { color: passportDays !== null ? statusColor(passportDays) : colors.textFaint }]}>
            {passportDays === null ? '—' : dDayLabel(passportDays)}
          </Text>
          <Text style={[styles.helper, { textAlign }, textDir]}>
            {passportDays === null
              ? t('dateNotSet')
              : passportDays < 180
                ? t('passportWarn')
                : t('passportOk')}
          </Text>
        </View>

        <View style={styles.card}>
          <Text style={[styles.cardTitle, { textAlign }, textDir]}>{t('visaCallHint')}</Text>
          <View style={[styles.callRow, { flexDirection: isRTL ? 'row-reverse' : 'row' }]}>
            {['1345', '1577-0071'].map((number) => (
              <Pressable
                key={number}
                onPress={() =>
                  placeCall(number, {
                    title: t('callConfirmTitle'),
                    body: t('callConfirmBody', { name: number, number }),
                    cancel: t('cancel'),
                    confirm: t('call'),
                    failure: t('callFailed', { number }),
                  })
                }
                style={({ pressed }) => [styles.callButton, pressed && { opacity: 0.8 }]}
              >
                <Ionicons name="call" size={15} color={colors.white} />
                <Text style={styles.callText}>{number}</Text>
              </Pressable>
            ))}
          </View>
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
  intro: { fontSize: 13, lineHeight: 21, color: colors.textMuted, marginBottom: spacing.md },
  trustRow: { marginTop: -spacing.sm, marginBottom: spacing.md },
  card: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    padding: spacing.lg,
    marginBottom: spacing.md,
    ...shadow.card,
  },
  cardTitle: { fontSize: 14, fontWeight: '800', color: colors.text, marginBottom: spacing.sm },
  quickRow: { gap: spacing.sm, marginTop: -spacing.sm, marginBottom: spacing.md },
  quickButton: {
    backgroundColor: colors.primarySoft,
    borderRadius: radius.pill,
    paddingHorizontal: spacing.md,
    paddingVertical: 7,
  },
  quickDisabled: { opacity: 0.45 },
  quickText: { fontSize: 11.5, fontWeight: '700', color: colors.primaryDark },
  savedHint: { fontSize: 10.5, color: colors.textFaint, marginTop: -spacing.sm },
  ddayCard: { borderRadius: radius.lg, padding: spacing.lg, marginBottom: spacing.md, ...shadow.card },
  ddayLabel: { fontSize: 12, fontWeight: '700', color: 'rgba(255,255,255,0.85)' },
  ddayValue: { fontSize: 34, fontWeight: '800', color: colors.white, marginTop: 2, letterSpacing: 0.5 },
  ddaySub: { fontSize: 12.5, color: 'rgba(255,255,255,0.9)', marginTop: 4 },
  warn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    backgroundColor: colors.dangerSoft,
    borderWidth: 1,
    borderColor: '#FCA5A5',
    borderRadius: radius.md,
    padding: spacing.md,
    marginBottom: spacing.md,
  },
  warnText: { flex: 1, fontSize: 12.5, lineHeight: 19, color: '#7F1D1D', fontWeight: '600' },
  passportValue: { fontSize: 26, fontWeight: '800' },
  helper: { fontSize: 12, lineHeight: 18, color: colors.textMuted, marginTop: 6 },
  callRow: { gap: spacing.sm },
  callButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: colors.primary,
    borderRadius: radius.md,
    paddingHorizontal: spacing.md,
    paddingVertical: 10,
  },
  callText: { color: colors.white, fontSize: 14, fontWeight: '800' },
  notice: { fontSize: 11, lineHeight: 18, color: colors.textFaint, marginTop: spacing.sm },
});
