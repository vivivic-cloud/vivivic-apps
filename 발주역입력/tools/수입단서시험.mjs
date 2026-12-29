/* 수입단서.js 자체 시험 — node 발주역입력/tools/수입단서시험.mjs (자료 전부 가짜) */
import assert from 'node:assert';
import 단서 from '../수입단서.js';
const 이 = (키, 명, 색, 양, 후보 = []) => ({ 키, 명, 색, 후보, 나온: [{ 차수: '26-900 (가짜)', 날짜: '2026-03-01', 양 }] });
const 이름들 = [이('a', 'Gana chair', ['블랙'], 40, ['ga_b']), 이('b', 'Gana chair', ['화이트'], 40, ['ga_w']), 이('c', 'Dara 800', [], 25)];
const 입 = (po, 코드, 이름, 날, 발주, 입고 = 발주) => ({ po, 코드, 이름, 날, 발주, 입고 });
const 맞 = [입('1', 'ga_b', '가나 의자_블랙', '2026-05-01', 40, 15), 입('1', 'ga_b', '가나 의자_블랙', '2026-05-09', 40, 25), 입('1', 'ga_w', '가나 의자_화이트', '2026-05-01', 40), 입('1', 'da_8', '다라 800', '2026-05-01', 25)];
const r = 단서.찾기(이름들, [...맞, 입('2', 'zz', '딴것', '2026-05-01', 7)]);
assert.deepEqual([r.get('a').map(x => x.코드), r.get('b').map(x => x.코드), r.get('c')[0].코드], [['ga_b'], ['ga_w'], 'da_8']);   // 수량이 같아도 색이 다르면 뺌
assert(r.get('a')[0].이름도 && !r.get('c')[0].이름도);
assert.equal(단서.찾기(이름들, 맞.map(x => ({ ...x, 날: '2025-12-01' }))).size, 0);                       // 서류보다 먼저 들어온 입고는 단서 아님
assert.equal(단서.찾기(이름들, [...맞, ...맞.map(x => ({ ...x, po: '3' }))]).size, 0);                    // 어느 입고인지 못 가르면 안 냄
assert.equal(단서.찾기(이름들.map(n => ({ ...n, 후보: ['없는코드'] })), 맞).size, 0);                    // 이름이 하나도 안 겹치면 안 냄
assert(!단서.찾기(이름들.map(n => ({ ...n, 적힌: true })), 맞).has('c'));                                       // 품번이 적힌 제품 = 수량만 같은 단품은 안 냄
const 필 = new Map([['f1', '수입1T*18mm용 화이트'], ['f2', '수입1T*18mm용 화이트오크'], ['f3', '수입0.45T* 18mm용 자작'], ['f4', '수입1T*28mm용 화이트'], ['zz', '가나 의자_화이트']]);
const 엣 = 명 => 단서.엣지필름(명, 필);
assert.deepEqual([엣('PVC edge banding 엣지필름(화이트) · 1*18T 용'), 엣('PVC edge banding 엣지필름(자작에찌) · 0.45*18T 용'), 엣('1*28T 용 엣지필름(화이트)')], [['f1'], ['f3'], ['f4']]);
assert.deepEqual([엣('PVC edge banding 엣지필름(블랙) · 1*18T 용'), 엣('가나 책상 1200*600_화이트/자작엣지')], [[], []]);   // 색이 다르거나 엣지필름이 아니면 안 냄
/* v4 서류에 적힌 코드의 단품을 이름의 색·크기와 견줌 */
const 다 = (명, ...단) => 단서.다름(명, 단);
assert.deepEqual([다('X1-b · Gana chair(cream/b) · 가나 3단 의자(크림버치)', '가나 3단 의자 - 블랙'), 다('다라 책장 1200_화이트', '다라 책장 화이트 800')], ['색', '크기']);
assert.deepEqual([다('Gana top_Black · 가나 상판 1000*600_화이트', '가나 상판 1060_화이트'), 다('가나 의자_블랙/실버엣지 · Black / Silver Edge', '가나 의자_블랙'), 다('CHAIR Pink 50 Gray 50', '가나 의자_핑크', '가나 의자_그레이'), 다('가나 헤드 735', '가나 (730 헤드)_오트베이지')], ['크기', '', '', '']);
assert.equal(다('Gana top 1060_Black · 가나 상판 1000*600_화이트', '가나 상판 1060_화이트'), '');          // 한글 색 먼저, 크기는 하나라도 같으면 됨
const 명단 = new Map([['x-b', '가나 3단 의자 - 블랙'], ['x-cb', '가나 3단 의자 - 크림버치'], ['x-w', '가나 3단 의자 - 화이트'], ['y-cb', '(옛)가나 3단 의자 - 크림버치'], ['s8', '다라 책장 화이트 800'], ['s12', '다라 책장 화이트 1200']]);
assert.deepEqual([단서.고친후보('가나 3단 의자(크림버치)', ['x-b'], 명단), 단서.고친후보('다라 책장 1200_화이트', ['s8'], 명단)], [['x-cb'], ['s12']]);
const 줄 = (거래처, 값, 합) => ({ 거래처, 표: 0, 값, 합 }), 없칸 = '(이름 없는 칸)';
assert.deepEqual(단서.서류단서([줄('가', { [없칸]: 'Oat beige', 수량: '5' }), 줄('가', {}, [없칸]), 줄('가', {}), 줄('나', {}, [없칸])]), [['Oat beige'], ['Oat beige'], [], []]);   // 합친 칸만 윗줄을 이음
assert.deepEqual(단서.서류단서([줄('가', { [없칸]: '29+1PCS(AS)' }), 줄('가', { remark: '* 상부장 only * 완제품으로 발송할것' }), 줄('가', { 비고: '커버1개보상' }), 줄('가', { [없칸]: '우형(상차오류)' }), 줄('HAIBAOTE', { [없칸]: '桌', 'N.O': 'IN063' }), 줄('청아(Hong-S)', { [없칸 + ' (4)']: 'QUANTITY', [없칸 + ' (6)']: 'SS' })]), [[], ['상부장 only'], ['커버1개보상'], ['우형(상차오류)'], ['IN063'], []]);
assert.deepEqual(단서.단서가름('BED · SS bed base (1P) · Oat beige', ['SS 깔판', 'Oat beige', 'oat beige', 'bed base']), { 명: 'BED · SS bed base (1P)', 단서: ['Oat beige', 'SS 깔판'] });
assert.deepEqual(단서.단서가름('Oat beige', ['Oat beige']), { 명: 'Oat beige', 단서: [] });
assert.deepEqual(['(K)모든랙 서랍 400 1단_화이트', '(30mm발통)모든랙 800 서랍행거 서랍_블랙', '원목 해드- 킹(K)', '(KD)플레인책장 1200 화이트 상부장', undefined].map(단서.국내), [true, true, false, false, false]);
for(const [명, 코드, 이름] of [['비요크 침대 헤드 Q/K Bjork Head Q/K · 내추럴오크 Natural Oak · GH_QKN', ['GH_QKN'], '비요크 침대 헤드 Q/K · 내추럴오크'], ['알베로 원형 (NEW)상판 · 1200 · 크림옐로우', [], '알베로 원형 (NEW)상판 · 크림옐로우 · 1200'], ['TABLE TOP · 1600*800*11 mm · 웜그레이 #601', [], 'TABLE TOP · 1600*800*11 mm · 웜그레이 #601'],
  ['MORI(모리)침대 KING 1660*2120*600(mm) · MORI BED- KING 1660*2120*600(mm) · KING 깔판(2P) (K bed base (2P)) · Oat beige', [], 'MORI(모리)침대 KING 1660*2120*600(mm) · KING 깔판(2P) · Oat beige'], ['gro3N_B', ['gro3N_B'], '']]) assert.deepEqual(단서.짧은이름(명), { 코드, 이름 });
