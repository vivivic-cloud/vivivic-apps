/* 명세단품연결.js 시험 — 7곳의 서로 다른 꼴이 한 모양으로 읽히는지, 겹치는 이름 셈. 가짜 값만. node 발주역입력/tools/명세단품연결시험.mjs */
import assert from 'node:assert'; import fs from 'node:fs'; import vm from 'node:vm';
const 판 = vm.createContext({ console }); vm.runInContext(fs.readFileSync(new URL('../명세단품연결.js', import.meta.url), 'utf8'), 판);
const M = 판.명세단품연결, 코 = r => M.모든(r).map(d => d.코드).join('+'), 하나 = (쪽, x) => M.펴기(쪽, 'x', x)[0];
/* 1) 자리마다 다른 꼴 */
assert.equal(코(하나('재단', { 제품명:'가', 단품코드:'a1', 단품명:'가A' })), 'a1');   /* 옛 문서 */
assert.equal(코(하나('재단', { 제품명:'가', 단품코드:'옛', 단품들:[{ 단품코드:'a1' }, { 단품코드:'a2' }] })), 'a1+a2');
assert.equal(코(하나('조혼', { 제품명:'가', 단품들:[{ 코드:'j1', 이름:'조1' }] })), 'j1');
assert.equal(코(하나('로앤', { 제품명:'가', 자동단품:{ 단품코드:'Z1' } })), 'Z1');
assert.equal(코(하나('로앤', { 제품명:'가', 자동단품:{ 단품코드:'Z1' }, 뺀단품들:['z1'] })), '');
assert.equal(코(하나('이룸', { 제품명:'가', 단품들:[{ 단품코드:'z1' }], 자동단품:{ 단품코드:'Z1' } })), 'z1');
const 수 = M.펴기('수입', '_단품연결', { 명칭:{ k1:{ 명:'나', 거래처:'갑', 코드들:['s1', 's2'] }, k2:{ 명:'다', 거래처:'갑', 코드들:['s3'], 단서:1 }, k3:null } });
assert.deepEqual([...수].map(r => [r.제품명, 코(r), r.전, r.국내].join()), ['나,s1+s2,false,false', '다,s3,true,false']);
assert.equal(M.펴기('수입', 'x', undefined).length, 0);
/* 2) 조혼 가공 = 고른 값 먼저, 없으면 이름 */
assert.equal(하나('조혼', { 제품명:'가 타공' }).가공, true); assert.equal(하나('조혼', { 제품명:'가 타공', 구분:'조립' }).가공, false);
assert.equal(하나('조혼', { 제품명:'가', 구분:'가공' }).가공, true); assert.equal(하나('재단', { 제품명:'가 타공' }).가공, false);
/* 3) 겹침 */
const 줄 = (쪽, 제품명, 단, 규격) => 하나(쪽, { 제품명, 규격, ...(단 && { 단품들:단.map(c => ({ 단품코드:c })) }) });
const 겹 = M.겹침([줄('재단', '가 책장 600', ['a']), 줄('에이엠티', '가책장600', ['A']), 줄('로앤', '나 (장)', ['b']), 줄('코티', '나장', ['c'], ''), 줄('코티', '다', ['d'], '1,200'), 줄('코티', '다', ['e'], '800'), 줄('재단', '라', ['f']), 줄('이룸', '라', []), 줄('재단', '마', ['g']), 줄('로앤', '마')]);
assert.deepEqual(겹.map(g => g.줄들[0].제품명 + g.다름).sort(), ['가 책장 600false', '나 (장)true', '라true']);   /* 규격이 다르면 다른 제품 · 비움 = 다름 · 안 고른 줄 = 안 봄 */
/* 4) 읽기 — 수입은 문서 한 장만, 하나라도 못 읽으면 실패 */
const 본 = [], F = { doc:(_, ...s) => s.join('/'), collection:(_, ...s) => s.join('/'), getDoc:async p => { 본.push(p); return { exists:() => false }; }, getDocs:async p => { 본.push(p); if(/로앤/.test(p) && F.막) throw Error('막힘'); return { docs:[{ id:'1', data:() => ({ 제품명:'가', 단품들:[{ 단품코드:'a' }] }) }] }; } };
assert.equal((await M.읽기(null, F)).length, 6); assert.ok(본.some(p => p.endsWith('발주역입력_수입관리/_단품연결'))); assert.ok(!본.some(p => p.endsWith('발주역입력_수입관리')));
F.막 = 1; await assert.rejects(M.읽기(null, F));
console.log('명세단품연결 시험 통과');
