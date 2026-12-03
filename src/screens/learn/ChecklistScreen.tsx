import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Alert, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';

import { BackButton } from '../../components/BackButton';
import { ChecklistRow } from '../../components/ChecklistRow';
import { Header } from '../../components/Header';
import { CHECKLIST_GROUPS, TOTAL_CHECKLIST_COUNT } from '../../data/checklist';
import { useLanguage } from '../../i18n/LanguageProvider';
import { colors, radius, shadow, spacing, urduText } from '../../theme/theme';

const CHECK_STORAGE_KEY = 'uwh.checklist.v1';

type Props = { onBack: () => void };

/** 입국·근무·퇴사 단계별 필수 체크리스트 */
export function ChecklistScreen({ onBack }: Props) {
  const { bi, isRTL, t } = useLanguage();
  const [checked, setChecked] = useState<Record<string, boolean>>({});
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    let mounted = true;
    AsyncStorage.getItem(CHECK_STORAGE_KEY)
      .then((raw) => {
        if (!mounted || !raw) return;
        const parsed: unknown = JSON.parse(raw);
        if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) {
          setChecked(parsed as Record<string, boolean>);
        }
      })
      .catch(() => undefined)
      .finally(() => {
        if (mounted) setHydrated(true);
      });
    return () => {
      mounted = false;
    };
  }, []);

  const toggle = useCallback(
    (id: string) => {
      setChecked((prev) => {
        const next = { ...prev, [id]: !prev[id] };
        if (hydrated) {
          AsyncStorage.setItem(CHECK_STORAGE_KEY, JSON.stringify(next)).catch(() => undefined);
        }
        return next;
      });
    },
    [hydrated],
  );

  const reset = useCallback(() => {
    Alert.alert(t('checklistReset'), t('checklistResetConfirm'), [
      { text: t('cancel'), style: 'cancel' },
      {
        text: 'OK',
        style: 'destructive',
        onPress: () => {
          setChecked({});
          AsyncStorage.removeItem(CHECK_STORAGE_KEY).catch(() => undefined);
        },
      },
    ]);
  }, [t]);

  const doneCount = useMemo(() => Object.values(checked).filter(Boolean).length, [checked]);
  const percent = TOTAL_CHECKLIST_COUNT === 0 ? 0 : Math.round((doneCount / TOTAL_CHECKLIST_COUNT) * 100);
  const textAlign = isRTL ? 'right' : 'left';
  const textDir = isRTL ? urduText : null;

  return (
    <View style={styles.screen}>
      <Header title={t('checklistScreenTitle')} subtitle={t('appName')} right={<BackButton onPress={onBack} label={t('back')} />} />

      <ScrollView style={styles.scroll} contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        <View style={styles.checkCard}>
          <View style={[styles.checkHeader, { flexDirection: isRTL ? 'row-reverse' : 'row' }]}>
            <View style={styles.checkHeaderText}>
              <Text style={[styles.checkTitle, { textAlign }, textDir]}>{t('checklistTitle')}</Text>
              <Text style={[styles.checkHint, { textAlign }, textDir]}>{t('checklistHint')}</Text>
            </View>
            <Pressable
              onPress={reset}
              accessibilityRole="button"
              hitSlop={8}
              style={({ pressed }) => [styles.resetButton, pressed && { opacity: 0.6 }]}
            >
              <Ionicons name="refresh" size={18} color={colors.textMuted} />
            </Pressable>
          </View>

          <View style={[styles.progressRow, { flexDirection: isRTL ? 'row-reverse' : 'row' }]}>
            <Text style={styles.progressText}>
              {doneCount}/{TOTAL_CHECKLIST_COUNT}
            </Text>
            <View style={styles.progressTrack}>
              <View style={[styles.progressFill, { width: `${percent}%` }]} />
            </View>
            <Text style={styles.progressText}>{percent}%</Text>
          </View>

          {CHECKLIST_GROUPS.map((group) => (
            <View key={group.id} style={styles.checkGroup}>
              <Text style={[styles.checkGroupTitle, { textAlign }, textDir]}>{bi(group.title)}</Text>
              <Text style={[styles.checkGroupCaption, { textAlign }, textDir]}>{bi(group.caption)}</Text>
              {group.items.map((item) => (
                <ChecklistRow
                  key={item.id}
                  text={bi(item.text)}
                  checked={Boolean(checked[item.id])}
                  onPress={() => toggle(item.id)}
                  rtl={isRTL}
                />
              ))}
            </View>
          ))}
        </View>

        <Text style={[styles.disclaimer, { textAlign }, textDir]}>{t('disclaimer')}</Text>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  scroll: { flex: 1 },
  content: { padding: spacing.lg, paddingBottom: spacing.xxl },
  checkCard: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    padding: spacing.lg,
    ...shadow.card,
  },
  checkHeader: { alignItems: 'flex-start', gap: spacing.sm },
  checkHeaderText: { flex: 1 },
  checkTitle: { fontSize: 16, fontWeight: '800', color: colors.text },
  checkHint: { fontSize: 12, color: colors.textFaint, marginTop: 2, lineHeight: 18 },
  resetButton: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: colors.background,
    alignItems: 'center',
    justifyContent: 'center',
  },
  progressRow: { alignItems: 'center', gap: spacing.sm, marginTop: spacing.md, marginBottom: spacing.sm },
  progressTrack: { flex: 1, height: 8, borderRadius: 4, backgroundColor: colors.primarySoft, overflow: 'hidden' },
  progressFill: { height: '100%', backgroundColor: colors.primary, borderRadius: 4 },
  progressText: { fontSize: 11, color: colors.textMuted, fontWeight: '700', minWidth: 30, textAlign: 'center' },
  checkGroup: { marginTop: spacing.md },
  checkGroupTitle: { fontSize: 14, fontWeight: '700', color: colors.primaryDark },
  checkGroupCaption: { fontSize: 11, color: colors.textFaint, marginTop: 2, marginBottom: 4 },
  disclaimer: { fontSize: 11, lineHeight: 18, color: colors.textFaint, marginTop: spacing.lg },
});
