import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  Image,
  Linking,
  Modal,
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
import { showRewardedAd } from '../../services/rewardedAd';
import { colors, radius, shadow, spacing, urduText } from '../../theme/theme';
import { won } from '../../utils/format';

type Props = { onBack: () => void; onOpenContract?: () => void };

const FREE_KEY = 'uwh.docfree.v1';
const BONUS_KEY = 'uwh.docbonus.v1';
const FREE_LIMIT = 3;
const PASS_MAIL =
  'mailto:aeil5427@naver.com?subject=%5B%EC%9A%B0%EB%A5%B4%EB%91%90%EC%96%B4%20%EA%B7%BC%EB%AC%B4%20%EB%8F%84%EC%9A%B0%EB%AF%B8%5D%20AI%20%EB%AA%85%EC%84%B8%EC%84%9C%20%EB%AC%B4%EC%A0%9C%ED%95%9C%20%ED%8C%A8%EC%8A%A4%20%EB%AC%B8%EC%9D%98';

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
  const [bonus, setBonus] = useState(0);
  const [adVisible, setAdVisible] = useState(false);
  const [adCount, setAdCount] = useState(5);
  const [passVisible, setPassVisible] = useState(false);
  const [showSample, setShowSample] = useState(true);
  const [answers, setAnswers] = useState<Record<string, 'good' | 'bad'>>({});

  useEffect(() => {
    let mounted = true;
    AsyncStorage.multiGet([FREE_KEY, BONUS_KEY])
      .then((pairs) => {
        if (!mounted) return;
        const map = new Map(pairs);
        setFreeUsed(Math.max(0, Number(map.get(FREE_KEY)) || 0));
        setBonus(Math.max(0, Number(map.get(BONUS_KEY)) || 0));
      })
      .catch(() => undefined);
    return () => {
      mounted = false;
    };
  }, []);

  /** 무료 3회 + 광고로 받은 추가 횟수 */
  const limit = FREE_LIMIT + bonus;
  const freeLeft = Math.max(0, limit - freeUsed);

  const grantBonus = useCallback(() => {
    setBonus((prev) => {
      const next = prev + 1;
      AsyncStorage.setItem(BONUS_KEY, String(next)).catch(() => undefined);
      return next;
    });
  }, []);

  const startRewarded = useCallback(async () => {
    const result = await showRewardedAd();
    if (result === 'rewarded') {
      grantBonus();
      return;
    }
    // 광고 모듈이 아직 연결되지 않음 → 체험 화면(5초)을 보여 준 뒤 1회 지급
    setAdCount(5);
    setAdVisible(true);
  }, [grantBonus]);

  useEffect(() => {
    if (!adVisible) return;
    if (adCount <= 0) return;
    const timer = setTimeout(() => setAdCount((value) => value - 1), 1000);
    return () => clearTimeout(timer);
  }, [adVisible, adCount]);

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
          <Text style={styles.freeBadge}>FREE {freeLeft}/{limit}</Text>
        </View>
        {freeLeft <= 0 ? (
          <>
            <Text style={[styles.freeWarn, { textAlign }, textDir]}>{t('docFreeUsed')}</Text>
            <View style={styles.unlockCard}>
              <Text style={[styles.unlockTitle, { textAlign }, textDir]}>
                {isRTL ? '🎁 مزید تصویریں حاصل کریں' : '🎁 분석 횟수 더 받기'}
              </Text>
              <Text style={[styles.unlockBody, { textAlign }, textDir]}>
                {isRTL
                  ? 'مختصر اشتہار دیکھ کر 1 تصویر مزید حاصل کریں، یا نامحدود پاس کی معلومات دیکھیں۔ (ابھی اشتہار کا نیٹ ورک نہیں جڑا، اس لیے 5 سیکنڈ کا نمونہ چلے گا — اصل اشتہار نہیں)'
                  : '짧은 광고를 보면 1회를 더 드립니다. 또는 무제한 패스 안내를 확인하세요. (아직 광고 네트워크가 연결되지 않아 5초 체험 화면이 나옵니다 — 실제 광고 아님)'}
              </Text>
              <View style={[styles.unlockActions, { flexDirection: isRTL ? 'row-reverse' : 'row' }]}>
                <Pressable
                  onPress={startRewarded}
                  accessibilityRole="button"
                  style={({ pressed }) => [styles.unlockButton, pressed && { opacity: 0.85 }]}
                >
                  <Ionicons name="play-circle-outline" size={16} color={colors.white} />
                  <Text style={styles.unlockButtonText}>
                    {isRTL ? 'اشتہار دیکھیں +1' : '광고 보고 +1회'}
                  </Text>
                </Pressable>
                <Pressable
                  onPress={() => setPassVisible(true)}
                  accessibilityRole="button"
                  style={({ pressed }) => [styles.unlockButtonAlt, pressed && { opacity: 0.85 }]}
                >
                  <Ionicons name="diamond-outline" size={15} color={colors.accent} />
                  <Text style={styles.unlockButtonAltText}>
                    {isRTL ? 'نامحدود پاس' : '무제한 패스'}
                  </Text>
                </Pressable>
              </View>
            </View>
          </>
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

        <View style={styles.aiNoticeBox}>
          <Text style={[styles.aiNotice, { textAlign }, textDir]}>{t('aiDocNotice')}</Text>
        </View>

        <Text style={[styles.notice, { textAlign }, textDir]}>{t('disclaimer')}</Text>
      </ScrollView>

      {/* 📺 보상형 광고 (연동 전에는 5초 체험 화면) */}
      <Modal visible={adVisible} transparent animationType="fade" onRequestClose={() => setAdVisible(false)}>
        <View style={styles.modalMask}>
          <View style={styles.modalCard}>
            <Text style={[styles.modalTitle, { textAlign }, textDir]}>
              {isRTL ? 'اشتہار دیکھیں +1 تصویر' : '광고 보고 1회 추가'}
            </Text>
            <Text style={[styles.modalBody, { textAlign }, textDir]}>
              {isRTL
                ? 'یہ 5 سیکنڈ کا نمونہ ہے (اصل اشتہار نہیں)۔ ختم ہونے پر 1 اضافی تصویر ملے گی۔'
                : '5초 체험 화면입니다(실제 광고 아님). 끝나면 분석 1회가 추가됩니다.'}
            </Text>
            <View style={styles.adScreen}>
              <Text style={styles.adCount}>{Math.max(0, adCount)}</Text>
              <Text style={styles.adHint}>
                {adCount > 0
                  ? isRTL
                    ? 'انتظار کریں…'
                    : '잠시 기다려 주세요…'
                  : isRTL
                    ? 'اب نیچے «+1 حاصل کریں» دبائیں'
                    : '이제 아래 [+1회 받기]를 누르세요'}
              </Text>
            </View>
            <View style={[styles.modalActions, { flexDirection: isRTL ? 'row-reverse' : 'row' }]}>
              <Pressable
                onPress={() => setAdVisible(false)}
                accessibilityRole="button"
                style={({ pressed }) => [styles.modalButtonAlt, pressed && { opacity: 0.85 }]}
              >
                <Text style={styles.modalButtonAltText}>{t('cancel')}</Text>
              </Pressable>
              <Pressable
                onPress={() => {
                  grantBonus();
                  setAdVisible(false);
                }}
                disabled={adCount > 0}
                accessibilityRole="button"
                style={({ pressed }) => [
                  styles.modalButton,
                  adCount > 0 && styles.modalButtonDisabled,
                  pressed && { opacity: 0.85 },
                ]}
              >
                <Text style={styles.modalButtonText}>{isRTL ? '+1 حاصل کریں' : '+1회 받기'}</Text>
              </Pressable>
            </View>
          </View>
        </View>
      </Modal>

      {/* 💎 무제한 패스·후원 안내 */}
      <Modal visible={passVisible} transparent animationType="fade" onRequestClose={() => setPassVisible(false)}>
        <View style={styles.modalMask}>
          <View style={styles.modalCard}>
            <Text style={[styles.modalTitle, { textAlign }, textDir]}>
              {isRTL ? 'نامحدود پاس / تعاون' : '무제한 패스·후원 안내'}
            </Text>
            <Text style={[styles.modalBody, { textAlign }, textDir]}>
              {isRTL
                ? 'نامحدود پاس تیاری میں ہے۔ ابھی مختصر اشتہار سے اضافی تصویر لیں۔ پاس یا تعاون کے بارے میں پوچھنا ہو تو نیچے ای میل کریں۔'
                : '무제한 패스는 준비 중입니다. 지금은 짧은 광고로 1회씩 더 쓸 수 있고, 패스·후원 문의는 아래 이메일로 보내 주세요.'}
            </Text>
            <View style={[styles.modalActions, { flexDirection: isRTL ? 'row-reverse' : 'row' }]}>
              <Pressable
                onPress={() => setPassVisible(false)}
                accessibilityRole="button"
                style={({ pressed }) => [styles.modalButtonAlt, pressed && { opacity: 0.85 }]}
              >
                <Text style={styles.modalButtonAltText}>{t('cancel')}</Text>
              </Pressable>
              <Pressable
                onPress={() => Linking.openURL(PASS_MAIL).catch(() => undefined)}
                accessibilityRole="link"
                style={({ pressed }) => [styles.modalButton, pressed && { opacity: 0.85 }]}
              >
                <Text style={styles.modalButtonText}>{isRTL ? 'ای میل کریں' : '이메일 문의'}</Text>
              </Pressable>
            </View>
          </View>
        </View>
      </Modal>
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
  aiNotice: { fontSize: 10.5, lineHeight: 16, color: colors.textMuted, marginTop: 8 },
  aiNoticeBox: {
    backgroundColor: '#FFFBEB',
    borderWidth: 1,
    borderColor: '#FDE68A',
    borderRadius: radius.sm + 2,
    padding: spacing.sm + 2,
    marginTop: spacing.sm,
  },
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
  /* 📺 광고 +1회 / 💎 패스 */
  unlockCard: {
    backgroundColor: colors.primarySoft,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.primary,
    padding: spacing.md,
    marginTop: spacing.sm,
  },
  unlockTitle: { fontSize: 13, fontWeight: '800', color: colors.primaryDark },
  unlockBody: { fontSize: 11, lineHeight: 17, color: colors.primaryDark, marginTop: 4 },
  unlockActions: { gap: spacing.sm, marginTop: spacing.sm },
  unlockButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 5,
    backgroundColor: colors.primary,
    borderRadius: radius.pill,
    paddingVertical: 9,
  },
  unlockButtonText: { fontSize: 11.5, fontWeight: '800', color: colors.white },
  unlockButtonAlt: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 5,
    borderWidth: 1,
    borderColor: colors.primary,
    backgroundColor: colors.surface,
    borderRadius: radius.pill,
    paddingVertical: 9,
  },
  unlockButtonAltText: { fontSize: 11.5, fontWeight: '800', color: colors.primaryDark },
  modalMask: {
    flex: 1,
    backgroundColor: 'rgba(15,23,42,0.55)',
    alignItems: 'center',
    justifyContent: 'center',
    padding: spacing.lg,
  },
  modalCard: {
    width: '100%',
    maxWidth: 340,
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    padding: spacing.lg,
  },
  modalTitle: { fontSize: 14.5, fontWeight: '900', color: colors.text },
  modalBody: { fontSize: 11.5, lineHeight: 18, color: colors.textMuted, marginTop: 6 },
  adScreen: {
    backgroundColor: '#0F172A',
    borderRadius: radius.md,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: spacing.lg,
    marginTop: spacing.md,
  },
  adCount: { fontSize: 30, fontWeight: '900', color: '#FDE68A' },
  adHint: { fontSize: 11, color: '#E2E8F0', marginTop: 4, textAlign: 'center' },
  modalActions: { gap: spacing.sm, marginTop: spacing.md },
  modalButton: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.primary,
    borderRadius: radius.pill,
    paddingVertical: 10,
  },
  modalButtonDisabled: { opacity: 0.45 },
  modalButtonText: { fontSize: 12, fontWeight: '800', color: colors.white },
  modalButtonAlt: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.pill,
    paddingVertical: 10,
  },
  modalButtonAltText: { fontSize: 12, fontWeight: '700', color: colors.textMuted },
});
