import React from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

import { BackButton } from '../../components/BackButton';
import { Header } from '../../components/Header';
import { TrustBadge, TrustNote } from '../../components/TrustBadge';
import { useLanguage } from '../../i18n/LanguageProvider';
import { colors, radius, shadow, spacing, urduText } from '../../theme/theme';
import { placeCall } from '../../utils/call';

export type UrgentKind = 'injured' | 'unpaid';

type Step = { title: { ko: string; ur: string }; body: { ko: string; ur: string } };

const STEPS: Record<UrgentKind, Step[]> = {
  injured: [
    {
      title: { ko: '1) 작업 중지·사업주에게 알리기', ur: '1) کام روکیں، مالک کو بتائیں' },
      body: {
        ko: '작업을 멈추고 관리자에게 알리세요. 위험한 작업을 거부하는 것은 법적 권리입니다.',
        ur: 'فوراً کام روکیں، سپروائزر کو بتائیں اور محفوظ جگہ جائیں۔ یہ آپ کا حق ہے۔',
      },
    },
    {
      title: { ko: '2) 병원 — “산재”로 접수', ur: '2) ہسپتال — «산재» کہیں' },
      body: {
        ko: '접수처에 “업무 중 재해입니다. 산재로 접수해 주세요”라고 말하세요. 치료비는 산재보험으로 처리됩니다.',
        ur: 'ریسپشن پر کہیں: «업무 중 재해입니다. 산재로 접수해 주세요»۔ علاج کا خرچ صنعتی بیمہ سے آتا ہے۔',
      },
    },
    {
      title: { ko: '3) 산재 신청', ur: '3) 산재 درخواست' },
      body: {
        ko: '사업주가 협조하면 사업주를 통해, 거부하면 본인이 1588-0075 또는 근로복지공단에 직접 신청할 수 있습니다.',
        ur: 'مالک تعاون کرے تو فارم مالک کے ذریعے؛ انکار پر خود 1588-0075 یا 근로복지공단에 درخواست دیں۔',
      },
    },
    {
      title: { ko: '4) 증거 보관', ur: '4) ثبوت رکھیں' },
      body: {
        ko: '사고 사진, 목격자 연락처, 진료 기록, 근무 시간을 모아 두세요.',
        ur: 'حادثے کی تصویر، گواہ کا نمبر، ہسپتال کے کاغذات، کام کے اوقات — سب محفوظ رکھیں۔',
      },
    },
  ],
  unpaid: [
    {
      title: { ko: '1) 급여명세서·통장 내역 확보', ur: '1) پے سلپ اور بینک ریکارڈ' },
      body: {
        ko: '회사에 임금명세서를 요청하고, 통장 거래내역을 내려받으세요.',
        ur: 'کمپنی سے 임금명세서 مانگیں؛ بینک اسٹیٹمنٹ ڈاؤن لوڈ کریں۔',
      },
    },
    {
      title: { ko: '2) 근무 기록 만들기', ur: '2) اپنا ریکارڈ بنائیں' },
      body: {
        ko: '일한 날·시간·받은 금액을 문자·사진·목격자와 함께 정리하세요.',
        ur: 'کتنے دن، کتنے گھنٹے، کتنی رقم — میسج، تصویر، گواہ کے ساتھ لکھیں۔',
      },
    },
    {
      title: { ko: '3) 문자로 사유 묻기', ur: '3) تحریری طور پر پوچھیں' },
      body: {
        ko: '사업주에게 문자로 “공제 사유가 무엇인가요?”라고 물어 답을 보관하세요.',
        ur: 'مالک سے میسج میں پوچھیں: «کٹوتی کی وجہ کیا ہے؟» — جواب محفوظ رکھیں۔',
      },
    },
    {
      title: { ko: '4) 1350 상담 → 노동청 진정', ur: '4) 1350 → لیبر آفس' },
      body: {
        ko: '해결되지 않으면 1350 상담 후 관할 노동청(고용노동관서)에 진정서를 내세요.',
        ur: 'حل نہ ہو تو 1350 پر مشورہ، پھر قریبی 노동청 میں تحریری شکایت دیں۔',
      },
    },
  ],
};

const CALLS: Record<UrgentKind, { number: string; ko: string; ur: string }[]> = {
  injured: [
    { number: '119', ko: '구급', ur: 'ایمبولینس' },
    { number: '1588-0075', ko: '근로복지공단', ur: 'صنعتی بیمہ' },
    { number: '1350', ko: '고용노동부', ur: 'محکمہ محنت' },
  ],
  unpaid: [
    { number: '1350', ko: '고용노동부', ur: 'محکمہ محنت' },
    { number: '1577-0071', ko: '외국인력상담', ur: 'غیر ملکی مشاورت' },
    { number: '1345', ko: '통역', ur: 'مترجم' },
  ],
};

type Props = {
  kind: UrgentKind;
  onBack: () => void;
};

