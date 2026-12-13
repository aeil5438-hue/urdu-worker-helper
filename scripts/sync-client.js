/* =========================================================
   가족 동기화 (공용 엔진) · 열·약 수첩
   - localStorage 키 하나하나를 서버의 한 행으로 올립니다.
   - 각 키마다 마지막으로 바뀐 시각(ts)을 남겨 두고, 더 새로운 쪽이 이깁니다.
   - 인터넷이 없으면 _out(보낼 것)에 쌓아 두었다가 이어서 보냅니다.
   - 아래 __BCL_CFG__ 자리에 빌드할 때 설정이 들어갑니다.
   ========================================================= */
(function(){
'use strict';

var CFG = {};
try{ CFG = JSON.parse('__BCL_CFG__'); }catch(e){ CFG = {mode:'proxy', base:'api/sync', family:''}; }
if(!CFG || !CFG.mode) CFG = {mode:'proxy', base:'api/sync', family:''};

var NS = 'bcl:';
var K_META = 'bcl:_meta';
var K_OUT  = 'bcl:_out';
var K_LAST = 'bcl:_last';
var K_CFG  = 'bcl:_cfg';
var K_INFO = 'bcl:_info';
var K_LOK  = 'bcl:_lastok';   /* 마지막으로 맞춘 시각(이 기기) */
var K_FAIL = 'bcl:_fail';     /* 마지막 실패 */
var K_EDITS= 'bcl:_edits';    /* 기록 변경 이력(이 기기에만) */

var MAX_ROW = 900000;      /* 한 행이 이보다 크면 사진 등은 이 기기에만 둡니다 */
var POLL = 20000;

var st = {busy:false, phase:'', lastOk:0, err:'', dirty:false, skipped:0};

function rawGet(k){ try{ var v=localStorage.getItem(k); return v==null?null:JSON.parse(v); }catch(e){ return null; } }
function rawSet(k,v){ try{ localStorage.setItem(k,JSON.stringify(v)); return true; }catch(e){ return false; } }
function rawDel(k){ try{ localStorage.removeItem(k); }catch(e){} }
function jget(k,d){ var v=rawGet(k); return v==null?d:v; }
function jset(k,v){ try{ localStorage.setItem(k,JSON.stringify(v)); }catch(e){} }

/* 저장된 설정(가족 코드 바꾸기 등)을 기본값 위에 덮습니다 */
function loadCfg(){
  var o = jget(K_CFG,null);
  if(o && typeof o==='object'){
    if(o.family) CFG.family = o.family;
    if(o.base) CFG.base = o.base;
    if(o.mode) CFG.mode = o.mode;
    if(o.key) CFG.key = o.key;
  }
  return CFG;
}
loadCfg();

window.BCL_FLAGS = CFG.flags || {};

var meta = jget(K_META, {}) || {};
var out  = jget(K_OUT, {})  || {};
var last = jget(K_LAST, 0)  || 0;

function saveMeta(){ jset(K_META, meta); }
function saveOut(){ jset(K_OUT, out); }
function saveLast(){ jset(K_LAST, last); }

/* ---------------- 상태 표시 ---------------- */
function ago(ms){
  if(!ms) return '아직';
  var d = Math.max(0, Date.now()-ms);
  if(d < 60000) return '방금';
  if(d < 3600000) return Math.floor(d/60000)+'분 전';
  if(d < 86400000) return Math.floor(d/3600000)+'시간 전';
  return Math.floor(d/86400000)+'일 전';
}
function pendingCount(){ return Object.keys(out).length; }
function hasFamily(){ return CFG.mode === 'direct' ? !!CFG.family : true; }
function stateNow(){
  if(!hasFamily()) return 'nofamily';
  if(st.phase==='busy') return 'busy';
  if(st.err) return 'offline';
  if(st.lastOk || last) return 'ok';
  return 'idle';
}
var TONE = {ok:'var(--mint)', busy:'var(--amber)', offline:'var(--coral)', nofamily:'var(--ink3)', idle:'var(--ink3)'};
function paint(){
  var b = document.getElementById('syncBtn');
  if(!b) return;
  var s = stateNow();
  var dot = b.querySelector('.sdot');
  if(dot) dot.style.background = TONE[s] || 'var(--ink3)';
  var t = document.getElementById('syncTxt');
  if(t){
    if(s==='nofamily') t.textContent = '동기화 꺼짐';
    else if(s==='busy') t.textContent = '맞추는 중';
    else if(s==='offline') t.textContent = '오프라인';
    else t.textContent = '가족 동기화';
  }
  b.setAttribute('data-state', s);
  b.setAttribute('aria-label', '가족 동기화 · '+label(s));
  b.title = label(s);
  if(window.BCLApp && window.BCLApp.syncbar){ try{ window.BCLApp.syncbar(); }catch(e){} }
}
function label(s){
  if(s==='nofamily') return '공유 코드가 없어요';
  if(s==='busy') return '동기화 확인 중';
  if(s==='offline') return '오프라인 · 이어서 보냅니다';
  if(s==='ok') return '연결됨 · ' + ago(st.lastOk || last) + ' 맞춤';
  return '연결 대기';
}

/* ---------------- 서버 통신 ---------------- */
function http(url, method, body){
  var h = {};
  if(CFG.mode==='direct'){
    h['apikey'] = CFG.key;
    h['Authorization'] = 'Bearer ' + CFG.key;
  }
  if(body) h['Content-Type'] = 'application/json';
  return fetch(url, {
    method: method,
    headers: h,
    body: body ? JSON.stringify(body) : undefined,
    cache: 'no-store'
  }).then(function(r){
    if(!r.ok) throw new Error('HTTP ' + r.status);
    return r.text();
  }).then(function(t){ return t ? JSON.parse(t) : null; });
}
function doPull(){
  var since = last | 0;
  if(CFG.mode==='direct'){
    return http(CFG.base + '/bcl_pull', 'POST', {p_code:CFG.family, p_since:since})
      .then(function(d){ return d || []; });
  }
  return http(CFG.base + '?since=' + since + (CFG.family ? '&code=' + encodeURIComponent(CFG.family) : ''), 'GET')
    .then(function(d){ return (d && d.rows) || []; });
}
function doPush(){
  var keys = Object.keys(out);
  if(!keys.length) return Promise.resolve();
  var rows = [], drop = [];
  for(var i=0;i<keys.length;i++){
    var k = keys[i];
    var v = rawGet(NS + k);
    var row = {k:k, ts:out[k], v:(v===null?null:v), del:(v===null)};
    if(JSON.stringify(row).length > MAX_ROW){ drop.push(k); continue; }
    rows.push(row);
  }
  if(drop.length){
    for(var j=0;j<drop.length;j++) delete out[drop[j]];
    saveOut(); st.skipped += drop.length;
  }
  if(!rows.length) return Promise.resolve();
  var url = CFG.mode==='direct' ? (CFG.base + '/bcl_push') : CFG.base;
  var body = CFG.mode==='direct' ? {p_code:CFG.family, p_rows:rows} : {code:CFG.family, rows:rows};
  return http(url, 'POST', body).then(function(){
    for(var n=0;n<rows.length;n++){
      if(out[rows[n].k] === rows[n].ts) delete out[rows[n].k];
    }
    saveOut();
  });
}
/* 두 기기가 각자 '연우'를 만들었을 때처럼 같은 아기가 두 벌 생기면
   가장 먼저 만든 하나만 남기고, 그 아기로 기록들을 옮겨 붙입니다. */
function mergeKids(){
  var kids = [], i, k;
  for(i=0;i<localStorage.length;i++){
    k = localStorage.key(i);
    if(k && k.indexOf(NS+'child:')===0){
      var o = rawGet(k);
      if(o && typeof o==='object'){
        o._k = k.slice(NS.length);
        o._id = o._k.slice(6);
        kids.push(o);
      }
    }
  }
  if(kids.length < 2) return false;
  var groups = {};
  for(i=0;i<kids.length;i++){
    var g = String(kids[i].name||'').trim().toLowerCase() + '|' + String(kids[i].birth||'');
    (groups[g] = groups[g] || []).push(kids[i]);
  }
  var changed = false;
  for(var key in groups){
    if(!groups.hasOwnProperty(key)) continue;
    var list = groups[key];
    if(list.length < 2) continue;
    list.sort(function(a,b){ return (a.created||0)-(b.created||0); });
    var keep = list[0]._id;
    for(i=1;i<list.length;i++){
      var drop = list[i]._id;
      /* 이 아기로 저장된 기록들을 남는 아기로 옮깁니다 */
      var moved = [];
      for(var j=0;j<localStorage.length;j++){
        var kk = localStorage.key(j);
        if(!kk || kk.indexOf(NS)!==0 || kk.indexOf(NS+'_')===0) continue;
        if(kk.indexOf(NS+'child:')===0) continue;
        var vv = rawGet(kk);
        if(vv && typeof vv==='object' && vv.child === drop){
          vv.child = keep;
          moved.push([kk.slice(NS.length), vv]);
        }
      }
      for(var m=0;m<moved.length;m++){
        var ts = Date.now() + m;
        rawSet(NS+moved[m][0], moved[m][1]);
        meta[moved[m][0]] = ts; out[moved[m][0]] = ts;
        changed = true;
      }
      var cur = rawGet(NS+'current');
      if(cur === drop){
        var ct = Date.now();
        rawSet(NS+'current', keep); meta['current'] = ct; out['current'] = ct;
        changed = true;
      }
      var dt = Date.now();
      rawDel(NS+'child:'+drop);
      meta['child:'+drop] = dt; out['child:'+drop] = dt;
      changed = true;
    }
  }
  if(changed){ saveMeta(); saveOut(); }
  return changed;
}

function apply(rows){
  var changed = false;
  for(var i=0;i<rows.length;i++){
    var r = rows[i] || {};
    var k = String(r.k || '');
    if(!k || k.charAt(0)==='_') continue;
    var ts = +r.ts || 0;
    if(ts > last) last = ts;
    if(ts <= (meta[k] || 0)) continue;
    if(r.del) rawDel(NS + k); else rawSet(NS + k, r.v);
    meta[k] = ts;
    if(jget('_greeted',false)) elog(r.del ? 'sync-del' : 'sync', k, r.v, r.del);
    if(out[k] && ts >= out[k]) delete out[k];
    changed = true;
  }
  if(mergeKids()) changed = true;
  saveMeta(); saveOut(); saveLast();
  if(changed && window.BCLApp && window.BCLApp.refresh){
    try{ window.BCLApp.refresh(); }catch(e){}
  }
  return changed;
}

var timer = null;
function schedule(ms){
  if(timer) clearTimeout(timer);
  timer = setTimeout(function(){ timer=null; sync(); }, ms || 1500);
}
function sync(){
  if(st.busy) return;
  if(!hasFamily()){ paint(); return; }
  if(!navigator.onLine) { st.err='offline'; paint(); return; }
  st.busy = true; st.phase = 'busy'; paint();
  doPull().then(function(rows){
    apply(rows || []);
    return doPush();
  }).then(function(){
    st.lastOk = Date.now(); st.err=''; st.phase='';
    saveLast();
    try{ jset(K_LOK, st.lastOk); rawDel(K_FAIL); }catch(e2){}
    if(!st.greeted){
      st.greeted = true;
      if(!jget('_greeted', false) && window.BCLApp && window.BCLApp.toast){
        jset('_greeted', true);
        try{ window.BCLApp.toast('가족 동기화 켜짐 · 아내분 폰과 기록을 맞춰요'); }catch(e){}
      }
    }
  }).catch(function(e){
    st.err = (e && e.message) || 'error'; st.phase='';
    try{ jset(K_FAIL, {t:Date.now(), msg:String(st.err)}); }catch(e2){}
  }).then(function(){
    st.busy = false; paint();
  });
}

/* ---------------- 앱 저장소 갈고리 ---------------- */
function note(k, isDel){
  if(!k || k.charAt(0)==='_') return;
  var ts = Date.now();
  meta[k] = ts; out[k] = ts;
  saveMeta(); saveOut();
  if(!st.phase) st.phase = '';
  paint();
  schedule(1200);
}

/* ---------------- 동기화 화면 ---------------- */
function esc(s){ return String(s==null?'':s).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];}); }
function copyText(txt, done){
  var ta = document.createElement('textarea');
  ta.value = txt; ta.style.position='fixed'; ta.style.left='-9999px'; ta.style.top='0';
  document.body.appendChild(ta); ta.focus(); ta.select();
  var ok = false;
  try{ ok = document.execCommand('copy'); }catch(e){ ok = false; }
  document.body.removeChild(ta);
  if(ok && done) done();
}
function openInfo(){
  var s = stateNow();
  var code = CFG.family || '';
  var p = pendingCount();
  var direct = CFG.mode === 'direct';
  var body = '<div class="stack">'
    + '<div class="note" style="font-size:11px"><span>'+(s==='ok'?'🟢':'🟡')+'</span><span><b>'+esc(label(s))+'</b>'
      + (p?' · 아직 못 보낸 기록 '+p+'개':'')
      + (st.err?' · '+esc(st.err):'')
      + '</span></div>'
    + (direct ? '' : '<div class="note" style="font-size:10.5px"><span>👨‍👩‍👧</span><span>이 화면의 기록은 <b>아내분 폰의 열·약 수첩 앱</b>과 자동으로 맞춰져요. 따로 코드를 넣지 않아도 됩니다.</span></div>')
    + (direct ? '<div class="field"><label>가족 코드 (두 분이 같은 코드를 씁니다)</label>'
      + '<div style="display:flex;gap:6px;align-items:stretch">'
      + '<input id="famCode" value="'+esc(code)+'" autocomplete="off" spellcheck="false" style="flex:1;min-width:0;font-family:JetBrains Mono,monospace;letter-spacing:.5px">'
      + '<button class="btn" data-bcl="copy">복사</button></div></div>' : '')
    + (direct ? '<div class="note" style="font-size:10.5px"><span>💡</span><span>같은 코드를 넣은 폰끼리 기록이 자동으로 맞춰져요. 아내분 폰 앱에도 이 코드를 넣어 주세요. 코드를 바꾸면 그 코드를 쓰는 기기와만 동기화됩니다.</span></div>' : '')
    + '<div class="note" style="font-size:10.5px"><span>🔒</span><span>체온·약·병원 기록은 가족 기기끼리만 오갑니다. 코드는 가족에게만 알려 주세요.</span></div>'
    + '<div style="display:flex;gap:6px;flex-wrap:wrap">'
      + '<button class="btn primary" data-bcl="sync">지금 동기화</button>'
      + (direct ? '<button class="btn" data-bcl="save">코드 저장</button>' : '')
      + '</div>'
    + '</div>';
  window.BCLApp.openSheet('🔄 가족 동기화', body, '<button class="btn" data-act="closeSheet">닫기</button>');
}
function onInfoClick(e){
  var el = e.target.closest ? e.target.closest('[data-bcl]') : null;
  if(!el) return;
  var act = el.getAttribute('data-bcl');
  if(act==='copy'){
    var inp = document.getElementById('famCode');
    copyText((inp && inp.value) || CFG.family || '', function(){
      window.BCLApp.toast('가족 코드를 복사했어요');
    });
    return;
  }
  if(act==='sync'){
    st.err=''; sync();
    window.BCLApp.toast('동기화를 확인하고 있어요');
    return;
  }
  if(act==='save' && CFG.mode==='direct'){
    var v = String((document.getElementById('famCode')||{}).value || '').trim();
    if(v.length < 6){ window.BCLApp.toast('코드가 너무 짧아요'); return; }
    CFG.family = v;
    var o = jget(K_CFG,{}) || {}; o.family = v; jset(K_CFG,o);
    last = 0; saveLast();
    window.BCLApp.closeSheet();
    window.BCLApp.toast('가족 코드를 저장했어요');
    sync();
    paint();
  }
}

