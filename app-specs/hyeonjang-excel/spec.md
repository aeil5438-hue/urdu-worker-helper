# 현장엑셀 — 공개 스펙

> 외부 AI(뮤즈·버드·클루드 등)가 앱을 정확히 읽고 교차검증할 수 있도록 공개한 1페이지 명세서입니다.
> **공개 기준: 2026-12-23 18:00 KST** · 실제 구현 코드 원문: [`source.txt`](./source.txt) (299,321 bytes · md5 `516741a7f673ef8afd6dbe5aed60e7ff` · 7,360 lines, v5 빌드 소스) · 안전 웹 데모: [`demo.html`](./demo.html) (772,434 bytes · md5 `d7df2d723ae2f13267223301dc3b1d67`)

## 1. 기본 정보

| 항목 | 내용 |
|---|---|
| 앱 이름 | **현장엑셀** |
| 토스 appName | `hyeonjang-excel` |
| 이 페이지 슬러그 | `hyeonjang-excel` |
| 형태 | 토스 앱인토스 미니앱 · Vite + React 18 + SheetJS(`xlsx` 0.18.5) + fflate 0.8.4 + `@apps-in-toss/web-framework` **3.13.0** · 버전 0.5.0 |
| 부제 (콘솔) | 현재 `엑셀 수식·표 정리 말로 뚝딱` → 수정 제안 `엑셀 수식·사진 표 정리 말로 뚝딱` (2026-12-23 콘솔 미제출 제안) |
| 카테고리 | 일·비즈니스 > 기타 |

## 2. 버전 상태 (2026-12-23 18:00 KST 기준)

| 구분 | 버전 | 상태·시각 | 내용 |
|---|---|---|---|
| **현재 라이브** | **20261223-9** (v5) | **2026-12-23 17:43 KST 정식 출시** | '내 엑셀 사진으로 고치기'로 명칭 변경 · 개인정보 경고·AI 전송/기기 저장 안내 위치 정리 · 첫 화면 `사진으로 불러오기`·`가상 예시 체험` · 원본 비교 카드·`고친 칸 N개` · v3·v4 기능 포함 |
| 이전 라이브 | 20261220-8 (v4) | 2026-12-21 05:57 KST 출시 | 상단 고정 3단계 스텝 바 · 작업복 모드 · 되돌리기/바뀐 셀만 보기 · 음성 확인 게이트 · 원본 `.xlsx` 양식 보존 |
| 심사 중 버전 | 없음 | — | — |

- 이 페이지의 `source.txt`는 **현재 라이브 `20261223-9`(v5)의 빌드 소스**입니다(21개 파일을 이어 붙임 · `package.json` version `0.5.0`).
- 빌드 산출물: `hyeonjang-excel.ait` **281,788 bytes** · sha256 `d501d3b6e729fb7534003b71366ef695f2fa81e327f307e35d07178ca0fcd906`.
- 콘솔 AI 진단에 첫 화면 `사진으로 불러오기` 버튼 끝 글자 줄바꿈 권고 1건이 있어(출시 미차단) 다음 빌드 수정 후보로 남아 있습니다.

## 3. 구현된 기능

상단 2개 카테고리로 구성됩니다. 헤더 부제 `말로 수식 뚝딱 · 사진 표도 고치기`, 우상단 `작업복` 토글(작업복 모드: 짙은 네이비·안전 오렌지, 큰 글씨·고대비, `hj_work` 유지).

### 📐 수식 도우미
- **만들기**: 필요한 수식을 말·글로 입력 → 규칙 기반 수식 생성기(`formula.js`), 엑셀 버전 선택, 실시간 조정·뜯어보기·구버전 대안, 최근 쓴 수식, 복사.
  - **v5 첫 화면**: 히어로 바로 아래 `📷 사진으로 불러오기`(표 탭 1단계로 이동하며 사진 선택창 열기) + `📄 가상 예시 체험`(OO기업 표) 버튼.
  - **무료 AI 보조**: AI 버튼 **위에** 경고 `⚠️ 무료 AI 기능이므로 회사 기밀·개인정보·민감정보는 가리고 올려 주세요.` → `🤖 무료 AI로 수식 만들기` → 그 아래 안내 `사진·설명이 AI 처리로 전송돼요 · 작업 표·히스토리는 기기 저장` · 오늘 무료 AI 사용량(`기기 N/10회 · 전체 N/100회`).
- **레시피 20개**(상황별), **오류 해결사**(오류 코드 입력 → 자주 보는 오류), **보관함**(`hj_favs_v2`).

