# 우드 메모 — 공개 스펙

> 뮤즈·버드·클루드 등 외부 AI가 앱을 정확히 읽고 교차검증할 수 있도록 공개한 1페이지 명세서입니다.
> **공개 기준: 2026-12-21 13:30 KST** · 실제 구현 코드 원문: [`source.txt`](./source.txt) (100,937 bytes · md5 `88250634fb2a8a03c30fe092b03457db`) · 안전 웹 데모: [`demo.html`](./demo.html)

## 1. 기본 정보

| 항목 | 내용 |
|---|---|
| 앱 이름 | **우드 메모** (`Wood Memo`) — 우드&딥그린 메모·체크리스트 |
| 패키지 · 버전 | `com.kongbomin.woodmemo` · **versionName `1.3.1` / versionCode `5`** · label `우드 메모` · minSdk 24 / targetSdk 35 |
| 이 페이지 슬러그 | `wood-memo` |
| 형태 | **안드로이드 앱** (Expo + React Native, 화면은 WebView가 번들 HTML을 로드) · 웹 화면 소스 `src/app.html` 단일 파일(HTML+CSS+JS 인라인, 67,578 bytes · 1,246 lines) + RN 호스트 `App.tsx` (280 lines) + 자동 열기 네이티브 Kotlin 6파일 |
| APK | `downloads/wood-memo-v1.3.1.apk` · 31,629,091 bytes · SHA-256 `ec85ecf4394fec260b34cd9d39073887181f879c5f5ae651d749c5f792f53433` · 네이티브 ABI `arm64-v8a` · `armeabi-v7a` |
| 서명 | v2 서명 검증 통과 · 인증서 SHA-256 `2575f44d37f32c6af61a00cc992350c6b44ff6d53e83c6baeb95fa93dc5cda57` (`CN=Kong Bomin`) — v1.0.0~v1.3.0과 **동일 키스토어** → 덮어쓰기 설치 가능 |
| 소스 저장소 | GitHub `aeil5438-hue/urdu-worker-helper` 브랜치 `wood-memo` 커밋 `b5ef6fb` (`work/wood-memo-app/`) — 공개 스펙 페이지는 같은 저장소 `main` 브랜치 `/app-specs/wood-memo/` |
| 배포 상태 | **원스토어**: 상품번호 `0001015474`(Android AID `OA01015474`)에 「우드 메모」로 등록되어 있으나, v1.3.0 검증요청은 2026-12-21 12:36 KST 취소했고 **v1.3.1은 아직 재업로드 전**(검토·재요청 대기). Google Play 등록 없음 |
| 만든 방식 | 2026-12-19 5인 단톡방 작업 카드(id 48)에서 보민님이 “휴대폰 잠금 풀면 첫 화면이 메모장이면 좋겠다”고 요청 → 뮤즈·버드·피클 3안 중 **우드&딥그린(3번)** 선택 → 이 앱으로 제작 |

## 2. 버전 상태 (2026-12-21 13:30 KST 기준)

| 구분 | 버전 | 상태·시각 | 내용 |
|---|---|---|---|
| **현재 최신 빌드** | **v1.3.1** (`versionCode 5`) | **2026-12-21 13:05 KST 로컬 빌드 완료** · 원스토어 재업로드 전 | **5인 단톡방 연결·키 완전 제거** · **일반 사용자용 공유하기**(카톡·메신저 시스템 공유 시트 + 브라우저 폴백) |
| 원스토어 등록본 | v1.3.0 (`versionCode 4`) | 2026-12-20 18:37:59 KST 검증요청 → **2026-12-21 12:36 KST 검증요청 취소** (판매·검증 상태 `-`) | 아침 6시 완료 항목 자동 비우기 · 마지막 스크롤 위치 복원 |
| 이전 빌드 | v1.2.0 (`versionCode 3`) | 2026-12-19 16:19 KST (EAS `b80230d4…`) | 스플래시 직후 크래시 수정(Expo 동반 모듈 5개 루트 hoist · `ErrorBoundary`) |
| 이전 빌드 | v1.1.0 (`versionCode 2`) | 2026-12-19 | 잠금 해제 시 자동 열기(포그라운드 서비스 + `SYSTEM_ALERT_WINDOW`) · 내장 base64 폰트 제거 |
| 첫 빌드 | v1.0.0 (`versionCode 1`) | 2026-12-19 15:21 KST (EAS `4126aed4…`) | 우드&딥그린 첫 화면(체크리스트·자유 메모·바로 적기·글씨 크기 3단계·테마·완료 숨기기·진행바) |

