import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  Image,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as ImagePicker from 'expo-image-picker';

import { BackButton } from '../../components/BackButton';
import { Header } from '../../components/Header';
import {
  ILLEGAL_DEDUCTIONS,
  PAYSLIP_SAMPLE_NET,
  SAMPLE_PAYSLIP,
  SELF_CHECKS,
  type SelfCheck,
} from '../../data/payslipSample';
import { useLanguage } from '../../i18n/LanguageProvider';
import { analyzeDocumentImage } from '../../services/documentAi';
import { colors, radius, shadow, spacing, urduText } from '../../theme/theme';
import { won } from '../../utils/format';

type Props = { onBack: () => void; onOpenContract?: () => void };

const FREE_KEY = 'uwh.docfree.v1';
const FREE_LIMIT = 3;

type AiState =
  | { status: 'idle' }
  | { status: 'loading' }
  | { status: 'text'; text: string }
  | { status: 'local'; reason: 'no-key' | 'too-large' | 'failed' };

/**
 * 🧾 월급명세서·계약서 사진 해석
 * - 앨범/카메라 사진 → (키가 있으면) Gemini Vision 으로 우르두어 해설
 * - 키가 없어도 샘플 명세서 해설 + 자가 점검 5가지 + 위법 공제 안내가 동작합니다.
 * - 무료 3회 / 프리미엄 안내 슬롯을 함께 보여 줍니다.
 */
