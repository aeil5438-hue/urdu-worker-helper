import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { useLanguage } from '../i18n/LanguageProvider';
import { LANGUAGES } from '../i18n/strings';
import { colors, radius, spacing } from '../theme/theme';

type Props = {
  /** 밝은 배경 위에서 쓸 때 */
  variant?: 'onPrimary' | 'onLight';
};

/** 우르두어 ↔ 한국어 전환 세그먼트 토글 */
export function LanguageToggle({ variant = 'onPrimary' }: Props) {
  const { lang, setLang, t } = useLanguage();
  const onPrimary = variant === 'onPrimary';

  return (
    <View
      accessibilityLabel={t('a11ySwitchLanguage')}
      style={[
        styles.wrap,
        {
          backgroundColor: onPrimary ? 'rgba(255,255,255,0.20)' : colors.primarySoft,
          borderColor: onPrimary ? 'rgba(255,255,255,0.35)' : colors.border,
        },
      ]}
    >
      {LANGUAGES.map((item) => {
        const active = item.id === lang;
        return (
          <Pressable
            key={item.id}
            onPress={() => setLang(item.id)}
            accessibilityRole="button"
            accessibilityState={{ selected: active }}
            hitSlop={6}
            style={[
              styles.segment,
              active && {
                backgroundColor: onPrimary ? colors.white : colors.primary,
              },
            ]}
          >
            <Text
              style={[
                styles.label,
                {
                  color: active
                    ? onPrimary
                      ? colors.primaryDark
                      : colors.white
                    : onPrimary
                      ? 'rgba(255,255,255,0.92)'
                      : colors.textMuted,
                },
              ]}
            >
              {item.short}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    flexDirection: 'row',
    borderRadius: radius.pill,
    borderWidth: 1,
    padding: 3,
  },
  segment: {
    paddingHorizontal: spacing.md,
    paddingVertical: 5,
    borderRadius: radius.pill,
    minWidth: 52,
    alignItems: 'center',
  },
  label: {
    fontSize: 13,
    fontWeight: '700',
  },
});
