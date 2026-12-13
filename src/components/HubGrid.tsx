import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

import type { HubCard } from '../data/stages';
import { useLanguage } from '../i18n/LanguageProvider';
import { colors, radius, shadow, spacing, urduText } from '../theme/theme';

type GridProps = { children: React.ReactNode };

/** 2열 카드 허브 — 한 줄에 카드 2개, 좁은 화면에서도 같은 규격 */
export function HubGrid({ children }: GridProps) {
  const { isRTL } = useLanguage();
  return (
    <View style={[styles.grid, { flexDirection: isRTL ? 'row-reverse' : 'row' }]}>{children}</View>
  );
}

type TileProps = {
  card: HubCard;
  onPress: () => void;
  /** 한 줄 전체를 쓰는 카드 */
  wide?: boolean;
  /** 즐겨찾기 상태 (넘기면 카드 오른쪽 위에 별이 생깁니다) */
  favorite?: boolean;
  onToggleFavorite?: () => void;
};

export function HubTile({ card, onPress, wide = false, favorite, onToggleFavorite }: TileProps) {
  const { t, bi, isRTL } = useLanguage();
  const textAlign = isRTL ? 'right' : 'left';
  const textDir = isRTL ? urduText : null;

  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={bi(card.title)}
      style={({ pressed }) => [
        styles.tile,
        wide ? styles.tileWide : styles.tileHalf,
        pressed && styles.tilePressed,
      ]}
    >
      {onToggleFavorite ? (
        <Pressable
          onPress={onToggleFavorite}
          accessibilityRole="button"
          accessibilityLabel={favorite ? t('a11yUnfavorite') : t('a11yFavorite')}
          accessibilityState={{ selected: favorite }}
          hitSlop={8}
          style={styles.starButton}
        >
          <Text style={[styles.star, favorite && styles.starOn]}>{favorite ? '★' : '☆'}</Text>
        </Pressable>
      ) : null}

      <View style={[styles.tileTop, { flexDirection: isRTL ? 'row-reverse' : 'row' }]}>
        <View style={styles.emojiBox}>
          <Text style={styles.emoji}>{card.emoji}</Text>
        </View>
        {card.tag ? (
          <Text style={styles.tag} numberOfLines={1}>
            {card.tag}
          </Text>
        ) : null}
      </View>

      <Text style={[styles.title, { textAlign }, textDir]} numberOfLines={2}>
        {bi(card.title)}
      </Text>
      <Text style={[styles.desc, { textAlign }, textDir]} numberOfLines={3}>
        {bi(card.desc)}
      </Text>

      <View style={styles.goRow}>
        <Ionicons
          name={isRTL ? 'chevron-back' : 'chevron-forward'}
          size={16}
          color={colors.primary}
        />
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  grid: {
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    rowGap: spacing.sm,
    marginBottom: spacing.sm,
  },
  tile: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.border,
    padding: spacing.md,
    minHeight: 142,
    ...shadow.card,
  },
  starButton: {
    position: 'absolute',
    top: 2,
    right: 4,
    zIndex: 2,
    width: 26,
    height: 26,
    alignItems: 'center',
    justifyContent: 'center',
  },
  star: { fontSize: 15, lineHeight: 18, color: colors.textFaint },
  starOn: { color: colors.accent },
  tileHalf: { width: '48.5%' },
  tileWide: { width: '100%', minHeight: 116 },
  tilePressed: { opacity: 0.9, borderColor: colors.primarySoft },
  tileTop: { alignItems: 'center', justifyContent: 'space-between', marginBottom: 6 },
  emojiBox: {
    width: 38,
    height: 38,
    borderRadius: 12,
    backgroundColor: colors.primarySoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emoji: { fontSize: 19 },
  tag: { fontSize: 8.5, fontWeight: '800', color: colors.primaryDark, letterSpacing: 0.3 },
  title: { fontSize: 13, fontWeight: '800', color: colors.text, lineHeight: 18 },
  desc: { fontSize: 10.5, lineHeight: 15, color: colors.textMuted, marginTop: 2, flexGrow: 1 },
  goRow: { alignItems: 'flex-end', marginTop: 4 },
});
