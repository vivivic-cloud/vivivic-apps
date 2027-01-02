import assert from 'node:assert/strict'; import { createRequire } from 'node:module';
const { 자리 } = createRequire(import.meta.url)('../연결그림.js');
const 칸 = (id, h = 20) => ({ id, 줄:id[0], h, a:10 }), 겹 = (칸들, y) => { for(const j of '상단명'){ const c = 칸들.filter(x => x.줄 === j).sort((a, b) => y.get(a.id) - y.get(b.id)); c.slice(1).forEach((x, i) => assert(y.get(x.id) >= y.get(c[i].id) + c[i].h + 3.9, j + ' 겹침')); } };
const 길이 = (선, y) => 선.reduce((s, [a, b]) => s + Math.abs(y.get(a) - y.get(b)), 0);
/* 뒤집혀 이어진 것은 순서를 맞춰 선이 곧게 */
{ const c = ['상1', '상2', '상3', '단a', '단b', '단c', '명x', '명y', '명z'].map(i => 칸(i)), 선 = [['상1', '단c'], ['상2', '단b'], ['상3', '단a'], ['단a', '명y'], ['단b', '명z'], ['단c', '명x']], y = 자리(c, 선); 겹(c, y); assert(길이(선, y) < 1); }
/* 한 덩어리 안에서도 엇갈림이 풀림 */
{ const c = ['상1', '상2', '상3', '상4', '단a', '단b', '단c'].map(i => 칸(i)), 선 = [['상1', '단b'], ['상2', '단a'], ['상3', '단b'], ['상3', '단c'], ['상4', '단a'], ['상4', '단c']], y = 자리(c, 선); 겹(c, y); assert(길이(선, y) <= 80, 길이(선, y)); }
/* 고르면 멀던 것이 옆으로, 이어지지 않은 것은 안 겹치게 비킴. 맨 위는 0 */
{ const c = [...Array.from({ length:12 }, (_, i) => 칸('상' + i)), ...Array.from({ length:12 }, (_, i) => 칸('단' + i)), 칸('단공', 34), 칸('명공')], 선 = [...Array.from({ length:12 }, (_, i) => ['상' + i, '단' + i]), ['상9', '단공'], ['단공', '명공']], y = 자리(c, 선, '상9', new Set(['상9', '단9', '단공', '명공']));
  겹(c, y); assert.equal(Math.min(...y.values()), 0); for(const i of ['단9', '단공', '명공']) assert(Math.abs(y.get(i) - y.get('상9')) < 40, i); }
assert.equal(자리([], []).size, 0);
/* 묶은 칸은 차례대로 바로 붙고 다른 칸과 안 겹침. 고른 칸은 이어진 단품 옆 */
{ const c = ['단a', '단b', '단c', '명1', '명2', '명3', '명4'].map(i => 칸(i)), 선 = [['단a', '명1'], ['단b', '명3'], ['단b', '명2'], ['단c', '명4']], 묶 = [['명4', '명1']];
  for(const [고, 이] of [[undefined, new Set()], ['명1', new Set(['명1', '단a'])]]){ const y = 자리(c, 선, 고, 이, 묶), 줄 = c.filter(x => x.줄 === '명').map(x => y.get(x.id)).sort((a, b) => a - b); assert.equal(y.get('명1') - y.get('명4'), 20); 줄.slice(1).forEach((v, i) => assert(v >= 줄[i] + 20)); if(고) assert(Math.abs(y.get('명1') - y.get('단a')) < 1); } }
console.log('연결그림 시험 통과');
