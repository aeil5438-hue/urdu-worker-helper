import React from 'react';
import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';

import { useLanguage } from '../i18n/LanguageProvider';
import { colors, radius, shadow, spacing, urduText } from '../theme/theme';

type Props = {
  role: 'user' | 'assistant';
  text: string;
  /** 답변을 만든 경로 (내장 FAQ / Gemini 등) */
  providerLabel?: string;
  notice?: string;
};

export function MessageBubble({ role, text, providerLabel, notice }: Props) {
  const { isRTL } = useLanguage();
  const isUser = role === 'user';

  return (
    <View
      style={[
        styles.row,
        { justifyContent: isUser ? (isRTL ? 'flex-start' : 'flex-end') : isRTL ? 'flex-end' : 'flex-start' },
      ]}
    >
      <View
        style={[
          styles.bubble,
          isUser ? styles.userBubble : styles.botBubble,
          isRTL ? { borderTopRightRadius: radius.lg, borderTopLeftRadius: 4 } : { borderTopLeftRadius: radius.lg, borderTopRightRadius: 4 },
        ]}
      >
        <Text
          style={[
            styles.text,
            isUser ? styles.userText : styles.botText,
            { textAlign: isRTL ? 'right' : 'left' },
            isRTL ? urduText : null,
          ]}
          selectable
        >
          {text}
        </Text>

        {providerLabel ? (
          <View style={[styles.providerRow, { justifyContent: isRTL ? 'flex-end' : 'flex-start' }]}>
            <Text style={styles.providerText}>{providerLabel}</Text>
          </View>
        ) : null}
        {notice ? (
          <Text style={[styles.notice, { textAlign: isRTL ? 'right' : 'left' }]}>{notice}</Text>
        ) : null}
      </View>
    </View>
  );
}

export function TypingBubble({ label }: { label: string }) {
  const { isRTL } = useLanguage();
  return (
    <View style={[styles.row, { justifyContent: isRTL ? 'flex-end' : 'flex-start' }]}>
      <View style={[styles.bubble, styles.botBubble, styles.typing]}>
        <ActivityIndicator size="small" color={colors.primary} />
        <Text style={styles.typingText}>{label}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    marginBottom: spacing.md,
  },
  bubble: {
    maxWidth: '88%',
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    borderRadius: radius.lg,
  },
  userBubble: {
    backgroundColor: colors.bubbleUser,
    borderTopRightRadius: 4,
  },
  botBubble: {
    backgroundColor: colors.bubbleBot,
    borderTopLeftRadius: 4,
    ...shadow.card,
  },
  text: {
    fontSize: 14.5,
    lineHeight: 25,
  },
  userText: {
    color: colors.white,
  },
  botText: {
    color: colors.text,
  },
  providerRow: {
    flexDirection: 'row',
    marginTop: spacing.sm,
  },
  providerText: {
    fontSize: 10,
    color: colors.textFaint,
    backgroundColor: colors.background,
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
    overflow: 'hidden',
  },
  notice: {
    marginTop: 6,
    fontSize: 11,
    lineHeight: 17,
    color: colors.accent,
  },
  typing: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  typingText: {
    fontSize: 13,
    color: colors.textMuted,
  },
});
