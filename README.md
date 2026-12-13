# Korea Dost (کوریا دوست)

> 이전 이름: 우르두어 근무 도우미 (Urdu Worker Helper) — Expo `slug`·Android 패키지명·저장소 이름은 원스토어 업데이트 호환을 위해 그대로 유지합니다.

한국에서 일하는 **우르두어 사용 외국인 근로자**와 **입국을 준비하는 예비 근로자(EPS 지원자)**를 위한 모바일 앱입니다.
근로계약·임금·산재·비자·병원 정보와 함께 EPS-TOPIK·비자 절차·초기 정착 정보를 우르두어와 한국어로 보여 주고,
우르두어로 질문하면 AI가 바로 답해 줍니다. **API 키가 없어도 앱에 내장된 FAQ로 동작**합니다.

- 기술 스택: **React Native + Expo (TypeScript)**
- 플랫폼: Android APK 빌드 가능 (EAS Build), iOS/웹도 실행 가능
- 언어: **우르두어(اردو) 기본 + 한국어 토글** (RTL 레이아웃 지원)
- 화면(v1.5.0): **① 홈 — 통합 검색 + 단계별 카드 필터**(4단계/전체 → 탭별 카드, 체크리스트·AI 질문·즐겨찾기·최근 본 카드) **② 일·월급**(달력·급여·계약서/명세서·근로 주의사항 25·사업장 변경) **③ 생활**(구간 허브: 한국어 | 교통·택배 | 주거·통신·송금 | 생활용품[광고/제휴]) **④ 주변·할랄**(할랄 식당·모스크·예배시간·병원/문진/무료진료소) **⑤ 긴급**(112·119·1350 원터치, 1345 카드, 오프라인 큰 글씨 카드, 산재·임금체불·병원 문진·전체 연락처)
- 2026-12 추가: **증상별 병원 7종**(감기·배탈·산재 부상·치통·피부·눈·야간 응급 → 진료과·준비물·주변 병원 지도)과 **접수처에서 보여 줄 40px 한국어 문진 카드**(expo-speech 한국어 음성) · **2026~2027 한국 공휴일·대체공휴일 + 이드·라마단 달력**(휴일근로 1.5배 안내)
- 정보 구조: 탭을 열면 **2열 아이콘 카드 허브**가 먼저 보이고, 카드를 누르면 그 기능만 보는 **상세 화면**으로 들어가 `← 뒤로`로 허브에 돌아옵니다. 홈에서 고른 단계는 기기에 저장되어 다음에 열 때도 유지됩니다.

---

## 1. 이 폴더에 들어 있는 것