/** 🆘 산재·임금체불 — 지금 할 일 4단계 */
export function UrgentScreen({ kind, onBack }: Props) {
  const { t, bi, isRTL } = useLanguage();
  const textAlign = isRTL ? 'right' : 'left';
  const textDir = isRTL ? urduText : null;
  const steps = STEPS[kind];
  const intro = kind === 'injured' ? t('urgentInjuredIntro') : t('urgentUnpaidIntro');

  return (
    <View style={styles.screen}>
      <Header
        title={kind === 'injured' ? (isRTL ? 'صنعتی حادثہ' : '산재·사고') : isRTL ? 'تنخواہ نہیں ملی' : '임금 체불'}
        subtitle={t('appName')}
        right={<BackButton onPress={onBack} label={t('back')} />}
      />

      <ScrollView style={styles.scroll} contentContainerStyle={styles.content}>
        <View style={styles.infoBox}>
          <Text style={[styles.infoText, { textAlign }, textDir]}>{intro}</Text>
        </View>

        <View style={[styles.callRow, { flexDirection: isRTL ? 'row-reverse' : 'row' }]}>
          {CALLS[kind].map((item) => (
            <Pressable
              key={item.number}
              onPress={() =>
                placeCall(item.number, {
                  title: t('callConfirmTitle'),
                  body: t('callConfirmBody', {
                    name: isRTL ? item.ur : item.ko,
                    number: item.number,
                  }),
                  cancel: t('cancel'),
                  confirm: t('call'),
                  failure: t('callFailed', { number: item.number }),
                })
              }
              accessibilityRole="button"
              style={({ pressed }) => [styles.callButton, pressed && { opacity: 0.85 }]}
            >
              <Text style={styles.callNumber}>{`📞 ${item.number}`}</Text>
              <Text style={styles.callLabel} numberOfLines={1}>
                {isRTL ? item.ur : item.ko}
              </Text>
            </Pressable>
          ))}
        </View>

        {steps.map((step, index) => (
          <View key={step.title.ko} style={styles.stepCard}>
            <View style={[styles.stepHead, { flexDirection: isRTL ? 'row-reverse' : 'row' }]}>
              <Text style={styles.stepBadge}>{index + 1}</Text>
              <Text style={[styles.stepTitle, { textAlign }, textDir]}>{bi(step.title)}</Text>
            </View>
            <Text style={[styles.stepBody, { textAlign }, textDir]}>{bi(step.body)}</Text>
          </View>
        ))}

        <View style={styles.trustCard}>
          <TrustBadge id="minwage" warn />
          <TrustNote text={t('trustNote')} />
        </View>

        <View style={styles.homeRow}>
          <Ionicons name="home" size={13} color={colors.primary} />
          <Text style={styles.homeText}>
            {isRTL ? 'مزید: ہوم → ہنگامی' : '더 보기: 홈 → 긴급 탭'}
          </Text>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  scroll: { flex: 1 },
  content: { padding: spacing.lg, paddingBottom: spacing.xxl },
  infoBox: {
    backgroundColor: colors.dangerSoft,
    borderWidth: 1,
    borderColor: '#FCA5A5',
    borderRadius: radius.md,
    padding: spacing.md,
    marginBottom: spacing.md,
  },
  infoText: { fontSize: 12, lineHeight: 18, fontWeight: '700', color: '#7F1D1D' },
  callRow: { gap: spacing.sm, marginBottom: spacing.md },
  callButton: {
    flex: 1,
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.border,
    borderRadius: radius.md,
    paddingVertical: spacing.sm + 1,
    paddingHorizontal: 4,
    ...shadow.card,
  },
  callNumber: { fontSize: 12.5, fontWeight: '900', color: colors.primaryDark },
  callLabel: { fontSize: 9.5, fontWeight: '700', color: colors.textMuted, marginTop: 2 },
  stepCard: {
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.border,
    padding: spacing.md,
    marginBottom: spacing.sm,
  },
  stepHead: { alignItems: 'center', gap: spacing.sm },
  stepBadge: {
    width: 20,
    height: 20,
    borderRadius: radius.pill,
    backgroundColor: colors.primarySoft,
    color: colors.primaryDark,
    fontSize: 11,
    fontWeight: '900',
    textAlign: 'center',
    lineHeight: 20,
    overflow: 'hidden',
  },
  stepTitle: { flex: 1, fontSize: 12.5, fontWeight: '800', color: colors.text },
  stepBody: { fontSize: 11.5, lineHeight: 18, color: colors.textMuted, marginTop: 5 },
  trustCard: {
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.border,
    padding: spacing.md,
    marginTop: spacing.xs,
  },
  homeRow: { flexDirection: 'row', alignItems: 'center', gap: 5, marginTop: spacing.md },
  homeText: { fontSize: 10.5, color: colors.textMuted },
});
