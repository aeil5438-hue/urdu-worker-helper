import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useLanguage } from '../i18n/LanguageProvider';
import { colors, radius, spacing } from '../theme/theme';
import { LanguageToggle } from './LanguageToggle';

type Props = {
  title: string;
  subtitle?: string;
  /** 헤더 오른쪽(또는 RTL 에서 왼쪽)에 붙일 버튼 */
  right?: React.ReactNode;
  /** 상단 상태바 여백 포함 여부 */
  withTopInset?: boolean;
};

export function Header({ title, subtitle, right, withTopInset = true }: Props) {
  const { isRTL } = useLanguage();
  const insets = useSafeAreaInsets();

  return (
    <View
      style={[
        styles.wrap,
        { paddingTop: (withTopInset ? insets.top : 0) + spacing.md },
      ]}
    >
      <View style={[styles.row, { flexDirection: isRTL ? 'row-reverse' : 'row' }]}>
        <View style={styles.titleBox}>
          <Text
            style={[styles.title, { textAlign: isRTL ? 'right' : 'left' }]}
            numberOfLines={1}
          >
            {title}
          </Text>
          {subtitle ? (
            <Text
              style={[styles.subtitle, { textAlign: isRTL ? 'right' : 'left' }]}
              numberOfLines={1}
            >
              {subtitle}
            </Text>
          ) : null}
        </View>
        <View style={styles.actions}>
          {right}
          <LanguageToggle />
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    backgroundColor: colors.primary,
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing.lg,
    borderBottomLeftRadius: radius.xl,
    borderBottomRightRadius: radius.xl,
  },
  row: {
    alignItems: 'center',
    gap: spacing.sm,
  },
  titleBox: {
    flex: 1,
  },
  title: {
    color: colors.white,
    fontSize: 20,
    fontWeight: '800',
  },
  subtitle: {
    color: 'rgba(255,255,255,0.85)',
    fontSize: 12,
    marginTop: 2,
  },
  actions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
});
