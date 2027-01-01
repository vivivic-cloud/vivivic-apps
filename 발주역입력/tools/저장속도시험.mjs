// 등록저장이 지난 제품 조각까지 다시 쓰지 않는지(v2.399.0 · 입력폼 v600) — 창고 안 씀. node 발주역입력/tools/저장속도시험.mjs
import assert from 'node:assert/strict'; import fs from 'node:fs'; import vm from 'node:vm';
const 뿌리 = new URL('../../', import.meta.url), 읽 = p => fs.readFileSync(new URL(p, 뿌리), 'utf8');
const 사이 = (s, a, b) => { const i = s.indexOf(a), j = s.indexOf(b, i); assert(i >= 0 && j > i, a); return s.slice(i, j); };
const 표 = 읽('발주역입력/영림원품목등록.js'), 폼 = 읽('영림원외주입력/입력폼.js');

/* 1. 차례잇기 — 늘 커지고, 남길 수 있는 번호는 가장 많이 남김 */
const 잇 = vm.runInThisContext('(() => {' + 사이(표, 'function 차례잇기(', 'function 보내기틀(') + ';return 차례잇기;})()'), U = undefined;
assert.deepEqual(잇([U, U, U]), [0, 1, 2]); assert.deepEqual(잇([]), []); assert.deepEqual(잇([0, 1, 2]), [0, 1, 2]);
assert.deepEqual(잇([U, 0, 1]), [-1, 0, 1]); assert.deepEqual(잇([0, U, 1, U]), [0, 0.5, 1, 2]);
assert.deepEqual(잇([9, 1, 2, 3]), [0, 1, 2, 3], '맨 뒤 줄이 맨 앞으로 = 한 줄만 새 번호');
{ let v = [0, 1]; for(let i = 0; i < 200; i++){ v = 잇([v[0], U, ...v.slice(1)]); assert(v.every((x, j) => !j || x > v[j - 1]), '사이가 다 차도 커짐'); } }
for(let n = 0; n < 500; n++){ const a = Array.from({ length:12 }, () => Math.random() < .3 ? U : Math.floor(Math.random() * 20)), b = 잇(a); assert(b.every((x, j) => Number.isFinite(x) && (!j || x > b[j - 1])), JSON.stringify(a)); }

/* 2. 결과 견줌 — 칸 차례 무관, 값이 다르면 다름 · 등록저장 = 저장한 문서의 줄만 */
const c = vm.createContext({ console });
vm.runInContext(사이(폼, 'function bdMineMap(', 'function yinFlowRows(') + 사이(폼, 'function resSame(', 'function bdResOf(') + 사이(폼, 'function yinResSync(){', 'var yinDraw=') + 사이(폼, 'function 미룸(', 'function bdRedraw(') + `
  var window={},머리없음=false,BYKEY={items:{title:'품목'}};
  var db={pubSet:1},YIN_ST={},WERR={},씀=[],data={items:[]},YIN_SRC='영림원품목등록',YIN=[{id:'품목',key:'items'}],D={'결과':{}};
  function yinDoc(){return D;}function mixRows(){return data.items.map(function(d){return {'열쇠':d.k};});}
  function bdOld(){return 0;}
  function bdResOf(d){return {'상태':d.s,'이유':'','때':d.t};}function nwPub(id,D,p){씀=씀.concat(p);return Promise.resolve();}`, c);
const 돌 = (옛, 줄, 만) => { c.옛 = 옛; c.줄 = 줄; c.만 = 만; return vm.runInContext(`씀=[];YIN_ST={};D={'결과':옛};data.items=줄.map(function(d){return Object.assign({bd:{'출처':YIN_SRC,'열쇠':d.k}},d);});RES_ONLY=만;yinResSync();RES_ONLY=null;씀.map(function(x){return x[0][1];}).join()`, c); };
const 줄 = [{ id:'1', k:'가', s:'완료', t:'t1' }, { id:'2', k:'나', s:'대기', t:'t2' }], 가 = { 때:'t1', 이유:'', 상태:'완료' };
assert.equal(돌({ 가 }, 줄, null), '나', '칸 차례만 다름 = 안 씀');
assert.equal(돌({ 가:{ ...가, 때:'t0' } }, 줄, null), '가,나'); assert.equal(돌({ 가:{ ...가, 때:'t0' } }, 줄, { 2:1 }), '나', '방금 저장한 줄만');
/* v621 화면을 여는 것만으로는 안 씀 · 이 창에서 저장한 뒤 = 전과 같음 · 머리없음(등록저장) = 늘 씀 */
const 문 = 됨 => { const 둔 = []; c.window.맞춤단추 = { 됨:() => 됨, 두기:k => 둔.push(k), 빼기:() => {} }; const 쓴 = 돌({ 가 }, 줄, null); return [쓴, 둔.length]; };
assert.deepEqual(문(false), ['', 1], '열기만 = 안 씀'); assert.deepEqual(문(true), ['나', 0]); vm.runInContext('머리없음=true', c); assert.deepEqual(문(false), ['나', 0]); vm.runInContext('머리없음=false;window={}', c);

