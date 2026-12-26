/* 단품추천 시험 — node 발주역입력/tools/단품추천시험.mjs · 지어낸 자료 + 가짜 파이어베이스(바깥 통신 막음)로 로앤 · 이룸산업 · 재단 화면을 띄움.
   보임(빈 제품명 · 다른 명세에서 고른 것) · 안 보임(고른 것 있음 · 뺀 것 · 업체별 단품명에 없는 코드 · 공유 주소) · 안 누르면 쓰기 0 · 누르면 그 제품명 문서만(로앤 ↔ 이룸 두 쪽, 묶음 그대로). Playwright · 크롬 자리 = PLAYWRIGHT · CHROME */
import { createRequire } from 'node:module'; import { fileURLToPath } from 'node:url'; import fs from 'node:fs'; import path from 'node:path'; import assert from 'node:assert/strict';
const PW = process.env.PLAYWRIGHT || '/Applications/ChatGPT.app/Contents/Resources/cua_node/lib/node_modules/playwright', CHROME = process.env.CHROME || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
if(!fs.existsSync(PW) || !fs.existsSync(CHROME)){ console.log('안 돌림 — Playwright 나 크롬이 이 기계에 없음'); process.exit(2); }
const { chromium } = createRequire(import.meta.url)(PW), R = fileURLToPath(new URL('../../', import.meta.url)), T = { '.html':'text/html', '.js':'text/javascript', '.css':'text/css' };
const FB = fs.readFileSync(new URL('./칸속도시험.mjs', import.meta.url), 'utf8').match(/const FB=`([\s\S]*?)`;\nconst T/)[1];
const 자료 = () => { const S = window.__S = {}, B = 'artifacts/vivivic-4b7ef/public/data/', 단 = (c, n) => ({ 단품코드:c, 단품명:n }), 넣 = (자, p, x) => S[B + 자 + '/' + p.replace(/\s/g, '_')] = { 제품명:p, ...x };
  S[B + '발주역입력_업체별단품/_업체목록'] = { 업체들:[] }; S[B + '발주역입력_업체별단품/조혼가구'] = { 칸:['단품코드', '단품명', '매입처'], 줄:[['z1', '시험단품 z1', ''], ['z4', '마마 장 크림버치', ''], ['z5', '마마 장 화이트', '']].map(v => ({ v })) }; S[B + '발주역입력_업체별단품/본사'] = { 칸:['단품코드', '단품명', '매입처'], 줄:[...['u1', 'u2', 'u3'].map(c => [c, '시험단품 ' + c, '']), ['u4', '마마 장 크림버치', ''], ['u5', '마마 장 화이트', '']].map(v => ({ v })) };
  const K = ['품번', '품명', '규격', '품목자산분류', '모품목(상위 품번)']; S[B + '발주역입력_영림원품목등록/_시트목록'] = { 시트들:[{ 이름:'품목등록업로드', 칸:K, 조각:1 }] };   /* 맞는 사이즈 부속이 있는 단품만 로앤·이룸 목록에 나옴 */
  S[B + '발주역입력_영림원품목등록/품목등록업로드_1'] = { 줄:['u3', 'u4', 'u5'].flatMap(c => [[c, '단품 ' + c, '', '제품', ''], [c + '-1', '단품 ' + c + '_상판', '504*300', '반제품', c]]).map(v => ({ v })) };
  const 제 = ['가 장(W)', '나 장(W)', '다 장(W)', '라 장(W)', '마마 장(W)'];   /* 가 = 추천 · 나 = 이미 고름 · 다 = 뺐음 · 라 = 없는 코드 · 마 = 다른 명세에도 없음 */
  for(const 쪽 of ['로앤', '이룸']){ S[B + `발주역입력_${쪽}/_달목록`] = { 달들:['2026-01'] }; S[B + `발주역입력_${쪽}/2026-01`] = { 칸:['제품명', '품목', '출고업체명', '수량', '보링단가', '보링 가공비'], 줄:제.map((p, i) => ({ v:[p, '상판 ' + (500 + i) + '*300', 'ING', 1, 1, 1] })) }; }
  S[B + '발주역입력_재단/_달목록'] = { 달들:['2026-01'] }; S[B + '발주역입력_재단/2026-01'] = { 칸:['제품명', '품목', '사이즈', '재단수량', '출고예정일(입고처) / 출고일'], 줄:제.map((p, i) => ({ v:[p, '상판', (500 + i) + '*300', 1, '1/2(조혼) / 1/3'], g:[i, i, i, i, i] })) };
  const 쪽 = decodeURIComponent(location.pathname), 이 = 쪽.includes('로앤') ? '발주역입력_로앤_단품' : 쪽.includes('이룸') ? '발주역입력_이룸_단품' : '발주역입력_단품연결', 남 = 이 === '발주역입력_로앤_단품' ? '발주역입력_이룸_단품' : '발주역입력_로앤_단품';
  넣(남, '가장(W)', { 단품들:[단('u1', '옛이름'), 단('U2', '')] }); 넣(남, '나 장(W)', { 단품들:[단('u1', '')] }); 넣(남, '다 장(W)', { 단품들:[단('u1', '')] }); 넣(남, '라 장(W)', { 단품들:[단('없음9', '없는 단품')] });
  넣(이, '나 장(W)', { 단품들:[단('u3', '시험단품 u3')] }); 넣(이, '다 장(W)', { 단품들:[], 뺀단품들:['u1'] }); };
