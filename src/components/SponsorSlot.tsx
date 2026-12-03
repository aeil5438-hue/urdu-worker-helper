import React from 'react';
import { Linking, Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

import { useLanguage } from '../i18n/LanguageProvider';
import {
  SHOW_SPONSOR_CTA,
  SPONSOR_CONTACT_EMAIL,
  SPONSOR_KIND_LABEL,
  activeSponsors,
  type SponsorPlace,
} from '../data/sponsors';
import { colors, radius, spacing, urduText } from '../theme/theme';
import { placeCall } from '../utils/call';

/**
 * 할랄 식당·마트 목록 최상단의 스폰서 슬롯
 *
 * · 등록된 스폰서가 있으면 [추천 · Sponsor] 배지를 단 카드로 목록 위에 표시합니다.
 * · 없으면 SHOW_SPONSOR_CTA 가 true 일 때 입점·제휴 안내 카드만 조용히 보여 줍니다.
 * · 공익 정보(1350·모스크·무료진료소)와는 점선 테두리로 시각적으로 분리합니다.
 */
export function SponsorSlot() {
  const { t, bi, isRTL } = useLanguage();
  const sponsors = activeSponsors();
  const textAlign = isRTL ? 'right' : 'left';
  const textDir = isRTL ? urduText : null;

  if (sponsors.length === 0 && !SHOW_SPONSOR_CTA) return null;

  const openUrl = (place: SponsorPlace) => {
    if (!place.url) return;
    Linking.openURL(place.url).catch(() => undefined);
  };

  return (
    <View style={styles.wrap}>
      {sponsors.map((place) => (
        <View key={place.id} style={styles.card}>
          <View style={[styles.head, { flexDirection: isRTL ? 'row-reverse' : 'row' }]}>
            <Text style={styles.badge}>{t('sponsorBadge')}</Text>
            <Text style={[styles.kind, { textAlign }, textDir]}>{bi(SPONSOR_KIND_LABEL[place.kind])}</Text>
          </View>
          <Text style={[styles.name, { textAlign }, textDir]}>{bi(place.name)}</Text>
          <Text style={[styles.desc, { textAlign }, textDir]}>{bi(place.description)}</Text>
          <Text style={[styles.address, { textAlign }, textDir]}>{place.address}</Text>
          <View style={[styles.actions, { flexDirection: isRTL ? 'row-reverse' : 'row' }]}>
            {place.phone ? (
              <Pressable
                onPress={() =>
                  placeCall(place.phone!, {
                    title: t('callConfirmTitle'),
                    body: t('callConfirmBody', { name: bi(place.name), number: place.phone! }),
                    cancel: t('cancel'),
                    confirm: t('call'),
                    failure: t('callFailed', { number: place.phone! }),
                  })
                }
                style={({ pressed }) => [styles.actionButton, pressed && { opacity: 0.8 }]}
              >
                <Ionicons name="call" size={13} color={colors.primaryDark} />
                <Text style={styles.actionText}>{place.phone}</Text>
              </Pressable>
            ) : null}
            {place.url ? (
              <Pressable
                onPress={() => openUrl(place)}
                style={({ pressed }) => [styles.actionButton, pressed && { opacity: 0.8 }]}
              >
                <Ionicons name="open-outline" size={13} color={colors.primaryDark} />
                <Text style={styles.actionText}>{t('seeMore')}</Text>
              </Pressable>
            ) : null}
          </View>
        </View>
      ))}

      {sponsors.length === 0 ? (
        <View style={[styles.card, styles.ctaCard]}>
          <View style={[styles.head, { flexDirection: isRTL ? 'row-reverse' : 'row' }]}>
            <Text style={styles.badge}>{t('sponsorBadge')}</Text>
            <Ionicons name="megaphone-outline" size={14} color={colors.textFaint} />
          </View>
          <Text style={[styles.name, { textAlign }, textDir]}>{t('sponsorCtaTitle')}</Text>
          <Text style={[styles.desc, { textAlign }, textDir]}>{t('sponsorCtaBody')}</Text>
          <Text style={[styles.address, { textAlign }, textDir]}>
            {SPONSOR_CONTACT_EMAIL
              ? t('sponsorCtaContact', { email: SPONSOR_CONTACT_EMAIL })
              : t('sponsorCtaNoContact')}
          </Text>
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { marginTop: spacing.sm, marginBottom: spacing.xs },
  card: {
    borderWidth: 1,
    borderStyle: 'dashed',
    borderColor: '#E4C87E',
    backgroundColor: '#FFFDF5',
    borderRadius: radius.md,
    padding: spacing.md,
    marginBottom: spacing.sm,
  },
  ctaCard: { borderColor: colors.border, backgroundColor: '#FAFAF9' },
  head: { alignItems: 'center', gap: spacing.sm, marginBottom: 4 },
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
  kind: { flex: 1, fontSize: 10.5, fontWeight: '700', color: colors.textFaint },
  name: { fontSize: 13.5, fontWeight: '800', color: colors.text, lineHeight: 20 },
  desc: { fontSize: 11.5, lineHeight: 18, color: colors.textMuted, marginTop: 3 },
  address: { fontSize: 11, color: colors.textFaint, marginTop: 3 },
  actions: { gap: spacing.sm, marginTop: spacing.sm, flexWrap: 'wrap' },
  actionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: colors.primarySoft,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: radius.pill,
  },
  actionText: { fontSize: 11.5, fontWeight: '700', color: colors.primaryDark },
});