/* 3. 보낸 묶음 수(v2.417.0 · 입력폼 v602) — 저장소는 묶음을 한 줄로 세워 처리하므로 묶음 수 = 걸리는 때. 아래 한도를 넘으면 다시 느려진 것 */
const 가짜 = (못 = () => null) => { const S = { 묶:[], 낱:[] }, 써 = (모, 문) => { const e = 못(모, 문); if(e) throw e; };
  return { S, doc:(db, ...p) => p.join('/'), getDoc:async () => ({ exists:() => false }), deleteField:() => null, FieldPath:function(...a){ this.a = a; },
    setDoc:async p => { 써('낱', [p]); S.낱.push(p); }, updateDoc:async p => { 써('낱', [p]); S.낱.push(p); }, runTransaction:async () => { throw new Error('새 문서만 있는데 트랜잭션'); },
    writeBatch:() => { const m = [], b = { set:p => (m.push(p), b), update:p => (m.push(p), b), delete:() => b, commit:async () => { 써('묶', m); S.묶.push(m); } }; return b; } }; };
const 폼창고 = (F, n, 더 = {}) => { const c = vm.createContext({ F, console, 문서들:Array.from({ length:n }, (_, i) => ({ c:'erp_boms', id:'n' + i, nw:true, doc:Object.assign({ code:'P' + i, bd:{ 열쇠:'P' + i } }, 더) })) });
  vm.runInContext('var SPL={};function spCut(){}function spPid(){}function erpGuard(){return null;}' + 사이(폼, 'function spWrap(', 'function connectDb('), c);
  const 묶음 = 폼.match(/return bdCurWhy\(q\.map[^\n]*\},null,(\d+)\)/); assert(묶음, 'rcvAll 묶음 크기');
  return vm.runInContext(`spWrap({},F,{},function(){}).batchPut(문서들,function(){return '';},null,${묶음[1]})`, c); };
{ const F = 가짜(); assert.equal((await 폼창고(F, 2191)).length, 2191); assert(F.S.묶.length <= 10, '문서 2,191개 = 묶음 10개 안쪽, 지금 ' + F.S.묶.length); assert(F.S.묶.every(m => m.length <= 500), '한 묶음 500건');
  assert.equal(new Set(F.S.묶.flat()).size, 2191, '빠짐·겹침 없음'); }
{ const F = 가짜(); await 폼창고(F, 300, { rows:Array.from({ length:60 }, () => ({ 이름:'가'.repeat(40) })) }); assert(F.S.묶.length > 1, '무거운 문서 = 요청 한도 앞에서 나눔'); }
{ const F = 가짜((모, m) => m.length > 100 ? new Error('Transaction too big. Decrease transaction size.') : null); assert.equal((await 폼창고(F, 1000)).length, 1000); assert.equal(F.S.묶.flat().length, 1000, '크다고 거절 = 반으로 나눠 다시, 겹침 없음'); }
{ let n = 0; const F = 가짜(() => ++n === 2 ? new Error('끊김') : null); await assert.rejects(폼창고(F, 1200), e => e.message === '끊김' && e.됨.length === F.S.묶.flat().length && e.됨.length < 1200 && e.됨.length > 0, '중간 실패 = 쓴 문서만 .됨'); }