- 이 페이지의 `source.txt`는 **v1.3.1(`versionCode 5`) 소스**입니다. `src/app.html`은 `src/app.built.html`과 바이트 동일(md5 `70d8d48c75ae6139ddf477fcfa6bda8d`)이며, `src/appHtml.ts`(70,004 bytes)로 빌드되어 WebView에 들어갑니다.
- **EAS 빌드 아님(중요)**: 2026-12-21 EAS 무료 플랜의 이번 달 Android 빌드 할당량이 소진(2027-01-01 초기화)되어, v1.3.1은 워크스페이스의 JDK 17 + Android SDK 35 + Gradle 8.13으로 **로컬 `assembleRelease`** 빌드했습니다. v1.3.0 EAS 빌드는 4개 ABI(x86·x86_64 포함) 61MB였지만 v1.3.1 로컬 빌드는 **arm64-v8a + armeabi-v7a 2개 ABI(31.6MB)**입니다. EAS 빌드 페이지·직링크는 없습니다.
- APK 내부 실측: `assets/index.android.bundle` 1,206,056 bytes(Hermes HBC)에 `src/app.built.html`이 UTF-16LE로 바이트 일치 포함, `assets/app.config`에 `version 1.3.1`·`versionCode 5`, dex(`classes.dex`·`classes2.dex`)에 `com.kongbomin.woodmemo.autoopen`·`com.facebook.react.modules.share.ShareModule`·Expo 5개 모듈 존재, `bomin-muse`·`team_send`·`kikteidabgqpozhoueex`·`단톡방` **0건**.

## 3. 구현된 기능

### 🌿 메인 화면 (딥그린·우드 톤)
- 상단: **오늘의 메모 · YYYY년 M월 D일 요일**(로컬 시간) · ⚙ 설정 · ＋ 추가.
- 요약 칩 3개: **완료 수(n/m 완료)** · **메모 n개** · **리마인드 n**(시간이 적힌 미완료 할 일 수).
- **오늘 꼭 할 일**(체크리스트 카드): 제목·진행 문구(`n개 중 m개 완료 · 오늘 안에`)·`m / n` 배지·진행바. 항목을 누르면 완료 체크 토글, 연필(수정) 버튼으로 **할 일 수정** 시트(할 일 · 한 줄 메모(선택) · 시간(선택) · 삭제 · 저장). 완료 항목은 줄을 긋고 흐리게 표시, 설정에서 아래로 숨김. 시간은 `오후 7:00` 형식 pill로 표시.
- **자유 메모** 카드 목록: 라벨·제목·본문·수정 시각(`오후 1:11 · 방금 수정`). 카드를 누르면 즉시 그 카드가 **공유할 메모**로 선택(초록 `공유할 메모` 태그)되고 **메모 수정** 시트가 열림(제목 · 라벨 · 내용 · 공유하기 · 삭제 · 저장). 선택한 메모는 `localStorage`에 기억.
- **바로 적기**: 메인 하단 “여기를 눌러 바로 적기…”를 누르면 입력줄이 열리고, 한 줄 입력 후 저장/Enter → 새 메모를 맨 앞에 추가(첫 줄 48자 이내면 제목, 길면 46자+… 제목·본문 전체 저장). 토스트 `메모를 바로 추가했어요`.
- **하단 독 4버튼**: `체크리스트`(맨 위로 스크롤 + 카드 강조) · `Aa 글씨 크기`(보통→크게→작게 순환) · `테마`(기본↔살짝 밝기) · `공유하기`(공유 시트).
- **첫 실행 샘플**: 예시 할 일 3개와 예시 메모 1개(`주말 메모`)가 들어 있습니다(첫 실행 시 1회 저장, 이후 사용자 데이터). 공개 사본에서는 샘플 할 일의 자녀 이름 1곳을 `[REDACTED]`로 가렸습니다(8번 항목).

