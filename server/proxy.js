/**
 * 우르두어 근무 도우미 — AI 프록시 서버
 *
 * 목적: 앱(APK) 안에 API 키를 넣지 않고, 이 서버만 키를 갖도록 합니다.
 * 실행:  cd server && npm install && cp .env.example .env  →  .env 에 키 입력  →  npm start
 * 확인:  curl http://localhost:8787/health
 * 호출:  POST http://localhost:8787/api/chat  { "message": "...", "lang": "ur", "history": [] }
 */

const express = require('express');
const cors = require('cors');
require('dotenv').config();

const app = express();

const PORT = Number(process.env.PORT || 8787);
const PROVIDER = (process.env.AI_PROVIDER || 'gemini').toLowerCase();
const GEMINI_API_KEY = process.env.GEMINI_API_KEY || '';
const GEMINI_MODEL = process.env.GEMINI_MODEL || 'gemini-2.5-flash';
const OPENAI_API_KEY = process.env.OPENAI_API_KEY || '';
const OPENAI_MODEL = process.env.OPENAI_MODEL || 'gpt-4o-mini';
const ALLOWED_ORIGIN = process.env.ALLOWED_ORIGIN || '*';
const APP_TOKEN = process.env.APP_TOKEN || '';

app.use(
  cors({
    origin: ALLOWED_ORIGIN === '*' ? true : ALLOWED_ORIGIN.split(',').map((s) => s.trim()),
    methods: ['POST', 'GET', 'OPTIONS'],
  }),
);
app.use(express.json({ limit: '32kb' }));

// ── 아주 단순한 IP 기준 요청 제한 (분당 20회) ─────────────────
const RATE_WINDOW_MS = 60 * 1000;
const RATE_LIMIT = 20;
const hits = new Map();

function rateLimit(req, res, next) {
  const key = req.ip || 'unknown';
  const now = Date.now();
  const list = (hits.get(key) || []).filter((t) => now - t < RATE_WINDOW_MS);
  if (list.length >= RATE_LIMIT) {
    return res.status(429).json({ error: '요청이 너무 많습니다. 잠시 후 다시 시도해 주세요.' });
  }
  list.push(now);
  hits.set(key, list);
  // 메모리 누수 방지
  if (hits.size > 5000) hits.clear();
  return next();
}

// ── 시스템 프롬프트 (앱의 src/services/ai.ts 와 같은 내용 유지) ──
const SYSTEM_PROMPT = `당신은 한국에서 일하는 외국인 근로자(주로 우르두어 사용자)를 돕는 상담 도우미입니다.

[답변 규칙]
1. 사용자가 우르두어로 물으면 반드시 자연스러운 우르두어(اردو)로 답하세요. 한국어로 물으면 한국어로 답하세요.
2. 아주 쉬운 말로, 짧은 문장과 번호 목록으로 답하세요. 한 답변은 8줄을 넘지 마세요.
3. 바로 할 수 있는 행동을 먼저 알려주세요.
4. 관련 전화번호를 포함하세요: 1350(고용노동부), 1577-0071(외국인력상담센터), 1345(외국인종합안내센터·통역), 119(응급), 1588-0075(근로복지공단·산재).
5. 확실하지 않은 내용은 단정하지 말고 "1350에 확인하세요"라고 안내하세요.
6. 2026년 최저임금은 시간급 10,320원입니다.
7. 개인정보를 묻지 마세요.
8. 마지막에 "참고용이며 법률 자문이 아닙니다"라는 뜻을 덧붙이세요.
9. 의료 응급 상황이면 즉시 119를 안내하세요.

[입국 준비·예비 근로자(EPS) 안내]
- 사용자가 아직 한국에 오지 않은 예비 근로자(파키스탄 등 송출국)일 수 있습니다. 이 경우에도 같은 규칙으로 답하세요.
- EPS-TOPIK: 듣기·읽기 40문항·50분 시험이고, 최저 하한은 제조업 60점·그 외 업종 45점(100점 환산)이며 하한 이상 득점자 중 고득점 순으로 선발합니다. 합격 유효기간은 발표일부터 2년입니다. 합격과 건강검진을 모두 통과해야 구직자명부에 등재되고, 사업주가 명부에서 선택합니다. 파키스탄은 OEC가 유일한 공식 송출기관입니다.
- 입국 절차는 순서대로 안내하세요: 표준근로계약 체결 → 송출기관 사전교육 → 사증발급인정서(CCVI, 사업주가 신청) → 주재 한국대사관 E-9 비자 → 입국 → 16시간 취업교육·건강검진.
- 좌석·비자·취업을 보장하며 돈을 요구하는 브로커는 사기입니다. 공식 비용은 송출기관 공고와 지정 은행 challan으로만 낸다고 안내하세요.
- 초기 정착: 겨울 방한복, 첫 월급 전 생활비(숙식 제공 시 30~50만 원), 기숙사·식비 공제는 계약서 명시, 할랄 식품 구입처(이태원·안산 등 무슬림 밀집 지역, 온라인 몰), 외국인등록 전후 통장·유심 개설을 실용적으로 안내하세요.
- 해외송금은 은행이나 등록된 송금 앱을 이용하고, 환치기(불법 송금)는 처벌 대상임을 알리세요.
- 시험 일정·응시료·비자 비용처럼 회차마다 바뀌는 수치는 단정하지 말고 송출기관 공고 확인을 안내하세요.`;