/* 4. 결과 적기 = 모아서 한꺼번에, 없는 문서 하나가 나머지를 막지 않음 */
const 결과창고 = async 못 => { const F = 가짜(못), c = vm.createContext({ F, fs:{}, 돈ref:p => p, 돈못:(p, 일) => 일 }), 답 = [];
  const o = vm.runInContext('(function(){' + 사이(폼, 'var 칸짝=function', 'var pingAny=') + 'return {' + 사이(폼, 'pubSet:function(path,pairs)', 'readDoc:function') + '};})()', c);
  await new Promise(끝 => { let 남 = 133; const 하나 = v => { 답.push(v); if(!--남) 끝(); }; o.pubSets(Array.from({ length:133 }, (_, i) => ({ p:'조각' + i, a:[[['결과', 'k'], { 상태:'대기' }]], ok:() => 하나(1), no:() => 하나(0) }))); });
  return { S:F.S, 됨:답.filter(Boolean).length }; };
{ const r = await 결과창고(); assert(r.S.묶.length <= 4 && !r.S.낱.length && r.됨 === 133, '조각 133개 = 묶음 4개 안쪽'); }
{ const r = await 결과창고((모, m) => m.includes('조각7') ? new Error('없음') : null), 쓴 = r.S.묶.flat().concat(r.S.낱); assert(r.됨 === 132 && 쓴.length === 132 && new Set(쓴).size === 132, '없는 문서 하나만 못 씀'); }
assert(!/nwPub[\s\S]{0,400}db\.pubSet\(/.test(사이(폼, 'function nwPub(', 'var BD=')), '결과 = resPut 으로 모음');

/* 5. 보내기 = 메뉴마다 묶음 하나(조각 + 머리), 머리는 조각 뒤 */
const 보내기 = async (n, 못) => { const F = 가짜(못), 쓸 = Array.from({ length:n }, (_, i) => ['조각' + i, { 줄:[{ 열쇠:i }] }, {}]);
  await vm.runInNewContext('(async () => {' + 사이(표, 'const 머리쓸 = [', '      return 쓴다') + 'await 쓴다;})()', { ...F, window:{ db:{} }, 보내기자리:['보내기'], 이름:'품목', 새:{}, 지금:'', 쓸, console }); return F.S; };
{ const S = await 보내기(22); assert(S.묶.length === 1 && !S.낱.length && S.묶[0].length === 23 && S.묶[0].at(-1) === '보내기/품목', '조각 22 + 머리 = 한 묶음'); }
{ const S = await 보내기(250); assert(S.묶.length === 3 && S.낱.join() === '보내기/품목', '조각이 많으면 나누고 머리는 맨 끝'); }
{ const S = await 보내기(5, 모 => 모 === '묶' ? new Error('거절') : null); assert(S.낱.length === 6 && S.낱.at(-1) === '보내기/품목', '묶음 거절 = 전처럼 하나씩'); }
{ const S = await 보내기(0); assert(!S.묶.length && S.낱.join() === '보내기/품목'); }

/* 6. 워크센터 셈 = 줄마다 전체를 훑지 않음(글은 전과 같음) */
{ let 읽음 = 0; const 산 = Array.from({ length:3000 }, (_, i) => ({ id:'o' + i, code:'O' + i, proc:'재단', wc:'가', rank:'1', bd:{ 출처:'영림원품목등록', 열쇠:'O' + i }, get status(){ 읽음++; return '완료'; } }));
  const 줄들 = Array.from({ length:400 }, (_, i) => ({ 상태:'보냄', 열쇠:'N' + i, 지문:'f' + i, 제품별공정별워크센터등록:{ 제품번호:'N' + i, 공정:'재단', 워크센터:'가', 우선순위:'1' } }));
  줄들.push({ 상태:'보냄', 열쇠:'N0b', 지문:'x', 제품별공정별워크센터등록:{ 제품번호:'N0', 공정:'재단', 워크센터:'나', 우선순위:'1' } }, { 상태:'보냄', 열쇠:'다른길', 지문:'y', 제품별공정별워크센터등록:{ 제품번호:'O5', 공정:'재단', 워크센터:'가', 우선순위:'1' } }, { 상태:'보냄', 열쇠:'O6b', 지문:'z', 제품별공정별워크센터등록:{ 제품번호:'O6', 공정:'재단', 워크센터:'나', 우선순위:'1' } });
  const c = vm.createContext({ data:{ itemwcs:산 }, D:{ id:'_워크센터_영림원품목등록', 보내기:{ 줄:줄들 } } });
  vm.runInContext(`var BD={docs:[D]},BYKEY={itemwcs:{fields:[]}};function bdTr(v){return String(v==null?'':v).trim();}function isEmpty(v){return bdTr(v)==='';}function scrapCodes(){}function scrapHit(){}function recNeedMiss(){return [];}function normVals(s,v){return v;}function nwFlow(){}function fieldDef(){}function iwCheck(){return '';}
    function verPad(v){return bdTr(v);}function ylwGone(){return false;}function bdOld(){return 0;}` + 사이(폼, 'function mixRows(', '\n') + 사이(폼, 'function iwKey(', 'function iwRankDup(').replace(/function iwDup[\s\S]*?(?=function iwRank\()/, '') + 사이(폼, 'function iwRankDup(', '/* v57') + 사이(폼, 'var IWIN_ID=', 'var iwInDraw=') + 사이(폼, 'function iwInDocOf(', 'var IWIN_RES_BUSY'), c);
  const P = vm.runInContext('iwInPlan()', c); assert.equal(P.go.length, 399); assert.equal(P.have, 1); assert.deepEqual([...P.skip.map(o => o.r.열쇠 + ':' + o.why)], ['N0:중복된 우선순위 (1)이(가) 입력되었습니다.', 'N0b:중복된 우선순위 (1)이(가) 입력되었습니다.', 'O6b:중복된 우선순위 (1)이(가) 입력되었습니다.']);
  assert(읽음 < 3000 * 10, '워크센터 전체 훑기 10번 안쪽, 지금 ' + Math.round(읽음 / 3000)); }
/* 7. 보내기 = 번호·순서만 바뀐 조각은 안 씀, 내용이 바뀐·새 조각만 씀(v2.419.0) */
{ const 고 = (이름, 옛, 새, 뺌 = null) => vm.runInNewContext('(() => {const 같은꼴 = ' + 사이(표, 'const 같은꼴 = ', '\n').slice('const 같은꼴 = '.length) + 사이(표, "칸들 = 이름==='외주계약'", '        .map(([k, v]) => [doc(window.db, ...보내기자리, 이름, ').replace(/^/, 'const ') + ';return 쓸.map(x => x[0]).join();})()', { 이름, 뺌, S:{ 조:new Map(옛) }, 조각:new Map(새) });
  const a = { 열쇠:'a', 품목:{ 가:1, 나:2 } }, a2 = { 품목:{ 나:2, 가:1 }, 열쇠:'a' }, b = { 열쇠:'b' };
  const 옛 = [['그대로', { 줄:[a, b], 차례:[0, 1] }], ['번호', { 줄:[a, b], 차례:[2, 3] }], ['순서', { 줄:[a, b], 차례:[4, 5] }], ['값', { 줄:[a], 차례:[6] }], ['줄빠짐', { 줄:[a, b], 차례:[7, 8] }], ['번호없음', { 줄:[a] }], ['끝남', { 줄:[a], 차례:[9] }]];
  assert.equal(고('BOM', 옛, [['그대로', { 줄:[a2, b], 차례:[0, 1] }], ['번호', { 줄:[a, b], 차례:[-7, 3.5] }], ['순서', { 줄:[b, a], 차례:[4, 5] }], ['값', { 줄:[{ ...a, 품목:{ 가:9, 나:2 } }], 차례:[6] }], ['줄빠짐', { 줄:[a], 차례:[7] }], ['번호없음', { 줄:[a], 차례:[8] }], ['끝남', { 줄:[b], 차례:[9] }], ['새것', { 줄:[a], 차례:[10] }]], new Set(['끝남'])), '값,줄빠짐,번호없음,새것');
  const 선 = (단가, i) => ({ 열쇠:'가공처', 줄:{ 외주단가:단가 }, i });
  assert.equal(고('외주계약', [['번호', { 선:[선('1', 0), 선('2', 1)] }], ['단가', { 선:[선('1', 2)] }]], [['번호', { 선:[선('2', 9), 선('1', -4)] }], ['단가', { 선:[선('3', 2)] }], ['새것', { 선:[선('1', 5)] }]]), '단가,새것'); }
console.log('저장속도시험 통과');
