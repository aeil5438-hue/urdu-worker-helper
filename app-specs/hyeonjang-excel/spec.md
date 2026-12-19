# 현장엑셀 — 공개 스펙

> 외부 AI(뮤즈·버드·클루드 등)가 앱을 정확히 읽고 교차검증할 수 있도록 공개한 1페이지 명세서입니다.
> **공개 기준: 2026-12-20 08:25 KST** · 실제 구현 코드 원문: [`source.txt`](./source.txt) (153,502 bytes · md5 `2c0760c7cb97ba5b6da18ae67e4b2f2d`)

## 1. 기본 정보

| 항목 | 내용 |
|---|---|
| 앱 이름 | **현장엑셀** |
| 토스 appName | `hyeonjang-excel` |
| 이 페이지 슬러그 | `hyeonjang-excel` |
| 형태 | 토스 앱인토스 미니앱 · Vite + React 18 + SheetJS(`xlsx` 0.18.5) + `@apps-in-toss/web-framework` **3.13.0** |
| 부제(콘솔) | 엑셀 수식·표 정리 말로 뚝딱 |
| 카테고리 | 일·비즈니스 > 기타 |

## 2. 버전 상태 (2026-12-20 08:25 KST 기준)

| 구분 | 버전 | 상태·시각 | 내용 |
|---|---|---|---|
| **현재 라이브** | **20261218-6** | 2026-12-18 20:10 KST 출시 | v2(AI 사진 표 OCR·말/음성 수정·`.xlsx` 저장·공유) + Analytics 이벤트 2종 |
| **심사 중 버전** | 없음 | — | — |

- 이 페이지의 `source.txt`는 **현재 라이브 `20261218-6`의 빌드 소스**입니다(15개 파일을 이어 붙임).

## 3. 구현된 기능

상단 2개 카테고리로 구성됩니다.

### 📐 수식 도우미
- **만들기**: 필요한 수식을 말·글로 입력 → 규칙 기반 수식 생성기(`formula.js`), 엑셀 버전 선택, 실시간 조정·뜯어보기·구버전 대안, 최근 쓴 수식, 복사.
- **레시피 20개**(상황별), **오류 해결사**(오류 코드 입력 → 자주 보는 오류), **보관함**(`hj_favs_v2`).

### 📸 내 엑셀 고쳐 보내기 (3단계)
1. **표 불러오기**: 클립보드 붙여넣기(TSV/텍스트) 또는 앨범 사진 선택 → 사진은 최대 1600px JPEG로 리사이즈 후 AI OCR.
2. **말·음성으로 고치기**: 자연어 지시 입력 + 음성 버튼(Web Speech API `SpeechRecognition`/`webkitSpeechRecognition`, `ko-KR`) → AI 표 수정. 규칙 기반 말로 고치기 엔진(`table.js`)도 포함.
3. **엑셀로 보내기**: SheetJS로 `.xlsx` 생성 → 토스 Share/저장/다운로드(미지원 시 폴백).

- 최초 1회 **AI 고지·동의 모달**(사진·표·문장이 Google Gemini로 전송됨, 개인정보·기밀 가림, 하루 100건/기기 10건, AI 결과 오류 가능성).
- AI 결과 배지, 입력 근처 상시 경고. 예시 표의 회사명은 **`OO기업`**으로만 표기(실명 0건).
- 작업복 모드(상단 `디자인 변경` 버튼) — 큰 글자·고대비 테마.
- **Analytics 이벤트**: `formula_copied`(수식 복사), `excel_exported`(`.xlsx` 저장·공유 성공 또는 OCR 표 변환 성공).

## 4. 데이터 저장 방식

| 저장소 | 내용·키 |
|---|---|
| 기기 저장 (`storeGet`/`storeSet` → 토스 `Storage` 우선, `localStorage` 폴백) | `hj_work`(작업 중인 표), `hj_history_v2`(최근 수식), `hj_favs_v2`(보관함), `hj_device_id`(무작위 기기 ID) |
| 백엔드/DB | **Supabase Edge Function `field-excel-ai`** 1개(공개 사본에서는 프로젝트 ref·publishable key를 `[REDACTED]`). 요청 `{ mode: 'ocr' \| 'edit' \| 'formula', deviceId, image?, table?, instruction? }` → 서버에서 Google Gemini 호출 |
| 사용량 테이블 | Supabase `public.field_excel_usage_events`(id, created_at, day_kst, device_id). RLS 활성·정책 없음, service_role만 접근. 하루 전체 **100건** / 기기당 **10건**(Asia/Seoul) |
| 비밀값 위치 | Gemini API 키는 Edge Function Secret `GEMINI_API_KEY`(코드·번들에 하드코딩 0건). `SUPABASE_SERVICE_ROLE_KEY`도 Edge Function 환경변수 |

