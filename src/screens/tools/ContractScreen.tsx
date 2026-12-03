import React, { useCallback, useRef, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import * as Clipboard from 'expo-clipboard';

import { BackButton } from '../../components/BackButton';
import { Header } from '../../components/Header';
import { CONTRACT_COPY_TEMPLATES, CONTRACT_GROUPS } from '../../data/contractCheck';
import { useLanguage } from '../../i18n/LanguageProvider';
import { colors, radius, shadow, spacing, urduText } from '../../theme/theme';
import { placeCall } from '../../utils/call';

type Props = { onBack: () => void };

const HOTLINES = [
  { number: '1350', name: { ur: 'محکمہ محنت مشورہ', ko: '고용노동부 상담' } },
  { number: '1577-0071', name: { ur: 'غیر ملکی افرادی قوت مشاورت', ko: '외국인력상담센터' } },
];

export function ContractScreen({ onBack }: Props) {
  const { t, bi, isRTL } = useLanguage();
  const [expandedId, setExpandedId] = useState<string | null>('written-copy');
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const textAlign = isRTL ? 'right' : 'left';
  const textDir = isRTL ? urduText : null;

  const copy = useCallback(
    async (id: string, text: string) => {
      try {
        await Clipboard.setStringAsync(text);
        setCopiedId(id);
        if (timer.current) clearTimeout(timer.current);
        timer.current = setTimeout(() => setCopiedId(null), 1800);
      } catch {
        setCopiedId(null);
      }
    },
    [],
  );

  const callHotline = (number: string, name: string) =>
    placeCall(number, {
      title: t('callConfirmTitle'),
      body: t('callConfirmBody', { name, number }),
      cancel: t('cancel'),
      confirm: t('call'),
      failure: t('callFailed', { number }),
    });

  return (
    <View style={styles.screen}>
      <Header
        title={t('toolContractTitle')}
        subtitle={t('appName')}
        right={<BackButton onPress={onBack} label={t('back')} />}
      />

      <ScrollView style={styles.scroll} contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        <Text style={[styles.intro, { textAlign }, textDir]}>{t('contractIntro')}</Text>

        <View style={[styles.callRow, { flexDirection: isRTL ? 'row-reverse' : 'row' }]}>
          {HOTLINES.map((hotline) => (
            <Pressable
              key={hotline.number}
              onPress={() => callHotline(hotline.number, bi(hotline.name))}
              style={({ pressed }) => [styles.callChip, pressed && { opacity: 0.8 }]}
            >
              <Ionicons name="call" size={16} color={colors.white} />
              <View style={styles.callChipText}>
                <Text style={styles.callNumber}>{hotline.number}</Text>
                <Text style={styles.callName} numberOfLines={1}>
                  {bi(hotline.name)}
                </Text>
              </View>
            </Pressable>
          ))}
        </View>

        {CONTRACT_GROUPS.map((group) => (
          <View key={group.id} style={styles.group}>
            <View style={[styles.groupHeader, { flexDirection: isRTL ? 'row-reverse' : 'row' }]}>
              <View style={styles.groupIcon}>
                <Ionicons name={group.icon} size={18} color={colors.primary} />
              </View>
              <View style={styles.groupTextBox}>
                <Text style={[styles.groupTitle, { textAlign }, textDir]}>{bi(group.title)}</Text>
                <Text style={[styles.groupCaption, { textAlign }, textDir]}>{bi(group.caption)}</Text>
              </View>
            </View>

            {group.items.map((item) => {
              const expanded = expandedId === item.id;
              return (
                <View key={item.id} style={styles.itemCard}>
                  <Pressable
                    onPress={() => setExpandedId((prev) => (prev === item.id ? null : item.id))}
                    accessibilityRole="button"
                    accessibilityState={{ expanded }}
                    style={({ pressed }) => [
                      styles.itemHeader,
                      { flexDirection: isRTL ? 'row-reverse' : 'row' },
                      pressed && { opacity: 0.8 },
                    ]}
                  >
                    <Text style={[styles.itemTitle, { textAlign }, textDir]} numberOfLines={expanded ? undefined : 2}>
                      {bi(item.title)}
                    </Text>
                    <Ionicons
                      name={expanded ? 'chevron-up' : 'chevron-down'}
                      size={18}
                      color={colors.textFaint}
                    />
                  </Pressable>

                  {expanded ? (
                    <View style={styles.itemBody}>
                      <Text style={[styles.itemDetail, { textAlign }, textDir]}>{bi(item.detail)}</Text>
                      <View style={[styles.askBox, { flexDirection: isRTL ? 'row-reverse' : 'row' }]}>
                        <Ionicons name="chatbubble-ellipses-outline" size={15} color={colors.primaryDark} />
                        <View style={styles.askTextBox}>
                          <Text style={[styles.askLabel, { textAlign }, textDir]}>{t('contractAskLabel')}</Text>
                          <Text style={[styles.askText, { textAlign }, textDir]}>{bi(item.ask)}</Text>
                        </View>
                      </View>
                    </View>
                  ) : null}
                </View>
              );
            })}
          </View>
        ))}

        <View style={styles.copySection}>
          <Text style={[styles.sectionTitle, { textAlign }, textDir]}>{t('copyTitle')}</Text>

          {CONTRACT_COPY_TEMPLATES.map((template) => (
            <View key={template.id} style={styles.copyCard}>
              <Text style={[styles.copyTitle, { textAlign }, textDir]}>{bi(template.title)}</Text>
              <Text style={[styles.copySituation, { textAlign }, textDir]}>{bi(template.situation)}</Text>
              <Text style={[styles.copyPreview, { textAlign: 'left' }]} numberOfLines={4}>
                {template.ko}
              </Text>
              <Text style={[styles.copyUrdu, { textAlign: 'right' }, urduText]} numberOfLines={3}>
                {template.ur}
              </Text>
              <Pressable
                onPress={() => copy(template.id, template.ko)}
                style={({ pressed }) => [styles.copyButton, pressed && { opacity: 0.8 }]}
              >
                <Ionicons
                  name={copiedId === template.id ? 'checkmark-circle' : 'copy-outline'}
                  size={16}
                  color={colors.primaryDark}
                />
                <Text style={styles.copyButtonText}>
                  {copiedId === template.id ? t('copied') : t('copy')}
                </Text>
              </Pressable>
            </View>
          ))}
        </View>

        <Text style={[styles.notice, { textAlign }, textDir]}>{t('disclaimer')}</Text>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  scroll: { flex: 1 },
  content: { padding: spacing.lg, paddingBottom: spacing.xxl },
  intro: { fontSize: 13, lineHeight: 21, color: colors.textMuted, marginBottom: spacing.md },
  callRow: { gap: spacing.sm, marginBottom: spacing.lg },
  callChip: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    backgroundColor: colors.primary,
    borderRadius: radius.md,
    paddingHorizontal: spacing.md,
    paddingVertical: 10,
  },
  callChipText: { flex: 1 },
  callNumber: { color: colors.white, fontSize: 15, fontWeight: '800' },
  callName: { color: 'rgba(255,255,255,0.85)', fontSize: 10.5 },
  group: { marginBottom: spacing.lg },
  groupHeader: { alignItems: 'center', gap: spacing.sm, marginBottom: spacing.sm },
  groupIcon: {
    width: 32,
    height: 32,
    borderRadius: 10,
    backgroundColor: colors.primarySoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  groupTextBox: { flex: 1 },
  groupTitle: { fontSize: 15, fontWeight: '800', color: colors.text },
  groupCaption: { fontSize: 11.5, color: colors.textFaint, marginTop: 2, lineHeight: 17 },
  itemCard: {
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    marginBottom: spacing.sm,
    overflow: 'hidden',
    ...shadow.card,
  },
  itemHeader: { alignItems: 'center', gap: spacing.sm, padding: spacing.md },
  itemTitle: { flex: 1, fontSize: 14, fontWeight: '700', color: colors.text, lineHeight: 21 },
  itemBody: { paddingHorizontal: spacing.md, paddingBottom: spacing.md, borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: colors.border, paddingTop: spacing.md },
  itemDetail: { fontSize: 13.5, lineHeight: 23, color: colors.text },
  askBox: {
    marginTop: spacing.md,
    gap: spacing.sm,
    backgroundColor: colors.primarySoft,
    borderRadius: radius.sm,
    padding: spacing.sm,
  },
  askTextBox: { flex: 1 },
  askLabel: { fontSize: 10.5, fontWeight: '800', color: colors.primaryDark, marginBottom: 2 },
  askText: { fontSize: 12.5, lineHeight: 19, color: colors.primaryDark },
  copySection: { marginTop: spacing.md },
  sectionTitle: { fontSize: 16, fontWeight: '800', color: colors.text, marginBottom: spacing.sm },
  copyCard: {
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    padding: spacing.md,
    marginBottom: spacing.sm,
    ...shadow.card,
  },
  copyTitle: { fontSize: 14, fontWeight: '800', color: colors.text },
  copySituation: { fontSize: 11.5, color: colors.textFaint, marginTop: 2 },
  copyPreview: {
    marginTop: spacing.sm,
    fontSize: 11.5,
    lineHeight: 18,
    color: colors.textMuted,
    backgroundColor: colors.background,
    borderRadius: radius.sm,
    padding: spacing.sm,
  },
  copyUrdu: { fontSize: 11.5, lineHeight: 20, color: colors.textMuted, marginTop: 6 },
  copyButton: {
    alignSelf: 'flex-start',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginTop: spacing.sm,
    backgroundColor: colors.primarySoft,
    paddingHorizontal: spacing.md,
    paddingVertical: 7,
    borderRadius: radius.pill,
  },
  copyButtonText: { fontSize: 12, fontWeight: '700', color: colors.primaryDark },
  notice: { fontSize: 11, lineHeight: 18, color: colors.textFaint, marginTop: spacing.md },
});
