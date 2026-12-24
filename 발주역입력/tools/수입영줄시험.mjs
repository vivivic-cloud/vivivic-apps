// 수입관리.html `영줄`(수량 0 인 줄 숨김) 시험 — node 발주역입력/tools/수입영줄시험.mjs
import fs from 'node:fs'; import assert from 'node:assert';
const 글 = fs.readFileSync(new URL('../수입관리.html', import.meta.url), 'utf8'), 앞 = 글.indexOf('const 수량말 ='), 끝 = 글.indexOf('/* v1.15.0 줄 ↔', 앞);
const 영줄 = new Function(글.slice(앞, 끝) + '; return 영줄;')();
const 셈 = (열, ...줄) => 영줄(줄.map(([값, 합]) => ({ 열, 값, 합 }))).map(Number).join('');
assert.equal(셈(['품명', 'Qty pcs', 'pcs\n/ctn', 'Qty Carton'], [{ 'Qty pcs': '0', 'Qty Carton': '3' }], [{ 'Qty pcs': '25', 'Qty Carton': '0' }], [{ 'Qty Carton': '0' }], [{ 품명: '가' }], [{ 'Qty pcs': '10' }]), '10100');
assert.equal(셈(['의자세트\n수량', 'Order quantity'], [{ '의자세트\n수량': '35', 'Order quantity': '0' }], [{ '의자세트\n수량': '0', 'Order quantity': '10' }]), '10');
assert.equal(셈(['품명', 'QTY'], [{ QTY: '0' }], [{ 품명: '나' }, ['QTY']], [{ 품명: '다' }], [{ QTY: '0 PCS' }], [{ QTY: '-' }]), '11010');   // 합친 칸 0 은 이음 · 빈칸·못 읽음은 남김
assert.equal(셈(['품명', 'Qty Carton'], [{ 품명: '책장 (1/2)', 'Qty Carton': '0' }], [{ 품명: '책장 (2/2)' }], [{ 품명: '책장 (1/2)', 'Qty Carton': '5' }], [{ 품명: '책장 (2/2)' }]), '1100');
console.log('✓ 시험 통과');
