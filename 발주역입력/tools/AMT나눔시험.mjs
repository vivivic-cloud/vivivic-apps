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
{ const a = t.indexOf('let 공규칙 = null;'), b = t.indexOf('\n/* v2.7.0 목록에 없는', a);   // AMT통합가공 = 부속명 자동 규칙에 안 배움(번짐 · 원래 자동값 사라짐 둘 다)
  const 손 = { a1:'AMT통합가공', b1:'재단-엣지', b2:'AMT통합가공' }, 꼬 = new Map([['a1','서랍재W'], ['a2','서랍재W'], ['b1','지판'], ['b2','지판'], ['b3','지판'], ['c1','문'], ['c2','문']]);
  const 자 = new Function('원값', '값', '공꼬리', '공정목록', '바탕', 'AMT통합인', '본사재단', 'let 본재중 = false; const 셈기억 = new Map();\n' + t.slice(a, b) + '\nreturn 공자동;')(p => 손[p] || '', p => 손[p] || '', 꼬, ['AMT통합가공', '재단-엣지', '재단'], x => x, v => v === 'AMT통합가공', p => p === 'c1' ? {} : null);
  assert.equal(자('a2'), null); assert.equal(자('b3').v, '재단-엣지');
  assert.equal(자('c1').v, '재단'); assert.equal(자('c2'), null); }   // v2.377.0 현진 구매+가공 재단 자재 = 본사 재단
{ const a = t.indexOf('function 서랍엣('), b = t.indexOf('\nfunction 동일값(', a), 꼬 = new Map([['w','서랍재W'], ['d','서랍재D'], ['두','서랍재W'], ['완','서랍재W'], ['속','속고'], ['마','마이다']]);   // 서랍재W·D 빈칸 = W1·D0 · 손 값·완료·다른 부속 그대로
  const 서 = new Function('공꼬리', '조혼값', '완료잠긴번', 'NC흐름', '엣지있음', '원값', t.slice(a, b) + '\nreturn 서랍엣;')(꼬, new Map(), p => p === '완', () => false, () => true, (p, k) => p === '두' && k === '엣지D' ? '2' : '');
  for(const p of ['w', 'd']) assert.deepEqual(['엣지W', '엣지D'].map(k => 서(p, k).v), ['1', '0']);
  for(const p of ['완', '속', '마']) assert.equal(서(p, '엣지W'), null); assert.equal(서('두', '엣지W'), null); assert.equal(서('w', '결보호'), null); }
{ const u = fs.readFileSync(new URL('../업체단품고름.js', import.meta.url), 'utf8'), a = u.indexOf('const 서속 = '), 뺄 = new Function('글', u.slice(a, u.indexOf('\n', a)) + '\nreturn 뺄칸;')(x => String(x ?? '').trim());   // 분할 뒤 이름 바꿈 = 옛 결보호 안 옮김
  assert.deepEqual(뺄('마이다', '서랍재W'), ['결보호', '보드두께', '엣지두께', '엣지W', '엣지D']); assert.deepEqual(뺄('마이다', '속고'), ['결보호', '보드두께', '엣지두께']);
  for(const [x, y] of [['마이다', '마이다L'], ['서랍재W', '서랍재D'], ['속고', '속고L'], ['서랍재', '마이다']]) assert.deepEqual(뺄(x, y), []); }
{ const u = fs.readFileSync(new URL('../영림원품목등록.js', import.meta.url), 'utf8'), a = u.indexOf('function 계약폼맞춤('), b = u.indexOf('/* v2.320.0', a), 꼴 = u.match(/^const 외행꼴 = .*$/m)[0];   // 외주계약 줄 = 입력폼 계약 문서 값
  const 돌 = (상태, 품완, 단, 손값 = '', 공 = '재단') => { const r = ['', 'p', '', { v:'AMT' }, '00', 공, '', '', 'KRW', '수량', '', { v:단, 편:{ p:'p', k:'단가@' + 공 }, 꼭:1, 모:'x' }, '20250101'];
    new Function('window', '폼결과', '외계약행', '외행키', '칸글', '저값', '외단열', '완료잠긴번', '일순위', 'r', 꼴 + u.slice(a, b) + ';계약폼맞춤([r]);')({ 폼결과:1 }, { 결과:() => ({ 경기산업:1 }) }, () => [{ r:{ pcode:'p', proc:공, seq:'00', cur:'KRW', basis:'수량', price:7, from:'20250101' }, 상태 }], x => x.pcode + '\t' + x.proc, c => String((c && typeof c === 'object' ? c.v : c) ?? '').trim(), () => 손값, 11, () => 품완, () => null, r);
    return [r[3].v, r[11].v, r[11].꼭]; };
  assert.deepEqual(돌('완료', true, ''), ['경기산업', '7', undefined]); assert.deepEqual(돌('완료', true, '9', '9'), ['경기산업', '7', undefined]);
  assert.deepEqual(돌('대기', true, ''), ['경기산업', '7', undefined]); assert.deepEqual(돌('대기', false, '9'), ['AMT', '9', 1]);
  assert.equal(돌('대기', true, '9', '9')[1], '9'); assert.equal(돌('대기', true, '9', '', '조립')[1], '9'); }
{ const u = fs.readFileSync(new URL('../영림원품목등록.js', import.meta.url), 'utf8'), a = u.indexOf('let 폼워크판'), b = u.indexOf('function 워크센터셈(', a);   // 완료 품번 워크센터 = 입력폼 문서
  const 들 = (완, 결) => new Function('window', '폼결과', '공정기본', '완료잠긴번', '워크센터셈', '재엣규칙', '시간값', '표준값', '조혼번', '입력', '더럽', '저값', u.slice(a, b) + ';return 워크센터들("p", "엣지").map(z => z.wc);')({ 폼결과:1 }, { 결과:() => 결 }, '#', () => 완, () => [{ n:1, r:1, wc:'이룸산업', 기본:true }], () => null, '분', '1', () => new Set(), {}, new Map(), (p, k, d) => d);
  const 폼 = 상태 => ({ 'p\t엣지\t본사-B공장':{ 상태 } });
  assert.deepEqual(들(true, 폼('완료')), ['본사-B공장']); assert.deepEqual(들(true, 폼('오류')), ['이룸산업']); assert.deepEqual(들(false, 폼('대기')), ['이룸산업']); assert.deepEqual(들(true, {}), ['이룸산업']); }
console.log('모두 맞음');
