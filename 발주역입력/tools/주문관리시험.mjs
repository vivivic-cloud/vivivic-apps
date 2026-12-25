/* 주문관리(발주준비.html?주문) · 주문묶기.js 시험 — 모두 지어낸 자료, 창고·입력폼은 흉내(밖으로 나가는 것 0).
   돌리기: node tools/주문관리시험.mjs [그림 폴더]  (playwright 가 있는 곳) */
import { createRequire } from 'module'; import fs from 'fs'; import path from 'path'; import { fileURLToPath } from 'url';
const require = createRequire(import.meta.url), 집 = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const { chromium } = require('playwright'), { 묶기, 구성끊기 } = require('../주문묶기.js');
let 빨강 = 0; const 재 = (참, 말) => { console.log((참 ? '  ✓ ' : '  ✗ ') + 말); if (!참) 빨강++; }, 같 = (a, b, 말) => 재(JSON.stringify(a) === JSON.stringify(b), `${말}: ${JSON.stringify(a)}`);

/* 1. 셈 */
const 단품줄 = ['Aa_1\t가짜 책상\t판매중\t3', 'b2\t가짜 의자+쿠션\t판매중\t', 'c3\t가짜 옷장\t판매중\t', 'd4\t같은 이름\t판매중\t', 'd5\t같은 이름\t판매중\t', 'e6\t가짜 선반\t판매중\t', 'f7\t가짜 폐기장\t판매중\t'];
const 상품줄 = ['P1\t책상 세트\t판매중\tAa_1,b2,b2', 'p2\t옷장\t판매중\tc3', 'p3\t묶음\t판매중\td4,e6', 'p4\t사라진 단품\t판매중\tzz9', 'p5\t폐기장\t판매중\tf7'];
const 날들 = [
  ['2026-01-02', [['', '몰', 'p1', '책상 세트', '가짜 의자+쿠션+가짜 책상+가짜 의자+쿠션', 2, 3], ['취소', '몰', 'P1', '책상 세트', '가짜 책상+가짜 의자+쿠션+가짜 의자+쿠션', 1, 1],
    ['', '몰', 'p2', '옷장', '가짜 선반', 1, 1], ['', '몰', 'p2', '옷장', '옛 이름 옷장', 4, 5], ['', '몰', 'p4', '사라진 단품', '무엇', 1, 1], ['', '몰', '없는상품', '목록에 없음', '가짜 옷장', 1, 2], ['', '몰', 'p5', '폐기장', '가짜 폐기장', 1, 1]]],
  ['2026-02-01', [['', '몰', 'p3', '묶음', '같은 이름+가짜 선반', 1, 1], ['AS', '몰', 'p1', '책상 세트', '같은 이름', 1, 1]]]];
const 답 = 묶기({ 날들, 상품줄, 단품줄, 매입처: { aa_1: '본사-A공장-1', B2: '본사-사입1(가짜)', c3: '본사-A공장-1', e6: '유한가구', f7: '가짜공장', d4: '가짜공장' } });
같(구성끊기('가+나', new Set(['가', '나', '가+나'])), ['가+나'], '이름 안의 + = 긴 이름 먼저');
같(답.셈.전체, { 같음: 5, 다름: 1, 이름: 5, 단품없음: 1, 상품없음: 1 }, '갈래마다 주문 줄');
같(답.달['2026-01'].합계, { 주문: 11, 정상: 10, 취소등: 1, 확인: 6 }, '1월 합계');
const 줄 = (m, 번) => 답.달[m].줄.find(r => r.번 === 번);
같([줄('2026-01', 'b2').건, 줄('2026-01', 'b2').량, 줄('2026-01', 'b2').취], [2, 6, 1], '상품에 2개 든 단품 = 수량 두 배 · 취소는 수량에서 빠지고 따로');
같([줄('2026-01', 'e6').건, 줄('2026-01', 'e6').확], [1, 0], '구성이 다르면 주문 때 구성');
같([줄('2026-01', 'c3').건, 줄('2026-01', 'c3').확], [4, 4], '이름을 못 찾으면 지금 연결 + 확인 필요');
같(줄('2026-01', '없는상품').사, '단품 연결 없음', '상품목록에 없는 상품');
const 배열속배열 = v => Array.isArray(v) ? v.some(x => Array.isArray(x) || 배열속배열(x)) : v && typeof v === 'object' ? Object.values(v).some(배열속배열) : false;
재(!배열속배열(답.달) && !Object.values(답.상품).flat().some(배열속배열), '창고 문서에 배열 속 배열 없음');