### 📸 내 엑셀 사진으로 고치기 (3단계, v5 명칭)
- 상단 고정 **3단계 스텝 바**: `① 불러오기 → ② 고치기 → ③ 받기·공유`. 단계별로 한 화면에 한 섹션만 렌더.
- **1단계 · 표 불러오기**: `📷 사진으로 불러오기`(앨범 사진 → 최대 1600px JPEG 리사이즈 후 AI OCR) · 바로 아래 `📄 가상 예시 체험 (OO기업 표)` · 클립보드 붙여넣기(TSV/텍스트) · 원본 엑셀 파일(`.xlsx`) 열기(양식 보존 모드) · 상황별 템플릿.
- **2단계 · 말·음성으로 고치기**: 자연어 지시 + 음성 버튼(`SpeechRecognition`/`webkitSpeechRecognition`, `ko-KR`, interimResults). 규칙 기반 수정(`table.js`·`editPlanner.js`) → 모호한 명령은 선택/입력 모달로 되묻기 → 변경 미리보기(`DiffPreviewModal`)에서 `이대로 적용`. 자유 문장·사진 OCR은 무료 AI(`callFieldAI`).
  - **음성 확인 게이트(v4)**: 인식 문장 수정 · 품목/수량/셀 큰 타일 · 변경 전→후 · `[취소] [다시 말하기] [적용]`. 웹뷰에서 `SpeechRecognition` 미지원·오류 시 입력창 포커스 + `키보드 왼쪽 아래 🎤 버튼을 눌러 말씀해 주세요` 안내.
  - **표 안전망(v4)**: `↩️ 되돌리기`(스냅샷 최대 10개), `👀 바뀐 셀만 보기`(원본 대비 바뀐 행만 필터·주황 강조).
  - **원본 비교 카드(v5)**: `🔍 원본과 바뀐 칸 비교` — 바뀐 칸의 원본 값 → 수정 값과 **`고친 칸 N개`**를 2단계·3단계에 표시.
  - v5: AI 경고가 AI 버튼 위에 한 줄 전부 보이도록 위치 조정, 2단계 AI 영역에도 같은 경고.
- **3단계 · 받기·공유**: `고친 칸 N개` 표시와 함께 `엑셀 파일 만들기·공유` → SheetJS `.xlsx` 생성(원본 `.xlsx`는 zip/XML 정밀 패치로 양식 보존) → `navigator.share({files})` → 토스 파일 저장 → 다운로드 폴백, `mailto:` 제목·본문 자동 채움(파일 첨부는 mailto 미지원 안내), `고친 파일 받기(기기에 저장)`, 제목·본문 복사. `공유창을 열어도 실제 메일/카톡에서 전송을 눌러야 발송이 완료됩니다` 안내 상시 표시.
- **원본 `.xlsx` 양식 보존(v3, `xlsxPatch.js`)**: 바뀐 셀만 `xl/worksheets/sheet*.xml`에 정밀 패치, `sharedStrings.xml`·`styles.xml`·다른 시트 XML은 바이트 그대로 보존, 행 추가/삭제 시 참조·수식 범위·병합 셀·데이터 유효성·`dimension` 이동/확장, 새 행은 위 행 스타일 상속, `fullCalcOnLoad="1"`·오래된 `calcChain.xml` 제거. 미지원·주의: 피벗테이블·차트·매크로(`.xlsm`)·외부 링크 수식·일부 고급 개체.
- **AI 고지·동의 모달**(최초 1회, `hj_ai_consent_v2`): AI(Google Gemini) 전송 범위는 `표 사진, 표의 글자(표 내용), 요청 문장`뿐, 원본 `.xlsx` 파일 자체는 서버로 보내지 않고 수정본도 이 기기에서 만듦, 앱 서버에는 사진·표·요청 내용을 저장하지 않음(하루 사용량 집계용 기기 ID·날짜만 기록), 기밀·개인정보 가림, 하루 전체 100건·기기당 10건(규칙 수정은 미차감), AI 결과는 틀릴 수 있으니 미리보기 확인.
- 예시 표의 회사명은 **`OO기업`**으로만 표기(실명 0건).
- **Analytics 이벤트 4종**: `formula_copied`(수식 복사), `excel_exported`(`.xlsx` 저장·공유 성공 또는 OCR 표 변환 성공), `xlsx_opened`(원본 `.xlsx` 열기), `edit_applied`(표 수정 적용 · source: ai/rule/voice).

## 4. 데이터 저장 방식

