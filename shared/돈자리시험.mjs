/* 돈자리.js 시험 — node shared/돈자리시험.mjs. 가짜 창고(setDoc merge 의 「빈 {} = 그 칸 비움」·deleteField 까지 흉내) */
import assert from 'node:assert/strict'; import fs from 'node:fs'; import path from 'node:path';
await import(path.join(import.meta.dirname, '돈자리.js')); const D = globalThis.돈자리;
const 지움 = new (class S{})(), 맵 = x => !!x && typeof x === 'object' && Object.getPrototypeOf(x) === Object.prototype, 사 = x => x === undefined ? x : structuredClone(x);
export function 가짜(창고, 읽을수 = () => true, 쓸수 = () => true){
  const 듣 = new Set(), 막 = p => Object.assign(new Error('x'), { code:'permission-denied' });
  const 넣 = (옛, 새) => { const o = Object.assign({}, 옛); for(const [k, v] of Object.entries(새)) if(v === 지움) delete o[k]; else o[k] = 맵(v) && Object.keys(v).length ? 넣(맵(o[k]) ? o[k] : {}, v) : v; return o; };
  const 쓴다 = (r, d, 옵) => 창고.set(r.path, 사2(옵 && 옵.merge ? 넣(창고.get(r.path) || {}, d) : d)), 사2 = v => JSON.parse(JSON.stringify(v));
  const 알 = () => 듣.forEach(f => f());
  const 스 = p => ({ id:p.split('/').pop(), ref:{ path:p }, metadata:{}, exists:() => 창고.has(p), data:() => 사(창고.get(p)) });
  const 모 = q => [...창고.keys()].filter(p => { const i = p.lastIndexOf('/'); return p.slice(0, i) === q.길 && (!q.조 || q.조.every(([op, v]) => op === '>=' ? p.slice(i + 1) >= v : p.slice(i + 1) < v)); }).sort().map(스);
  const FS = { doc:(db, ...s) => ({ type:'document', path:s.join('/'), id:s.join('/').split('/').pop(), firestore:db }), collection:(db, ...s) => ({ type:'collection', path:s.join('/'), 길:s.join('/') }),
    query:(c, ...w) => ({ type:'query', 길:c.길, 조:w }), where:(f, op, v) => [op, v], documentId:() => 'id', deleteField:() => 지움,
    getDoc:async r => { if(!읽을수(r.path)) throw 막(); return 스(r.path); }, getDocs:async q => { if(!읽을수(q.길 + '/')) throw 막(); const d = 모(q); return { docs:d, metadata:{}, docChanges:() => [] }; },
    setDoc:async (r, d, o) => { if(!쓸수(r.path)) throw 막(); 쓴다(r, d, o); 알(); }, updateDoc:async () => {}, deleteDoc:async r => { 창고.delete(r.path); 알(); },
    writeBatch:() => { const 일 = []; return { set:(...a) => 일.push(a), commit:async () => { if(일.some(a => !쓸수(a[0].path))) throw 막(); 일.forEach(a => 쓴다(...a)); 알(); } }; },
    runTransaction:async (db, f) => { const 일 = []; const v = await f({ get:async r => 스(r.path), set:(...a) => 일.push(['s', ...a]), update(){}, delete:r => 일.push(['d', r]) }); if(일.some(a => !쓸수(a[1].path))) throw 막(); 일.forEach(([k, ...a]) => k === 's' ? 쓴다(...a) : 창고.delete(a[0].path)); 알(); return v; },
    onSnapshot:(r, 넘, 못) => { const 문 = r.type === 'document', p = 문 ? r.path : r.길 + '/'; let 끝; const f = () => { const 글 = JSON.stringify(문 ? 창고.get(p) ?? null : 모(r).map(d => [d.id, d.data()])); if(글 === 끝) return; 끝 = 글; 넘(문 ? 스(p) : { docs:모(r), metadata:{}, docChanges:() => [{ doc:{ metadata:{ hasPendingWrites:true } } }] }); };
      queueMicrotask(() => { if(!읽을수(p)) return 못 && 못(막()); 듣.add(f); f(); }); return () => 듣.delete(f); } };
  return FS; }
