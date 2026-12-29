/* shared/입력폼업데이트.js 셈 시험 — 동시에 누름 · 중간 실패 · 빈 답이 마지막 결과를 덮지 않는지. 창고·화면은 흉내.  돌리기: node shared/입력폼업데이트시험.mjs */
import fs from 'fs'; import vm from 'vm';
let 빨강 = 0; const 재 = (참, 말) => { console.log((참 ? '  ✓ ' : '  ✗ ') + 말); if (!참) 빨강++; }, 쉼 = ms => new Promise(f => setTimeout(f, ms));
const 요소 = () => { const e = { 듣: {}, classList: { toggle(n, v) { e.틀 = v; } }, 자식: [], appendChild(c) { e.자식.push(c); return c; }, addEventListener(n, f) { e.듣[n] = f; }, remove() {}, textContent: '', disabled: false,
  set innerHTML(v) { e.firstChild = 요소(); e.lastChild = 요소(); } }; return e; };
const window = {}; vm.runInNewContext(fs.readFileSync(new URL('./입력폼업데이트.js', import.meta.url), 'utf8'), { window, document: { createElement: 요소, head: 요소() }, setTimeout, clearTimeout, console: { warn() {} }, Error });
let 창고 = null, 판 = 0, 시각 = 0; const 보는 = [];
const 장 = () => { const v = 창고; return { exists: () => !!v, data: () => v }; };
/* 진짜 트랜잭션처럼: 읽은 뒤 문서가 바뀌었으면 처음부터 다시 */
const runTransaction = async (_, 일) => { for (;;) { const 앞 = 판; let 쓸 = null; const 답 = await 일({ get: async () => { await 쉼(2); return 장(); }, set: (r, v, o) => { 쓸 = o?.merge ? { ...창고, ...v } : v; } }); await 쉼(2);
  if (판 !== 앞) continue; if (쓸) { 창고 = 쓸; 판++; 보는.forEach(f => f(장())); } return 답; } };
const F = { doc: () => 0, collection: (d, k) => ({ d, k }), runTransaction, serverTimestamp: () => { const t = new Date(2026, 11, 26, 10, ++시각); return { toDate: () => t }; },
  onSnapshot: (r, f) => { 보는.push(f); f(장()); return () => {}; }, getDocsFromServer: async ({ d, k }) => { await 쉼(d.걸림 || 5); if (d.실패 === k) throw Error('끊김'); return { docs: d.빈 === k ? [] : [{ id: '1', data: () => ({ 값: d.값 }) }] }; } };
const 사람 = (폼db, 셈 = x => ({ 답: x.나[0].값 })) => { const 옴 = [], 집 = 요소(); window.폼업데이트.달기(집, { F, 보는: {}, 폼: () => 폼db, 이름: '시험', 표들: ['가', '나'], 셈, 바뀜: v => 옴.push(v && v.답) }); const { firstChild: 단, lastChild: 글 } = 집.자식[0]; return { 옴, 글, 누름: () => 단.듣.click() }; };

const 구경 = 사람(null); 재(구경.글.textContent === '아직 업데이트하지 않았습니다' && 구경.옴[0] === null, '처음 = 아직 업데이트 안 함');
await 구경.누름(); 재(/로그인이 필요/.test(구경.글.textContent) && 창고 === null, '로그인 없으면 안 읽고 안 씀');
await 사람({ 값: 'A' }).누름(); 재(구경.옴.at(-1) === 'A' && 구경.글.textContent === '12-26 10:01 상태', '한 사람이 누르면 열려 있던 다른 쪽도 바뀜: ' + 구경.글.textContent);
for (const [말, 탈] of [['한 표를 못 읽음', { 실패: '나' }], ['한 표가 비어 옴', { 빈: '가' }]]) { const x = 사람({ 값: '반쪽', ...탈 }); await x.누름(); 재(창고.값.답 === 'A' && 창고.결과표 === 1 && 구경.옴.length === 2 && /전 상태 그대로/.test(x.글.textContent), 말 + ' → 마지막 결과 그대로'); }
{ const x = 사람({ 값: '셈탈' }, () => { throw Error('x'); }); await x.누름(); 재(창고.값.답 === 'A', '셈이 실패해도 그대로'); }
const 느린 = 사람({ 값: '먼저 누른 느린 사람', 걸림: 80 }), 빠른 = 사람({ 값: '나중 누른 빠른 사람', 걸림: 5 }), ㄱ = 느린.누름(); await 쉼(20); await 빠른.누름(); await ㄱ;
재(창고.값.답 === '나중 누른 빠른 사람', '먼저 누르고 늦게 끝난 결과가 새 결과를 덮지 않음');
const 앞 = 창고.표; await Promise.all([1, 2, 3, 4, 5].map(i => 사람({ 값: 'p' + i, 걸림: i * 7 }).누름()));
재(창고.표 === 앞 + 5 && 창고.결과표 === 창고.표 && /^p\d$/.test(창고.값.답), '다섯이 한꺼번에 눌러도 번호표가 겹치지 않고 마지막 번호의 결과가 남음');
{ const 저 = [], 눌 = (값, 걸림) => { const 집 = 요소(); window.폼업데이트.달기(집, { F, 보는: {}, 폼: () => ({ 값, 걸림 }), 이름: '시험', 표들: ['가'], 셈: x => ({ 답: x.가[0].값 }), 바뀜() {}, 저장됨: v => 저.push(v.답) }); return 집.자식[0].firstChild.듣.click(); };
  const a = 눌('늦음', 80); await 쉼(20); await 눌('빠름', 5); await a; 재(저.join() === '빠름', '저장된 사람에게만 「저장됨」: ' + 저); }
{ const { 셈, 풀기 } = window.폼업데이트.자재, v = 셈({ erp_materials: [{ code: 'a', name: '보드\t18', spec: '18T', small: 'pb>18', status: '완료', price: 777, vendor: '비밀' }, { code: 'b', name: '재공', small: '재공품>x', status: '완료' }, { code: 'c', status: '대기' }, { code: 'd', status: '완료', ylwGone: 1 }] });
  재(JSON.stringify(풀기(v)) === JSON.stringify([{ code: 'a', name: '보드 18', spec: '18T', small: 'pb>18' }, { code: 'b', name: '', spec: '', small: '재공품>x' }]) && !/777|비밀/.test(JSON.stringify(v)), '자재 결과 = 완료만 · 단가·거래처 없음'); }
재(!('undefined' in 창고) && Object.keys(창고).sort().join() === ['값', '결과표', '시각', '표'].sort().join(), '문서 칸 = 표·결과표·시각·값');
console.log(빨강 ? `빨강 ${빨강}` : '모두 초록'); process.exit(빨강 ? 1 : 0);