/* 2. 화면 */
const 문서 = { 발주역입력_영림원품목등록: { _시트목록: { 시트들: [{ 이름: '품목등록업로드', 칸: ['품명', '품번', '규격', '품목자산분류', '모품목(상위 품번)', '합판코드', '필름코드'] }] } },
  벤더피아연동_주문관리: 답.달, 벤더피아연동_주문상품: Object.fromEntries(Object.entries(답.상품).flatMap(([m, 묶]) => 묶.map((줄, i) => [`${m}_${i + 1}`, { 월: m, 줄 }]))),
  발주역입력_발주준비: { '2026-01': { 줄: [{ 사: '본사-사입1(가짜)', 번: 'b2', 명: '가짜 의자+쿠션', 건: 1, 량: 1 }, { 사: '본사-A공장-1', 번: 'Aa_1', 명: '가짜 책상', 건: 1, 량: 1 }] } },
  납품내역_단품목록: { 단품_1: { 줄: 단품줄 } }, 납품내역_상품목록: { 상품_1: { 줄: 상품줄 } },
  발주역입력_조혼출고_구분: { a: { 단품들: [{ 코드: 'C3' }] }, b: { 구분: '가공', 단품들: [{ 코드: 'Aa_1' }] } }, 발주역입력_수입관리: { _단품연결: { 명칭: { n1: { 코드들: ['f7'], 거래처: 'FAKECO', 단서: 'x' } } } } };
const 완 = { status: '완료', state: '사용', asset: '제품' };
const 폼 = { erp_items: [{ id: 1, code: 'aa_1', name: '가짜 책상', ...완 }, { id: 2, code: 'f7', name: '가짜 폐기장', ...완, state: '폐기' }], erp_boms: [{ id: 1, pcode: 'aa_1', status: '완료' }],
  erp_itemflows: [{ id: 1, code: 'aa_1', status: '완료' }], erp_itemmats: [{ id: 1, code: 'aa_1', status: '완료' }], erp_itemwcs: [{ id: 1, code: 'aa_1', status: '완료' }], erp_contracts: [], erp_materials: [], erp_vendors: [],
  erp_workcenters: [{ id: 1, name: '본사-A공장-1', kind: '자체생산', status: '완료' }], erp_prices: [{ id: '명세서_진아산업_2026-01', 서류: [{ 줄: [{ 품목: '[제품] 가짜선반' }] }] }] };
const 가짜 = `const D=${JSON.stringify({ 문서, 폼 })};window.__쓰기=0;
export const initializeApp=(c,n)=>({name:n||'[DEFAULT]'}),getApps=()=>[],getAuth=a=>({app:a,currentUser:{isAnonymous:a.name!=='erp-input'},authStateReady:async()=>{}}),onAuthStateChanged=(a,f)=>setTimeout(()=>f(a.currentUser),a.app.name==='erp-input'?60:20),signInAnonymously=async()=>{};
export const getFirestore=a=>a,collection=(d,...p)=>({p}),query=(c,...w)=>({p:c.p,w}),where=(k,o,v)=>({k,o,v}),documentId=()=>'__id';
export const getDocs=async q=>{const n=q.p.at(-1),L=q.p.length===1?(D.폼[n]||[]).map(x=>[String(x.id),x]):Object.entries(D.문서[n]||{});
 const ok=([id,x])=>(q.w||[]).every(({k,o,v})=>{const a=k==='__id'?id:x[k];return o==='=='?a===v:o==='in'?v.includes(a):o==='>='?a>=v:o==='<'?a<v:true});
 return {docs:L.filter(ok).map(([id,x])=>({id,data:()=>JSON.parse(JSON.stringify(x))}))}};
const 쓰=async()=>{window.__쓰기++};export{쓰 as setDoc,쓰 as updateDoc,쓰 as addDoc,쓰 as deleteDoc};export const doc=(d,...p)=>({p}),getDoc=async()=>({exists:()=>false,data:()=>({})}),onSnapshot=()=>()=>{};`;
const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 1280, height: 900 } }), 오류 = [];
p.on('pageerror', e => 오류.push(String(e)));
await p.route('**/*', r => { const u = new URL(r.request().url());
  if (u.hostname === 'www.gstatic.com') return r.fulfill({ contentType: 'text/javascript', body: 가짜 });
  if (u.hostname !== 'x.test') return r.abort();
  const f = path.join(집, decodeURIComponent(u.pathname)); return fs.existsSync(f) ? r.fulfill({ body: fs.readFileSync(f), contentType: f.endsWith('.html') ? 'text/html; charset=utf-8' : f.endsWith('.js') ? 'text/javascript; charset=utf-8' : 'text/css; charset=utf-8' }) : r.fulfill({ status: 404, body: '' }); });