const b = await chromium.launch({ executablePath:CHROME, args:['--no-sandbox'] });
for(const [쪽, 뒤] of [['로앤', ''], ['이룸산업', ''], ['재단', ''], ['재단', '?공유=에이엠티']]){
  const p = await b.newPage({ viewport:{ width:1300, height:800 } }), 틀림 = []; p.on('pageerror', e => 틀림.push(e.message)); p.on('dialog', d => d.accept());
  await p.route('**/*', r => { const u = new URL(r.request().url()); if(u.host.includes('gstatic') && u.pathname.includes('firebase')) return r.fulfill({ contentType:'text/javascript; charset=utf-8', body:FB });
    if(u.host !== 'localhost') return r.abort(); const f = R + decodeURIComponent(u.pathname); if(!fs.existsSync(f) || fs.statSync(f).isDirectory()) return r.fulfill({ status:404, body:'' }); r.fulfill({ contentType:(T[path.extname(f)] || 'application/octet-stream') + '; charset=utf-8', body:fs.readFileSync(f) }); });
  await p.addInitScript(자료); await p.goto('http://localhost/발주역입력/' + 쪽 + '.html' + 뒤); await p.waitForTimeout(3000);
  const 봄 = () => p.evaluate(() => Object.fromEntries([...document.querySelectorAll('#속 .vk')].map(v => [v.dataset.p.slice(0, 1), { 추:[...v.querySelectorAll('.추단')].map(x => x.dataset.추천), 글:v.querySelector('.dl').textContent, 고른:[...v.querySelectorAll('.dn')].map(x => x.dataset.c) }])));
  let s = await 봄(); const 쓴 = () => p.evaluate(() => window.__writes.slice());
  const 묶 = 쪽 !== '재단'; assert.deepEqual(s.가.추, 뒤 ? [] : 묶 ? ['추천 시험단품 u1 u1 + 시험단품 u2 u2'] : ['추천 시험단품 u1 u1', '추천 시험단품 u2 u2'], 쪽 + 뒤); assert.equal(s.가.글, '', '칸 글에 안 섞임');
  for(const k of ['나', '다', '라', '마']) assert.deepEqual(s[k].추, [], 쪽 + ' ' + k); assert.deepEqual(await 쓴(), [], '안 누르면 쓰기 0');
  { const 목 = () => p.evaluate(() => [...document.querySelectorAll('.vpd div[data-i]')].map(d => d.textContent)); await p.click('.vk[data-p="마마 장(W)"] .추가'); await p.waitForTimeout(300); let l = await 목(); const 앞 = 쪽 === '재단' ? ['z5', 'z4'] : ['u5', 'u4']; assert(l.length > 1 && 앞.every((c, i) => l[i].includes(c)), 쪽 + ' 처음 차례 ' + l); if(process.env.SHOT) await p.screenshot({ path:process.env.SHOT + 쪽 + '_목록.png' });
    await p.keyboard.type('시험'); await p.waitForTimeout(200); l = await 목(); assert(l.length && l.every(x => x.includes('시험단품')), '친 글 = 전 차례 ' + l); await p.keyboard.press('Escape'); await p.waitForTimeout(200); assert.deepEqual(await 쓴(), []); }
  if(!뒤){ if(process.env.SHOT) await p.screenshot({ path:process.env.SHOT + 쪽 + '.png' });
    await p.click('.vk[data-p="가 장(W)"] .추단'); await p.waitForTimeout(500); s = await 봄(); const 고 = 묶 ? ['u1', 'u2'] : ['u1'], 남은 = 묶 ? [] : ['추천 시험단품 u2 u2']; assert.deepEqual(s.가.고른, 고); assert.deepEqual(s.가.추, 남은, '나머지는 계속 보임');
    const w = await 쓴(); assert.equal(w.length, 묶 ? 2 : 1);   /* 로앤 ↔ 이룸 은 두 쪽에 같이 저장 — 짝 쪽 단품도 그대로 */
    for(const k of w){ assert(/_단품\/|_단품연결\//.test(k), k); const x = await p.evaluate(k => window.__S[k], k); assert.equal(x.제품명, '가 장(W)'); assert.deepEqual(x.단품들.map(d => d.단품코드), 고); }
    await p.click('#고름 .chip[data-m="누계"]'); await p.waitForTimeout(700); s = await 봄(); assert.deepEqual(s.가.고른, 고, '누계'); assert.deepEqual(s.가.추, 남은, '누계'); }
  assert.deepEqual(틀림, [], 쪽 + ' 오류'); console.log(쪽 + 뒤, '통과'); await p.close(); }
await b.close();
