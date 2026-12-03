import React from 'react';
import { StyleSheet, Text, TextInput, View } from 'react-native';

import { useLanguage } from '../i18n/LanguageProvider';
import { colors, radius, spacing, urduText } from '../theme/theme';

type Props = {
  label: string;
  value: string;
  onChangeText: (next: string) => void;
  placeholder?: string;
  suffix?: string;
  hint?: string;
  invalid?: boolean;
  maxLength?: number;
  /** 'numeric' 이면 숫자 키패드 */
  numeric?: boolean;
};

/** 라벨 + 입력칸 (숫자·날짜 공용) */
export function FormField({
  label,
  value,
  onChangeText,
  placeholder,
  suffix,
  hint,
  invalid,
  maxLength,
  numeric = true,
}: Props) {
  const { isRTL } = useLanguage();

  return (
    <View style={styles.wrap}>
      <Text
        style={[styles.label, { textAlign: isRTL ? 'right' : 'left' }, isRTL ? urduText : null]}
      >
        {label}
      </Text>
      <View
        style={[
          styles.inputRow,
          { flexDirection: isRTL ? 'row-reverse' : 'row' },
          invalid && styles.inputRowInvalid,
        ]}
      >
        <TextInput
          value={value}
          onChangeText={onChangeText}
          placeholder={placeholder}
          placeholderTextColor={colors.textFaint}
          keyboardType={numeric ? 'numeric' : 'default'}
          inputMode={numeric ? 'numeric' : 'text'}
          maxLength={maxLength}
          style={[styles.input, { textAlign: isRTL ? 'right' : 'left' }]}
        />
        {suffix ? <Text style={styles.suffix}>{suffix}</Text> : null}
      </View>
      {hint ? (
        <Text
          style={[styles.hint, { textAlign: isRTL ? 'right' : 'left' }, isRTL ? urduText : null]}
        >
          {hint}
        </Text>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    marginBottom: spacing.md,
  },
  label: {
    fontSize: 12,
    fontWeight: '700',
    color: colors.textMuted,
    marginBottom: 6,
  },
  inputRow: {
    alignItems: 'center',
    gap: spacing.sm,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.md,
    backgroundColor: colors.surface,
    paddingHorizontal: spacing.md,
    height: 46,
  },
  inputRowInvalid: {
    borderColor: colors.danger,
    backgroundColor: colors.dangerSoft,
  },
  input: {
    flex: 1,
    fontSize: 15,
    color: colors.text,
    paddingVertical: 0,
  },
  suffix: {
    fontSize: 13,
    color: colors.textFaint,
    fontWeight: '600',
  },
  hint: {
    fontSize: 11,
    color: colors.textFaint,
    marginTop: 4,
    lineHeight: 16,
  },
});