```
urdu-worker-helper/
├─ App.tsx                  # 앱 진입점 (홈 + 목적별 4개 탭)
├─ index.ts                 # Expo 루트 등록
├─ app.json                 # 앱 이름/패키지명/버전 설정
├─ eas.json                 # Android APK 빌드 프로필(preview → apk)
├─ tsconfig.json            # TypeScript 설정
├─ babel.config.js
├─ package.json
├─ .env.example             # AI 키/프록시 주소 예시 (복사해서 .env 로 사용)
├─ README.md                # 지금 이 문서
├─ docs/
│  └─ DESIGN.md             # 설계 문서 (구조·데이터·AI·보안·확장 계획)
├─ src/
│  ├─ i18n/
│  │  ├─ strings.ts         # 모든 화면 문구 (우르두어 + 한국어 쌍)
│  │  └─ LanguageProvider.tsx # 언어 상태·저장·RTL 판단
│  ├─ theme/theme.ts        # 색·간격·글꼴 토큰
│  ├─ types/                # 아이콘 이름, 환경변수 타입
│  ├─ data/
│  │  ├─ guides.ts          # 필수 주의사항 5개 카테고리 25개 항목 (입국 준비·예비 근로자 포함)
│  │  ├─ emergency.ts       # 긴급 연락처 8개
│  │  ├─ checklist.ts       # 입국 전→근무 중→출국 체크리스트 23개
│  │  ├─ contractCheck.ts   # 계약서·급여명세서 점검 4개 묶음 12항목 + 상담 문구 3종
│  │  ├─ worship.ts         # 2026 예배 시간표(4개 지역×12개월)·모스크 9곳·무료진료 7곳·할랄 15곳
│  │  ├─ hospital.ts        # 증상별 병원 7종(진료과·접수처 한국어 문장·준비물·지도 검색어)
│  │  ├─ holidays.ts        # 2026~2027 한국 공휴일·대체공휴일 + 이드·라마단 예상일
│  │  ├─ quickQuestions.ts  # 챗봇 빠른 질문 14개
│  │  ├─ koreanQuiz.ts      # 하루 1분 한국어 표현 24개 + 오늘의 3개·4지선다
│  │  ├─ jobChange.ts       # E-9 사업장 변경·출국만기보험·재입국 가이드 (2026-12)
│  │  ├─ housingBoard.ts    # 공단 주변 외국인 원룸·부동산 비용·계약 점검
│  │  ├─ cargoGuide.ts      # 파키스탄 국제택배(EMS·항공·해상) 비교 + 업체 자리
│  │  └─ stages.ts          # 여정 4단계 + 탭별 2열 카드 허브 정의
│  ├─ services/
│  │  ├─ ai.ts              # Gemini / OpenAI / 프록시 호출 + 로컬 폴백
│  │  ├─ faq.ts             # 내장 FAQ 지식베이스 24개 + 키워드 매칭
│  │  ├─ payroll.ts         # 2026 최저임금 기준 급여·수당·퇴직금 간이 계산
│  │  ├─ attendance.ts      # 출근 달력 저장(AsyncStorage) + 월 합산·주휴수당 추정
│  │  ├─ analytics.ts       # 방문자 집계 (기기 기본, EXPO_PUBLIC_ANALYTICS_URL 서버 연동)
│  │  ├─ stage.ts           # 홈에서 고른 단계 저장(AsyncStorage)
│  │  ├─ checklist.ts       # 체크리스트 체크 상태 공유(홈·체크리스트 화면)
│  │  ├─ location.ts        # expo-location 권한·위치 래퍼 (거부/시간초과 구분)
│  │  └─ halalPlacesService.ts # Kakao Local·Google Places 호출 + 대표 목록·지도 링크
│  ├─ components/           # 헤더, 언어 토글, 아코디언, 전화 버튼, 말풍선, 탭바, 도구 카드·입력칸, 방문자 배지, 2열 허브 카드(HubGrid)
│  ├─ utils/call.ts         # tel: 연결 (확인창 포함)
│  ├─ utils/format.ts       # 금액·날짜·D-Day 계산 도우미
│  └─ screens/
│     ├─ HomeScreen.tsx             # ⓪ 홈 — 내 단계별 여정(체크 항목·바로가기·진행률)
│     ├─ pay/PayHubScreen.tsx       # ② 일·월급 탭 (달력·급여·계약서·주의사항·사업장 변경)
│     ├─ learn/LearnScreen.tsx      # ③ 생활 탭 (한국어 | 교통·택배 | 주거·통신·송금 | 생활용품)
│     ├─ LifeScreen.tsx             # ④ 주변·할랄 탭 (2열 허브 → 예배·모스크·진료·할랄)
│     ├─ learn/ChecklistScreen.tsx  # 입국·생활 체크리스트
│     ├─ SafetyScreen.tsx           # ⑤ 긴급 탭 (긴급전화 + 1345 + 오프라인 카드 + 허브)
│     ├─ GuidesScreen.tsx           # 근무·EPS 입국 가이드 + 검색
│     ├─ ChatScreen.tsx             # AI 우르두어 챗봇
│     ├─ tools/AttendanceScreen.tsx # 출근·잔업 달력 + 월 급여 합산
│     ├─ tools/PayCalcScreen.tsx    # 급여·야근·퇴직금 계산기 (달력 값 불러오기)
│     ├─ tools/RemittanceScreen.tsx # 원화↔PKR 송금 계산기
│     ├─ tools/QuizScreen.tsx       # 하루 1분 한국어 퀴즈
│     ├─ tools/ContractScreen.tsx   # 계약서·월급명세서 점검 + 문구 복사
│     ├─ tools/WorshipScreen.tsx    # 예배·모스크·무료진료·GPS 할랄 (section 으로 한 화면씩)
│     ├─ tools/EmergencyContactsScreen.tsx # 전체 긴급연락처
│     └─ tools/VisaScreen.tsx       # E-9 체류·여권 D-Day (AsyncStorage)
└─ server/
   ├─ proxy.js              # Node/Express AI 프록시 (키 보호)
   ├─ api/chat.js           # Vercel Serverless 버전
   ├─ package.json
   ├─ vercel.json
   └─ .env.example          # 서버용 키 설정 예시
```