const 뿌 = ['artifacts', 'vivivic-4b7ef', 'public', 'data'], 쉼 = () => new Promise(r => setTimeout(r, 5));
const 온것 = { doc:1, getDoc:1, getDocs:1, collection:1, setDoc:1, onSnapshot:1, deleteField:1, deleteDoc:1, updateDoc:1, runTransaction:1 };
const 세움 = (읽, 쓰) => { const 창 = new Map(), FS = 가짜(창, 읽, 쓰); return { 창, F:D.씌움(FS, Object.fromEntries(Object.keys(온것).map(k => [k, FS[k]]))), db:{} }; };

{ /* 통째 옮긴 자리 · 모음 이름 */
  const { 창, F, db } = 세움(); const 자 = (...s) => F.doc(db, ...뿌, ...s);
  await F.setDoc(자('발주역입력_명세서', '가_2026-01'), { a:1 }); await F.setDoc(자('발주역입력_영림원폼', '_자재'), { 줄:[] }); await F.setDoc(자('발주역입력_영림원폼', '엘데코'), { 줄:[1] }); await F.setDoc(자('발주역입력_영림원품목등록_보내기', '외주계약', '제품', 'p'), { 선:[2] });
  assert.deepEqual([...창.keys()].sort(), ['artifacts/vivivic-4b7ef/public/data/발주역입력_영림원폼/_자재', 'erp_prices/명세서_가_2026-01', 'erp_prices/영림원폼_엘데코', 'erp_prices/외주계약_p'].sort());
  assert.deepEqual((await F.getDocs(F.collection(db, ...뿌, '발주역입력_영림원폼'))).docs.map(d => d.id).sort(), ['_자재', '엘데코']);
  assert.deepEqual((await F.getDocs(F.collection(db, ...뿌, '발주역입력_영림원품목등록_보내기', '외주계약', '제품'))).docs.map(d => [d.id, d.data()]), [['p', { 선:[2] }]]);
  let 온; F.onSnapshot(F.collection(db, ...뿌, '발주역입력_영림원폼'), q => { 온 = q.docs.map(d => d.id).sort(); }); await 쉼(); assert.deepEqual(온, ['_자재', '엘데코']); }

{ /* 손 값 가름 — 금액만 고쳐도 다른 값이 안 지워짐 · 지움 · 합쳐 읽음 */
  const { 창, F, db } = 세움(), r = F.doc(db, ...뿌, '발주역입력_영림원품목등록_입력', 'A'), 열 = r.path, 덧 = 'erp_prices/손값_A';
  await F.setDoc(r, { 값:{ q:{ 색:'흰', '단가@재단':'9' }, z:{ 색:'검' } } }, { merge:true }); assert.deepEqual(창.get(열), { 값:{ q:{ 색:'흰' }, z:{ 색:'검' } } }); assert.deepEqual(창.get(덧), { 값:{ q:{ '단가@재단':'9' } } });
  await F.setDoc(r, { 값:{ q:{ '단가@재단':'10' } }, 때:1 }, { merge:true }); assert.deepEqual(창.get(열), { 값:{ q:{ 색:'흰' }, z:{ 색:'검' } }, 때:1 });
  assert.deepEqual((await F.getDoc(r)).data().값.q, { 색:'흰', '단가@재단':'10' });
  let n = 0, 온; F.onSnapshot(F.collection(db, ...뿌, '발주역입력_영림원품목등록_입력'), q => { n++; 온 = q; }); await 쉼(); assert.equal(n, 1); assert.equal(온.docs[0].data().값.q['단가@재단'], '10');
  await F.setDoc(r, { 값:{ q:{ 색:'청', '단가@재단':'11' } } }, { merge:true }); await 쉼(); assert.equal(n, 2); assert.ok(온.docChanges().length >= 1); assert.deepEqual(온.docs[0].data().값.q, { 색:'청', '단가@재단':'11' });
  await F.runTransaction(db, async t => { const d = (await t.get(r)).data(); t.set(r, { 값:{ q:지움, 새:d.값.q } }, { merge:true }); }); assert.deepEqual(창.get(열).값, { z:{ 색:'검' }, 새:{ 색:'청' } }); assert.deepEqual(창.get(덧).값, { 새:{ '단가@재단':'11' } }); }