const 열기 = async 끝 => { await p.goto('about:blank'); await p.goto('https://x.test/' + encodeURIComponent('발주역입력') + '/' + encodeURIComponent('발주준비.html') + 끝); await p.waitForFunction(() => document.querySelector('#속')?.children.length); await p.waitForTimeout(700); };
const 박스들 = () => p.$$eval('.박스들 a span', l => l.map(x => x.innerText.replace(/\n/g, '|'))), 표 = () => p.$$eval('.dpr-t', l => [...l[0].rows].map(r => [...r.cells].map(c => c.innerText.replace(/\s+/g, ' ').trim())));
const 찍기 = n => process.argv[2] && p.screenshot({ path: path.join(process.argv[2], n + '.png') });
await 열기('?주문'); let 박 = await 박스들(); await 찍기('주문관리_첫쪽');
재(박[0].startsWith('전체|주문 13줄|정상 11줄|등록 필요'), '전체 박스 = 합계: ' + 박[0]);
재(박.some(x => x.startsWith('조혼가구')) && 박.some(x => x.startsWith('진아산업')), '명세서 매입처로 박스가 나뉨: ' + 박.map(x => x.split('|')[0]).join(', '));
await 열기('?주문#' + encodeURIComponent('전체') + '/2026-01'); let 줄들 = await 표(); await 찍기('주문관리_전체_1월');
같(줄들[0], ['단품명', '상품명(코드)', '명세서 매입처', '매입처', '주문 줄', '수량', '취소·교환·반품·AS 줄', '연결', '입력폼 등록'], '전체 표 칸');
const 끝칸 = 줄들.slice(1).map(z => z.at(-1)), 첫완 = 끝칸.indexOf('완료'); 재(첫완 === 끝칸.length - 1, '미완료 먼저, 완료 다음(대소문자 다른 품번도 완료): ' + 끝칸.join(' / '));
재(끝칸.includes('폐기'), '폐기는 미완료');
const 옷장 = 줄들.find(z => z[0].includes('가짜 옷장')); 재(옷장[1] === '옷장 (p2)' && 옷장[2] === '조혼가구' && 옷장[7] === '확인 필요 4줄', '상품명(코드)·명세서 매입처·확인 필요: ' + 옷장.join(' | '));
재(줄들.find(z => z[0].includes('가짜 책상'))[2] === '명세서 없음', '가공 명세서는 매입처로 안 봄');
재(줄들.find(z => z[0].includes('폐기장'))[2] === 'FAKECO (확인 전)', '확인 전 수입 연결 표시');
await 열기('?주문#' + encodeURIComponent('본사-사입1(가짜)') + '/2026-01'); const 머리 = await p.innerText('.문머리'); 재(/확인 필요/.test(머리) && !/자체생산/.test(머리), '본사- 라도 워크센터등록 자체생산이 아니면 확인 필요: ' + 머리); await 찍기('주문관리_업체_1월');
await 열기('?주문#' + encodeURIComponent('본사-A공장-1') + '/2026-01'); 재(/본사 · 자체생산/.test(await p.innerText('.문머리')), '워크센터등록 자체생산: ' + await p.innerText('.문머리'));
await 열기(''); 박 = await 박스들(); 재(!박.some(x => x.startsWith('전체')), '발주준비에는 전체 박스 없음: ' + 박.join(', '));
await 열기('#' + encodeURIComponent('본사-A공장-1') + '/2026-01'); 같((await 표())[0], ['단품명', '발주 줄', '수량', '입력폼 등록', '자재'], '발주준비 표 칸 그대로');
재(await p.evaluate(() => window.__쓰기) === 0, '쓰기 0'); 재(!오류.length, '쪽 오류 0 ' + 오류.join(' / '));
await b.close(); console.log(빨강 ? `빨강 ${빨강}` : '모두 초록'); process.exit(빨강 ? 1 : 0);
