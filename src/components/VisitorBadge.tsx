import React, { useEffect, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

import { useLanguage } from '../i18n/LanguageProvider';
import {
  currentVisitStats,
  hasRemoteAnalytics,
  subscribeVisitStats,
  type VisitStats,
} from '../services/analytics';
import { colors, radius, spacing, urduText } from '../theme/theme';

/**
 * 오늘·누적 방문자 배지.
 * 서버(EXPO_PUBLIC_ANALYTICS_URL)가 연결되지 않으면 기기 집계임을 한 줄로 알립니다.
 */
export function VisitorBadge() {
  const { t, isRTL } = useLanguage();
  const [stats, setStats] = useState<VisitStats | null>(currentVisitStats);

  useEffect(() => subscribeVisitStats(setStats), []);

  const remote = hasRemoteAnalytics();
  const textAlign = isRTL ? 'right' : 'left';
  const textDir = isRTL ? urduText : null;

  return (
    <View style={styles.wrap}>
      <View style={[styles.row, { flexDirection: isRTL ? 'row-reverse' : 'row' }]}>
        <View style={styles.head}>
          <Ionicons name="people-outline" size={15} color={colors.primaryDark} />
          <Text style={[styles.title, { textAlign }, textDir]}>{t('visitorTitle')}</Text>
        </View>
        <View style={[styles.pills, { flexDirection: isRTL ? 'row-reverse' : 'row' }]}>
          <View style={styles.pill}>
            <Text style={styles.pillText}>
              {t('visitorToday', { count: stats ? stats.todayVisits : '-' })}
            </Text>
          </View>
          <View style={[styles.pill, styles.pillSoft]}>
            <Text style={[styles.pillText, styles.pillTextSoft]}>
              {t('visitorTotal', { count: stats ? stats.totalVisits : '-' })}
            </Text>
          </View>
          {!remote && stats ? <Text style={styles.localTag}>{t('visitorLocal')}</Text> : null}
        </View>
      </View>
      {!remote ? (
        <Text style={[styles.notice, { textAlign }, textDir]}>{t('visitorLocalNotice')}</Text>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    paddingHorizontal: spacing.md,
    paddingVertical: 10,
    marginBottom: spacing.md,
  },
  row: {
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.sm,
    flexWrap: 'wrap',
  },
  head: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  title: { fontSize: 12, fontWeight: '800', color: colors.primaryDark },
  pills: { alignItems: 'center', gap: 6 },
  pill: {
    backgroundColor: colors.primary,
    borderRadius: radius.pill,
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  pillSoft: { backgroundColor: colors.primarySoft },
  pillText: { fontSize: 11.5, fontWeight: '800', color: colors.white },
  pillTextSoft: { color: colors.primaryDark },
  localTag: { fontSize: 10, color: colors.textFaint, fontWeight: '600' },
  notice: { fontSize: 10.5, lineHeight: 16, color: colors.textFaint, marginTop: 6 },
});
