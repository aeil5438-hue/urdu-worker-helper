import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useLanguage } from '../i18n/LanguageProvider';
import type { IconName } from '../types/icons';
import { colors, radius, shadow, spacing } from '../theme/theme';

/** 목적별 5개 카테고리 탭 */
export type TabKey = 'pay' | 'life' | 'learn' | 'chat' | 'safety';

const TABS: {
  key: TabKey;
  icon: IconName;
  activeIcon: IconName;
  labelKey: 'tabPay' | 'tabLife' | 'tabLearn' | 'tabChat' | 'tabSafety';
}[] = [
  { key: 'pay', icon: 'calendar-outline', activeIcon: 'calendar', labelKey: 'tabPay' },
  { key: 'life', icon: 'restaurant-outline', activeIcon: 'restaurant', labelKey: 'tabLife' },
  { key: 'learn', icon: 'school-outline', activeIcon: 'school', labelKey: 'tabLearn' },
  { key: 'chat', icon: 'chatbubbles-outline', activeIcon: 'chatbubbles', labelKey: 'tabChat' },
  { key: 'safety', icon: 'shield-checkmark-outline', activeIcon: 'shield-checkmark', labelKey: 'tabSafety' },
];

type Props = {
  active: TabKey;
  onChange: (next: TabKey) => void;
};

export function TabBar({ active, onChange }: Props) {
  const { t, isRTL } = useLanguage();
  const insets = useSafeAreaInsets();

  return (
    <View
      style={[
        styles.wrap,
        {
          paddingBottom: Math.max(insets.bottom, spacing.sm),
          flexDirection: isRTL ? 'row-reverse' : 'row',
        },
      ]}
    >
      {TABS.map((tab) => {
        const selected = active === tab.key;
        return (
          <Pressable
            key={tab.key}
            onPress={() => onChange(tab.key)}
            accessibilityRole="tab"
            accessibilityState={{ selected }}
            accessibilityLabel={t('a11yOpenTab', { name: t(tab.labelKey) })}
            style={({ pressed }) => [styles.tab, pressed && { opacity: 0.7 }]}
          >
            <View style={[styles.iconWrap, selected && styles.iconWrapActive]}>
              <Ionicons
                name={selected ? tab.activeIcon : tab.icon}
                size={20}
                color={selected ? colors.white : colors.textFaint}
              />
            </View>
            <Text
              style={[styles.label, selected && styles.labelActive]}
              numberOfLines={1}
            >
              {t(tab.labelKey)}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    backgroundColor: colors.surface,
    paddingTop: spacing.sm,
    paddingHorizontal: spacing.sm,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: colors.border,
    ...shadow.card,
  },
  tab: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 3,
    paddingVertical: 2,
    paddingHorizontal: 1,
  },
  iconWrap: {
    width: 40,
    height: 28,
    borderRadius: radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconWrapActive: {
    backgroundColor: colors.primary,
  },
  label: {
    fontSize: 10.5,
    fontWeight: '600',
    color: colors.textFaint,
  },
  labelActive: {
    color: colors.primaryDark,
    fontWeight: '800',
  },
});
