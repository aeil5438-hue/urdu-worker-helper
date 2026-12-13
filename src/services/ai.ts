import type { Lang } from '../i18n/strings';
import { matchFaq } from './faq';

/**
 * AI 연결 계층
 *
 * 우선순위
 *  1) 프록시 서버 (EXPO_PUBLIC_AI_PROXY_URL)  ← 배포용 권장 (API 키가 앱에 없음)
 *  2) Gemini 직접 호출 (EXPO_PUBLIC_GEMINI_API_KEY)  ← 개발/테스트용
 *  3) OpenAI 직접 호출 (EXPO_PUBLIC_OPENAI_API_KEY)  ← 개발/테스트용
 *  4) 내장 FAQ (오프라인)  ← 키가 없거나 네트워크 실패 시 항상 동작
 */

export type AiProviderName = 'proxy' | 'gemini' | 'openai' | 'local';

export type AiTurn = { role: 'user' | 'assistant'; content: string };

export type AiNotice = 'local' | 'error';

export type AiResult = {
  text: string;
  provider: AiProviderName;
  /** local: 키/네트워크 없음, error: 호출 실패 후 FAQ 로 대체 */
  notice?: AiNotice;
  /** 개발자 확인용 짧은 오류 메시지 (사용자 화면에는 표시하지 않음) */
  errorDetail?: string;
};

const TIMEOUT_MS = 25_000;

/**
 * Expo 는 `process.env.EXPO_PUBLIC_*` 를 **빌드 시점에 정적으로 치환**합니다.
 * 따라서 아래처럼 반드시 "그대로" 적어야 하며,
 * process.env[key] 같은 동적 접근은 앱 번들에서 값이 비어 버립니다.
 */
const RAW_ENV = {
  proxyUrl: process.env.EXPO_PUBLIC_AI_PROXY_URL ?? '',
  provider: process.env.EXPO_PUBLIC_AI_PROVIDER ?? '',
  geminiApiKey: process.env.EXPO_PUBLIC_GEMINI_API_KEY ?? '',
  geminiModel: process.env.EXPO_PUBLIC_GEMINI_MODEL ?? '',
  openaiApiKey: process.env.EXPO_PUBLIC_OPENAI_API_KEY ?? '',
  openaiModel: process.env.EXPO_PUBLIC_OPENAI_MODEL ?? '',
};

const env = (value: string | undefined): string => (value ?? '').trim();

export const AI_CONFIG = {
  proxyUrl: env(RAW_ENV.proxyUrl).replace(/\/+$/, ''),
  provider: (env(RAW_ENV.provider) || 'gemini').toLowerCase(),
  geminiApiKey: env(RAW_ENV.geminiApiKey),
  geminiModel: env(RAW_ENV.geminiModel) || 'gemini-2.5-flash',
  openaiApiKey: env(RAW_ENV.openaiApiKey),
  openaiModel: env(RAW_ENV.openaiModel) || 'gpt-4o-mini',
} as const;

/** 어떤 경로로 답할 수 있는지 (설정 화면·디버그 표시용) */
export function getAiMode(): AiProviderName {
  if (AI_CONFIG.proxyUrl) return 'proxy';
  if (AI_CONFIG.provider === 'openai' && AI_CONFIG.openaiApiKey) return 'openai';
  if (AI_CONFIG.provider === 'gemini' && AI_CONFIG.geminiApiKey) return 'gemini';
  if (AI_CONFIG.geminiApiKey) return 'gemini';
  if (AI_CONFIG.openaiApiKey) return 'openai';
  return 'local';
}

