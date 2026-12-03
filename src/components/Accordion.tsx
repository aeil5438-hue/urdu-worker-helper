import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

import { useLanguage } from '../i18n/LanguageProvider';
import type { GuideItem } from '../data/guides';
import { colors, radius, shadow, spacing, urduText } from '../theme/theme';
import { placeCall } from '../utils/call';

type Props = {
  item: GuideItem;
  expanded: boolean;
  onToggle: () => void;
};

/** 접었다 펴는 주의사항 카드: 현재 언어 본문 + 반대 언어 원문 + 팁 + 상담 전화 */
export function Accordion({ item, expanded, onToggle }: Props) {
  const { lang, bi, isRTL, t } = useLanguage();
  const secondaryLabel = lang === 'ur' ? t('koreanOriginal') : t('urduOriginal');
  const secondaryText = lang === 'ur' ? item.body.ko : item.body.ur;
  const secondaryRTL = lang === 'ur' ? false : true;

  return (
    <View style={styles.card}>
      <Pressable
        onPress={onToggle}
        accessibilityRole="button"
        accessibilityState={{ expanded }}
        style={({ pressed }) => [
          styles.header,
          { flexDirection: isRTL ? 'row-reverse' : 'row' },
          pressed && { opacity: 0.8 },
        ]}
      >
        <View style={styles.headerText}>
          <Text
            style={[
              styles.title,
              { textAlign: isRTL ? 'right' : 'left' },
              lang === 'ur' ? urduText : null,
            ]}
          >
            {bi(item.title)}
          </Text>
          {!expanded ? (
            <Text
              style={[
                styles.summary,
                { textAlign: isRTL ? 'right' : 'left' },
                lang === 'ur' ? urduText : null,
              ]}
              numberOfLines={2}
            >
              {bi(item.summary)}
            </Text>
          ) : null}
        </View>
        <Ionicons
          name={expanded ? 'chevron-up' : 'chevron-down'}
          size={18}
          color={colors.textFaint}
        />
      </Pressable>

      {expanded ? (
        <View style={styles.bodyWrap}>
          <Text
            style={[
              styles.body,
              { textAlign: isRTL ? 'right' : 'left' },
              lang === 'ur' ? urduText : null,
            ]}
          >
            {bi(item.body)}
          </Text>

          {item.tips && item.tips.length > 0 ? (
            <View style={styles.tipsBox}>
              <Text
                style={[
                  styles.tipsTitle,
                  { textAlign: isRTL ? 'right' : 'left' },
                  lang === 'ur' ? urduText : null,
                ]}
              >
                {t('tips')}
              </Text>
              {item.tips.map((tip, index) => (
                <Text
                  key={`${item.id}-tip-${index}`}
                  style={[
                    styles.tipText,
                    { textAlign: isRTL ? 'right' : 'left' },
                    lang === 'ur' ? urduText : null,
                  ]}
                >
                  {`• ${bi(tip)}`}
                </Text>
              ))}
            </View>
          ) : null}

          {item.hotline ? (
            <Pressable
              onPress={() =>
                placeCall(item.hotline!.number, {
                  title: t('callConfirmTitle'),
                  body: t('callConfirmBody', {
                    name: bi(item.hotline!.name),
                    number: item.hotline!.number,
                  }),
                  cancel: t('cancel'),
                  confirm: t('call'),
                  failure: t('callFailed', { number: item.hotline!.number }),
                })
              }
              accessibilityRole="button"
              style={({ pressed }) => [
                styles.hotline,
                { flexDirection: isRTL ? 'row-reverse' : 'row' },
                pressed && { opacity: 0.8 },
              ]}
            >
              <Ionicons name="call" size={16} color={colors.primary} />
              <Text style={styles.hotlineText}>{item.hotline.number}</Text>
              <Text style={styles.hotlineName} numberOfLines={1}>
                {bi(item.hotline.name)}
              </Text>
            </Pressable>
          ) : null}

          <View style={styles.originalBox}>
            <Text style={[styles.originalLabel, { textAlign: secondaryRTL ? 'right' : 'left' }]}>
              {secondaryLabel}
            </Text>
            <Text
              style={[
                styles.originalText,
                { textAlign: secondaryRTL ? 'right' : 'left' },
                secondaryRTL ? urduText : null,
              ]}
            >
              {secondaryText}
            </Text>
          </View>
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    marginBottom: spacing.md,
    ...shadow.card,
    overflow: 'hidden',
  },
  header: {
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.lg,
    alignItems: 'flex-start',
    gap: spacing.sm,
  },
  headerText: {
    flex: 1,
  },
  title: {
    fontSize: 16,
    fontWeight: '700',
    color: colors.text,
    lineHeight: 26,
  },
  summary: {
    marginTop: 4,
    fontSize: 13,
    color: colors.textFaint,
    lineHeight: 21,
  },
  bodyWrap: {
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing.lg,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: colors.border,
    paddingTop: spacing.md,
  },
  body: {
    fontSize: 14.5,
    lineHeight: 26,
    color: colors.text,
  },
  tipsBox: {
    marginTop: spacing.md,
    backgroundColor: colors.accentSoft,
    borderRadius: radius.md,
    padding: spacing.md,
    gap: 4,
  },
  tipsTitle: {
    fontSize: 13,
    fontWeight: '800',
    color: '#92400E',
  },
  tipText: {
    fontSize: 13,
    lineHeight: 21,
    color: '#78350F',
  },
  hotline: {
    marginTop: spacing.md,
    alignItems: 'center',
    gap: spacing.sm,
    backgroundColor: colors.primarySoft,
    borderRadius: radius.md,
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.md,
  },
  hotlineText: {
    fontSize: 15,
    fontWeight: '800',
    color: colors.primaryDark,
  },
  hotlineName: {
    flex: 1,
    fontSize: 13,
    color: colors.primaryDark,
  },
  originalBox: {
    marginTop: spacing.md,
    backgroundColor: colors.background,
    borderRadius: radius.md,
    padding: spacing.md,
    borderLeftWidth: 3,
    borderLeftColor: colors.border,
  },
  originalLabel: {
    fontSize: 11,
    fontWeight: '700',
    color: colors.textFaint,
    marginBottom: 4,
  },
  originalText: {
    fontSize: 13,
    lineHeight: 22,
    color: colors.textMuted,
  },
});
