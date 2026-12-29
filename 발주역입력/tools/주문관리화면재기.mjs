/* 주문관리(발주준비.html?주문) 화면 재기 — 모두 지어낸 자료, 창고·입력폼은 흉내(밖으로 나가는 것 0). playwright 가 있는 곳에서만(올릴 때 검사는 안 돌림).
   돌리기: node tools/주문관리화면재기.mjs [그림 폴더] */
import { createRequire } from 'module'; import fs from 'fs'; import path from 'path'; import { fileURLToPath } from 'url'; import { 단품줄, 상품줄, 답 } from './주문묶기시험.mjs';
const require = createRequire(import.meta.url), 집 = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..'), { chromium } = require('playwright');
let 빨강 = 0; const 재 = (참, 말) => { console.log((참 ? '  ✓ ' : '  ✗ ') + 말); if (!참) 빨강++; }, 같 = (a, b, 말) => 재(JSON.stringify(a) === JSON.stringify(b), `${말}: ${JSON.stringify(a)}`);

const 문서 = { 발주역입력_영림원품목등록: { _시트목록: { 시트들: [{ 이름: '품목등록업로드', 칸: ['품명', '품번', '규격', '품목자산분류', '모품목(상위 품번)', '합판코드', '필름코드'] }] } },
  벤더피아연동_주문관리: 답.달, 벤더피아연동_주문상품: Object.fromEntries(Object.entries(답.상품).flatMap(([m, 묶]) => 묶.map((줄, i) => [`${m}_${i + 1}`, { 월: m, 줄 }]))),
  발주역입력_발주준비: { '2026-01': { 줄: [{ 사: '본사-사입1(가짜)', 번: 'b2', 명: '가짜 의자+쿠션', 건: 1, 량: 1 }, { 사: '본사-A공장-1', 번: 'Aa_1', 명: '가짜 책상', 건: 1, 량: 1 }] } },
  납품내역_단품목록: { 단품_1: { 줄: 단품줄 } }, 납품내역_상품목록: { 상품_1: { 줄: 상품줄 } },
  발주역입력_조혼출고_구분: { a: { 단품들: [{ 코드: 'C3' }] }, b: { 구분: '가공', 단품들: [{ 코드: 'Aa_1' }] } }, 발주역입력_수입관리: { _단품연결: { 명칭: { n1: { 코드들: ['f7'], 거래처: 'FAKECO', 단서: 'x' } } } } };
const 완 = { status: '완료', state: '사용', asset: '제품' };
const 폼 = { erp_items: [{ id: 1, code: 'aa_1', name: '가짜 책상', ...완 }, { id: 2, code: 'f7', name: '가짜 폐기장', ...완, state: '폐기' }], erp_boms: [{ id: 1, pcode: 'aa_1', status: '완료' }],
  erp_itemflows: [{ id: 1, code: 'aa_1', status: '완료' }], erp_itemmats: [{ id: 1, code: 'aa_1', status: '완료' }], erp_itemwcs: [{ id: 1, code: 'aa_1', status: '완료' }], erp_contracts: [], erp_materials: [{ id: 1, code: 'M-1', status: '완료', state: '사용' }], erp_vendors: [],
  erp_workcenters: [{ id: 1, name: '본사-A공장-1', kind: '자체생산', status: '완료' }], erp_prices: [{ id: '명세서_진아산업_2026-01', 서류: [{ 줄: [{ 품목: '[제품] 가짜선반' }] }] }] };
