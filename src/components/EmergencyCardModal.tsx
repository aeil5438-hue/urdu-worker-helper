import React from 'react';
import { Modal, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

import { useLanguage } from '../i18n/LanguageProvider';
import { colors, radius, shadow, spacing, urduText } from '../theme/theme';
import { placeCall } from '../utils/call';

/** 큰 글씨 카드에 넣는 번호 */
const CARD_NUMBERS = [
  { number: '119', ko: '소방·구급', ur: 'فائر بریگیڈ / ایمبولینس' },
  { number: '112', ko: '경찰', ur: 'پولیس' },
  { number: '1350', ko: '고용노동부', ur: 'محکمہ محنت' },
  { number: '1345', ko: '통역·체류', ur: 'مترجم / اقامت' },
];

/** 큰 글씨로 보여 주는 한국어 문장 (오프라인에서도 열립니다) */
const CARD_PHRASES = [
  {
    ko: '저 아파요. 병원에 가야 해요',
    roman: 'jeo apayo. byeongwone gaya haeyo',
    ur: 'مجھے تکلیف ہے، ہسپتال جانا ہے',
  },
  {
    ko: '숨이 차요. 119 불러 주세요',
    roman: 'sumi chayo. 119 bulleo juseyo',
    ur: 'سانس نہیں آ رہی، 119 بلائیں',
  },
  {
    ko: '일하다가 다쳤어요. 산재로 접수해 주세요',
    roman: 'ilhada ga dachyeosseoyo. sanjaero jeopsu hae juseyo',
    ur: 'کام کے دوران زخمی ہوا، صنعتی حادثہ درج کریں',
  },
  {
    ko: '임금을 못 받았어요. 상담하고 싶어요',
    roman: 'imgeumeul mot badasseoyo. sangdamhago sipeoyo',
    ur: 'تنخواہ نہیں ملی، مشورہ چاہیے',
  },
  {
    ko: '통역이 필요해요. 1345에 전화해 주세요',
    roman: 'tongyeogi piryohaeyo. 1345e jeonhwahae juseyo',
    ur: 'مترجم چاہیے، 1345 پر کال کریں',
  },
  {
    ko: '죄송해요. 천천히 다시 말해 주세요',
    roman: 'joesonghaeyo. cheoncheonhi dasi malhae juseyo',
    ur: 'معاف کیجیے، آہستہ دوبارہ بولیں',
  },
];

type Props = {
  visible: boolean;
  onClose: () => void;
};

/**
 * 🪪 오프라인 긴급 큰 글씨 카드
 * 병원·공장에서 상대에게 화면을 그대로 보여 주는 용도입니다.
 * 모든 문장이 앱 안에 들어 있어 인터넷이 없어도 열립니다.
 */
export function EmergencyCardModal({ visible, onClose }: Props) {
  const { t, isRTL } = useLanguage();

  const call = (number: string, name: string) =>
    placeCall(number, {
      title: t('callConfirmTitle'),
      body: t('callConfirmBody', { name, number }),
      cancel: t('cancel'),
      confirm: t('call'),
      failure: t('callFailed', { number }),
    });

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <View style={styles.mask}>
        <View style={styles.sheet}>
          <View style={[styles.head, { flexDirection: isRTL ? 'row-reverse' : 'row' }]}>
            <Text style={styles.headEmoji}>🪪</Text>
            <Text style={[styles.headTitle, { textAlign: isRTL ? 'right' : 'left' }]}>
              {t('offlineCardHead')}
            </Text>
            <Pressable
              onPress={onClose}
              accessibilityRole="button"
              accessibilityLabel={t('close')}
              hitSlop={8}
              style={styles.closeButton}
            >
              <Ionicons name="close" size={18} color={colors.textMuted} />
            </Pressable>
          </View>

          <ScrollView contentContainerStyle={styles.body}>
            <View style={[styles.numGrid, { flexDirection: isRTL ? 'row-reverse' : 'row' }]}>
              {CARD_NUMBERS.map((item) => (
                <Pressable
                  key={item.number}
                  onPress={() => call(item.number, isRTL ? item.ur : item.ko)}
                  accessibilityRole="button"
                  style={({ pressed }) => [
                    styles.numCard,
                    item.number === '1345' && styles.numCardSafe,
                    pressed && { opacity: 0.85 },
                  ]}
                >
                  <Text style={styles.num}>{item.number}</Text>
                  <Text style={styles.numLabel} numberOfLines={1}>
                    {isRTL ? item.ur : item.ko}
                  </Text>
                </Pressable>
              ))}
            </View>

            {CARD_PHRASES.map((phrase) => (
              <View key={phrase.ko} style={styles.phraseCard}>
                <Text style={styles.phraseKo} accessibilityLanguage="ko">
                  {phrase.ko}
                </Text>
                <Text style={styles.phraseRoman}>{phrase.roman}</Text>
                <Text style={[styles.phraseUr, urduText]}>{phrase.ur}</Text>
              </View>
            ))}

            <Text style={styles.note}>{t('offlineCardNote')}</Text>
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  mask: {
    flex: 1,
    backgroundColor: 'rgba(15, 23, 42, 0.62)',
    padding: spacing.md,
    paddingTop: spacing.xxl + spacing.md,
  },
  sheet: {
    flex: 1,
    backgroundColor: colors.surface,
    borderRadius: radius.xl,
    overflow: 'hidden',
    ...shadow.floating,
  },
  head: {
    alignItems: 'center',
    gap: spacing.sm,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.border,
  },
  headEmoji: { fontSize: 20 },
  headTitle: { flex: 1, fontSize: 14.5, fontWeight: '900', color: colors.text },
  closeButton: {
    width: 30,
    height: 30,
    borderRadius: radius.pill,
    backgroundColor: colors.background,
    alignItems: 'center',
    justifyContent: 'center',
  },
  body: { padding: spacing.lg, paddingBottom: spacing.xxl },
  numGrid: { flexWrap: 'wrap', gap: spacing.sm, marginBottom: spacing.md },
  numCard: {
    flexBasis: '48%',
    flexGrow: 1,
    backgroundColor: colors.dangerSoft,
    borderWidth: 1,
    borderColor: '#FCA5A5',
    borderRadius: radius.md,
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.sm,
    alignItems: 'center',
  },
  numCardSafe: { backgroundColor: colors.primarySoft, borderColor: colors.primarySoft },
  num: { fontSize: 26, fontWeight: '900', color: colors.text, letterSpacing: -0.5 },
  numLabel: { fontSize: 10.5, fontWeight: '700', color: colors.textMuted, marginTop: 2 },
  phraseCard: {
    backgroundColor: colors.background,
    borderRadius: radius.md,
    padding: spacing.md,
    marginBottom: spacing.sm,
  },
  phraseKo: { fontSize: 21, lineHeight: 30, fontWeight: '900', color: colors.text },
  phraseRoman: { fontSize: 11, lineHeight: 16, color: colors.textFaint, marginTop: 3 },
  phraseUr: { fontSize: 13, lineHeight: 21, color: colors.textMuted, marginTop: 4, textAlign: 'right' },
  note: { fontSize: 10.5, lineHeight: 16, color: colors.textMuted, marginTop: spacing.sm },
});
