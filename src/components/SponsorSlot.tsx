import React, { useState } from 'react';
import { Linking, Modal, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

import { useLanguage } from '../i18n/LanguageProvider';
import {
  SAMPLE_COUPON,
  SHOW_SPONSOR_CTA,
  SPONSOR_CONTACT_EMAIL,
  SPONSOR_KIND_LABEL,
  activeSponsors,
  couponById,
  type SponsorPlace,
} from '../data/sponsors';
import { colors, radius, spacing, urduText } from '../theme/theme';
import { placeCall } from '../utils/call';

/**
 * 할랄 식당·마트 목록 최상단의 스폰서 슬롯
 *
 * · 등록된 스폰서가 있으면 [추천 · Sponsor] 배지를 단 카드로 목록 위에 표시합니다.
 * · 없으면 SHOW_SPONSOR_CTA 가 true 일 때 입점·제휴 안내 카드와 [입점 예시 쿠폰] 카드를 보여 줍니다.
 * · 공익 정보(1350·모스크·무료진료소)와는 점선 테두리로 시각적으로 분리합니다.
 * · 🎟️ 쿠폰 버튼을 누르면 큰 화면 모달이 열려 매장명(한/우르두)·혜택·유효 안내와
 *   \"가게 사장님께 이 화면을 보여주세요\"가 뜼니다. (점원에게 보여 주는 화면)
 */
export function SponsorSlot() {
  const { t, bi, pick, isRTL } = useLanguage();
  const sponsors = activeSponsors();
  const [couponId, setCouponId] = useState<string | null>(null);
  const textAlign = isRTL ? 'right' : 'left';
  const textDir = isRTL ? urduText : null;
  const coupon = couponId ? couponById(couponId) : null;

  if (sponsors.length === 0 && !SHOW_SPONSOR_CTA) return null;

  const openUrl = (place: SponsorPlace) => {
    if (!place.url) return;
    Linking.openURL(place.url).catch(() => undefined);
  };

  return (
    <View style={styles.wrap}>
      {sponsors.map((place) => (
        <View key={place.id} style={[styles.card, place.coupon ? styles.couponCard : null]}>
          <View style={[styles.head, { flexDirection: isRTL ? 'row-reverse' : 'row' }]}>
            <Text style={styles.badge}>{t('sponsorBadge')}</Text>
            <Text style={[styles.kind, { textAlign }, textDir]}>{bi(SPONSOR_KIND_LABEL[place.kind])}</Text>
          </View>
          <Text style={[styles.name, { textAlign }, textDir]}>{bi(place.name)}</Text>
          <Text style={[styles.desc, { textAlign }, textDir]}>{bi(place.description)}</Text>
          {place.coupon ? (
            <Text style={[styles.couponBenefit, { textAlign }, textDir]}>🎟️ {bi(place.coupon.benefit)}</Text>
          ) : null}
          <Text style={[styles.address, { textAlign }, textDir]}>{place.address}</Text>
          <View style={[styles.actions, { flexDirection: isRTL ? 'row-reverse' : 'row' }]}>
            {place.coupon ? (
              <Pressable
                onPress={() => setCouponId(`${place.id}-coupon`)}
                accessibilityRole="button"
                style={({ pressed }) => [styles.couponButton, pressed && { opacity: 0.8 }]}
              >
                <Text style={styles.couponButtonText}>🎟️ {t('sponsorCouponBtn')}</Text>
              </Pressable>
            ) : null}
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
        <>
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

          {/* 입점 전 예시 쿠폰 — [입점 예시 쿠폰] 배지로 실제 쿠폰과 구분합니다. */}
          <View style={[styles.card, styles.couponCard]}>
            <View style={[styles.head, { flexDirection: isRTL ? 'row-reverse' : 'row' }]}>
              <Text style={styles.badge}>{bi(SAMPLE_COUPON.badge)}</Text>
              <Text style={styles.kind}>🎟️</Text>
            </View>
            <Text style={[styles.name, { textAlign }, textDir]}>{bi(SAMPLE_COUPON.name)}</Text>
            <Text style={[styles.couponBenefit, { textAlign }, textDir]}>🎟️ {bi(SAMPLE_COUPON.benefit)}</Text>
            <Text style={[styles.address, { textAlign }, textDir]}>{bi(SAMPLE_COUPON.valid)}</Text>
            <View style={[styles.actions, { flexDirection: isRTL ? 'row-reverse' : 'row' }]}>
              <Pressable
                onPress={() => setCouponId(SAMPLE_COUPON.id)}
                accessibilityRole="button"
                style={({ pressed }) => [styles.couponButton, pressed && { opacity: 0.8 }]}
              >
                <Text style={styles.couponButtonText}>🎟️ {t('sponsorCouponBtn')}</Text>
              </Pressable>
            </View>
          </View>
        </>
      ) : null}

      {/* 🎟️ 할인 쿠폰 — 점원에게 보여 주는 큰 화면 */}
      <Modal
        visible={!!coupon}
        transparent
        animationType="fade"
        onRequestClose={() => setCouponId(null)}
      >
        <Pressable style={styles.modalBackdrop} onPress={() => setCouponId(null)}>
          {coupon ? (
            <Pressable style={styles.modalInner} onPress={(event) => event.stopPropagation()}>
              <Pressable
                onPress={() => setCouponId(null)}
                accessibilityRole="button"
                accessibilityLabel={t('couponClose')}
                style={styles.modalClose}
              >
                <Ionicons name="close" size={18} color={colors.textMuted} />
              </Pressable>

              <ScrollView contentContainerStyle={styles.modalScroll} showsVerticalScrollIndicator={false}>
                <Text style={styles.modalBadge}>{bi(coupon.badge)}</Text>
                <Text style={styles.modalStoreKo}>{pick(coupon.name, 'ko')}</Text>
                <Text style={[styles.modalStoreUr, urduText]}>{pick(coupon.name, 'ur')}</Text>
                <Text style={styles.modalBenefit}>{bi(coupon.benefit)}</Text>
                {coupon.valid ? <Text style={styles.modalValid}>{bi(coupon.valid)}</Text> : null}

                <Text style={styles.modalShowKo}>{t('couponShowKo')}</Text>
                <Text style={[styles.modalShowUr, urduText]}>{t('couponShowUr')}</Text>
                {coupon.note ? <Text style={styles.modalNote}>{bi(coupon.note)}</Text> : null}

                <Pressable
                  onPress={() => setCouponId(null)}
                  accessibilityRole="button"
                  style={({ pressed }) => [styles.modalCloseButton, pressed && { opacity: 0.85 }]}
                >
                  <Text style={styles.modalCloseButtonText}>{t('couponClose')}</Text>
                </Pressable>
              </ScrollView>
            </Pressable>
          ) : null}
        </Pressable>
      </Modal>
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
  couponCard: { borderWidth: 1.5, borderColor: '#E4C87E', backgroundColor: '#FFFDF5' },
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
  couponBenefit: { fontSize: 12.5, lineHeight: 19, fontWeight: '800', color: '#B45309', marginTop: 5 },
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
  couponButton: {
    backgroundColor: '#FEF3C7',
    borderWidth: 1,
    borderColor: '#F59E0B',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: radius.pill,
  },
  couponButtonText: { fontSize: 11.5, fontWeight: '800', color: '#92400E' },

  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(15, 23, 42, 0.94)',
    alignItems: 'center',
    justifyContent: 'center',
    padding: spacing.lg,
  },
  modalInner: {
    width: '100%',
    maxWidth: 460,
    maxHeight: '90%',
    backgroundColor: colors.white,
    borderRadius: 22,
    padding: spacing.lg,
    paddingTop: spacing.lg + 6,
  },
  modalScroll: { alignItems: 'center', paddingBottom: spacing.sm },
  modalClose: {
    position: 'absolute',
    right: 10,
    top: 10,
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#F1F5F9',
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 2,
  },
  modalBadge: {
    fontSize: 10.5,
    fontWeight: '800',
    color: '#92400E',
    backgroundColor: '#FEF3C7',
    paddingHorizontal: 11,
    paddingVertical: 4,
    borderRadius: radius.pill,
    overflow: 'hidden',
  },
  modalStoreKo: { fontSize: 22, fontWeight: '900', color: colors.text, marginTop: 12, textAlign: 'center' },
  modalStoreUr: { fontSize: 17, fontWeight: '800', color: colors.primaryDark, marginTop: 4, textAlign: 'center' },
  modalBenefit: {
    fontSize: 24,
    fontWeight: '900',
    color: '#B45309',
    backgroundColor: '#FFFBEB',
    borderWidth: 1.5,
    borderStyle: 'dashed',
    borderColor: '#E4C87E',
    borderRadius: 14,
    paddingVertical: 15,
    paddingHorizontal: 10,
    marginTop: 14,
    marginBottom: 10,
    textAlign: 'center',
    alignSelf: 'stretch',
    overflow: 'hidden',
  },
  modalValid: { fontSize: 11.5, color: colors.textMuted, textAlign: 'center', lineHeight: 18 },
  modalShowKo: {
    alignSelf: 'stretch',
    fontSize: 15,
    fontWeight: '800',
    color: colors.white,
    backgroundColor: colors.primary,
    borderRadius: 12,
    paddingVertical: 13,
    paddingHorizontal: 12,
    marginTop: 16,
    textAlign: 'center',
    overflow: 'hidden',
  },
  modalShowUr: {
    alignSelf: 'stretch',
    fontSize: 14,
    fontWeight: '800',
    color: colors.white,
    backgroundColor: colors.primaryDark,
    borderRadius: 12,
    paddingVertical: 12,
    paddingHorizontal: 12,
    marginTop: 6,
    textAlign: 'center',
    overflow: 'hidden',
  },
  modalNote: { fontSize: 10.5, color: colors.textFaint, lineHeight: 16, marginTop: 12, textAlign: 'center' },
  modalCloseButton: {
    alignSelf: 'stretch',
    marginTop: spacing.md,
    paddingVertical: 11,
    borderRadius: radius.pill,
    backgroundColor: '#F1F5F9',
    alignItems: 'center',
  },
  modalCloseButtonText: { fontSize: 12.5, fontWeight: '800', color: colors.textMuted },
});
