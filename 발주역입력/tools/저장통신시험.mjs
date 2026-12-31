// 12-25 저장·통신 문제 1~5번 시험 — 가짜 창고만 씀(네트워크 없음). node 발주역입력/tools/저장통신시험.mjs
import assert from 'node:assert/strict'; import fs from 'node:fs'; import vm from 'node:vm';
const 뿌리 = new URL('../../', import.meta.url), 읽 = p => fs.readFileSync(new URL(p, 뿌리), 'utf8');
const 사이 = (s, a, b) => { const i = s.indexOf(a), j = s.indexOf(b, i); assert(i >= 0 && j > i, a); return s.slice(i, j); };
const 잠 = ms => new Promise(r => setTimeout(r, ms));

/* 가짜 창고 — 트랜잭션 = 읽은 문서가 그 사이 바뀌면 다시 돎 */
const 짓 = () => { const D = new Map(), V = new Map(), 훅 = { 읽은뒤:null, 못:null }, 지금 = p => ({ id:p.split('/').pop(), exists:() => D.has(p), data:() => structuredClone(D.get(p)) });
  const 넣 = (p, x) => { D.set(p, x); V.set(p, (V.get(p) || 0) + 1); }, 지 = Symbol('지움');
  const 고 = (p, o) => { assert(D.has(p), '없는 문서 고침'); const x = Object.assign({}, D.get(p), o); for(const k in x) if(x[k] === 지) delete x[k]; 넣(p, x); };
  const 쓴 = w => { if(훅.못) throw Object.assign(new Error('막힘'), { code:훅.못 }); w.forEach(f => f()); };
  const 모 = w => ({ set:(p, x) => { w.push(() => 넣(p, structuredClone(x))); }, update:(p, o) => { w.push(() => 고(p, o)); }, delete:p => { w.push(() => { D.delete(p); V.set(p, (V.get(p) || 0) + 1); }); } });
  const F = { doc:(_, c, id) => c + '/' + id, collection:(_, c) => c, documentId:() => '#', where:(k, op, v) => ({ k, op, v }), query:(c, w) => ({ c, w }), deleteField:() => 지,
    getDoc:async p => 지금(p), getDocs:async ({ c, w }) => { const docs = [...D.keys()].filter(p => p.startsWith(c + '/')).map(지금).filter(d => w.k === '#' ? w.v.includes(d.id) : d.data()[w.k] === w.v); if(훅.훑은뒤){ const f = 훅.훑은뒤; 훅.훑은뒤 = null; f(); } return { docs }; },
    writeBatch:() => { const w = []; return Object.assign(모(w), { commit:async () => { await 잠(1); 쓴(w); } }); },
    runTransaction:async (_, f) => { for(;;){ const 본 = new Map(), w = [], r = await f(Object.assign(모(w), { get:async p => { 본.set(p, V.get(p) || 0); return 지금(p); } })); if(훅.읽은뒤){ const h = 훅.읽은뒤; 훅.읽은뒤 = null; h(); } if([...본].some(([p, v]) => (V.get(p) || 0) !== v)) continue; 쓴(w); return r; } } };
  return { D, 넣, 훅, F }; };

/* 1. 해제 — 시작된 건이 있으면 지우지 않고 까닭 */
const 등 = 사이(읽('발주역입력/영림원품목등록_등록저장.js'), '  async function 묶음지움(', "  document.addEventListener('click', e => { const b = e.target.closest");
const 해 = async (꾸밈, 문서들) => { const S = 짓(), 알 = [], 기 = []; for(const [p, x] of 문서들) S.넣(p, x);
  const 만든 = {}; for(const [p, x] of 문서들) if(!x.__part){ const [c, id] = p.split('/'); (만든[c.slice(4)] ||= []).push(id); }
  const c = vm.createContext({ F:S.F, fs:{}, window:{}, console:{ warn(){} }, confirm:() => true, alert:t => 알.push(t), 기록:{ 기존:{ 만든 }, 조혼:null }, 공통컬:[], 만든수:() => 1, 앞칸:() => ({}), 다른:() => '조혼', 도는중:'', 도는흐:'',
    시작:async () => true, 시작확인:async () => true, 시작놓기:async () => {}, 폼:async () => {}, 상태갱신:async () => {}, 등록저장칠(){}, 중계(){}, 기록쓰기:async (h, o) => { 기.push(o); } });
  vm.runInContext(등 + ';globalThis.해제=해제', c); 꾸밈(S); await c.해제('기존'); return { S, 알, 기 }; };
