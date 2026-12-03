import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';

import { BackButton } from '../../components/BackButton';
import { BadgeStrip } from '../../components/BadgeStrip';
import { Header } from '../../components/Header';
import { localDateKey, quizOptions, todayPhrases, type KoreanPhrase } from '../../data/koreanQuiz';
import { useLanguage } from '../../i18n/LanguageProvider';
import { colors, radius, shadow, spacing, urduText } from '../../theme/theme';

type Props = { onBack: () => void };

type QuizStats = {
  /** 마지막으로 퀴즈를 마친 날 (YYYY-MM-DD) */
  lastDate: string;
  /** 오늘 점수 (마지막 시도) */
  score: number;
  total: number;
  /** 연속 학습일 */
  streak: number;
  /** 누적 정답 수 (같은 표현은 하루에 한 번만 셈) */
  totalCorrect: number;
  /** answered 를 기록한 날 (날이 바뀌면 초기화) */
  answeredDate: string;
  /** 그날 이미 정답 처리한 표현 id */
  answered: Record<string, boolean>;
};

const STATS_KEY = 'uwh.quiz.v1';
const EMPTY_STATS: QuizStats = { lastDate: '', score: 0, total: 0, streak: 0, totalCorrect: 0, answeredDate: '', answered: {} };

type Phase = 'list' | 'quiz' | 'result';

function yesterdayKey(): string {
  const date = new Date();
  date.setDate(date.getDate() - 1);
  return localDateKey(date);
}