const 묶 = 들 => 단서.같은제품(들.map(([명, ...코드들], i) => ({ 키: i, 명, 코드들, 양: 99 - i })), s => s.toLowerCase()).map(g => g.join('')).join('|');
assert.equal(묶([['a_1 · Gana desk 1200 (black) · 가나 책상 1200 블랙', 'a_1'], ['Gana desk 1200(black) 가나 책상 1200(블랙) · a-1', 'a_1'], ['Gana desk 1200 가나 책상 1200(화이트)', 'a_1'], ['Gana desk 1600 가나 책상', 'a_1'], ['Gana desk 160 · a_1', 'a_1']]), '014|2|3');   // 색·크기가 다르면 따로, 같은 코드가 적힌 크기 오타는 묶음
assert.equal(묶([['BED · Head & Foot & Small guard', 'b'], ['헤드 (1P) & 풋 & 소가드', 'b'], ['소가드 · BED GUARD - Small', 'b'], ['Side Frame Stainless Frame', 'c'], ['Side Frame White Powder Coating', 'c'], ['Side Frame', 'c'], ['desk set 1400 세트', 'd'], ['desk set 1400 - desk only', 'd']]), '01|2|35|4|6|7');
assert.equal(묶([['400 선반 (연결봉 , 볼트 포함)'], ['400 선반 '], ['600 선반']]).split('|').length, 3 - 0);
console.log('✓ 시험 통과');