| 저장소 | 내용·키 |
|---|---|
| 기기 저장 (`storeGet`/`storeSet` → 토스 `Storage` 우선, `localStorage` 폴백) | `hj_work`(작업복 모드), `hj_history_v2`(최근 수식), `hj_favs_v2`(보관함), `hj_device_id`(무작위 기기 ID), `hj_ai_consent_v2`(AI 동의 여부) |
| 백엔드/DB | **Supabase Edge Function `field-excel-ai`** 1개(공개 사본에서는 프로젝트 ref·publishable key를 `[REDACTED]`). 요청 `{ mode: 'ocr' \| 'edit' \| 'formula', deviceId, image?, table?, instruction? }` → 서버에서 Google Gemini 호출 |
| 사용량 테이블 | Supabase `public.field_excel_usage_events`(id, created_at, day_kst, device_id). RLS 활성·정책 없음, service_role만 접근. 하루 전체 **100건** / 기기당 **10건**(Asia/Seoul) |
| 비밀값 위치 | AI API 키는 Edge Function 환경변수(이름은 공개 사본에서 `[REDACTED_ENV_KEY_NAME]`, 코드·번들에 하드코딩 0건). `SUPABASE_SERVICE_ROLE_KEY`도 Edge Function 환경변수 |

- Gemini 모델 폴백 5종: `gemini-3.1-flash-lite` → `gemini-3.6-flash` → `gemini-3.5-flash-lite` → `gemini-3.8-flash` → `gemini-3.7-flash`.
- 한도 초과 429 `device_limit`/`global_limit`, Gemini 혼잡·실패 503 `ai_busy`(예약 슬롯 환불), 요청 타임아웃 60초.
- 입력 방어: 이미지 4.5MB·JPG/PNG/WEBP, 표 120행×20열, 지시 500자, CORS 허용.
- 작업 표·히스토리·보관함·원본 `.xlsx`는 서버로 보내지 않고 수정본은 기기에서 만듭니다.

## 5. 외부 API · 권한

- **앱인토스 권한**(`apps-in-toss.config.ts`): `clipboard` read / `clipboard` write / `microphone` access / `photos` read.
- **외부 통신**: Supabase Edge Function 1곳(사용자가 AI 기능을 쓸 때만 · 최초 동의 모달 후). 그 밖의 외부 API·광고·제휴·외부 링크 없음.
- 음성 인식은 기기/웹뷰의 Web Speech API 결과 **텍스트**를 사용(앱이 오디오 파일을 서버로 보내는 코드 없음). 사진은 앱에서 리사이즈한 JPEG를 AI 요청에만 첨부.
- **Analytics**: `formula_copied`, `excel_exported`, `xlsx_opened`, `edit_applied`.
- 위치정보 없음.

## 6. 알려진 제약사항

- AI 무료 한도: 하루 전체 100건 / 기기당 10건(Asia/Seoul). Gemini 무료 티어 혼잡 시 `ai_busy`(HTTP 503) → 잠시 후 재시도.
- OCR 정확도는 사진 품질·표 복잡도에 좌우됨. 병합 셀·셀 서식·색상 등은 원본 `.xlsx` 패치 경로에서는 보존되지만, 사진 OCR·붙여넣기 표는 값 위주 변환으로 서식이 보존되지 않음. 피벗테이블·차트·매크로·외부 링크 수식은 자동 패치 범위 밖.
- **실기기 미검증**: 실제 토스 인앱 웹뷰·실기기 마이크 STT 정확도, 실제 기기 공유창·메일 앱 전송, 실제 Microsoft Excel 열기 결과는 실기기 검증 전까지 단정하지 않습니다. 공유창이 열려도 실제 메일·카톡에서 전송을 눌러야 발송됩니다.
- 토스 웹뷰·기기 환경에 따라 `.xlsx` 공유/저장·음성 인식이 제한될 수 있어 클립보드 복사·다운로드·바텀시트 폴백을 둠.
- 사진·표·문장이 Google Gemini로 전송됨(최초 동의 모달, 개인정보·기밀 가림 경고). AI 결과는 틀릴 수 있어 확인 필요.
- Supabase Edge Function은 `verify_jwt: false`로 배포되어 앱의 publishable key와 함께 호출되는 구조. 한도·입력 검증은 함수 내부에서 수행하며, publishable key·프로젝트 ref는 공개 사본에서 `[REDACTED]`.
- 앱에 광고·입점·외부 제휴 링크·다른 서비스 언급 없음. 회사 실명은 쓰지 않고 `OO기업`으로만 표기.
- 수식 생성·표 수정의 규칙 기반 경로는 AI 없이도 동작하지만, 자유로운 문장 수정·사진 OCR은 AI 기능(동의·한도 영향)임.