---

## 2. 준비물

| 필요한 것 | 설명 |
|---|---|
| Node.js **20 LTS** | https://nodejs.org 에서 설치 (LTS 버전) |
| 휴대폰 | Android 폰 + **Expo Go** 앱 (앱스토어/플레이스토어) |
| (APK 빌드 시) Expo 계정 | https://expo.dev 무료 가입 |
| (AI 사용 시) Gemini 또는 OpenAI API 키 | 없어도 내장 FAQ로 동작 |

> 윈도우는 PowerShell, 맥은 터미널을 열고 아래 명령을 순서대로 입력하세요.
> `node -v` 를 입력했을 때 `v20.x.x` 가 나오면 준비 완료입니다.

---

## 3. 로컬에서 실행하기 (5분)

### 3-1. 폴더로 이동 + 패키지 설치

```bash
cd urdu-worker-helper
npm install
```

> `npm install` 은 처음 한 번만, 1~3분 정도 걸립니다.

### 3-2. (선택) 환경변수 파일 만들기

AI 없이 **내장 FAQ만** 쓸 거라면 이 단계를 건너뛰어도 됩니다.

```bash
# 맥/리눅스
cp .env.example .env

# 윈도우 PowerShell
Copy-Item .env.example .env
```

### 3-3. 앱 실행

```bash
npx expo start
```

- 터미널에 QR 코드가 나타납니다.
- Android 폰에서 **Expo Go** 앱을 열고 QR 코드를 스캔하세요.
  (같은 Wi-Fi에 연결되어 있어야 합니다. 안 되면 `npx expo start --tunnel`)
- 화면 오른쪽 위 **`اردو | 한국어` 토글**로 언어를 바꿔 가며 검수할 수 있습니다.

---

## 4. AI 연결 방법 (3가지 중 하나)

### 방법 A — 아무것도 안 하기 (기본값)

`src/services/faq.ts` 에 들어 있는 **24개 질문·답변**으로 응답합니다.
급여 체불, 산재, 퇴직금, 비자 연장, 사업장 변경뿐 아니라 **EPS-TOPIK·사증발급인정서(CCVI)·브로커 사기·초기 생활비·할랄 음식·해외송금** 등 입국 준비 단계 질문도 커버합니다.
인터넷이 없어도, 키가 없어도, 비용도 들지 않습니다.

### 방법 B — 개발/테스트용: 앱에서 직접 API 호출

`.env` 파일에 키를 넣고 `npx expo start` 를 **다시** 실행하세요.

```env
EXPO_PUBLIC_AI_PROVIDER=gemini
EXPO_PUBLIC_GEMINI_API_KEY=여기에_발급받은_키
EXPO_PUBLIC_GEMINI_MODEL=gemini-2.5-flash
```

- Gemini 키 발급: https://aistudio.google.com/apikey
- OpenAI를 쓰려면 `EXPO_PUBLIC_AI_PROVIDER=openai`, `EXPO_PUBLIC_OPENAI_API_KEY=...`
- ⚠️ **주의**: `EXPO_PUBLIC_` 값은 앱 파일 안에 그대로 들어갑니다. APK를 배포하면 누구나 키를 꺼낼 수 있으므로 **테스트용으로만** 사용하세요.

### 방법 C — 배포용(권장): 프록시 서버 사용

API 키는 서버에만 두고, 앱은 서버 주소만 알게 합니다.

```bash
cd server
npm install
cp .env.example .env        # 윈도우: Copy-Item .env.example .env
# .env 파일을 열어 GEMINI_API_KEY=... 입력
npm start
```

- 서버 확인: 브라우저에서 http://localhost:8787/health → `{"ok":true,...}`
- 테스트:

```bash
curl -X POST http://localhost:8787/api/chat \
  -H "Content-Type: application/json" \
  -d '{"message":"میری تنخواہ کم ملی ہے","lang":"ur"}'
```

- 앱 `.env` 에는 서버 주소만 넣습니다.

```env
EXPO_PUBLIC_AI_PROXY_URL=http://192.168.0.10:8787
```

