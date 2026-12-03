import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

import { useLanguage } from '../i18n/LanguageProvider';
import type { IconName } from '../types/icons';
import { colors, radius, shadow, spacing, urduText } from '../theme/theme';

type Props = {
  icon: IconName;
  title: string;
  description: string;
  onPress: () => void;
  badge?: string;
};

/** 도구 허브의 큰 카드 */
export function ToolCard({ icon, title, description, onPress, badge }: Props) {
  const { isRTL } = useLanguage();

  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      style={({ pressed }) => [
        styles.card,
        { flexDirection: isRTL ? 'row-reverse' : 'row' },
        pressed && { opacity: 0.86, transform: [{ scale: 0.995 }] },
      ]}
    >
      <View style={styles.iconWrap}>
        <Ionicons name={icon} size={22} color={colors.primary} />
      </View>
      <View style={styles.textBox}>
        <View style={[styles.titleRow, { flexDirection: isRTL ? 'row-reverse' : 'row' }]}>
          <Text
            style={[styles.title, { textAlign: isRTL ? 'right' : 'left' }, isRTL ? urduText : null]}
          >
            {title}
          </Text>
          {badge ? <Text style={styles.badge}>{badge}</Text> : null}
        </View>
        <Text
          style={[styles.desc, { textAlign: isRTL ? 'right' : 'left' }, isRTL ? urduText : null]}
        >
          {description}
        </Text>
      </View>
      <Ionicons
        name={isRTL ? 'chevron-back' : 'chevron-forward'}
        size={18}
        color={colors.textFaint}
      />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    padding: spacing.lg,
    alignItems: 'center',
    gap: spacing.md,
    marginBottom: spacing.md,
    ...shadow.card,
  },
  iconWrap: {
    width: 44,
    height: 44,
    borderRadius: 14,
    backgroundColor: colors.primarySoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  textBox: {
    flex: 1,
    gap: 3,
  },
  titleRow: {
    alignItems: 'center',
    gap: spacing.sm,
  },
  title: {
    fontSize: 15,
    fontWeight: '800',
    color: colors.text,
  },
  badge: {
    fontSize: 10,
    fontWeight: '700',
    color: colors.primaryDark,
    backgroundColor: colors.primarySoft,
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: radius.sm,
    overflow: 'hidden',
  },
  desc: {
    fontSize: 12,
    lineHeight: 18,
    color: colors.textMuted,
  },
});
