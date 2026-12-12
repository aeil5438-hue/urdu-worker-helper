/**
 * 열·약 수첩 HTML 빌더
 *  base.index.html(원본) → 두 가지 판본을 만듭니다.
 *   1) 미니앱 판  : mini-apps/baby-care-log/index.html   (동기화는 app.py 프록시 api/sync 경유)
 *   2) APK 판     : assets/source/app.html + src/appHtml.ts (Supabase 직접 호출)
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
let html = fs.readFileSync(BASE, 'utf8');
const syncJs = fs.readFileSync(SYNC_JS, 'utf8');

let n = 0;
function rep(from, to, label) {
  const i = html.indexOf(from);
  if (i < 0) throw new Error('anchor not found: ' + label);
  if (html.indexOf(from, i + 1) >= 0) throw new Error('anchor duplicated: ' + label);
  html = html.slice(0, i) + to + html.slice(i + from.length);
  n++;
}

/* 1) CSS — 동기화 배지 */
rep('</style>', `
/* ---------- 가족 동기화 배지 ---------- */
.syncp{display:inline-flex;align-items:center;gap:5px;height:30px;padding:0 10px 0 8px;border-radius:999px;
  background:var(--card2);border:1px solid var(--line);color:var(--ink2);font-size:10.5px;font-weight:700;
  letter-spacing:-.2px;white-space:nowrap;flex:none}
.syncp .sdot{width:7px;height:7px;border-radius:50%;background:var(--ink3);flex:none}
.syncp[data-state="ok"] .sdot{background:var(--mint);box-shadow:0 0 6px var(--mint)}
.syncp[data-state="busy"] .sdot{background:var(--amber);box-shadow:0 0 6px var(--amber)}
.syncp[data-state="offline"] .sdot{background:var(--coral)}
.syncp[data-state="ok"]{color:var(--mint-d);border-color:color-mix(in srgb,var(--mint) 35%,var(--line))}
.syncp:active{transform:scale(.97)}
@media (max-width:479px){ .syncp #syncTxt{display:none} .syncp{padding:0 9px;height:29px} }
</style>`, 'css');

/* 2) 헤더 배지 마크업 */
rep('<button class="mode" id="modeBtn"',
  `<button class="syncp" id="syncBtn" data-state="idle" type="button" aria-label="가족 동기화">
        <span class="sdot" aria-hidden="true"></span><span id="syncTxt">가족 동기화</span>
      </button>
      <button class="mode" id="modeBtn"`, 'header pill');

/* 3) 저장 갈고리 */
rep(`function lsSet(k,v){
  try{localStorage.setItem(NS+k,JSON.stringify(v));return true;}
  catch(e){toast('저장 공간이 부족해요');return false;}
}
function lsDel(k){try{localStorage.removeItem(NS+k);}catch(e){}}`,
  `function lsSet(k,v){
  try{localStorage.setItem(NS+k,JSON.stringify(v));}catch(e){toast('저장 공간이 부족해요');return false;}
  if(window.BCLSync)window.BCLSync.note(k,false);
  return true;
}
function lsDel(k){
  try{localStorage.removeItem(NS+k);}catch(e){}
  if(window.BCLSync)window.BCLSync.note(k,true);
}`, 'storage hooks');

/* 4) 오프라인(앱)에서 약 이름 검색은 내장 사전만 */
rep(`  var url='api/drug-info?q='+encodeURIComponent(q);`,
  `  if(window.BCL_FLAGS&&window.BCL_FLAGS.offlineSearch){
    var loc0=drugDictSearch(q);
    S.drugBusy=false;S.drugRes=null;
    S.drugErr=loc0.length?'':'이 앱에는 소아과 다빈도 약 12종 설명이 들어 있어요. 목록에 없으면 약봉투에 적힌 이름을 아래에 직접 적어 두세요.';
    paintDrugRes();return;
  }
  var url='api/drug-info?q='+encodeURIComponent(q);`, 'offline drug search');

/* 5) prompt: 링크 — 앱에서는 내장 약 검색으로 */
rep(`  body+='<a class="btn primary block" href="'+esc(photoNotePrompt(p))+'" style="text-decoration:none">🤖 민민에게 이 약 설명 부탁하기</a>';`,
  `  if(window.BCL_FLAGS&&window.BCL_FLAGS.noPrompt){
    body+='<button class="btn primary block" data-act="noPrompt" data-id="'+esc(id)+'">🔍 이 약, 내장 검색으로 찾기</button>';
  }else{
    body+='<a class="btn primary block" href="'+esc(photoNotePrompt(p))+'" style="text-decoration:none">🤖 민민에게 이 약 설명 부탁하기</a>';
  }`, 'prompt link');

/* 5b) noPrompt 동작 추가 */
rep(`    case 'cancelDelChild':`, `    case 'noPrompt':
      toast('앱에서는 내장 약 검색을 이용해 주세요');
      openDrugSearch(el.dataset.id||null);
      break;
    case 'cancelDelChild':`, 'noPrompt act');

/* 6) 앱 도우미 노출 + 동기화 시작 */
rep(`  render();
  setInterval(tick,1000);
})();`,
  `  render();
  setInterval(tick,1000);
  window.BCLApp={
    render:render,
    refresh:function(){try{render();}catch(e){}},
    openSheet:openSheet, closeSheet:closeSheet, toast:toast, curChild:curChild
  };
  if(window.BCLSync)window.BCLSync.start();
})();`, 'boot hook');

/* 7) 동기화 엔진 삽입 (앱 스크립트보다 먼저) */
const engine = (config) => '<script>\n' + syncJs.replace("'__BCL_CFG__'", JSON.stringify(JSON.stringify(config))) + '</script>\n\n';
rep(`<input type="file" id="photoInput"`, `<!--__BCL_SYNC_ENGINE__-->\n<input type="file" id="photoInput"`, 'engine slot');

function build(config, forApp) {
  const marker = '<!--__BCL_SYNC_ENGINE__-->\n';
  let out = html.replace(marker, engine(config) + marker);
  out = out.replace(marker, '');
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
  fs.writeFileSync(OUT_MINI, miniHtml, 'utf8');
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

console.log('ok', { patches: n, mini: (miniHtml.length / 1024).toFixed(1) + 'KB', apk: (apkHtml.length / 1024).toFixed(1) + 'KB',
  family: apkCfg.family, base: apkCfg.base });
