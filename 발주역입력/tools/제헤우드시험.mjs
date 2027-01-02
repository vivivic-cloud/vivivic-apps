/* 제헤우드서류.js 시험 — node tools/제헤우드시험.mjs */
import assert from 'node:assert'; import { createRequire } from 'node:module';
const z = createRequire(import.meta.url)('../제헤우드서류.js');
const 단품 = [['aa_1C', '토리 책장 1단_크림버치'], ['GX_SSN1', '침대 SS 프레임_내추럴 1/3'], ['GX_SSN2', '침대 SS 프레임_내추럴 2/3'], ['GX_SSN3', '침대 SS 다리_내추럴 3/3'], ['HD_N', '침대 SS 헤드_내추럴']].map(([코드, 이름]) => ({ 코드, 이름 }));
const 머 = ['ITEM NAM', 'code#', 'COLOR', 'PRICE (FOB Qingdao)', 'ORDER QTY'], 서 = (name, 줄, 덧 = {}, path = '제헤우드/zh-26-02/' + name) => ({ vendor: '제헤우드', path, name, driveId: 'd' + name, cipl: { sheets: [{ name: '발주서', h: 1, f: 1 + 줄.length, rows: [머, ...줄].map(c => ({ c })) }], brief: {}, items: [], ...덧 } });
const 답 = z.만들기([
  서('AMT(ZH)26-2nd Ordersheet.pdf', [['토리 책장 1단 Tori 1s', 'aa▁1C', '크림버치 Cream', '•', '10'], ['침대 헤드 SS Bjork Head SS', 'BH_N', '내추럴 Natural', '•', '0']], { brief: { qty: 40, orderDate: '2026-02-24' }, items: [{ code: 'aa_1C', qty: 10 }, { code: 'GX_SSN', qty: 30 }] }),
  서('TalkFile_AMT_ZH_26-2nd_Ordersheet_pdf.pdf', [['딴 표', 'aa_1C', '', '•', '10']], {}, '제헤우드/분류전/TalkFile_AMT_ZH_26-2nd_Ordersheet_pdf.pdf'),
  서('PO_27-003-AMT-ZH-01.pdf', [['토리 책장 1단 Tori 1s', '', '크림버치 Cream', '•', '5'], ['', 'S/TOTAL', '', '•', '5']]),
], 단품);
assert.deepEqual(답.서류.map(c => [c.차수, c.PO.length]), [['제헤우드 26-02차', 1], ['제헤우드 27-01차', 1]]);   /* 「분류전」 의 같은 서류는 뺌 */
const [a, b, c, d] = 답.줄; assert.equal(답.줄.length, 4);
assert.deepEqual(a.단품.코드, ['aa_1C']); assert.deepEqual(a.가림, ['PRICE (FOB Qingdao)']); assert(!JSON.stringify(답.줄).includes('•'));
assert.equal(b.단품.상, '확인'); assert.deepEqual(b.단품.후보, ['HD_N']);   /* 수량 0 줄도 남고, 이름만 같으면 후보 */
assert.deepEqual(c.단품.코드, ['GX_SSN1', 'GX_SSN2']); assert.equal(c.단품.양, 30);   /* 다음 쪽 제품 = 코드·수량, 상자 1/3+2/3 */
assert.deepEqual(d.단품.코드, ['aa_1C']); assert.equal(d.단품.명키, a.단품.명키);   /* 코드 칸이 빈 발주서 = 같은 제품명·색 */
assert.equal(z.차수번호('제헤우드/zh-26-25/x', 'TalkFile_AMT(ZH)26-26 Ordersheet.pdf'), '26-26'); assert.equal(z.차수번호('', 'ZEHE-ING26 -102026.06.18- CI&PL...xls'), '26-10'); assert.equal(z.차수번호('제헤우드/분류전/x', 'ZEHE-ING -1 20251212.xlsx'), '');
for(const [차, 코, 명, 색, 답] of [['26-13', 'BSD-800N', 'Bjork Side Drawer 800', '', 'GSD_800N'], ['26-13', 'BSD_80OB', 'Bjork Side Table 800', '', 'GST_8B'],
  ['26-01', 'myB_W03C', 'Tori mybook D-opne 3s', '', 'myB_DO3C'], ['26-19', 'myB_W03C', 'Tori mybook 3s open bookcase', 'Cream/birch edge', 'myB_O3C'], ['26-07', 'gro2N_C', 'Growingfit end unit 3S', '', 'gro3co_C'], ['26-18', 'gro3N_W', 'Growingfit C-bookcacse 3s', 'Cream/birch edge', 'gro3co_C'],
  ['26-11', '', '그로브 선반협탁 Grove Side Table 450', '블랙 Black', 'GST_B'], ['26-10', '', 'Grove Head Panel 800', '', ''], ['26-29', 'to_3B', 'Tori 3s bookshelf', '', ''], ['26-15', 'Tr-rd600', 'Tori Tea Table RD600', '', 'Tr-el600'], ['26-19', 'Tr-rd600', 'Tori tea table R600', '', '']]) assert.equal(z.지금코드(차, 코, 명, 색), 답, 코 + ' ' + 명);
{ const 겹 = ['비요크 침대 헤드 Q/K Bjork Head Q/K 비요크 침대 헤드 LK Bjork Head LK', '1610*55*792 1810*55*792', 'GH_QKN GH_LKN', '내추럴오크 Natural Oak 내추럴오크 Natural Oak'];
  assert.deepEqual(z.겹줄풀기([[...겹, '15'], [...겹, '30'], ['헤드', '', 'GHP_N', '', '15']], 2, 0, 4), [['비요크 침대 헤드 Q/K Bjork Head Q/K', '1610*55*792', 'GH_QKN', '내추럴오크 Natural Oak', '15'], ['비요크 침대 헤드 LK Bjork Head LK', '1810*55*792', 'GH_LKN', '내추럴오크 Natural Oak', '30'], ['헤드', '', 'GHP_N', '', '15']]);
  const 색다름 = [['', '', 'myB_O2C myB_O2B', '크림버치', '30'], ['', '', 'myB_O2C myB_O2B', '블랙', '10']]; assert.deepEqual(z.겹줄풀기(색다름, 2, 0, 4), 색다름); }
for(const [차, 코, 답] of [['26-13', 'ZGR_LKN', 'BY_LKN1 BY_LKN2 BY_LKN3 BY_N4'], ['26-16', 'ZBY_SSB', 'B18_SB1 B18_SB2 B18_SB3'], ['26-18', 'ZGR_LKB', 'ZGR_LKB1 ZGR_LKB2 ZGR_LKB3'], ['26-11', 'ZGR_QKN', 'ZGR_QKN1 ZGR_QKN2 ZGR_QKN3'], ['26-41', 'BY_SSN1', 'BY_SSN1 BY_SSN2 BY_SSN3'], ['26-41', 'BY_N4', ''], ['26-41', 'GH_QKN', '']]) assert.equal(z.침대상자(차, 코).join(' '), 답);
assert.equal(z.침대상자('26-11', '', '그로브 무헤드 침대 Q/K Grove Bed w/o Head Q/K', '블랙 Black').join(' '), 'ZGR_QKB1 ZGR_QKB2 ZGR_QKB3');
console.log('제헤우드서류 시험 통과');