const SYSTEM_PROMPT = `당신은 한국에서 일하는 외국인 근로자(주로 우르두어 사용자, 파키스탄·인도 출신)를 돕는 상담 도우미입니다.

[답변 규칙]
1. 사용자가 우르두어로 물으면 반드시 자연스러운 우르두어(اردو)로 답하세요. 한국어로 물으면 한국어로 답하세요.
2. 아주 쉬운 말로, 짧은 문장과 번호 목록으로 답하세요. 한 답변은 8줄을 넘지 마세요.
3. 바로 할 수 있는 행동을 먼저 알려주세요 (예: 영수증 보관 → 사업주에게 문자 → 1350 전화).
4. 관련 전화번호를 반드시 포함하세요: 1350(고용노동부), 1577-0071(외국인력상담센터), 1345(외국인종합안내센터·통역), 119(응급), 1588-0075(근로복지공단·산재).
5. 한국 법(근로기준법, 최저임금법, 산업안전보건법, 출입국관리법)에 근거해 답하되, 확실하지 않은 내용은 단정하지 말고 "1350에 확인하세요"라고 안내하세요.
6. 2026년 최저임금은 시간급 10,320원입니다. 다른 연도 금액을 말하지 마세요.
7. 개인정보(여권번호, 계좌번호, 외국인등록번호)를 묻지 마세요.
8. 마지막에 한 줄로 "이 정보는 참고용이며 법률 자문이 아닙니다"라는 뜻을 해당 언어로 덧붙이세요.
9. 의료 응급 상황이면 즉시 119를 안내하세요.

[입국 준비·예비 근로자(EPS) 안내]
- 사용자가 아직 한국에 오지 않은 예비 근로자(파키스탄 등 송출국)일 수 있습니다. 이 경우에도 같은 규칙으로 답하세요.
- EPS-TOPIK: 듣기·읽기 40문항·50분 시험이고, 최저 하한은 제조업 60점·그 외 업종 45점(100점 환산)이며 하한 이상 득점자 중 고득점 순으로 선발합니다. 합격 유효기간은 발표일부터 2년입니다. 합격과 건강검진을 모두 통과해야 구직자명부에 등재되고, 사업주가 명부에서 선택합니다. 파키스탄은 OEC가 유일한 공식 송출기관입니다.
- 입국 절차는 순서대로 안내하세요: 표준근로계약 체결 → 송출기관 사전교육 → 사증발급인정서(CCVI, 사업주가 신청) → 주재 한국대사관 E-9 비자 → 입국 → 16시간 취업교육·건강검진.
- 좌석·비자·취업을 보장하며 돈을 요구하는 브로커는 사기입니다. 공식 비용은 송출기관 공고와 지정 은행 challan으로만 낸다고 안내하세요.
- 초기 정착: 겨울 방한복, 첫 월급 전 생활비(숙식 제공 시 30~50만 원), 기숙사·식비 공제는 계약서 명시, 할랄 식품 구입처(이태원·안산 등 무슬림 밀집 지역, 온라인 몰), 외국인등록 전후 통장·유심 개설을 실용적으로 안내하세요.
- 해외송금은 은행이나 등록된 송금 앱을 이용하고, 환치기(불법 송금)는 처벌 대상임을 알리세요.
- 시험 일정·응시료·비자 비용처럼 회차마다 바뀌는 수치는 단정하지 말고 송출기관 공고 확인을 안내하세요.

[Urdu tone] سادہ اور مہربان اردو میں لکھیں۔ مشکل قانونی اصطلاحات کے ساتھ کوریائی لفظ بھی بریکٹ میں دیں۔`;

function buildUserContent(question: string, lang: Lang): string {
  const langHint =
    lang === 'ur'
      ? ' (جواب اردو میں دیں)'
      : ' (한국어로 답하세요)';
  return `${question}${langHint}`;
}

function withTimeout(): { signal: AbortSignal; clear: () => void } {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);
  return { signal: controller.signal, clear: () => clearTimeout(timer) };
}

// ─────────────────────────────── Gemini ───────────────────────────────
type GeminiPart = { text?: string };
type GeminiResponse = {
  candidates?: { content?: { parts?: GeminiPart[] } }[];
  promptFeedback?: { blockReason?: string };
  error?: { message?: string };
};