const 셋 = () => [['erp_items/a', { status:'대기', name:'가' }], ['erp_boms/b', { status:'대기', name:'나' }], ['erp_contracts/k', { status:'대기', __parts:['c0'] }], ['erp_contracts/k~c0', { __part:1, head:'k' }], ['erp_contracts/k~c9', { __part:1, head:'k' }]];
{ const r = await 해(() => {}, 셋()); assert.equal(r.S.D.size, 0, '모두 대기 = 조각까지 다 지움'); assert.equal(r.알.length, 0); assert.equal(r.기[0].상태, '해제'); }
{ const r = await 해(S => S.넣('erp_boms/b', { status:'진행중', name:'나' }), 셋()); assert.equal(r.S.D.size, 5, '이미 시작 = 하나도 안 지움'); assert.match(r.알[0], /진행중.*나[\s\S]*아무것도 지우지 않았습니다/); assert.equal(r.기.length, 0); }
{ const r = await 해(S => { S.훅.읽은뒤 = () => S.넣('erp_boms/b', { status:'진행중', name:'나' }); }, 셋()); assert.equal(r.S.D.size, 5, '지우는 바로 그 순간 시작돼도 안 지움'); assert.match(r.알[0], /진행중/); }
{ const r = await 해(S => { S.훅.못 = 'permission-denied'; }, 셋()); assert.equal(r.S.D.size, 5); assert.match(r.알[0], /삭제 권한 없음/); }

/* 2. 등록저장 고쳐 쓰기 — 진행중 된 건을 대기로 안 되돌림 */
const 폼 = 읽('영림원외주입력/입력폼.js'), 나눔 = 사이(폼, 'var SPL={', 'function connectDb(){'), 왜글 = 사이(폼, 'function bdCurWhy(', 'function bdRun(');
const 쓰 = async (꾸밈, 목) => { const S = 짓(); S.넣('erp_items/a', { status:'대기', v:1 }); S.넣('erp_contracts/k', { status:'오류', __parts:['c0', 'c1'], __n:1 }); S.넣('erp_contracts/k~c0', { __part:1, head:'k', key:'c0', rows:[{ pcode:'옛' }], i:[0] }); S.넣('erp_contracts/k~c1', { __part:1, head:'k', key:'c1', rows:[], i:[] });
  const c = vm.createContext({ F:S.F, Promise, console, erpGuard:() => null, BYKEY:{ items:{ title:'품목등록' }, contracts:{ title:'외주계약등록' } }, bdLab:() => '가', hasEdit:() => false });
  vm.runInContext(나눔 + 왜글 + ';globalThis.api=spWrap({collection:function(){},watch:0,updateAll:0,range:0},F,{},function(){});', c); 꾸밈(S);
  const items = 목.map(x => ({ k:x.c.slice(4), id:x.id, nw:x.nw, x:{ e:{} } })), 끝 = [];
  let 오류 = ''; await c.api.batchPut(목, (cur, ix) => c.bdCurWhy(ix ? ix.map(i => items[i]) : items, cur), ix => { 끝.push(...ix); }).catch(e => { 오류 = e.message; }); return { S, 오류, 끝 }; };
const 목 = () => [{ c:'erp_items', id:'n', nw:true, doc:{ status:'대기', v:9 } }, { c:'erp_items', id:'a', nw:false, doc:{ status:'대기', v:2 } }, { c:'erp_contracts', id:'k', nw:false, doc:{ status:'대기', rows:[{ pcode:'새' }] } }];
{ const { S, 오류, 끝 } = await 쓰(() => {}, 목()); assert.equal(오류, ''); assert.deepEqual(끝, [0, 1, 2]); assert.equal(S.D.get('erp_items/a').v, 2); assert.equal(S.D.get('erp_items/n').v, 9);
  assert.deepEqual([...S.D.get('erp_contracts/k').__parts], ['c0']); assert.equal(S.D.get('erp_contracts/k~c0').rows[0].pcode, '새'); assert(!S.D.has('erp_contracts/k~c1'), '남은 조각 지움'); }
{ const { S, 오류, 끝 } = await 쓰(S => { S.훅.읽은뒤 = () => S.넣('erp_items/a', { status:'진행중', v:1 }); }, 목()); assert.match(오류, /처리하기 시작/); assert.equal(S.D.get('erp_items/a').status, '진행중', '대기로 안 되돌림'); assert(!S.D.has('erp_items/n')); assert.equal(끝.length, 0); }

/* 3. 손 값을 못 읽으면 등록저장 막음 → 다시 읽히면 풀림 */
const 품 = 읽('발주역입력/영림원품목등록.js');
{ const 듣 = []; let 끊음 = 0; const c = vm.createContext({ console, 조혼입력:{}, setTimeout:f => { c.다시 = f; return 1; }, clearTimeout(){}, 폼상태(t){ c.글 = t; }, 입력모음(){}, window:{ fbRead:{ collection(){}, onSnapshot:(q, 넘, 못) => { 듣.push({ 넘, 못 }); return () => 끊음++; } } }, 받음끝:true, 공정쓸만:() => true, 폼상태쓸만:() => c.폼읽음 !== false, 보내기준비:() => true, 다시칠틀:0, 흐름틀:0 });
  vm.runInContext(사이(품, "let 입력못 = ''", 'function 입력지도(){').replace(/^const 입력자리.*$/m, '') + ';var 입력자리=[];' + 사이(품, 'function 입력나눔구독(){', 'function 입력옮기기(){') + 사이(품, 'window.등록계산끝 =', '\n\n') .split('\n').slice(0, 2).join('\n') + ';globalThis.구독=입력나눔구독;', c);
  const 끝 = () => c.window.등록계산끝(), 답 = { docs:[], docChanges:() => [] };
  c.구독(); assert.equal(끝(), false, '손 값 오기 전 = 막힘'); assert.match(c.window.등록못읽음(), /손으로 고친 값/); 듣[0].넘(답); assert.equal(끝(), true); 듣[0].못({ code:'unavailable' }); assert.equal(끝(), false, '끊기면 막힘'); assert.match(c.글, /읽지 못했습니다/);
  c.다시(); assert.equal(끊음, 1, '옛 듣기는 끊음'); 듣[1].넘(답); assert.equal(끝(), true, '다시 읽으면 풀림'); assert.equal(c.글, '');
  c.폼읽음 = false; assert.equal(끝(), false, '입력폼 상태를 못 읽으면 막힘'); assert.match(c.window.등록못읽음(), /입력폼 상태/); c.폼읽음 = true; assert.equal(끝(), true); }
