import React from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { TRUST, type TrustId } from '../data/trust';
import { useLanguage } from '../i18n/LanguageProvider';
import { colors, radius, spacing } from '../theme/theme';

type Props = {
  id: TrustId;
  /** 주의가 필요한 정보(예: 바뀔 수 있는 금액)면 주황색 */
  warn?: boolean;
};

/** 🕓 마지막 확인 2026-12-13 · 요약 · 📄 출처 — 작은 알약 3개 */
export function TrustBadge({ id, warn = false }: Props) {
  const { t, bi, isRTL } = useLanguage();
  const trust = TRUST[id];

  const pills: string[] = [
    `🕓 ${t('trustChecked')} ${trust.checked}`,
    bi(trust.label),
    `📄 ${bi(trust.source)}`,
  ];

  return (
    <View style={[styles.row, { flexDirection: isRTL ? 'row-reverse' : 'row' }]}>
      {pills.map((text, index) => (
        <Text key={`${id}-${index}`} style={[styles.pill, warn && styles.pillWarn]}>
          {text}
        </Text>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexWrap: 'wrap', gap: spacing.xs + 1, marginTop: spacing.xs + 2 },
  pill: {
    fontSize: 9.5,
    lineHeight: 14,
    fontWeight: '800',
    color: '#14532D',
    backgroundColor: '#ECFDF5',
    borderWidth: 1,
    borderColor: '#A7F3D0',
    borderRadius: radius.pill,
    paddingHorizontal: 8,
    paddingVertical: 2,
    overflow: 'hidden',
  },
  pillWarn: {
    color: '#7C2D12',
    backgroundColor: '#FFF7ED',
    borderColor: '#FED7AA',
  },
  note: {
    fontSize: 10,
    lineHeight: 15,
    color: colors.textMuted,
    marginTop: spacing.xs + 1,
  },
});

/** 배지 아래 한 줄 주의 문구 */
export function TrustNote({ text }: { text: string }) {
  return <Text style={styles.note}>{text}</Text>;
}