{ /* 조혼 보내기 줄 — 금액 가름, 방금 쓴 것은 칸 차례까지 그대로(또 쓰기 막음) */
  const { 창, F, db } = 세움(), r = F.doc(db, ...뿌, '발주역입력_조혼생산제품정보', '_보내기'), 줄 = [{ 행:'1', 값:{ b:'1', 가공단가:'7', a:'2' } }, { 행:'2', 값:{ b:'3' } }]; let 온;
  F.onSnapshot(r, d => { 온 = d.exists() ? JSON.stringify(d.data().줄) : ''; }); await F.setDoc(r, { 줄 }); await 쉼(); assert.equal(온, JSON.stringify(줄)); assert.ok(!JSON.stringify(창.get(r.path)).includes('가공단가')); assert.deepEqual(창.get('erp_prices/조혼값__보내기'), { 단가:{ 1:{ 가공단가:'7' } } });
  await F.setDoc(r, { 줄:[{ 행:'1', 값:{ b:'1' } }] }); assert.deepEqual(창.get('erp_prices/조혼값__보내기'), { 단가:{} }); }

{ /* 승인 안 됨 = 금액만 없이 보임 · 저장 권한 없음 = 금액 저장만 까닭을 말하고 거절(아무 자리도 안 씀), 다른 칸 저장은 됨 */
  const { 창, F, db } = 세움(p => !p.startsWith('erp_prices'), p => !p.startsWith('erp_prices')), r = F.doc(db, ...뿌, '발주역입력_영림원품목등록_입력', 'A'); 창.set(r.path, { 값:{ q:{ 색:'흰' } } }); 창.set('erp_prices/손값_A', { 값:{ q:{ '단가@재단':'9' } } });
  let 온; F.onSnapshot(r, d => { 온 = d.data(); }); await 쉼(); assert.deepEqual(온, { 값:{ q:{ 색:'흰' } } }); assert.deepEqual((await F.getDoc(r)).data(), 온);
  await assert.rejects(F.setDoc(r, { 값:{ q:{ 색:'청', '단가@재단':'1' } } }, { merge:true }), e => e.message === D.권한글 && !e.code); assert.equal(창.get(r.path).값.q.색, '흰');
  await F.setDoc(r, { 값:{ q:{ 색:'청' } } }, { merge:true }); assert.equal(창.get(r.path).값.q.색, '청');
  await assert.rejects(F.setDoc(F.doc(db, ...뿌, '발주역입력_명세서', 'x'), { a:1 }, { merge:true }), e => e.message === D.권한글);
  await assert.rejects(F.runTransaction(db, async t => { t.set(F.doc(db, ...뿌, '발주역입력_보드매입', 'x'), {}); }), e => e.message === D.권한글);
  let 못 = 0; F.onSnapshot(F.collection(db, ...뿌, '발주역입력_보드매입'), () => {}, () => 못++); await 쉼(); assert.equal(못, 1); }

{ /* 파이썬 표와 같은가 */
  const 파 = fs.readFileSync(path.join(import.meta.dirname, '../영림원외주입력/입력작업자/스크립트/돈자리.py'), 'utf8'), 제 = fs.readFileSync(path.join(import.meta.dirname, '돈자리.js'), 'utf8');
  for(const w of ['보드매입_', '명세서_', '외주계약_', '영림원폼_', '조혼생산_', '_가공품목_|거래명세', '_가공단가$|^_백업_']) assert.ok(파.includes(w) && 제.includes(w), w); }
console.log('됨');
