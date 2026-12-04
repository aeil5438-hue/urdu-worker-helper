import React from 'react';
import { Linking, Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

import { useLanguage } from '../i18n/LanguageProvider';
import {
  PARTNER_CATEGORY_LABEL,
  PARTNER_CATEGORY_ORDER,
  activePartners,
  partnerUrl,
  type PartnerCategory,
  type PartnerLink,
} from '../data/partners';
import { colors, radius, spacing, urduText } from '../theme/theme';

/**
 * 추천·제휴(Partner) 카드 — 도구 허브 맨 아래
 *
 * · 1350·모스크·무료진료소 같은 공익 정보와 섞이지 않도록 점선 테두리의
 *   별도 카드로 그리고, 머리말에 [추천·제휴 · Partner] 배지를 항상 표시합니다.
 * · affiliateUrl 이 비어 있으면 공식 홈페이지로 연결합니다(현재 상태).
 * · 추천인 코드가 있으면 코드 칩이 생기고, 길게 눌러 선택·복사할 수 있습니다.
 *   (브라우저 클립보드 API 를 쓰지 않아 미니앱·웹·앱에서 같게 동작합니다.)
 */
export function PartnerSection({ only }: { only?: PartnerCategory } = {}) {
  const { t, bi, isRTL } = useLanguage();
  const partners = activePartners().filter((link) => !only || link.category === only);

  if (partners.length === 0) return null;

  const textAlign = isRTL ? 'right' : 'left';
  const textDir = isRTL ? urduText : null;

  const open = (link: PartnerLink) => {
    const url = partnerUrl(link);
    if (!url) return;
    Linking.openURL(url).catch(() => undefined);
  };

  const renderCategory = (category: PartnerCategory) => {
    const items = partners.filter((link) => link.category === category);
    if (items.length === 0) return null;
    return (
      <View key={category} style={styles.group}>
        <Text style={[styles.groupTitle, { textAlign }, textDir]}>
          {bi(PARTNER_CATEGORY_LABEL[category])}
        </Text>
        {items.map((link) => (
          <View key={link.id} style={styles.item}>
            <View style={[styles.itemHead, { flexDirection: isRTL ? 'row-reverse' : 'row' }]}>
              <Text style={[styles.itemName, { textAlign }, textDir]} numberOfLines={2}>
                {bi(link.name)}
              </Text>
            </View>
            <Text style={[styles.itemDesc, { textAlign }, textDir]}>{bi(link.summary)}</Text>
            {link.referralNote ? (
              <Text style={[styles.note, { textAlign }, textDir]}>💡 {bi(link.referralNote)}</Text>
            ) : null}
            {link.referralCode ? (
              <>
                <Text selectable style={[styles.codeChip, { textAlign }, textDir]}>
                  🎟️ {t('partnerReferralCode', { code: link.referralCode })}
                </Text>
                <Text style={[styles.codeHint, { textAlign }, textDir]}>{t('partnerCodeTapHint')}</Text>
              </>
            ) : null}
            <Pressable
              onPress={() => open(link)}
              accessibilityRole="link"
              style={({ pressed }) => [
                styles.linkButton,
                { alignSelf: isRTL ? 'flex-end' : 'flex-start' },
                pressed && { opacity: 0.75 },
              ]}
            >
              <Ionicons name="open-outline" size={13} color={colors.primaryDark} />
              <Text style={styles.linkText}>{t('partnerOfficial')}</Text>
            </Pressable>
          </View>
        ))}
      </View>
    );
  };

  return (
    <View style={styles.card}>
      <View style={[styles.head, { flexDirection: isRTL ? 'row-reverse' : 'row' }]}>
        <Ionicons name="link-outline" size={16} color="#92400E" />
        <Text style={[styles.title, { flex: 1, textAlign }, textDir]}>{t('partnerTitle')}</Text>
        <Text style={styles.badge}>{t('partnerBadge')}</Text>
      </View>

      <Text style={[styles.intro, { textAlign }, textDir]}>{t('partnerIntro')}</Text>

      {PARTNER_CATEGORY_ORDER.map(renderCategory)}

      <Text style={[styles.disclosure, { textAlign }, textDir]}>{t('partnerDisclosure')}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    borderWidth: 1,
    borderStyle: 'dashed',
    borderColor: '#E4C87E',
    backgroundColor: '#FFFDF5',
    borderRadius: radius.lg,
    padding: spacing.lg,
    marginTop: spacing.lg,
  },
  head: { alignItems: 'center', gap: spacing.sm },
  title: { fontSize: 14, fontWeight: '800', color: '#92400E' },
  badge: {
    fontSize: 9.5,
    fontWeight: '800',
    color: '#92400E',
    backgroundColor: colors.accentSoft,
    paddingHorizontal: 7,
    paddingVertical: 3,
    borderRadius: radius.pill,
    overflow: 'hidden',
  },
  intro: { fontSize: 11.5, lineHeight: 18, color: colors.textMuted, marginTop: 6 },
  group: { marginTop: spacing.md },
  groupTitle: { fontSize: 11.5, fontWeight: '800', color: colors.primaryDark, marginBottom: 2 },
  item: {
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: '#F0E3C2',
    paddingTop: spacing.sm,
    marginTop: spacing.sm,
  },
  itemHead: { alignItems: 'center', gap: spacing.sm },
  itemName: { flex: 1, fontSize: 13, fontWeight: '800', color: colors.text, lineHeight: 19 },
  itemDesc: { fontSize: 11.5, lineHeight: 18, color: colors.textMuted, marginTop: 2 },
  code: { fontSize: 11, fontWeight: '700', color: '#92400E', marginTop: 4 },
  note: { fontSize: 10.5, lineHeight: 16, color: colors.textFaint, marginTop: 4 },
  codeChip: {
    alignSelf: 'flex-start',
    fontSize: 11,
    fontWeight: '800',
    color: '#92400E',
    backgroundColor: '#FFFBEB',
    borderWidth: 1,
    borderStyle: 'dashed',
    borderColor: '#E4C87E',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: radius.pill,
    marginTop: 6,
    overflow: 'hidden',
  },
  codeHint: { fontSize: 10, color: colors.textFaint, marginTop: 4 },
  linkButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: radius.pill,
    marginTop: spacing.sm,
  },
  linkText: { fontSize: 11.5, fontWeight: '700', color: colors.primaryDark },
  disclosure: {
    fontSize: 10.5,
    lineHeight: 16,
    color: colors.textFaint,
    marginTop: spacing.md,
  },
});
