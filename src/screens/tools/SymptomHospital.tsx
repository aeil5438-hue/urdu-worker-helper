import React, { useCallback, useEffect, useState } from 'react';
import { Linking, Modal, Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import * as Speech from 'expo-speech';

import { COMMON_PHRASES, SYMPTOMS, type Symptom, type SymptomPhrase } from '../../data/hospital';
import { useLanguage } from '../../i18n/LanguageProvider';
import { mapSearchUrl } from '../../services/halalPlacesService';
import { colors, radius, shadow, spacing, urduText } from '../../theme/theme';
import { placeCall } from '../../utils/call';

type BigCard = { phrase: SymptomPhrase; symptom?: Symptom; dept?: string };

/**
 * 🏥 증상별 병원 · 접수처 문진
 * - 증상 7가지를 고르면 진료과·준비물·주변 병원 지도를 보여 줍니다.
 * - 접수처에서 그대로 보여 줄 한국어 문장을 40px 큰 카드로 띄우고, 소리(expo-speech)로도 읽어 줍니다.
 */
export function SymptomHospital() {
  const { t, bi, isRTL } = useLanguage();
  const [bigCard, setBigCard] = useState<BigCard | null>(null);
  const [speakingKey, setSpeakingKey] = useState<string | null>(null);
  const [speechError, setSpeechError] = useState(false);

  useEffect(
    () => () => {
      Speech.stop().catch(() => undefined);
    },
    [],
  );

  const speak = useCallback(
    (phrase: SymptomPhrase, key: string) => {
      setSpeechError(false);
      setSpeakingKey(key);
      try {
        Speech.stop().catch(() => undefined);
        Speech.speak(phrase.ko, {
          language: 'ko-KR',
          rate: 0.85,
          pitch: 1.0,
          onDone: () => setSpeakingKey(null),
          onStopped: () => setSpeakingKey(null),
          onError: () => {
            setSpeakingKey(null);
            setSpeechError(true);
          },
        });
      } catch {
        setSpeakingKey(null);
        setSpeechError(true);
      }
    },
    [],
  );

  const textAlign = isRTL ? 'right' : 'left';
  const textDir = isRTL ? urduText : null;
  const rowDir = { flexDirection: isRTL ? ('row-reverse' as const) : ('row' as const) };

  const openMap = (url: string) => {
    Linking.openURL(url).catch(() => undefined);
  };

  return (
    <View>
      <Text style={[styles.intro, { textAlign }, textDir]}>{t('hospitalIntro')}</Text>

      <View style={[styles.interpretBox, rowDir]}>
        <Ionicons name="call-outline" size={17} color={colors.primary} />
        <Text style={[styles.interpretText, { textAlign }, textDir]}>{t('hospitalInterpret')}</Text>
        <Pressable
          onPress={() =>
            placeCall('1345', {
              title: t('callConfirmTitle'),
              body: t('callConfirmBody', { name: '1345', number: '1345' }),
              cancel: t('cancel'),
              confirm: t('call'),
              failure: t('callFailed', { number: '1345' }),
            })
          }
          accessibilityRole="button"
          style={({ pressed }) => [styles.interpretCall, pressed && { opacity: 0.8 }]}
        >
          <Text style={styles.interpretCallText}>1345</Text>
        </Pressable>
      </View>

      {speechError ? (
        <View style={styles.errorBox}>
          <Ionicons name="volume-mute-outline" size={16} color={colors.danger} />
          <Text style={[styles.errorText, { textAlign }, textDir]}>{t('hospitalTtsUnavailable')}</Text>
        </View>
      ) : null}

      <View style={styles.commonCard}>
        <Text style={styles.commonTitle}>{`💬 ${t('hospitalCommonTitle')}`}</Text>
        {COMMON_PHRASES.map((phrase, index) => (
          <View key={phrase.ko} style={[styles.commonRow, index === 0 ? styles.commonRowFirst : null]}>
            <View style={styles.commonTextBox}>
              <Text style={styles.phraseKo}>{phrase.ko}</Text>
              <Text style={styles.phraseUr}>{phrase.ur}</Text>
            </View>
            <View style={[styles.actions, rowDir]}>
              <Pressable
                onPress={() => setBigCard({ phrase, dept: t('hospitalCommonTitle') })}
                accessibilityRole="button"
                style={({ pressed }) => [styles.softButton, pressed && { opacity: 0.8 }]}
              >
                <Ionicons name="expand-outline" size={15} color={colors.primaryDark} />
                <Text style={styles.softButtonText}>{t('hospitalBig')}</Text>
              </Pressable>
              <Pressable
                onPress={() => speak(phrase, `common-${index}`)}
                accessibilityRole="button"
                style={({ pressed }) => [styles.softButton, pressed && { opacity: 0.8 }]}
              >
                <Ionicons name="volume-high-outline" size={15} color={colors.primaryDark} />
                <Text style={styles.softButtonText}>{t('hospitalListen')}</Text>
              </Pressable>
            </View>
          </View>
        ))}
      </View>

      {SYMPTOMS.map((symptom) => {
        const first = symptom.phrases[0];
        const speakKey = `${symptom.id}-0`;
        const active = speakingKey === speakKey;
        return (
          <View key={symptom.id} style={[styles.card, symptom.urgent ? styles.cardUrgent : null]}>
            <View style={[styles.head, rowDir]}>
              <Text style={styles.emoji}>{symptom.emoji}</Text>
              <View style={styles.headBox}>
                <Text style={[styles.title, { textAlign }, textDir]}>{bi(symptom.title)}</Text>
                <View style={[styles.deptRow, rowDir]}>
                  <Text style={styles.deptTag}>{t('hospitalDept')}</Text>
                  <Text style={[styles.deptText, { textAlign }, textDir]}>{bi(symptom.dept)}</Text>
                </View>
              </View>
            </View>

            <View style={styles.phraseBox}>
              <Text style={styles.phraseKo}>{first.ko}</Text>
              <Text style={styles.phraseUr}>{first.ur}</Text>
            </View>

            <View style={[styles.actions, rowDir]}>
              <Pressable
                onPress={() => setBigCard({ phrase: first, symptom })}
                accessibilityRole="button"
                style={({ pressed }) => [styles.softButton, pressed && { opacity: 0.8 }]}
              >
                <Ionicons name="expand-outline" size={15} color={colors.primaryDark} />
                <Text style={styles.softButtonText}>{t('hospitalBig')}</Text>
              </Pressable>

              <Pressable
                onPress={() => (active ? Speech.stop().catch(() => undefined) : speak(first, speakKey))}
                accessibilityRole="button"
                style={({ pressed }) => [styles.softButton, active && styles.softButtonActive, pressed && { opacity: 0.8 }]}
              >
                <Ionicons
                  name={active ? 'stop-circle-outline' : 'volume-high-outline'}
                  size={15}
                  color={active ? colors.white : colors.primaryDark}
                />
                <Text style={[styles.softButtonText, active && { color: colors.white }]}>{t('hospitalListen')}</Text>
              </Pressable>

              {symptom.phrases.length > 1 ? (
                <Pressable
                  onPress={() => setBigCard({ phrase: symptom.phrases[1], symptom })}
                  accessibilityRole="button"
                  style={({ pressed }) => [styles.softButton, pressed && { opacity: 0.8 }]}
                >
                  <Ionicons name="chatbubble-ellipses-outline" size={15} color={colors.primaryDark} />
                  <Text style={styles.softButtonText}>{t('hospitalOtherPhrase')}</Text>
                </Pressable>
              ) : null}

              {symptom.urgent ? (
                <Pressable
                  onPress={() =>
                    placeCall('119', {
                      title: t('callConfirmTitle'),
                      body: t('callConfirmBody', { name: '119', number: '119' }),
                      cancel: t('cancel'),
                      confirm: t('call'),
                      failure: t('callFailed', { number: '119' }),
                    })
                  }
                  accessibilityRole="button"
                  style={({ pressed }) => [styles.dangerButton, pressed && { opacity: 0.85 }]}
                >
                  <Ionicons name="call" size={15} color={colors.danger} />
                  <Text style={styles.dangerButtonText}>{t('hospitalCall119')}</Text>
                </Pressable>
              ) : null}
            </View>

            <Text style={[styles.prep, { textAlign }, textDir]}>
              <Text style={styles.prepLabel}>{t('hospitalPrep')} </Text>
              {symptom.prep.map((item) => bi(item)).join(' · ')}
            </Text>

            <View style={styles.noteBox}>
              <Text style={[styles.noteText, { textAlign }, textDir]}>{bi(symptom.note)}</Text>
            </View>

            <View style={[styles.maps, rowDir]}>
              <Text style={styles.mapsLabel}>{t('hospitalNearby')}</Text>
              <Pressable
                onPress={() => openMap(mapSearchUrl('naver', symptom.query))}
                accessibilityRole="button"
                style={({ pressed }) => [styles.softButton, pressed && { opacity: 0.8 }]}
              >
                <Ionicons name="map-outline" size={14} color={colors.primaryDark} />
                <Text style={styles.softButtonText}>네이버지도</Text>
              </Pressable>
              <Pressable
                onPress={() => openMap(mapSearchUrl('kakao', symptom.query))}
                accessibilityRole="button"
                style={({ pressed }) => [styles.softButton, pressed && { opacity: 0.8 }]}
              >
                <Ionicons name="map-outline" size={14} color={colors.primaryDark} />
                <Text style={styles.softButtonText}>카카오맵</Text>
              </Pressable>
              <Pressable
                onPress={() => openMap(mapSearchUrl('naver', '약국'))}
                accessibilityRole="button"
                style={({ pressed }) => [styles.softButton, pressed && { opacity: 0.8 }]}
              >
                <Ionicons name="medkit-outline" size={14} color={colors.primaryDark} />
                <Text style={styles.softButtonText}>{t('hospitalPharmacy')}</Text>
              </Pressable>
            </View>
          </View>
        );
      })}

      <Modal visible={Boolean(bigCard)} animationType="fade" transparent onRequestClose={() => setBigCard(null)}>
        <View style={styles.modalBackdrop}>
          <View style={styles.modalCard}>
            <View style={[styles.modalTop, rowDir]}>
              <Text style={styles.modalTopText}>
                {t('hospitalBigHint', {
                  dept: bigCard ? (bigCard.symptom ? bi(bigCard.symptom.dept) : bigCard.dept ?? '') : '',
                })}
              </Text>
              <Pressable onPress={() => setBigCard(null)} accessibilityRole="button" style={styles.modalClose}>
                <Ionicons name="close" size={20} color={colors.textMuted} />
              </Pressable>
            </View>

            {bigCard ? (
              <>
                <Text style={styles.modalKo}>{bigCard.phrase.ko}</Text>
                <Text style={styles.modalRoman}>{bigCard.phrase.roman}</Text>
                <View style={styles.modalDivider} />
                <Text style={styles.modalUr}>{bigCard.phrase.ur}</Text>

                <Pressable
                  onPress={() => speak(bigCard.phrase, `${bigCard.symptom?.id ?? 'common'}-modal`)}
                  accessibilityRole="button"
                  style={({ pressed }) => [styles.modalSpeak, pressed && { opacity: 0.85 }]}
                >
                  <Ionicons name="volume-high-outline" size={20} color={colors.white} />
                  <Text style={styles.modalSpeakText}>{t('hospitalListen')}</Text>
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
  intro: { fontSize: 12.5, lineHeight: 20, color: colors.textMuted, marginBottom: spacing.sm },
  interpretBox: {
    alignItems: 'center',
    gap: spacing.sm,
    backgroundColor: colors.primarySoft,
    borderRadius: radius.md,
    padding: spacing.md,
    marginBottom: spacing.md,
  },
  commonCard: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.primarySoft,
    padding: spacing.md,
    marginBottom: spacing.sm,
  },
  commonTitle: { fontSize: 12.5, fontWeight: '800', color: colors.primaryDark, marginBottom: spacing.xs },
  commonRow: { paddingVertical: spacing.sm, borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: colors.border },
  commonRowFirst: { borderTopWidth: 0, paddingTop: 0 },
  commonTextBox: { backgroundColor: colors.background, borderRadius: radius.sm, padding: spacing.sm },
  interpretText: { flex: 1, fontSize: 11.5, lineHeight: 17, color: colors.primaryDark },
  interpretCall: {
    backgroundColor: colors.white,
    borderRadius: radius.pill,
    paddingHorizontal: 10,
    paddingVertical: 5,
  },
  interpretCallText: { fontSize: 12, fontWeight: '800', color: colors.primaryDark },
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
  card: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    padding: spacing.md,
    marginBottom: spacing.sm,
    borderWidth: 1,
    borderColor: colors.border,
    ...shadow.card,
  },
  cardUrgent: { borderColor: '#FCA5A5', backgroundColor: '#FFF7F7' },
  head: { alignItems: 'center', gap: spacing.sm },
  emoji: { fontSize: 22 },
  headBox: { flex: 1 },
  title: { fontSize: 14, fontWeight: '800', color: colors.text, lineHeight: 20 },
  deptRow: { alignItems: 'center', gap: 5, marginTop: 3 },
  deptTag: {
    fontSize: 10,
    fontWeight: '700',
    color: colors.primaryDark,
    backgroundColor: colors.primarySoft,
    paddingHorizontal: 5,
    paddingVertical: 1,
    borderRadius: 4,
    overflow: 'hidden',
  },
  deptText: { fontSize: 11.5, fontWeight: '700', color: colors.primaryDark },
  phraseBox: { backgroundColor: colors.background, borderRadius: radius.md, padding: spacing.md, marginTop: spacing.sm },
  phraseKo: { fontSize: 16.5, fontWeight: '800', color: colors.text, lineHeight: 24, writingDirection: 'ltr', textAlign: 'left' },
  phraseUr: { fontSize: 12.5, lineHeight: 20, color: colors.primaryDark, marginTop: 4, textAlign: 'right', writingDirection: 'rtl' },
  actions: { flexWrap: 'wrap', gap: 6, marginTop: spacing.sm },
  softButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: colors.primarySoft,
    borderRadius: radius.pill,
    paddingHorizontal: 9,
    paddingVertical: 6,
  },
  softButtonActive: { backgroundColor: colors.primary },
  softButtonText: { fontSize: 11, fontWeight: '700', color: colors.primaryDark },
  dangerButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: colors.dangerSoft,
    borderRadius: radius.pill,
    paddingHorizontal: 9,
    paddingVertical: 6,
  },
  dangerButtonText: { fontSize: 11, fontWeight: '800', color: colors.danger },
  prep: { fontSize: 11, lineHeight: 18, color: colors.textMuted, marginTop: spacing.sm },
  prepLabel: { fontWeight: '800', color: colors.primaryDark, fontSize: 10.5 },
  noteBox: {
    backgroundColor: colors.accentSoft,
    borderRadius: radius.sm,
    paddingHorizontal: 9,
    paddingVertical: 7,
    marginTop: spacing.sm,
  },
  noteText: { fontSize: 11, lineHeight: 17, color: '#78350F' },
  maps: { alignItems: 'center', flexWrap: 'wrap', gap: 6, marginTop: spacing.sm, paddingTop: spacing.sm, borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: colors.border },
  mapsLabel: { fontSize: 10.5, fontWeight: '800', color: colors.textFaint },
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(17, 24, 39, 0.92)',
    padding: spacing.lg,
    justifyContent: 'center',
  },
  modalCard: { backgroundColor: colors.white, borderRadius: radius.xl, padding: spacing.xl },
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
  modalRoman: { fontSize: 14, color: colors.textFaint, textAlign: 'center', marginTop: spacing.sm, writingDirection: 'ltr' },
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
