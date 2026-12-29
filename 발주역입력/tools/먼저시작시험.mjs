// 12-25 「먼저 시작한 사람만」·「못 읽으면 저장 막음」 시험 — 가짜 창고만 씀(네트워크 없음). node 발주역입력/tools/먼저시작시험.mjs
import assert from 'node:assert/strict'; import fs from 'node:fs'; import vm from 'node:vm';
const 뿌리 = new URL('../../', import.meta.url), 읽 = p => fs.readFileSync(new URL(p, 뿌리), 'utf8');
const 잠 = ms => new Promise(r => setTimeout(r, ms));
const 사이 = (s, a, b) => { const i = s.indexOf(a), j = s.indexOf(b, i); assert(i >= 0 && j > i, a); return s.slice(i, j); };

/* 1. 영림원품목등록 등록저장 시작 표시 */
const 창고 = { x:null, v:0 };
const runTransaction = async (db, f) => { for(;;){ const v = 창고.v; let w = null;
  await f({ get: async () => { await 잠(2); const x = 창고.x; return { exists: () => !!x, data: () => x }; }, set: (r, o) => { w = o; }, update: (r, o) => { w = Object.assign({}, 창고.x, o); } });
  await 잠(2); if(v !== 창고.v) continue; if(w){ 창고.x = w; 창고.v++; } return; } };
const 덩이 = 사이(읽('발주역입력/영림원품목등록_등록저장.js'), '  const 시작끝 =', '  async function 엔진(){');
const 사람 = 이름 => { const 알림 = []; const c = vm.createContext({ window:{ fbRead:{ doc:() => ({}), runTransaction }, db:{} }, crypto, console, Date, setInterval, clearInterval, alert: t => 알림.push(t), 중계(){}, 등록저장칠(){} });
  vm.runInContext('let 도는중="",도는흐="",중계줄=[];' + 덩이 + `;내이름=async()=>${JSON.stringify(이름)};globalThis.T={시작,시작확인,시작놓기}`, c); return Object.assign(c.T, { 알림 }); };
const 가 = 사람('가'), 나 = 사람('나');
const 둘 = await Promise.all([가.시작('기존', '등록저장'), 나.시작('조혼', '등록저장')]);
assert.equal(둘.filter(Boolean).length, 1, '동시에 눌러도 한 사람만');
const [먼, 뒤, 먼이름] = 둘[0] ? [가, 나, '가'] : [나, 가, '나'];
assert.match(뒤.알림[0], new RegExp('「' + 먼이름 + '」 님이 .+ 먼저 시작')); assert.equal(먼.알림.length, 0);
await 뒤.시작놓기(); assert(await 먼.시작확인(), '남이 놓아도 내 표시는 그대로');
창고.x.산때 = Date.now() - 4 * 60000; 창고.v++; assert(await 뒤.시작('기존', '등록저장'), '3분 넘게 멈추면 풀림');
assert.equal(await 먼.시작확인(), false, '넘어간 뒤 옛 창은 못 씀');
await 뒤.시작놓기(); assert(await 먼.시작('기존', '해제')); await 먼.시작놓기();

/* 2. 입력 작업자 진행중 잡기 */
const DB = {}, 앞 = 'https://firestore.googleapis.com/v1/projects/vivivic-4b7ef/databases/(default)/documents'; let 시계 = 1;
const 넣 = (id, 상태, 더) => { DB['erp_t/' + id] = { name:'x/erp_t/' + id, updateTime:String(시계++), fields:Object.assign({ status:{ stringValue:상태 } }, 더) }; };
const 답 = (ok, o) => ({ ok, json: async () => structuredClone(o) });
const fetch = async (u, o = {}) => { await 잠(1); if(u.includes('securetoken')) return 답(true, { id_token:'t', user_id:'uid1234' });
  if(u === 앞 + ':commit'){ const W = JSON.parse(o.body).writes; if(W.some(w => DB[w.update.name.slice(2)].updateTime !== w.currentDocument.updateTime)) return 답(false, { error:{ message:'바뀜' } });
    W.forEach(w => { const d = DB[w.update.name.slice(2)]; Object.assign(d.fields, w.update.fields); d.updateTime = String(시계++); }); return 답(true, {}); }
  return 답(true, DB[u.slice(앞.length + 1)]); };
