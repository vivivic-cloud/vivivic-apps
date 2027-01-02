/* node 발주역입력/tools/출고주문받기시험.mjs — 지어낸 자료로 벤더피아연동/vp-data.js 출고주문받기의 나눠 받기만 확인(벤더피아에 안 감) */
import assert from 'node:assert';
import { readFileSync } from 'node:fs';
const 글 = readFileSync(new URL('../../벤더피아연동/vp-data.js', import.meta.url), 'utf8');
const 가 = 글.indexOf('  let 숨 = '), 끝 = 글.indexOf('  if (typeof addEventListener', 가);
assert(가 > 0 && 끝 > 가);

const 배칸 = ['CS', '상품명', '몰', '상태', '배송번호', '주문등록일', '단품코드', '단품명', '수량', '배송출발', '주문번호'], 마칸 = ['배송번호', '단품코드', '매입처', '단품명'], 판칸 = ['주문번호', '상품코드', '수량', '판매금액', '단품구성'];
const 채움 = (L) => [...L, ...Array(Math.max(0, 16 - L.length)).fill('')];
const 항목 = { ddlRowCnt: ['700'], ddlDayGb: ['배송출발일'], ltbStatus: ['배송완료'], ddlDeliveryCo: ['전체', 'OK물류', '직배'], ddlDCo: ['전체', 'OK물류', '직배'], ddlStore: ['전체', '가게1', '가게2'], ddlSupplier: ['전체', '처'], ddlMall: ['전체', '몰1', '몰2'] };
/* 자료 줄 = {칸:[…], 고르기:{검색칸: 값}} · 목록은 700줄까지만 */
const 받기 = (자료) => {
  const 읽기 = async (url, opt) => {
    if (!opt) return { getElementById: (id) => ({ name: id, options: (항목[id] || []).map((t) => ({ text: t, value: t })) }) };
    const [칸, 줄, 말] = 자료[url.match(/(\w+)\.aspx/)[1]], 맞 = 줄.filter((r) => Object.entries(r.고르기).every(([k, v]) => !opt.body.get(k) || opt.body.get(k) === v));
    const tr = (L) => ({ cells: 채움(L).map((t) => ({ textContent: t })), remove() {}, querySelector: () => null });
    return { getElementById: () => null, querySelectorAll: () => [칸, ...맞.slice(0, 700).map((r) => r.칸)].map(tr), body: { textContent: 말.replace('N', 맞.length) } };
  };
  return new Function('찾기읽기', 'formData', 'let foreground = 0;\n' + 글.slice(가, 끝) + '\nreturn 출고주문받기;')(읽기, () => new FormData())('2026-12-22', () => {});
};
const 나간 = (번, 고르기 = {}) => ({ 칸: ['', '상', '몰1', '배송완료', 'D' + 번, '2026-11-02', 'a', '단', '1', '2026-12-22', 번], 고르기 });
const 마감 = (번) => ({ 칸: ['D' + 번, 'a', '처', '단'], 고르기: {} });
/* 주문관리 770줄 모두 OK물류, 마지막 한 줄의 매출처는 검색칸에 없음 */
const 주문관리 = Array.from({ length: 770 }, (_, i) => ({ 칸: [String(i), 'C' + i, '1', '1,000', '단'], 고르기: { ddlDCo: 'OK물류', ddlStore: i === 769 ? '없는 가게' : i % 2 ? '가게1' : '가게2' } }));
const 자료 = (번들, 배송 = 번들.map((n) => 나간(n))) => ({ firmDvList: [배칸, 배송, 'N건 목록'], closeList: [마칸, 번들.map(마감), '총 N건'], orderMst: [판칸, 주문관리, '행수: N건'] });

/* 빠진 줄이 그날 나간 주문이 아니면 됨 */
const r = await 받기(자료(['3', '8']));
assert.deepEqual(r.주문.map((o) => [o[0], o[3], o[7]]), [['3', 'C3', 1000], ['8', 'C8', 1000]]);
/* 빠진 줄이 나간 주문이면 수와 까닭을 적고 멈춤 */
await assert.rejects(받기(자료(['3', '769'])), /^Error: 상품코드를 못 찾은 주문 1건\. 벤더피아 770줄 중 769줄만 받음: OK물류$/);
/* 배송관리는 전처럼 한 줄만 모자라도 멈춤 */
await assert.rejects(받기(자료(['3'], 주문관리.map((x, i) => 나간(String(i), { ddlDeliveryCo: 'OK물류', ddlStore: x.고르기.ddlStore })))), /^Error: 벤더피아 770줄 중 769줄만 받음: OK물류$/);
console.log('출고주문받기시험 됨');
