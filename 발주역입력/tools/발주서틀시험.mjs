/* 발주서틀.js 시험 — 지어낸 시트로: 바꾼 줄·합계만 바뀌고 나머지는 그대로 */
import '../발주서틀.js'; import assert from 'node:assert';
const 줄글 = (r, 숨, p) => `<row r="${r}" ht="30"${숨 ? ' hidden="1"' : ''} customHeight="1"><c r="C${r}" s="1" t="s"><v>${r}</v></c>${p ? `<c r="P${r}" s="2"><v>${p}</v></c>` : `<c r="P${r}" s="2"/>`}<c r="Q${r}" s="3"><f t="shared" si="0"/><v>${p * 5}</v></c><c r="S${r}" s="4"><v>0.5</v></c><c r="T${r}" s="4"><f>S${r}*P${r}</f><v>${p / 2}</v></c></row>`;
const xml = `<sheetData><row r="8"><c r="Q8" s="9" t="s"><v>3</v></c></row>${줄글(16, 0, 3)}${줄글(17, 1, 0)}<row r="18"><c r="P18"><f>SUM(P16:P17)</f><v>3</v></c><c r="Q18"><f>SUBTOTAL(9,Q16:Q17)</f><v>15</v></c><c r="T18"><f>SUBTOTAL(9,T16:T17)</f><v>1.5</v></c></row></sheetData>`;
const 줄 = (a, b) => [{ 행: 16, 단가: 5, 양: a }, { 행: 17, 단가: 7, 양: b }], { 시트고침 } = globalThis.발주서틀;
assert.deepEqual(시트고침(xml, 줄(3, 0), {}), { xml, 바뀜: false });
const 답 = 시트고침(xml, 줄(0, 4), { Q8: 'a<b' }).xml;
assert(답.includes('<row r="16" ht="30" customHeight="1" hidden="1">') && 답.includes('<c r="P16" s="2"/>'));
assert(답.includes('<row r="17" ht="30" customHeight="1">') && 답.includes('<c r="P17" s="2"><v>4</v></c>') && 답.includes('<c r="Q17" s="3"><f t="shared" si="0"/><v>28</v></c>'));
assert(답.includes('<f>SUM(P16:P17)</f><v>4</v>') && 답.includes('<f>SUBTOTAL(9,Q16:Q17)</f><v>28</v>') && 답.includes('<f>SUBTOTAL(9,T16:T17)</f><v>2</v>'));
assert(답.includes('<c r="Q8" s="9" t="inlineStr"><is><t xml:space="preserve">a&lt;b</t></is></c>'));
const 토막 = 시트고침(xml, 줄(3, 0), { Q8: ['가', '<나'] }, ['', '', '', '<r><rPr><sz val="18"/></rPr><t>a</t></r><r><rPr><sz val="14"/></rPr><t xml:space="preserve">b </t></r><phoneticPr fontId="3"/>']).xml;
assert(토막.includes('<is><r><rPr><sz val="18"/></rPr><t xml:space="preserve">가</t></r><r><rPr><sz val="14"/></rPr><t xml:space="preserve">&lt;나</t></r></is>'));
assert.throws(() => 시트고침(xml, [{ 행: 99, 단가: 1, 양: 1 }], {}));
const 빈부 = xml.replace('<c r="S17" s="4"><v>0.5</v></c><c r="T17" s="4"><f>S17*P17</f><v>0</v></c>', '<c r="S17" s="4"/><c r="T17" s="4"/>').replace('T16:T17)', 'T16:T16)');
const 부 = 시트고침(빈부, [{ 행: 16, 단가: 5, 양: 3, 부피: 9 }, { 행: 17, 단가: 7, 양: 4, 부피: 0.2 }], {}).xml;
assert(부.includes('<c r="S17" s="4"><v>0.2</v></c><c r="T17" s="4"><f>S17*P17</f><v>0.8</v></c>') && 부.includes('<f>SUBTOTAL(9,T16:T17)</f><v>2.3</v>') && 부.includes('<c r="S16" s="4"><v>0.5</v></c>'));
console.log('됨');
