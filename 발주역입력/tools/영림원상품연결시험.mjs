/* 영림원상품연결 v1.0.0 셈 · 쓰는 법: node 발주역입력/tools/영림원상품연결시험.mjs */
import fs from 'node:fs'; import assert from 'node:assert';
const s = fs.readFileSync(new URL('../영림원상품연결.html', import.meta.url), 'utf8');
const { 상품묶기, 단품상태 } = new Function(s.slice(s.indexOf('function 상품묶기('), s.indexOf('/* 셈 끝 */')) + ';return { 상품묶기, 단품상태 }')();
const 상 = (명, 코, 량) => ({ 명, 코, 량 });
const 들 = 상품묶기([
  { 월:'2026-11', 줄:[{ 번:'A', 상:[상('세트', 'S1', 10), 상('부자재', 'E', 99), 상('쇼룸전용상품_x', 'Q', 9)] }, { 번:'B', 상:[상('세트', 'S1', 20)] }, { 번:'C', 상:[상('낱개', 'n1', 3), 상('낱개', 'N2', 5)] }] },
  { 월:'2026-12', 줄:[{ 번:'a', 상:[상('세트', 's1', 4)] }] },
], ['S1\t세트\t판매중\tA,b,B', 'n1\t낱개\t판매중\tC', 'N2\t낱개\t판매중\tC']);
assert.deepEqual(들.map(x => [x.명, x.량, x.코드, x.키들]), [['세트', 14, 'S1', ['s1']], ['낱개', 8, 'N2', ['n2', 'n1']]]);   // B 는 2개씩 → 단품끼리 안 더함 · 부자재·쇼룸 뺌 · 많은 코드가 대표
assert.deepEqual(들[0].기본, [{ 코드:'A', 수:1 }, { 코드:'b', 수:2 }]);
const 등 = new Set(['a', 'new']), 폐 = new Set(['old']), 역 = { b:{ 품번:'NEW' }, c:{ 품번:'zz' } };
assert.deepEqual(['A ', 'B', 'c', 'OLD'].map(c => 단품상태(c, 등, 폐, 역)), [{ 말:'등록됨', 됨:true }, { 말:'등록됨 NEW', 됨:true }, { 말:'등록 필요', 됨:false }, { 말:'폐기', 됨:false }]);
assert.equal(단품상태('a', null, 폐, 역).됨, null);
console.log('영림원상품연결 맞음');
