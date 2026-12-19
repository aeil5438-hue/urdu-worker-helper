// 우드 메모 앱 HTML 빌드 스크립트
// src/app.html 을 그대로 읽어 WebView 가 불러 쓰는 src/appHtml.ts 를 만든다.
//
// ⚠️ v1.0.0 크래시 교훈(2026-12-19): 디자인 폰트 woff2 7개(약 2.3MB base64)를 HTML 안에
//    통째로 박아 넣었더니 APP_HTML 이 2.5MB 가 되어, react-native-webview 가
//    WebView.loadDataWithBaseURL() 로 넘길 때 Android Binder 트랜잭션 한도(1MB)를 넘어
//    앱이 실행 직후 크래시(TransactionTooLargeException)했다.
//    그래서 폰트 내장을 없애고 시스템 폰트만 쓴다. HTML 은 60KB 안팎으로 유지한다.
// 사용: node scripts/build-app.mjs
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(__dirname, '..');
const htmlPath = path.join(root, 'src', 'app.html');
const outPath = path.join(root, 'src', 'appHtml.ts');

// WebView.loadDataWithBaseURL 로 넘길 수 있는 안전 한도 (Android Binder 한도 1MB 미만으로 넉넉히)
const MAX_HTML_BYTES = 300 * 1024;

let html = fs.readFileSync(htmlPath, 'utf8');

if (html.includes('/*__FONTS__*/') || /data:font\/woff2;base64,/.test(html)) {
  throw new Error('app.html 에 내장 폰트(base64)가 남아 있습니다. 시스템 폰트를 사용하세요.');
}
const htmlBytes = Buffer.byteLength(html, 'utf8');
if (htmlBytes > MAX_HTML_BYTES) {
  throw new Error(`app.html 이 너무 큽니다: ${htmlBytes} bytes (한도 ${MAX_HTML_BYTES}). WebView 로드 크래시 위험.`);
}

const ts = '// 자동 생성 파일 — scripts/build-app.mjs 가 src/app.html 로부터 만든다.\n' +
  'export const APP_HTML: string = ' + JSON.stringify(html) + ';\n';
fs.writeFileSync(outPath, ts);

// 검증용으로 최종 HTML 도 함께 떨어뜨린다 (앱은 appHtml.ts 를 쓴다)
fs.writeFileSync(path.join(root, 'src', 'app.built.html'), html);
console.log('built src/appHtml.ts', Buffer.byteLength(ts, 'utf8'), 'bytes; app.built.html', htmlBytes, 'bytes');