> 휴대폰에서 `localhost` 는 휴대폰 자신을 가리킵니다. **PC의 같은 Wi-Fi IP**(예: 192.168.0.10)를 넣으세요.

#### Vercel 로 무료 배포하기

```bash
cd server
npx vercel          # 처음이면 로그인/프로젝트 생성 안내
npx vercel --prod
```

배포 후 Vercel 대시보드 → **Settings → Environment Variables** 에
`AI_PROVIDER`, `GEMINI_API_KEY`, `GEMINI_MODEL` 을 추가하고 다시 배포하세요.
그 주소를 `EXPO_PUBLIC_AI_PROXY_URL` 에 넣으면 됩니다.

---

## 5. Android APK 만들기

### 5-1. EAS CLI 설치 & 로그인

```bash
npm install -g eas-cli
eas login        # Expo 계정으로 로그인
```

### 5-2. 빌드 (APK)

```bash
cd urdu-worker-helper
eas build -p android --profile preview
```

- 처음 실행하면 "Expo 프로젝트를 연결할까요?" 라고 물어봅니다 → **Yes**.
  (`app.json` 에 `extra.eas.projectId` 가 자동으로 추가됩니다.)
- 빌드는 Expo 클라우드에서 진행되며 **10~20분** 걸립니다. 터미널은 그대로 두세요.
- 완료되면 APK 다운로드 링크와 QR 코드가 표시됩니다.
- 휴대폰에서 링크를 열어 설치하세요. (설정 → "출처를 알 수 없는 앱 설치" 허용 필요)

### 5-3. 나중에 다시 빌드할 때

```bash
eas build -p android --profile preview
```

버전을 올리려면 `app.json` 의 `version` 과 `android.versionCode` 를 수정하세요.
(스토어 업로드용 AAB는 `--profile production`)

---

## 6. 코드 검사

```bash
npm run typecheck     # tsc --noEmit (TypeScript 오류 확인)
npx expo export --platform android   # Android 번들 생성 (dist/)
```

이 프로젝트는 작성 후 `npm install` + `tsc --noEmit`(오류 0건) + `expo export`(Android 번들) 검사를 통과한 상태로 전달됩니다.

---

## 7. 도구 탭 — 급여·계약서·예배/할랄·비자

하단 **도구** 탭에서 네 가지를 쓸 수 있습니다. 모두 우르두어/한국어를 같이 담고 있어 언어 토글이 즉시 적용됩니다.

| 도구 | 하는 일 | 필요한 것 |
|---|---|---|
| 💰 급여 계산기 | 2026년 최저임금(시간급 10,320원) 기본값으로 기본급·연장(1.5배)·야간(0.5배 추가)·휴일(1.5배) 수당, 숙식비·4대보험(약 9.4%) 공제 후 실수령액, 1년 이상 근속 시 예상 퇴직금을 실시간 계산합니다. 최저임금 미달·숙식비 과다 공제를 경고합니다. | 없음 (오프라인) |
| 📄 계약서 점검 | 서면 계약서·수습 감액·기본급/고정연장수당·숙식비 공제·4대보험·퇴직금·임금명세서 12항목을 카드로 설명하고, 사업주에게 보낼 문자·1350·1577-0071 상담 문구를 복사할 수 있습니다. | 없음 (복사는 expo-clipboard) |
| 🕌 예배·할랄 | 2026년 예배 시간표(서울·경기/안산·화성·경남/창원·김해·부산, 월별), 모스크 9곳, 무료 진료·상담 7곳, **GPS 기반 인근 할랄 음식점·마트**를 보여 줍니다. | 위치 권한 + (선택) 지도 API 키 |
| 📅 비자 D-Day | 입국일·E-9 체류만료일(3년/4년 10개월 자동 계산)·여권 만료일을 입력하면 남은 D-Day와 90/60일 전 준비 안내, 여권 6개월 경고를 보여 줍니다. | 없음 (AsyncStorage 저장) |

### 7-1. GPS 할랄 음식점 찾기 — 키 설정

`.env` 에 아래를 넣으면 현재 위치 반경 5km를 실제로 검색합니다. **키가 없거나 위치 권한이 없어도 화면은 멈추지 않고**, 앱에 내장된 주요 공단(안산·화성·창원·김해·이태원·부산) 대표 목록과 Google/네이버/카카오 지도 검색 버튼으로 이어집니다.