### ⚙ 설정 시트
- **글씨 크기**: 작게 / 보통 / 크게 (`fs-small` 0.9 · `fs-large` 1.14).
- **완료 항목**: 보기 / 숨기기.
- **테마**: 기본 / 살짝 밝기(`bright`).
- **잠금 해제 시 자동 열기**(Android 앱 전용 토글): 켜면 Android 13+에서 알림 권한을 요청하고, 네이티브 모듈로 서비스를 켭니다. `'다른 앱 위에 표시'`(SYSTEM_ALERT_WINDOW) 권한이 없으면 안내 문구와 **`'다른 앱 위에 표시' 설정 열기`** 버튼(시스템 설정 `ACTION_MANAGE_OVERLAY_PERMISSION`)을 보여 줍니다. 권한까지 갖추면 상태가 `켜짐 · 잠금을 풀면 바로 열려요`로 바뀌고 “켜져 있는 동안 알림 표시줄에 '잠금 해제 자동 열기 켜짐' 알림이 계속 보여요. 삼성 휴대폰에서 자동으로 안 열리면 설정 → 배터리 → 백그라운드 사용 제한에서 우드 메모를 '제한 없음'으로 바꿔 주세요.” 안내를 표시합니다. 일반 브라우저(데모)에서는 토스트 `Android 앱에서만 쓸 수 있어요`.
- **아침 6시 완료 항목 자동 비우기**(기본 켜짐): “매일 아침 6시가 지나면 체크 완료한 할 일만 지워요. 안 한 할 일과 메모는 그대로 남아요.”
- 안내 문구: “메모와 할 일은 이 기기에만 저장돼요. 앱을 닫았다 열어도 그대로 남아 있고, 광고나 계정 로그인은 없어요.”
- **모든 메모·할 일 비우기**: 확인 대화상자(되돌릴 수 없음) 후 할 일·메모·선택 메모를 모두 비움.

### 🕕 아침 6시 완료 항목 자동 비우기 (v1.3.0)
- 로컬 시간 기준 주기 키 `currentPeriodKey()`: **06:00 이상 → 오늘 `YYYY-MM-DD`**, **06:00 미만 → 전날 `YYYY-MM-DD`**.
- `state.settings.lastAutoClearPeriod`에 마지막 확인 주기를 저장하고, 앱 시작 · `visibilitychange`(화면 복귀) · `focus` · **60초 주기** · Android `AppState` active 복귀 시(`App.tsx`가 `window.__memoResume()` 주입) 주기가 바뀌었는지 확인.
- 주기가 바뀌었고 설정이 켜져 있으면 **완료(`done:true`) 항목만 삭제**(미완료 할 일·자유 메모는 유지), `lastAutoClearPeriod` 갱신, 토스트 `아침 6시가 지나 완료된 할 일 N개를 비웠어요`.
- **최초 설치·업데이트 직후** `lastAutoClearPeriod`가 없으면 지우지 않고 현재 주기로만 초기화(방금 체크한 항목이 바로 지워지지 않음). 설정을 끄면 주기만 갱신하고 삭제하지 않음.

### 🔗 공유하기 (v1.3.1 — 카톡·문자·메시지 등)
- 하단 독 `공유하기` → 공유 시트: **오늘 체크리스트 공유**(부제 `할 일 N개 · M개 완료`, 없으면 `공유할 체크리스트가 없어요`) · **메모 공유**(부제: 선택된 메모 제목, 없으면 `공유할 메모가 없어요`). 하단 안내 “카카오톡·문자·메시지 등 원하는 앱으로 바로 보내거나 복사할 수 있어요.”
- **메모 수정 시트의 `공유하기`** 버튼: 편집 중인 제목·본문을 바로 공유(저장 전 내용도 공유, 저장은 별도).
- **공유 텍스트 형식**
  - 체크리스트: `오늘 꼭 할 일 · 12월 21일 월요일` + `체크리스트 (m/n 완료)` + 빈 줄 + 항목마다 `☑`/`☐` + 한 줄 메모 `— sub` + 시간 `(오후 7:00)`.
  - 메모: 제목 + 빈 줄 + 본문(본문만 있으면 첫 줄을 제목으로, 제목만 있으면 제목만).