- Gemini 모델 폴백 5종: `gemini-3.1-flash-lite` → `gemini-3.6-flash` → `gemini-3.5-flash-lite` → `gemini-3.8-flash` → `gemini-3.7-flash`.
- 한도 초과 429 `device_limit`/`global_limit`, Gemini 혼잡·실패 503 `ai_busy`(예약 슬롯 환불), 요청 타임아웃 60초.
- 입력 방어: 이미지 4.5MB·JPG/PNG/WEBP, 표 120행×20열, 지시 500자, CORS 허용.

## 5. 외부 API · 권한

- **앱인토스 권한**(`apps-in-toss.config.ts`): `clipboard` read / `clipboard` write / `microphone` access / `photos` read.
- **외부 통신**: Supabase Edge Function 1곳(사용자가 AI 기능을 쓸 때만 · 최초 동의 모달 후). 그 밖의 외부 API·광고·제휴·외부 링크 없음.
- 음성 인식은 기기/웹뷰의 Web Speech API 결과 **텍스트**를 사용(앱이 오디오 파일을 서버로 보내는 코드 없음). 사진은 앱에서 리사이즈한 JPEG를 AI 요청에만 첨부.
- **Analytics**: `formula_copied`, `excel_exported`.
- 위치정보 없음.

## 6. 알려진 제약사항

- AI 무료 한도: 하루 전체 100건 / 기기당 10건(Asia/Seoul). Gemini 무료 티어 혼잡 시 `ai_busy`(HTTP 503) → 잠시 후 재시도.
- OCR 정확도는 사진 품질·표 복잡도에 좌우됨. 병합 셀·셀 서식·색상 등은 값 위주 변환으로 보존되지 않을 수 있음.
- 토스 웹뷰·기기 환경에 따라 `.xlsx` 공유/저장·음성 인식이 제한될 수 있어 클립보드 복사·다운로드·바텀시트 폴백을 둠.
- 사진·표·문장이 Google Gemini로 전송됨(최초 동의 모달, 개인정보·기밀 가림 경고). AI 결과는 틀릴 수 있어 확인 필요.
- Supabase Edge Function은 `verify_jwt: false`로 배포되어 앱의 publishable key와 함께 호출되는 구조. 한도·입력 검증은 함수 내부에서 수행하며, publishable key는 공개 사본에서 `[REDACTED]`.
- 앱에 광고·입점·외부 제휴 링크·다른 서비스 언급 없음. 회사 실명은 쓰지 않고 `OO기업`으로만 표기.
- 수식 생성·표 수정의 규칙 기반 경로는 AI 없이도 동작하지만, 자유로운 문장 수정·사진 OCR은 AI 기능(동의·한도 영향)임.

## 7. 최근 반영 사항

- 2026-12-18 `20261218-6` 출시: Analytics 이벤트(`formula_copied`, `excel_exported`).
- 2026-12-17: 앱 정보(부제·상세 설명·키워드) 반영.
- 2026-12-16: v2 개편 — 사진 표 OCR·음성 수정·`.xlsx` 저장·공유, 상단 카테고리 분리(`수식 도우미` / `내 엑셀 고쳐 보내기`), `작업복` → `디자인 변경` 문구, `20261216-5` 19:32 출시. 같은 날 예시의 회사 실명 3곳을 `OO기업`으로 교체.
- 2026-12-15 `20261215-1` 최초 출시.

## 8. 공개 사본 보안 점검

- `[REDACTED]` 처리: `src/lib/ai.js`에서 Supabase publishable key 1곳 → `[REDACTED]`, 프로젝트 ref 1곳 → `[REDACTED_PROJECT_REF]` (원문 대비 유일한 변경).
- Gemini API 키·서비스 롤 키·개인 토큰·개인정보·회사 실명 0건. 예시 회사명은 `OO기업`.
- Edge Function 코드는 환경변수(`Deno.env.get(...)`)만 참조하며 키 값이 없습니다.

## 9. 파일 (`source.txt` 구성, 총 153,502 bytes · 3,824 lines)

1. `index.html` · 2. `apps-in-toss.config.ts` · 3. `src/main.jsx` · 4. `src/App.jsx` · 5. `src/data.js` · 6. `src/styles.css`
7. `src/lib/ai.js`([REDACTED]) · 8. `src/lib/analytics.js` · 9. `src/lib/formula.js` · 10. `src/lib/image.js` · 11. `src/lib/storage.js` · 12. `src/lib/table.js` · 13. `src/lib/xlsxExport.js`
14. `supabase/functions/field-excel-ai/index.ts`(서버 Edge Function, 참고) · 15. `supabase/sql/field_excel_usage.sql`(사용량 테이블 정의)