```bash
EXPO_PUBLIC_KAKAO_REST_API_KEY=      # developers.kakao.com > REST API 키
EXPO_PUBLIC_GOOGLE_PLACES_API_KEY=   # Google Cloud > Places API
```

- 검색 순서: **Kakao Local 키워드 검색** → **Google Places 주변 검색** → 내장 대표 목록.
- `EXPO_PUBLIC_` 키는 앱 번들에 포함됩니다. 공개 배포 시에는 카카오/구글 콘솔에서 Android 패키지명(`com.kongbomin.urduworkerhelper`)·SHA-1로 제한하거나 `server/` 프록시를 쓰세요.
- 위치는 **버튼을 눌렀을 때만** 요청하고, 수집·전송·저장하지 않습니다.

### 7-2. 수익화 구조 — 제휴 · 스폰서 · 광고 (2026-12 추가)

지금은 **구조만 깔아 둔 상태**이고, 링크·업소·광고 ID를 채우면 바로 동작합니다.

| 구조 | 화면 위치 | 파일 | 지금 상태 |
|---|---|---|---|
| **해외송·유심 제휴(Affiliate)** | 도구 탭 맨 아래 `추천·제휴 서비스` 카드 | `src/data/partners.ts` | 송금 3곳(센트비·GME·한패스) + 유심 3곳(LG헬로모바일 외국인 요금제·프리티·도시락모바일)이 **공식 홈페이지**로 연결. 항목마다 `referralUrl`·`referralCode`·`referralNote`(코드 위치 안내) 칸이 있음 |
| **공단 상권 스폰서** | 예배·할랄 → 할랄 목록 최상단 | `src/data/sponsors.ts` | 등록 업소 없음 → `[추천 · Sponsor]` 입점 안내 카드 + **`[입점 예시 쿠폰]` 카드**(실제 쿠폰 아님) 표시 |
| **🎟️ 매장 할인 쿠폰** | 예배·할랄 → 할랄 목록 최상단 스폰서 카드 | `SponsorSlot.tsx` + `sponsors.ts` | 쿠폰 버튼 → 큰 화면 모달: 매장명(한/우르두) · 혜택 · 유효 안내 · “가게 사장님께 이 화면을 보여주세요 / یہ اسکرین دکاندار کو دکھائیں” |
| **AdMob 배너** | 도구 탭 맨 아래(비어 있으면 아무것도 안 그림) | `src/components/AdBannerSlot.tsx` | `EXPO_PUBLIC_ADMOB_BANNER_ID` 없으면 `null` 반환. SDK 연동 전에는 빈 공간도 만들지 않음 |
| **🛒 쿠팡 파트너스** | 필수 앱 14선 맨 아래 + 홈 입국 첫 주 단계 | `src/data/partners.ts` · `CoupangPartners.tsx` | 추적 ID `AF7910213`. **상황별 3묶음**(기숙사 첫날 / 공장 방한 / 할랄 식재료). 휴지·생수·겨울이불·핫팩 4개는 실제 링크, 나머지 7자리는 `url` 만 채우면 노출. `[광고]` 배지 + 대가성 문구(한·우르두어) 항상 표시 |
| **📺 보상형 광고 +1회** | 근무·월급 → 계약서·명세서 (무료 3회 소진 후) | `services/rewardedAd.ts` · `DocumentAnalyzerScreen.tsx` | AdMob 연동 자리(`EXPO_PUBLIC_ADMOB_REWARDED_ID`)만 준비. 미연동 상태에서는 5초 **체험 화면** 후 +1회 (화면에 '실제 광고 아님' 표시) |
| **💎 무제한 패스 안내** | 같은 화면 | `DocumentAnalyzerScreen.tsx` | 패스·후원 모달 + `aeil5427@naver.com` 문의 버튼 |

**제휴 링크 채우는 법** — `src/data/partners.ts` 에서 해당 항목만 수정합니다.

```ts
{
  id: 'sentbe',
  referralUrl: 'https://내-추천-링크',        // 있으면 officialUrl 대신 이 주소로 연결
  affiliateUrl: 'https://제휴처가-준-링크',   // (구) 제휴 링크 — referralUrl 다음 순위
  referralCode: 'BOMIN2026',                // 화면에 선택 가능한 "추천인 코드" 칩으로 표시
  referralNote: { ur: '...', ko: '코드 위치: MY 탭 → 친구 초대' },
  enabled: true,                            // false 면 목록에서 숨김
}
```