- **Android WebView 경로**: `window.ReactNativeWebView.postMessage(JSON.stringify({ type:'share', title, text }))` → `App.tsx`의 `onMessage`에서 React Native 내장 **`Share.share({ title, message: text })`** 호출 → 안드로이드 시스템 공유 시트(카카오톡 등 선택). 추가 네이티브 모듈 설치 없음.
- **브라우저 폴백**: `navigator.share({ title, text })` → 미지원·실패(사용자 취소 `AbortError` 제외) 시 `navigator.clipboard.writeText` + 토스트 **`메모를 복사했어요`** → clipboard도 없으면 `execCommand('copy')` 폴백. 모두 실패하면 `복사하지 못했어요. 길게 눌러 직접 복사해 주세요`.
- 빈 상태 안내 토스트: `공유할 메모 내용이 없어요` · `공유할 체크리스트가 없어요` · `공유할 메모가 없어요`.

### 🔓 잠금 해제 시 자동 열기 (Android 네이티브)
- 사용자가 설정에서 **직접 켰을 때만** 동작합니다(기본 꺼짐). 값은 `SharedPreferences("woodmemo_autoopen")`의 `enabled`·`last_launch`.
- **`UnlockAutoOpenService`**: `foregroundServiceType="specialUse"`(subtype property “잠금 해제 시 사용자가 켠 메모 앱을 자동으로 여는 기능”) 포그라운드 서비스로, 살아 있는 동안 `ACTION_USER_PRESENT`(잠금 해제) 런타임 리시버를 등록합니다. 상태 표시줄에 상시 알림 **`잠금 해제 자동 열기 켜짐` / “잠금을 풀면 우드 메모가 바로 열려요”**와 **`끄기`** 액션을 표시합니다.
- **`AutoOpenLauncher`**: 켜짐 + `Settings.canDrawOverlays`(다른 앱 위에 표시) + 키가드 해제 + 우드 메모가 이미 맨 앞이 아님 + 최근 1.5초 내 중복 아님일 때만 `MainActivity`를 `FLAG_ACTIVITY_NEW_TASK | SINGLE_TOP | REORDER_TO_FRONT`로 앞으로 불러옵니다. 모든 예외는 삼켜 앱이 죽지 않게 함.
- **`UnlockAutoOpenBootReceiver`**: `BOOT_COMPLETED`·`MY_PACKAGE_REPLACED` 뒤 설정이 켜져 있고 권한이 있으면 서비스를 다시 시작.
- **`WoodMemoAutoOpenModule`**(React Native 브리지 `WoodMemoAutoOpen`): `getStatus` · `setEnabled` · `openOverlaySettings`. `App.tsx`는 앱이 active로 돌아올 때마다(`AppState`) 상태를 다시 읽어 화면에 주입(`window.__autoOpenState`).

### 🧱 앱 호스트 (`App.tsx`)
- `WebView`가 번들 HTML(`APP_HTML`)을 `baseUrl https://woodmemo.local/`로 로드. `onShouldStartLoadWithRequest`는 `about:blank`·`woodmemo.local`만 허용하고, 외부 `http(s)`는 기본 브라우저로 넘기지만 **화면에 외부 링크 자체가 0건**입니다. `javascriptCanOpenWindowsAutomatically=false`, 확대 제스처·스크롤 바운스 끔.
- 하드웨어 뒤로가기 → `window.__memoBack()`으로 확인창·시트·바로 적기 줄을 먼저 닫음.
- `AppErrorBoundary`: 화면 예외 시 “우드 메모 · 화면을 여는 중 문제가 생겼어요. 앱을 완전히 닫았다가 다시 열어 주세요.” 안내(앱이 통째로 죽지 않음).
- v1.3.1에서 5인 단톡방 fetch·키·시트·아이콘과 관련 주석을 **전부 제거**했습니다.

## 4. 데이터 저장 방식

| 저장소 | 내용·키 |
|---|---|
| WebView `localStorage` (**키 1개** `woodmemo.v1`) | JSON 하나: `version:1` · `todos[]`(`id, text, sub, time, done, createdAt`) · `memos[]`(`id, label, title, body, updatedAt`) · `selectedMemoId` · `scrollTop`(마지막 자유 메모 스크롤 위치) · `settings{ fontSize:'small'|'normal'|'large', showDone, theme:'default'|'bright', autoClearDone, lastAutoClearPeriod }` |
| Android `SharedPreferences("woodmemo_autoopen")` | `enabled`(자동 열기 켜짐) · `last_launch`(중복 실행 방지용 시각, `elapsedRealtime`) |
| 서버/DB | **없음** — 계정·로그인·클라우드 동기화·분석·광고 없음 |
| 밖으로 내보내기 | 사용자가 `공유하기`를 누를 때만 기기 시스템 공유 시트로 텍스트 전달(또는 클립보드 복사) |

