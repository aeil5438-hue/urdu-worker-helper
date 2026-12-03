import React, { useCallback, useEffect, useState } from 'react';
import { Linking, Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import * as Clipboard from 'expo-clipboard';

import { useLanguage } from '../i18n/LanguageProvider';
import {
  MINI_APP_URL,
  buildShareText,
  loadBadgeState,
  whatsappShareUrl,
  type BadgeState,
} from '../services/badges';
import { colors, radius, shadow, spacing, urduText } from '../theme/theme';

type Props = {
  /** 값이 바뀌면 뱃지를 다시 계산합니다 (화면에 돌아올 때 갱신용) */
  refreshKey?: number;
  /** true 면 한 줄 요약만 보여 줍니다 (출근·급여 요약 영역) */
  compact?: boolean;
  /** 공유 버튼 표시 여부 */
  showShare?: boolean;
};

/**
 * 🏆 퀴즈 연속 학습일 + 출근 기록 뱃지
 * 왓츠앱 원터치 공유(https://wa.me/?text=...) 버튼을 함께 제공합니다.
 */
export function BadgeStrip({ refreshKey = 0, compact = false, showShare = false }: Props) {
  const { t, bi, isRTL } = useLanguage();
  const [state, setState] = useState<BadgeState | null>(null);
  const [shareNote, setShareNote] = useState('');

  useEffect(() => {
    let mounted = true;
    loadBadgeState()
      .then((next) => {
        if (mounted) setState(next);
      })
      .catch(() => undefined);
    return () => {
      mounted = false;
    };
  }, [refreshKey]);

  const share = useCallback(async () => {
    if (!state) return;
    const text = bi(buildShareText(state));
    try {
      const supported = await Linking.canOpenURL('https://wa.me/');
      if (!supported) throw new Error('unsupported');
      await Linking.openURL(whatsappShareUrl(text));
      setShareNote('');
    } catch {
      try {
        await Clipboard.setStringAsync(MINI_APP_URL);
        setShareNote(t('badgeShareFail', { url: MINI_APP_URL }));
      } catch {
        setShareNote(t('badgeShareFail', { url: MINI_APP_URL }));
      }
    }
  }, [bi, state, t]);

  if (!state) return null;

  const textAlign = isRTL ? 'right' : 'left';
  const textDir = isRTL ? urduText : null;
  const level = state.current;

  if (compact) {
    return (
      <View style={[styles.compactRow, { flexDirection: isRTL ? 'row-reverse' : 'row' }]}>
        <Text style={styles.compactEmoji}>{level.emoji}</Text>
        <View style={styles.compactBox}>
          <Text style={[styles.compactName, { textAlign }, textDir]}>{bi(level.name)}</Text>
          <Text style={styles.compactMeta}>
            {t('badgeStreak')} {state.input.streak} · {t('badgeAttendance')} {state.input.attendanceDays}
          </Text>
        </View>
        {showShare ? (
          <Pressable
            onPress={share}
            accessibilityRole="button"
            style={({ pressed }) => [styles.waSmall, pressed && { opacity: 0.85 }]}
          >
            <Ionicons name="logo-whatsapp" size={15} color={colors.white} />
          </Pressable>
        ) : null}
      </View>
    );
  }

  return (
    <View style={styles.card}>
      <View style={[styles.head, { flexDirection: isRTL ? 'row-reverse' : 'row' }]}>
        <Text style={styles.emoji}>{level.emoji}</Text>
        <View style={styles.headBox}>
          <Text style={styles.label}>{t('badgeTitle')}</Text>
          <Text style={[styles.name, { textAlign }, textDir]}>{bi(level.name)}</Text>
        </View>
        <View style={styles.counts}>
          <Text style={styles.countValue}>{state.input.streak}</Text>
          <Text style={styles.countLabel}>{t('badgeStreak')}</Text>
        </View>
        <View style={styles.counts}>
          <Text style={styles.countValue}>{state.input.attendanceDays}</Text>
          <Text style={styles.countLabel}>{t('badgeAttendance')}</Text>
        </View>
      </View>

      <View style={styles.progressTrack}>
        <View style={[styles.progressFill, { width: `${Math.max(4, state.progress)}%` }]} />
      </View>
      <Text style={[styles.remaining, { textAlign }, textDir]}>
        {state.remaining ? bi(state.remaining) : t('badgeHowTo')}
      </Text>

      <View style={[styles.badgeRow, { flexDirection: isRTL ? 'row-reverse' : 'row' }]}>
        {[level].map((item) => (
          <Text key={item.id} style={styles.badgePill}>
            {item.emoji} {bi(item.name)}
          </Text>
        ))}
        {state.next ? (
          <Text style={styles.badgePillMuted}>
            {t('badgeNext')} {state.next.emoji} {bi(state.next.name)}
          </Text>
        ) : null}
      </View>

      {showShare ? (
        <>
          <Pressable
            onPress={share}
            accessibilityRole="button"
            style={({ pressed }) => [styles.waButton, pressed && { opacity: 0.88 }]}
          >
            <Ionicons name="logo-whatsapp" size={18} color={colors.white} />
            <Text style={styles.waText}>{t('badgeShare')}</Text>
          </Pressable>
          {shareNote ? (
            <Text style={[styles.waNote, { textAlign }, textDir]}>{shareNote}</Text>
          ) : null}
        </>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    padding: spacing.md,
    borderWidth: 1,
    borderColor: colors.primarySoft,
    marginBottom: spacing.md,
    ...shadow.card,
  },
  head: { alignItems: 'center', gap: spacing.sm },
  emoji: { fontSize: 28 },
  headBox: { flex: 1 },
  label: { fontSize: 10.5, fontWeight: '700', color: colors.textFaint },
  name: { fontSize: 15, fontWeight: '900', color: colors.text },
  counts: { alignItems: 'center', minWidth: 44 },
  countValue: { fontSize: 16, fontWeight: '900', color: colors.primaryDark },
  countLabel: { fontSize: 9, color: colors.textFaint, marginTop: 1, textAlign: 'center' },
  progressTrack: {
    height: 7,
    borderRadius: radius.pill,
    backgroundColor: colors.primarySoft,
    marginTop: spacing.md,
    overflow: 'hidden',
  },
  progressFill: { height: 7, borderRadius: radius.pill, backgroundColor: colors.primary },
  remaining: { fontSize: 10.5, lineHeight: 16, color: colors.textMuted, marginTop: 6 },
  badgeRow: { gap: 6, marginTop: spacing.sm, flexWrap: 'wrap' },
  badgePill: {
    fontSize: 10.5,
    fontWeight: '800',
    color: colors.primaryDark,
    backgroundColor: colors.primarySoft,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: radius.pill,
    overflow: 'hidden',
  },
  badgePillMuted: {
    fontSize: 10.5,
    fontWeight: '700',
    color: colors.textFaint,
    backgroundColor: colors.background,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: radius.pill,
    overflow: 'hidden',
  },
  waButton: {
    marginTop: spacing.md,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: '#25D366',
    borderRadius: radius.md,
    paddingVertical: 11,
  },
  waText: { color: colors.white, fontSize: 12.5, fontWeight: '800' },
  waNote: { fontSize: 10.5, lineHeight: 16, color: colors.textFaint, marginTop: 5 },
  compactRow: {
    alignItems: 'center',
    gap: spacing.sm,
    backgroundColor: 'rgba(255,255,255,0.14)',
    borderRadius: radius.md,
    paddingHorizontal: spacing.md,
    paddingVertical: 8,
    marginTop: spacing.md,
  },
  compactEmoji: { fontSize: 20 },
  compactBox: { flex: 1 },
  compactName: { fontSize: 12.5, fontWeight: '800', color: colors.white },
  compactMeta: { fontSize: 9.5, color: 'rgba(255,255,255,0.8)', marginTop: 1 },
  waSmall: {
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: '#25D366',
    alignItems: 'center',
    justifyContent: 'center',
  },
});
