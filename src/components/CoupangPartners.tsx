import React from 'react';
import { Linking, Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

import { useLanguage } from '../i18n/LanguageProvider';
import {
  COUPANG_DISCLOSURE,
  coupangGroups,
  isActiveCoupangUrl,
  type CoupangPartnerItem,
} from '../data/partners';
import { colors, radius, spacing, urduText } from '../theme/theme';

/**
 * 🛒 쿠팡 파트너스 상품 카드 — 상황별 3묶음 (2026-12 확장)
 *
 * ① 기숙사 입소 첫날  ② 공장 방한·작업  ③ 할랄·파키스탄 식재료
 * · 「입국 첫 주 → 필수 앱 14선」 맨 아래에 나옵니다.
 * · link.coupang.com 짧은 링크가 확인된 항목만 링크로 열고,
 *   나머지 자리는 '준비 중'으로 표시합니다(가짜·미검증 링크 차단).
 * · ⚠️ 대가성 문구(COUPANG_DISCLOSURE)와 [광고] 배지는 절대 떼지 마세요. (표시광고법)
 */
export function CoupangPartners({ showIntro = true }: { showIntro?: boolean }) {
  const { bi, isRTL } = useLanguage();
  const groups = coupangGroups();
  if (groups.length === 0) return null;

  const textAlign = isRTL ? 'right' : 'left';
  const textDir = isRTL ? urduText : null;

  const open = (item: CoupangPartnerItem) => {
    if (!isActiveCoupangUrl(item.url)) return;
    Linking.openURL(item.url.trim()).catch(() => undefined);
  };

  return (
    <View style={styles.card}>
      <View style={[styles.head, { flexDirection: isRTL ? 'row-reverse' : 'row' }]}>
        <Text style={[styles.title, { flex: 1, textAlign }, textDir]}>
          {isRTL ? '🛒 موقع کے مطابق خریداری' : '🛒 상황별 구매 추천'}
        </Text>
        <Text style={styles.badge}>{isRTL ? 'اشتہار' : '광고'}</Text>
      </View>

      {showIntro ? (
        <Text style={[styles.intro, { textAlign }, textDir]}>
          {isRTL
            ? 'کوریا کے پہلے مہینے کی ضروری چیزیں موقع کے مطابق۔ قیمت اور ترسیل کوپنگ کے صفحے پر دیکھیں۔ «تیاری میں» کا مطلب لنک ابھی نہیں۔'
            : '한국 생활 첫달에 필요한 물건을 상황별로 묶었습니다. 가격·배송·재고는 쿠팡 상품 페이지에서 확인하세요. 준비 중은 링크가 아직 없는 자리입니다.'}
        </Text>
      ) : null}

      {groups.map((group) => (
        <View key={group.id}>
          <Text style={[styles.groupTitle, { textAlign }, textDir]}>{bi(group.title)}</Text>
          {group.items.map((item) => {
            const active = isActiveCoupangUrl(item.url);
            return (
              <Pressable
                key={item.id}
                onPress={() => open(item)}
                disabled={!active}
                accessibilityRole={active ? 'link' : 'text'}
                accessibilityLabel={bi(item.title)}
                style={({ pressed }) => [
                  styles.item,
                  { flexDirection: isRTL ? 'row-reverse' : 'row' },
                  pressed && active && { opacity: 0.75 },
                ]}
              >
                <Text style={styles.itemEmoji}>{item.emoji ?? '🛒'}</Text>
                <View style={styles.itemBox}>
                  <Text style={[styles.itemName, { textAlign }, textDir]} numberOfLines={2}>
                    {bi(item.title)}
                  </Text>
                  {item.note ? (
                    <Text style={[styles.itemNote, { textAlign }, textDir]} numberOfLines={2}>
                      {bi(item.note)}
                    </Text>
                  ) : null}
                </View>
                {active ? (
                  <View style={styles.cta}>
                    <Ionicons name="cart-outline" size={12} color={colors.primaryDark} />
                    <Text style={styles.ctaText}>{isRTL ? 'دیکھیں' : '보기'}</Text>
                  </View>
                ) : (
                  <Text style={styles.soon}>{isRTL ? 'تیاری میں' : '준비 중'}</Text>
                )}
              </Pressable>
            );
          })}
        </View>
      ))}

      <Text style={[styles.disclosure, { textAlign }, textDir]}>{bi(COUPANG_DISCLOSURE)}</Text>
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
  groupTitle: {
    fontSize: 11.5,
    fontWeight: '900',
    color: '#92400E',
    backgroundColor: '#FEF3C7',
    borderRadius: 8,
    paddingHorizontal: 9,
    paddingVertical: 5,
    marginTop: spacing.md,
    overflow: 'hidden',
  },
  item: {
    alignItems: 'center',
    gap: spacing.sm,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: '#F0E3C2',
    paddingTop: spacing.sm,
    marginTop: spacing.sm,
  },
  itemEmoji: { fontSize: 20 },
  itemBox: { flex: 1 },
  itemName: { fontSize: 13, fontWeight: '800', color: colors.text, lineHeight: 19 },
  itemNote: { fontSize: 10.5, lineHeight: 16, color: colors.textFaint, marginTop: 2 },
  cta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: radius.pill,
  },
  ctaText: { fontSize: 11.5, fontWeight: '700', color: colors.primaryDark },
  soon: {
    fontSize: 9.5,
    fontWeight: '800',
    color: colors.textMuted,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    borderRadius: radius.pill,
    paddingHorizontal: 8,
    paddingVertical: 3,
    overflow: 'hidden',
  },
  disclosure: { fontSize: 10.5, lineHeight: 16, color: colors.textFaint, marginTop: spacing.md },
});
