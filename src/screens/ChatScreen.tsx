import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  FlatList,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';

import { BackButton } from '../components/BackButton';
import { Header } from '../components/Header';
import { MessageBubble, TypingBubble } from '../components/MessageBubble';
import { QUICK_QUESTIONS } from '../data/quickQuestions';
import { useLanguage } from '../i18n/LanguageProvider';
import { AI_CONFIG, askAssistant, getAiMode, type AiProviderName, type AiTurn } from '../services/ai';
import { colors, radius, shadow, spacing, urduText } from '../theme/theme';

type ChatMessage = {
  id: string;
  role: 'user' | 'assistant';
  text: string;
  provider?: AiProviderName;
  notice?: 'local' | 'error';
};

const MAX_LENGTH = 500;

const PROVIDER_LABEL: Record<AiProviderName, 'answeredByLocal' | 'answeredByGemini' | 'answeredByOpenAI' | 'answeredByProxy'> = {
  local: 'answeredByLocal',
  gemini: 'answeredByGemini',
  openai: 'answeredByOpenAI',
  proxy: 'answeredByProxy',
};

type Props = {
  onBack?: () => void;
  /** 검색·FAQ에서 넘어올 때 자동으로 물어 볼 질문 (한 번만 전송) */
  initialQuestion?: string | null;
  onQuestionSent?: () => void;
};

