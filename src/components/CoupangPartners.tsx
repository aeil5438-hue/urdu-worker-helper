import React from 'react';
import { Linking, Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

import { useLanguage } from '../i18n/LanguageProvider';
import { COUPANG_DISCLOSURE, activeCoupangItems, type CoupangPartnerItem } from '../data/partners';
import { colors, radius, spacing, urduText } from '../theme/theme';

/**
 * 🛒 쿠팡 파트너스 상품 카드
 *
 * · 「입국 첫 주 → 필수 앱 14선」 맨 아래, 그리고 홈에서 「2️⃣ 입국 첫 주」를 골랐을 때 나옵니다.
 * · 상품 목록(COUPANG_PARTNERS_ITEMS)이 비어 있으면 아무것도 그리지 않습니다.
 * · link.coupang.com 짧은 링크가 확인된 항목만 그립니다(가짜·미검증 링크 차단).
 * · ⚠️ 대가성 문구(COUPANG_DISCLOSURE)는 카드에서 절대 떼지 마세요. (표시광고법)
 * · 공익 정보(1350·모스크·무료진료소)와 섞지 않도록 점선 테두리 카드로 분리합니다.
 */
export function CoupangPartners({ showIntro = true }: { showIntro?: boolean }) {
  const { bi, isRTL } = useLanguage();
  const items = activeCoupangItems();
  if (items.length === 0) return null;

  const textAlign = isRTL ? 'right' : 'left';
  const textDir = isRTL ? urduText : null;

  const open = (item: CoupangPartnerItem) => {
    Linking.openURL(item.url).catch(() => undefined);
  };

  return (
    <View style={styles.card}>
      <View style={[styles.head, { flexDirection: isRTL ? 'row-reverse' : 'row' }]}>
        <Text style={[styles.title, { flex: 1, textAlign }, textDir]}>
          {isRTL ? '🛒 خریداری کی تجاویز' : '🛒 구매 추천'}
        </Text>
        <Text style={styles.badge}>{isRTL ? 'اشتہار' : '광고'}</Text>
      </View>

      {showIntro ? (
        <Text style={[styles.intro, { textAlign }, textDir]}>
          {isRTL
            ? 'کوریا پہنچنے کے بعد فوراً درکار گھریلو سامان۔ قیمت اور ترسیل کوپنگ کے صفحے پر دیکھیں۔'
            : '한국에 도착한 뒤 바로 필요한 생활용품입니다. 가격·배송·재고는 쿠팡 상품 페이지에서 확인하세요.'}
        </Text>
      ) : null}

      {items.map((item) => (
        <Pressable
          key={item.id}
          onPress={() => open(item)}
          accessibilityRole="link"
          accessibilityLabel={bi(item.title)}
          style={({ pressed }) => [
            styles.item,
            { flexDirection: isRTL ? 'row-reverse' : 'row' },
            pressed && { opacity: 0.75 },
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
          <View style={styles.cta}>
            <Ionicons name="cart-outline" size={12} color={colors.primaryDark} />
            <Text style={styles.ctaText}>{isRTL ? 'دیکھیں' : '보기'}</Text>
          </View>
        </Pressable>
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
  disclosure: { fontSize: 10.5, lineHeight: 16, color: colors.textFaint, marginTop: spacing.md },
});