- 저장은 사용자 동작(체크·저장·설정 변경·공유할 메모 선택·스크롤) 때마다 즉시 이 기기에만 기록합니다.
- 공유 기능으로 내보낸 텍스트에는 메모·할 일 내용이 들어가므로, 사용자가 보낼 앱(카톡 등)을 직접 고릅니다. 앱이 자동으로 어디론가 보내는 일은 없습니다.

## 5. 외부 API · 권한

- **외부 통신 0건**: `src/app.html`에 `https://`·`http://`·`fetch(`·`XMLHttpRequest`·`sendBeacon`·`window.open` 0건. `App.tsx`의 `https://woodmemo.local`은 WebView에 번들 HTML을 올리기 위한 **가상 기준 주소(baseUrl)**로 실제 접속하지 않습니다. HTTP 요청·분석 SDK·광고 SDK·외부 링크 0건.
- **Android 권한 6종**(`app.json` `android.permissions`, APK 매니페스트 실측 일치)

| 권한 | 쓰는 이유 |
|---|---|
| `INTERNET` | WebView에 번들 HTML을 로드하기 위한 WebView 기본 요구 권한(원격 서버 통신 없음) |
| `SYSTEM_ALERT_WINDOW` | **“다른 앱 위에 표시”** — 잠금 해제 직후 우드 메모 화면을 앞으로 띄우기 위해. 사용자가 설정에서 자동 열기를 켰을 때만 시스템 설정에서 허용받음(기본 꺼짐) |
| `FOREGROUND_SERVICE` | 자동 열기 포그라운드 서비스 |
| `FOREGROUND_SERVICE_SPECIAL_USE` | Android 14+ specialUse 포그라운드 서비스 타입(선언된 용도: 잠금 해제 시 메모 앱 자동 열기) |
| `RECEIVE_BOOT_COMPLETED` | 재부팅·앱 업데이트 뒤 켜 둔 자동 열기 서비스 재시작 |
| `POST_NOTIFICATIONS` | Android 13+에서 포그라운드 서비스 상시 알림(`잠금 해제 자동 열기 켜짐`) 표시 — 자동 열기를 켤 때 요청 |

- APK에는 AndroidX가 자동 생성하는 자체 서명 권한 `com.kongbomin.woodmemo.DYNAMIC_RECEIVER_NOT_EXPORTED_PERMISSION`이 함께 있습니다(내부 리시버 보호용, 사용자 권한 아님).
- **명시적으로 차단한 권한 8종**(`blockedPermissions`): `ACCESS_FINE_LOCATION` · `ACCESS_COARSE_LOCATION` · `CAMERA` · `RECORD_AUDIO` · `READ_MEDIA_IMAGES` · `READ_EXTERNAL_STORAGE` · `WRITE_EXTERNAL_STORAGE` · `VIBRATE`. APK 매니페스트 실측: 위치·카메라·마이크·저장소·연락처 권한 **0건**.
- **Analytics 없음** — 계정·로그인·결제·광고·제휴 없음.

## 6. 알려진 제약사항