export function ChatScreen({ onBack, initialQuestion, onQuestionSent }: Props = {}) {
  const { lang, bi, isRTL, t } = useLanguage();
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const listRef = useRef<FlatList<ChatMessage>>(null);
  const idRef = useRef(0);

  const nextId = useCallback((prefix: string) => {
    idRef.current += 1;
    return `${prefix}-${idRef.current}`;
  }, []);

  // 첫 인사말 (언어를 바꾸면 인사말도 함께 바뀝니다 — 대화가 없을 때만)
  useEffect(() => {
    setMessages((prev) => {
      if (prev.length === 0) {
        return [{ id: 'greeting', role: 'assistant', text: t('chatWelcome') }];
      }
      if (prev.length === 1 && prev[0]?.id === 'greeting') {
        return [{ id: 'greeting', role: 'assistant', text: t('chatWelcome') }];
      }
      return prev;
    });
  }, [lang, t]);

  const scrollToEnd = useCallback(() => {
    requestAnimationFrame(() => {
      listRef.current?.scrollToEnd({ animated: true });
    });
  }, []);

  const send = useCallback(
    async (raw: string) => {
      const question = raw.trim();
      if (!question || loading) return;
      if (question.length > MAX_LENGTH) return;

      const userMessage: ChatMessage = { id: nextId('u'), role: 'user', text: question };
      const history: AiTurn[] = messages
        .filter((message) => message.id !== 'greeting')
        .map((message) => ({ role: message.role, content: message.text }));

      setMessages((prev) => [...prev, userMessage]);
      setInput('');
      setLoading(true);
      scrollToEnd();

      try {
        const result = await askAssistant({ question, lang, history });
        setMessages((prev) => [
          ...prev,
          {
            id: nextId('a'),
            role: 'assistant',
            text: result.text,
            provider: result.provider,
            notice: result.notice,
          },
        ]);
      } finally {
        setLoading(false);
        scrollToEnd();
      }
    },
    [lang, loading, messages, nextId, scrollToEnd],
  );

  const clearChat = useCallback(() => {
    setMessages([{ id: 'greeting', role: 'assistant', text: t('chatWelcome') }]);
    setInput('');
  }, [t]);

  // 검색 결과·FAQ에서 넘긴 질문은 자동으로 한 번 보냅니다.
  const sentInitial = useRef<string | null>(null);
  useEffect(() => {
    if (!initialQuestion || !initialQuestion.trim()) {
      sentInitial.current = null;
      return;
    }
    if (sentInitial.current === initialQuestion) return;
    sentInitial.current = initialQuestion;
    send(initialQuestion).finally(() => onQuestionSent?.());
  }, [initialQuestion, onQuestionSent, send]);

  const mode = getAiMode();
  const modeBanner =
    mode === 'local'
      ? {
          ur: 'آف لائن موڈ: جواب محفوظ شدہ معلومات سے ملتا ہے۔',
          ko: '내장 FAQ 모드 — API 키 없이도 동작합니다.',
        }
      : mode === 'proxy'
        ? { ur: 'AI سرور سے جڑا ہوا', ko: `AI 프록시 연결됨 (${AI_CONFIG.proxyUrl})` }
        : {
            ur: `AI: ${mode}`,
            ko: `AI 직접 호출: ${mode} · ${mode === 'gemini' ? AI_CONFIG.geminiModel : AI_CONFIG.openaiModel}`,
          };

  return (
    <KeyboardAvoidingView
      style={styles.screen}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      keyboardVerticalOffset={0}
    >
      <Header
        title={t('tabChat')}
        subtitle={t('appName')}
        right={
          <>
            {onBack ? <BackButton onPress={onBack} label={t('back')} /> : null}
            <Pressable
              onPress={clearChat}
              accessibilityRole="button"
              accessibilityLabel={t('clearChat')}
              hitSlop={8}
              style={({ pressed }) => [styles.headerButton, pressed && { opacity: 0.6 }]}
            >
              <Ionicons name="trash-outline" size={19} color={colors.white} />
            </Pressable>
          </>
        }
      />

      <View style={styles.modeRow}>
        <Text style={[styles.modeText, { textAlign: isRTL ? 'right' : 'left' }]} numberOfLines={2}>
          {bi(modeBanner)}
        </Text>
      </View>

      <FlatList
        ref={listRef}
        style={styles.list}
        data={messages}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.listContent}
        onContentSizeChange={scrollToEnd}
        keyboardShouldPersistTaps="handled"
        renderItem={({ item }) => (
          <MessageBubble
            role={item.role}
            text={item.text}
            providerLabel={
              item.role === 'assistant' && item.provider ? t(PROVIDER_LABEL[item.provider]) : undefined
            }
            notice={
              item.notice === 'error'
                ? t('errorNotice')
                : item.notice === 'local'
                  ? t('localNotice')
                  : undefined
            }
          />
        )}
        ListFooterComponent={loading ? <TypingBubble label={t('typing')} /> : null}
      />

      <View style={styles.composerWrap}>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
          contentContainerStyle={[styles.quickRow, { flexDirection: isRTL ? 'row-reverse' : 'row' }]}
        >
          {QUICK_QUESTIONS.map((question) => (
            <Pressable
              key={question.id}
              onPress={() => send(bi(question.text))}
              disabled={loading}
              style={({ pressed }) => [styles.quickChip, pressed && { opacity: 0.7 }, loading && { opacity: 0.5 }]}
            >
              <Text style={[styles.quickText, isRTL ? urduText : null]} numberOfLines={1}>
                {bi(question.text)}
              </Text>
            </Pressable>
          ))}
        </ScrollView>

        <View style={[styles.inputRow, { flexDirection: isRTL ? 'row-reverse' : 'row' }]}>
          <TextInput
            value={input}
            onChangeText={setInput}
            placeholder={t('inputPlaceholder')}
            placeholderTextColor={colors.textFaint}
            style={[styles.input, { textAlign: isRTL ? 'right' : 'left' }, isRTL ? urduText : null]}
            multiline
            maxLength={MAX_LENGTH}
            onSubmitEditing={() => send(input)}
            blurOnSubmit={false}
          />
          <Pressable
            onPress={() => send(input)}
            disabled={!input.trim() || loading}
            accessibilityRole="button"
            accessibilityLabel={t('a11ySend')}
            style={({ pressed }) => [
              styles.sendButton,
              (!input.trim() || loading) && styles.sendButtonDisabled,
              pressed && { opacity: 0.8 },
            ]}
          >
            <Ionicons name="send" size={18} color={colors.white} />
          </Pressable>
        </View>

        <Text style={[styles.hint, { textAlign: isRTL ? 'right' : 'left' }, isRTL ? urduText : null]}>
          {t('chatHint')}
        </Text>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.background,
  },
  headerButton: {
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(255,255,255,0.16)',
  },
  modeRow: {
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.sm,
    paddingBottom: 2,
  },
  modeText: {
    fontSize: 11,
    color: colors.textFaint,
  },
  listContent: {
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.md,
    paddingBottom: spacing.md,
  },
  list: {
    flex: 1,
  },
  composerWrap: {
    backgroundColor: colors.surface,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: colors.border,
    paddingTop: spacing.sm,
    paddingHorizontal: spacing.md,
    paddingBottom: spacing.sm,
    ...shadow.card,
  },
  quickRow: {
    paddingBottom: spacing.sm,
    gap: spacing.sm,
  },
  quickChip: {
    backgroundColor: colors.primarySoft,
    borderRadius: radius.pill,
    paddingHorizontal: spacing.md,
    paddingVertical: 7,
    maxWidth: 240,
  },
  quickText: {
    fontSize: 12.5,
    color: colors.primaryDark,
    fontWeight: '600',
  },
  inputRow: {
    alignItems: 'flex-end',
    gap: spacing.sm,
    backgroundColor: colors.background,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    paddingHorizontal: spacing.md,
    paddingVertical: 6,
  },
  input: {
    flex: 1,
    fontSize: 14.5,
    color: colors.text,
    maxHeight: 110,
    paddingVertical: 8,
  },
  sendButton: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  sendButtonDisabled: {
    backgroundColor: '#A7C4C0',
  },
  hint: {
    fontSize: 10,
    color: colors.textFaint,
    marginTop: 6,
    marginHorizontal: 2,
  },
});
