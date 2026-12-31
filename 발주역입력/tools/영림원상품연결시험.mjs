/* 영림원상품연결 셈 · 쓰는 법: node 발주역입력/tools/영림원상품연결시험.mjs */
import fs from 'node:fs'; import assert from 'node:assert';
const s = fs.readFileSync(new URL('../영림원상품연결.html', import.meta.url), 'utf8');
const { 상품묶기, 단품상태, 매출처읽기, 코드매출처 } = new Function(s.slice(s.indexOf('function 상품묶기('), s.indexOf('/* 셈 끝 */')) + ';return { 상품묶기, 단품상태, 매출처읽기, 코드매출처 }')();
const 상 = (명, 코, 량) => ({ 명, 코, 량 });
const 들 = 상품묶기([
  { 월:'2026-11', 줄:[{ 번:'A', 상:[상('세트', 'S1', 10), 상('부자재', 'E', 99), 상('쇼룸전용상품_x', 'Q', 9)] }, { 번:'B', 상:[상('세트', 'S1', 20)] }, { 번:'C', 상:[상('낱개', 'n1', 3), 상('낱개', 'N2', 5)] }] },
  { 월:'2026-12', 줄:[{ 번:'a', 상:[상('세트', 's1', 4)] }] },
], ['S1\t세트\t판매중\tA,b,B', 'n1\t낱개\t판매중\tC', 'N2\t낱개\t판매중\tC']);
assert.deepEqual(들.map(x => [x.명, x.량, x.코드, x.키들]), [['세트', 14, 'S1', ['s1']], ['낱개', 8, 'N2', ['n2', 'n1']]]);   // B 는 2개씩 → 단품끼리 안 더함 · 부자재·쇼룸 뺌 · 많은 코드가 대표
assert.deepEqual(들[0].기본, [{ 코드:'A', 수:1 }, { 코드:'b', 수:2 }]);
/* v1.1.0 구성이 다르면 줄 나눔 · 주문 없는 판매중 코드 · 한 코드 두 구성 · 중지 줄은 안 봄 */
const 나 = 상품묶기([{ 월:'2026-12', 줄:[{ 번:'P', 상:[상('책장', 'K1', 7), 상('겹', 'W', 9)] }, { 번:'Q', 상:[상('겹', 'W', 4)] }] }],
  ['K1\t책장\t판매중\tP', 'K2\t책장\t판매중\tP,P', 'K3\t책장\t판매중\tP', 'K4\t책장\t중지\tZ', 'W\t겹\t판매중\tP', 'W\t겹\t판매중\tP,Q', 'N\t안팔림\t판매중\tP']);
assert.deepEqual(나.map(x => [x.순, x.명, x.코드들.join(), x.량, x.키들.join()]), [[1, '겹', 'W', 5, 'w\tp*1'], [1, '겹', 'W', 4, 'w\tp*1+q*1'], [2, '책장', 'K1,K3', 7, 'k1,k3'], [2, '책장', 'K2', 0, 'k2']]);
assert.equal(new Set(나.flatMap(x => x.키들)).size, 나.flatMap(x => x.키들).length);
/* v1.2.0 코드마다 매출처 · 한 코드 두 구성은 구성마다 · 못 찾으면 빈 목록 */
const 매 = 매출처읽기('w\t\t사방넷,쿠팡\nw\tp*1\t쿠팡\nw\tp*1+q*1\t사방넷\nk1\t\t사방넷,협찬\n');
assert.deepEqual(나.map(x => 코드매출처(x, 매)), [[{ 코드들:['W'], 매출처들:['쿠팡'] }], [{ 코드들:['W'], 매출처들:['사방넷'] }], [{ 코드들:['K1'], 매출처들:['사방넷', '협찬'] }, { 코드들:['K3'], 매출처들:[] }], [{ 코드들:['K2'], 매출처들:[] }]]);
for(const x of [...들, ...나]) assert.equal(x.코드들.length, x.키들.length);
const 등 = new Set(['a', 'new']), 폐 = new Set(['old']), 역 = { b:{ 품번:'NEW' }, c:{ 품번:'zz' } };
assert.deepEqual(['A ', 'B', 'c', 'OLD'].map(c => 단품상태(c, 등, 폐, 역)), [{ 말:'등록됨', 됨:true }, { 말:'등록됨 NEW', 됨:true }, { 말:'등록 필요', 됨:false }, { 말:'폐기', 됨:false }]);
assert.equal(단품상태('a', null, 폐, 역).됨, null);
console.log('영림원상품연결 맞음');