const 탭 = () => { const 곳 = o => ({ getItem: k => o[k] ?? null, setItem: (k, v) => { o[k] = v; } }); const c = vm.createContext({ fetch, console, setTimeout, clearTimeout, encodeURIComponent, structuredClone, document:{}, sessionStorage:곳({}), localStorage:곳({ 'vivivic.erpAgent':'{"rt":"r","uid":"uid1234"}' }) });
  c.window = c; for(const f of ['공통.js', '불러오기-공통.js']) vm.runInContext(읽('영림원외주입력/입력작업자/스크립트/' + f), c); return c.ylw.imp; };
const A = 탭(), B = 탭(), 상 = id => DB['erp_t/' + id].fields.status.stringValue;
넣('1', '대기'); const r = await Promise.allSettled([A.claim('erp_t', '1'), B.claim('erp_t', '1')]);
assert.equal(r.filter(x => x.status === 'fulfilled').length, 1, '한 작업자만 잡음');
assert.match(r.find(x => x.status === 'rejected').reason.message, /입력 작업자.*먼저 시작함/);
const [이긴, 진] = r[0].status === 'fulfilled' ? [A, B] : [B, A];
await assert.rejects(진.claim('erp_t', '1', { again:true }), /먼저 시작함/); await assert.rejects(이긴.claim('erp_t', '1'), /먼저 시작함/);
await 이긴.claim('erp_t', '1', { again:true }); await 진.claim('erp_t', '1', { take:true });
넣('2', '대기'); 넣('3', '완료'); await assert.rejects(A.claim('erp_t', ['2', '3']), /상태가 「완료」/); assert.equal(상('2'), '대기', '하나라도 안 되면 모두 그대로');
넣('4', '진행중'); await assert.rejects(A.claim('erp_t', '4'), /기록 없음/); await A.claim('erp_t', '4', { again:true });
넣('5', '수정대기'); await assert.rejects(A.claim('erp_t', '5')); await A.claim('erp_t', '5', { from:['수정대기'] }); assert.equal(상('5'), '진행중'); await A.claim('erp_t', []);

/* 3. 입력폼 — 못 읽은 자료가 있으면 저장 막음 */
const 폼 = 읽('영림원외주입력/입력폼.js');
for(const 머리 of [false, true]){ const c = vm.createContext({ Promise, console, setTimeout, Date });
  vm.runInContext(`var 머리없음=${머리},QUIET=0,MISS={},WERR={},BYKEY={items:{title:'품목등록'}},BD={err:''},NW={bad:{}},STEPS=[{key:'items'}],썼=0,WANT={},NEED={},cur='',머리켬=true,머리쉼=false,머리연결끝=false,db={},rcvWhy=function(){return '';};` +
    사이(폼, 'var RERR={};', 'var db=null,dbP') + ';var O={' + 사이(폼, '  준비:function(ms,tick)', '  셈:function(key,fl)') + '};' +
    `var D=gateDb({collection:function(){return {add:function(){썼++;return Promise.resolve();},doc:function(){return {};}};},updateAll:function(){썼++;return Promise.resolve();},batchPut:function(){썼++;return Promise.resolve();}});`, c);
  await c.D.batchPut([]); await c.O.준비(100); assert.equal(c.썼, 1); c.WERR.items = 1; c.NW.bad['BOM'] = 1; c.RERR['환율'] = 1;
  const 글 = /품목등록 · 환율 · 영림원품목등록 보내기 BOM/;
  await assert.rejects(c.D.batchPut([]), 글); await assert.rejects(c.D.updateAll([{ c:'erp_items' }]), 글); await assert.rejects(c.D.collection('erp_items').add({}), 글); await assert.rejects(c.O.준비(100), 글);
  assert.equal(c.썼, 1, '막힌 동안 하나도 안 씀'); if(!머리) assert.match(c.menuWait(), 글); }
console.log('시험 통과'); process.exit(0);
