// node tools/수성완료시험.mjs — 수성래핑: 자재+구매단가 완료만 「등록완료」 · 완료된 줄은 등록저장에서 새로 안 보냄 · 이미 보낸 줄은 그대로 남음
import fs from 'fs'; import assert from 'assert';
const s = fs.readFileSync(new URL('../보드매입현황.html', import.meta.url), 'utf8');
const 뽑 = (앞, 뒤) => { const i = s.indexOf(앞); assert(i > 0, 앞); return s.slice(i, s.indexOf(뒤, i)); };
const 글 = 뽑('const 폼순위 =', 'let 보내는중') + 뽑('const 수성가공인가', 'function 진아명세그리기(');
const 돌림 = (폼, 보낸, 새, 묶정) => new Function('window', '트', '진아', '수성명', '현진', '가공품목결과', '가공보관있음', '가공품목', '가공품목보내기', '가공품목줄들', '고른값', '진아묶정', '진아대표', '품목요',
  글 + '; return { 보냄합, 진아완료, 진아잠 };')({ 폼완료대기:폼 }, v => String(v ?? '').trim(), '수성래핑', '수성래핑', '현진산업', {}, () => false, {}, { 수성래핑:{ 줄:보낸 } }, () => 새, JSON.stringify, 묶정, k => k, () => {});
const 줄 = (열쇠, 번, 단가) => ({ 열쇠, 자재등록:{ 자재번호:번 }, 구매단가등록:{ 구매거래처:'수성래핑', 단가 } });
const 묶정 = { 갤:{ 번:'gal' }, 루:{ 번:'luba' }, 새:{ 번:'new' } }, 문 = (code, status, vendor) => ({ code, status, vendor });
const 폼 = { 자재:[문('GAL', '완료'), 문('luba', '완료')], 구매단가:[문('gal', '완료', '수성래핑'), 문('luba', '완료', '수성래핑')], 품목:[] };
let t = 돌림(폼, [줄('갤', 'gal', '옛')], [줄('갤', 'gal', '바뀜'), 줄('루', 'luba', '1'), 줄('새', 'new', '1')], 묶정), 합 = t.보냄합('수성래핑');
assert.deepEqual(합.줄.map(z => z.열쇠), ['갤', '새']); assert.deepEqual([...합.바뀐], ['새']); assert.equal(합.줄[0].구매단가등록.단가, '옛');
assert(t.진아완료('갤') && t.진아잠('갤') && t.진아완료('루') && !t.진아완료('새') && !t.진아잠('새'));
t = 돌림({ 자재:[문('luba', '완료')], 구매단가:[문('luba', '완료', '다른곳')], 품목:[] }, [], [], 묶정); assert(!t.진아완료('루') && !t.진아잠('루'));
console.log('됨');