**쿠팡 파트너스 상품 추가** — `src/data/partners.ts` 의 `COUPANG_PARTNERS_ITEMS` 에 한 줄 추가합니다. `url` 에는 쿠팡 파트너스 대시보드에서 복사한 `https://link.coupang.com/...` 짧은 링크만 넣으세요(직접 상품 주소는 수수료가 잡히지 않고, `activeCoupangItems()` 가 걸러 냅니다). 상품을 그릴 때는 대가성 문구 `COUPANG_DISCLOSURE`("이 게시물은 쿠팡 파트너스 활동의 일환으로, 이에 따른 일정액의 수수료를 제공받습니다." + 우르두어)를 함께 표시합니다.

**스폰서 업소 추가** — `src/data/sponsors.ts` 의 `SPONSOR_PLACES` 에 한 줄 추가하면 할랄 목록 맨 위에 카드가 나옵니다(`kind`: restaurant·mart·agency·phone). `coupon: { benefit, valid }` 를 넣으면 `[🎟️ 할인 쿠폰]` 버튼과 큰 쿠폰 화면이 함께 생깁니다.

**광고 연동 순서** — ① `npx expo install react-native-google-mobile-ads` ② `app.json` plugins 에 앱 ID 추가 ③ `AdBannerSlot.tsx` 의 `ADMOB_SDK_LINKED = true` + `<BannerAd />` 주석 해제 ④ `.env` 에 `EXPO_PUBLIC_ADMOB_BANNER_ID=...`.

> ⚠️ **표시 의무**: 제휴·스폰서 카드에는 `[추천·제휴 · Partner]`, `[추천 · Sponsor]` 배지와 "수수료가 지급될 수 있음" 문구를 항상 함께 표시합니다(표시광고법). 공익 정보(1350·모스크·무료진료소)와는 점선 카드로 분리해 두었으니, 이 분리를 없애지 마세요.
> 광고는 **긴급연락처 화면·전화 버튼 옆에는 넣지 않습니다.**

---

### 7-3. 2026-12-03 고도화 4종 + 인트로 스플래시

| 기능 | 위치 | 요약 | 추가 설치 |
|---|---|---|---|
| 🔊 한국어 소리 카드 | 한국어·가이드 탭 / 긴급·비자 탭 상단 | 병원·약국·공장·마트 28문장. `ko-KR` 음성 듣기 + 한국인에게 보여 줄 40px 큰 화면 | `expo-speech` |
| 🧾 명세서·계약서 해석 | 출근·급여 탭 | 앨범/카메라 사진 → Gemini 키가 있으면 우르두어 해설, 없으면 샘플 명세서 + 자가 점검 5가지 + 위법 공제 안내. 무료 3회/프리미엄 슬롯 | `expo-image-picker` |
| 🚌 생활 실전 가이드 | 한국어·가이드 탭 | 티머니·ATM·택배·약국·KTX 5개 주제 3~4단계 + 현장 한마디 | 없음 |
| 🏆 뱃지 & 왓츠앱 공유 | 학습 탭 상단·퀴즈 결과·급여 요약 | 새싹→성실 근로자→한국어 마스터→베테랑. `wa.me` 원터치 공유(미니앱 링크 포함) | 없음 |
| ✨ 인트로 스플래시 | 앱 실행 시 | 약 1.8초, 양탄자 타고 한반도로 → "뿅!" → 로고. 터치하면 즉시 스킵 | `react-native-svg` |

- 명세서 사진 해설을 실제로 쓰려면 `.env` 의 `EXPO_PUBLIC_GEMINI_API_KEY`(또는 프록시)가 필요합니다. 키가 없어도 앱은 샘플·자가 점검으로 동작합니다.
- 사진에는 이름·외국인등록번호·계좌번호를 가린 뒤 촬영하도록 화면에서 안내합니다(사진은 해설을 위해 AI로 전송).

### 7-4. 2026-12-05 업데이트 — 6가지 (사업장 변경·수익화·생활)