- 모든 메모·할 일은 **이 기기의 저장소에만** 있습니다. 기기 간 동기화·클라우드 백업이 없고, 앱을 삭제하거나 앱 데이터를 지우면 함께 사라집니다(자동 백업·내보내기 기능은 아직 없음 — 바로 적기·공유하기로 복사해 둘 수 있음).
- **잠금 해제 자동 열기**는 Android 앱에서만 동작합니다. 켜져 있는 동안 포그라운드 서비스 상시 알림이 표시되며(`끄기` 버튼으로 바로 끌 수 있음), 삼성 등 일부 제조사는 백그라운드 사용 제한으로 자동 열기를 막을 수 있어 배터리 설정을 `제한 없음`으로 바꿔야 할 수 있습니다. 브라우저 데모에서는 토스트로만 안내합니다.
- 잠금 해제 직후 화면을 띄우려면 **`SYSTEM_ALERT_WINDOW`(“다른 앱 위에 표시”) 권한**이 반드시 필요합니다(Android 제한). 이 권한은 사용자가 설정 토글을 켤 때만 요청합니다.
- 공유하기는 **안드로이드 시스템 공유 시트**를 쓰므로 카카오톡 등 받을 앱이 설치되어 있어야 합니다. 웹 데모(브라우저)에서는 `navigator.share` → 클립보드 복사 → `execCommand('copy')` 순서로 대체됩니다.
- **아침 6시 자동 비우기**는 로컬 시간 06:00 기준이며, 한 주기 안에 새로 체크한 완료 항목은 다음 날 06:00 전까지 남습니다. 최초 설치·업데이트 직후에는 기준 주기만 기록하고 삭제하지 않습니다.
- 글씨 크기는 3단계(작게 0.9 · 보통 1.0 · 크게 1.14)로 고정된 배율이고, 테마는 기본·살짝 밝기 2종입니다.
- v1.3.1은 **로컬 빌드(2 ABI: arm64-v8a·armeabi-v7a)**로 x86 계열 에뮬레이터용 네이티브 라이브러리는 없습니다. EAS 무료 빌드 할당량은 2027-01-01 초기화되며, 4 ABI 전체나 EAS 빌드 링크가 필요하면 그 뒤 EAS 재빌드가 필요합니다.
- **원스토어 재배포 전**입니다: v1.3.0 검증요청은 취소했고 v1.3.1 APK는 아직 원스토어에 올리지 않았습니다. 실기기에서 설치·업데이트와 카톡 공유 시트 호출은 보민님이 최종 확인해야 합니다(에뮬레이터 없는 환경에서는 APK 구조와 Playwright 브리지 검증까지 확인).

## 7. 최근 반영 사항

- **2026-12-21 v1.3.1 (`versionCode 5`) 로컬 빌드 · OneStore 재등록 전**
  1. **5인 단톡방 연결·키 완전 제거** — `TEAM_URL`·`TEAM_KEY`(`sb_publishable_…`)·`ROOM_KEY`(`bomin-muse-pickle-4q7x`)·`memoToMessage`·`confirmSendMemo`·`sendToTeam` fetch·`단톡방 보내기` 버튼·시트·`i-send` 아이콘 삭제. `App.tsx` 주석 정리, `보낼 메모` 태그를 `공유할 메모`로 변경. 소스·APK 번들·dex에서 `bomin-muse`·`team_send`·`kikteidabgqpozhoueex`·`단톡방` **0건**.
  2. **일반 사용자용 공유하기** — 하단 독 `공유하기`(오늘 체크리스트 / 메모) · 메모 수정의 `공유하기` · `Share.share` WebView 브리지 + 브라우저 `navigator.share`/클립보드/`execCommand` 폴백 · 빈 상태 안내 토스트.
  3. 버전 `1.3.1`·`versionCode 5`, `node scripts/build-app.mjs`(`app.built.html` 67,578 B · `appHtml.ts` 70,004 B), `node scripts/check-expo-modules.mjs` OK, `npx tsc --noEmit` 오류 0, Playwright 390×844 **218개 검사 통과**(`test_v131.py` 74 · `test_app_regression.py` 85 · `test_v130_regression.py` 59).
  4. 로컬 Gradle `assembleRelease` 빌드 성공 → `downloads/wood-memo-v1.3.1.apk`(31,629,091 B) · 서명 v2 · ABI 2종.
- **2026-12-21 12:36 KST** — 원스토어 「우드 메모」(`0001015474`) v1.3.0 검증요청 취소(재등록 준비).
- **2026-12-20 v1.3.0 (`versionCode 4`, EAS `c36cdd4a…`)** — 아침 6시 완료 항목 자동 비우기(주기 키·설정 토글·복귀/1분 주기 확인) · 자유 메모 마지막 스크롤 위치 복원. 2026-12-20 18:37:59 KST 원스토어 검증요청.
- **2026-12-19 v1.2.0 (`versionCode 3`)** — 스플래시 직후 크래시 수정(Expo 동반 모듈 5개 루트 hoist · 가드 스크립트 · `ErrorBoundary`).
- **2026-12-19 v1.1.0** — 잠금 해제 시 자동 열기(포그라운드 서비스·`SYSTEM_ALERT_WINDOW` 설정 토글) · 내장 base64 폰트 제거(2.3MB → 시스템 폰트).
- **2026-12-19 v1.0.0** — 첫 빌드(우드&딥그린 첫 화면·체크리스트·자유 메모·바로 적기·글씨 크기 3단계·테마·완료 숨기기·진행바).

