// node 발주역입력/tools/수입묶음시험.mjs
import { createRequire } from 'node:module'; import assert from 'node:assert';
const { 꼴, 묶기 } = createRequire(import.meta.url)('../수입묶음.js');
const 같 = (a, b) => assert.equal(꼴(a), 꼴(b)), 다 = (a, b) => assert.notEqual(꼴(a), 꼴(b)), 코너 = '2-Tier System Hanger 800 Corner Type White / Silver Edge';
같(코너, '모든랙 800 2단 코너행거 독립형 화이트/실버엣지 · ' + 코너); 같(코너, '2단 시스템 행거 800 코너 독립형 화이트/실버엣지 · ' + 코너); 같('Table  A 1000(oak) 가나 · x_1', 'x_1 · table A 1000 (oak) · 가나'); 같('TOP · 1800*800 mm', 'TOP · 1800*800');
다(코너, '2-Tier System Hanger 800 Corner Type WHITE'); 다(코너, 코너.replace('Corner', 'Connector')); 다(코너, 코너.replace('800', '1200')); 다(코너, 코너 + ' · 모든랙 800 2단 코너행거 프레임_화이트');
다('Hanger White / Black', 'Hanger Black / White'); 다(코너, 코너 + ' · 화이트'); 다('Raon bench - 1400 · Natural', 'Raon bench - 1400 · 완조립 · Natural'); 다('Side Frame · 모든랙 시스템 행거 측면 프레임', 'Side Frame');
const n = (키, 명, 코드 = '', 홀, 표 = 키) => ({ 키, 거: '가', 명, 코드, 홀, 표 });
let r = 묶기([n('a', 코너), n('b', '모든랙 800 2단 코너행거 화이트/실버엣지 · ' + 코너, 'x+y'), n('c', 코너, '', 1)]); assert.equal(new Set(r.대표.values()).size, 1);   // v3 차수마다 갈린 이름도 한 번 연결로 모두
const 필름 = 'PVC edge banding 엣지필름(발리오크) · 1*15T용';
r = 묶기([n('a', 필름, 'x', 1), n('b', 필름, '', 1), n('c', 필름, '', 1), n('d', 필름.replace('15', '18'), '', 1)]); assert.equal(new Set(r.대표.values()).size, 2); assert.equal(r.갈린.length + r.겹.size, 0);
r = 묶기([n('a', 필름, 'x', 1), n('b', 필름, 'y', 1), n('c', 필름, '', 1)]); assert.equal(new Set(r.대표.values()).size, 3); assert.equal(r.갈린.length, 1);   // 서로 다르게 이은 것은 안 덮음
r = 묶기([n('a', 'SS bed base', '', 1, 't1'), n('b', 'SS bed base', '', 1, 't1'), n('c', 'SS bed base', '', 1, 't2')]); assert.equal(new Set(r.대표.values()).size, 3); assert.equal(r.겹.size, 3);   // 한 표에 같은 이름 두 줄 = 다른 제품
r = 묶기([n('a', 코너, 'x'), n('b', 코너 + ' ', 'y')]); assert.notEqual(r.대표.get('a'), r.대표.get('b')); assert.equal(r.갈린.length, 1);
const 적 = (키, 명, 적힌, 코드 = 적힌.join('+')) => ({ ...n(키, 명, 코드), 적힌 }), 한 = '모든랙 800 2단 코너행거 독립형 화이트/실버엣지 · ';
r = 묶기([n('a', 코너), 적('b', 한 + 'md_corW (선반) md_copW(프레임) · ' + 코너, ['md_corW', 'md_copW']), 적('c', 'md_corW · 모든랙 800 2단 코너행거 선반_화이트 · ' + 코너, ['md_corW'])]);
assert.equal(r.대표.get('a'), r.대표.get('b')); assert.notEqual(r.대표.get('a'), r.대표.get('c'));   // 코드 뺀 이름이 같으면 같은 제품
r = 묶기([n('a', 'Table top black'), 적('b', 'x_1 · Table top black', ['x_1']), 적('c', 'x_2 · Table top black', ['x_2'])]); assert.equal(new Set(r.대표.values()).size, 3);   // 같은 이름에 다른 코드 = 안 이음
r = 묶기([n('a', 'Table top black', 'y'), 적('b', 'x_1 · Table top black', ['x_1'])]); assert.equal(new Set(r.대표.values()).size, 2);   // 사람이 이은 것과 다름
r = 묶기([{ ...n('a', 'Table top black'), 약: 'y' }, 적('b', 'x_1 · Table top black', ['x_1'])]); assert.equal(new Set(r.대표.values()).size, 1);   // 짐작보다 코드가 먼저
console.log('✓ 시험 통과');
