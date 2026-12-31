/* 수입등록대기.js 시험 — 가짜 창고(메모리)로만. 진짜 입력폼에는 아무것도 안 씀 */
import '../수입등록대기.js'; import assert from 'node:assert';
const { 품목보내기, 주문보내기, 품목상태 } = globalThis.수입등록대기, 창고 = new Map();
const 담 = r => ({ exists: () => 창고.has(r), id: r.split('/').pop(), data: () => 창고.get(r) }); let 번 = 0;
const F = { doc: (a, 모음, id) => 모음 === undefined ? `${a}/auto${++번}` : `${모음}/${id}`, collection: (_, m) => m, where: (...w) => w, query: (m, ...ws) => ({ m, ws }), increment: n => n,
  getDoc: async r => 담(r), setDoc: async (r, v) => { 창고.set(r, v); }, getDocs: async q => ({ docs: [...창고.keys()].filter(r => r.startsWith((q.m || q) + '/') && (q.ws || []).every(([칸, op, v]) => op === 'in' ? (assert(v.length <= 30), v.includes(창고.get(r)[칸])) : 창고.get(r)[칸] === v)).map(담) }),
  runTransaction: async (_, f) => f({ get: async r => 담(r), set: (r, v) => { 창고.set(r, v); } }) };
const 창 = { F, fs: 'fs', uid: 'u' }, 품 = (c, 소) => ({ 품명: '이름' + c, 품번: c, 품목자산분류: '상품', 기준단위: 'EA', 품목소분류: 소, 기본구매처: 'E공장9 -A', 품목상태: '사용' }), 수 = m => [...창고.keys()].filter(k => k.startsWith(m + '/')).length;
창고.set('erp_classes/1', { kind: '제상품', big: '대', mid: '중', name: '소', status: '완료' }); 창고.set('erp_vendors/1', { name: 'E공장9 -A', sangho: 'Abc Trade Co.,Ltd', status: '완료' }); 창고.set('erp_items/옛', { code: 'aa-1', status: '완료' });
const 품들 = [품('AA-1', '소'), 품('b.2', '소'), 품('c/3', '없는것')];
assert.deepEqual(await 품목보내기(창, '26-34', 품들), { 보냄: 1, 이미: 1, 분류없음: ['c/3'] });
assert.deepEqual(await 품목보내기(창, '26-34', 품들), { 보냄: 0, 이미: 2, 분류없음: ['c/3'] }); assert.equal(수('erp_items'), 2);
const 새 = (await 품목상태(창, ['b.2'])).get('b.2'); assert.equal(새.small, '대 > 중 > 소'); assert.equal(새.status, '대기'); assert.equal(새.buyVendor, 'E공장9 -A'); assert(창고.has('erp_agentq/ping'));
const 주문 = { 환율: 201.86, 발주일: '2026-12-28', 번호: 'HPC 26-34', 수입처: 'ABC Trade Co., Ltd.', 조건: 'FOB', 통화: 'CNY', 줄: [{ 품번: 'b.2', 품명: 'b', 단가: 3, 수량: 2, 선적: '2027-01-27' }] };
await assert.rejects(주문보내기(창, '26-34', 주문), /품목등록이 끝나지 않은/);
for(const [k, v] of 창고) if(v.code === 'b.2') 창고.set(k, { ...v, status: '완료' });
await assert.rejects(주문보내기(창, '26-34', { ...주문, 환율: 0 }), /환율이 비어/);
for(const 단가 of ['', null, undefined, NaN, -1]) await assert.rejects(주문보내기(창, '26-34', { ...주문, 줄: [{ ...주문.줄[0], 단가 }] }), /단가나 수량/); assert.equal(수('erp_imporders'), 0);
await 주문보내기(창, '26-34', 주문); await assert.rejects(주문보내기(창, '26-34', 주문), /이미 입력폼에/); assert.equal(수('erp_imporders'), 1);
const 문 = [...창고].find(([k]) => k.startsWith('erp_imporders/'))[1]; assert.equal(문.rate, 201.86); assert.equal(문.vendor, 'E공장9 -A'); await assert.rejects(주문보내기(창, '26-34', { ...주문, 번호: 'x', 수입처: '없는곳' }), /없는 업체/); assert.deepEqual(문.rows, [{ cname: 'b', ccode: 'b.2', cspec: '', unit: 'EA', price: 3, qty: 2, shipdue: '2027-01-27' }]);
await 주문보내기(창, '26-34', { ...주문, 번호: '영원', 줄: [주문.줄[0], { ...주문.줄[0], 단가: 0 }] }); assert.deepEqual([...창고.values()].find(v => v.pono === '영원').rows.map(r => r.price), [3, 0]);   // 0원 단품은 됨
창고.set('erp_staff/u', { regBlock: true }); await assert.rejects(품목보내기(창, '26-34', 품들), /막혀/);
console.log('됨');