assert(사이(품, 'async function 보내기다쓰기(', '보내기허락 = true').includes("if(!입력쓸만()) return ['손으로 고친 값 못 읽음']"));

/* 4. 조혼 칸 저장 실패 = 빨강 · 띠 · 닫기 경고 셈 */
{ let 실패 = true; const c = vm.createContext({ Object, Set, Map, Promise, Date, String, 조혼원:[{ 열쇠:'p', 값:{} }], 품목칸:['투입수량'], 조혼덧:[], 조혼벌칸:[], 조혼제:() => false, 조혼키:k => k, 조혼모:() => 'M', 조혼줄키:() => 'K', 열쇠:(p, k) => p + '\t' + k, 못저장:new Map(), 못칠(){}, 폼상태(){}, 큰알림(t){ c.띠 = t; }, 캐시비움(){}, 칸칠(){}, 연동칠(){},
    window:{ db:{}, fbRead:{ doc(){}, deleteField(){}, setDoc:async () => { if(실패) throw { code:'permission-denied' }; }, runTransaction:async () => {} } } });
  vm.runInContext('var 조혼값;' + 사이(품, 'let 조혼도는 = 0;', '/* v2.237.0 조혼맞춤') + ';globalThis.쓰기=조혼쓰기;globalThis.도는=()=>조혼도는;', c);
  const 약 = c.쓰기([{ p:'p', k:'결', v:'1' }]); assert.equal(c.도는(), 1); assert.equal(await 약, false); assert.equal(c.도는(), 0); assert.match(c.못저장.get('p\t결'), /저장 못 함/); assert.match(c.띠, /저장하지 못했습니다/);
  실패 = false; assert.equal(await c.쓰기([{ p:'p', k:'결', v:'1' }]), true); assert.equal(c.못저장.size, 0); assert.equal(c.띠, null); }

/* 5. 끊김 · 안 끝난 저장 알림 */
{ let 때 = 1e6, 풀; const 듣 = {}, 띠 = {}; const doc = { body:{ appendChild:b => { 띠[b.id] = b; } }, querySelector:() => null, getElementById:i => 띠[i] || null, createElement:() => ({ style:{}, setAttribute(){}, remove(){ delete 띠[this.id]; } }), addEventListener(){}, createTreeWalker:() => ({ nextNode:() => null }) };
  const c = vm.createContext({ console, Promise, Map, Date:{ now:() => 때 }, NodeFilter:{}, document:doc, navigator:{ onLine:true }, location:{}, setTimeout(){}, setInterval(){}, addEventListener:(n, f) => { 듣[n] = f; } }); c.window = c;
  vm.runInContext(읽('shared/쓰기지킴.js'), c); vm.runInContext(읽('shared/끊김알림.js'), c);
  c.window.fbRead = { setDoc:() => new Promise(r => { 풀 = r; }), addDoc:async () => { throw new Error('x'); } };
  const 닫 = () => { let 막 = false; 듣.beforeunload({ preventDefault(){ 막 = true; } }); return 막; };
  assert.equal(닫(), false); await c.window.fbRead.addDoc({ path:'b' }).catch(() => {}); await 잠(0); assert.equal(닫(), false, '실패한 저장은 안 셈');
  const 약 = c.window.fbRead.setDoc({ path:'a' }, { x:1 }); c.끊김알림.칠(); assert.equal(띠.끊김띠, undefined, '바로는 안 뜸'); assert.equal(닫(), true);
  때 += 16000; c.끊김알림.칠(); assert.match(띠.끊김띠.textContent, /아직 끝나지 않았습니다\(1건\)/); c.navigator.onLine = false; c.끊김알림.칠(); assert.match(띠.끊김띠.textContent, /끊겼습니다.*1건/);
  c.navigator.onLine = true; 풀(); await 약; await 잠(0); c.끊김알림.칠(); assert.equal(띠.끊김띠, undefined, '끝나면 없어짐'); assert.equal(닫(), false); }
console.log('시험 통과'); process.exit(0);