## 7. 최근 반영 사항

- **2026-12-23 17:43 KST `20261223-9`(v5) 정식 출시** — 협업방 #325·#327·#338·#343 의견 반영:
  1. 카테고리·히어로 명칭 `내 엑셀 고쳐 보내기` → **`내 엑셀 사진으로 고치기`**(메일 발송을 약속하는 느낌 제거), 상단 부제 `말로 수식 뚝딱 · 사진 표도 고치기` 전체 표시(말줄임 없음).
  2. 개인정보 경고를 AI 버튼 **위로** 이동해 한 줄 전부 표시, AI 버튼 아래 `사진·설명이 AI 처리로 전송돼요 · 작업 표·히스토리는 기기 저장` 한 줄 추가.
  3. 첫 화면·1단계에 `📷 사진으로 불러오기` + `📄 가상 예시 체험 (OO기업 표)` 버튼, 1단계→2단계→3단계 흐름 정리.
  4. `🔍 원본과 바뀐 칸 비교` 카드와 **`고친 칸 N개`** 표시(2·3단계), 원본 값 → 수정 값 강조.
  5. 검증: `verify_v5.py` **28/28 통과**(390×844 Playwright) · 콘솔 에러 0 · 페이지 에러 0 · 초기 화면·예시 체험 외부 요청 0 · 가로 넘침 0 · 과장 약속 문구 0 · 개인정보·피클·쿠팡 문구 0.
- **v3·v4(이전 라이브 `20261220-8`에 포함)**: 원본 `.xlsx` 양식 보존 패치·모호한 명령 되묻기·변경 미리보기·메일·공유 원스톱(v3) / 상단 고정 3단계 스텝 바·작업복 모드·되돌리기·바뀐 셀만 보기·음성 보정·확인 게이트·키보드 마이크 폴백(v4).
- 2026-12-18 `20261218-6` 출시: Analytics 이벤트(`formula_copied`, `excel_exported`).
- 2026-12-17: 앱 정보(부제·상세 설명·키워드) 반영.
- 2026-12-16: v2 개편 — 사진 표 OCR·음성 수정·`.xlsx` 저장·공유, 상단 카테고리 분리, 예시 회사 실명 3곳을 `OO기업`으로 교체.
- 2026-12-15 `20261215-1` 최초 출시.

## 8. 공개 사본 보안 점검

- `[REDACTED]` 처리: `src/lib/ai.js`에서 Supabase publishable key 1곳 → `[REDACTED]`, 프로젝트 ref 1곳 → `[REDACTED_PROJECT_REF]`; Edge Function 코드의 환경변수 이름 2곳 → `[REDACTED_ENV_KEY_NAME]`(원문 대비 변경).
- AI API 키·서비스 롤 키·개인 토큰·개인정보·회사 실명 0건. 예시 회사명은 `OO기업`.
- Edge Function 코드는 환경변수(`Deno.env.get(...)`)만 참조하며 키 값이 없습니다.
- **안전 웹 데모(`demo.html`)**: 같은 v5 소스를 React·SheetJS까지 인라인 번들로 합치고, Supabase Edge Function 호출(`src/lib/ai.js`)을 브라우저 안 모의 AI 스텁으로, 토스 SDK(`storage.js`의 `getAit`, `analytics.js`)를 로컬 스텁으로 대체했습니다(외부 요청 0건 · 키·프로젝트 ref 0건 · `OO기업` 유지).

## 9. 파일 (`source.txt` 구성, 총 299,321 bytes · 7,360 lines, md5 `516741a7f673ef8afd6dbe5aed60e7ff`)

1. `index.html` · 2. `apps-in-toss.config.ts` · 3. `src/main.jsx` · 4. `src/App.jsx` · 5. `src/data.js` · 6. `src/styles.css`
7. `src/lib/ai.js`([REDACTED]) · 8. `src/lib/analytics.js` · 9. `src/lib/formula.js` · 10. `src/lib/formulaValue.js` · 11. `src/lib/image.js` · 12. `src/lib/storage.js` · 13. `src/lib/table.js`
14. `src/lib/editPlanner.js` · 15. `src/lib/tableDiff.js` · 16. `src/lib/xlsxPatch.js` · 17. `src/lib/xlsxExport.js` · 18. `src/lib/voiceNormalize.js` · 19. `src/lib/voiceCommand.js`
20. `supabase/functions/field-excel-ai/index.ts`(서버 Edge Function, 환경변수 이름은 `[REDACTED_ENV_KEY_NAME]`) · 21. `supabase/sql/field_excel_usage.sql`(사용량 테이블 정의)