export function DocumentAnalyzerScreen({ onBack, onOpenContract }: Props) {
  const { t, bi, isRTL } = useLanguage();
  const [imageUri, setImageUri] = useState<string | null>(null);
  const [ai, setAi] = useState<AiState>({ status: 'idle' });
  const [freeUsed, setFreeUsed] = useState(0);
  const [showSample, setShowSample] = useState(true);
  const [answers, setAnswers] = useState<Record<string, 'good' | 'bad'>>({});

  useEffect(() => {
    let mounted = true;
    AsyncStorage.getItem(FREE_KEY)
      .then((raw) => {
        if (!mounted) return;
        const value = Math.max(0, Number(raw) || 0);
        setFreeUsed(value);
      })
      .catch(() => undefined);
    return () => {
      mounted = false;
    };
  }, []);

  const freeLeft = Math.max(0, FREE_LIMIT - freeUsed);

  const pickImage = useCallback(
    async (source: 'library' | 'camera') => {
      try {
        if (source === 'camera') {
          const permission = await ImagePicker.requestCameraPermissionsAsync();
          if (!permission.granted) return;
        } else {
          const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
          if (!permission.granted) return;
        }

        const options: ImagePicker.ImagePickerOptions = {
          mediaTypes: ImagePicker.MediaTypeOptions.Images,
          quality: 0.6,
          base64: true,
          allowsEditing: false,
        };

        const result =
          source === 'camera'
            ? await ImagePicker.launchCameraAsync(options)
            : await ImagePicker.launchImageLibraryAsync(options);

        if (result.canceled || !result.assets || result.assets.length === 0) return;
        const asset = result.assets[0];
        setImageUri(asset.uri ?? null);
        setAi({ status: 'idle' });
        setShowSample(false);

        // 사진만 고른 상태에서도 바로 분석을 시도합니다 (키가 없으면 안내만)
        const base64 = asset.base64 ?? '';
        if (!base64) {
          setAi({ status: 'local', reason: 'failed' });
          return;
        }
        if (freeLeft <= 0) {
          setAi({ status: 'local', reason: 'no-key' });
          return;
        }

        setAi({ status: 'loading' });
        const analysis = await analyzeDocumentImage({
          base64,
          mimeType: asset.mimeType ?? 'image/jpeg',
        });

        if (!analysis.ok) {
          setAi({ status: 'local', reason: analysis.reason });
          return;
        }

        setAi({ status: 'text', text: analysis.text });
        const nextUsed = freeUsed + 1;
        setFreeUsed(nextUsed);
        AsyncStorage.setItem(FREE_KEY, String(nextUsed)).catch(() => undefined);
      } catch {
        setAi({ status: 'local', reason: 'failed' });
      }
    },
    [freeLeft, freeUsed],
  );

  const analyzeAgain = useCallback(async () => {
    await pickImage('library');
  }, [pickImage]);

  const setAnswer = useCallback((item: SelfCheck, value: 'good' | 'bad') => {
    setAnswers((prev) => {
      if (prev[item.id] === value) {
        const next = { ...prev };
        delete next[item.id];
        return next;
      }
      return { ...prev, [item.id]: value };
    });
  }, []);

  const textAlign = isRTL ? 'right' : 'left';
  const textDir = isRTL ? urduText : null;

  const earnings = useMemo(() => SAMPLE_PAYSLIP.lines.filter((line) => line.group === 'earning'), []);
  const deductions = useMemo(() => SAMPLE_PAYSLIP.lines.filter((line) => line.group === 'deduction'), []);

  return (
    <View style={styles.screen}>
      <Header
        title={t('docScreenTitle')}
        subtitle={t('appName')}
        right={<BackButton onPress={onBack} label={t('back')} />}
      />

      <ScrollView style={styles.scroll} contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        <Text style={[styles.intro, { textAlign }, textDir]}>{t('docIntro')}</Text>

        {onOpenContract ? (
          <Pressable
            onPress={onOpenContract}
            accessibilityRole="button"
            style={({ pressed }) => [
              styles.contractLink,
              { flexDirection: isRTL ? 'row-reverse' : 'row' },
              pressed && { opacity: 0.85 },
            ]}
          >
            <View style={styles.contractIcon}>
              <Ionicons name="document-text-outline" size={18} color={colors.primary} />
            </View>
            <View style={styles.contractBox}>
              <Text style={[styles.contractTitle, { textAlign }, textDir]}>{t('toolContractTitle')}</Text>
              <Text style={[styles.contractDesc, { textAlign }, textDir]}>{t('toolContractDesc')}</Text>
            </View>
            <Ionicons name={isRTL ? 'chevron-back' : 'chevron-forward'} size={16} color={colors.textFaint} />
          </Pressable>
        ) : null}

        <View style={styles.privacyBox}>
          <Ionicons name="shield-checkmark-outline" size={16} color={colors.info} />
          <Text style={[styles.privacyText, { textAlign }, textDir]}>{t('docPrivacyHint')}</Text>
        </View>

        <View style={[styles.pickRow, { flexDirection: isRTL ? 'row-reverse' : 'row' }]}>
          <Pressable
            onPress={() => pickImage('library')}
            accessibilityRole="button"
            style={({ pressed }) => [styles.pickButton, pressed && { opacity: 0.85 }]}
          >
            <Ionicons name="images-outline" size={18} color={colors.white} />
            <Text style={styles.pickText}>{t('docPickAlbum')}</Text>
          </Pressable>
          <Pressable
            onPress={() => pickImage('camera')}
            accessibilityRole="button"
            style={({ pressed }) => [styles.pickButtonAlt, pressed && { opacity: 0.85 }]}
          >
            <Ionicons name="camera-outline" size={18} color={colors.primaryDark} />
            <Text style={styles.pickTextAlt}>{t('docPickCamera')}</Text>
          </Pressable>
        </View>

        {imageUri ? (
          <View style={styles.previewBox}>
            <Image source={{ uri: imageUri }} style={styles.preview} resizeMode="cover" />
            <Text style={[styles.previewNote, { textAlign }, textDir]}>
              {ai.status === 'idle' ? t('docPhotoReady') : t('docPrivacyHint')}
            </Text>
            <Pressable
              onPress={analyzeAgain}
              accessibilityRole="button"
              style={({ pressed }) => [styles.analyzeButton, pressed && { opacity: 0.85 }]}
            >
              <Ionicons name="sparkles-outline" size={16} color={colors.white} />
              <Text style={styles.analyzeText}>{t('docAnalyze')}</Text>
            </Pressable>
          </View>
        ) : null}

        {ai.status === 'loading' ? (
          <View style={styles.loadingBox}>
            <ActivityIndicator color={colors.primary} />
            <Text style={styles.loadingText}>{t('docAnalyzing')}</Text>
          </View>
        ) : null}

        {ai.status === 'text' ? (
          <View style={styles.aiBox}>
            <View style={[styles.aiHead, { flexDirection: isRTL ? 'row-reverse' : 'row' }]}>
              <Ionicons name="sparkles" size={16} color={colors.primary} />
              <Text style={styles.aiTitle}>{t('docAiResult')}</Text>
            </View>
            <Text style={styles.aiText}>{ai.text}</Text>
          </View>
        ) : null}

        {ai.status === 'local' ? (
          <View style={styles.localBox}>
            <Ionicons name="information-circle-outline" size={16} color={colors.accent} />
            <Text style={[styles.localText, { textAlign }, textDir]}>
              {ai.reason === 'too-large'
                ? t('docTooLarge')
                : ai.reason === 'failed'
                  ? t('docFailed')
                  : t('docNoKey')}
            </Text>
          </View>
        ) : null}

        <View style={[styles.freeRow, { flexDirection: isRTL ? 'row-reverse' : 'row' }]}>
          <Text style={styles.freeText}>{t('docFreeLeft', { count: freeLeft })}</Text>
          <Text style={styles.freeBadge}>FREE {freeLeft}/{FREE_LIMIT}</Text>
        </View>
        {freeLeft <= 0 ? (
          <Text style={[styles.freeWarn, { textAlign }, textDir]}>{t('docFreeUsed')}</Text>
        ) : null}

        <Pressable
          onPress={() => setShowSample((prev) => !prev)}
          accessibilityRole="button"
          style={({ pressed }) => [styles.sampleToggle, pressed && { opacity: 0.85 }]}
        >
          <Ionicons name={showSample ? 'chevron-up' : 'chevron-down'} size={17} color={colors.primaryDark} />
          <Text style={styles.sampleToggleText}>{t('docSample')}</Text>
        </Pressable>

        {showSample ? (
          <View style={styles.sampleBox}>
            <Text style={styles.sampleTitle}>{t('docSampleTitle', { month: SAMPLE_PAYSLIP.month })}</Text>

            <Text style={styles.sampleGroup}>{t('docEarning')}</Text>
            {earnings.map((line) => (
              <View key={line.id} style={styles.lineRow}>
                <Text style={[styles.lineLabel, { textAlign }, textDir]}>{bi(line.label)}</Text>
                <Text style={styles.lineAmount}>{won(line.amount)}</Text>
              </View>
            ))}

            <Text style={[styles.sampleGroup, { marginTop: spacing.md }]}>{t('docDeduction')}</Text>
            {deductions.map((line) => (
              <View key={line.id} style={styles.lineBlock}>
                <View style={styles.lineRow}>
                  <Text style={[styles.lineLabel, { textAlign }, textDir]}>
                    {bi(line.label)}
                    {line.attention ? ` · ${t('docAttention')}` : ''}
                  </Text>
                  <Text style={[styles.lineAmount, line.attention && styles.lineAmountWarn]}>
                    {won(line.amount)}
                  </Text>
                </View>
                <Text style={[styles.lineExplain, { textAlign }, textDir]}>{bi(line.explain)}</Text>
              </View>
            ))}

            <View style={styles.netRow}>
              <Text style={styles.netLabel}>{t('docNet')}</Text>
              <Text style={styles.netValue}>{won(PAYSLIP_SAMPLE_NET)}</Text>
            </View>
          </View>
        ) : null}

        <Text style={[styles.sectionTitle, { textAlign }, textDir]}>{t('docSelfCheckTitle')}</Text>
        {SELF_CHECKS.map((item) => {
          const answer = answers[item.id];
          return (
            <View key={item.id} style={styles.checkCard}>
              <Text style={[styles.checkTitle, { textAlign }, textDir]}>{bi(item.title)}</Text>
              <Text style={[styles.checkQuestion, { textAlign }, textDir]}>{bi(item.question)}</Text>
              <View style={[styles.answerRow, { flexDirection: isRTL ? 'row-reverse' : 'row' }]}>
                <Pressable
                  onPress={() => setAnswer(item, 'good')}
                  accessibilityRole="button"
                  style={({ pressed }) => [
                    styles.answerButton,
                    answer === 'good' && styles.answerGoodActive,
                    pressed && { opacity: 0.85 },
                  ]}
                >
                  <Text style={[styles.answerText, answer === 'good' && styles.answerTextActive]}>OK</Text>
                </Pressable>
                <Pressable
                  onPress={() => setAnswer(item, 'bad')}
                  accessibilityRole="button"
                  style={({ pressed }) => [
                    styles.answerButton,
                    answer === 'bad' && styles.answerBadActive,
                    pressed && { opacity: 0.85 },
                  ]}
                >
                  <Text style={[styles.answerText, answer === 'bad' && styles.answerTextActive]}>!</Text>
                </Pressable>
                <Text style={[styles.answerHint, { textAlign }, textDir]}>
                  {answer ? bi(answer === 'good' ? item.good : item.bad) : ' '}
                </Text>
              </View>
            </View>
          );
        })}

        <Text style={[styles.sectionTitle, { textAlign }, textDir]}>{t('docIllegalTitle')}</Text>
        {ILLEGAL_DEDUCTIONS.map((item) => (
          <View key={bi(item.title)} style={styles.illegalCard}>
            <Text style={[styles.illegalTitle, { textAlign }, textDir]}>{bi(item.title)}</Text>
            <Text style={[styles.illegalBody, { textAlign }, textDir]}>{bi(item.body)}</Text>
          </View>
        ))}

        <View style={styles.premiumBox}>
          <View style={[styles.premiumHead, { flexDirection: isRTL ? 'row-reverse' : 'row' }]}>
            <Ionicons name="diamond-outline" size={17} color={colors.accent} />
            <Text style={styles.premiumTitle}>{t('docPremiumTitle')}</Text>
          </View>
          <Text style={[styles.premiumBody, { textAlign }, textDir]}>{t('docPremiumBody')}</Text>
        </View>

        <Text style={[styles.notice, { textAlign }, textDir]}>{t('disclaimer')}</Text>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  contractLink: {
    alignItems: 'center',
    gap: spacing.sm,
    backgroundColor: colors.primarySoft,
    borderRadius: radius.md,
    padding: spacing.md,
    marginBottom: spacing.md,
  },
  contractIcon: {
    width: 34,
    height: 34,
    borderRadius: 11,
    backgroundColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  contractBox: { flex: 1 },
  contractTitle: { fontSize: 12.5, fontWeight: '800', color: colors.primaryDark },
  contractDesc: { fontSize: 10.5, lineHeight: 15, color: colors.textMuted, marginTop: 1 },
  screen: { flex: 1, backgroundColor: colors.background },
  scroll: { flex: 1 },
  content: { padding: spacing.lg, paddingBottom: spacing.xxl },
  intro: { fontSize: 12.5, lineHeight: 20, color: colors.textMuted },
  privacyBox: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 6,
    backgroundColor: colors.infoSoft,
    borderRadius: radius.md,
    padding: spacing.md,
    marginTop: spacing.md,
  },
  privacyText: { flex: 1, fontSize: 11, lineHeight: 17, color: '#1E3A8A' },
  pickRow: { gap: spacing.sm, marginTop: spacing.md },
  pickButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 7,
    backgroundColor: colors.primary,
    borderRadius: radius.md,
    paddingVertical: 13,
  },
  pickText: { color: colors.white, fontSize: 13, fontWeight: '800' },
  pickButtonAlt: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 7,
    backgroundColor: colors.primarySoft,
    borderRadius: radius.md,
    paddingVertical: 13,
  },
  pickTextAlt: { color: colors.primaryDark, fontSize: 13, fontWeight: '800' },
  previewBox: { marginTop: spacing.md },
  preview: { width: '100%', height: 180, borderRadius: radius.md, backgroundColor: colors.border },
  previewNote: { fontSize: 11, color: colors.textFaint, marginTop: 6 },
  analyzeButton: {
    marginTop: spacing.sm,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 7,
    backgroundColor: colors.primaryDark,
    borderRadius: radius.md,
    paddingVertical: 12,
  },
  analyzeText: { color: colors.white, fontSize: 13, fontWeight: '800' },
  loadingBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    padding: spacing.md,
    marginTop: spacing.md,
  },
  loadingText: { fontSize: 12, color: colors.textMuted, fontWeight: '600' },
  aiBox: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.primarySoft,
    padding: spacing.md,
    marginTop: spacing.md,
    ...shadow.card,
  },
  aiHead: { alignItems: 'center', gap: 6, marginBottom: 6 },
  aiTitle: { fontSize: 12.5, fontWeight: '800', color: colors.primaryDark },
  aiText: { fontSize: 12.5, lineHeight: 20, color: colors.text, writingDirection: 'rtl', textAlign: 'right' },
  localBox: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 6,
    backgroundColor: colors.accentSoft,
    borderRadius: radius.md,
    padding: spacing.md,
    marginTop: spacing.md,
  },
  localText: { flex: 1, fontSize: 11.5, lineHeight: 18, color: '#78350F' },
  freeRow: {
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: spacing.md,
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    paddingHorizontal: spacing.md,
    paddingVertical: 10,
    borderWidth: 1,
    borderColor: colors.border,
  },
  freeText: { fontSize: 12, fontWeight: '700', color: colors.text },
  freeBadge: { fontSize: 10, fontWeight: '800', color: colors.primaryDark, backgroundColor: colors.primarySoft, paddingHorizontal: 8, paddingVertical: 3, borderRadius: radius.sm, overflow: 'hidden' },
  freeWarn: { fontSize: 11, color: '#92400E', marginTop: 6, lineHeight: 17 },
  sampleToggle: {
    marginTop: spacing.md,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: colors.primarySoft,
    borderRadius: radius.md,
    paddingVertical: 11,
    paddingHorizontal: spacing.md,
  },
  sampleToggleText: { fontSize: 12.5, fontWeight: '800', color: colors.primaryDark },
  sampleBox: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    padding: spacing.md,
    marginTop: spacing.sm,
    ...shadow.card,
  },
  sampleTitle: { fontSize: 13, fontWeight: '800', color: colors.text, marginBottom: spacing.sm },
  sampleGroup: { fontSize: 11, fontWeight: '800', color: colors.primaryDark, marginBottom: 4 },
  lineRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: spacing.sm, paddingVertical: 3 },
  lineLabel: { flex: 1, fontSize: 12, color: colors.textMuted },
  lineAmount: { fontSize: 12.5, fontWeight: '800', color: colors.text },
  lineAmountWarn: { color: '#B45309' },
  lineBlock: { marginBottom: 6 },
  lineExplain: { fontSize: 10.5, lineHeight: 16, color: colors.textFaint },
  netRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderTopWidth: 1,
    borderTopColor: colors.border,
    marginTop: spacing.md,
    paddingTop: spacing.md,
  },
  netLabel: { fontSize: 12.5, fontWeight: '800', color: colors.primaryDark },
  netValue: { fontSize: 18, fontWeight: '900', color: colors.primaryDark },
  sectionTitle: { fontSize: 14.5, fontWeight: '800', color: colors.text, marginTop: spacing.xl, marginBottom: spacing.sm },
  checkCard: {
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    padding: spacing.md,
    marginBottom: spacing.sm,
    borderWidth: 1,
    borderColor: colors.border,
  },
  checkTitle: { fontSize: 12.5, fontWeight: '800', color: colors.text },
  checkQuestion: { fontSize: 11.5, lineHeight: 17, color: colors.textMuted, marginTop: 3 },
  answerRow: { alignItems: 'center', gap: 6, marginTop: spacing.sm },
  answerButton: {
    width: 34,
    height: 28,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.background,
  },
  answerGoodActive: { backgroundColor: '#DCFCE7', borderColor: '#22C55E' },
  answerBadActive: { backgroundColor: colors.dangerSoft, borderColor: '#FCA5A5' },
  answerText: { fontSize: 11, fontWeight: '800', color: colors.textMuted },
  answerTextActive: { color: colors.text },
  answerHint: { flex: 1, fontSize: 10.5, lineHeight: 16, color: colors.textMuted },
  illegalCard: {
    backgroundColor: '#FFF7ED',
    borderRadius: radius.md,
    padding: spacing.md,
    marginBottom: spacing.sm,
    borderWidth: 1,
    borderColor: '#FED7AA',
  },
  illegalTitle: { fontSize: 12.5, fontWeight: '800', color: '#9A3412' },
  illegalBody: { fontSize: 11, lineHeight: 17, color: '#7C2D12', marginTop: 3 },
  premiumBox: {
    backgroundColor: colors.primaryDark,
    borderRadius: radius.lg,
    padding: spacing.md,
    marginTop: spacing.xl,
  },
  premiumHead: { alignItems: 'center', gap: 6, marginBottom: 6 },
  premiumTitle: { fontSize: 13, fontWeight: '800', color: colors.white },
  premiumBody: { fontSize: 11.5, lineHeight: 18, color: 'rgba(255,255,255,0.85)' },
  notice: { fontSize: 11, lineHeight: 18, color: colors.textFaint, marginTop: spacing.md },
});