| 기능 | 화면 위치 | 파일 | 요약 |
|---|---|---|---|
| **⚖️ E-9 사업장 변경·퇴직 체크** | 질문·긴급 탭 2열 허브 | `data/jobChange.ts` · `tools/JobChangeScreen.tsx` | 변경 사유 5가지(횟수 포함/미포함 표시) · 3회 원칙과 예외(고시 제2021-30호) · 절차 타임라인(D+0·1개월·3개월·출근 전) · 출국만기보험·귀국비용보험 신청·수령·3년 소멸 · 재고용(1년 10개월)·성실근로자 재입국 · 9항목 체크리스트(항목별 저장) |
| **🏠 외국인 원룸·부동산** | 질문·긴급 탭 2열 허브 | `data/housingBoard.ts` · `tools/HousingBoardScreen.tsx` | 창원·김해·안산·화성·시흥 참고 지역 · 비용 구조(보증금·월세·관리비·공과금·중개수수료) · **첫 달 필요액 계산**(기기 저장) · 계약 전 확인 8가지(등기부등본·건축물대장·전입신고·확정일자 등) · 7항목 체크리스트 · 부동산 등록 문의 자리 |
| **📦 파키스탄 국제택배 비교** | 생활·한국어 탭 2열 허브 | `data/cargoGuide.ts` · `tools/CargoScreen.tsx` | 우체국 EMS vs 항공 카고 vs 해상 카고(요금 기준·소요일·무게·특징) · 금지품목 8종 · 보내기 전 준비 6가지 · **CARGO_PARTNERS** 에 업체 한 줄 추가(링크 없으면 '준비 중') |
| **📊 송금·유심 비교 허브** | 근무·월급 → PKR 환율·해외송금 | `components/PartnerCompare.tsx` · `data/partners.ts` | 서비스별 필요 서류(ARC 필요 여부)·수수료 구조·소요 시간 비교 + **실수령액 계산**(보낼 금액·환율·수수료 입력). 기존 `AFFILIATE_CONFIG`/`PARTNER_LINKS` 추천인 코드와 그대로 연결 |
| **🤖 명세서 AI 추가 이용** | 근무·월급 → 계약서·명세서 | `tools/DocumentAnalyzerScreen.tsx` · `services/rewardedAd.ts` | 무료 3회 소진 시 ① 보상형 광고로 +1회 ② 무제한 패스 안내. AdMob 미연동 상태에서는 **5초 체험 화면(실제 광고 아님)** 후 지급. `EXPO_PUBLIC_ADMOB_REWARDED_ID` 자리 준비 |
| **🛒 쿠팡 파트너스 3묶음** | 생활·한국어 → 필수 앱 14선 맨 아래 | `data/partners.ts` · `components/CoupangPartners.tsx` | ① 기숙사 첫날(휴지·생수·이불 실제 링크 + 전기포트·멀티탭 자리) ② 공장 방한(핫팩 실제 링크 + 장갑·보온병 자리) ③ 할랄 식재료 자리. `[광고]` 배지·대가성 문구 유지, 빈 자리는 '준비 중' |

- **2열 카드 균형**: 카드 수가 홀수인 탭은 마지막 카드가 한 줄 전체를 씁니다(질문·긴급 5장 → 2·2·1, 생활·한국어 7장 → 2·2·2·1). 미니앱도 같은 규칙(`.hub-grid .hub-card:last-child:nth-child(odd)`)입니다.
- 새 화면도 **우르두어 + 한국어 + RTL** 을 모두 지원하고, 체크리스트·계산기 값은 기기(AsyncStorage)에 저장됩니다.
- 법·고시 내용은 2026-12 기준입니다. 숫자·기한이 바뀌면 `data/jobChange.ts` 만 고치면 되고, 화면 맨 아래 상담 전화(1577-0071·1350·1345)는 그대로 두세요.

## 8. 내용 수정하는 방법