const TIMEOUT_MS = 25_000;

function withTimeout() {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);
  return { signal: controller.signal, clear: () => clearTimeout(timer) };
}

async function callGemini(message, history, lang) {
  const { signal, clear } = withTimeout();
  try {
    const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(
      GEMINI_MODEL,
    )}:generateContent`;

    const contents = [
      ...history.map((turn) => ({
        role: turn.role === 'user' ? 'user' : 'model',
        parts: [{ text: String(turn.content) }],
      })),
      { role: 'user', parts: [{ text: `${message}${lang === 'ur' ? ' (جواب اردو میں دیں)' : ' (한국어로 답하세요)'}` }] },
    ];

    const response = await fetch(url, {
      method: 'POST',
      signal,
      headers: { 'Content-Type': 'application/json', 'x-goog-api-key': GEMINI_API_KEY },
      body: JSON.stringify({
        systemInstruction: { parts: [{ text: SYSTEM_PROMPT }] },
        contents,
        generationConfig: { temperature: 0.4, maxOutputTokens: 900 },
      }),
    });

    const data = await response.json();
    if (!response.ok) {
      throw new Error(data?.error?.message || `Gemini HTTP ${response.status}`);
    }
    const text = (data.candidates?.[0]?.content?.parts || [])
      .map((part) => part.text || '')
      .join('')
      .trim();
    if (!text) throw new Error('Gemini 응답이 비어 있습니다.');
    return text;
  } finally {
    clear();
  }
}

async function callOpenAi(message, history, lang) {
  const { signal, clear } = withTimeout();
  try {
    const response = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      signal,
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${OPENAI_API_KEY}`,
      },
      body: JSON.stringify({
        model: OPENAI_MODEL,
        temperature: 0.4,
        max_tokens: 900,
        messages: [
          { role: 'system', content: SYSTEM_PROMPT },
          ...history.map((turn) => ({ role: turn.role === 'user' ? 'user' : 'assistant', content: String(turn.content) })),
          {
            role: 'user',
            content: `${message}${lang === 'ur' ? ' (جواب اردو میں دیں)' : ' (한국어로 답하세요)'}`,
          },
        ],
      }),
    });

    const data = await response.json();
    if (!response.ok) {
      throw new Error(data?.error?.message || `OpenAI HTTP ${response.status}`);
    }
    const text = data.choices?.[0]?.message?.content?.trim() || '';
    if (!text) throw new Error('OpenAI 응답이 비어 있습니다.');
    return text;
  } finally {
    clear();
  }
}

app.get('/health', (req, res) => {
  const configured = PROVIDER === 'openai' ? Boolean(OPENAI_API_KEY) : Boolean(GEMINI_API_KEY);
  res.json({ ok: true, provider: PROVIDER, configured, time: new Date().toISOString() });
});

app.post('/api/chat', rateLimit, async (req, res) => {
  if (APP_TOKEN && req.get('x-app-token') !== APP_TOKEN) {
    return res.status(401).json({ error: 'unauthorized' });
  }

  const { message, history, lang } = req.body || {};
  if (typeof message !== 'string' || !message.trim()) {
    return res.status(400).json({ error: 'message 가 필요합니다.' });
  }
  if (message.length > 1000) {
    return res.status(400).json({ error: 'message 가 너무 깁니다 (최대 1000자).' });
  }

  const safeHistory = Array.isArray(history)
    ? history
        .filter((t) => t && (t.role === 'user' || t.role === 'assistant') && typeof t.content === 'string')
        .slice(-6)
        .map((t) => ({ role: t.role, content: t.content.slice(0, 1000) }))
    : [];

  const safeLang = lang === 'ko' ? 'ko' : 'ur';

  try {
    const text =
      PROVIDER === 'openai'
        ? await callOpenAi(message.trim(), safeHistory, safeLang)
        : await callGemini(message.trim(), safeHistory, safeLang);
    return res.json({ text, provider: PROVIDER });
  } catch (error) {
    console.error('[chat] error:', error?.message || error);
    return res.status(502).json({ error: 'AI 응답을 가져오지 못했습니다. 잠시 후 다시 시도해 주세요.' });
  }
});

app.use((req, res) => res.status(404).json({ error: 'not found' }));

app.listen(PORT, () => {
  const configured = PROVIDER === 'openai' ? Boolean(OPENAI_API_KEY) : Boolean(GEMINI_API_KEY);
  console.log(`\n🟢 Urdu Worker Helper proxy: http://localhost:${PORT}`);
  console.log(`   provider=${PROVIDER}  keyConfigured=${configured}`);
  if (!configured) {
    console.log('   ⚠️  .env 에 API 키를 넣어 주세요. (server/.env.example 참고)');
  }
});
