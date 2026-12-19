// 우드 메모 앱 HTML 빌드 스크립트
// src/app.html 의 /*__FONTS__*/ 자리에 디자인 시안 폰트(woff2)를 base64 data URL 로 박아 넣고,
// WebView 가 그대로 불러 쓰는 src/appHtml.ts 를 만든다.
// 사용: node scripts/build-app.mjs
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(__dirname, '..');
const workspace = path.resolve(root, '..', '..');
const htmlPath = path.join(root, 'src', 'app.html');
const outPath = path.join(root, 'src', 'appHtml.ts');
const fontsDir = path.join(workspace, 'tmp', 'memo-designs', 'fonts');

const FONTS = [
  { family: 'KR', weight: 400, file: 'kr-400.woff2' },
  { family: 'KR', weight: 500, file: 'kr-500.woff2' },
  { family: 'KR', weight: 700, file: 'kr-700.woff2' },
  { family: 'IT', weight: 400, file: 'inter-latin-400-normal.woff2' },
  { family: 'IT', weight: 500, file: 'inter-latin-500-normal.woff2' },
  { family: 'IT', weight: 600, file: 'inter-latin-600-normal.woff2' },
  { family: 'IT', weight: 700, file: 'inter-latin-700-normal.woff2' },
];

let fontCss = '';
for (const f of FONTS) {
  const p = path.join(fontsDir, f.file);
  if (!fs.existsSync(p)) throw new Error('font missing: ' + p);
  const b64 = fs.readFileSync(p).toString('base64');
  fontCss += `@font-face{font-family:'${f.family}';src:url(data:font/woff2;base64,${b64}) format('woff2');font-weight:${f.weight};font-style:normal;font-display:block}\n`;
}

let html = fs.readFileSync(htmlPath, 'utf8');
if (!html.includes('/*__FONTS__*/')) throw new Error('placeholder not found');
html = html.replace('/*__FONTS__*/', () => fontCss.trim());

const ts = '// 자동 생성 파일 — scripts/build-app.mjs 가 src/app.html 로부터 만든다.\n' +
  'export const APP_HTML: string = ' + JSON.stringify(html) + ';\n';
fs.writeFileSync(outPath, ts);

// 검증용으로 최종 HTML 도 함께 떨어뜨린다 (앱은 appHtml.ts 를 쓴다)
fs.writeFileSync(path.join(root, 'src', 'app.built.html'), html);
console.log('built src/appHtml.ts', ts.length, 'bytes; app.built.html', html.length, 'bytes');
