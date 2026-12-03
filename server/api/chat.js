/**
 * Vercel Serverless 버전 (server/ 폴더를 그대로 Vercel 에 올리면 됩니다)
 *
 * 배포:
 *   cd server
 *   npx vercel            (처음 배포)
 *   npx vercel --prod     (운영 배포)
 * 환경변수(Vercel 대시보드 → Settings → Environment Variables):
 *   AI_PROVIDER, GEMINI_API_KEY, GEMINI_MODEL, OPENAI_API_KEY, OPENAI_MODEL, APP_TOKEN(선택)
 *
 * 앱의 .env 에는 EXPO_PUBLIC_AI_PROXY_URL=https://<프로젝트>.vercel.app 만 넣으면 됩니다.
 */

const SYSTEM_PROMPT = `당신은 한국에서 일하는 외국인 근로자(주로 우르두어 사용자)를 돕는 상담 도우미입니다.
1. 사용자가 우르두어로 물으면 자연스러운 우르두어로, 한국어로 물으면 한국어로 답하세요.
2. 쉬운 말로 짧게, 번호 목록으로 8줄 이내로 답하세요.
3. 바로 할 수 있는 행동을 먼저 알려주세요.
4. 관련 번호를 포함하세요: 1350, 1577-0071, 1345, 119, 1588-0075.
5. 확실하지 않으면 "1350에 확인하세요"라고 안내하세요.
6. 2026년 최저임금은 시간급 10,320원입니다.
7. 개인정보를 묻지 마세요. 응급 상황이면 119를 안내하세요.
8. 마지막에 참고용이며 법률 자문이 아님을 밝히세요.

[입국 준비·예비 근로자(EPS) 안내]
- 사용자가 아직 한국에 오지 않은 예비 근로자(파키스탄 등 송출국)일 수 있습니다. 이 경우에도 같은 규칙으로 답하세요.
- EPS-TOPIK: 듣기·읽기 40문항·50분, 최저 하한은 제조업 60점·그 외 45점(100점 환산), 하한 이상 득점자 중 고득점 순 선발, 합격 유효 2년. 합격과 건강검진을 모두 통과해야 구직자명부에 등재되고 사업주가 선택합니다. 파키스탄은 OEC가 유일한 공식 송출기관입니다.
- 입국 절차 순서: 표준근로계약 → 송출기관 사전교육 → 사증발급인정서(CCVI, 사업주가 신청) → 주재 한국대사관 E-9 비자 → 입국 → 16시간 취업교육·건강검진.
- 좌석·비자·취업을 보장하며 돈을 요구하는 브로커는 사기입니다. 공식 비용은 송출기관 공고와 지정 은행 challan으로만 낸다고 안내하세요.
- 초기 정착: 겨울 방한복, 첫 월급 전 생활비(숙식 제공 시 30~50만 원), 기숙사·식비 공제는 계약서 명시, 할랄 식품 구입처, 외국인등록 전후 통장·유심 개설.
- 해외송금은 은행이나 등록된 송금 앱을 이용하고, 환치기(불법 송금)는 처벌 대상임을 알리세요.
- 회차마다 바뀌는 시험 일정·응시료·비자 비용은 단정하지 말고 송출기관 공고 확인을 안내하세요.`;

const PROVIDER = (process.env.AI_PROVIDER || 'gemini').toLowerCase();
const GEMINI_API_KEY = process.env.GEMINI_API_KEY || '';
const GEMINI_MODEL = process.env.GEMINI_MODEL || 'gemini-2.5-flash';
const OPENAI_API_KEY = process.env.OPENAI_API_KEY || '';
const OPENAI_MODEL = process.env.OPENAI_MODEL || 'gpt-4o-mini';
const APP_TOKEN = process.env.APP_TOKEN || '';

async function callGemini(message, history, lang) {
  const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(
    GEMINI_MODEL,
  )}:generateContent`;
  const contents = [
    ...history.map((turn) => ({
      role: turn.role === 'user' ? 'user' : 'model',
      parts: [{ text: String(turn.content) }],
    })),
    {
      role: 'user',
      parts: [{ text: `${message}${lang === 'ur' ? ' (جواب اردو میں دیں)' : ' (한국어로 답하세요)'}` }],
    },
  ];
  const response = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'x-goog-api-key': GEMINI_API_KEY },
    body: JSON.stringify({
      systemInstruction: { parts: [{ text: SYSTEM_PROMPT }] },
      contents,
      generationConfig: { temperature: 0.4, maxOutputTokens: 900 },
    }),
  });
  const data = await response.json();
  if (!response.ok) throw new Error(data?.error?.message || `Gemini HTTP ${response.status}`);
  const text = (data.candidates?.[0]?.content?.parts || [])
    .map((part) => part.text || '')
    .join('')
    .trim();
  if (!text) throw new Error('empty answer');
  return text;
}

async function callOpenAi(message, history, lang) {
  const response = await fetch('https://api.openai.com/v1/chat/completions', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${OPENAI_API_KEY}` },
    body: JSON.stringify({
      model: OPENAI_MODEL,
      temperature: 0.4,
      max_tokens: 900,
      messages: [
        { role: 'system', content: SYSTEM_PROMPT },
        ...history.map((turn) => ({
          role: turn.role === 'user' ? 'user' : 'assistant',
          content: String(turn.content),
        })),
        {
          role: 'user',
          content: `${message}${lang === 'ur' ? ' (جواب اردو میں دیں)' : ' (한국어로 답하세요)'}`,
        },
      ],
    }),
  });
  const data = await response.json();
  if (!response.ok) throw new Error(data?.error?.message || `OpenAI HTTP ${response.status}`);
  const text = data.choices?.[0]?.message?.content?.trim() || '';
  if (!text) throw new Error('empty answer');
  return text;
}

module.exports = async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST, GET, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, x-app-token');

  if (req.method === 'OPTIONS') return res.status(204).end();

  if (req.method === 'GET') {
    return res.status(200).json({
      ok: true,
      provider: PROVIDER,
      configured: PROVIDER === 'openai' ? Boolean(OPENAI_API_KEY) : Boolean(GEMINI_API_KEY),
    });
  }

  if (req.method !== 'POST') return res.status(405).json({ error: 'method not allowed' });

  if (APP_TOKEN && req.headers['x-app-token'] !== APP_TOKEN) {
    return res.status(401).json({ error: 'unauthorized' });
  }

  const body = typeof req.body === 'string' ? JSON.parse(req.body || '{}') : req.body || {};
  const message = typeof body.message === 'string' ? body.message.trim() : '';
  if (!message) return res.status(400).json({ error: 'message 가 필요합니다.' });
  if (message.length > 1000) return res.status(400).json({ error: 'message too long' });

  const history = Array.isArray(body.history)
    ? body.history
        .filter((t) => t && (t.role === 'user' || t.role === 'assistant') && typeof t.content === 'string')
        .slice(-6)
        .map((t) => ({ role: t.role, content: t.content.slice(0, 1000) }))
    : [];
  const lang = body.lang === 'ko' ? 'ko' : 'ur';

  try {
    const text =
      PROVIDER === 'openai'
        ? await callOpenAi(message, history, lang)
        : await callGemini(message, history, lang);
    return res.status(200).json({ text, provider: PROVIDER });
  } catch (error) {
    console.error('[chat] error:', error?.message || error);
    return res.status(502).json({ error: 'AI 응답을 가져오지 못했습니다.' });
  }
};
