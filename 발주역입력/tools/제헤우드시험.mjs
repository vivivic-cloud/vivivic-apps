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
console.log('제헤우드서류 시험 통과');