| 바꾸고 싶은 것 | 파일 |
|---|---|
| 화면 버튼·라벨 문구 | `src/i18n/strings.ts` (`ur` 과 `ko` 를 함께 수정) |
| 주의사항 내용 | `src/data/guides.ts` (항목마다 `title/summary/body/tips` 가 `{ur, ko}` 쌍) |
| 내장 FAQ 답변 | `src/services/faq.ts` (`keywords` 에 우르두어·한국어 단어 추가) |
| 긴급 전화번호 | `src/data/emergency.ts` |
| 체크리스트 항목 | `src/data/checklist.ts` |
| 빠른 질문 칩 | `src/data/quickQuestions.ts` |
| 계약서 체크 항목·상담 문구 | `src/data/contractCheck.ts` |
| 예배 시간표·모스크·무료진료·할랄 목록 | `src/data/worship.ts` |
| 증상별 병원·접수처 문진 문장 | `src/data/hospital.ts` |
| 공휴일·대체공휴일·이드 달력 | `src/data/holidays.ts` |
| 제휴 링크(해외송금·유심) | `src/data/partners.ts` |
| 쿠팡 파트너스 상품·대가성 문구 | `src/data/partners.ts` (`COUPANG_PARTNERS_ITEMS`·`COUPANG_DISCLOSURE`) |
| 스폰서 업소 | `src/data/sponsors.ts` |
| 광고 단위 ID | `.env` 의 `EXPO_PUBLIC_ADMOB_BANNER_ID` |
| 급여 계산 기준(최저임금·보험료율) | `src/services/payroll.ts` |
| 앱 이름·패키지명 | `app.json` (`name`, `android.package`) |
| 색상 | `src/theme/theme.ts` |

> 우르두어 본문은 오른쪽 정렬 + RTL 로 표시됩니다.
> 별도 우르두어 폰트(예: Noto Nastaliq Urdu)를 넣고 싶다면
> `expo-font` 를 설치하고 `assets/fonts/` 에 ttf 를 추가한 뒤 `urduText` 스타일에 `fontFamily` 를 지정하세요.

---

## 9. 자주 겪는 문제

| 증상 | 해결 |
|---|---|
| QR 스캔 후 연결이 안 됨 | PC와 폰이 같은 Wi-Fi인지 확인, 또는 `npx expo start --tunnel` |
| 코드를 고쳤는데 화면이 그대로 | 터미널에서 `r` (reload), 그래도 안 되면 `npx expo start -c` |
| `npm install` 오류 | Node 20 이상인지 확인(`node -v`), `node_modules` 삭제 후 재설치 |
| AI 답변이 항상 "내장 FAQ" | `.env` 키 확인 후 **서버 재시작**(`npx expo start -c`), 키 오타 확인 |
| 우르두어가 깨져 보임 | Android 기본 폰트로 표시됩니다. 기기 언어 설정과 무관하게 앱 내부에서 정렬됩니다. |
| APK 설치 차단 | 설정 → 보안 → "출처를 알 수 없는 앱 설치" 허용 |
| 빌드가 실패함 | `eas build:configure` 실행 후 다시 시도, `eas.json` 의 `preview` 프로필 확인 |

---

## 10. ⚠️ 꼭 알아 두세요

- 이 앱의 법률 정보는 **참고용**입니다. 최종 판단은 **고용노동부 1350**, **외국인력상담센터 1577-0071**, **외국인종합안내센터 1345** 상담을 기준으로 하세요.
- 2026년 최저임금(시간급 10,320원)은 고용노동부 고시 기준입니다. 이후 연도는 `src/data/guides.ts` 와 `src/services/faq.ts` 의 금액을 갱신해야 합니다.
- AI 답변은 틀릴 수 있습니다. 앱은 AI 실패 시 자동으로 내장 FAQ로 대체합니다.
- 사용자 질문은 답변 생성을 위해 AI 서비스(Google/OpenAI/직접 만든 서버)로 전송됩니다. 여권번호·계좌번호 등 개인정보를 입력하지 않도록 안내 문구가 화면에 표시됩니다.
- 실제 스토어 배포 시 개인정보처리방침과 이용약관이 필요합니다.

---

## 11. 다음 단계 아이디어

- 카카오톡/문자 공유로 앱 소개 링크 퍼뜨리기
- 우르두어 음성 안내(TTS) 추가
- 비자 D-60/D-30 푸시 알림(expo-notifications) — 지금은 앱을 열었을 때 D-Day로 안내
- 관리자용 한국어 전용 화면(통계·FAQ 편집)
- 다국어 확장(네팔어, 베트남어, 캄보디아어) — `src/i18n/strings.ts` 구조를 그대로 복제

문의: 이 프로젝트를 요청한 공보민님 (@kongbomin8)
