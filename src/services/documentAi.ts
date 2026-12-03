/**
 * 🧾 사진(월급명세서·계약서) 분석 — Vision AI 연결
 *
 * 우선순위
 *  1) Gemini (EXPO_PUBLIC_GEMINI_API_KEY 가 있을 때)  ← 이미지 + 우르두어 해설 요청
 *  2) 키가 없거나 실패 → 호출한 화면이 내장 샘플 해설로 대체합니다 (앱은 멈추지 않음)
 *
 * 사진은 분석을 위해 AI 서비스로 전송됩니다. 이름·주민번호·계좌번호는
 * 가린 뒤 올리도록 화면에서 안내합니다.
 */

import { AI_CONFIG, getAiMode } from './ai';

const TIMEOUT_MS = 40_000;
const MAX_BASE64_LENGTH = 6_000_000; // 약 4.5MB 원본

export type DocumentAnalysisResult =
  | { ok: true; provider: 'gemini'; text: string }
  | { ok: false; provider: 'local'; reason: 'no-key' | 'too-large' | 'failed' };

const DOC_PROMPT = `이 사진은 한국에서 일하는 외국인 근로자의 월급명세서(임금명세서) 또는 근로계약서입니다.
다음 규칙으로 우르두어(اردو)로 설명해 주세요.
1) 사진에서 읽을 수 있는 항목을 표로 정리: 기본급, 연장·야간·휴일수당, 공제 항목(국민연금·건강보험·고용보험·소득세·식대·기숙사비 등).
2) 2026년 최저임금 시간급 10,320원과 비교해 이상이 있는 항목을 짚어 주세요.
3) 위법 소지가 있는 공제(벌금·지각벌·보호구 비용·강제 저축)가 보이면 경고해 주세요.
4) 마지막에 "یہ صرف رہنمائی ہے، قانونی مشورہ نہیں — 1350" 문장을 넣으세요.
5) 사진이 흐리거나 읽을 수 없으면 그렇다고 솔직히 말하고, 어떤 부분을 다시 찍어야 하는지 알려 주세요.
각 항목은 짧은 문장으로, 어려운 한국어 법률 용어는 괄호 안에 한국어를 함께 적어 주세요.`;

export async function analyzeDocumentImage(params: {
  base64: string;
  mimeType: string;
}): Promise<DocumentAnalysisResult> {
  if (getAiMode() !== 'gemini' || !AI_CONFIG.geminiApiKey) {
    return { ok: false, provider: 'local', reason: 'no-key' };
  }
  if (params.base64.length > MAX_BASE64_LENGTH) {
    return { ok: false, provider: 'local', reason: 'too-large' };
  }

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);

  try {
    const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(
      AI_CONFIG.geminiModel,
    )}:generateContent`;

    const response = await fetch(url, {
      method: 'POST',
      signal: controller.signal,
      headers: {
        'Content-Type': 'application/json',
        'x-goog-api-key': AI_CONFIG.geminiApiKey,
      },
      body: JSON.stringify({
        contents: [
          {
            role: 'user',
            parts: [
              { text: DOC_PROMPT },
              { inlineData: { mimeType: params.mimeType || 'image/jpeg', data: params.base64 } },
            ],
          },
        ],
        generationConfig: { temperature: 0.2, maxOutputTokens: 1400 },
      }),
    });

    const data = (await response.json()) as {
      candidates?: { content?: { parts?: { text?: string }[] } }[];
      error?: { message?: string };
    };

    if (!response.ok) {
      return { ok: false, provider: 'local', reason: 'failed' };
    }

    const text = (data.candidates?.[0]?.content?.parts ?? [])
      .map((part) => part.text ?? '')
      .join('')
      .trim();

    if (!text) return { ok: false, provider: 'local', reason: 'failed' };
    return { ok: true, provider: 'gemini', text };
  } catch {
    return { ok: false, provider: 'local', reason: 'failed' };
  } finally {
    clearTimeout(timer);
  }
}
