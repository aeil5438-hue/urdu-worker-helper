import React, { useCallback, useEffect, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';

import { useLanguage } from '../i18n/LanguageProvider';
import {
  PARTNER_COMPARE,
  activePartners,
  type PartnerCategory,
} from '../data/partners';
import { FormField } from './FormField';
import { colors, radius, spacing, urduText } from '../theme/theme';
import { groupDigits, parseNumber } from '../utils/format';

type Props = {
  category: PartnerCategory;
  /** 송금은 실수령액 계산까지 보여 줍니다 */
  showCalc?: boolean;
};

const CALC_KEY = 'uwh.partnercalc.v1';

type CalcState = Record<string, { rate: string; fee: string }>;

/**
 * 📊 송금·유심 비교표 (2026-12 추가)
 * - 서비스별 필요 서류(ARC 필요 여부)·수수료 구조·소요 시간을 한눈에 비교합니다.
 * - 송금은 "보낼 금액 − 수수료 × 환율"로 받는 금액을 직접 계산해 비교할 수 있습니다.
 *   (각 앱에서 본 오늘 환율·수수료를 넣는 방식 — 숫자를 앱이 단정하지 않습니다)
 */
export function PartnerCompare({ category, showCalc = false }: Props) {
  const { t, bi, isRTL } = useLanguage();
  const partners = activePartners().filter((link) => link.category === category);

  const [sendAmount, setSendAmount] = useState('1000000');
  const [calc, setCalc] = useState<CalcState>({});
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    let mounted = true;
    AsyncStorage.getItem(CALC_KEY)
      .then((raw) => {
        if (!mounted || !raw) return;
        const saved = JSON.parse(raw) as { send?: string; rows?: CalcState };
        if (saved.send) setSendAmount(saved.send);
        if (saved.rows) setCalc(saved.rows);
      })
      .catch(() => undefined)
      .finally(() => {
        if (mounted) setHydrated(true);
      });
    return () => {
      mounted = false;
    };
  }, []);

  const persist = useCallback(
    (next: { send: string; rows: CalcState }) => {
      if (!hydrated) return;
      AsyncStorage.setItem(CALC_KEY, JSON.stringify(next)).catch(() => undefined);
    },
    [hydrated],
  );

  const updateRow = useCallback(
    (id: string, key: 'rate' | 'fee', value: string) => {
      setCalc((prev) => {
        const current = prev[id] ?? { rate: '', fee: '' };
        const next = { ...prev, [id]: { ...current, [key]: value } };
        persist({ send: sendAmount, rows: next });
        return next;
      });
    },
    [persist, sendAmount],
  );

  if (partners.length === 0) return null;

  const textAlign = isRTL ? 'right' : 'left';
  const textDir = isRTL ? urduText : null;
  const title = category === 'remittance' ? t('remitCompareTitle') : t('simCompareTitle');

  return (
    <View style={styles.card}>
      <Text style={[styles.cardTitle, { textAlign }, textDir]}>{title}</Text>

      {category === 'sim' ? (
        <Text style={[styles.lead, { textAlign }, textDir]}>{t('simCompareNote')}</Text>
      ) : null}

      {partners.map((partner, index) => {
        const meta = PARTNER_COMPARE[partner.id];
        return (
          <View key={partner.id} style={[styles.row, index === 0 && styles.rowFirst]}>
            <View style={[styles.head, { flexDirection: isRTL ? 'row-reverse' : 'row' }]}>
              <Text style={[styles.name, { flex: 1, textAlign }, textDir]}>{bi(partner.name)}</Text>
              {meta?.tag ? (
                <Text style={[styles.tag, /ARC/.test(meta.tag.ko) && styles.tagArc]}>{bi(meta.tag)}</Text>
              ) : null}
            </View>
            <View style={[styles.kv, { flexDirection: isRTL ? 'row-reverse' : 'row' }]}>
              <Text style={[styles.kvLabel, { textAlign }]}>{t('compareColDocs')}</Text>
              <Text style={[styles.kvValue, { flex: 1, textAlign }, textDir]}>
                {meta ? bi(meta.docs) : '—'}
              </Text>
            </View>
            <View style={[styles.kv, { flexDirection: isRTL ? 'row-reverse' : 'row' }]}>
              <Text style={[styles.kvLabel, { textAlign }]}>{t('compareColFee')}</Text>
              <Text style={[styles.kvValue, { flex: 1, textAlign }, textDir]}>
                {meta ? bi(meta.fee) : '—'}
              </Text>
            </View>
            <View style={[styles.kv, { flexDirection: isRTL ? 'row-reverse' : 'row' }]}>
              <Text style={[styles.kvLabel, { textAlign }]}>{t('compareColTime')}</Text>
              <Text style={[styles.kvValue, { flex: 1, textAlign }, textDir]}>
                {meta ? bi(meta.time) : '—'}
              </Text>
            </View>
          </View>
        );
      })}

      {showCalc ? (
        <View style={styles.calcBox}>
          <Text style={[styles.calcTitle, { textAlign }, textDir]}>{t('remitCalcTitle')}</Text>
          <FormField
            label={isRTL ? 'بھیجنے والی رقم' : '보낼 금액'}
            value={sendAmount}
            onChangeText={(text) => {
              setSendAmount(text);
              persist({ send: text, rows: calc });
            }}
            suffix="원"
          />
          {partners.map((partner) => {
            const row = calc[partner.id] ?? { rate: '', fee: '' };
            const rate = parseNumber(row.rate);
            const fee = parseNumber(row.fee);
            const received = rate > 0 ? Math.max(0, parseNumber(sendAmount) - fee) * rate : 0;
            return (
              <View key={`calc-${partner.id}`} style={styles.calcRow}>
                <Text style={[styles.calcName, { textAlign }, textDir]}>{bi(partner.name)}</Text>
                <View style={[styles.calcFields, { flexDirection: isRTL ? 'row-reverse' : 'row' }]}>
                  <View style={{ flex: 1 }}>
                    <FormField
                      label={isRTL ? 'ریٹ (1 وون)' : '환율(1원)'}
                      value={row.rate}
                      onChangeText={(text) => updateRow(partner.id, 'rate', text)}
                      suffix="PKR"
                    />
                  </View>
                  <View style={{ flex: 1 }}>
                    <FormField
                      label={isRTL ? 'فیس' : '수수료'}
                      value={row.fee}
                      onChangeText={(text) => updateRow(partner.id, 'fee', text)}
                      suffix="원"
                    />
                  </View>
                </View>
                <Text style={[styles.calcResult, { textAlign }]}>
                  {isRTL ? 'ملے گا: ' : '받는 금액: '}
                  {rate > 0 ? `${groupDigits(received)} PKR` : '—'}
                </Text>
              </View>
            );
          })}
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.border,
    padding: spacing.lg,
    marginBottom: spacing.md,
  },
  cardTitle: { fontSize: 13.5, fontWeight: '800', color: colors.text },
  lead: { fontSize: 11, lineHeight: 17, color: colors.textMuted, marginTop: 4 },
  row: {
    borderTopWidth: 1,
    borderTopColor: colors.border,
    borderStyle: 'dashed',
    paddingTop: 9,
    marginTop: 9,
  },
  rowFirst: { borderTopWidth: 0, paddingTop: 4, marginTop: 4 },
  head: { alignItems: 'center', gap: 6 },
  name: { fontSize: 12.5, fontWeight: '800', color: colors.text },
  tag: {
    fontSize: 9.5,
    fontWeight: '800',
    color: colors.primaryDark,
    backgroundColor: colors.primarySoft,
    borderRadius: 999,
    paddingHorizontal: 7,
    paddingVertical: 2,
    overflow: 'hidden',
  },
  tagArc: { color: '#92400E', backgroundColor: '#FEF3C7' },
  kv: { alignItems: 'flex-start', gap: 8, marginTop: 3 },
  kvLabel: { width: 56, fontSize: 10, fontWeight: '700', color: colors.textMuted },
  kvValue: { fontSize: 11.5, lineHeight: 17, color: colors.text },
  calcBox: {
    borderTopWidth: 1,
    borderTopColor: colors.border,
    marginTop: spacing.md,
    paddingTop: spacing.md,
  },
  calcTitle: { fontSize: 12.5, fontWeight: '800', color: colors.primaryDark, marginBottom: 4 },
  calcRow: { marginTop: spacing.sm },
  calcName: { fontSize: 12, fontWeight: '800', color: colors.text },
  calcFields: { gap: spacing.sm },
  calcResult: { fontSize: 12, fontWeight: '800', color: colors.primaryDark, marginTop: 2 },
});
