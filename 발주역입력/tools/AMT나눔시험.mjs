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
{ const a = t.indexOf('const AMT열쇠 ='), b = t.indexOf('\nfunction AMT연결구독(', a), c = t.indexOf('function AMT단가찾기('), d = t.indexOf('\nfunction AMT제품단가(', c);   // 연결한 이름의 가장 늦은 「가공」 단가
  const 찾 = new Function(t.slice(a, b) + '\n' + t.slice(c, d) + '\nreturn AMT단가찾기;')(), 줄 = (명, 종, 단, 날) => ({ 명, 종, 단, 날 });
  const 목 = [줄('시험장B형(W)', '가공/조립', '150', '3월'), 줄('시험장B형(W)', '가공', '100', '2월'), 줄('시험장 B형(W)', '가공', '110', '1월'), 줄('시험대(W)', '가공/조립', '90', '1월')];
  const z = 찾(new Set(['시험장B형(W)']), 목); assert.equal(z.v, '100'); assert.ok(z.왜.includes('110(1월)'));
  for(const s of [[], ['시험대(W)'], ['없음']]) assert.ok(찾(new Set(s), 목).v === '' && 찾(new Set(s), 목).왜); }
console.log('모두 맞음');