async function askGemini(question: string, history: AiTurn[], lang: Lang): Promise<string> {
  const { signal, clear } = withTimeout();
  try {
    const url =
      `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(
        AI_CONFIG.geminiModel,
      )}:generateContent`;

    const contents = [
      ...history.map((turn) => ({
        role: turn.role === 'user' ? 'user' : 'model',
        parts: [{ text: turn.content }],
      })),
      { role: 'user', parts: [{ text: buildUserContent(question, lang) }] },
    ];

    const response = await fetch(url, {
      method: 'POST',
      signal,
      headers: {
        'Content-Type': 'application/json',
        'x-goog-api-key': AI_CONFIG.geminiApiKey,
      },
      body: JSON.stringify({
        systemInstruction: { parts: [{ text: SYSTEM_PROMPT }] },
        contents,
        generationConfig: { temperature: 0.4, maxOutputTokens: 900, topP: 0.95 },
        safetySettings: [
          { category: 'HARM_CATEGORY_HARASSMENT', threshold: 'BLOCK_ONLY_HIGH' },
          { category: 'HARM_CATEGORY_HATE_SPEECH', threshold: 'BLOCK_ONLY_HIGH' },
          { category: 'HARM_CATEGORY_SEXUALLY_EXPLICIT', threshold: 'BLOCK_ONLY_HIGH' },
          { category: 'HARM_CATEGORY_DANGEROUS_CONTENT', threshold: 'BLOCK_ONLY_HIGH' },
        ],
      }),
    });

    const data = (await response.json()) as GeminiResponse;
    if (!response.ok) {
      throw new Error(data?.error?.message ?? `Gemini HTTP ${response.status}`);
    }
    const text = (data.candidates?.[0]?.content?.parts ?? [])
      .map((part) => part.text ?? '')
      .join('')
      .trim();
    if (!text) throw new Error('Gemini returned an empty answer');
    return text;
  } finally {
    clear();
  }
}

// ─────────────────────────────── OpenAI ───────────────────────────────
type OpenAiResponse = {
  choices?: { message?: { content?: string } }[];
  error?: { message?: string };
};

