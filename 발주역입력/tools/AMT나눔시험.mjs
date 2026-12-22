/* 영림원품목등록.js AMT나눔셈 시험 — node tools/AMT나눔시험.mjs (값은 지어낸 수) */
import assert from 'node:assert'; import fs from 'node:fs';
const t = fs.readFileSync(new URL('../영림원품목등록.js', import.meta.url), 'utf8'), a = t.indexOf('function AMT나눔셈('), b = t.indexOf('\nfunction AMT나눔(', a);
const 셈 = new Function(t.slice(a, b) + '\nreturn AMT나눔셈;')();
const 합 = (z, 들) => Math.round(들.reduce((s, x) => s + z.값.get(x.p) * x.n, 0) * 100) / 100, 줄 = (...z) => z.map(([p, 면, n, 손 = '']) => ({ p, 면, n, 손 }));
const 하나 = 줄(['a', 300, 1], ['b', 200, 1], ['c', 200, 1]);
{ const z = 셈('1,000', 하나); assert.equal(z.왜, ''); assert.equal(합(z, 하나), 1000); assert.deepEqual([...z.값.values()], [430, 285, 285]); }   // 끝전 = 가장 큰 부속
{ const d = 줄(['a', 300, 2], ['b', 200, 1]), z = 셈('1001', d); assert.equal(합(z, d), 1001); assert.ok([...z.값.values()].every(Number.isInteger)); }
{ const d = 줄(['a', 300, 2], ['b', 200, 4]), z = 셈('1001', d); assert.equal(z.왜, ''); assert.equal(합(z, d), 1001); }   // 홀수 = 0.5
{ const d = 줄(['a', 300, 3]), z = 셈('1000', d); assert.ok(z.왜 && !z.값.has('a')); }   // 딱 안 맞음 = 빈칸
{ const d = 줄(['a', 300, 1, '500'], ['b', 200, 1], ['c', 200, 1]), z = 셈('1000', d); assert.equal(합(z, d), 1000); assert.equal(z.값.get('b'), 250); }   // 손 단가 뒤 다시 나눔
assert.ok(셈('1000', 줄(['a', 1, 1, '400'], ['b', 1, 1, '500'])).왜); assert.equal(셈('900', 줄(['a', 1, 1, '400'], ['b', 1, 1, '500'])).왜, '');
assert.ok(셈('1000', 줄(['a', 1, 1, '1000'], ['b', 1, 1])).왜); assert.ok(셈('', 하나).왜); assert.ok(셈('1000', 줄(['a', 0, 1])).왜); assert.ok(셈('1000', 줄(['a', 1, 0.5])).왜);
for(let P = 1000; P < 3000; P += 7) for(const d of [하나, 줄(['a', 135261, 1], ['b', 114754, 2], ['c', 21720, 3])]) assert.equal(합(셈(String(P), d), d), P);
console.log('모두 맞음');
