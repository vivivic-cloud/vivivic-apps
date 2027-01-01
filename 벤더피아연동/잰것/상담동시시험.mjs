// 두 사람이 같은 주문에 상담 글을 적어도 먼저 쓴 글이 남는지(2027-01-01). 창고·벤더피아 안 씀 — node 벤더피아연동/잰것/상담동시시험.mjs
import assert from 'node:assert/strict'; import fs from 'node:fs'; import vm from 'node:vm';
const 글 = fs.readFileSync(process.env.SEARCH || new URL('../search.js', import.meta.url), 'utf8'), 사이 = (a, b) => { const i = 글.indexOf(a), j = 글.indexOf(b, i); assert(i >= 0 && j > i, a); return 글.slice(i, j); };
const 토막 = 사이('const 상담칸 = "vpcs_note"', 'const 상담셈 = new Map()') + 사이(글.includes('const 못쓴 = new Map()') ? 'const 못쓴 = new Map()' : 'async function 상담쓰기(', '/* ── 벤더피아 고객문의 올리기');
/* 가짜 창고 — Firestore REST 의 PATCH 조건(currentDocument)·updateTime 과 같은 답 */
function 창고(){ let 문서 = null, 번 = 0; const S = { 사이일: null, 읽기탈: 0, 답잃음: false, 쓴: 0,
  글들: () => 문서 ? (문서.fields.log.arrayValue.values || []).map(x => x.mapValue.fields.s.stringValue) : [], 값: k => 문서 && 문서.fields[k],
  async 답(주소, 옵){ const u = new URL(주소), m = (옵 && 옵.method) || 'GET', 낸 = (status, o) => ({ ok: status < 300, status, 글: JSON.stringify(o) });
    if(u.hostname.startsWith('identitytoolkit')) return 낸(200, { idToken: 't' });
    if(m === 'GET'){ if(S.읽기탈){ S.읽기탈--; return 낸(503, {}); } const r = 문서 ? 낸(200, structuredClone(문서)) : 낸(404, { error: { status: 'NOT_FOUND' } }); const f = S.사이일; S.사이일 = null; if(f) await f(); return r; }
    assert.equal(m, 'PATCH'); const t = u.searchParams.get('currentDocument.updateTime'), e = u.searchParams.get('currentDocument.exists');
    if(e === 'false' && 문서) return 낸(409, { error: { status: 'ALREADY_EXISTS' } }); if(t && (!문서 || 문서.updateTime !== t)) return 낸(400, { error: { status: 'FAILED_PRECONDITION' } });
    const 새 = JSON.parse(옵.body).fields; 문서 = { fields: { ...(문서 && 문서.fields), ...새 }, updateTime: '2027-01-01T00:00:00.' + String(++번).padStart(6, '0') + 'Z' }; S.쓴++;
    if(S.답잃음){ S.답잃음 = false; return { ok: false, status: 0, 글: '', 탈: '끊김' }; } return 낸(200, 문서); } }; return S; }
const 사람 = (S, 이름, 다리 = true) => { const c = vm.createContext({ console, URL, setTimeout: (f) => setTimeout(f, 1), structuredClone, document: { cookie: 'VP_Cookie=LOGON_EMP_NO=' + 이름 }, localStorage: { getItem: () => null, setItem(){} },
    fetch: async (a, o) => { const r = await S.답(a, o); return { ok: r.ok, status: r.status, text: async () => r.글 }; } });
  c.window = 다리 ? { VP밖에: async (a, o) => ({ 다리: true, ...(await S.답(a, o)) }) } : {};
  vm.runInContext(토막 + ';this.연 = async k => { const r = await 상담읽기(상담뿌리() + "/" + k); const f = r.ok ? JSON.parse(r.글).fields : {}; return { 앞것: 풀기(f.log) || [], 앞접수: 풀기(f.req) }; }; this.씀 = (k, o) => 상담쓰기(k, k, o);', c);
  let 본 = {}; return { 열기: async () => { 본 = await c.연('A1'); return 본.앞것.map(x => x.s); }, 적기: async (s, o = {}) => { const r = await c.씀('A1', { 글: s, 종류: '', 상태: '', ...o, ...본 }); 본 = { 앞것: r.log, 앞접수: r.req }; return r; } }; };
let 못 = 0; const 본다 = async (이름, f) => { try{ await f(); console.log('됨  ' + 이름); }catch(e){ 못++; console.log('안됨 ' + 이름 + ' — ' + String(e.message).replace(/\s+/g, ' ').slice(0, 160)); } };
for(const 다리 of [true, false]){ const 길 = 다리 ? '확장 길' : '바로 길';
  await 본다(길 + ': 둘이 같이 열고 차례로 적음', async () => { const S = 창고(), 가 = 사람(S, '가', 다리), 나 = 사람(S, '나', 다리); await 가.적기('처음'); await 가.열기(); await 나.열기(); await 가.적기('가의 글'); const r = await 나.적기('나의 글'); assert.deepEqual(S.글들(), ['처음', '가의 글', '나의 글']); assert.equal(r.log.length, 3); assert.equal(S.값('cnt').integerValue, '3'); });
  await 본다(길 + ': 다시 읽은 바로 뒤에 남이 적음', async () => { const S = 창고(), 가 = 사람(S, '가', 다리), 나 = 사람(S, '나', 다리); await 가.적기('처음'); await 나.열기(); S.사이일 = () => 가.적기('끼어든 글'); await 나.적기('나의 글'); assert.deepEqual(S.글들(), ['처음', '끼어든 글', '나의 글']); });
  await 본다(길 + ': 새 주문에 둘이 같은 때 적음', async () => { const S = 창고(), 가 = 사람(S, '가', 다리), 나 = 사람(S, '나', 다리); await 가.열기(); await 나.열기(); await Promise.all([가.적기('가'), 나.적기('나')]); assert.deepEqual(S.글들().sort(), ['가', '나']); }); }
await 본다('남이 바꾼 접수 상태를 되돌리지 않음', async () => { const S = 창고(), 가 = 사람(S, '가'), 나 = 사람(S, '나'); await 가.적기('교환 접수', { 종류: '교환', 상태: '접수' }); await 나.열기(); await 가.적기('교환 접수 → 끝', { 종류: '교환', 상태: '끝' }); await 나.적기('전화함'); assert.equal(S.값('req').mapValue.fields.st.stringValue, '끝'); assert.equal(S.값('open').booleanValue, false); });
await 본다('다시 읽지 못하면 쓰지 않음', async () => { const S = 창고(), 가 = 사람(S, '가'); await 가.적기('처음'); S.읽기탈 = 1; const n = S.쓴; await assert.rejects(가.적기('둘')); assert.equal(S.쓴, n); await 가.적기('둘'); assert.deepEqual(S.글들(), ['처음', '둘']); });
await 본다('저장됐는데 답을 못 받고 다시 누름 = 한 줄', async () => { const S = 창고(), 가 = 사람(S, '가'); await 가.적기('처음'); S.답잃음 = true; await assert.rejects(가.적기('둘')); await 가.적기('둘'); assert.deepEqual(S.글들(), ['처음', '둘']); await 가.적기('둘'); assert.deepEqual(S.글들(), ['처음', '둘', '둘'], '일부러 또 적은 것은 쌓임'); });
console.log(못 ? '상담동시시험 실패 ' + 못 : '상담동시시험 통과'); process.exit(못 ? 1 : 0);
