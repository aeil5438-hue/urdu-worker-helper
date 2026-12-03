import React, { useCallback, useEffect, useState } from 'react';
import { Modal, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import * as Speech from 'expo-speech';

import { BackButton } from '../../components/BackButton';
import { Header } from '../../components/Header';
import { SPEAK_CARD_TOTAL, SPEAK_CATEGORIES, type SpeakCard } from '../../data/speakCards';
import { useLanguage } from '../../i18n/LanguageProvider';
import { colors, radius, shadow, spacing, urduText } from '../../theme/theme';

type Props = { onBack: () => void };

/**
 * 🔊 한국어 소리 카드
 * - 문장을 한국어(ko-KR) 음성으로 읽어 줍니다 (expo-speech).
 * - "큰 화면"을 누르면 한국인(의사·약사·관리자)에게 그대로 보여 줄 대형 카드가 열립니다.
 * - 음성 엔진이 없는 기기에서도 화면은 그대로 동작합니다.
 */
export function SpeakScreen({ onBack }: Props) {
  const { t, bi, isRTL } = useLanguage();
  const [bigCard, setBigCard] = useState<SpeakCard | null>(null);
  const [speakingId, setSpeakingId] = useState<string | null>(null);
  const [speechError, setSpeechError] = useState(false);

  // 화면을 떠날 때 음성을 멈춥니다.
  useEffect(() => {
    return () => {
      Speech.stop().catch(() => undefined);
    };
  }, []);

  const speak = useCallback(
    (card: SpeakCard) => {
      setSpeechError(false);
      setSpeakingId(card.id);
      try {
        Speech.stop().catch(() => undefined);
        Speech.speak(card.ko, {
          language: 'ko-KR',
          rate: 0.85,
          pitch: 1.0,
          onDone: () => setSpeakingId(null),
          onStopped: () => setSpeakingId(null),
          onError: () => {
            setSpeakingId(null);
            setSpeechError(true);
          },
        });
      } catch {
        setSpeakingId(null);
        setSpeechError(true);
      }
    },
    [],
  );

  const stop = useCallback(() => {
    Speech.stop()
      .catch(() => undefined)
      .finally(() => setSpeakingId(null));
  }, []);

  const textAlign = isRTL ? 'right' : 'left';
  const textDir = isRTL ? urduText : null;

  return (
    <View style={styles.screen}>
      <Header
        title={t('speakScreenTitle')}
        subtitle={t('appName')}
        right={<BackButton onPress={onBack} label={t('back')} />}
      />

      <ScrollView style={styles.scroll} contentContainerStyle={styles.content}>
        <Text style={[styles.intro, { textAlign }, textDir]}>{t('speakIntro')}</Text>
        <Text style={[styles.count, { textAlign }]}>{t('speakCardCount', { count: SPEAK_CARD_TOTAL })}</Text>

        {speechError ? (
          <View style={styles.errorBox}>
            <Ionicons name="volume-mute-outline" size={18} color={colors.danger} />
            <Text style={[styles.errorText, { textAlign }, textDir]}>{t('speakUnavailable')}</Text>
          </View>
        ) : null}

        {SPEAK_CATEGORIES.map((category) => (
          <View key={category.id} style={styles.section}>
            <View style={[styles.sectionHead, { flexDirection: isRTL ? 'row-reverse' : 'row' }]}>
              <View style={styles.sectionIcon}>
                <Ionicons name={category.icon} size={17} color={colors.primary} />
              </View>
              <View style={styles.sectionBox}>
                <Text style={[styles.sectionTitle, { textAlign }, textDir]}>{bi(category.title)}</Text>
                <Text style={[styles.sectionCaption, { textAlign }, textDir]}>{bi(category.caption)}</Text>
              </View>
            </View>

            {category.cards.map((card) => {
              const active = speakingId === card.id;
              return (
                <View key={card.id} style={styles.card}>
                  <Text style={styles.cardKo}>{card.ko}</Text>
                  <Text style={styles.cardRoman}>{card.roman}</Text>
                  <Text style={styles.cardUr}>{card.ur}</Text>

                  <View style={[styles.cardActions, { flexDirection: isRTL ? 'row-reverse' : 'row' }]}>
                    <Pressable
                      onPress={() => (active ? stop() : speak(card))}
                      accessibilityRole="button"
                      style={({ pressed }) => [
                        styles.speakButton,
                        active && styles.speakButtonActive,
                        pressed && { opacity: 0.85 },
                      ]}
                    >
                      <Ionicons
                        name={active ? 'stop-circle-outline' : 'volume-high-outline'}
                        size={16}
                        color={active ? colors.white : colors.primaryDark}
                      />
                      <Text style={[styles.speakButtonText, active && { color: colors.white }]}>
                        {active ? t('speakStop') : t('speakListen')}
                      </Text>
                    </Pressable>

                    <Pressable
                      onPress={() => setBigCard(card)}
                      accessibilityRole="button"
                      style={({ pressed }) => [styles.bigButton, pressed && { opacity: 0.85 }]}
                    >
                      <Ionicons name="expand-outline" size={16} color={colors.info} />
                      <Text style={styles.bigButtonText}>{t('speakBigScreen')}</Text>
                    </Pressable>
                  </View>
                </View>
              );
            })}
          </View>
        ))}

        <Text style={[styles.notice, { textAlign }, textDir]}>{t('disclaimer')}</Text>
      </ScrollView>

      <Modal visible={Boolean(bigCard)} animationType="fade" transparent onRequestClose={() => setBigCard(null)}>
        <View style={styles.modalBackdrop}>
          <View style={styles.modalCard}>
            <View style={[styles.modalTop, { flexDirection: isRTL ? 'row-reverse' : 'row' }]}>
              <Text style={styles.modalTopText}>{t('speakBigHint')}</Text>
              <Pressable onPress={() => setBigCard(null)} accessibilityRole="button" style={styles.modalClose}>
                <Ionicons name="close" size={20} color={colors.textMuted} />
              </Pressable>
            </View>

            {bigCard ? (
              <>
                <Text style={styles.modalKo}>{bigCard.ko}</Text>
                <Text style={styles.modalRoman}>{bigCard.roman}</Text>
                <View style={styles.modalDivider} />
                <Text style={styles.modalUr}>{bigCard.ur}</Text>

                <Pressable
                  onPress={() => speak(bigCard)}
                  accessibilityRole="button"
                  style={({ pressed }) => [styles.modalSpeak, pressed && { opacity: 0.85 }]}
                >
                  <Ionicons name="volume-high-outline" size={20} color={colors.white} />
                  <Text style={styles.modalSpeakText}>{t('speakListen')}</Text>
                </Pressable>
              </>
            ) : null}
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  scroll: { flex: 1 },
  content: { padding: spacing.lg, paddingBottom: spacing.xxl },
  intro: { fontSize: 12.5, lineHeight: 20, color: colors.textMuted },
  count: { fontSize: 11, color: colors.textFaint, marginTop: 4, marginBottom: spacing.md },
  errorBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    backgroundColor: colors.dangerSoft,
    borderRadius: radius.md,
    padding: spacing.md,
    marginBottom: spacing.md,
  },
  errorText: { flex: 1, fontSize: 11.5, lineHeight: 18, color: '#7F1D1D' },
  section: { marginBottom: spacing.lg },
  sectionHead: { alignItems: 'center', gap: spacing.sm, marginBottom: spacing.sm },
  sectionIcon: {
    width: 32,
    height: 32,
    borderRadius: 10,
    backgroundColor: colors.primarySoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  sectionBox: { flex: 1 },
  sectionTitle: { fontSize: 14.5, fontWeight: '800', color: colors.text },
  sectionCaption: { fontSize: 11, lineHeight: 16, color: colors.textFaint, marginTop: 1 },
  card: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    padding: spacing.md,
    marginBottom: spacing.sm,
    borderWidth: 1,
    borderColor: colors.border,
    ...shadow.card,
  },
  cardKo: { fontSize: 19, fontWeight: '800', color: colors.text, writingDirection: 'ltr' },
  cardRoman: { fontSize: 11.5, color: colors.textFaint, marginTop: 2 },
  cardUr: { fontSize: 13.5, fontWeight: '600', color: colors.primaryDark, marginTop: 4, textAlign: 'right', writingDirection: 'rtl' },
  cardActions: { gap: spacing.sm, marginTop: spacing.md },
  speakButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    borderWidth: 1,
    borderColor: colors.primarySoft,
    backgroundColor: colors.primarySoft,
    borderRadius: radius.md,
    paddingVertical: 9,
  },
  speakButtonActive: { backgroundColor: colors.primary, borderColor: colors.primary },
  speakButtonText: { fontSize: 12, fontWeight: '800', color: colors.primaryDark },
  bigButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    paddingVertical: 9,
  },
  bigButtonText: { fontSize: 12, fontWeight: '800', color: colors.info },
  notice: { fontSize: 11, lineHeight: 18, color: colors.textFaint, marginTop: spacing.sm },
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(17, 24, 39, 0.92)',
    padding: spacing.lg,
    justifyContent: 'center',
  },
  modalCard: {
    backgroundColor: colors.white,
    borderRadius: radius.xl,
    padding: spacing.xl,
  },
  modalTop: { alignItems: 'center', justifyContent: 'space-between', gap: spacing.sm },
  modalTopText: { flex: 1, fontSize: 11.5, lineHeight: 17, color: colors.textFaint },
  modalClose: { width: 32, height: 32, alignItems: 'center', justifyContent: 'center' },
  modalKo: {
    fontSize: 40,
    lineHeight: 52,
    fontWeight: '900',
    color: colors.text,
    textAlign: 'center',
    writingDirection: 'ltr',
    marginTop: spacing.sm,
  },
  modalRoman: { fontSize: 14, color: colors.textFaint, textAlign: 'center', marginTop: spacing.sm },
  modalDivider: { height: 1, backgroundColor: colors.border, marginVertical: spacing.lg },
  modalUr: { fontSize: 20, lineHeight: 34, fontWeight: '700', color: colors.primaryDark, textAlign: 'center', writingDirection: 'rtl' },
  modalSpeak: {
    marginTop: spacing.xl,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: colors.primary,
    borderRadius: radius.md,
    paddingVertical: 14,
  },
  modalSpeakText: { color: colors.white, fontSize: 15, fontWeight: '800' },
});