/* ---------------- 시작 ---------------- */
/* 동기화를 켜기 전에 이 폰에 이미 쌓여 있던 기록도 한 번 올려 줍니다. */
function bootstrap(){
  if(jget(NS+'_seeded', false)) return false;
  var keys = [], i;
  for(i=0;i<localStorage.length;i++){
    var k = localStorage.key(i);
    if(!k || k.indexOf(NS)!==0) continue;
    var short = k.slice(NS.length);
    if(!short || short.charAt(0)==='_' || short==='current') continue;
    keys.push(short);
  }
  if(!keys.length){ jset(NS+'_seeded', true); return false; }
  var base = Date.now();
  for(i=0;i<keys.length;i++){
    if(meta[keys[i]]) continue;          /* 이미 동기화된 키는 그대로 */
    var ts = base + i;
    meta[keys[i]] = ts; out[keys[i]] = ts;
  }
  saveMeta(); saveOut(); jset(NS+'_seeded', true);
  return true;
}

function start(){
  bootstrap();
  var btn = document.getElementById('syncBtn');
  if(btn) btn.addEventListener('click', function(e){ e.preventDefault(); e.stopPropagation(); openInfo(); });
  document.addEventListener('click', onInfoClick, true);
  window.addEventListener('online', function(){ st.err=''; sync(); });
  window.addEventListener('offline', function(){ st.err='offline'; paint(); });
  document.addEventListener('visibilitychange', function(){ if(!document.hidden) sync(); });
  paint();
  if(!hasFamily()) return;
  setTimeout(sync, 700);
  setInterval(function(){ if(!document.hidden) sync(); }, POLL);
}