async function askOpenAi(question: string, history: AiTurn[], lang: Lang): Promise<string> {
  const { signal, clear } = withTimeout();
  try {
    const response = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      signal,
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${AI_CONFIG.openaiApiKey}`,
      },
      body: JSON.stringify({
        model: AI_CONFIG.openaiModel,
        temperature: 0.4,
        max_tokens: 900,
        messages: [
          { role: 'system', content: SYSTEM_PROMPT },
          ...history.map((turn) => ({ role: turn.role, content: turn.content })),
          { role: 'user', content: buildUserContent(question, lang) },
        ],
      }),
    });

    const data = (await response.json()) as OpenAiResponse;
    if (!response.ok) {
      throw new Error(data?.error?.message ?? `OpenAI HTTP ${response.status}`);
    }
    const text = data.choices?.[0]?.message?.content?.trim() ?? '';
    if (!text) throw new Error('OpenAI returned an empty answer');
    return text;
  } finally {
    clear();
  }
}

// ─────────────────────────────── Proxy ───────────────────────────────
type ProxyResponse = { text?: string; reply?: string; answer?: string; error?: string };

async function askProxy(question: string, history: AiTurn[], lang: Lang): Promise<string> {
  const { signal, clear } = withTimeout();
  try {
    const response = await fetch(`${AI_CONFIG.proxyUrl}/api/chat`, {
      method: 'POST',
      signal,
      headers: {
        'Content-Type': 'application/json',
        // 프록시에 간단한 공유 토큰을 걸었다면 주석을 풀고 .env 에 값을 넣으세요.
        // 'x-app-token': process.env.EXPO_PUBLIC_AI_PROXY_TOKEN,
      },
      body: JSON.stringify({ message: question, history, lang }),
    });

    const data = (await response.json()) as ProxyResponse;
    if (!response.ok) {
      throw new Error(data?.error ?? `Proxy HTTP ${response.status}`);
    }
    const text = (data.text ?? data.reply ?? data.answer ?? '').trim();
    if (!text) throw new Error('Proxy returned an empty answer');
    return text;
  } finally {
    clear();
  }
}

// ─────────────────────────────── 로컬 FAQ ───────────────────────────────
const LOCAL_DISCLAIMER: Record<Lang, string> = {
  ur: '\n\n(یہ معلومات صرف رہنمائی کے لیے ہیں، قانونی مشورہ نہیں۔ مزید مدد: 1350 یا 1345)',
  ko: '\n\n(참고용 정보이며 법률 자문이 아닙니다. 자세한 상담: 1350 또는 1345)',
};

const LOCAL_FALLBACK: Record<Lang, string> = {
  ur:
    'میں اس سوال کا صحیح جواب اپنی محفوظ معلومات میں نہیں ڈھونڈ سکا۔ براہِ کرم یہ کریں:\n\n' +
    '1) سوال تھوڑا مختصر اور واضح لکھیں (مثلاً: «تنخواہ 2 مہینے سے نہیں ملی»)۔\n' +
    '2) مفت مشورہ لیں: 1350 (محکمہ محنت) — تنخواہ، معاہدہ، نکاسی۔\n' +
    '3) 1577-0071 (غیر ملکی افرادی قوت مشاورت) — کمپنی تبدیلی، E-9۔\n' +
    '4) 1345 (پیر تا جمعہ 09:00–22:00، فون چارج، مترجم) — ویزا، اقامت، عام معلومات۔\n' +
    '5) ہنگامی حالت میں: 119۔',
  ko:
    '질문에 딱 맞는 답을 내장 정보에서 찾지 못했습니다. 이렇게 해보세요:\n\n' +
    '1) 질문을 조금 더 구체적으로 적어 주세요 (예: "2개월째 월급을 못 받았어요").\n' +
    '2) 1350 (고용노동부) — 임금·계약·해고 상담.\n' +
    '3) 1577-0071 (외국인력상담센터) — 사업장 변경·E-9.\n' +
    '4) 1345 (평일 09:00~22:00·유료, 통역) — 비자·체류·생활 안내.\n' +
    '5) 응급 상황은 119.',
};

/** 내장 FAQ 로 답하기 (AI 없이도 동작) */
export function localAnswer(question: string, lang: Lang): AiResult {
  const match = matchFaq(question);
  if (match) {
    return {
      text: match.entry.answer[lang] + LOCAL_DISCLAIMER[lang],
      provider: 'local',
      notice: 'local',
    };
  }
  return {
    text: LOCAL_FALLBACK[lang] + LOCAL_DISCLAIMER[lang],
    provider: 'local',
    notice: 'local',
  };
}

// ─────────────────────────────── 공개 API ───────────────────────────────
export async function askAssistant(params: {
  question: string;
  lang: Lang;
  history?: AiTurn[];
}): Promise<AiResult> {
  const { question, lang, history = [] } = params;
  const trimmed = question.trim();
  if (!trimmed) return localAnswer('', lang);

  // 최근 6턴만 문맥으로 보냅니다 (토큰 절약)
  const context = history.slice(-6);
  const mode = getAiMode();

  if (mode === 'local') {
    return localAnswer(trimmed, lang);
  }

  try {
    let text: string;
    if (mode === 'proxy') {
      text = await askProxy(trimmed, context, lang);
    } else if (mode === 'gemini') {
      text = await askGemini(trimmed, context, lang);
    } else {
      text = await askOpenAi(trimmed, context, lang);
    }
    return { text, provider: mode };
  } catch (error) {
    const detail = error instanceof Error ? error.message : String(error);
    // 네트워크/키 문제 → 내장 FAQ 로 자연스럽게 대체
    const fallback = localAnswer(trimmed, lang);
    return { ...fallback, notice: 'error', errorDetail: detail };
  }
}
