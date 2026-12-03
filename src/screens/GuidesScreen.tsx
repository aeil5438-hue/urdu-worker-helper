import React, { useMemo, useState } from 'react';
import { FlatList, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

import { Accordion } from '../components/Accordion';
import { BackButton } from '../components/BackButton';
import { Chip } from '../components/Chip';
import { Header } from '../components/Header';
import { GUIDE_CATEGORIES, GUIDE_INTRO } from '../data/guides';
import { useLanguage } from '../i18n/LanguageProvider';
import { colors, radius, spacing, urduText } from '../theme/theme';

/** 홈: 카테고리별 필수 주의사항 */
export function GuidesScreen({ onBack }: { onBack?: () => void }) {
  const { lang, bi, isRTL, t } = useLanguage();
  const [query, setQuery] = useState('');
  const [categoryId, setCategoryId] = useState<'all' | string>('all');
  const [expandedId, setExpandedId] = useState<string | null>(null);

  const categories = useMemo(
    () => (categoryId === 'all' ? GUIDE_CATEGORIES : GUIDE_CATEGORIES.filter((c) => c.id === categoryId)),
    [categoryId],
  );

  const keyword = query.trim().toLowerCase();

  const filtered = useMemo(() => {
    if (!keyword) return categories;
    return categories
      .map((category) => ({
        ...category,
        items: category.items.filter((item) => {
          const haystack = [item.title.ur, item.title.ko, item.summary.ur, item.summary.ko, item.body.ur, item.body.ko]
            .join(' ')
            .toLowerCase();
          return haystack.includes(keyword);
        }),
      }))
      .filter((category) => category.items.length > 0);
  }, [categories, keyword]);

  const total = filtered.reduce((sum, category) => sum + category.items.length, 0);

  return (
    <View style={styles.screen}>
      <Header
        title={t('appName')}
        subtitle={t('appSubtitle')}
        right={onBack ? <BackButton onPress={onBack} label={t('back')} /> : undefined}
      />

      <FlatList
        style={styles.list}
        data={filtered}
        keyExtractor={(category) => category.id}
        contentContainerStyle={styles.listContent}
        keyboardShouldPersistTaps="handled"
        ListHeaderComponent={
          <View>
            <View style={[styles.searchBox, { flexDirection: isRTL ? 'row-reverse' : 'row' }]}>
              <Ionicons name="search" size={18} color={colors.textFaint} />
              <TextInput
                value={query}
                onChangeText={setQuery}
                placeholder={t('searchPlaceholder')}
                placeholderTextColor={colors.textFaint}
                style={[styles.searchInput, { textAlign: isRTL ? 'right' : 'left' }, isRTL ? urduText : null]}
                returnKeyType="search"
                autoCorrect={false}
              />
              {query.length > 0 ? (
                <Ionicons name="close-circle" size={18} color={colors.textFaint} onPress={() => setQuery('')} />
              ) : null}
            </View>

            <Text style={[styles.intro, { textAlign: isRTL ? 'right' : 'left' }, isRTL ? urduText : null]}>
              {bi(GUIDE_INTRO)}
            </Text>

            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={[styles.chipRow, { flexDirection: isRTL ? 'row-reverse' : 'row' }]}
            >
              <Chip label={t('all')} active={categoryId === 'all'} onPress={() => setCategoryId('all')} rtl={isRTL} />
              {GUIDE_CATEGORIES.map((category) => (
                <Chip
                  key={category.id}
                  label={bi(category.title)}
                  active={categoryId === category.id}
                  onPress={() => setCategoryId(category.id)}
                  rtl={isRTL}
                />
              ))}
            </ScrollView>

            {total > 0 ? (
              <Text style={[styles.count, { textAlign: isRTL ? 'right' : 'left' }]}>
                {t('guideCount', { count: total })}
              </Text>
            ) : null}
          </View>
        }
        renderItem={({ item: category }) => (
          <View style={styles.section}>
            <View style={[styles.sectionHeader, { flexDirection: isRTL ? 'row-reverse' : 'row' }]}>
              <View style={styles.sectionIcon}>
                <Ionicons name={category.icon} size={18} color={colors.primary} />
              </View>
              <View style={styles.sectionTextBox}>
                <Text
                  style={[
                    styles.sectionTitle,
                    { textAlign: isRTL ? 'right' : 'left' },
                    isRTL ? urduText : null,
                  ]}
                >
                  {bi(category.title)}
                </Text>
                <Text
                  style={[
                    styles.sectionSubtitle,
                    { textAlign: isRTL ? 'right' : 'left' },
                    isRTL ? urduText : null,
                  ]}
                >
                  {bi(category.subtitle)}
                </Text>
              </View>
            </View>

            {category.items.map((guide) => (
              <Accordion
                key={guide.id}
                item={guide}
                expanded={expandedId === guide.id}
                onToggle={() => setExpandedId((prev) => (prev === guide.id ? null : guide.id))}
              />
            ))}
          </View>
        )}
        ListEmptyComponent={
          <View style={styles.empty}>
            <Ionicons name="search-outline" size={32} color={colors.textFaint} />
            <Text style={[styles.emptyText, { textAlign: 'center' }]}>{t('searchEmpty')}</Text>
          </View>
        }
        ListFooterComponent={
          <View style={styles.footer}>
            <Text
              style={[
                styles.footerText,
                { textAlign: isRTL ? 'right' : 'left' },
                isRTL ? urduText : null,
              ]}
            >
              {t('disclaimer')}
            </Text>
          </View>
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.background,
  },
  listContent: {
    padding: spacing.lg,
    paddingBottom: spacing.xxl,
  },
  list: {
    flex: 1,
  },
  searchBox: {
    alignItems: 'center',
    gap: spacing.sm,
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    paddingHorizontal: spacing.md,
    height: 44,
    marginBottom: spacing.md,
  },
  searchInput: {
    flex: 1,
    fontSize: 14,
    color: colors.text,
    paddingVertical: 0,
  },
  intro: {
    fontSize: 13,
    lineHeight: 21,
    color: colors.textMuted,
    marginBottom: spacing.md,
  },
  chipRow: {
    paddingVertical: 2,
  },
  count: {
    fontSize: 11,
    color: colors.textFaint,
    marginBottom: spacing.sm,
  },
  section: {
    marginBottom: spacing.lg,
  },
  sectionHeader: {
    alignItems: 'center',
    gap: spacing.sm,
    marginBottom: spacing.md,
    marginTop: spacing.xs,
  },
  sectionIcon: {
    width: 32,
    height: 32,
    borderRadius: 10,
    backgroundColor: colors.primarySoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  sectionTextBox: {
    flex: 1,
  },
  sectionTitle: {
    fontSize: 15,
    fontWeight: '800',
    color: colors.text,
  },
  sectionSubtitle: {
    fontSize: 12,
    color: colors.textFaint,
    marginTop: 1,
  },
  empty: {
    alignItems: 'center',
    gap: spacing.sm,
    paddingVertical: spacing.xxl,
  },
  emptyText: {
    fontSize: 13,
    color: colors.textFaint,
    lineHeight: 21,
  },
  footer: {
    paddingTop: spacing.sm,
  },
  footerText: {
    fontSize: 11,
    lineHeight: 18,
    color: colors.textFaint,
  },
});