/** 하루 1분 한국어 퀴즈 — 오늘의 표현 3개 + 4지선다 */
export function QuizScreen({ onBack }: Props) {
  const { t, isRTL } = useLanguage();
  const today = useMemo(() => localDateKey(), []);
  const phrases = useMemo(() => todayPhrases(), []);
  const [stats, setStats] = useState<QuizStats>(EMPTY_STATS);
  const [hydrated, setHydrated] = useState(false);
  const [phase, setPhase] = useState<Phase>('list');
  const [index, setIndex] = useState(0);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [correctCount, setCorrectCount] = useState(0);

  useEffect(() => {
    let mounted = true;
    AsyncStorage.getItem(STATS_KEY)
      .then((raw) => {
        if (!mounted || !raw) return;
        const parsed: unknown = JSON.parse(raw);
        if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) {
          const value = parsed as Partial<QuizStats>;
          setStats({
            lastDate: typeof value.lastDate === 'string' ? value.lastDate : '',
            score: Number(value.score) || 0,
            total: Number(value.total) || 0,
            streak: Number(value.streak) || 0,
            totalCorrect: Number(value.totalCorrect) || 0,
            answeredDate: typeof value.answeredDate === 'string' ? value.answeredDate : '',
            answered: value.answered && typeof value.answered === 'object' ? (value.answered as Record<string, boolean>) : {},
          });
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

  const persist = useCallback(async (next: QuizStats) => {
    setStats(next);
    try {
      await AsyncStorage.setItem(STATS_KEY, JSON.stringify(next));
    } catch {
      // 저장 실패는 학습 흐름을 막지 않음
    }
  }, []);

  const current: KoreanPhrase = phrases[index] ?? phrases[0];
  const options = useMemo(
    () => quizOptions(current, index + phrases.length + stats.totalCorrect),
    [current, index, phrases.length, stats.totalCorrect],
  );
  const isCorrect = selectedId === current.id;
  const isLast = index === phrases.length - 1;

  const startQuiz = useCallback(() => {
    setIndex(0);
    setSelectedId(null);
    setCorrectCount(0);
    setPhase('quiz');
  }, []);

  const choose = useCallback(
    (phrase: KoreanPhrase) => {
      if (selectedId) return;
      setSelectedId(phrase.id);
      const baseAnswered = stats.answeredDate === today ? stats.answered : {};
      const answered = { ...baseAnswered };
      const firstCorrectToday = phrase.id === current.id && !answered[current.id];
      if (phrase.id === current.id) {
        answered[current.id] = true;
        setCorrectCount((prev) => prev + 1);
      }
      const next: QuizStats = {
        ...stats,
        answered,
        answeredDate: today,
        totalCorrect: stats.totalCorrect + (firstCorrectToday ? 1 : 0),
      };
      void persist(next);
    },
    [current.id, persist, selectedId, stats, today],
  );

  const next = useCallback(() => {
    if (!isLast) {
      setIndex((prev) => prev + 1);
      setSelectedId(null);
      return;
    }
    const alreadyToday = stats.lastDate === today;
    const streak = alreadyToday ? Math.max(1, stats.streak) : stats.lastDate === yesterdayKey() ? stats.streak + 1 : 1;
    const nextStats: QuizStats = {
      ...stats,
      lastDate: today,
      score: correctCount,
      total: phrases.length,
      streak,
    };
    void persist(nextStats);
    setPhase('result');
  }, [correctCount, isLast, persist, phrases.length, stats, today]);

  const textAlign = isRTL ? 'right' : 'left';
  const textDir = isRTL ? urduText : null;
  const doneToday = stats.lastDate === today;

  return (
    <View style={styles.screen}>
      <Header title={t('quizTitle')} subtitle={t('appName')} right={<BackButton onPress={onBack} label={t('back')} />} />

      <ScrollView style={styles.scroll} contentContainerStyle={styles.content}>
        <Text style={[styles.intro, { textAlign }, textDir]}>{t('quizIntro')}</Text>

        <View style={[styles.statRow, { flexDirection: isRTL ? 'row-reverse' : 'row' }]}>
          <View style={styles.statBox}>
            <Text style={styles.statValue}>{doneToday ? stats.score : 0}/{phrases.length}</Text>
            <Text style={styles.statLabel}>{t('quizScoreLabel')}</Text>
          </View>
          <View style={styles.statBox}>
            <Text style={styles.statValue}>{stats.streak}</Text>
            <Text style={styles.statLabel}>{t('quizStreakLabel')}</Text>
          </View>
          <View style={styles.statBox}>
            <Text style={styles.statValue}>{stats.totalCorrect}</Text>
            <Text style={styles.statLabel}>{t('quizTotalLabel')}</Text>
          </View>
        </View>

        {phase === 'list' ? (
          <>
            <Text style={[styles.sectionTitle, { textAlign }, textDir]}>{t('todayExpressions')}</Text>
            {phrases.map((phrase) => (
              <View key={phrase.id} style={styles.phraseCard}>
                <View style={[styles.phraseHead, { flexDirection: isRTL ? 'row-reverse' : 'row' }]}>
                  <Text style={[styles.phraseKo, { textAlign }]}>{phrase.ko}</Text>
                  <Text style={styles.phraseUr} numberOfLines={2}>{phrase.ur}</Text>
                </View>
                <Text style={[styles.roman, { textAlign }]}>{t('quizRoman')}: {phrase.roman}</Text>
                <Text style={[styles.exampleKo, { textAlign }]}>{t('quizExample')}: {phrase.example.ko}</Text>
                <Text style={[styles.exampleUr, { textAlign }, textDir]}>{phrase.example.ur}</Text>
              </View>
            ))}

            <Pressable
              onPress={startQuiz}
              accessibilityRole="button"
              style={({ pressed }) => [styles.startButton, pressed && { opacity: 0.86 }]}
            >
              <Ionicons name="school-outline" size={18} color={colors.white} />
              <Text style={styles.startButtonText}>{doneToday ? t('quizAgain') : t('quizStart')}</Text>
            </Pressable>
            {doneToday ? (
              <Text style={[styles.doneText, { textAlign }, textDir]}>{t('quizDoneToday')}</Text>
            ) : null}
          </>
        ) : null}

        {phase === 'quiz' ? (
          <View style={styles.quizCard}>
            <Text style={styles.questionCount}>{t('quizQuestion', { n: index + 1, total: phrases.length })}</Text>
            <Text style={[styles.quizKo, { textAlign }]}>{current.ko}</Text>
            <Text style={[styles.quizRoman, { textAlign }]}>{current.roman}</Text>
            <Text style={[styles.question, { textAlign }, textDir]}>{t('quizMeaningQuestion')}</Text>

            {options.map((option) => {
              const chosen = selectedId === option.id;
              const showCorrect = Boolean(selectedId) && option.id === current.id;
              return (
                <Pressable
                  key={option.id}
                  onPress={() => choose(option)}
                  disabled={Boolean(selectedId)}
                  accessibilityRole="button"
                  style={({ pressed }) => [
                    styles.option,
                    showCorrect && styles.optionCorrect,
                    chosen && !showCorrect && styles.optionWrong,
                    pressed && !selectedId && { opacity: 0.8 },
                    { flexDirection: isRTL ? 'row-reverse' : 'row' },
                  ]}
                >
                  <Text style={[styles.optionText, showCorrect && styles.optionTextCorrect, chosen && !showCorrect && styles.optionTextWrong, { textAlign }]} >
                    {option.ur}
                  </Text>
                </Pressable>
              );
            })}

            {selectedId ? (
              <View style={[styles.feedback, isCorrect ? styles.feedbackOk : styles.feedbackNo]}>
                <Text style={[styles.feedbackText, { textAlign }, textDir]}>
                  {isCorrect ? t('quizCorrect') : t('quizWrong', { answer: current.ur })}
                </Text>
              </View>
            ) : null}

            {selectedId ? (
              <Pressable
                onPress={next}
                accessibilityRole="button"
                style={({ pressed }) => [styles.startButton, pressed && { opacity: 0.86 }]}
              >
                <Text style={styles.startButtonText}>{isLast ? t('quizFinish') : t('quizNext')}</Text>
                <Ionicons name={isRTL ? 'arrow-back' : 'arrow-forward'} size={17} color={colors.white} />
              </Pressable>
            ) : null}
          </View>
        ) : null}

        {phase === 'result' ? (
          <>
            <View style={styles.resultCard}>
              <Ionicons name="trophy-outline" size={34} color={colors.accent} />
              <Text style={styles.resultScore}>{stats.score}/{stats.total}</Text>
              <Text style={[styles.resultLine, { textAlign }]}>{t('quizScore', { score: stats.score, total: stats.total })}</Text>
              <Text style={[styles.resultLine, { textAlign }]}>{t('quizStreak', { days: stats.streak })}</Text>
              <Text style={[styles.resultLine, { textAlign }]}>{t('quizTotalCorrect', { count: stats.totalCorrect })}</Text>
              <Pressable
                onPress={() => setPhase('list')}
                accessibilityRole="button"
                style={({ pressed }) => [styles.startButton, pressed && { opacity: 0.86 }]}
              >
                <Text style={styles.startButtonText}>{t('todayExpressions')}</Text>
              </Pressable>
            </View>
            {/* 🏆 결과와 함께 뱃지·왓츠앱 공유 */}
            <BadgeStrip refreshKey={stats.totalCorrect + stats.streak} showShare />
          </>
        ) : null}

        {!hydrated ? <Text style={styles.loading}>{t('typing')}</Text> : null}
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
  statRow: { gap: spacing.sm },
  statBox: { flex: 1, backgroundColor: colors.surface, borderRadius: radius.md, paddingVertical: 10, alignItems: 'center', ...shadow.card },
  statValue: { fontSize: 18, fontWeight: '800', color: colors.primaryDark },
  statLabel: { fontSize: 10, color: colors.textFaint, marginTop: 2, fontWeight: '600' },
  sectionTitle: { fontSize: 15, fontWeight: '800', color: colors.text, marginBottom: spacing.sm },
  phraseCard: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    padding: spacing.md,
    marginBottom: spacing.sm,
    ...shadow.card,
  },
  phraseHead: { alignItems: 'center', justifyContent: 'space-between', gap: spacing.sm },
  phraseKo: { flex: 1, fontSize: 16, fontWeight: '800', color: colors.text, writingDirection: 'ltr' },
  phraseUr: { flex: 1, fontSize: 14, fontWeight: '700', color: colors.primaryDark, textAlign: 'right', writingDirection: 'rtl' },
  roman: { fontSize: 11.5, color: colors.textFaint, marginTop: 4 },
  exampleKo: { fontSize: 12, color: colors.textMuted, marginTop: 6, lineHeight: 18, writingDirection: 'ltr' },
  exampleUr: { fontSize: 12, color: colors.textMuted, marginTop: 2, lineHeight: 19 },
  startButton: {
    marginTop: spacing.md,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 7,
    backgroundColor: colors.primary,
    borderRadius: radius.md,
    paddingVertical: 13,
  },
  startButtonText: { color: colors.white, fontSize: 14, fontWeight: '800' },
  doneText: { fontSize: 11.5, color: colors.primaryDark, marginTop: spacing.sm, lineHeight: 17 },
  quizCard: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    padding: spacing.lg,
    marginTop: spacing.md,
    ...shadow.card,
  },
  questionCount: { fontSize: 11, fontWeight: '700', color: colors.textFaint, marginBottom: spacing.sm },
  quizKo: { fontSize: 24, fontWeight: '800', color: colors.text, writingDirection: 'ltr' },
  quizRoman: { fontSize: 13, color: colors.textFaint, marginTop: 3, writingDirection: 'ltr' },
  question: { fontSize: 12.5, fontWeight: '700', color: colors.primaryDark, marginTop: spacing.md, marginBottom: spacing.sm },
  option: {
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.background,
    borderRadius: radius.md,
    paddingVertical: 12,
    paddingHorizontal: spacing.md,
    marginBottom: spacing.sm,
  },
  optionCorrect: { backgroundColor: '#DCFCE7', borderColor: '#22C55E' },
  optionWrong: { backgroundColor: colors.dangerSoft, borderColor: '#FCA5A5' },
  optionText: { flex: 1, fontSize: 14.5, fontWeight: '600', color: colors.text, writingDirection: 'rtl' },
  optionTextCorrect: { color: '#166534', fontWeight: '800' },
  optionTextWrong: { color: '#991B1B' },
  feedback: { borderRadius: radius.md, padding: spacing.md, marginTop: spacing.xs },
  feedbackOk: { backgroundColor: '#DCFCE7' },
  feedbackNo: { backgroundColor: colors.dangerSoft },
  feedbackText: { fontSize: 13, fontWeight: '800', color: colors.text },
  resultCard: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    padding: spacing.xl,
    alignItems: 'center',
    marginTop: spacing.md,
    ...shadow.card,
  },
  resultScore: { fontSize: 40, fontWeight: '800', color: colors.primaryDark, marginVertical: spacing.sm },
  resultLine: { fontSize: 13.5, color: colors.textMuted, marginTop: 2, fontWeight: '600' },
  loading: { fontSize: 11, color: colors.textFaint, marginTop: spacing.md },
  notice: { fontSize: 11, lineHeight: 18, color: colors.textFaint, marginTop: spacing.lg },
});
