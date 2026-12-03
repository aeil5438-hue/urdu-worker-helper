import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

import { useLanguage } from '../i18n/LanguageProvider';
import type { EmergencyContact } from '../data/emergency';
import { colors, radius, shadow, spacing } from '../theme/theme';
import { placeCall } from '../utils/call';

const TONE: Record<
  EmergencyContact['tone'],
  { bg: string; fg: string; sub: string; border: string }
> = {
  danger: { bg: colors.danger, fg: colors.white, sub: 'rgba(255,255,255,0.9)', border: colors.danger },
  primary: { bg: colors.primary, fg: colors.white, sub: 'rgba(255,255,255,0.9)', border: colors.primary },
  info: { bg: colors.info, fg: colors.white, sub: 'rgba(255,255,255,0.9)', border: colors.info },
  neutral: { bg: colors.surface, fg: colors.text, sub: colors.textMuted, border: colors.border },
};

type Props = { contact: EmergencyContact };

/** 큰 원터치 전화 버튼 */
export function CallButton({ contact }: Props) {
  const { bi, isRTL, t } = useLanguage();
  const tone = TONE[contact.tone];

  return (
    <Pressable
      onPress={() =>
        placeCall(contact.number, {
          title: t('callConfirmTitle'),
          body: t('callConfirmBody', { name: bi(contact.name), number: contact.number }),
          cancel: t('cancel'),
          confirm: t('call'),
          failure: t('callFailed', { number: contact.number }),
        })
      }
      accessibilityRole="button"
      accessibilityLabel={`${contact.number} ${bi(contact.name)}`}
      style={({ pressed }) => [
        styles.button,
        contact.featured && styles.featured,
        {
          backgroundColor: tone.bg,
          borderColor: tone.border,
          flexDirection: isRTL ? 'row-reverse' : 'row',
        },
        pressed && { opacity: 0.85, transform: [{ scale: 0.995 }] },
      ]}
    >
      <View
        style={[
          styles.iconCircle,
          {
            backgroundColor:
              contact.tone === 'neutral' ? colors.primarySoft : 'rgba(255,255,255,0.2)',
          },
        ]}
      >
        <Ionicons
          name={contact.icon}
          size={contact.featured ? 26 : 20}
          color={contact.tone === 'neutral' ? colors.primary : colors.white}
        />
      </View>

      <View style={styles.textBox}>
        <Text
          style={[
            styles.number,
            { color: tone.fg, textAlign: isRTL ? 'right' : 'left' },
            contact.featured && { fontSize: 26 },
          ]}
        >
          {contact.number}
        </Text>
        <Text
          style={[
            styles.name,
            { color: tone.fg, textAlign: isRTL ? 'right' : 'left' },
            { writingDirection: isRTL ? 'rtl' : 'ltr' },
          ]}
        >
          {bi(contact.name)}
        </Text>
        <Text
          style={[
            styles.when,
            { color: tone.sub, textAlign: isRTL ? 'right' : 'left' },
            { writingDirection: isRTL ? 'rtl' : 'ltr' },
          ]}
          numberOfLines={2}
        >
          {bi(contact.when)}
        </Text>
        <Text
          style={[
            styles.hours,
            {
              color: contact.tone === 'neutral' ? colors.textFaint : 'rgba(255,255,255,0.75)',
              textAlign: isRTL ? 'right' : 'left',
              writingDirection: isRTL ? 'rtl' : 'ltr',
            },
          ]}
        >
          {`${t('callHours')} · ${bi(contact.hours)}`}
        </Text>
      </View>

      <Ionicons
        name="call"
        size={contact.featured ? 24 : 20}
        color={contact.tone === 'neutral' ? colors.primary : colors.white}
      />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    alignItems: 'center',
    gap: spacing.md,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.lg,
    borderRadius: radius.lg,
    borderWidth: 1,
    marginBottom: spacing.md,
    ...shadow.card,
  },
  featured: {
    paddingVertical: spacing.xl,
  },
  iconCircle: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
  },
  textBox: {
    flex: 1,
    gap: 2,
  },
  number: {
    fontSize: 20,
    fontWeight: '800',
    letterSpacing: 0.4,
  },
  name: {
    fontSize: 14,
    fontWeight: '700',
  },
  when: {
    fontSize: 12,
    lineHeight: 18,
  },
  hours: {
    fontSize: 11,
    marginTop: 2,
  },
});
