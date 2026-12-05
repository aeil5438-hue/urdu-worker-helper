import React from 'react';
import { Linking, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

import { BackButton } from '../../components/BackButton';
import { Header } from '../../components/Header';
import {
  CARGO_BANNED,
  CARGO_BANNED_NOTE,
  CARGO_BANNED_TITLE,
  CARGO_COL_DAYS,
  CARGO_COL_FEE,
  CARGO_COL_LIMIT,
  CARGO_COMING_SOON,
  CARGO_INQUIRY,
  CARGO_INTRO,
  CARGO_PARTNERS,
  CARGO_PARTNERS_NOTE,
  CARGO_PARTNERS_TITLE,
  CARGO_ROWS,
  CARGO_TABLE_TITLE,
  CARGO_TIPS,
  CARGO_TIPS_TITLE,
} from '../../data/cargoGuide';
import { useLanguage } from '../../i18n/LanguageProvider';
import { colors, radius, shadow, spacing, urduText } from '../../theme/theme';

type Props = { onBack: () => void };

const INQUIRY_MAIL =
  'mailto:aeil5427@naver.com?subject=%5B%EC%9A%B0%EB%A5%B4%EB%91%90%EC%96%B4%20%EA%B7%BC%EB%AC%B4%20%EB%8F%84%EC%9A%B0%EB%AF%B8%5D%20%EA%B5%AD%EC%A0%9C%ED%83%9D%EB%B0%B0%20%EC%97%85%EC%B2%B4%20%EC%9E%85%EC%A0%90%C2%B7%EC%A0%9C%ED%9C%B4%20%EB%AC%B8%EC%9D%98';

/**
 * 📦 파키스탄 국제택배 (EMS·항공·해상) 비교 + 카고 업체 연결
 * 요금은 숫자로 고정하지 않고 "무게·국가 기준"으로 안내합니다(가격 오표시 방지).
 */
export function CargoScreen({ onBack }: Props) {
  const { t, bi, isRTL } = useLanguage();
  const textAlign = isRTL ? 'right' : 'left';
  const textDir = isRTL ? urduText : null;

  const kv = (label: string, value: string) => (
    <View style={[styles.kvRow, { flexDirection: isRTL ? 'row-reverse' : 'row' }]}>
      <Text style={[styles.kvLabel, { textAlign }]}>{label}</Text>
      <Text style={[styles.kvValue, { flex: 1, textAlign }, textDir]}>{value}</Text>
    </View>
  );

  return (
    <View style={styles.screen}>
      <Header
        title={t('cargoTitle')}
        subtitle={t('appName')}
        right={<BackButton onPress={onBack} label={t('back')} />}
      />

      <ScrollView style={styles.scroll} contentContainerStyle={styles.content}>
        <Text style={[styles.intro, { textAlign }, textDir]}>{bi(CARGO_INTRO)}</Text>

        <View style={styles.card}>
          <Text style={[styles.cardTitle, { textAlign }, textDir]}>📊 {bi(CARGO_TABLE_TITLE)}</Text>
          {CARGO_ROWS.map((row, index) => (
            <View key={row.id} style={[styles.item, index === 0 && styles.itemFirst]}>
              <Text style={[styles.itemTitle, { textAlign }, textDir]}>{bi(row.name)}</Text>
              {kv(bi(CARGO_COL_FEE), bi(row.fee))}
              {kv(bi(CARGO_COL_DAYS), bi(row.days))}
              {kv(bi(CARGO_COL_LIMIT), bi(row.limit))}
              <Text style={[styles.itemBody, { textAlign }, textDir]}>{bi(row.note)}</Text>
            </View>
          ))}
        </View>

        <View style={styles.card}>
          <Text style={[styles.cardTitle, { textAlign }, textDir]}>🚫 {bi(CARGO_BANNED_TITLE)}</Text>
          <Text style={[styles.itemBody, { textAlign }, textDir]}>
            • {CARGO_BANNED.map((item) => bi(item)).join('\n• ')}
          </Text>
          <View style={styles.noteBox}>
            <Ionicons name="information-circle-outline" size={15} color={colors.info} />
            <Text style={[styles.noteText, { flex: 1, textAlign }, textDir]}>{bi(CARGO_BANNED_NOTE)}</Text>
          </View>
        </View>

        <View style={styles.card}>
          <Text style={[styles.cardTitle, { textAlign }, textDir]}>📝 {bi(CARGO_TIPS_TITLE)}</Text>
          <Text style={[styles.itemBody, { textAlign }, textDir]}>
            • {CARGO_TIPS.map((item) => bi(item)).join('\n• ')}
          </Text>
        </View>

        <View style={styles.sponsorCard}>
          <View style={[styles.sponsorHead, { flexDirection: isRTL ? 'row-reverse' : 'row' }]}>
            <Text style={[styles.sponsorTitle, { flex: 1, textAlign }, textDir]}>
              📦 {bi(CARGO_PARTNERS_TITLE)}
            </Text>
            <Text style={styles.sponsorBadge}>{isRTL ? 'اشتہار' : '광고'}</Text>
          </View>
          <Text style={[styles.sponsorBody, { textAlign }, textDir]}>{bi(CARGO_PARTNERS_NOTE)}</Text>

          {CARGO_PARTNERS.filter((partner) => partner.enabled).map((partner) => (
            <View key={partner.id} style={styles.partnerItem}>
              <Text style={[styles.partnerName, { textAlign }, textDir]}>{bi(partner.name)}</Text>
              <Text style={[styles.partnerNote, { textAlign }, textDir]}>{bi(partner.note)}</Text>
              {partner.url ? (
                <Pressable
                  onPress={() => Linking.openURL(partner.url).catch(() => undefined)}
                  accessibilityRole="link"
                  style={({ pressed }) => [styles.linkButton, pressed && { opacity: 0.85 }]}
                >
                  <Ionicons name="open-outline" size={14} color={colors.primaryDark} />
                  <Text style={styles.linkText}>{isRTL ? 'سرکاری سائٹ' : '공식 사이트'}</Text>
                </Pressable>
              ) : (
                <Text style={styles.soonChip}>{bi(CARGO_COMING_SOON)}</Text>
              )}
            </View>
          ))}

          <Pressable
            onPress={() => Linking.openURL(INQUIRY_MAIL).catch(() => undefined)}
            accessibilityRole="link"
            style={({ pressed }) => [styles.mailButton, pressed && { opacity: 0.85 }]}
          >
            <Ionicons name="mail-outline" size={15} color={colors.primaryDark} />
            <Text style={styles.mailText}>{bi(CARGO_INQUIRY)} · aeil5427@naver.com</Text>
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
  cardTitle: { fontSize: 14, fontWeight: '800', color: colors.text, marginBottom: 4 },
  item: { borderTopWidth: 1, borderTopColor: colors.border, borderStyle: 'dashed', paddingTop: 9, marginTop: 9 },
  itemFirst: { borderTopWidth: 0, paddingTop: 4, marginTop: 0 },
  itemTitle: { fontSize: 13, fontWeight: '800', color: colors.text },
  itemBody: { fontSize: 11.5, lineHeight: 19, color: colors.textMuted, marginTop: 5 },
  kvRow: { alignItems: 'flex-start', gap: 8, marginTop: 3 },
  kvLabel: { width: 58, fontSize: 10.5, fontWeight: '700', color: colors.textMuted },
  kvValue: { fontSize: 11.5, lineHeight: 17, color: colors.text },
  noteBox: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 6,
    backgroundColor: colors.infoSoft,
    borderRadius: radius.md,
    padding: spacing.md,
    marginTop: spacing.sm,
  },
  noteText: { fontSize: 11, lineHeight: 18, color: '#1E3A8A' },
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
  partnerItem: {
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: '#F0E3C2',
    paddingTop: spacing.sm,
    marginTop: spacing.sm,
  },
  partnerName: { fontSize: 12.5, fontWeight: '800', color: colors.text },
  partnerNote: { fontSize: 11, lineHeight: 17, color: colors.textMuted, marginTop: 2 },
  linkButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    alignSelf: 'flex-start',
    borderWidth: 1,
    borderColor: colors.primarySoft,
    backgroundColor: colors.surface,
    borderRadius: radius.pill,
    paddingHorizontal: 11,
    paddingVertical: 6,
    marginTop: 6,
  },
  linkText: { fontSize: 11, fontWeight: '700', color: colors.primaryDark },
  soonChip: {
    alignSelf: 'flex-start',
    fontSize: 9.5,
    fontWeight: '800',
    color: colors.textMuted,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.pill,
    paddingHorizontal: 8,
    paddingVertical: 3,
    marginTop: 6,
    overflow: 'hidden',
  },
  mailButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    alignSelf: 'flex-start',
    borderWidth: 1,
    borderColor: colors.primarySoft,
    backgroundColor: colors.surface,
    borderRadius: radius.pill,
    paddingHorizontal: 12,
    paddingVertical: 7,
    marginTop: spacing.md,
  },
  mailText: { fontSize: 11, fontWeight: '700', color: colors.primaryDark },
  notice: { fontSize: 11, lineHeight: 18, color: colors.textFaint, marginTop: spacing.md },
});