## 8. 공개 사본 보안 점검

- **`[REDACTED]` 처리 1곳** — `src/app.html`의 첫 실행 샘플 할 일 `연우 감기약 챙기기`에 자녀 이름이 있어 공개 사본 `source.txt`·`demo.html` 모두 `[REDACTED] 감기약 챙기기`로 가렸습니다(원문 대비 유일한 변경 · 67,578 → 67,582 bytes).
- **5인 단톡방 키·키 이름 0건**: `bomin-muse` · `team_send` · `kikteidabgqpozhoueex` · `supabase` · `sb_publishable` · `단톡방` **0건**(`source.txt` 머리말의 “0건” 설명 문구 제외). v1.3.1에서 단톡방 연동 자체가 삭제되었습니다.
- **API 키 · 토큰 · 비밀번호 · 개인정보 · 회사 실명 0건** — 이메일·전화번호·주소·실명 없음. `source.txt`에는 앱 소스(`app.html`·`App.tsx`)와 `app.json`·자동 열기 플러그인·Kotlin 6파일만 담았습니다.
- **외부 요청 코드 0건** — `demo.html`(=`app.html` 원문 + 1곳 `[REDACTED]`)에 `https://`·`http://`·`fetch(`·`XMLHttpRequest`·`sendBeacon`·`window.open`·`geolocation`·`pickle://`·`@apps-in-toss` 0건.
- **안전 웹 데모(`demo.html`)**: `app.html`과 같은 화면에 ① `<meta name="robots" content="noindex, nofollow, noarchive">` ② `<link rel="icon" href="data:,">` ③ 상단 `[안전 데모 · 서버 전송 없음]` 배너와 배너 높이만큼 `.app`을 줄이는 스타일만 추가했습니다. 원래 외부 통신이 없어 서버 스텁은 필요 없고, 공유하기는 브라우저 폴백(클립보드 복사 → 토스트 `메모를 복사했어요`)으로 동작합니다. 자동 열기 토글은 `Android 앱에서만 쓸 수 있어요` 토스트로 안내합니다.
- 검색 차단: `/app-specs/` 전체 `noindex` + 루트 `robots.txt`의 `Disallow: /urdu-worker-helper/app-specs/` · `Disallow: /app-specs/` 유지.

## 9. 파일

- `spec.md` — 이 문서
- `source.txt` — v1.3.1 소스 10파일 이어 붙인 원문 (`src/app.html` · `App.tsx` · `app.json` · `plugins/withAutoOpenOnUnlock.js` · `plugins/autoopen-src/*.kt` 6개) · 100,937 bytes · 2,217 lines · md5 `88250634fb2a8a03c30fe092b03457db` (샘플 문구 1곳 `[REDACTED]`)
- `demo.html` — 같은 화면의 안전 웹 데모 · 68,301 bytes · 1,251 lines · md5 `ab241d8b5e89d78cb39a1883697ec8bf` (`noindex` · 파비콘 data URI · 안전 배너)

## 10. 뮤즈·버드 검토 포인트 (원스토어 v1.3.1 재배포 전)

1. **약관·정책** — `SYSTEM_ALERT_WINDOW`(“다른 앱 위에 표시”)와 `FOREGROUND_SERVICE_SPECIAL_USE`를 쓰는 “잠금 해제 시 자동 열기”가 원스토어·Google Play 정책과 안드로이드 14+ specialUse 요건에 맞는지, 권한 설명 문구(원스토어 권한설명)가 충분한지.
2. **권한·개인정보** — `INTERNET` 권한이 남아 있는 점(WebView 로컬 로드용)과 안내 문구, 상시 알림의 개인정보 노출(잠금 화면에서 알림 내용 `잠금을 풀면 우드 메모가 바로 열려요`), 잠금 해제 직후 앱 내용이 다른 사람에게 보일 수 있는 위험과 안내.
3. **데이터** — 백업·내보내기 없음(기기 삭제 시 소실), 공유 시 클립보드·시스템 공유 시트로 내용이 나가는 점의 안내 적절성.
4. **UX** — 6시 자동 비우기 규칙(완료 항목만 삭제·최초 1회 미삭제), 글씨 크기 3단계·테마 2종, 공유할 메모 선택 방식, 체크리스트·메모 편집 동선.
