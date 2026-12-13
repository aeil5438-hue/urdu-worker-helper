/**
 * 열·약 수첩 HTML 빌더
 *  base.index.html(미니앱 화면 그대로) + sync-client.js(동기화 엔진) → 두 가지 판본
 *   1) 미니앱 판 : mini-apps/baby-care-log/index.html   (동기화는 app.py 프록시 api/sync 경유)
 *   2) APK 판    : assets/source/app.html + src/appHtml.ts (Supabase 직접 호출)
 *
 *  2026-12-13: 안전·구조 개편(4탭) 이후부터는 base.index.html 이 곧 미니앱 화면입니다.
 *  (예전처럼 base 에 패치를 덧대지 않고, 미니앱 HTML 에서 엔진만 뺀 것을 base 로 둡니다.)
 *  앱 전용 차이는 아래 두 가지뿐입니다 — 동기화 설정(proxy→direct)과 target=_blank 제거.
 *
 *  실행: node scripts/build-html.mjs
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(here, '..');                 // baby-care-log-app
const ws = path.resolve(root, '..');                   // workspace

const BASE = path.join(here, 'base.index.html');
const SYNC_JS = path.join(here, 'sync-client.js');
const CFG_FILE = fs.existsSync(path.join(root, 'sync.config.local.json'))
  ? path.join(root, 'sync.config.local.json')   // 내 PC에서만 쓰는 실제 값(깃 제외)
  : path.join(root, 'sync.config.json');        // 저장소에 올라가는 기본값(자리표시자)

const OUT_MINI = path.join(ws, 'mini-apps/baby-care-log/index.html');
const OUT_APK_HTML = path.join(root, 'assets/source/app.html');
const OUT_TS = path.join(root, 'src/appHtml.ts');

const cfg = JSON.parse(fs.readFileSync(CFG_FILE, 'utf8'));

/* 빌드 서버(EAS)에서는 저장소에 없는 값을 환경 변수로 받습니다.
   저장소는 공개되어 있으므로 가족 코드·anon 키는 여기에 커밋하지 않습니다. */
if (process.env.BCL_SUPA_URL) cfg.base = process.env.BCL_SUPA_URL;
if (process.env.BCL_SUPA_KEY) cfg.key = process.env.BCL_SUPA_KEY;
if (process.env.BCL_FAMILY) cfg.family = process.env.BCL_FAMILY;
const onEas = process.env.EAS_BUILD === 'true' || !!process.env.EAS_BUILD_RUNNER;
const cfgMissing = !cfg.base || !cfg.key || /PLACEHOLDER/.test(cfg.base) || /PLACEHOLDER/.test(cfg.key);
if (onEas && cfgMissing) {
  throw new Error('동기화 설정이 없습니다: EAS 환경 변수 BCL_SUPA_URL / BCL_SUPA_KEY / BCL_FAMILY 를 확인하세요.');
}

const base = fs.readFileSync(BASE, 'utf8');
const syncJs = fs.readFileSync(SYNC_JS, 'utf8');
const MARKER = '<!--__BCL_SYNC_ENGINE__-->';
if (base.split(MARKER).length !== 2) throw new Error('base.index.html 에 동기화 엔진 자리표시자가 정확히 하나여야 합니다.');

const engineJs = (config) => syncJs.replace("'__BCL_CFG__'", JSON.stringify(JSON.stringify(config)));
const engine = (config) => '<script>\n' + engineJs(config).replace(/\n?$/, '\n') + '</script>';

function build(config, forApp) {
  let out = base.replace(MARKER, engine(config));
  if (forApp) {
    // 앱(WebView)에서는 새 창(target=_blank)을 쓰지 않고, 링크를 그대로 눌러
    // 네이티브 쪽(onShouldStartLoadWithRequest)이 전화·브라우저로 넘기게 합니다.
    out = out.split(' target="_blank" rel="noopener"').join('');
  }
  return out;
}

/* --- 미니앱 판 --- */
const miniCfg = {
  mode: 'proxy',
  base: 'api/sync',
  family: '',
  flags: { offlineSearch: false, noPrompt: false }
};
const miniHtml = build(miniCfg);
if (fs.existsSync(path.dirname(OUT_MINI))) {
  let same = false;
  try { same = fs.readFileSync(OUT_MINI, 'utf8') === miniHtml; } catch (e) { same = false; }
  if (same) console.log('미니앱 판본: 변경 없음(그대로 둡니다).');
  else fs.writeFileSync(OUT_MINI, miniHtml, 'utf8');
} else {
  console.log('mini-app 폴더가 없어 미니앱 판본은 건너뜁니다(빌드 서버).');
}

/* --- APK 판 --- */
const apkCfg = {
  mode: 'direct',
  base: (cfg.base || '') + '/rest/v1/rpc',
  key: cfg.key || '',
  family: cfg.family || '',
  flags: { offlineSearch: true, noPrompt: true }
};
const apkHtml = build(apkCfg, true);
fs.mkdirSync(path.dirname(OUT_APK_HTML), { recursive: true });
fs.writeFileSync(OUT_APK_HTML, apkHtml, 'utf8');

/* --- APK 번들용 TS 모듈 --- */
fs.mkdirSync(path.dirname(OUT_TS), { recursive: true });
fs.writeFileSync(OUT_TS,
  '// 자동 생성 파일 — scripts/build-html.mjs 가 만듭니다. 직접 고치지 마세요.\n' +
  'export const APP_HTML: string = ' + JSON.stringify(apkHtml) + ';\n', 'utf8');

console.log('ok', {
  mini: (miniHtml.length / 1024).toFixed(1) + 'KB',
  apk: (apkHtml.length / 1024).toFixed(1) + 'KB',
  family: apkCfg.family, base: apkCfg.base,
  promptLink: apkHtml.includes('민민에게 이 약 설명 부탁하기'),
  syncEngine: apkHtml.includes('window.BCLSync ='),
  targetBlank: (apkHtml.match(/target="_blank"/g) || []).length
});