/* ---------------- 마지막 동기화 · 실패 · 변경 이력 ---------------- */
function lastOkAt(){ return st.lastOk || jget(K_LOK,0) || 0; }
function failAt(){ var f=jget(K_FAIL,null); return (f && f.t) ? f.t : 0; }
function snap(k,v){
  if(!v || typeof v!=='object') return null;
  var p=String(k).split(':')[0], o={};
  if(p==='dose'){o.drug=v.drug;o.ml=v.ml;o.t=v.t;}
  else if(p==='temp'){o.c=v.c;o.t=v.t;}
  else if(p==='care'){o.k=v.k;o.amt=v.amt;o.level=v.level;o.t=v.t;}
  else if(p==='med'){o.name=v.name;o.dose=v.dose;}
  else if(p==='medlog'){o.slots=v.slots;}
  else if(p==='visit'){o.place=v.place;o.date=v.date;}
  else if(p==='claim'){o.place=v.place;o.amount=v.amount;o.date=v.date;}
  else if(p==='vax'){o.done=v.done;o.date=v.date;}
  else if(p==='chk'){o.done=v.done;o.date=v.date;}
  else if(p==='growth'){o.kg=v.kg;o.cm=v.cm;o.date=v.date;}
  else if(p==='photo'){o.kind=v.kind;}
  else if(p==='supply'){o.done=v.done;}
  else if(p==='photoNote'){o.title=v.title;}
  return o;
}
function elog(act,k,v,del){
  k=String(k||'');
  if(!k) return;
  if(k==='current' || k==='photoIndex' || k==='_greeted') return;
  try{
    var list=jget(K_EDITS,[]);
    if(!Array.isArray(list)) list=[];
    list.unshift({t:Date.now(), act:act, k:k, del:!!del, s:snap(k,v)});
    jset(K_EDITS, list.slice(0,40));
  }catch(e){}
}

window.BCLSync = {
  start: start,
  sync: sync,
  note: note,
  info: openInfo,
  cfg: function(){ return CFG; },
  state: stateNow,
  pending: pendingCount,
  lastOk: lastOkAt,
  fail: failAt,
  edits: function(){ var l=jget(K_EDITS,[]); return Array.isArray(l) ? l : []; },
  logEdit: elog
};
})();