const 가짜 = `const D=${JSON.stringify({ 문서, 폼 })};window.__쓰기=0;
export const initializeApp=(c,n)=>({name:n||'[DEFAULT]'}),getApps=()=>[],getAuth=a=>({app:a,currentUser:{isAnonymous:a.name!=='erp-input'},authStateReady:async()=>{}}),onAuthStateChanged=(a,f)=>setTimeout(()=>f(a.currentUser),a.app.name==='erp-input'?60:20),signInAnonymously=async()=>{};
export const getFirestore=a=>a,collection=(d,...p)=>({p}),query=(c,...w)=>({p:c.p,w}),where=(k,o,v)=>({k,o,v}),documentId=()=>'__id';
window.__읽기=0;export const getDocs=async q=>{const n=q.p.at(-1);if(q.p.length===1&&n!=='erp_prices')window.__읽기+=(D.폼[n]||[]).length;const L=q.p.length===1?(D.폼[n]||[]).map(x=>[String(x.id),x]):Object.entries(D.문서[n]||{});
 const ok=([id,x])=>(q.w||[]).every(({k,o,v})=>{const a=k==='__id'?id:x[k];return o==='=='?a===v:o==='in'?v.includes(a):o==='>='?a>=v:o==='<'?a<v:true});
 return {docs:L.filter(ok).map(([id,x])=>({id,data:()=>JSON.parse(JSON.stringify(x))}))}};
const 쓰=async()=>{window.__쓰기++};export{쓰 as setDoc,쓰 as updateDoc,쓰 as addDoc,쓰 as deleteDoc};
/* 결과 문서는 쪽을 다시 열어도 남게 localStorage 에. window.__읽기 = 입력폼 상태 표에서 읽은 문서 수(거래명세서 erp_prices 뺌) · window.__망가짐 = 이 표 읽기를 실패시킴 */
const 둠=k=>JSON.parse(localStorage.getItem('창고:'+k)||'null'),본=[],그림=k=>{const v=둠(k);return{exists:()=>!!v,data:()=>v&&{...v,시각:v.시각&&{toDate:()=>new Date(v.시각)}}}};
export const doc=(d,...p)=>({k:p.join('/')}),getDoc=async()=>({exists:()=>false,data:()=>({})}),serverTimestamp=()=>'2026-12-26T06:40:00Z';
export const onSnapshot=(r,f)=>{본.push([r.k,f]);setTimeout(()=>f(그림(r.k)),30);return()=>{}};
export const getDocsFromServer=async q=>{if(window.__망가짐===q.p[0])throw Error('끊김');return getDocs(q)};
export const runTransaction=async(d,일)=>{const 쓸=[],답=await 일({get:async r=>그림(r.k),set:(r,v,o)=>쓸.push([r.k,o&&o.merge?{...(둠(r.k)||{}),...v}:v])});for(const[k,v]of 쓸){localStorage.setItem('창고:'+k,JSON.stringify(v));본.filter(x=>x[0]===k).forEach(x=>x[1](그림(k)))}return 답};`;
const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 1280, height: 900 } }), 오류 = [];
p.on('pageerror', e => 오류.push(String(e)));
await p.route('**/*', r => { const u = new URL(r.request().url());
  if (u.hostname === 'www.gstatic.com') return r.fulfill({ contentType: 'text/javascript', body: 가짜 });
  if (u.hostname !== 'x.test') return r.abort();
  const f = path.join(집, decodeURIComponent(u.pathname)); return fs.existsSync(f) ? r.fulfill({ body: fs.readFileSync(f), contentType: f.endsWith('.html') ? 'text/html; charset=utf-8' : f.endsWith('.js') ? 'text/javascript; charset=utf-8' : 'text/css; charset=utf-8' }) : r.fulfill({ status: 404, body: '' }); });
const 열기 = async 끝 => { await p.goto('about:blank'); await p.goto('https://x.test/' + encodeURIComponent('발주역입력') + '/' + encodeURIComponent('발주준비.html') + 끝); await p.waitForFunction(() => document.querySelector('#속')?.children.length); await p.waitForTimeout(700); };
const 박스들 = () => p.$$eval('.박스들 a span', l => l.map(x => x.innerText.replace(/\n/g, '|'))), 표 = () => p.$$eval('.dpr-t', l => [...l[0].rows].map(r => [...r.cells].map(c => c.innerText.replace(/\s+/g, ' ').trim())));
const 찍기 = n => process.argv[2] && p.screenshot({ path: path.join(process.argv[2], n + '.png') });
await 열기('?주문'); 재(!(await 박스들())[0].includes('등록 필요') && /아직 업데이트하지/.test(await p.innerText('.폼업뎃')) && await p.evaluate(() => window.__읽기) === 0, '아직 업데이트 전: 상태 없음 · 입력폼 읽기 0');
const 누름 = async () => { await p.click('.폼업뎃 button'); await p.waitForFunction(() => !document.querySelector('.폼업뎃 button').disabled); return p.innerText('.폼업뎃 span'); };
재(/ 상태$/.test(await 누름()) && (await 박스들())[0].includes('등록 필요'), '업데이트 누르면 상태와 시각이 나옴: ' + await p.innerText('.폼업뎃 span'));
const 둔 = await p.evaluate(() => JSON.stringify(Object.entries(localStorage).filter(x => x[0].startsWith('창고:')))); 재(!/본사|가구|FAKE|가짜/.test(둔), '저장한 결과에 거래처·이름 없음');
await p.evaluate(() => { window.__망가짐 = 'erp_boms'; }); 재(/전 상태 그대로/.test(await 누름()) && (await 박스들())[0].includes('등록 필요') && await p.evaluate(() => JSON.parse(Object.entries(localStorage).find(x => x[0].startsWith('창고:'))[1]).결과표) === 1, '한 표를 못 읽으면 마지막 결과 그대로');
await 열기('?주문'); 재(await p.evaluate(() => window.__읽기) === 0, '다시 열 때 입력폼 읽기 0'); let 박 = await 박스들(); await 찍기('주문관리_첫쪽');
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
await 열기(''); 재(await p.evaluate(() => window.__읽기) === 0 && (await 박스들())[0].includes('등록 필요'), '발주준비도 저장된 마지막 상태(입력폼 읽기 0)'); 박 = await 박스들(); 재(!박.some(x => x.startsWith('전체')), '발주준비에는 전체 박스 없음: ' + 박.join(', '));
await 열기('#' + encodeURIComponent('본사-A공장-1') + '/2026-01'); 같((await 표())[0], ['단품명', '발주 줄', '수량', '입력폼 등록', '자재'], '발주준비 표 칸 그대로');
재(/ 상태$/.test(await 누름()), '발주준비에서도 입력폼 업데이트'); 재(await p.evaluate(() => window.__쓰기) === 0, '쓰기 0'); 재(!오류.length, '쪽 오류 0 ' + 오류.join(' / '));
await b.close(); console.log(빨강 ? `빨강 ${빨강}` : '모두 초록'); process.exit(빨강 ? 1 : 0);
