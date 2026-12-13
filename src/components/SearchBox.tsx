import React, { useCallback, useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

import { useLanguage } from '../i18n/LanguageProvider';
import { searchAll, type SearchResult } from '../services/search';
import { colors, radius, shadow, spacing, urduText } from '../theme/theme';

type Props = {
  onPick: (result: SearchResult) => void;
  /** 결과가 없을 때 AI에게 묻기 */
  onAskAi: () => void;
};

/** 🔍 통합 검색 — 입력하는 즉시 카드·답변·연락처·문장을 찾습니다 */
export function SearchBox({ onPick, onAskAi }: Props) {
  const { t, bi, lang, isRTL } = useLanguage();
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<SearchResult[]>([]);

  const run = useCallback(
    (value: string) => {
      setQuery(value);
      setResults(searchAll(value, lang));
    },
    [lang],
  );

  const clear = useCallback(() => {
    setQuery('');
    setResults([]);
  }, []);

  const textAlign = isRTL ? 'right' : 'left';
  const textDir = isRTL ? urduText : null;
  const hasText = query.trim().length > 0;

  const tagFor = (result: SearchResult) => {
    if (result.kind === 'tel') return t('searchTagTel');
    if (result.kind === 'faq') return t('searchTagFaq');
    if (result.kind === 'phrase') return t('searchTagPhrase');
    if (result.kind === 'guide') return t('searchTagGuide');
    return t('searchTagCard');
  };

  return (
    <View style={styles.wrap}>
      <View style={styles.inputRow}>
        <Ionicons name="search" size={16} color={colors.textFaint} />
        <TextInput
          value={query}
          onChangeText={run}
          placeholder={t('searchHomePlaceholder')}
          placeholderTextColor={colors.textFaint}
          style={[styles.input, { textAlign }, textDir]}
          returnKeyType="search"
          autoCorrect={false}
          accessibilityLabel={t('searchHomePlaceholder')}
        />
        {hasText ? (
          <Pressable onPress={clear} accessibilityRole="button" accessibilityLabel={t('close')} hitSlop={8}>
            <Ionicons name="close-circle" size={17} color={colors.textFaint} />
          </Pressable>
        ) : null}
      </View>

      {hasText ? (
        <View style={styles.results}>
          {results.length === 0 ? (
            <View style={styles.empty}>
              <Text style={[styles.emptyText, { textAlign }, textDir]}>{t('searchNoResult')}</Text>
              <Pressable
                onPress={onAskAi}
                accessibilityRole="button"
                style={({ pressed }) => [styles.askButton, pressed && { opacity: 0.85 }]}
              >
                <Text style={styles.askText}>{`💬 ${t('searchAskAi')}`}</Text>
              </Pressable>
            </View>
          ) : (
            results.map((result, index) => {
              const key =
                result.kind === 'card'
                  ? `c-${result.tab}-${result.key}`
                  : result.kind === 'tel'
                    ? `t-${result.number}`
                    : result.kind === 'faq'
                      ? `f-${result.faqId}`
                      : result.kind === 'phrase'
                        ? `p-${result.phraseId}`
                        : `g-${index}`;
              return (
                <Pressable
                  key={key}
                  onPress={() => onPick(result)}
                  accessibilityRole="button"
                  accessibilityLabel={bi(result.title)}
                  style={({ pressed }) => [styles.row, pressed && styles.rowPressed]}
                >
                  <Text style={styles.emoji}>{result.emoji}</Text>
                  <View style={styles.box}>
                    <Text style={[styles.title, { textAlign }, textDir]} numberOfLines={2}>
                      {bi(result.title)}
                    </Text>
                    <Text style={[styles.sub, { textAlign }, textDir]} numberOfLines={2}>
                      {bi(result.sub)}
                    </Text>
                  </View>
                  <Text style={[styles.tag, result.kind === 'tel' && styles.tagTel]}>
                    {tagFor(result)}
                  </Text>
                </Pressable>
              );
            })
          )}
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { marginBottom: spacing.md },
  inputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.md + 2,
    paddingHorizontal: spacing.md,
    minHeight: 44,
    ...shadow.card,
  },
  input: { flex: 1, fontSize: 13.5, color: colors.text, paddingVertical: 9 },
  results: { marginTop: spacing.sm },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 9,
    backgroundColor: colors.surface,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.border,
    borderRadius: radius.md,
    paddingVertical: 9,
    paddingHorizontal: 11,
    marginBottom: 6,
  },
  rowPressed: { borderColor: colors.primarySoft, backgroundColor: colors.primarySoft },
  emoji: { fontSize: 16 },
  box: { flex: 1 },
  title: { fontSize: 12.5, lineHeight: 17, fontWeight: '800', color: colors.text },
  sub: { fontSize: 10.5, lineHeight: 15, color: colors.textMuted, marginTop: 1 },
  tag: {
    fontSize: 9,
    fontWeight: '800',
    color: colors.primaryDark,
    backgroundColor: colors.primarySoft,
    borderRadius: radius.pill,
    paddingHorizontal: 6,
    paddingVertical: 2,
    overflow: 'hidden',
  },
  tagTel: { color: '#991B1B', backgroundColor: colors.dangerSoft },
  empty: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderStyle: 'dashed',
    borderColor: colors.border,
    borderRadius: radius.md,
    padding: spacing.md,
    alignItems: 'center',
  },
  emptyText: { fontSize: 11.5, lineHeight: 17, color: colors.textMuted, textAlign: 'center' },
  askButton: {
    marginTop: spacing.sm,
    paddingVertical: 7,
    paddingHorizontal: spacing.md,
    borderRadius: radius.pill,
    backgroundColor: colors.primarySoft,
  },
  askText: { fontSize: 11.5, fontWeight: '800', color: colors.primaryDark },
});
