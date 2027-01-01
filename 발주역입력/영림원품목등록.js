/* 영림원품목등록 셈·화면 — 영림원품목등록.html · 영림원품목등록_등록중.html 이 같이 씀. 판 기록 = 영림원품목등록.html 머리.
   window.작업쪽 = true(등록중 쪽) = 입력폼 자료 고정(새로고침 때만) · 입력 저장 묶음(0.7초) · 내 저장 메아리 안 셈 · 완료 제품 숨김. */
const 작업쪽 = !!window.작업쪽;
/* v2.224.0 보기흐름 = 화면 「기존 / 조혼」 · 거름 = 지금 셈이 보는 줄(null = 전체) — 흐름 탭(보이기·확인필요·탭 숫자) = 보기흐름 줄만 · 설정 탭·보내기 셈·폼남은 = 전체(셈은 전과 같음) · 보내기 쓰기 = 보내기흐름 줄만 새 값, 다른 흐름 줄 = 저장 값 그대로 */
let 보기흐름 = '기존', 거름 = '기존', 보내기흐름 = null, 흐름표지 = undefined;   /* 흐름표지 = 보내기 `_흐름` {조혼:[품번], 공용:[품번]} — 입력폼 받기 상자도 이것으로 나눔 */
const 흐름맞 = r => !거름 || !!(r && r.조혼) === (거름 === '조혼');
function 거름으로(g, f){ const 앞 = 거름; if(앞 === g) return f(); 거름 = g; 캐시비움(); try{ return f(); } finally{ 거름 = 앞; 캐시비움(); } }
const 전체로 = f => 완료넣고(() => 거름으로(null, f));
/* v2.225.0 — 열 때 = 입력폼 완료 제품(제품 6 메뉴 + 외주계약 줄 모두 완료 = 작업완료)은 화면·확인필요 셈에서 뺌(잠금은 저장된 보내기 + 폼결과라 그대로).
   보내기 셈·설정 탭·폼남은·흐름 나눔(전체로·흐름번셈) = 완료 제품 넣고 셈(전과 같음). 「완료 보기」·「등록저장」 = 뺀 것을 도로 넣어 셈.
   뺌정함 = false(보내기·폼결과 받기 전) = 화면 셈에 제품을 아직 안 넣음 · 반제품 품번을 다른 제품과 같이 쓰는 완료 제품은 안 뺌 · 연 뒤에는 줄어들기만(완료가 풀리면 다시 넣음) */
let 뺀제품 = new Set(), 뺌정함 = false, 완료넣기 = 0;
function 완료넣고(f){ if(완료넣기 || (뺌정함 && !뺀제품.size)) return f(); 완료넣기++; 캐시비움(); try{ return f(); } finally{ 완료넣기--; 캐시비움(); } }
let 흐름번메모 = null;   /* v2.374.0 등록저장 보내기 9가지가 같은 흐름 셈(표 전체를 흐름마다 6번 다시 셈)을 9번 되풀이하던 것 → 보내기다쓰기 동안 한 번(그 사이 화면 자료 안 바뀜 · 결과 같음) */
function 흐름번셈(){ return 흐름번메모 || 흐름번셈속(); }
function 흐름번셈속(){ const 번 = g => 완료넣고(() => 거름으로(g, () => { const a = new Set(); (보일품목() || []).forEach(o => a.add(o.p)); (재공품들() || []).forEach(z => z.번 && a.add(z.번)); return a; }));
  const 기 = 번('기존'), 조 = 번('조혼'), 옛 = 흐름표지 || {};
  /* v2.294.0 등록저장 대상 = 입력폼 품목 「완료」 아닌 제품(품목등록업로드에 보이는 제품)과 그 부속·재공품만 */
  const 대상 = 완료넣고(() => { const 대 = new Set(); for(const g of ['기존', '조혼']) 거름으로(g, () => { const 목 = 보일품목() || [], 제 = new Set(목.filter(o => !o.반 && 등록잠긴번(o.p) !== '입력폼 품목 완료' && !단품없는번(o.p)).map(o => o.p));   /* v2.298.0 업체별 단품명에 없는 제품 = 등록 안 함 */
    목.forEach(o => { if(o.반 ? 제.has(o.모) : 제.has(o.p)) 대.add(o.p); }); (재공품들() || []).forEach(z => { if(z.번 && 대.has(z.p)) 대.add(z.번); }); }); return 대; });
  /* v2.323.0 「품목만 완료된 제품의 빠진 메뉴 다시 보내기」 — 입력폼 품목 완료 제품(단품명 있는 것)과 그 반제품·재공품 = 완대상: 입력폼 문서가 하나도 없는 줄(빈 자리)만 새로 보냄(흐름합침) · 문서 있는 메뉴·줄 = 전과 같이 옛 줄 그대로 */
  const 완대상 = 완료넣고(() => { const 대 = new Set(); for(const g of ['기존', '조혼']) 거름으로(g, () => { const 목 = 보일품목() || [], 제 = new Set(목.filter(o => !o.반 && 등록잠긴번(o.p) === '입력폼 품목 완료' && !단품없는번(o.p)).map(o => o.p));
    목.forEach(o => { if(o.반 ? 제.has(o.모) : 제.has(o.p)) 대.add(o.p); }); (재공품들() || []).forEach(z => { if(z.번 && 대.has(z.p)) 대.add(z.번); }); }); for(const c of 대상) 대.delete(c); return 대; });
  return { 조혼:new Set([...(옛.조혼 || []), ...조].filter(c => !기.has(c))), 공용:new Set([...조].filter(c => 기.has(c))), 대상, 완대상 }; }
/* v2.298.0
   제품 품번(원번)이 업체별 단품명 단품코드에 없음 = 그 제품·반제품·재공품은 등록저장 대상 밖(입력폼 문서가 있는 옛 줄만 그대로) · 단품명을 아직 못 받았으면 모두 밖(등록저장도 막음) */
const 단품없는번 = p => !단품업체 || !단품업체.has(원번(String(p ?? '').trim()));
const 흐름속 = (번, 흐, c) => { c = String(c ?? '').trim(); return (흐 === '조혼' ? 번.조혼.has(c) || 번.공용.has(c) : !번.조혼.has(c)) && (!번.대상 || 번.대상.has(c)); };
const 흐름메뉴 = ['품목등록업로드', '자재등록(재공품)', 'BOM등록업로드', '품목별공정흐름유형등록', '제품별공정별소요자재등록', '제품별공정별워크센터등록', '외주계약등록'];
function 흐름전환(g){
  if(g === 보기흐름 || (window.등록저장도는 && 등록저장도는())) return;
  보기흐름 = 거름 = g; 정렬모두풀기();   /* v2.327.0 흐름 바꿈 = 원래 차례 */
  document.querySelectorAll('#흐름전환 .chip').forEach(b => b.classList.toggle('on', b.dataset.흐 === g));
  { const a = document.getElementById('질문표링크'); if(a) a.href = g === '조혼' ? '질문표.html' : '질문표.html?표=기존품목등록'; }   /* v2.245.1 기존 = 질문표 「기존」 메뉴 · 조혼 = 질문표(조혼) */
  다시셈(); }
function 다시셈(){   /* 보는 줄이 바뀜(흐름 전환 · 완료 제품 빼기·넣기) → 화면 셈 처음부터 */
  캐시비움(); 계산자리 = ''; 품목열쇠 = ''; BOM거름 = ''; for(const k in 확인차례) delete 확인차례[k];
  document.querySelectorAll('#고름 .흐름줄 .chip.저장막힌').forEach(b => { b.classList.remove('저장막힌'); b.removeAttribute('title'); });
  고른제품바뀜();
  for(const u of 흐름메뉴){ const d = 계산시트[u]; if(!d) continue; let 짠 = null; try{ 짠 = d.짜(); if(u===공소시트) 짠 = 소요폼줄(짠); }catch(e){}
    document.querySelectorAll(`#고름 .chip[data-t][data-u="${CSS.escape(u)}"]`).forEach(b => { b.textContent = 짠 ? `${b.dataset.t} ${(짠[b.dataset.t] || []).length}` : b.dataset.t; }); }
  흐름상태예약(); try{ 등록저장칠(); }catch(e){} }
document.addEventListener('click', e => { const b = e.target.closest && e.target.closest('#흐름전환 .chip'); if(b) 흐름전환(b.dataset.흐); });
const 창고자리 = ['artifacts','vivivic-4b7ef','public','data','발주역입력_영림원품목등록'];
/* vv2.5.2 보이는 글만 바꿈(창고·원본 엑셀 사본은 그대로, 비교·열쇠는 원래 글자) */
const 별명 = v => typeof v==='string' ? v.replace(/유한가구/g,'진아산업') : v;
let 시트들 = [], 받은 = {}, 고른 = '', 답했나 = false;

const 글 = v => String(v ?? '').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/"/g,'&quot;').replace(/\n/g,'<br>');
function 목상태(큰,작,까닭){
  const el=document.getElementById('목상태'); el.style.display='block';
  el.innerHTML = `<div class="big">${큰}</div>` + (작?`<div class="sub">${작}</div>`:'') + (까닭?`<div class="why">${까닭}</div>`:'');
}
window.목록못읽음 = (큰,까닭) => { 답했나=true; 목상태(큰,'',까닭||''); };
setTimeout(() => { if(!답했나) 목상태('창고에 닿지 못했습니다'); }, 20000);

const 문서이름 = u => String(u).replace(/\//g,'／');

/* ── v2.32.0 빈 열 접기
   #속 안 모든 .dpr-t: 머리가 필수(th.필수 빨강)가 아니고, 그 열 모든 줄 칸이 빈 글자면 th·td 에 .접힘(화면에서만 숨김 — 표·값·복사·저장은 그대로).
   남기는 열: 필수 · 값 있는 칸 · 입력 칸(td.편 — 숨기면 입력을 못 함) · 모자람 칸(주황 = 채울 자리 표시). 펼쳐보기(body.펼침) = 모두 보임.
   #속 이 바뀌면(시트 바꿈·입력·편집·자료 갱신) 다시 셈 → 값이 생긴 열은 저절로 풀림. */
function 열접기(){ return;   /* v2.119.0 빈 열 접기 없앰 — 열은 늘 그 자리 */
  const 속 = document.getElementById('속'); if(!속) return;
  for(const t of 속.querySelectorAll('table.dpr-t')){
    const 머 = t.tHead && t.tHead.rows[t.tHead.rows.length-1]; if(!머) continue;
    const n = 머.cells.length, 둠 = new Array(n).fill(false), 줄 = [...t.tBodies].flatMap(b => [...b.rows]);
    if(줄.some(r => r.cells.length !== n)) continue;   /* 칸 수가 다른 표(합친 칸)는 안 건드림 */
    for(let i=0;i<n;i++) if(머.cells[i].classList.contains('필수')) 둠[i] = true;
    for(const r of 줄) for(let i=0;i<n;i++){ if(둠[i]) continue; const c = r.cells[i];
      if(c.textContent.trim() || c.querySelector('input,select,textarea') || c.classList.contains('편') || c.classList.contains('모자람') || c.classList.contains('꼭')) 둠[i] = true; }   /* v2.109.1 빨강 칸 든 열은 안 접음 */
    for(let i=0;i<n;i++){ const 접 = !둠[i];
      if(머.cells[i].classList.contains('접힘') !== 접){ 머.cells[i].classList.toggle('접힘', 접); for(const r of 줄) r.cells[i].classList.toggle('접힘', 접); } }
  }
}
let 접기틀 = 0;
/* v2.119.0 빈 열 접기 지켜보기 없앰 */

window.목록읽기 = async function(){
  try{
    const { doc, getDoc } = window.fbRead;
    const 목 = await getDoc(doc(window.db, ...창고자리, '_시트목록'));
    답했나 = true;
    시트들 = (목.exists() && 목.data().시트들) || [];
    if(!시트들.length){ 목상태('창고에 영림원품목등록이 없습니다'); return; }
    document.getElementById('목상태').style.display='none';
    /* v2.49.0 탭 차례 = 앞 단계 등록이 끝나야 다음 단계를 등록할 수 있는 차례 — 재공품이 BOM 모품목이라 BOM 앞 · 원부자재(참고)는 뒤 */
    const 차례 = [품목시트, '자재등록(재공품)', BOM시트, '품목별공정흐름유형등록', 공소시트, '제품별공정별워크센터등록', '외주계약등록', '공정별/품목별 워크센터 기본값', '본사창고관리', '가공단가관리', 구매자재, 매칭자리명, '공통반자재', '폐기품번 변경', '기록', 담당자자리명];   /* v2.296.0 자재매칭 = 구매자재설정 뒤 */   /* v2.216.0 구매자재설정 = 가공단가관리 뒤 */   /* v2.60.0 설정 탭 = 등록 탭 뒤 · 원부자재 앞 */
    const 창이름 = 시트들.map(t => t.이름), 뒤 = 창이름.filter(n => !차례.includes(n) && n!=='원부자재').concat(['원부자재']);
    const 탭들 = 차례.concat(뒤).filter((n, k, a) => a.indexOf(n)===k && (창이름.includes(n) || 계산시트[n] || n===구매자재));
    const 흐름탭 = 차례.slice(0, 차례.indexOf('외주계약등록') + 1), 단추 = u => `<button class="chip" data-u="${글(u)}">${글(u)}</button>`;   /* v2.73.0 등록 흐름 한 줄(→ 차례) · 기타 메뉴 다음 줄 */
    const 흐름단추 = u => { const 갈 = 계산시트[u] && Object.keys(계산시트[u].탭); return 갈 && 갈.length > 1 ? `<span class="갈래">${단추(u)}<span class="갈래선"></span><span class="갈래목">${갈.map(t => `<button class="chip" data-u="${글(u)}" data-t="${글(t)}">${글(t)}</button>`).join('')}</span></span>` : 단추(u); };   /* v2.84.0 하위 탭 = 흐름 안 두 갈래 */
    document.getElementById('고름').innerHTML = '<div class="흐름줄">' + 탭들.filter(u => 흐름탭.includes(u)).map(흐름단추).join('<span class="흐름화살">→</span>') + '<span class="흐름화살">→</span><span class="저장묶음"><button class="chip" id="등록저장">등록저장</button><span class="흐름표 폼남은" id="폼남은"></span></span></div>';
    if(작업쪽 && !document.getElementById('새로고침')){ const h = document.querySelector('.머리줄 h1'); if(h) h.insertAdjacentHTML('afterend', '<button class="chip" id="새로고침">새로고침</button>'); }   /* v2.199.0 등록중 쪽 = 제목 옆(흐름 줄은 이미 화면 폭 끝) */   /* v2.195.0 */
    if(!document.getElementById('흐름전환')){ const h = document.querySelector('.머리줄 h1'); if(h) h.insertAdjacentHTML('afterend', '<span id="흐름전환"><button class="chip on" data-흐="기존">기존</button><button class="chip" data-흐="조혼">조혼</button></span>'); }   /* v2.224.0 */
    try{ 등록저장칠(); }catch(e){}
    /* v2.382.0 입력설정 단추 = 하는 일끼리 묶음(단추 이름·기능 그대로) */
    const 설정묶음 = [['자재', [구매자재, 매칭자리명, '공통반자재', '원부자재']], ['공정·단가', ['공정별/품목별 워크센터 기본값', '본사창고관리', '가공단가관리']], ['확인할 일', [담당자자리명]], ['기록', ['폐기품번 변경', '기록']]];
    const 설정탭 = 탭들.filter(u => !흐름탭.includes(u)), 묶인 = 설정묶음.flatMap(g => g[1]), 덩이 = (이름, 속) => `<span class="설정묶음"><b>${이름}</b>${속}</span>`;
    document.querySelector('#설정 .기타줄').innerHTML = 설정묶음.map(([이름, 들]) => { const 있 = 들.filter(u => 설정탭.includes(u)); return 있.length ? 덩이(이름, 있.map(단추).join('')) : ''; }).join('')
      + 설정탭.filter(u => !묶인.includes(u)).map(단추).join('')
      + `<button class="chip" data-u="${추가}" hidden>${추가}</button><button class="chip" data-u="${방법}">${방법}</button><button class="chip" id="완료접기"${작업쪽 ? ' hidden' : ''}>완료 보기</button><span id="폼상태" class="폼상태"></span>`; document.getElementById('설정').hidden = false;
    document.querySelectorAll('.탭단추 .chip[data-u]').forEach(b => b.onclick = () => { if(b.dataset.t) 계산탭[b.dataset.u] = b.dataset.t; 시트고름(b.dataset.u); });
    { const b = document.getElementById('완료접기'); b.onclick = 완료접바꿈; b.onmouseenter = 완료접단추; 완료접단추(); }   /* v2.187.0 */
    흐름상태예약();   /* v2.81.0 */

    시트고름((()=>{ try{ return decodeURIComponent(location.hash); }catch(e){ return location.hash; } })()==='#등록방법' ? 방법 : 시트들[0].이름); 링크가기();   /* v2.354.0 주소 # 바로가기(탭·줄·칸 강조) */   /* v2.25.1 주소 #등록방법 = 등록 방법 바로 열기(AI 작업자용) */
    대조구독(); if(단품고) 단품고.구독(); else 엣면구독();   /* v2.262.0 · v2.266.0 등록중 쪽 = 엣지면만 */
    조립단가구독();   /* v2.87.0 */
    색설정구독();   /* v2.218.0 */
    진아명세구독();   /* v2.222.0 */
    구가단가구독();   /* v2.104.0 */
    입력구독();
  }catch(e){ window.목록못읽음('창고를 읽지 못했습니다', (e&&(e.code||e.message))||''); }
};

/* v2.382.0 폰: 메뉴를 고르면 저절로 접혀 표가 바로 보임(하위 단추가 있는 탭은 그 단추가 보이게 둠) · 접힌 단추에 지금 탭 이름 · 「입력폼」 = 이 탭과 이어지는 입력폼 메뉴 */
const 폰임 = () => matchMedia('(max-width:600px),(max-height:600px)').matches;
const 폼메뉴표 = { '품목등록업로드':['items', '품목등록'], '자재등록(재공품)':['materials', '자재등록'], 'BOM등록업로드':['boms', 'BOM'], '품목별공정흐름유형등록':['itemflows', '공정흐름'], '제품별공정별소요자재등록':['itemmats', '소요자재'], '제품별공정별워크센터등록':['itemwcs', '워크센터'], '외주계약등록':['contracts', '외주계약'], '본사창고관리':['warehouses', '창고'] };
function 메뉴글(){ const b = document.getElementById('메뉴접기'), a = document.getElementById('폼메뉴'), 펼 = document.body.classList.contains('메뉴펼침');
  if(b) b.textContent = '메뉴 ' + (펼 ? '▴' : '▾') + (!펼 && 고른 && 폰임() ? ' · ' + 고른 : '');
  const f = 폼메뉴표[고른]; if(a){ a.hidden = !f; if(f){ a.href = '../영림원외주입력/영림원외주입력.html#' + f[0]; a.textContent = '입력폼 ' + f[1] + ' →'; } } }
function 폰접기(){ if(!폰임() || !document.body.classList.contains('메뉴펼침')) return;
  setTimeout(() => { const 속 = document.getElementById('속'), 통 = document.querySelector('.wrap');
    if(속.querySelector(':scope > .months')){ 통.scrollTop += 속.getBoundingClientRect().top - 통.getBoundingClientRect().top; return; }
    document.body.classList.remove('메뉴펼침'); 통.scrollTop = 0; 메뉴글(); }, 60); }
document.addEventListener('click', e => { if(e.target.closest && e.target.closest('.탭단추 .chip[data-u]')) 폰접기(); });

/* 시트마다 표를 한 번만 만들어 두고(받은[이름] = 표통 요소), 단추를 누르면 바꿔 끼우기만 한다. */
async function 시트고름(u){
  고른 = u;
  document.querySelectorAll('.탭단추 .chip[data-u]').forEach(b => b.classList.toggle('on', b.dataset.u===u && (!b.dataset.t || b.dataset.t===계산탭[u])));
  메뉴글();
  const 속 = document.getElementById('속');
  if(u===추가){ 추가그리기(); return; }
  if(계산시트[u]){ 계산그리기(u); return; }   /* v2.24.0 · v2.26.0 */
  if(u===방법){ 방법그리기(); return; }   /* v2.25.0 */
  if(u===구매자재){ 구매자재그리기(); return; }   /* v2.216.0 */
  if(!받은[u]){
    속.innerHTML = '<div class="state"><div class="big">읽는 중입니다…</div></div>';
    try{
      const t = 시트들.find(x => x.이름===u);
      const { doc, getDoc } = window.fbRead;
      const 조각 = u===BOM시트 ? [] : await Promise.all(Array.from({length:t.조각||1}, (_,k) => getDoc(doc(window.db, ...창고자리, `${문서이름(u)}_${k+1}`))));   /* v2.20.0 BOM 시트 줄은 안 받음(품목으로 짬) */
      const 줄 = [].concat(...조각.map(s => s.exists() ? (s.data().줄||[]) : []));
      받은[u] = 표만들기(t.칸||[], 줄, u);
    }catch(e){ if(고른===u) 속.innerHTML = `<div class="state"><div class="big">창고를 읽지 못했습니다</div><div class="why">${글((e&&(e.code||e.message))||'')}</div></div>`; return; }
  }
  if(고른 !== u) return;
  속.replaceChildren(받은[u], ...(받은[u].__폐기 ? [받은[u].__폐기] : []));   /* v2.164.0 폐기 상세(표통 바깥) */
}

/* ── 업체별 단품명 ↔ 품목등록업로드 대조(실시간) ──
   추가할 제품 = 업체별 단품명 줄 중 단품코드(앞뒤 빈칸 뺌)가 품목등록업로드 「품목자산분류=제품」 줄의 품번에 없는 것. */
const 추가 = '추가할 제품';
const 업체자리 = ['artifacts','vivivic-4b7ef','public','data','발주역입력_업체별단품'];
const 품목시트 = '품목등록업로드';
let 조혼줄 = [], 조혼값 = new Map(), 조혼판 = '', 조혼원 = [];
/* v2.249.0
   조혼단가 = 창고 발주역입력_조혼생산제품정보/_가공단가 줄 {명, 규, 단} · 대상 = 조혼생산제품정보 반제품 줄 + 공정 조혼가공통합 · 후보 = 가로·세로 각 ±조혼오차 mm 안(뒤바뀜 포함)
   · 사이즈 차이 작은 차례(같으면 같은 부속명 먼저 — 조혼가구부속명 v1.25.0 대응: 가와L/R=측판L/R · 쫄대(한쪽 50 이하)=서랍쫄대 · 레일보강대=내측판 · 무게뒷판=전도방지 · 속가와=중측판 · 그로잉,카비80쫄대=전면쫄대) · 고르면 손 값 */
let 조혼단가줄 = []; const 조혼오차 = 2;
const 조혼크기 = v => { const m = String(v || '').match(/(\d+(?:\.\d+)?)\s*\*\s*(\d+(?:\.\d+)?)/); return m ? [+m[1], +m[2]] : null; };
function 조혼단가부속(r){ const n = String(r.명 || '').replace(/\s*\(.*$/, '').trim(), k = 조혼크기(r.규);
  if(/^가와\s*L\s*,\s*R$/.test(n)) return ['측판L','측판R']; if(/^가와[LR]$/.test(n)) return ['측판' + n.slice(-1)];
  if(n === '레일보강대') return ['내측판']; if(/^무게뒷/.test(n)) return ['전도방지']; if(n === '속가와') return ['중측판','중측판L','중측판R'];
  if(n === '그로잉,카비80쫄대') return ['전면쫄대']; if(n.includes('쫄대') && k && Math.min(k[0], k[1]) <= 50) return ['서랍쫄대']; return [n]; }
function 조혼단가목록(p){ const r = 조혼원.find(x => x.열쇠 === p); if(!r || !String((r.v || [])[45] ?? '').trim()) return null;
  const 명 = String(r.v[0] ?? ''), 부 = 명.slice(명.lastIndexOf('_') + 1).trim(), k = 조혼크기(r.v[2]); if(!k) return [];
  const 목 = [];
  for(const x of 조혼단가줄){ const f = 조혼크기(x.규), 단 = String(x.단 ?? '').trim(); if(!f || !단) continue;
    const 차 = Math.min(Math.max(Math.abs(f[0] - k[0]), Math.abs(f[1] - k[1])), Math.max(Math.abs(f[0] - k[1]), Math.abs(f[1] - k[0])));
    if(차 > 조혼오차) continue; const 같 = 조혼단가부속(x).includes(부), 표명 = String(x.명 || '');
    목.push({ v:단, 글:표명 + ' · ' + x.규, 덧:같 ? '' : '부속명 다름', title:'조혼단가 ' + 표명 + ' · ' + x.규 + ' · ' + 단 + ' · 사이즈 차이 ' + Math.round(차 * 10) / 10 + 'mm', 같, 차 }); }
  return 목.sort((a, b) => (a.차 - b.차) || (b.같 - a.같)); }   /* v2.234.0 조혼원 = _보내기 줄 그대로(엣지W·D 고칠 때 씀) */   /* v2.159.0 조혼생산제품정보 메뉴 _보내기 줄 · 열쇠(품번 또는 #행) → {칸:값} */
let 품목원 = [], 품목조각 = [], 품목끊기 = [], 품목칸 = null, 업체순 = [], 업체값 = {}, 업체끊기 = {}, 고른업체 = '', 추가자리 = null;
/* v2.262.0 새로 올린 업체별단품 줄 중 품번 없는 반제품 줄도 품목등록업로드(기존)에 보이고 부속명·합판코드(품번용) ▾ 로 품번을 만듦(셈·목록·저장 = 공용 업체단품고름.js, 품목등록test서버용과 같은 자리) · 다른 메뉴·보내기는 품번 있는 줄만(보일품목 그대로) */
const 단품고 = !작업쪽 && window.업체단품고름 ? 업체단품고름.만들기({ 창꼴:{ 틀:'표입력목록 표입력창', 칸:'창찾' }, 칸:() => 품목칸 || [], 조각:() => 품목원, 잠김:단품잠김, 새번:m => 품번바꿈들().get(m) || m,
  앞:async () => { if(더럽.size){ clearTimeout(저장틀); await 저장(); if(더럽.size) throw new Error('고친 칸이 아직 저장되지 않음'); } },
  바뀜:() => { if(받은[품목시트] && 품목조각.length && 품목조각.every(x => x)){ 품목표다시(); 연동칠(); } },
  알림:t => { 폼상태(t || '저장됨 ' + new Date().toLocaleTimeString('ko-KR', { hour:'2-digit', minute:'2-digit' }), !!t); 큰알림(t ? '⚠ ' + t : null); } }) : null;
function 단품잠김(m){ if(window.폼결과 && !폼결과.다()) return '입력폼 상태 읽는 중'; const pi = 품목칸.indexOf('품번'), mi = 품목칸.indexOf('모품목(상위 품번)'), 글 = v => String(v ?? '').trim();   /* 그 제품 · 그 반제품 어느 메뉴든 입력폼 대기·진행중·완료 = 못 고름(품목등록test서버용 제품잠김과 같음) */
  for(const q of new Set([m, 품번바꿈들().get(m) || m, ...[].concat(...품목원.filter(Boolean)).filter(r => 글(r.v[mi]) === m).map(r => 글(r.v[pi])).filter(Boolean)])){ const w = 등록잠긴번(q); if(w) return w; for(const n in 메뉴잠긴){ const x = 메뉴잠긴번(n, q); if(x) return x; } } return ''; }
let 단품잠글 = '';   /* ▾ 를 그린 때의 잠김 — 바뀌면 다시 그림(잠긴차례확인) */
function 단품잠셈(){ if(!단품고 || !품목칸) return ''; const mi = 품목칸.indexOf('모품목(상위 품번)'), 보 = 한제품번호() || new Set(), m = new Set([].concat(...품목원.filter(Boolean)).filter(r => 단품고.상.원[r.행]).map(r => String(r.v[mi] ?? '').trim()).filter(p => 보.has(품번바꿈들().get(p) || p))); return [...m].filter(단품잠김).join('|'); }
const 빈번줄 = (r, 칸) => !!단품고 && !r.조혼 && String(r.v[칸.indexOf('품목자산분류')] ?? '').trim() === '반제품' && !String(r.v[칸.indexOf('품번')] ?? '').trim();
const 단품단추 = (r, k) => 단품고 && 단품고.드롭(r, k) ? `<button type="button" class="고드롭" data-행="${r.행}" data-k="${k}"></button>` : '';
document.addEventListener('click', e => { const b = e.target.closest && e.target.closest('#속 .고드롭'); if(!b || !단품고 || !window.표입력) return; const 행 = b.dataset.행, k = b.dataset.k;
  표입력.창(b, 단품고.목록(행, k).map(([v, t]) => k === '부' && t !== v ? { v, 표:t } : { v, 글:t === v ? '' : t.split(' · ')[0] }), '단품고름', v => 단품고.고르기(b, 행, k, v)); });
function 대조구독(){
  const { doc, onSnapshot } = window.fbRead;
  onSnapshot(doc(window.db, ...창고자리, '_시트목록'), m => {
    const t = ((m.exists() && m.data().시트들) || []).find(x => x.이름===품목시트);
    품목끊기.forEach(f => f()); 품목끊기 = []; 품목칸 = t ? (t.칸||[]) : [];
    const n = t ? (t.조각||1) : 0; 품목원 = Array(n).fill(null); 품목조각 = Array(n).fill(null);
    if(!n){ 대조(); return; }
    for(let k=0;k<n;k++) 품목끊기.push(onSnapshot(doc(window.db, ...창고자리, `${문서이름(품목시트)}_${k+1}`), s => {
      const 바뀜 = 품목조각.every(x => x);
      품목원[k] = s.exists() ? (s.data().줄||[]) : []; 시트부속캐 = null; 보링찾기캐시.clear(); 캐시비움(); 품목조각 = 공통적용(); 셈기억.clear();   /* v2.115.0 공통반자재 = 이름·번호 바꿔 셈 */
      if(!품목조각.every(x => x)) return;
      if(바뀜 && 받은[품목시트]) 품목표다시();   /* v2.119.1 */
      대조(); BOM다시(); 연동칠(); if(!바뀜 && 로앤다시) 로앤다시();
    }, () => {}));
  }, () => {});
  onSnapshot(doc(window.db, ...업체자리, '_업체목록'), m => {
    업체순 = (m.exists() && m.data().업체들) || [];
    for(const u of Object.keys(업체끊기)) if(!업체순.includes(u)){ 업체끊기[u](); delete 업체끊기[u]; delete 업체값[u]; }
    for(const u of 업체순) if(!업체끊기[u]) 업체끊기[u] = onSnapshot(doc(window.db, ...업체자리, 문서이름(u)), s => {
      업체값[u] = s.exists() ? s.data() : { 칸:[], 줄:[] }; 대조();
    }, () => {});
    대조();
  }, () => {});
}
let 추가줄 = null, 추가칸 = [];
function 대조(){
  if(품목칸===null || 품목조각.some(x => !x) || !업체순.length || 업체순.some(u => !업체값[u])) return;
  const pi = 품목칸.indexOf('품번'), ai = 품목칸.indexOf('품목자산분류'), 있음 = new Set();
  if(pi>=0 && ai>=0) for(const r of [].concat(...품목조각)) if(String(r.v[ai]??'').trim()==='제품'){ const c = String(r.v[pi]??'').trim(); if(c) 있음.add(원번(c)); }   /* v2.165.0 원래 제품 품번 */
  추가칸 = []; 추가줄 = [];
  const 새단품 = new Map();   /* v2.5.0 단품코드 → 업체(앞 업체 먼저) */
  for(const u of 업체순){ const 칸 = 업체값[u].칸||[], ci = 칸.indexOf('단품코드'); if(ci<0) continue;
    for(const r of (업체값[u].줄||[])){ const c = String(r.v[ci]??'').trim(); if(c && !새단품.has(c)) 새단품.set(c, u); } }
  단품업체 = 새단품; 품목다시();
  /* v2.61.0 제품 조립 워크센터 = 그 단품코드가 든 업체별 단품명 업체 전부(업체 목록 차례 — 우선순위 임시) */
  const 새여럿 = new Map();
  for(const u of 업체순){ const 칸 = 업체값[u].칸||[], ci = 칸.indexOf('단품코드'); if(ci<0) continue;
    for(const r of (업체값[u].줄||[])){ const c = String(r.v[ci]??'').trim(); if(!c) continue; if(!새여럿.has(c)) 새여럿.set(c, []); if(!새여럿.get(c).includes(u)) 새여럿.get(c).push(u); } }
  단품업체들 = 새여럿; 제품번호들 = 있음; try{ if(계산시트[고른]) 계산그리기(고른); }catch(e){}
  for(const u of 업체순){ for(const k of (업체값[u].칸||[])) if(!추가칸.includes(k)) 추가칸.push(k); }
  for(const u of 업체순){
    const 칸 = 업체값[u].칸||[], ci = 칸.indexOf('단품코드');
    for(const r of (업체값[u].줄||[])){
      if(ci>=0 && 있음.has(String(r.v[ci]??'').trim())) continue;
      추가줄.push({ 업체:u, v: 추가칸.map(k => { const i = 칸.indexOf(k); return i>=0 ? r.v[i] : ''; }) });
    }
  }
  const b = document.querySelector(`.탭단추 .chip[data-u="${추가}"]`);
  if(b){ b.hidden = false; b.textContent = `${추가} ${추가줄.length.toLocaleString()}`; }
  if(고른===추가) 추가그리기();
}
function 추가그리기(){
  const 속 = document.getElementById('속');
  if(!추가줄){ 속.innerHTML = '<div class="state"><div class="big">읽는 중입니다…</div></div>'; return; }
  if(고른업체 && !업체순.includes(고른업체)) 고른업체 = '';
  const 수 = u => 추가줄.filter(r => r.업체===u).length;
  const 단추 = [['', `전체 ${추가줄.length}`]].concat(업체순.map(u => [u, `${별명(u)} ${수(u)}`]))
    .map(([u,t]) => `<button class="chip${u===고른업체?' on':''}" data-e="${글(u)}">${글(t)}</button>`).join('');
  const 줄 = 고른업체 ? 추가줄.filter(r => r.업체===고른업체) : 추가줄;
  const 옛통 = 속.querySelector('.표통[data-추가]'), 옛자리 = 옛통 && 추가자리===고른업체 ? [옛통.scrollLeft, 옛통.scrollTop] : null;
  let h = '<table class="dpr-t"><thead><tr><th class="dpr-k">업체</th>' + 추가칸.map(k => `<th>${글(k)}</th>`).join('') + '</tr></thead><tbody>';
  for(const r of 줄) h += `<tr><td class="dpr-k">${글(별명(r.업체))}</td>` + r.v.map(v => `<td${typeof v==='number'?' class="num"':''}>${글(별명(v))}</td>`).join('') + '</tr>';
  h += '</tbody></table>';
  속.innerHTML = `<div class="months">${단추}</div>` + (줄.length ? `<div class="표통" data-추가="1">${h}</div>` : '<div class="state"><div class="big">줄 없음</div></div>');
  추가자리 = 고른업체;
  const 통 = 속.querySelector('.표통'); if(통 && 옛자리){ 통.scrollLeft = 옛자리[0]; 통.scrollTop = 옛자리[1]; }
  속.querySelectorAll('.months .chip').forEach(b => b.onclick = () => { 고른업체 = b.dataset.e; 추가그리기(); });
}

/* 「등록 방법」 안내 글. 값은 코드 안 고정이라 창고를 읽지 않는다. 금액은 넣지 않는다. */
const 방법 = '등록 방법';
/* v2.216.0 — 색상 × 두께 자재 선택표 = 공용 색상두께자재.js(색상두께자재.html 과 같은 코드·같은 창고 문서 발주역입력_색상두께자재/선택표). 누를 때만 파일을 부르고 읽음 */
const 구매자재 = '구매자재설정';
function 구매자재그리기(){
  const 속 = document.getElementById('속'), 넣 = () => { if(고른===구매자재) 속.replaceChildren(색상두께자재.달기({ db:window.db, fbRead:window.fbRead, 쓰임:색쓰는제품 })); };
  if(window.색상두께자재){ 넣(); return; }
  속.innerHTML = '<div class="state"><div class="big">읽는 중입니다…</div></div>';
  const sc = document.createElement('script'); sc.src = '색상두께자재.js?v=7'; sc.onload = 넣;
  sc.onerror = () => { if(고른===구매자재) 속.innerHTML = '<div class="state"><div class="big">구매자재설정을 읽지 못했습니다</div></div>'; };
  document.head.appendChild(sc);
}
function 방법그리기(){
  /* v2.95.0 단계 번호(1~12)는 v2.25 그대로(보드매입현황 「4단계 분류」·「10단계 ① 재공품」 머리가 이 번호를 씀).
     단계마다: 화면 · 앞 단계 조건 · 누를 순서 · 필수 칸 · 저장 뒤 확인 · 막힘 → 한 일(알림 문구 그대로). 근거 = 입력작업자/화면별-요령.md · 작업일지.md · AGENTS.md · 보관/화면별-요령/기준정보-화면.md · 영림원외주입력/CLAUDE.md · 발주역입력/CLAUDE.md(10-31 ~ 11-25). 영림원 화면은 다시 열지 않음. */
  const 단들 = [
    ['부서 · 거래처 · 창고 · 워크센터', '부서등록 2720412 · 거래처등록 500347 · 창고등록 501081 · 워크센터등록 500226', '본사창고관리',
      ['부서 → 거래처 → 창고 → 워크센터 차례로 등록', '거래처: 500373에서 같은 이름이 없는지 본 뒤 500347 「신규」. 외주가공·국내매입·국내매출은 사업자번호 필수', '창고: 현장창고면 현장부서 필수. 외주거래처 하나에 생산외주창고 하나', '워크센터: 사외외주는 외주거래처와 납품창고, 자체생산은 현장창고 필수. 한 줄씩 붙여 넣음']],
    ['공정', '공정등록 500173', '', ['빈 행에 공정명을 한 줄씩 넣고 「저장」']],
    ['공정흐름유형', '공정흐름유형등록 500228', '',
      ['왼쪽 표에 흐름 이름을 넣고 「저장」', '그 줄 행 번호를 더블클릭해 상세를 엶', '공정순서 · 공정 · 후속공정순서를 넣음. 마지막 줄은 두 순서를 같게 하고 최종공정여부 ✓ → 「저장」']],
    ['분류', '품목대중소분류정의 502365', '',
      ['품목구분(제상품 / 자재)을 고름', '대분류 → 중분류 → 소분류 차례로 넣고 저장. 행을 더블클릭하면 아래 분류가 열림', '새 줄은 사용여부를 켬', '같은 소분류 이름은 한 번만 쓸 수 있음']],
    ['품목(제품 · 반제품)', '품목등록업로드 500259 · 품목조회 500260 · 품목등록 500215', '품목등록업로드',
      ['표에 줄을 붙여 넣고 기준단위와 품목소분류가 잡혔는지 본 뒤 「저장」', '한 줄이 막히면 함께 넣은 줄 모두 저장되지 않음', '고치거나 지울 때는 500260에서 줄을 더블클릭. 지우려면 그 품목을 쓰는 BOM · 500299 · 500272 줄을 먼저 지움']],
    ['자재(원장 · 엣지필름)', '자재등록 500251 · 자재조회 500261', '',
      ['500261에서 같은 자재번호가 없는지 본 뒤 「신규」 → 칸 채움 → 「저장」', '다음 자재도 꼭 「신규」부터. 안 하면 방금 자재가 고쳐짐', '외주가공 결과물은 원자재가 아니라 재공품']],
    ['BOM', 'BOM등록업로드 500302 · BOM등록 500145', 'BOM등록업로드',
      ['품목 · 자재 · 공정이 먼저 있어야 함. 한 줄이라도 없으면 모두 막힘', '공식 양식을 「파일선택」 → 「데이터가져오기」 → 하위유무 켬 → 「저장」', '한 모품목 줄들의 공정은 같게. 자재 없는 공정 줄은 넣지 않음', '이미 있는 BOM에 줄을 더할 때는 500145에서']],
    ['품목별 공정흐름', '품목별공정흐름유형등록 500272', '품목별공정흐름유형등록',
      ['「조회」로 같은 품번이 없는지 본 뒤 「신규」 → 품번과 흐름 이름 → 「저장」']],
    ['공정별 소요자재', '제품별공정별소요자재일괄등록 525162 → 제품별공정별소요자재등록 500299', '제품별공정별소요자재등록',
      ['부속 먼저, 제품 나중. 중간 공정이 있으면 10단계 재공품 자재를 먼저', '525162: 제품번호 「조회」 → 줄 체크 → 「일괄등록」', '500299: 워크센터 · 시간단위(분) · 표준 작업시간(1)을 넣고, 원장 줄 투입공정을 재단으로 고침 → 「저장」', '「소요자재전체보기」를 켜고 모든 줄 대조', '「BOM에서 가져오기」는 누르지 않음. 등록한 자료가 지워짐', '500299를 지우면 500865 줄도 지워짐. 500272 줄은 남을 수 있어 따로 확인']],
    ['재공품(중간 공정)', '자재등록 500251 → 500299', '자재등록(재공품) · 제품별공정별소요자재등록',
      ['500251에 재공품 등록. 품번 = 부속품번_공정순서, 단위 EA', '500299 중간 공정 줄에 공정품번 · 워크센터 · 시간단위 · 표준 작업시간을 함께 넣고 「저장」', '다음 공정 소요자재에 앞 공정 재공품 줄을 더함. 소요량 1/1, 조달구분 제작']],
    ['공정별 워크센터', '제품별공정별워크센터등록 500865 · 일괄수정 525145', '제품별공정별워크센터등록',
      ['우선순위 1 줄은 500299 저장 때 저절로 생김. 다시 넣지 않음', '제품은 코드도움으로 고름. 글로만 넣으면 막힘', '우선순위는 겹치지 않게']],
    ['외주계약(단가)', '외주계약등록 501605 · 외주계약조회 501604', '외주계약등록 · 가공단가관리',
      ['왼쪽에 외주거래처를 넣고 「저장」', '「미등록공정 가져오기」 → 넣을 줄만 남김', '통화 · 정산기준 · 외주단가 · 적용시작일 → 「저장」. 외주단가 0은 막힘', '외주단가: 재단 = 단가 ÷ 재단률 · 엣지 = ((W×엣지W + D×엣지D) ÷ 1000) × 단가 · 보링 = 단가 × 보링수량']]
  ];
  let h = '<div class="방법"><div class="머글">저장하기 전에 모든 칸을 대조하고, 저장한 뒤 「조회」로 다시 대조합니다.</div>'
    + 단들.map(([이름, 화, 탭, 순], i) => `<div class="단" id="단계${i + 1}"><div class="단머"><span class="번">${i + 1}</span><span class="이름">${i + 1}단계. ${이름}</span><span class="화">${화}</span></div>`
      + (탭 ? `<ul><li>이 쪽 탭: ${탭}</li></ul>` : '') + `<ol>${순.map(x => `<li>${x}</li>`).join('')}</ol></div>`).join('');
  h += '</div>';
  document.getElementById('속').innerHTML = h;
}

/* ── v2.26.0 등록 방법 차례대로 계산 시트
   · 시트 = 「등록 방법」 7~12단계 화면: 품목별공정흐름유형등록 500272 · 제품별공정별소요자재등록 500299(v2.24 시트를 이 틀로) · 자재등록(재공품) 500251 ·
     제품별공정별워크센터등록 500865 · 외주계약등록 501605. 모두 품목등록업로드 화면 값(한 제품 거름 v2.16)으로만 짬 — 창고 안 씀, 영림원 안 씀.
   · 칸 이름·필수 = 11-20 영림원 테스트서버 화면에서 그대로(시트 objOriSheetData ControlKey NOS = 화면 빨간 머리 · 머리 칸 label.labelNon). 숨은 칸·보기 전용(DIS) 칸은 뺌.
   · 칸 색: 머리 빨간 글자 = 영림원 필수 · 칸 주황(td.모자람) = 품목등록업로드만으로 못 채움(마우스 = 무엇으로 채우나) · 칸 회청(td.영채움) = 영림원이 기본값·단추로 채움(마우스 = 어떻게).
   · 공정 이름 = 입력폼 공정흐름 상세(erp_flows rows — 로그인 기기) · 못 읽으면 흐름 이름을 「-」로 나눔 + 주황(영림원 흐름 「백색코(2.7(E0))-재단」 의 공정 = 「백색코(M2.7(E0))」, 11-20 500228 확인). */
const 공소시트 = '제품별공정별소요자재등록';
const 계산순 = ['품목별공정흐름유형등록', 공소시트, '자재등록(재공품)', '제품별공정별워크센터등록', '외주계약등록'];
let 흐름상세 = new Map();   /* 흐름 이름 → [공정] (입력폼 erp_flows rows, 공정순서 차례) */
function 흐름공정(v){
  v = String(v||'').trim(); if(!v) return { 공들:[], 확:true };
  const d = 흐름상세.get(v); if(d && d.length) return { 공들:d, 확:true };
  const 공들 = v.split('-').map(x => x.trim()).filter(Boolean);
  return { 공들, 확: 공들.length<2 };   /* 한 공정 흐름(조립·재단)은 이름 = 공정 */
}
const 모 = (v, 왜) => ({ v, 모:왜 }), 꼭 = (v, 왜) => ({ v, 모:'꼭 채울 칸 — ' + 왜, 꼭:1 }), 영 = (v, 왜) => ({ v, 영:왜 }), 설 = (v, 왜) => ({ v, t:왜 });
const 칸값 = c => c && typeof c==='object' ? c.v : c;
const 공정글 = (o, 공) => o.확 ? 공 : 모(공, `입력폼 공정흐름 상세를 못 읽음(로그인 필요) — 흐름 이름 「${o.f.v}」을 나눈 값. 영림원 공정 이름과 다를 수 있음(예: 흐름 백색코(2.7(E0))-재단 의 공정 = 백색코(M2.7(E0)))`);
function 보일품목(){ if(보일캐시) return 보일캐시; const r = 보일품목셈(); if(r){ 캐시예약(); 보일캐시 = r; } return r; }   /* v2.119.0 */
function 보일품목셈(){   /* 한 제품 + 그 반제품(품목등록업로드 차례) — 다 받기 전엔 null */
  if(!품목칸 || !품목조각.length || 품목조각.some(x => !x)) return null;
  공규칙셈();
  const I = k => 품목칸.indexOf(k), 트 = (v, i) => i<0 ? '' : String(v[i]??'').trim();
  const ni = I('품명'), pi = I('품번'), ai = I('품목자산분류'), gi = I('규격'), ui = I('기준단위'), mi = I('모품목(상위 품번)'), xi = I('내외자구분');
  const 보일 = 한제품번호() || new Set(), 본 = new Set(), 제 = [], 반 = [];
  for(const r of [].concat(...품목조각)){
    const p = 트(r.v, pi), a = 트(r.v, ai); if(!p || 본.has(p) || !보일.has(p) || !흐름맞(r)) continue;
    const 반이냐 = a==='반제품'; if(반이냐 && !보일.has(트(r.v, mi))) continue;
    본.add(p);
    const f = 반이냐 ? BOM흐름(p) : { v:'조립', 자:false }, g = 흐름공정(f.v);
    const 구 = 반이냐 ? 값(p,'기본구매처').trim() : ((u => u ? 업체거래처(u) : '')(단품업체 && 단품업체.get(원번(p))));
    (반이냐 ? 반 : 제).push({ p, 명:트(r.v, ni), 규:트(r.v, gi), 단:트(r.v, ui), 반:반이냐, 모:트(r.v, mi), f, 공들:g.공들, 확:g.확, 구, 내:트(r.v, xi) });   /* v2.71.0 내 = 품목등록업로드 화면 내외자구분 */
  }
  return 제.concat(반);
}
const 업체말 = o => o.구 ? ` · 이 품목 기본구매처 「${o.구}」${o.반 ? '(외주가공 — 반제품에 하나뿐, 어느 공정 업체인지 정해야 함)' : '(업체별 단품명 업체)'}` : '';
const 워크말 = (o, 공, 중간) => `품목등록업로드에 없음 — 「${공}」 일할 업체 = 영림원 워크센터등록 500226 이름(11-20 테스트서버 0건 → 먼저 등록)` + 업체말(o)
  + ` · T 시험: 재단 T에이엠티 · 엣지 T이룸 · 보링 T로앤 · 조립 T조혼` + (중간 ? ' · 중간 공정은 공정품(재공품) 먼저' : '');
const 시간값 = '분', 표준값 = '1';   /* v2.206.0 사용자 12-01 통일 */
const 시간말 = '품목등록업로드에 없음 — 초 · 분 · 시 · 일 중 고름(T 시험 = 분)', 표준말 = '품목등록업로드에 없음 — 숫자(T 시험 = 1)';
const 화면없말 = k => `「${k}」 — 영림원품목등록 화면 자료에 없음`;   /* v2.44.0 */
const 흐름없말 = o => `품목등록업로드 「공정흐름」 칸이 비었음 — ${o.p} 공정흐름을 고르면 채워짐`;

/* v2.43.0 재공품 = 반제품 공정흐름의 마지막 공정을 뺀 공정마다 하나 · 이름 = 반제품 품명_가공명 · 품번 = 반제품 품번_공정순서(기록 꼴, 임시) */
/* v2.46.0 재공품 품번 = 반제품 품번 + 공정 접미사. 표에 없는 공정 = 품번 빈칸(빨강) — 접미사를 짓지 않는다. 공정 이름은 대소문자·띄어쓰기 무시 */
const 공정접미 = { '재단':'_c', '엣지':'_ed', '보링':'_br', '곡면엣지':'_re', 'nc':'_nc', 'nc멤브레인':'_nm', '도어보링':'_dr' };
const 접미열쇠 = 공 => String(공||'').replace(/\s+/g,'').toLowerCase();
/* v2.101.0 접미사 = 가공단가관리 「가공코드」 칸(_입력.값['#가공단가']['코드@공정'], 공정 이름은 대소문자·띄어쓰기 무시) · 없으면 위 표(기본값) · 손으로 비우면 빈칸 */
const 가공코드키들 = () => { const a = new Set(); const 넣 = k => { if(k.startsWith('코드@') || k.startsWith('공정@')) a.add(k.slice(3)); };
  for(const k of Object.keys(입력[가공단가] || {})) 넣(k); for(const x of 더럽.keys()){ const i = x.indexOf('\t'); if(x.slice(0, i)===가공단가) 넣(x.slice(i + 1)); } return [...a]; };
const 가공코드 = 공 => { const 열 = 접미열쇠(공), 손 = 가공코드키들().filter(x => 접미열쇠(x)===열).find(x => { const k = 가공단가 + '\t코드@' + x; return 더럽.has(k) || '코드@' + x in (입력[가공단가] || {}); });
  return 손 != null ? String(저값(가공단가, '코드@' + 손, '')).trim() : (공정접미[열] || ''); };
const 재공번 = (p, 공) => { const x = 가공코드(공); return x ? p + x : ''; };
const 재공번없말 = 공 => `공정 「${공}」 — 가공단가관리 가공코드 칸 빈칸`;
const 재공번칸 = (p, 공, 완) => { const v = 재공번(p, 공); return v ? (완 ? 완(v) : 설(v, '반제품 품번 + 가공단가관리 가공코드')) : 꼭('', 재공번없말(공)); };
/* v2.54.0 재공품 대·중·소분류 — 보드매입현황 v1.29~v1.31 분류 규칙(전달 글 8절) 그대로: 보이는 이름 = 중 「대_중」 · 소 「대_중_소」(이미 붙었거나 완료 분류에 그 경로 그대로면 그대로)
   빨강(td.꼭) = 빈칸·앞뒤 빈칸·숫자 사이 쉼표 · 같은 소분류 이름이 다른 대>중(이 탭 안) · 완료 분류에 같은 소분류 이름·다른 대>중 / 노랑(td.신규) = 완료 분류에 없음(규칙 통과) / 표시 없음 = 등록됨.
   완료 분류 = 입력폼 erp_classes 완료(품목구분 자재, 로그인) · 없으면 공개 _분류.영림원(입력폼 bdClsPub). 기본값 재공품·재공품·재공품(저장 안 함 — 고치면 _입력 분류대·분류중·분류소). */
let 폼분류 = null, 공개분류 = null, 공정완료목록 = null;   /* v2.60.0 공정완료목록 = 공개 _공정 사본(입력폼 공정 완료) */
const 분류완료 = () => 폼분류 || 공개분류 || [];
let 폼품목분류 = null;   /* v2.170.0 입력폼 erp_classes 완료 중 품목구분 「제상품」(품목등록 품목소분류용) — 로그인 기기만 */
window.폼분류받음 = 줄 => { const 트 = v => String(v ?? '').trim();
  폼분류 = 줄 ? 줄.filter(r => r.kind==='자재' && !r.ylwGone).map(r => [트(r.big), 트(r.mid), 트(r.name)]) : null;
  폼품목분류 = 줄 ? 줄.filter(r => r.kind==='제상품' && !r.ylwGone).map(r => [트(r.big), 트(r.mid), 트(r.name)]) : null;
  try{ 연동칠(); }catch(e){} try{ 기본꼭칠(); }catch(e){} };
/* v2.170.0 (품목 35건 분류가 영림원·입력폼에 없었는데 품목등록업로드에서 아무 색도 안 남) —
   품목등록업로드 품목대분류·품목중분류·품목소분류 칸 = 재공품 탭 분류 검사(v2.54)와 같은 길: 빨강(td.꼭) = 앞뒤 빈칸 · 숫자 사이 쉼표 / 노랑(td.신규) = 입력폼 완료 품목 분류(제상품)에 그 경로가 없음 / 표시 없음 = 등록됨.
   빈칸 = 빨강(v2.329.0 — 전엔 「영림원 필수 검사가 따로 봄」이라 했으나 따로 보는 곳이 없어 입력폼에서야 필수 빠짐으로 멈췄음) · 같은 소분류 이름 다른 대>중 규칙은 제상품에서 확인 못 한 규칙이라 안 넣음(보드매입현황·입력폼 11-20 과 같음) · 입력폼 분류를 못 읽으면(로그인 없음) 빨강 「입력폼 자료 못 읽음」(v2.114 규칙). */
const 품분류칸 = ['품목대분류','품목중분류','품목소분류'], 분류신규 = '신규입력';
const 품필칸 = ['품명','품목자산분류','기준단위'];   /* v2.329.0 */
function 품목분류칠(통){
  const 표 = 통 && 통.querySelector && 통.querySelector('table'); if(!표 || !표.tHead || !표.tBodies[0]) return;
  const hr = 표.tHead.rows[표.tHead.rows.length - 1], 머 = [...hr.cells].map(th => [...th.childNodes].filter(n => !(n.classList && n.classList.contains('열빨'))).map(n => n.textContent).join('').trim());
  const ix = 품분류칸.map(k => 머.indexOf(k)); if(ix.some(i => i < 0)) return;
  const 완 = 폼품목분류, 맞음 = (v, i) => 완.some(x => v.slice(0, i + 1).every((y, j) => x[j] === y));
  표.tBodies[0].querySelectorAll('tr[data-p]').forEach(tr => {
    const tds = ix.map(i => tr.cells[i]); if(tds.some(x => !x)) return;
    const v = tds.map(td => td.textContent), vt = v.map(x => x.trim());
    tds.forEach((td, i) => { const x = v[i]; let 왜 = '', 새 = false;
      if(!x.trim()){ if(!td.classList.contains('편집중')) 왜 = '빈칸 — 영림원 필수(품목소분류 = 대 > 중 > 소)'; }   /* v2.329.0 빈칸 = 빨강(등록저장 막음) */
      else{ if(x !== x.trim()) 왜 = '앞뒤 빈칸'; else if(/\d,\d/.test(x)) 왜 = '숫자 사이 쉼표 — 점(.)으로';
        else if(완 === null) 왜 = '입력폼 자료 못 읽음 — 입력폼 품목대중소분류정의(제상품)';
        else 새 = 완.length > 0 && !맞음(vt, i);
        if(새 && i > 0 && !(vt[i].startsWith(vt[i - 1] + '_') && vt[i].length > vt[i - 1].length + 1)){ 왜 = '대_중_소 꼴 아님 — ' + (i === 1 ? '중' : '소') + '분류는 「' + vt[i - 1] + '_」 로 시작'; 새 = false; } }   /* v2.174.0 새 분류만(완료 옛 분류 그대로) */
      if(왜){ td.classList.add('꼭'); td.dataset.품꼭 = '1'; td.title = '꼭 채울 칸 — ' + 왜; }
      else if(td.dataset.품꼭){ delete td.dataset.품꼭; if(!td.dataset.기꼭) td.classList.remove('꼭'); if(td.title.startsWith('꼭 채울 칸 — ')) td.removeAttribute('title'); }
      if(새){ td.classList.add('신규', '분류신규'); td.dataset.품새 = '1'; td.title = '신규 — 입력폼 완료 품목 분류(제상품)에 「' + vt.slice(0, i + 1).join(' > ') + '」 없음'; }
      else if(td.dataset.품새){ delete td.dataset.품새; td.classList.remove('신규', '분류신규'); if(td.title.startsWith('신규 — ')) td.removeAttribute('title'); } }); });
  /* v2.329.0 같은 구멍 — 입력폼 품목 필수(기본값 없음) 품명·품목자산분류·기준단위 빈칸 = 빨강 */
  const fx = 품필칸.map(k => 머.indexOf(k));
  표.tBodies[0].querySelectorAll('tr[data-p]').forEach(tr => fx.forEach((i, j) => { const td = i < 0 ? null : tr.cells[i]; if(!td) return;
    if(!td.textContent.trim() && !td.classList.contains('편집중')){ td.classList.add('꼭'); td.dataset.품필 = '1'; td.title = '꼭 채울 칸 — 빈칸 — 영림원 필수(' + 품필칸[j] + ')'; }
    else if(td.dataset.품필){ delete td.dataset.품필; if(!td.dataset.기꼭 && !td.dataset.품꼭) td.classList.remove('꼭'); if(td.title.startsWith('꼭 채울 칸 — ')) td.removeAttribute('title'); } }));
}
function 분류표기(v){   /* 보드매입현황 분류표기 그대로 */
  const [b, m, x] = v.map(t => String(t ?? '').trim()), 완 = 분류완료();
  if(!b || !m) return [b, m, x];
  const 중있음 = 완.some(r => r[0]===b && r[1]===m), jm = 중있음 || m.startsWith(b + '_') ? m : b + '_' + m;
  if(!x || 완.some(r => r[0]===b && r[1]===m && r[2]===x)) return [b, 중있음 ? m : jm, x];
  return [b, jm, x.startsWith(m + '_') ? jm + x.slice(m.length) : x.startsWith(jm + '_') ? x : jm + '_' + x];
}
const 분류키 = ['분류대','분류중','분류소'];
function 분류값(p, k){ const x = p + '\t' + k; if(더럽.has(x)) return 더럽.get(x); const 입 = 입력[p]; return 입 && k in 입 ? String(입[k] ?? '') : '재공품'; }
function 분류판정(목){   /* 목 = [{q, 원:[대,중,소]}] → Map q → {표, 틀:[이유×3], 새:[bool×3]} */
  const 완 = 분류완료(), 소경로 = new Map(), 결 = new Map(), 맞음 = (v, i) => 완.some(x => v.slice(0, i + 1).every((y, j) => x[j]===y));
  for(const z of 목){ z.표 = 분류표기(z.원); const n = z.표[2]; if(n){ if(!소경로.has(n)) 소경로.set(n, new Set()); 소경로.get(n).add(z.표[0] + ' > ' + z.표[1]); } }
  for(const z of 목){ const 틀 = ['','',''], 새 = [false,false,false];
    z.원.forEach((x, i) => { if(!x.trim()) 틀[i] = '빈칸'; else if(x !== x.trim()) 틀[i] = '앞뒤 빈칸'; else if(/\d,\d/.test(x)) 틀[i] = '숫자 사이 쉼표 — 점(.)으로'; });
    const n = z.표[2], 경 = z.표[0] + ' > ' + z.표[1];
    if(n && !틀[2]){ const 다른 = [...(소경로.get(n) || [])].filter(p => p !== 경), 영 = 완.filter(x => x[2]===n);
      if(!영.length && 다른.length) 틀[2] = `이름을 바꾸십시오(이 탭에 ${다른.map(p => p + ' > ' + n).join(' / ')} 있음 — 영림원은 소분류 이름 하나뿐)`;
      else if(영.length && !영.some(x => x[0] + ' > ' + x[1]===경)) 틀[2] = `이름을 바꾸십시오(영림원에 ${영.map(x => x[0] + ' > ' + x[1] + ' > ' + n).join(' / ')} 있음)`; }
    z.표.forEach((v, i) => { 새[i] = !틀[i] && 완.length > 0 && !!v && !맞음(z.표, i);
      if(새[i] && i > 0 && !(v.startsWith(z.표[i - 1] + '_') && v.length > z.표[i - 1].length + 1)){ 틀[i] = '대_중_소 꼴 아님 — ' + (i === 1 ? '중' : '소') + '분류는 「' + z.표[i - 1] + '_」 로 시작'; 새[i] = false; } });   /* v2.174.0 새 분류만 */
    결.set(z.q, { 표:z.표, 틀, 새 }); }
  return 결;
}
const 재공칸 = ['자재명','자재번호','규격','영문명','품목자산분류','자재상태','내외자구분','중요도','기준단위','자재소분류'];
function 재공품들(){
  const 품 = 보일품목(); if(!품) return null; const 줄 = [];
  for(const o of 품) if(o.반) o.공들.forEach((공, i) => { if(i===o.공들.length-1) return;
    줄.push({ p:o.p, 명:`${o.명}_${공}`, 번:재공번(o.p, 공), 규:o.규, 공, 순:i+1, 흐름:o.f.v, 확:o.확 }); });   /* v2.66.0 규 = 반제품(품목등록업로드 줄) 화면 규격 */   /* v2.46.0 품번 = 접미사 규칙 */
  return 줄;
}
let 공개완료자재 = null, 공개완료원 = null, 폼자재원 = null;   /* 공개 사본 발주역입력_영림원폼/_자재(입력폼 v315 bdCopyPub) — 입력폼 로그인 없을 때 */
function 완료자재(번){   /* → true | 글(자재명이 다름) | false */
  const 목 = 폼자재 || 공개완료자재 || []; const m = 목.find(x => x.code===번); if(!m) return false;
  return true;
}
/* ── v2.52.0 제품별공정별워크센터(500865) — 공정 하나에 워크센터 여러 줄 + 우선순위(영림원 가운데 표, 11-04 저장 시험: 한 공정 3줄·우선순위 1·2·3 저장됨)
   저장 = _입력.값[품번]['wc@공정@n'] = 워크센터 이름 · ['wcr@공정@n'] = 우선순위(손으로 바꾼 것만). n = 줄 자리(1부터). 빈 워크센터 줄은 안 보임(맨 끝 빈 줄 하나 = 더하기).
   우선순위 = 손 값 없으면 채운 차례(1·2·3…) · 같은 공정에 같은 우선순위 = 빨강. 목록 = 입력폼 워크센터 완료(erp_workcenters — 로그인 기기만). */
let 워크센터목록 = [], 워크센터읽음 = false;
window.폼워크센터받음 = 줄 => { setTimeout(() => { try{ if(고른==='본사창고관리') 계산그리기(고른); }catch(e){} try{ 모두보내기(); }catch(e){} }, 0); 워크센터읽음 = !!줄; 워크센터목록 = (줄 || []).filter(r => !r.ylwGone && String(r.name||'').trim()).map(r => ({ 이름:String(r.name).trim(), 구분:String(r.kind||'').trim(), 거래처:String(r.vendor||'').trim() }));
  워크센터목록.sort((a,b) => a.이름.localeCompare(b.이름)); try{ if(계산시트[고른]) 계산그리기(고른); }catch(e){} };
/* v2.60.0 공정별 워크센터 기본값 — 저장 = _입력.값['#공정기본'] 의 같은 열쇠(wc@공정@n · wcr@ · wct@ · wctm@). 품목이 그 공정에 자기 줄이 없으면 기본값 줄을 씀(기본:true) */
const 공정기본 = '#공정기본', 품목기본 = '#품목기본@', 자재기본 = '#자재기본', 자재기본앞 = '#자재기본@';   /* v2.121.0 자재별 = #자재기본 자재@m(자재번호) · 설정 = #자재기본@{자재번호} wc@·wcr@·wct@·wctm@ */
const 제품기본 = '#제품기본', 제품기본앞 = '#제품기본@';   /* v2.122.0 제품별 = #제품기본 제품@m(제품번호) · 설정 = #제품기본@{제품번호} */
function 기본목록줄(문, 열){ const 다 = Object.assign({}, 입력[문] || {}); for(const [x, v] of 더럽){ const [pp, k] = x.split('\t'); if(pp===문) 다[k] = v; }
  const 목 = [], 꼴 = new RegExp('^' + 열 + '@(\\d+)$'); for(const k of Object.keys(다)){ const m = 꼴.exec(k); const c = String(다[k] || '').trim(); if(m && c) 목.push({ m:+m[1], c }); }
  return 목.sort((a, b) => a.m - b.m); }
const 자재기본줄 = () => 기본목록줄(자재기본, '자재'), 제품기본줄 = () => 기본목록줄(제품기본, '제품');
/* v2.123.0 품목별 = 고른 품목(#품목기본 품목@m = 품번) · 설정 열쇠 = 공통반자재 품번이면 그 묶음(#품목기본@{묶음 id}, v2.116 그대로) · 아니면 #품목기본번@{품번} */
const 품목고른 = '#품목기본', 품목번앞 = '#품목기본번@';
const 품목고른줄 = () => 기본목록줄(품목고른, '품목');
const 품기본키 = 번 => { const g = 공통번묶(번); return g ? 품목기본 + g.id : 품목번앞 + 번; };
/* 검색 후보 = 영림원품목등록(품목등록업로드 줄) + 입력폼 등록완료 — 같은 번호 한 번 */
function 기본후보(종){ const 목 = [], 본 = new Set(), 넣 = (v, 글) => { v = String(v || '').trim(); if(!v || 본.has(v)) return; 본.add(v); 목.push({ v, 글:String(글 || '').trim() }); };
  const I = k => (품목칸 || []).indexOf(k), pi = I('품번'), ni = I('품명'), ai = I('품목자산분류'), 줄 = [].concat(...(품목조각 || []).filter(Boolean)), 트 = (r, i) => i < 0 ? '' : String(r.v[i] ?? '').trim();
  if(종==='자재'){ const 이름 = c => { const m = 자재찾기(c) || (폼자재 || 공개완료자재 || []).find(x => x.code===c); return m ? m.name || '' : ''; };
    for(const r of 줄){ if(트(r, ai)!=='반제품') continue; const q = 트(r, pi); for(const k of ['합판코드', '필름코드']) 넣(값(q, k), 이름(String(값(q, k) || '').trim())); }
    for(const m of 폼자재 || 공개완료자재 || []) 넣(m.code, m.name); return 등록자재번 && 등록자재번.size ? 목.filter(x => 등록자재번.has(x.v)) : 목; }   /* v2.316.0 자재 후보 = 입력폼 자재 완료만 */
  for(const r of 줄){ if(종==='제품' && 트(r, ai)!=='제품') continue; 넣(트(r, pi), 트(r, ni)); }
  for(const m of (종==='제품' ? 완료제품 : 완료품목) || []) 넣(m.code, m.name);
  return 목; }
/* v2.282.0
   품목별 품목 드롭 = 품목등록업로드에 지금 나온 줄(기존·조혼 · 완료 포함)만 · 차례 = 공통 묶음 → 나머지 반제품 → 제품 · 글 = 품목명(같은 이름 여럿 = 뒤에 규격, 그래도 같으면 품번) · 저장 값 = 품번 그대로 */
function 품목별후보(){ const 통 = 받은[품목시트], 보p = 통 && 통.querySelectorAll ? new Set([...통.querySelectorAll('tr[data-p]')].filter(t => !t.hidden).map(t => t.dataset.p)) : null;   /* v2.284.0 「완료 보기」 끔 = 표에서 숨긴 줄(hidden) 뺌 · v2.284.2 켬이어도 완료접 class 는 남으니 hidden 만 봄 — 표에 보이는 줄과 같게 */
  const 목 = ((보p ? 전체로(() => 보일품목()) : 보일품목()) || []).filter(o => !보p || 보p.has(o.p)),   /* v2.284.1 완료 보기 켬 = 표에 나온 완료 줄도 */   /* v2.283.0 보는 흐름 · 완료 숨김 그대로 */
    공 = [], 반 = [], 제 = [];
  for(const o of 목){ const g = o.반 && 공통번묶(o.p); (g ? 공 : o.반 ? 반 : 제).push({ c:o.p, 명:String((g && g.명) || o.명 || '').trim() || o.p, 규:o.규 }); }
  const 다 = 공.concat(반, 제), 수 = new Map(); 다.forEach(x => 수.set(x.명, (수.get(x.명) || 0) + 1));
  const 본 = new Set(); return 다.map(x => { let v = 수.get(x.명) > 1 && x.규 ? x.명 + ' · ' + x.규 : x.명; if(본.has(v) || (수.get(x.명) > 1 && !x.규)) v = x.명 + ' · ' + x.c; 본.add(v); return { v, c:x.c }; }); }
function 품목별번(v){ v = String(v ?? '').trim(); if(!v) return ''; const 목 = 품목별후보(), a = 목.find(x => x.v === v) || 목.find(x => x.c === v); if(a) return a.c; const 같 = 목.filter(x => x.v.split(' · ')[0] === v); return 같.length === 1 ? 같[0].c : null; }
let 폐기품번 = null;   /* v2.124.0 입력폼 품목등록 완료 중 품목상태 폐기 품번(영림원이 다시 못 씀) */
let 완료제품 = null, 완료품목 = null;   /* v2.122.0 입력폼 품목등록 완료 제품 [{code, name}] — 로그인 기기만 · v2.123.0 완료품목 = 모든 품목자산분류 */
window.폼품목받음 = 줄 => { { const 옛 = JSON.stringify([...완료동기]); 완료동기 = new Map((줄 || []).filter(r => !r.ylwGone && String(r.code||'').trim()).map(r => [String(r.code).trim(), { 맞음:r.source==='영림원' || (!!r.ylwCheckedAt && !r.ylwDiff), 차이:String(r.ylwDiff||'') }]));
    if(JSON.stringify([...완료동기]) !== 옛) setTimeout(() => { try{ if(받은[품목시트]) 품목표다시(); if(계산시트[고른]) 계산그리기(고른); }catch(e){} }); }   /* v2.130.0 */
  폐기품번 = 줄 ? new Map(줄.filter(r => !r.ylwGone && String(r.state||'').trim()==='폐기' && String(r.code||'').trim()).map(r => [String(r.code).trim(), { 품명:String(r.name||'').trim(), 품번:String(r.code).trim(), 품목상태:String(r.state||'').trim() }])) : null; try{ 기본꼭칠(); 흐름상태예약(); }catch(e){} 완료품목 = 줄 ? 줄.filter(r => !r.ylwGone && String(r.code||'').trim()).map(r => ({ code:String(r.code).trim(), name:String(r.name||'').trim() })) : null; 완료제품 = 줄 ? 줄.filter(r => !r.ylwGone && String(r.asset||'').trim()==='제품' && String(r.code||'').trim()).map(r => ({ code:String(r.code).trim(), name:String(r.name||'').trim() })) : null;
  try{ if(고른==='공정별/품목별 워크센터 기본값') 계산그리기(고른); }catch(e){} };
let 제품캐시 = null;
function 품목제품(p){ if(!제품캐시){ 캐시예약(); 제품캐시 = { 셋:new Set(제품기본줄().map(x => x.c)), 모:null }; } if(!제품캐시.셋.size) return '';
  if(!제품캐시.모){ 제품캐시.모 = new Map(); for(const o of 보일품목() || []) if(o.반 && o.모) 제품캐시.모.set(o.p, o.모); }
  const c = 원번(제품캐시.모.get(p) || ''); return 제품캐시.셋.has(c) ? c : ''; }   /* v2.165.0 원래 제품 품번 */
let 자재캐시 = null;
function 품목자재(p){ if(!자재캐시){ 캐시예약(); 자재캐시 = { 셋:new Set(자재기본줄().map(x => x.c)), 품:new Map() }; } if(!자재캐시.셋.size) return [];
  if(!자재캐시.품.has(p)) 자재캐시.품.set(p, [...new Set([값(p, '합판코드'), 값(p, '필름코드')].map(v => String(v || '').trim()).filter(c => 자재캐시.셋.has(c)))]);
  return 자재캐시.품.get(p); }   /* v2.116.0 품목별 = #품목기본@{공통반자재 묶음 id} */
function 워크센터원(p, 공){   /* 그 품번이 저장한 줄만 → [{n, wc, r, 손, t(시간단위), tm(표준 작업시간)}] */
  const 다 = Object.assign({}, 입력[p] || {}), 목 = [];
  for(const [x, v] of 더럽){ const [pp, k] = x.split('\t'); if(pp===p) 다[k] = v; }
  const 앞 = 'wc@' + 공 + '@';
  for(const k of Object.keys(다)) if(k.startsWith(앞)){ const n = +k.slice(앞.length), wc = String(다[k]||'').trim(); if(n && wc) 목.push({ n, wc }); }
  if(p === 공정기본 && !목.length && AMT통합인(공)) 목.push({ n:1, wc:'AMT' });   /* v2.361.0 기본값 탭에서 고르면 그 값 */
  목.sort((a,b) => a.n - b.n);
  목.forEach((z, i) => { const 손 = String(다['wcr@' + 공 + '@' + z.n] || '').trim(); z.손 = !!손; z.r = 손 ? +손 : i + 1;
    z.t = 시간값; z.tm = 표준값; });   /* v2.206.0 저장 값과 상관없이 분 · 1 */
  return 목;
}
/* v2.197.0 본사 조립 = 화면 제품 기본구매처 「본사」(v2.153 과 같은 판단) · 조립 공정 → 공정별·자재별·제품별 기본값·업체별 단품명 대체 안 씀(품목별·그 품목 줄만) · 외주계약 조립 줄 없음 · 조립 워크센터 드롭 = 입력폼 창고 완료 창고그룹 본사 */
const 본사조립 = (p, 공) => 공 === '조립' && (보일품목() || []).some(o => !o.반 && o.p === p && String(o.구 || '').trim() === '본사');
/* v2.205.0 — 본사 조립 워크센터 근거 = 업체별 단품명 「본사」 메뉴 줄 매입처(이음 = 원래 단품코드 · 원래 단품명, 업체별 단품명 v1.7.0 과 같음) · 매입처 글자가 본사 조립 드롭 목록(입력폼 창고 완료 창고그룹 본사, v2.197)과 똑같을 때만 자동 · 다르거나 없으면 빈칸 빨강(까닭 마우스) · 사람이 고른 값(품목별·이 품목 줄)이 먼저 */
/* v2.323.0 「옛 「본사매입」 계산 걷어내기」 — 본사매입(업체별 단품명 「본사」 매입처 = 조립 1순위) 지움(v2.292.0 부터 조립 = 본사-B공장 · 매입처는 조립에 안 씀) */
/* v2.220.0 「조혼 구역 줄은 공정흐름의 모든 공정 워크센터를 「조혼가구」로 넣어 주세요. 조혼가공통합, 조립 등 공정을 가리지 않아요」 · 「외주계약 외주처도 조혼가구로」 —
   조혼생산제품정보에서 넘어온 줄(조혼줄 품번 — 제품·반제품) = 모든 공정 워크센터 한 줄 「조혼가구」(우선순위 1 · 기본값·품목 줄·업체별 단품명 안 씀) → 1순위 = 조혼가구 → 외주계약 외주처 = 입력폼 워크센터 「조혼가구」 외주거래처. 잠긴(입력폼 대기·진행중·완료) 줄은 보내기틀이 옛 그대로. */
const 조혼워크센터 = '조혼가구';
const AMT통합 = 'AMT통합가공', AMT통합인 = v => 접미열쇠(v) === 접미열쇠(AMT통합), 통합흐름 = v => String(v || '').trim() === '조혼가공통합' || AMT통합인(v);   /* v2.361.0 */
/* v2.363.0 외주계약 = 부속마다 한 줄 · 사람은 제품 단가 하나만 넣고(제품 품번 「단가@AMT통합가공」) 규격 면적 비율로 나눔 · 합계(단가 × 투입수량) = 제품 단가 그대로
   들 = [{p, 면, n(투입수량), 손(손 단가 또는 '')}] · 손 단가 먼저 빼고 나머지를 원 단위로 버림 · 끝전 = 투입수량이 적고 면적이 큰 한 부속 → { 값:Map 품번→단가, 왜 } */
function AMT나눔셈(제품단가, 들){
  const 수 = v => +String(v ?? '').replace(/,/g, ''), 전 = x => Math.round(x * 100), 총 = 전(수(제품단가)), 값 = new Map(), 자 = 들.filter(x => String(x.손 ?? '').trim() === '');
  if(!(총 > 0)) return { 값, 왜:'AMT 제품단가 빈칸' };
  { const x = 들.find(x => !(Number.isInteger(x.n) && x.n > 0)); if(x) return { 값, 왜:`${x.p} 투입수량이 1 이상 정수가 아님` }; }
  { const x = 자.find(x => !(x.면 > 0)); if(x) return { 값, 왜:`${x.p} 규격에서 W·D 를 못 찾음` }; }
  for(const x of 들) if(!자.includes(x)) 값.set(x.p, 전(수(x.손)));
  const 남 = 총 - 들.reduce((a, x) => a + (값.has(x.p) ? 값.get(x.p) * x.n : 0), 0), 끝 = 왜 => ({ 값:new Map([...값].map(([p, v]) => [p, v / 100])), 왜 });
  if(!자.length) return 끝(남 ? `부속 단가 합계가 AMT 제품단가와 ${남 / 100} 다름` : '');
  if(!(남 > 0)) return 끝('손으로 넣은 부속 단가가 AMT 제품단가보다 크거나 같음');
  const 분 = 자.reduce((a, x) => a + x.면 * x.n, 0);
  자.forEach(x => 값.set(x.p, Math.floor(남 * x.면 / 분 / 100) * 100));
  const 끝전 = 남 - 자.reduce((a, x) => a + 값.get(x.p) * x.n, 0), 차례 = 자.slice().sort((a, b) => a.n - b.n || b.면 - a.면);
  const 몰 = 차례.find(x => 끝전 % (x.n * 100) === 0) || 차례.find(x => 끝전 % x.n === 0);
  if(!몰){ 자.forEach(x => 값.delete(x.p)); return 끝('투입수량 때문에 합계가 딱 안 맞음 — 부속 하나를 손으로'); }
  값.set(몰.p, 값.get(몰.p) + 끝전 / 몰.n); return 끝(''); }
function AMT나눔(모){   /* 그 제품의 AMT통합가공 부속 모두 */
  return AMT나눔셈(AMT제품단가(모).v, (보일품목() || []).filter(o => o.반 && o.모 === 모 && o.공들.some(AMT통합인)).map(o => { const n = String(o.규 || '').match(/\d+(?:\.\d+)?/g);
    return { p:o.p, 면:n && n.length > 1 ? n[0] * n[1] : 0, n:+값(o.p, '투입수량@' + 모).trim(), 손:저값(o.p, '단가@' + AMT통합, '') }; })); }
/* v2.364.0 제품 줄 공정흐름 = 「조립」 · 「AMT통합가공-조립」 둘 중 고름(저장 공정흐름@제품 · 화면 표시만 — 제품 흐름은 늘 「조립」으로 보냄).
   켜면 그 제품만 쓰는 부속 중 원래 흐름에 재단이 있는(빈칸이면 합판코드가 있는) 부속 = AMT통합가공 · 원래 흐름 값은 안 건드림 → 「조립」으로 고르면 그대로 돌아옴 · 켠 동안 부속 칸을 고치면 공정흐름@AMT 에 따로 저장(그 부속만 빼기) */
const AMT조립 = 'AMT통합가공-조립', 제흐름칸 = '공정흐름@제품', 부흐름칸 = '공정흐름@AMT';
let 본흐름중 = false;
const 제켬 = m => 원값(m, 제흐름칸) === AMT조립;
const 본보기 = 셈 => { const 앞 = 본흐름중; 본흐름중 = true; try{ return 셈(); } finally{ 본흐름중 = 앞; } };
const 본흐름 = p => 본보기(() => 원흐름(p).v);
const 제통합줄 = p => { const m = !본흐름중 && 색모.get(p); return !!m && m.size === 1 && 제켬([...m][0]) && !조혼값.has(p) && !공통번묶(p); };
const 재단흐름 = v => 흐름공정(v).공들.some(x => x === '재단' || x === '재공품재단' || AMT통합인(x));
const 제통합대상 = p => { const v = 본흐름(p); return v ? 재단흐름(v) : !본보기(() => 값(p, '공정흐름')).trim() && !!본보기(() => 값(p, '합판코드')).trim(); };
const 제통합흐름 = p => 제통합줄(p) ? 원값(p, 부흐름칸).trim() || (제통합대상(p) ? AMT통합 : '') : '';
const 통합무엣 = p => { if(!제통합줄(p)) return false; const v = 본흐름(p); return !!v && !AMT통합인(v) && !흐름공정(v).공들.some(x => x.includes('엣지')); };   /* v2.364.1 원래 흐름에 엣지가 없던 부속(백판넬 등) = 필름 줄 없음 */
function 제흐름왜(m){   /* 제품 흐름을 못 바꾸는 까닭 = 제품이나 그 제품만 쓰는 부속이 입력폼·영림원에 이미 있음 */
  const 있 = p => { const w = 자리잠김왜(p, '공정흐름'); if(w) return w + ' — ' + p;
    for(const [n, mm] of Object.entries(메뉴칩 || {})){ if(n === '품목') continue; const c = mm && mm.get && (mm.get(p) || mm.get(바꾼원(p))), s = c && ['대기', '진행중', '완료'].find(x => c[x]); if(s) return '입력폼 ' + n + ' ' + s + ' — ' + p; } return ''; };
  const w = 있(m); if(w) return w;
  for(const [p, 모] of 색모) if(모.size === 1 && 모.has(m) && !공통번묶(p)){ const x = 있(p); if(x) return x; }
  return ''; }
function AMT여러제품(p){ const pi = 품목칸.indexOf('품번'), mi = 품목칸.indexOf('모품목(상위 품번)');   /* 함께 쓰는 부속 = 제품마다 나눈 단가가 달라질 수 있음 → 자동 안 넣음 */
  return new Set([].concat(...품목조각).filter(r => String(r.v[pi] ?? '').trim() === p).map(r => String(r.v[mi] ?? '').trim())).size > 1; }
let AMT명세 = [];   /* [{명, 단, 종, 날, 차}] 늦은 것 먼저 — 읽기만 */
function AMT명세구독(){ const { collection, onSnapshot } = window.fbRead;
  onSnapshot(collection(window.db, 'artifacts', 'vivivic-4b7ef', 'public', 'data', '발주역입력_에이엠티가공'), async q => { const 온 = await 담당자자료.모음('에이엠티가공'), 목 = [];   /* 금액 = 담당자 전용 칸 */
    q.docs.forEach(d => { if(d.id.startsWith('_')) return; const x = 온.get(d.id) || d.data() || {}, I = k => (x.칸 || []).indexOf(k), 트 = (v, k) => String(v[I(k)] ?? '').trim();
      (x.줄 || []).forEach((r, i) => { const v = r.v || [], 단 = 트(v, '단가').replace(/,/g, ''); if(!(+단 > 0)) return; const 날 = 트(v, '출고일'), m = 날.match(/(\d+)월\s*(\d+)일/);
        목.push({ 명:트(v, '제품명'), 단, 종:트(v, '작업 종류'), 날:d.id.slice(0, 4) + '년 ' + 날, 차:d.id + '-' + (m ? m[2].padStart(2, '0') : '00') + '-' + String(i).padStart(4, '0') }); }); });
    AMT명세 = 목.sort((a, b) => b.차.localeCompare(a.차)); 다시칠예약(); }, () => {}); }
/* v2.366.0 제품 단가 손 값이 없으면, 에이엠티 그외가공 쪽에서 이 제품(단품코드)에 사람이 연결한 명세 제품명의 가장 늦은 「가공」 단가(VAT포함).
   조립·포장이 든 줄은 조립비와 겹쳐 안 씀 · 이름으로 저절로 맞추지 않음(v2.365.0 이름 맞춤 걷어냄) */
let AMT이음 = new Map();   /* v2.371.0 띄어쓰기 뺀 명세 제품명 → [{코드, 이름}] 연결된 단품(에이엠티 · 없으면 재단) */
let AMT연결 = null;   /* 단품코드(소문자) → Set(띄어쓰기 뺀 명세 제품명) · null = 아직 못 읽음 */
const AMT열쇠 = t => String(t ?? '').normalize('NFC').replace(/\s+/g, '');
function AMT연결구독(){ const { collection, onSnapshot } = window.fbRead;
  let 문들 = null; const 셈 = () => { if(!문들) return; const m = new Map(), 이 = new Map(), 고른 = new Set(), 더 = (코드, k, 이름) => { const c = String(코드 || '').toLowerCase(); if(!c) return; (m.get(c) || m.set(c, new Set()).get(c)).add(k); (이.get(k) || 이.set(k, []).get(k)).push({ 코드:c, 이름:String(이름 || 코드) }); };
    문들.forEach(x => { const k = AMT열쇠(x.제품명); 고른.add(k); (x.단품들 || []).forEach(z => 더(z && z.단품코드, k, z && z.단품명)); });
    서.열쇠들().forEach(k => { if(!고른.has(k)) 서.단품(k).forEach(d => 더(d.코드, k, d.이름)); });   /* v2.369.0 에이엠티에서 고른 적 없는 제품명 = 재단에서 고른 단품(단품서로.js — 에이엠티 그외가공 화면과 같음) */
    AMT이음 = 이; AMT연결 = m; 다시칠예약(); };
  const 서 = 단품서로.듣기(window.db, window.fbRead, '재단', 셈);
  서.약.then(() => onSnapshot(collection(window.db, 'artifacts', 'vivivic-4b7ef', 'public', 'data', '발주역입력_에이엠티가공_단품'), q => { 문들 = q.docs.map(d => d.data() || {}); 셈(); }, () => {})); }
function AMT단가찾기(이름들, 목){   /* 목 = 늦은 것 먼저 */
  if(!이름들.size) return { v:'', 왜:'에이엠티 그외가공에서 이 단품을 연결한 제품명 없음' };
  const 같 = 목.filter(x => 이름들.has(AMT열쇠(x.명))), 가 = 같.filter(x => x.종 === '가공'), 첫 = 가[0];
  if(!첫) return { v:'', 왜:'연결된 에이엠티 제품명에 「가공」 단가 없음' + (같.length ? '(' + [...new Set(같.map(x => x.종 || '작업 종류 빈칸'))].join(' · ') + ')' : '') };
  const 본 = new Set([+첫.단]), 옛 = 가.filter(x => !본.has(+x.단) && 본.add(+x.단)).map(x => x.단 + '(' + x.날 + ')');
  return { v:String(+첫.단), 왜:'에이엠티 그외가공 명세 ' + 첫.날 + ' · ' + 첫.명 + ' (VAT포함)' + (옛.length ? ' · 다른 단가 ' + 옛.join(', ') : '') }; }
function AMT제품단가(모){ const 손 = String(저값(모, '단가@' + AMT통합, '')).trim(); if(손) return { v:손, 손:true, 왜:'' };
  if(!AMT연결 || !AMT명세.length) return { v:'', 왜:'에이엠티 명세를 아직 못 읽음' };
  return AMT단가찾기(new Set([모, 원번(모)].flatMap(c => [...(AMT연결.get(String(c).toLowerCase()) || [])])), AMT명세); }
/* v2.367.0 외주계약등록 AMT통합가공 줄:
   부속 외주단가 = 막음(자동으로 나뉨) · 처음 값이 든 다른 칸도 막음(적용시작일만 열림 · 손 값이 든 칸은 지울 수 있게 열어 둠) · 「AMT 제품단가」 = 제품마다 첫 줄 한 칸만.
   여러 제품이 함께 쓰는 부속은 자동이 없어 전처럼 손으로. 단가 빈 부속 줄은 빨강 대신 못:1 → 보내기에서 뺌 */
const 외단열 = 11, 외시작열 = 12, AMT열 = 13;
function AMT칸막기(줄){ const 묶 = new Map();   /* 줄 = [{r, o}] */
  for(const x of 줄){ const { r, o } = x;
    if(AMT여러제품(o.p)){ r[AMT열] = ''; continue; }
    const z = AMT나눔(o.모); if(r[외시작열]) delete r[외시작열].살;   /* 입력은 되지만 넣을 곳처럼 보이지 않게 */
    r.forEach((c, i) => { if(i === 외시작열 || i === AMT열 || !c || !c.편) return;
      if(String(저값(c.편.p, c.편.k, '')).trim()){ if(i === 외단열) c.t = '손으로 넣은 부속 단가 — 지우면 자동으로 나뉨'; return; }
      if(i !== 외단열 && !String(c.v ?? '').trim()) return;
      for(const k of ['편','드롭','살','꼭','모','기']) delete c[k];
      c.cls = '막음' + (i === 외단열 ? ' AMT나눔칸' : '');
      if(i !== 외단열) c.t = '자동 값 — 넣을 필요 없음'; else { c.t = z.왜 || '제품 단가를 규격 면적 비율로 자동으로 나눈 값'; if(z.왜 || !String(c.v ?? '').trim()) c.못 = 1; } });
    (묶.get(o.모) || 묶.set(o.모, []).get(o.모)).push(x); }
  for(const [모, 들] of 묶){ const 첫 = 들.find(x => !메뉴잠긴번('외주계약', x.o.p)) || 들[0], 자 = AMT제품단가(모), 왜 = AMT나눔(모).왜;
    for(const x of 들) if(x !== 첫) x.r[AMT열] = '';
    const c = 첫.r[AMT열]; if(!c || typeof c !== 'object') continue;
    if(!자.v) c.cls = 'AMT넣기'; else { if(!자.손) c.cls = 'AMT자동'; if(왜) Object.assign(c, { 꼭:1, 모:왜 }); } } }
/* 표 위 「단가를 넣어야 하는 곳 N개」 — AMT통합가공 부속이 있는 제품의 빈 단가 칸(제품단가 · 외주 조립 · 다른 흐름으로 뺀 부속) · 누름 = 그 칸으로 */
function 단가띠칠(){ const 속 = document.getElementById('속'), 통 = 속 && 속.querySelector('.표통[data-계산]'), 옛 = document.getElementById('단가띠');
  const 품 = 고른 === '외주계약등록' && 통 && 보일품목(), 들 = [];
  if(품){ const 모들 = new Set(품.filter(o => o.반 && o.공들.some(AMT통합인)).map(o => o.모)), 품맵 = new Map(품.map(o => [o.p, o]));
    if(모들.size) for(const td of 통.querySelectorAll('td.꼭[data-k^="단가@"]')){ const tr = td.parentNode, o = 품맵.get(td.dataset.p);
      if(tr.hidden || tr.classList.contains('등록줄') || td.textContent.trim() || !o || !모들.has(o.반 ? o.모 : o.p)) continue;
      const 공 = td.dataset.k.slice(3); 들.push({ td, 글:o.명 + (o.반 || !AMT통합인(공) ? ' · ' + 공 : '') }); } }
  if(!들.length){ if(옛) 옛.remove(); return; }
  const 띠 = 옛 || document.createElement('div'); 띠.id = '단가띠'; 띠.innerHTML = `<b>단가를 넣어야 하는 곳 ${들.length}개</b>` + 들.map((x, i) => `<button type="button" class="chip" data-i="${i}">${글(x.글)}</button>`).join('');
  if(띠.nextSibling !== 통) 속.insertBefore(띠, 통);
  띠.querySelectorAll('button').forEach(b => b.onclick = () => { const td = 들[+b.dataset.i].td; if(!td.isConnected) return; 칸가기(td.parentNode, td);
    for(const e of ['mousedown', 'mouseup']) td.dispatchEvent(new MouseEvent(e, { bubbles:true, cancelable:true, button:0 })); }); }
function AMT단가목록(p){ const o = (보일품목() || []).find(x => x.p === p), 줄임 = t => String(t || '').toLowerCase().replace(/[^0-9a-z가-힣]/g, ''), 나 = 줄임(String(o ? o.명 : '').split('_')[0]), 본 = new Set();
  /* v2.371.0 차례 = 이 제품 단품이 연결된 명세(「가공」 먼저 = 자동 단가와 같음) → 이름 닮음 → 나머지 · 연결된 단품명을 줄에 보이고 그 이름으로도 찾음 */
  const 내 = new Set([p, 원번(p)].map(c => String(c).toLowerCase()));
  const 목 = AMT명세.filter(x => { const k = x.명 + '\t' + x.단; return !본.has(k) && 본.add(k); }).map(x => { const 단 = AMT이음.get(AMT열쇠(x.명)) || [], 연 = 단.some(d => 내.has(d.코드)); return { x, 단, 차:연 ? (x.종 === '가공' ? 0 : 1) : 나 && 줄임(x.명).includes(나) ? 2 : 3 }; });
  return 목.sort((a, b) => a.차 - b.차).map(({ x, 단, 차 }) => { const 이름 = 단.map(d => d.이름).join(', '), 붙 = 이름.normalize('NFC');
    return { v:x.단, 찾:[x.명.normalize('NFC').replace(/\s+/g, ''), 붙, 붙.replace(/\s+/g, ''), (+x.단 || 0).toLocaleString('en-US')], 글:x.명 + (x.종 ? ' · ' + x.종 : ''), 덧:(차 < 2 ? '★ 연결된 단품 ' + 이름 + ' · ' : (이름 ? '단품 ' + 이름 + ' · ' : '') + (차 === 2 ? '이름 닮음 · ' : '')) + x.날, title:'에이엠티 그외가공 명세 ' + x.날 + ' · ' + x.명 + ' · ' + x.단 + '(VAT포함)' + (이름 ? ' · 연결된 단품 ' + 이름 : '') }; }); }
let 조혼번캐시 = null, 조혼번판 = null;
function 조혼번(){ if(조혼번판 === 조혼줄 && 조혼번캐시) return 조혼번캐시; const pi = 품목칸 ? 품목칸.indexOf('품번') : -1;
  조혼번캐시 = new Set(pi < 0 ? [] : 조혼줄.map(r => String(r.v[pi] ?? '').trim()).filter(Boolean)); 조혼번판 = 조혼줄; return 조혼번캐시; }
/* v2.290.0 부속명 서랍재·속고(시작 글자) 재단 1순위 = 경기산업 · 서랍재 엣지 1순위 = 본사-B공장(입력폼 워크센터 완료 이름) · 품목별 기본값이 있으면 그것 먼저 · 조혼 줄 · 입력폼 문서 있는 품번 안 함 */
/* v2.293.0 백판넬(보드두께 2.7) 재단 = 경기산업 · v2.425.0 보드두께가 아직 빈칸이어도 같음(전에는 공정별 기본값 AMT 로 잡힘) */
function 부속워크(p, 공){ const t = 공꼬리.get(p) || ''; const 서 = t.startsWith('서랍재'), 속 = t.startsWith('속고'), 백 = t.startsWith('백판넬') && ['', '2.7', '3'].includes(String(값(p, '보드두께') ?? '').trim()); if(!서 && !속 && !백) return null;
  if(완료잠긴번(p)) return null;   /* 입력폼 문서 있는(대기·진행·완료) 품번 = 옛 그대로 · v2.295.0 완료만 */
  const wc = 공 === '재단' ? '경기산업' : 공 === '엣지' && 서 ? '본사-B공장' : ''; if(!wc) return null;
  return { n:1, wc, r:1, 손:false, t:시간값, tm:표준값, 부규:`부속명 「${t}」 ${공} 규칙 = ${wc}` }; }
/* v2.414.0 부속워크와 같은 자리(품목별 기본값·손 값 다음, 공정별 기본값보다 먼저).
   로앤 명세가 있는지 = 명세흐름.봄 급(보링있음 · 애매 = 「개당」 같은 줄 · 연결안됨 = 비슷한 이름) · 아직 못 읽었으면 있는 것으로 봄 · 맨 먼저 = 이룸 명세(이 제품이나 색만 다른 같은 제품)에 같은 사이즈 경첩 줄이 있으면 이룸산업 — 입력폼 문서 있는 품번 = 옛 그대로 */
const 로앤워크 = '로앤디자인', 이룸워크 = '이룸산업';
function 문경첩워크(p, 공){ if(!공.includes('경첩') || !도어부속(p) || 완료잠긴번(p)) return null; const v = 원흐름(p).v; if(통합흐름(v)) return null;
  const 봄 = window.명세흐름 ? 명세흐름.봄(p) : {}, 보 = 흐름공정(v).공들.some(보링공); if(!보 && !봄.급) return null;
  const 로 = 보 && (!봄.급 || ['보링있음', '애매', '연결안됨'].includes(봄.급));
  return { n:1, wc:봄.이룸경첩 ? 이룸워크 : 로 ? 로앤워크 : 조혼워크센터, r:1, 손:false, t:시간값, tm:표준값, 부규:봄.이룸경첩 ? '이룸 명세 경첩 줄 — ' + 봄.이룸경첩 : 로 ? '도어에 일반보링이 있으면 경첩보링도 로앤' : 보 ? '로앤 명세에 이 도어가 없어 경첩보링 = 조혼가구' : '도어에 일반보링이 없어 경첩보링 = 조혼가구' }; }
/* v2.291.0 제품 조립 1순위 = 업체별 단품명에 든 그 단품코드 업체(여럿 = 업체 목록 차례) · 조혼·기존 모두 · 공정별·자재별·제품별·품목별 기본값보다 먼저 · 본사 업체 = 전 규칙(v2.197) · 입력폼 문서 있는 제품 = 옛 그대로 */
/* v2.292.0 업체별 단품명 본사 메뉴 = 조립 워크센터 본사-B공장(매입처 = 조립 뒤 보관창고라 안 씀 · v2.205 본사매입 대신) · 사내라 외주계약 없음 */
const 본사조립워크 = '본사-B공장';
function 조립업체(p, 공){ if(공 !== '조립' || 완료잠긴번(p)) return null; const 들 = 단품업체들.get(원번(p)) || []; if(!들.length) return null;
  const 본 = new Set(); return 들.map(u => 본사업체(u) ? 본사조립워크 : 별명(u)).map((wc, i) => ({ wc, u:들[i] })).filter(x => !본.has(x.wc) && 본.add(x.wc)).map((x, i) => ({ n:i+1, wc:x.wc, r:i+1, 손:false, t:시간값, tm:표준값, 기본:true, 업체:x.u })); }
/* v2.311.0 거래처 단가표(진아·다성 …)에 묶인 공통부속 품번(과 그 묶음에 든 원래 부속)의 NC멤브레인 = 그 단가표 거래처의 워크센터 한 줄(품목별·공정별 기본값·고른 값보다 먼저 · 저장 값은 그대로) · 워크센터 = 입력폼 워크센터 완료 중 외주거래처가 그 거래처(이름 같음 먼저) */
function 단가처워크(p, 공){ let g = 판지도.get(p);
  if(!g){ if(접미열쇠(공) !== 'nc멤브레인') return null;
    g = 공통번묶(p) || 공통묶음들().find(x => x.진아 && x.줄.includes(p)); if(!g || !g.진아 || !g.처) return null; }
  const 들 = 워크센터목록.filter(w => w.거래처 === g.처), 워 = 들.find(w => w.이름 === g.처) || 들[0];
  return { n:1, wc:워 ? 워.이름 : g.처, r:1, 손:false, t:시간값, tm:표준값, 기본:true, 단가처:g.처 }; }
/* v2.322.0
   합판코드 = 현진 구매가공품 md-2.7-rac-wtacc(백색코/443-72 재단) 인 반제품 줄 재단·재공품재단 1순위 = 본사-B공장(품목별 기본값·이 품목이 고른 값 다음 · 제품별·자재별·공정별 기본값보다 먼저) · 외주계약 줄 없음 · BOM = 현진 구매+가공 그대로(원장 + 가공, 1/재단률) · 입력폼 진행중·완료 품번 = 옛 그대로 */
/* v2.377.0 위 규칙을 품번 하나가 아니라 현진산업 구매+가공품목(_가공품목_현진산업) 중 자재명·납품제품명에 「재단」이 든 자재 모두에(구가단가구독이 채움 · 새로 등록되는 자재도) · null = 아직 못 읽음(등록저장 안 함) */
let 본사재단자재 = null, 본재중 = false;
function 본사재단(p, 공){ if(공 !== '재단' && 공 !== '재공품재단') return null; const 합 = String(값(p, '합판코드') ?? '').trim(); if(!본사재단자재 || !본사재단자재.has(합) || 완료잠긴번(p)) return null;
  return { n:1, wc:본사조립워크, r:1, 손:false, t:시간값, tm:표준값, 본재:true, 부규:`현진 구매가공품 ${합} ${공} = ${본사조립워크}(본사 재단 — 외주계약 없음)` }; }
/* v2.334.0
   재단·엣지가 둘 다 있는 흐름의 1순위끼리만 봄(재공품재단은 안 봄). 1 이 먼저라 재단 AMT + 엣지 경기산업 = 둘 다 경기산업. 고른 값·기본값보다 이김 · 저장 값은 안 바꿈. 다르면 {wc, 왜}, 맞으면 null */
function 재엣규칙(p, 공){ if(공 !== '재단' && 공 !== '엣지') return null;
  const 공들 = 흐름공정(BOM흐름(p).v).공들; if(!공들.includes('재단') || !공들.includes('엣지')) return null;
  const 첫 = x => 폼워크(p, x) || (손워크(p, x) || {}).wc || (워크센터셈(p, x).slice().sort((a,b) => a.r - b.r || a.n - b.n)[0] || {}).wc || '', 재 = 첫('재단'), 엣 = 첫('엣지');
  if(엣 === '경기산업' && !손워크(p, '재단')) return 공 === '재단' && 재 !== '경기산업' && !(재 === 본사조립워크 && 본사재단(p, '재단')) ? { wc:'경기산업', 왜:'엣지가 경기산업이면 재단도 경기산업' } : null;
  return 재 === 'AMT' && 공 === '엣지' && 엣 !== '이룸산업' ? { wc:'이룸산업', 왜:'재단이 AMT면 엣지는 이룸산업' } : null; }
/* v2.371.6 품목이 진행중·완료면 자동 규칙(부속워크·재엣규칙 …)이 멈춰 다른 워크센터가 나옴 → 입력폼 워크센터 문서(제품번호+공정, 오류 뺌)의 워크센터를 씀 */
let 폼워크판 = null, 폼워크맵 = new Map();
function 폼워크(p, 공){ if(p === 공정기본 || !완료잠긴번(p)) return ''; const 결 = window.폼결과 && 폼결과.결과('워크센터'); if(!결) return '';
  if(폼워크판 !== 결){ 폼워크판 = 결; 폼워크맵 = new Map(); for(const k of Object.keys(결)){ const [q, g, w] = k.split('\t'); if(w && 결[k].상태 !== '오류') 폼워크맵.set(q + '\t' + g, w); } }
  return 폼워크맵.get(p + '\t' + 공) || ''; }
/* v2.394.0
   손으로 고른 업체(wcb@공정@n, 기본값 없는 품목은 제 줄 wc@)가 모든 자동 규칙보다 먼저 · 외주계약 거래처 칸도 같은 값 하나를 씀(옛 외주처@ 값은 안 씀) · 입력폼 진행중·완료 품번 = 옛 그대로 · 조혼 줄 = 조혼가구 고정 */
function 손워크(p, 공){ if(p === 공정기본 || 조혼번().has(p) || 완료잠긴번(p)) return null;
  const 앞 = 'wcb@' + 공 + '@', 키 = new Set(Object.keys(입력[p] || {}).filter(k => k.startsWith(앞))); for(const x of 더럽.keys()) if(x.startsWith(p + '\t' + 앞)) 키.add(x.slice(p.length + 1));
  const 손 = [...키].map(k => ({ n:+k.slice(앞.length), wc:저값(p, k, '').trim() })).filter(z => z.wc).sort((a, b) => a.n - b.n)[0]; if(손) return 손;
  const 첫 = 워크센터셈(p, 공).slice().sort((a,b) => a.r - b.r || a.n - b.n)[0]; return 첫 && !첫.기본 && !첫.업체 ? 첫 : null; }
const 업체열쇠 = (공, z) => (z.기본 || z.업체 ? 'wcb@' : 'wc@') + 공 + '@' + z.n;
function 워크센터들(p, 공){ const 목 = 워크센터셈(p, 공), 손 = 손워크(p, 공), 규 = 손 ? null : 재엣규칙(p, 공), 폼 = 폼워크(p, 공);
  if(폼 && (목.slice().sort((a,b) => a.r - b.r || a.n - b.n)[0] || {}).wc !== 폼) return [{ n:1, wc:폼, r:1, 손:false, t:시간값, tm:표준값, 기본:true, 부규:'입력폼 워크센터 문서 값' }];
  if(손){ const 첫 = 목.slice().sort((a,b) => a.r - b.r || a.n - b.n)[0]; if(첫 && !첫.기본 && !첫.업체) return 목;
    return [Object.assign({ t:시간값, tm:표준값, 손:false }, 첫, { n:손.n, wc:손.wc, r:1, 기본:true, 바꿈:true, 기wc:첫 ? 첫.기wc || 첫.wc : '', 업체:undefined, 단가처:undefined })].concat(목.filter(z => z !== 첫 && z.wc !== 손.wc).map((z, i) => Object.assign({}, z, { r:i + 2 }))); }
  if(!규 || 완료잠긴번(p)) return 목;
  return [{ n:1, wc:규.wc, r:1, 손:false, t:시간값, tm:표준값, 기본:true, 부규:규.왜, 재엣:true }].concat(목.filter(z => z.wc !== 규.wc).map((z, i) => Object.assign({}, z, { r:i + 2 }))); }
function 워크센터셈(p, 공){ const 목0 = 워크센터원(p, 공); if(p===공정기본) return 목0;
  { const 업 = 조립업체(p, 공); if(업){ const 있 = new Set(업.map(z => z.wc)); return 업.concat(목0.filter(z => !있.has(z.wc)).map((z, i) => Object.assign({}, z, { r:업.length + i + 1 }))); } }   /* v2.291.0 */
  if(조혼번().has(p)) return [{ n:1, wc:조혼워크센터, r:1, 손:false, t:시간값, tm:표준값, 기본:true, 조혼:true }];   /* v2.220.0 */
  { const 단 = 단가처워크(p, 공); if(단) return [단]; }   /* v2.311.0 */
  const 본조 = 본사조립(p, 공);
  const 목 = 목0;   /* v2.323.0 본사매입 걷어냄 */
  /* v2.70.0 반제품·재공품 = 기본값 줄 먼저(기본값 우선순위 그대로) · 품목에 따로 고른 줄은 기본값에 없는 워크센터만 그 뒤(우선순위 = 기본값 다음 번호) · 겹치면 기본값 것 */
  const 품g = 공통번묶(p), 품목 = 품g ? 워크센터원(품목기본 + 품g.id, 공) : 워크센터원(품목번앞 + p, 공);   /* v2.123.0 공통반자재가 아니면 품목별에서 고른 그 품번 */   /* v2.116.0 공통반자재 = 품목별 기본값 먼저 */
  const 다 = Object.assign({}, 입력[p] || {}); for(const [x, v] of 더럽){ const [pp, k] = x.split('\t'); if(pp===p) 다[k] = v; }
  let 자목 = [], 자번 = '', 제번 = ''; if(!품목.length){ const c = 품목제품(p); if(c){ const 목z = 워크센터원(제품기본앞 + c, 공); if(목z.length){ 자목 = 목z; 제번 = c; } } }   /* v2.122.0 제품별(임시 차례: 품목별 다음 · 자재별 앞) */
  const 부규 = 품목.length ? null : 본사재단(p, 공) || 부속워크(p, 공) || 문경첩워크(p, 공);   /* v2.290.0 · v2.322.0 본사재단 */
  if(!품목.length && !제번) for(const c of 품목자재(p)){ const 목z = 워크센터원(자재기본앞 + c, 공); if(목z.length){ 자목 = 목z; 자번 = c; break; } }   /* v2.121.0 자재별 = 품목별 다음 · 공정별 앞 */
  const 기 = (품목.length ? 품목 : 부규 ? [부규] : 본조 ? [] : 자목.length ? 자목 : 워크센터원(공정기본, 공)).slice().sort((a,b) => a.r - b.r || a.n - b.n).map(z => { const 바 = String(다['wcb@' + 공 + '@' + z.n] || '').trim();   /* v2.120.0 기본값 자리를 이 품목이 고른 워크센터 */
    return Object.assign({}, z, { 기본:true, 품기본:!!품목.length, 자기본:자번, 제기본:제번 }, 바 ? { 기wc:z.wc, wc:바, 바꿈:true } : {}); });
  /* v2.72.0 제품도 기본값 줄 먼저(위와 같음) · 그 공정 기본값이 없을 때만 예전대로 자기 줄 → 없으면 업체별 단품명 업체(v2.61.0) */
  if(제품번호들.has(원번(p)) && !기.length) return 목.length || 본조 ? 목 : (단품업체들.get(원번(p)) || []).map((u, i) => ({ n:i+1, wc:별명(u), r:i+1, 손:false, t:시간값, tm:표준값, 기본:true, 업체:u }));
  const 있 = new Set(기.map(z => z.wc)), 끝r = 기.reduce((m, z) => Math.max(m, z.r), 0);
  const 덧 = 목.filter(z => !있.has(z.wc)).sort((a,b) => a.r - b.r || a.n - b.n).map((z, i) => Object.assign({}, z, { r:끝r + i + 1 }));
  return 기.concat(덧); }
const 기칸 = (c, z, 종) => { if(!z.기본) return c; const v = 종==='wct' ? 시간값 : 표준값; return 시간꼭(Object.assign({}, c, { v, 기:z.단가처 ? z.단가처 + ' 단가표' : z.품기본 ? '품목별 워크센터 기본값에서 옴' : z.부규 ? '자동 — ' + z.부규 : z.제기본 ? `제품별 워크센터 기본값(${z.제기본})에서 옴` : z.자기본 ? `자재별 워크센터 기본값(${z.자기본})에서 옴` : '공정별 워크센터 기본값에서 옴' }), 종); };   /* v2.60.0 · v2.65.0 빈칸·0 = 빨강 */
/* v2.93.0 외주계약 후보 = 제품별공정별워크센터등록 그 공정 모든 우선순위 워크센터(워크센터들 — 기본값 줄 + 품목 줄) → 입력폼 워크센터 완료의 외주거래처 · 우선순위 차례 · 같은 거래처 한 번 */
function 외주후보(p, 공){ const 본 = new Set(), 목 = [];
  for(const z of 워크센터들(p, 공).slice().sort((a,b) => a.r - b.r || a.n - b.n)){ const 워 = 워크센터목록.find(w => w.이름===z.wc);
    if(!워 || !워.거래처 || 본.has(워.거래처)) continue; 본.add(워.거래처); 목.push({ 거래처:워.거래처, wc:z.wc, r:z.r }); }
  return 목; }
const 외주처칸 = (p, 공, 일) => { const v = (워크센터목록.find(w => w.이름 === 일.wc) || {}).거래처 || '', t = `제품별공정별워크센터등록 우선순위 1 워크센터 「${일.wc}」 와 같은 값 하나`;
  return 일.조혼 ? { v, t } : { v, 편:{ p, k:업체열쇠(공, 일) }, 드롭:1, t:t + ' — 고치면 둘 다 바뀜' }; };   /* v2.394.0 */
const 일순위 = (p, 공) => { const 목 = 워크센터들(p, 공); return 목.length ? 목.slice().sort((a,b) => a.r - b.r || a.n - b.n)[0] : null; };
/* ── v2.55.0
   선택지 = 기록 그대로: 사업단위 본사(500865·500299 조회조건 · 입력폼 사업단위 목록) · 시간단위 초·분·시·일(화면별-요령 「필수 칸 한눈에」 11-20) · 조달구분 구매·제작(11-04 — 자재 구매 / 반제품·재공품 제작) · 정산기준 수량(11-04 「사외 외주 = 수량」).
   공정차수 = 00(품목별공정흐름유형등록엔 공정차수 칸이 없음 → 기록: 525145 기존 552줄 모두 00 · 11-22·11-23 시험 첫 차수 00) · 반제품공정차수 00(11-04). 모두 _입력 에 고친 값만 저장(품번 열쇠). */
const 저값 = (p, k, def) => { const x = p + '\t' + k; if(더럽.has(x)) return 더럽.get(x); const 입 = 입력[p]; return 입 && k in 입 ? String(입[k] ?? '') : def; };
const 고를목록 = { 사업단위:['본사'], 시간:['초','분','시','일'], 조달:['구매','제작'], 정산:['수량'],
  통화:['KRW','USD','JPY','EUR','GBP','CAD','CNY'], 자재상태:['임시','사용','생산중지','거래중지','폐기'],   /* v2.71.0 통화 = 영림원 501605 통화 코드도움 7개(입력작업자 78581c8) */
   내외자:['내자','외자'], 중요도:['A등급','B등급','C등급'], 기준단위:['M','EA','SET','KG','TON','G','BOX','L','ml'], 검사:['✓'],
  창고구분:['기타관리창고','현장창고','위탁창고','생산외주창고','담당자창고'] };   /* v2.69.0 창고등록 501081 창고구분(입력폼 WH_TYPES · 11-22 화면) */   /* v2.64.0 자재등록 500251 선택지 = 기록(보드매입현황 「분석한 영림원 화면」 · 기준정보-화면.md 11-01·11-03) · 공정검사여부 = 체크(✓) */
/* v2.64.0
   살 = 살구색 글자 칸(td.살구 — 영림원 선택 목록 기록 없음, 글자 그대로 저장) · 드롭 = 고를목록·입력폼 완료 자료. 열쇠 → 목록 = 목록고름 */
const 살말 = '글자로 넣음';
/* v2.66.0 재공품 규격 기본 = 그 반제품 줄 화면 규격 · 손으로 고친 값 먼저 · 비면 주황 */
const 재규칸 = (q, 기) => { const c = 글칸(q, '재규격', 기 ?? '', '재공품 규격 · 기본 = 품목등록업로드 반제품 규격'); c.규기 = 기; if(!String(c.v).trim()){ delete c.살; c.모 = '재공품 규격 — 빈칸(기본 = 반제품 규격)'; } return c; };
const 글칸 = (p, k, def, 왜, 꼭왜) => { const v = 저값(p, k, def ?? ''); const o = { v, 편:{ p, k }, 살:1, t:(왜 ? 왜 + ' · ' : '') + 살말 }; if(!String(v).trim() && 꼭왜) Object.assign(o, { 꼭:1, 모:'꼭 채울 칸 — ' + 꼭왜 }); return o; };
/* v2.390.0 외주계약 부가세포함여부 처음 값 ✓ 인 공정(NC멤브레인 = 빈칸 그대로) · v2.392.0 곡면엣지·우라홈·조혼가공통합도 ✓ */
const 부가세포함공정 = 공 => /^(재단|재공품재단|엣지|곡면엣지|우라홈|조혼가공통합|조립|수성표면가공|홀가공|nc|.*보링)$/.test(접미열쇠(공));
const 고른칸 = (p, k, def, 왜) => ({ v:저값(p, k, def ?? ''), 편:{ p, k }, 드롭:1, t:왜 || '' });
const 키목록 = { 재상태:'자재상태', 재내외:'내외자', 재중요:'중요도', 재단위:'기준단위', '검사@':'검사', '창구분@':'창고구분', '창안씀@':'검사', '센지정@':'검사', '통화@':'통화', '부가세@':'검사' };
function 목록고름(k){ if(k==='사업단위') return 고를목록.사업단위; if(k.startsWith('wct@')) return 고를목록.시간; if(k.startsWith('조달@')) return 고를목록.조달; if(k.startsWith('정산@')) return 고를목록.정산;
  for(const [a, b] of Object.entries(키목록)) if(k===a || (a.endsWith('@') && k.startsWith(a))) return 고를목록[b]; return null; }
const 사업칸 = p => { const v = 저값(p, '사업단위', '본사'); return Object.assign({ v, 편:{ p, k:'사업단위' }, 드롭:1, t:'기록: 영림원 사업단위 = 본사 하나' }, v ? {} : { 모:'사업단위 — 본사' }); };
const 차수칸 = p => { const v = 저값(p, '공정차수', '00'); return Object.assign({ v, 편:{ p, k:'공정차수' }, 살:1, t:살말 + ' · ' + '첫 공정차수 = 00' }, v ? {} : { 모:'공정차수 — 00' }); };
/* v2.65.0 시간단위 빈칸 · 표준 작업시간 빈칸/0 = 영림원 500299·500865 저장 막힘(「[ 시간단위 ] / [ 표준 작업시간 ] 필수항목이 누락되었습니다.」 — 입력작업자 11-23 시험 94a73b3) → 빨강(꼭). 값은 짓지 않음 */
const 시간막말 = '비면 영림원 저장이 막힘', 표준막말 = '비거나 0이면 영림원 저장이 막힘';
const 표준빔 = v => { const t = String(v ?? '').trim(); return !t || (!isNaN(+t) && +t===0); };
function 시간꼭(c, 종, 왜){ if(종==='wct' ? !String(c.v ?? '').trim() : 표준빔(c.v)) return Object.assign(c, { 꼭:1, 모:'꼭 채울 칸 — ' + (왜 ? 왜 + ' · ' : '') + (종==='wct' ? 시간막말 : 표준막말) }); delete c.꼭; delete c.모; return c; }
/* v2.206.0 모든 칸 = 분 · 1 고정(손으로 못 바꿈 · 저장 값 안 읽음) */
const 통일말 = '고정';
const 시간칸 = (p, k, 왜) => ({ v:시간값, t:'시간단위 · ' + 통일말 });
const 표준칸 = (p, k, 왜) => ({ v:표준값, t:'표준 작업시간 · ' + 통일말 });
const 가공단가 = '#가공단가';   /* v2.74.0 가공단가관리 저장 자리 */
const 매칭자리명 = '자재매칭', 매칭자리 = '#자재매칭';
/* v2.298.0 입력설정 「담당자 질문」 표 하나.
   줄 = 아래 씨앗(작업자가 넣은 질문 · 근거) + 저장된 줄(_입력 #담당자질문 질문@N · 근거@N · 답@N · 상태@N) + 맨 아래 빈 줄(질문 추가) · 모든 칸 고침 · 상태 = 드롭(질문표와 같은 대기·답함·작업중·끝남, 저장 전 = 답 있으면 답함) */
const 담당자자리명 = '담당자 질문', 담당자자리 = '#담당자질문', 담당자상태 = ['대기','답함','작업중','끝남'];
const 담당자질문들 = [
  ['베이직 3단 와이드(화이트 1200 · 서랍장 내추럴오크) · 블랑(800에프 주방수납장 · 600 렌지대 · 1800 틈새 250·300·350·400) 걸레받이와 블랑 800에프 주방수납장 중측판(상)·(하)의 공정흐름은 무엇입니까? (재단 → 엣지 / 재단 → 엣지 → 보링 / 재단 → 엣지 → 보링 → 경첩보링)', 'vivic 품목등록1209 진아 시트 A82 J82 A97 A98 A103 A123 A144 A159 A174 A189(10줄) = 엣지 1면 · 공정 안 적힘 / 품목등록업로드 공정흐름 = 빈칸 / 넣으면 리뉴얼 베이직 5단·3단 서랍장 화이트 걸레받이도 같은 값'],
  ['베이직 3단 와이드 화이트(1200) · 베이직 3단 와이드 서랍장 내추럴오크 하부지지대의 공정흐름은 무엇입니까? (재단만입니까?)', 'vivic 품목등록1209 진아 시트 A83 J83(2줄) = 엣지 없음 · 공정 안 적힘 / 품목등록업로드 공정흐름 = 빈칸'],
  ['슈가 갤러리 880 · 480 · 4120 · 8120 후면보호대의 엣지는 어느 업체에서 합니까?', 'vivic 품목등록1209 신발장 시트 A91~A243 거래처 칸(4줄) = 우정(재단)만 · 엣지 거래처 안 적힘 / 엣지 1면 / 품목등록업로드 공정흐름 = 재단 → 엣지'],
  ['베이직 3단 와이드 화이트(1200) · 베이직 3단 와이드 서랍장 내추럴오크 · 블랑 800에프 주방수납장 · 블랑 600 렌지대 마이상의 공정흐름은 무엇입니까? (재단 → 엣지 / 재단 → 엣지 → 보링 / 재단 → 엣지 → 보링 → 경첩보링)', 'vivic 품목등록1209 진아 시트 A81 J81 A107 A126(4줄) = 엣지 2면 · 공정 안 적힘 / 품목등록업로드 공정흐름 = 빈칸 / 넣으면 슈가 미니멀 신발장 8종 마이상도 같은 값'],
  ['슈가 갤러리 880 · 480 · 4120 · 8120 / 슈가 미니멀 신발장 행잉형 880 · 480 · 4120 · 8120 의 측판L · 측판R · 상판 · 고정선반에 보링이 있습니까?', 'vivic 품목등록1209 신발장 시트 A91~A243 거래처 칸(32줄) = 재단 · 엣지만(보링 안 적힘) / 품목등록업로드 공정흐름 = 재단 → 엣지 → 보링'],
  ['알렉스 템바 도어 사이즈는 798*397 입니까, 785*397 입니까?', 'vivic 품목등록1209 진아가공 시트 C77 수율표 = 798*397 / 보드매입현황 진아산업 단가표 루바문 = 785*397 (길이 13mm 다름)'],
  ['월플렉스 슬라이딩판 wfrn04_aw-sl_wt · wfrn06 의 엣지를 몇 면에 붙이나요? 실제 엣지 면 수를 알려 주세요.', '원본 원장 = 총엣지면 1(W1 · D0, 마감 세로만 +0.5) / 다른 슬라이딩판 11개 = 3면(W1 · D2) / 지금 영림원 값 = W2 · D1 / 바뀌면 필름 소요량 M · 이룸 엣지 단가: wfrn04 지금 1.162 · 573.1 → W1D2 1.196 · 591.8 / W1D0 0.376 · 184.8 · wfrn06 지금 1.562 · 793.1 → W1D2 1.396 · 701.8 / W1D0 0.576 · 294.8 / 영림원외주입력 입력작업자 작업일지 「12-10 월플렉스 슬라이딩판」']
];   /* v2.296.0 자재매칭 메뉴 · 저장 자리 */
/* v2.75.0
   외주단가 기본값 → {v, 말}. 조립 = 없음 · 재단 든 공정 = 가공단가(원장 1장) ÷ 그 품목 화면 재단률(재단셈 n = 원장 1장에서 나오는 부속 수) = 부속 1개 단가(소수 둘째 자리 반올림) · 그 밖 = 단가 그대로 */
/* v2.87.0 조립 공정 외주단가 기본 = 업체별 단품명 「합계(VAT포함)」
   (담당자 전용 칸 `erp_prices/조립단가` 줄 {c 단품코드, k 조립비(VAT포함), l 철물비(VAT포함)} — 업체별단품.html v1.6.0 과 같은 셈 k+l, 한쪽만이면 그 값 · 소수 둘째 자리) · 짝 = 단품코드 = 품번(앞뒤 빈칸 뗌) · onSnapshot 실시간. 사람 값 먼저(저값). */
/* v2.104.0 구매+가공 가공 단가 — 창고 발주역입력_보드매입/{거래처} 월별 표 · 발주역입력_영림원폼/{거래처} 「가공」 줄(값.x_kind) · _가공품목_{거래처}(완료보관 공정 · 고른 공정) → 공정(접미열쇠) = {v 최근 달 값, 달:[[월, 값]], 출처:[…], 여럿} · 값은 창고에만 */
const 구가거래처 = ['현진산업'];
let 구가단가 = new Map(), 구가공정 = new Set();   /* v2.147.0 구매+가공품 공정(접미열쇠) */
/* v2.173.0
   가공쌍 = 가공 자재번호(구매+가공품목 가공완료품 = 7개 품번 그대로 · 뜻 = 가공) → 짝 원장 자재번호. 근거 = 공개 _가공품목_{거래처} 보내기 줄(자재등록.자재번호 → 원장.자재번호) + 완료보관(자재 → 원장). */
let 가공쌍 = new Map(), 가공쌍글 = '';
const 가공쌍거래처 = ['현진산업', '수성래핑'];   /* v2.321.0 가공쌍만 수성래핑 _가공품목_ 도 읽음(구가단가는 현진만 그대로) */
const 구가값 = 공 => { const x = 구가단가.get(접미열쇠(공)); return x ? x.v : ''; };
function 구가단가구독(){
  const { doc, onSnapshot } = window.fbRead, 자 = ['artifacts','vivivic-4b7ef','public','data'], 받 = {};
  const 셈 = () => { const 새 = new Map(), 공새 = new Set();
    for(const s of 구가거래처){ const b = 받[s] || {}, 표 = ((b.보 || {}).표 || []).find(t => t.이름==='월별'); if(!표 || !b.폼) continue;
      const 칸 = 표.칸 || [], 품 = 칸.indexOf('납품제품명(품목)'), 규 = 칸.indexOf('규격'), 단 = 칸.includes('별도 단가(원)') ? 칸.indexOf('별도 단가(원)') : 칸.indexOf('단가(원)');
      if(품 < 0 || 단 < 0) continue;
      const 가 = b.가 || {}, 보관 = 가.완료보관 || {}, 고른 = new Map((가.줄 || []).map(z => [String(z.가공), z.값 || {}]));
      for(const z of (b.폼.줄 || [])){ if(!z || !z.값 || z.값.x_kind!=='가공') continue;
        const 이름 = String(z.품목 ?? '').trim(), 규격 = String(z.규격 ?? '').trim(), 키 = 이름 + '\t' + 규격;
        const 공 = String((보관[키] || {}).공정 || (고른.get(키) || {}).proc || 이름).trim(); if(!공) continue;
        공새.add(접미열쇠(공));
        const 달 = new Map();
        for(const r of (표.줄 || [])){ if(r.소) continue; const v = r.v || []; if(String(v[품] ?? '').trim()!==이름 || (규 >= 0 && String(v[규] ?? '').trim()!==규격)) continue;
          const 값 = String(v[단] ?? '').trim(); if(!값 || 값==='-' || !+값.replace(/,/g, '')) continue; 달.set(String(r.월 ?? ''), 값); }
        if(!달.size) continue;
        const 열 = 접미열쇠(공), x = 새.get(열) || { 달:[], 출처:[] };
        for(const [m, v] of 달) x.달.push([m, v]); x.출처.push(`${s} 「${이름}${규격 ? ' / ' + 규격 : ''}」`);
        x.v = x.달[x.달.length - 1][1]; x.여럿 = new Set(x.달.map(y => y[1])).size > 1; 새.set(열, x); } }
    구가단가 = 새; 구가공정 = 공새;
    { const 쌍 = new Map(), 트 = v => String(v ?? '').trim();   /* v2.173.0 */
      for(const s of 가공쌍거래처){ const 가 = (받[s] || {}).가 || {};
        for(const z of (((가.보내기 || {}).줄) || [])){ const 가번 = 트((z.자재등록 || {}).자재번호), 원 = 트((z.원장 || {}).자재번호); if(가번 && 원 && 가번 !== 원) 쌍.set(가번, 원); }
        for(const z of Object.values(가.완료보관 || {})){ const 가번 = 트((z.자재 || {}).자재번호), 원 = 트((z.원장 || {}).자재번호); if(가번 && 원 && 가번 !== 원 && !쌍.has(가번)) 쌍.set(가번, 원); } }
      if((받['현진산업'] || {}).가){ const 가 = 받['현진산업'].가, 새재 = new Set();   /* v2.377.0 */
        for(const [명, 번, 원] of [].concat((((가.보내기 || {}).줄) || []).map(z => [트((z.자재등록 || {}).자재명) + 트((z.가공 || {}).납품제품명), 트((z.자재등록 || {}).자재번호), 트((z.원장 || {}).자재번호)]),
          Object.entries(가.완료보관 || {}).map(([k, z]) => [k + 트((z.자재 || {}).자재명), 트((z.자재 || {}).자재번호), 트((z.원장 || {}).자재번호)]))) if(번 && 원 && 번 !== 원 && 명.includes('재단')) 새재.add(번);
        if(!본사재단자재 || [...새재].sort().join('\t') !== [...본사재단자재].sort().join('\t')){ 본사재단자재 = 새재; try{ 공정칠(); }catch(e){} } }
      const 글 = JSON.stringify([...쌍]); if(글 !== 가공쌍글){ 가공쌍 = 쌍; 가공쌍글 = 글; try{ BOM다시(); }catch(e){} } }
    try{ if(계산시트[고른]) 계산그리기(고른); }catch(e){} try{ 흐름상태예약(); }catch(e){} try{ 모두보내기(); }catch(e){} };
  for(const s of 구가거래처){ 받[s] = {};
    onSnapshot(doc(window.db, ...자, '발주역입력_보드매입', s), d => { 받[s].보 = d.exists() ? d.data() : null; 셈(); }, () => {});
    onSnapshot(doc(window.db, ...자, '발주역입력_영림원폼', s), d => { 받[s].폼 = d.exists() ? d.data() : null; 셈(); }, () => {});
    onSnapshot(doc(window.db, ...자, '발주역입력_영림원폼', '_가공품목_' + s), d => { 받[s].가 = d.exists() ? d.data() : null; 셈(); }, () => {}); }
  for(const s of 가공쌍거래처) if(!구가거래처.includes(s)){ 받[s] = {};   /* v2.321.0 */
    onSnapshot(doc(window.db, ...자, '발주역입력_영림원폼', '_가공품목_' + s), d => { 받[s].가 = d.exists() ? d.data() : null; 셈(); }, () => {}); }
}
let 조립단가 = new Map(), 조립단가읽음 = false;   /* 읽음 = 담당자 전용 칸에서 실제로 받음(못 받았으면 등록저장 안 함 — 빈 단가가 넘어가지 않게) */
/* v2.218.0 그 제품 부속(반제품) 줄 자동 값(손 값보다 먼저)
   부속명에 「마이다」가 들었고 공정흐름이 NC멤브레인이 아니면(v2.239.0) 또는 부속명(원래 품명 끝)이 색A 와 똑같으면(뒤 R·L·번호만 허용 — v2.226.0) = 보드두께 18 · 합판코드 「색상×18」 보드 · 엣지두께 1 · 필름코드 「색상×18」 엣지 / 속고 = 합판코드 「색상×2.7 속고」 보드 / 서랍재 = 합판코드 「색상×12」 보드
   구매자재설정 칸이 비면 그 칸은 자동 없음(입력 그대로) · 속고·서랍재 = 엣지 칸 늘 막음(색상 상관없음) · 제품 색상 = _입력 값[제품]['색상'] = 색상 id(이름 고쳐도 그대로) · 영림원 등록 완료 제품(제품완료 — 입력폼 원본) = 못 고름 */
let 색설정 = { 목록:null, 값:{} }, 색모 = new Map();
const 색설정자리 = ['artifacts','vivivic-4b7ef','public','data','발주역입력_색상두께자재','선택표'];
function 색설정구독(){ const { doc, onSnapshot } = window.fbRead;
  onSnapshot(doc(window.db, ...색설정자리), d => { const x = d.exists() ? d.data() : null;
    색설정 = { 목록:window.색상두께자재 ? 색상두께자재.목록셈(x) : [], 값:(x && x.값) || {} }; 캐시비움(); try{ 연동칠(); }catch(e){} 조혼맞춤예약(); }, () => {}); }
const 색칸 = new Set(['보드두께','엣지두께','합판코드','필름코드']);
const 색A = ['상판','지판','측판','도어','고정선반','중측판','마이다','전도방지','전면쫄대','보호대'];   /* v2.226.0 사용자 목록 — 똑같은 이름만(뒤 R·L·번호는 같은 이름) */
const 색이름 = id => { const c = (색설정.목록 || []).find(x => x.id === id); return c ? c.이름 : null; };
function 색부속(p){ const t = 공꼬리.get(p); if(!t) return ''; if(t.includes('속고')) return '속고'; if(t.includes('서랍재')) return '서랍재';
  if(t.trim().replace(/[RL\d]+$/, '') === '서랍쫄대') return '서랍쫄대';
  if(t.trim().startsWith('백판넬')) return '백판넬';   /* v2.243.0 「백판넬」 로 시작(백판넬(2.7t) 등) = 색상 따라 구매자재설정 2.7 백판넬 보드 */   /* v2.242.0 서랍쫄대 = 똑같은 이름(끝 R·L·숫자 허용, 전면쫄대 아님) · 전 제품 고정값 */
  if(t.includes('마이다') && !NC흐름(p)) return 'A';   /* v2.239.0 마이다S 등 포함 · 다른 이름(보호대 포함)은 그대로 똑같은 이름만 */
  if(t.trim() === '뒷판' && 조혼값.has(p)) return 'A';   /* v2.425.2 조혼 「뒷판」 = 18T(얇은 뒷판은 백판넬로 넘어옴) */
  return 색A.includes(t.trim().replace(/[RL\d]+$/, '')) ? 'A' : ''; }
/* v2.241.0
   서랍재·속고(색부속) = 전 제품 고정값(색상·색상 유무 상관없음 · 값 = 공용 색상두께자재.고정 한 곳) — 서랍재 합판코드·필름코드 · 속고 합판코드
   값 차례 = 손 값(기존 _입력 · 조혼 = 조혼생산제품정보) → 고정값 → (공통 묶음·동일속성) · 고치기 = 확인창(바꿈) · 고정값과 다른 손 값 = td.고정다름(까닭 마우스, 확인필요 셈 아님) */
function 고정값(p, k){ if(k !== '합판코드' && k !== '필름코드') return null; const g = 색부속(p); if(g !== '서랍재' && g !== '속고' && g !== '서랍쫄대') return null;
  const 고 = (window.색상두께자재 || {}).고정; if(!고) return null; const c = 고[g === '속고' ? '2.7\t속고' : g === '서랍쫄대' ? '15\t서랍쫄대' : '12'] || {}, v = k === '합판코드' ? c.보드 : c.엣지;
  return v ? { v, 근거:'전 제품 고정값 — ' + g + ' ' + k + ' ' + v } : null; }
const 고정경고 = () => (window.색상두께자재 && 색상두께자재.고정경고) ? 색상두께자재.고정경고() : '서랍재·속고·서랍쫄대 자재는 전 제품 고정값입니다. 바꾸겠습니까?';
/* v2.244.0 규칙 칸(색상 자동 A·마이다·백판넬 · 전 제품 고정 서랍재·속고·서랍쫄대) = 규칙값이 손 값보다 먼저.
   예외 = 고정값 칸을 확인창(예)으로 일부러 바꾼 값만 — 표시 _입력 #고정바꿈 {칸@품번:'1'} · 옛 손 값은 지우지 않음(참고용 · 화면·셈만 규칙값) · 색상 있는데 규칙이 비면 = 빈칸 + 빨강(옛 값으로 안 메움) */
const 고정바꿈자리 = '#고정바꿈';
const 고정바꿈 = (p, k) => String(원값(고정바꿈자리, k + '@' + p) || '').trim() === '1';
/* v2.302.0
   — 합판코드·필름코드 자동 값 = 자재매칭 짝(시트짝)만 · 색상 규칙(색값·색빈)·색상 짝(짝셈)은 안 씀(조혼 줄은 옛 그대로) · 보이는 값이 입력폼 완료 자재가 아니면 빈칸(`값` · 입력폼 완료 잠긴 품번 빼고) */
const 매칭만칸 = (p, k) => (k === '합판코드' || k === '필름코드') && !조혼값.has(p);
function 색빈(p, k){ if(!색칸.has(k) || !색설정.목록 || 색끔 || 매칭만칸(p, k) || 시트먼저(p, k)) return null; const g = 색부속(p); if(g !== 'A' && g !== '백판넬') return null; if(g === '백판넬' && k !== '합판코드' && k !== '보드두께') return null;
  const id = 색고름(p); if(!id) return null; const 명 = 색이름(id); if(명 == null || 색값(p, k)) return null;
  return { 명, 왜:'색상 「' + 명 + '」 — 구매자재설정 ' + (g === '백판넬' ? '2.7 백판넬 보드' : k === '필름코드' ? '18 엣지' : '18 보드') + ' 빈칸' }; }
const 규칙이김 = (p, k) => (색칸.has(k) && !!(색값(p, k) || 색빈(p, k))) || (!!고정값(p, k) && !고정바꿈(p, k));
const 고정손값 = (p, k) => 조혼칸(p, k) ? String(((조혼값.get(p) || {})[k]) ?? '').trim() : String(원값(p, k) ?? '').trim();
function 고정칠(통 = 받은[품목시트]){   /* v2.241.0 */
  if(!통 || !통.querySelector) return;
  통.querySelectorAll([...색칸].map(k => `td[data-k="${k}"]`).join(',')).forEach(td => { const p = td.parentNode.dataset.p, k = td.dataset.k; if(!p || td.classList.contains('편집중')) return;   /* v2.243.0 백판넬 · v2.244.0 색상 자동 칸 모두 = 제품 색상이 있는데 구매자재설정 그 칸 빈칸 → 빈칸 + 빨강(확인필요) */
    const b = td.classList.contains('엣지막') || (k === '필름코드' && !엣지있음(p)) ? null : 색빈(p, k);
    if(b){ td.classList.add('꼭'); 글넣기(td, ''); td.title = td.dataset.알림 = b.왜; td.dataset.백빔 = '1'; }
    else if(td.dataset.백빔){ delete td.dataset.백빔; const c = 색값(p, k); if(c){ td.textContent = c.v; td.title = td.dataset.알림 = c.근거; } if(td.textContent.trim()) td.classList.remove('꼭'); } });   /* v2.244.2 색상표가 다시 채워지면 = 값 다시 보임 · 빨강 풀림 */
  통.querySelectorAll('td[data-k="합판코드"],td[data-k="필름코드"]').forEach(td => { if(td.classList.contains('편집중')) return;
    const p = td.parentNode.dataset.p, f = p ? 고정값(p, td.dataset.k) : null, 손 = f ? 고정손값(p, td.dataset.k) : '', 바 = !!f && 고정바꿈(p, td.dataset.k), 다름 = !!f && !!손 && 손 !== f.v && 바;   /* v2.244.0 주황 = 확인창으로 바꾼 값만 · 옛 손 값 = 참고용(규칙값 보임) */
    if(f){ if(!td.title || td.dataset.고정말 === td.title){ td.title = 다름 ? f.근거 + ' · 확인창으로 바꾼 값 ' + 손 : (손 && 손 !== f.v ? f.근거 + ' · 옛 손 값 ' + 손 + '(참고용)' : f.근거); td.dataset.고정말 = td.title; } }
    else if(td.dataset.고정말 != null){ if(td.title === td.dataset.고정말) td.removeAttribute('title'); delete td.dataset.고정말; } });
  try{ 짝빈칠(통); }catch(e){} }
const 엣지없부속 = p => { const g = 색부속(p); return g === '속고' || (g === '서랍재' && 조혼값.has(p)); };   /* v2.269.0 서랍재 = 막음 풂(공정흐름에 엣지 있을 때) · 속고·조혼생산제품정보 줄 = 전과 같음 */
function 색고름(p){ const 모 = 색모.get(p); if(!모 || !모.size) return ''; const 들 = [...new Set([...모].map(m => String(원값(m, '색상') || '').trim()))]; return 들.length === 1 ? 들[0] : ''; }
/* v2.265.0 시트 코드 매칭(시트짝)이 서는 줄은 제품 색·구매자재설정 색상 값을 안 씀(합판코드·필름코드와 그 두께). 조혼생산제품정보 줄·잠긴 줄·NC·고정값 부속은 전과 같음 */
let 색끔 = false;
function 시트먼저(p, k){ if(조혼값.has(p)) return false; const 칸 = k === '보드두께' ? '합판코드' : k === '엣지두께' ? '필름코드' : k; return (칸 === '합판코드' || 칸 === '필름코드') && !!시트짝(p, 칸); }
function 색값(p, k){ if(!색칸.has(k) || !색설정.목록 || 색끔 || 매칭만칸(p, k) || 시트먼저(p, k)) return null; const g = 색부속(p); if(g === '서랍재' || g === '속고' || g === '서랍쫄대') return null;   /* v2.241.0 서랍재·속고 = 색상 상관없는 고정값(고정값) — 아래 속고·서랍재 갈래는 안 씀 */ const id = 색고름(p);
  if(k === '필름코드' && g !== '백판넬' && !(g && id)) return 보드엣지(p);   /* v2.246.0 제품 색상 규칙이 없는 줄 = 엣지 색 = 보드 색 */
  if(!g || !id) return null; const 명 = 색이름(id); if(명 == null) return null;
  if(k === '필름코드' && 시트먼저(p, '합판코드')) return 보드엣지(p);   /* v2.265.0 보드가 시트 매칭이면 엣지도 그 보드 색 */
  const 칸 = (키, 종) => String((((색설정.값 || {})[키] || {})[종] || {}).코드 || '').trim(); let v = '', 출 = '';
  if(g === 'A'){ if(k === '보드두께') v = '18'; else if(k === '엣지두께') v = '1'; else if(k === '합판코드'){ v = 칸(id + '\t18', '보드'); 출 = '18 보드'; } else if(k === '필름코드'){ v = 칸(id + '\t18', '엣지'); 출 = '18 엣지'; } }
  else if(g === '백판넬'){ if(k === '보드두께') v = '2.7'; else if(k === '합판코드'){ 출 = '2.7 백판넬 보드'; v = 칸(id + '\t2.7\t백판넬', '보드'); } }   /* v2.243.0 필름 없음(필름코드·엣지두께 자동 안 함) */
  else if(k === '합판코드'){ 출 = g === '속고' ? '2.7 속고 보드' : '12 보드'; v = 칸(g === '속고' ? id + '\t2.7\t속고' : id + '\t12', '보드'); }
  return v ? { v, 근거:'색상 「' + 명 + '」 — ' + (출 ? '구매자재설정 ' + 출 : '부속 「' + 공꼬리.get(p) + '」 ' + k + ' ' + v) } : null; }
/* v2.246.0 제품 색상 규칙(색A·마이다 + 제품 색상)이 안 서는 반제품 줄의 필름코드 =
   그 줄 합판코드와 같은 보드를 쓰는 구매자재설정 색상표 칸(색상⇥두께, 용도 없는 칸)의 엣지 코드 — 엣지 코드가 하나로 정해질 때만(예 PB28T_201 → 201⇥28 tr_1*28_wt).
   여럿(PB18T_201 = 201 tr_1*18_wt · 화이트블랙 tr_1*18_bk)이면 자동 안 함(손 값 그대로) · 공정흐름에 엣지 없는 줄 = 안 함 · 서랍재·속고·서랍쫄대(고정값)·백판넬(필름 없음) = 안 함. */
let 보드엣지표 = null, 보드엣지판 = null;
function 보드엣지(p){ if(!엣지있음(p)) return null; const 합 = String(값(p, '합판코드') || '').trim(); if(!합) return null;
  if(보드엣지판 !== 색설정){ 보드엣지판 = 색설정; 보드엣지표 = new Map();
    for(const [키, c] of Object.entries(색설정.값 || {})){ const 조 = 키.split('\t'); if(조.length !== 2) continue; const b = String(((c || {}).보드 || {}).코드 || '').trim(), e = String(((c || {}).엣지 || {}).코드 || '').trim(); if(!b || !e) continue;
      if(!보드엣지표.has(b)) 보드엣지표.set(b, new Map()); const m = 보드엣지표.get(b); if(!m.has(e)) m.set(e, (색이름(조[0]) || 조[0]) + ' ' + 조[1]); } }
  const m = 보드엣지표.get(합); if(!m || m.size !== 1) return null; const [e, 출] = [...m][0];
  return { v:e, 보드:true, 근거:'보드 ' + 합 + ' = 구매자재설정 「' + 출 + '」 보드 → 엣지 ' + e + ' (엣지 색 = 보드 색)' }; }
function 색쓰는제품(id){ const 들 = new Set(); for(const p of Object.keys(입력)) if(String(원값(p, '색상') || '').trim() === id) 들.add(p);
  for(const x of 더럽.keys()){ const i = x.indexOf('\t'); if(x.slice(i + 1) === '색상' && String(더럽.get(x) || '').trim() === id) 들.add(x.slice(0, i)); } return [...들]; }
function 색판(){ const 고 = []; for(const p of Object.keys(입력)) if((입력[p] || {}).색상 != null) 고.push([p, 원값(p, '색상')]);
  for(const x of 더럽.keys()) if(x.endsWith('\t색상')) 고.push([x, 더럽.get(x)]); return JSON.stringify([색설정, 고]); }
function 색td(p, 반, 완){ if(반) return '<td class="막음" data-k="색상" data-알림="부속 — 제품 색상을 따름"></td>';
  const id = String(원값(p, '색상') || '').trim(), 명 = id ? 색이름(id) : '', 없 = id && 명 == null;
  if(완) return `<td class="막음" data-k="색상" data-알림="영림원 등록 완료 제품 — 색상 못 고름" title="영림원 등록 완료 제품 — 색상 못 고름">${글(명 || id)}</td>`;
  return `<td class="편 드롭칸${없 ? ' 꼭' : ''}" data-k="색상"${없 ? ` title="${글('색상 「' + id + '」 — 구매자재설정에 없음')}"` : ''}>${글(명 || id)}</td>`; }
function 조립단가구독(){   /* erp_prices/조립단가 = 입력폼 승인된 사람만 읽힘 · 받는 곳 = 영림원품목등록_폼.js */
  const 받 = x => {
    조립단가읽음 = !!(x && Array.isArray(x.줄) && x.줄.length);
    const 새 = new Map();
    for(const z of ((x && x.줄) || [])){ const c = String(z.c ?? '').trim(), k = z.k != null && z.k !== '' ? +z.k : null, l = z.l != null && z.l !== '' ? +z.l : null;
      if(c && (k != null || l != null)) 새.set(c, { 합:Math.round(((k || 0) + (l || 0)) * 100) / 100, k, l }); }
    조립단가 = 새;
    try{ if(계산시트[고른]) 계산그리기(고른); }catch(e){} try{ 흐름상태예약(); }catch(e){} try{ 모두보내기(); }catch(e){}
  };
  window.폼조립단가받음 = 받; if(window.폼조립단가대기) 받(window.폼조립단가대기[0]);
}
const 손값 = (p, k) => 더럽.has(열쇠(p, k)) || (입력[p] || {})[k] !== undefined;
/* v2.106.0 두께별 단가 — 가공단가관리 _입력.값['#가공단가']['단가@{공정}@{두께}'] · 손으로 더한 두께 = '두께@{공정}@{두께}' 표시 · 맞춤 = 두께값들(합판 — 소수점 읽기 27 → 2.7 · 2.7 ≈ 3) */
function 두께키들(공){ const a = []; const 넣 = t => { t = String(t ?? '').trim(); if(t && !a.includes(t)) a.push(t); };
  const 품 = 보일품목() || []; if(/재단/.test(공)) for(const o of 품) if(o.반 && o.공들.includes(공)) 넣(값(o.p, '보드두께'));   /* v2.143.0 재단 공정만 쓰는 보드두께 줄 저절로 · 다른 공정은 넣은 두께만 */
  const 모 = [...Object.keys(입력[가공단가] || {})]; for(const x of 더럽.keys()){ const i = x.indexOf('\t'); if(x.slice(0, i)===가공단가) 모.push(x.slice(i + 1)); }
  for(const k of 모){ for(const 앞 of ['두께@' + 공 + '@', '단가@' + 공 + '@']) if(k.startsWith(앞)) 넣(k.slice(앞.length)); }
  return a; }
function 두께단가(공, b){ const 키들 = 두께키들(공), 바 = 두께값들(b, '합판');
  const 단 = k => String(저값(가공단가, '단가@' + 공 + '@' + k, '') ?? '').trim(), 맞 = 키들.filter(k => k===String(b).trim() || 두께값들(k, '합판').some(v => 바.includes(v))).sort((x, y) => (y===String(b).trim()) - (x===String(b).trim()));
  const 키 = 맞.find(k => 단(k)) || 맞[0];   /* 맞는 두께 중 단가 있는 것 먼저(글자 같은 것 먼저) */
  return 키 ? { 키, 단:단(키) } : { 키:'', 단:'' }; }
/* v2.235.0 엣지 공정 단가 = 엣지두께(1·0.45) × 보드두께(12·15·18·28) 8칸
   저장 = _입력.값['#가공단가']['엣지단가@{공정}@{엣지두께}@{보드두께}'] · 품목등록업로드 그 부속 엣지두께·보드두께로 칸을 찾음 · 칸 처음 값(손 값 없을 때) = 옛 엣지 단가(그 보드두께 두께 단가 → 기준단가, v2.143) = 옛 값이 사라지지 않게 */
const 엣지두께들 = ['1', '0.45'], 엣지보드들 = ['12', '15', '18', '28'];
const 엣지칸키 = (공, e, b) => '엣지단가@' + 공 + '@' + e + '@' + b;
const 옛엣지단가 = (공, b) => 두께단가(공, b).단 || String(저값(가공단가, '단가@' + 공, 구가값(공)) ?? '').trim();
function 엣지칸찾(p){ const e = 값(p, '엣지두께').trim(), b = 값(p, '보드두께').trim(), n = parseFloat(e), 바 = 두께값들(b, '합판');
  return { e, b, 엣:e!=='' && 엣지두께들.find(x => +x===n) || '', 보:b!=='' && 엣지보드들.find(x => x===b || 바.includes(+x)) || '' }; }
function 엣지단가(공, p){ const f = 엣지칸찾(p); if(!f.엣 || !f.보) return Object.assign(f, { 단:'' });
  return Object.assign(f, { 단:String(저값(가공단가, 엣지칸키(공, f.엣, f.보), 옛엣지단가(공, f.보)) ?? '').trim() }); }
/* v2.163.0 가공비 직접 입력 흐름 — 공정흐름(이름 = 입력폼 완료 글자)이 여기 있으면 그 줄 외주단가는 가공단가관리로 셈하지 않음 · 기본값 = 아래 함수 · 손 값(파랑)이 먼저(글칸 그대로) · 비면 빨강(꼭 그대로) */
const 가공비직접흐름 = {
  '조혼가공통합': o => { const j = 조혼값.get(o.p), v = String((j && j.가공단가) ?? '').trim();   /* v2.160.0 공정흐름 조혼가공통합 = 조혼생산제품정보 부속 가공단가(가공단가관리 안 씀) */
    return v ? { v, 말:'조혼생산제품정보 가공단가(공정흐름 조혼가공통합)' } : { v:'', 말:'조혼생산제품정보 가공단가 빈칸(공정흐름 조혼가공통합)' }; },
  'NC멤브레인': o => { const v = NC가격표값(o);   /* v2.163.0 부속마다 손으로 넣음 */
    return v ? { v, 말:'NC멤브레인 가격표(공정흐름 NC멤브레인)' } : { v:'', 말:'공정흐름 NC멤브레인 — 외주단가를 부속마다 넣음(가공단가관리 안 씀)' }; }
};
function NC가격표값(o){ const g = 공통번묶(o.p); return g && g.진아 && g.단 !== '' && g.단 != null ? String(g.단) : ''; }   /* v2.233.0 진아 공통반자재 = 단가표 줄 단가(가장 늦은 일자) · 손 값 먼저 · 없으면 '' */
/* v2.233.0 —
   보드매입현황 진아산업 단가표 한 줄(묶음) = 공통반자재 묶음 하나: 부속 = 그 줄 「영림원 부속」 · 품번·품명 = 자재번호·자재명 칸 · 분류 = 공통부속 규칙(v2.193 대 「공통부속」 · 중·소 = 공통반자재 탭 입력 — 단가표 대·중·소는 여기서 안 씀) · 단가 = 그 반자재 NC멤브레인 외주단가 · 원장·필름 = 그 반자재의 NC멤브레인 BOM.
   자료 = 창고 발주역입력_영림원폼/_진아거래명세 {줄, 묶음:{원열쇠:{부속:[품번], 번, 명, 자재:[{번, 량}]}}, 합침:{원열쇠:대표 원열쇠}} — 읽기만 · 원열쇠 = 품목⇥사이즈 숫자 정렬(보드매입현황 진아묶키와 같은 셈) · 번호 없는 줄·번호가 겹친 줄 = 안 묶음(단가표가 빨강).
   여기(영림원품목등록)에서는 이 묶음을 못 고침(풀기·빼기·더하기·이름 = 단가표에서). 사람이 묶은 공통 묶음에 같은 부속이 있으면 단가표 쪽이 먼저. 잠긴(입력폼 대기·진행중·완료) 줄 = 보내기틀 옛 그대로. */
let 진아묶음들 = [], 진아읽음 = false;
const 진아크기 = t => { const m = String(t || '').match(/^\s*(\d+(?:\.\d+)?)\s*[*xX×]\s*(\d+(?:\.\d+)?)\s*$/); return m ? [+m[1], +m[2]] : null; };
const 진아묶키 = r => { const k = 진아크기(r.사이즈); return r.품목 + '\t' + (k ? [...k].sort((a, b) => a - b).join('*') : r.사이즈); };
function 진아묶음셈(x, 처 = 단가처들[0]){
  const 줄 = x.줄 || [], 묶 = x.묶음 || {}, 합 = x.합침 || {}, 트 = v => String(v ?? '').trim(), 대표 = k => 트(합[k]) || k, 목 = [], 번수 = new Map(), 쓴 = new Set();
  const 쓸 = Object.entries(묶).filter(([키, g]) => 대표(키) === 키 && g && 트(g.번) && (g.부속 || []).some(p => 트(p)));
  for(const [, g] of 쓸){ const n = 트(g.번).toLowerCase(); 번수.set(n, (번수.get(n) || 0) + 1); }
  for(const [키, g] of 쓸.sort((a, b) => a[0].localeCompare(b[0], 'ko'))){ if(번수.get(트(g.번).toLowerCase()) > 1) continue;
    const 식 = new Set([키, ...Object.keys(합).filter(k => 대표(k) === 키)]);
    const 품들 = new Set([...식].map(k => k.split('\t')).filter(([, z]) => 트(z)).map(([p]) => 트(p)));   /* v2.310.0 사이즈 없는 명세 줄(다성 갤러리 도어) = 같은 품목 사이즈 줄의 단가 · 진아 명세는 모두 사이즈 있음 */
    const 늦 = 줄.filter(r => 식.has(진아묶키(r)) || (!트(r.사이즈) && 품들.has(트(r.품목)))).sort((a, b) => String(b.일자).localeCompare(String(a.일자)))[0];
    const 더단 = 늦 ? '' : [키, ...식].map(k => 트(((x.더한줄 || {})[k] || {}).단가)).find(Boolean) || '';   /* v2.275.0 명세 없는 줄 = 단가표에서 사람이 정한 단가(더한줄.단가) — 명세가 하나라도 있으면 명세가 이김 */
    const 부 = [...new Set((g.부속 || []).map(트).filter(p => p && !쓴.has(p)))]; if(!부.length) continue; 부.forEach(p => 쓴.add(p));
    목.push({ id:처.접 + '@' + 키.replace(/\t/g, '|'), 키, 처:처.처, 문서:처.문서, 줄:부, 명:트(g.명), 번:트(g.번), 단:늦 ? 늦.단가 : 더단, 자재:g.자재 || [], 진중:트(g.중), 진소:트(g.소), 진아:true }); }   /* v2.236.0 진중·진소 = 단가표 묶음 중·소분류(한 자리) */
  return 목;
}
/* v2.310.0 — 단가표 거래처 = 진아산업(_진아거래명세) + 다성씨엔씨산업(_다성거래명세) · 같은 셈(진아묶음셈) · id = 진아@… / 다성@… · 한 부속 = 한 줄(진아 먼저) */
const 단가처들 = [{ 접:'진아', 처:'진아산업', 문서:'_진아거래명세' }, { 접:'다성', 처:'다성씨엔씨산업', 문서:'_다성거래명세' }, { 접:'수성', 처:'수성래핑', 문서:'_수성거래명세' }];   /* v2.313.0 수성래핑 단가표(같은 셈) */
const 단가처자료 = {}, 단가처읽음 = new Set();
/* v2.332.0 — 진아 셈 줄 = 2026 명세 + _진아거래명세2025 단가 있는 줄(보드매입현황 v1.105.0 단가표와 같음 · 가장 늦은 일자 = 2026 먼저) */
const 진아2025문서 = '_진아거래명세2025';
const 단가처셈자료 = 처 => { const x = 단가처자료[처.문서] || {}; if(처.접 !== '진아') return x; const y = (단가처자료[진아2025문서] || {}).줄 || []; return y.length ? Object.assign({}, x, { 줄:[...(x.줄 || []), ...y.filter(r => String(r.단가 ?? '').trim())] }) : x; };
function 진아묶음합침(){ const 쓴 = new Set(), 목 = [];
  for(const 처 of 단가처들) for(const g of 진아묶음셈(단가처셈자료(처), 처)){ const 줄 = g.줄.filter(p => !쓴.has(p)); if(!줄.length) continue; 줄.forEach(p => 쓴.add(p)); 목.push(Object.assign(g, { 줄 })); }
  return 목; }
function 진아명세구독(){ const { doc, onSnapshot } = window.fbRead; if(!onSnapshot) return;
  const 모두 = 단가처들.length + 1;   /* v2.332.0 + _진아거래명세2025 */
  for(const 처 of [...단가처들, { 접:'진아2025', 문서:진아2025문서 }]){ const 다 = () => { 단가처읽음.add(처.문서); if(단가처읽음.size === 모두) 진아읽음 = true; };
    onSnapshot(doc(window.db, 'artifacts','vivivic-4b7ef','public','data','발주역입력_영림원폼',처.문서), d => {
      단가처자료[처.문서] = d.exists() ? d.data() : {}; 다(); 판지도 = 판지도셈(); 진아묶음들 = 진아묶음합침(); 캐시비움(); try{ 공통확인(); }catch(e){ console.warn('단가표 공통', e); } try{ BOM다시(); }catch(e){} try{ 연동칠(); }catch(e){} }, () => { 다(); }); } }
/* v2.229.0 — 단가표 필름 = 가공 소요자재 중 원장(대분류 md·pb · 이은 부속의 합판코드) 아닌 것.
   영림원 = 1M당 생산량 = 생산량 ÷ 2.5, 소수 둘째 자리까지 올림 → 부속 BOM NC멤브레인 공정 줄 「M · 1/그 값」. 생산량 빈칸 = 줄 없음(단가표가 빨강). 셈 = 보드매입현황 진아일M 과 같음 */
const 진아일M = 량 => { const n = Number(String(량 ?? '').trim().replace(/,/g, '')); return n > 0 ? String(Math.ceil(n / 2.5 * 100 - 1e-7) / 100) : ''; };
/* v2.314.0 — 단가표 가공품 = 부속 없이 소요자재만 있는 단가표 줄(수성래핑 6T 갤러리) · 다른 단가표 줄 소요자재에 그 번호 = 원장(1매에서 n개) · 번호가 「임시」 로 시작 = 그 BOM 줄 빨강(보내기 안 함) */
function 단가가공품(번){ const n = String(번 ?? '').trim().toLowerCase(); if(!n) return null;
  for(const 처 of 단가처들){ const 묶 = (단가처자료[처.문서] || {}).묶음 || {};
    for(const g of Object.values(묶)) if(g && !(g.부속 || []).some(p => String(p ?? '').trim()) && (g.자재 || []).length && String(g.번 ?? '').trim().toLowerCase() === n) return { code:String(g.번).trim(), name:String(g.명 ?? '').trim() || null, spec:String(g.규 ?? '').trim() || null, 처:처.처, 임:/^임시/.test(String(g.번).trim()) }; }
  return null; }
/* v2.393.0 외주 반제품 = 부속 없는 단가표 줄에 「공정」 이 적힌 것(수성래핑 갤러리판) — 도어가 쓰는 판을 품목 줄(반제품)로 따로 보냄: 흐름 = 그 공정 하나 · 소요 = 단가표 원장 · 외주 = 그 단가표 거래처·가장 늦은 단가. 「공정」 이 없는 줄 = 전과 같음 */
let 판지도 = new Map();
function 판지도셈(){ const 트 = v => String(v ?? '').trim(), m = new Map();
  for(const 처 of 단가처들){ const x = 단가처자료[처.문서] || {};
    for(const [키, g] of Object.entries(x.묶음 || {})){ if(!g || !트(g.공정) || !트(g.번) || !트(g.명) || (g.부속 || []).some(트)) continue;
      const 늦 = (x.줄 || []).filter(z => 진아묶키(z) === 키).sort((a, b) => String(b.일자).localeCompare(String(a.일자)))[0];
      m.set(트(g.번), { 번:트(g.번), 명:트(g.명), 규:트(g.규), 중:트(g.중), 소:트(g.소), 처:처.처, 공정:트(g.공정), 단:늦 ? 트(늦.단가) : '', 자재:(g.자재 || []).filter(z => 트(z.번)) }); } }
  return m; }
function 판줄넣기(조각){ if(!판지도.size) return 조각;
  const I = k => 품목칸.indexOf(k), pi = I('품번'), mi = I('모품목(상위 품번)'), 놓음 = new Set(), 묶 = new Map(공통묶음들().map(g => [g.id, g]));
  return 조각.map(z => z && z.flatMap(r => { const g = r.공묶 && 묶.get(r.공묶), 판들 = g && g.진아 ? g.자재.map(x => 판지도.get(String(x.번 ?? '').trim())).filter(Boolean) : []; if(!판들.length) return [r];
    return [r].concat(판들.filter(판 => { const k = 판.번 + '\t' + r.v[mi]; return !놓음.has(k) && 놓음.add(k); }).map(판 => { const v = Array(품목칸.length).fill(null), 둠 = (k, x) => { const i = I(k); if(i >= 0) v[i] = x; };
      for(const k of ['품목자산분류', '품목상태', '내외자구분', '중요도', '기준단위', '세트품목여부', 'Lot 관리 여부', 'Serial 관리 여부', '사내Loss율', '외주Loss율', '모품목(상위 품번)']) 둠(k, r.v[I(k)]);
      둠('품명', 판.명); v[pi] = 판.번; 둠('규격', 판.규); 둠('품목대분류', 공통대); 둠('품목중분류', 판.중); 둠('품목소분류', 판.소);
      return { v, 행:'판' + 판.번, 판:판.번 }; })); })); }
const 진아자재인 = (z, 원) => { const 번 = String(z.번 ?? '').trim(), 가 = 단가가공품(번), x = 가 || (폼자재 || []).find(m => m.code === 번) || 자재찾기(번); return { 번, x, 가, 원장:!!가 || 원.has(번.toLowerCase()) || !!(x && /^(md|pb)$/i.test(String(x.big || '').trim())) }; };   /* v2.307.0 진아 원장 가름 = md·pb 그대로(현진가공 안 넣음) */
const 진아원장코드 = g => new Set(g.줄.map(p => 값NC(p, '합판코드').trim().toLowerCase()).filter(Boolean));
function 진아필름줄(g){
  const 원 = 진아원장코드(g);
  return g.자재.map(z => { const { 번, x, 원장 } = 진아자재인(z, 원), 량 = 진아일M(z.량);
    if(!번 || !량 || 원장) return null;
    return { 번, 명:(x && x.name) || null, 규:(x && x.spec) || null, 량 }; }).filter(Boolean);
}
function 진아원장줄(g){   /* v2.233.0 단가표 원장·소요량 = 원장 1매에서 나오는 수(재단 줄과 같은 꼴) · 빈칸 = 소요량 빈 줄 */
  const 원 = 진아원장코드(g);
  return g.자재.map(z => { const { 번, x, 원장, 가 } = 진아자재인(z, 원), n = Number(String(z.량 ?? '').trim().replace(/,/g, ''));
    if(!번 || !원장) return null;
    return { 번, 명:(x && x.name) || null, 규:(x && x.spec) || null, 량:n > 0 ? n : '', 임:!!(가 && 가.임) }; }).filter(Boolean);
}
/* v2.233.0 단가표 「영림원 부속」 드롭(보드매입현황이 숨은 창에서 부름) = 품목등록업로드에 나타난 부속(기존·조혼) 중 공정흐름에 NC멤브레인이 있는 것 — 품명 조건 없음 ·
   품번 = 화면 품번(사람이 묶은 공통반자재는 공통 품번) · 단가표가 만든 공통부속 줄은 단가표에 적힌 부속 품번으로 보여 줌 */
function 진아부속목록(){ return 전체로(() => {
  const 품 = 보일품목(); if(!품) return null;
  const I = k => 품목칸.indexOf(k), pi = I('품번'), ni = I('품명'), gi = I('규격'), mi = I('모품목(상위 품번)'), 트 = (v, i) => i < 0 ? '' : String(v[i] ?? '').trim();
  const 밖 = [], 본 = new Set(), 넣 = (p, 명, 규, 모, 흐, 합) => { if(p && !본.has(p)){ 본.add(p); 밖.push({ p, 명, 규, 모, 흐름:흐, 합판:합 }); } };
  const 원줄 = [].concat(...품목원.filter(Boolean));
  for(const o of 품){ if(!o.반 || !흐름공정(o.f.v).공들.some(x => String(x).trim().toLowerCase() === 'nc멤브레인')) continue;
    const g = 공통번묶(o.p), 합 = String(값NC(o.p, '합판코드') || '').trim();   /* v2.303.0 진아 단가표 원장 가름 = 옛 값 */
    if(g && g.진아){ for(const p of (진아묶음들.find(x => x.id === g.id) || { 줄:[] }).줄){ const q = 바꾼원(p) || p, r = 원줄.find(z => 트(z.v, pi) === q);
        넣(p, r ? 트(r.v, ni) : o.명, r ? 트(r.v, gi) : o.규, r ? 트(r.v, mi) : o.모, o.f.v, 합); } continue; }
    넣(o.p, o.명, o.규, o.모, o.f.v, 합); }
  return 밖; }); }
function 가공비직접(p){ const f = 접미열쇠(BOM흐름(p).v); if(!f) return null; for(const k of Object.keys(가공비직접흐름)) if(접미열쇠(k) === f) return 가공비직접흐름[k]; return null; }
function 가공단가기(o, 공){
  { const 단 = 단가처워크(o.p, 공), 일 = 단 && 일순위(o.p, 공); if(일 && 일.바꿈 && 일.wc !== 단.wc) return { v:'', 말:`「${일.wc}」 단가 모름 — 단가표는 ${단.단가처}` }; }   /* v2.394.0 단가표 업체를 손으로 바꾸면 그 단가표 단가 안 씀 */
  { const 판 = 판지도.get(o.p); if(판) return { v:판.단, 말:판.처 + ' 단가표 가장 늦은 단가' }; }   /* v2.393.0 */
  if(AMT통합인(공)){   /* v2.363.0 */
    if(AMT여러제품(o.p)) return { v:'', 말:'여러 제품이 함께 쓰는 부속 — 제품마다 나눈 단가가 다를 수 있어 자동으로 안 넣음' };
    const z = AMT나눔(o.모), v = z.값.get(o.p); return { v:v == null ? '' : String(v), 말:z.왜 || `AMT 제품단가 ${AMT제품단가(o.모).v} 를 규격 면적 비율로 나눈 값`, 틀:z.왜 }; }
  { const 직 = 가공비직접(o.p); if(직) return 직(o); }   /* v2.163.0 */
  if(공==='조립'){ const z = 조립단가.get(원번(String(o.p).trim()));   /* v2.87.0 · v2.75.0 조립 = 가공단가관리와 안 이음 */
    return z ? { v:String(z.합), 말:`업체별 단품명 합계(VAT포함) = 조립비 ${z.k ?? '빈칸'} + 철물비 ${z.l ?? '빈칸'}`, vat:1 } : { v:'', 말:'업체별 단품명 합계(VAT포함) 없음' }; }
  /* v2.91.0 v2.88.0 보링 막음 풂 — 보링은 아래 단가 × 보링수량 */   /* v2.88.0 공정명에 「보링」 든 줄은 가공단가관리 단가를 안 받음(가공단가관리 행은 그대로, 사람 값은 저값으로 먼저) */
  if(/재단/.test(공)){   /* v2.106.0 재단·재공품재단 = 두께별 단가 ÷ 재단률 */
    const b = 값(o.p, '보드두께').trim(); if(!b) return { v:'', 말:`품목등록업로드 보드두께 빈칸 — ${공} 단가 = 가공단가관리 ${공} 두께별 단가 ÷ 재단률` };
    const t = 두께단가(공, b); if(!t.단) return { v:'', 말:`가공단가관리 ${공} 두께 ${t.키 || b} 단가 빈칸 — 보드두께 ${b}` };
    const 수 = +t.단.replace(/,/g, ''); if(!isFinite(수)) return { v:'', 말:`가공단가관리 ${공} 두께 ${t.키} 단가 「${t.단}」 가 숫자가 아님` };
    const r = 재단셈(o.p, o.모, o.규); if(!r.n) return { v:'', 말:`재단률 없음 — ${r.왜 || ''} · 가공단가관리 ${공} 두께 ${t.키} 단가 ÷ 재단률` };
    const v = String(Math.round(수 / r.n * 100) / 100);
    return { v, 말:`보드두께 ${b} → 가공단가관리 ${공} 두께 ${t.키} 단가 ${t.단} ÷ 재단률 ${r.n} = ${v} — ${r.근거 || ''}` }; }
  if(/우라홈/.test(공)){   /* v2.141.0 두께 단가가 있으면(보드두께로 맞춤) 그 단가, 없으면 기준단가 · × 규격 W ÷ 1000 */
    const n = String(o.규 || '').match(/\d+(?:\.\d+)?/g), b = 값(o.p, '보드두께').trim(), t = b ? 두께단가(공, b) : { 키:'', 단:'' };
    const 기 = t.단 || String(저값(가공단가, '단가@' + 공, 구가값(공)) ?? '').trim(), 이름 = t.단 ? `두께 ${t.키} 단가` : '기준단가';
    if(!n || !n.length) return { v:'', 말:`규격 「${String(o.규 || '').trim()}」에서 W 를 못 찾음 — ${공} 단가 = 가공단가관리 ${공} 기준단가 × (규격 W ÷ 1000)` };
    if(!기) return { v:'', 말:`가공단가관리 ${공} 기준단가 빈칸 — ${공} 단가 = 기준단가 × (규격 W ${n[0]} ÷ 1000)` };
    const 수 = +기.replace(/,/g, ''); if(!isFinite(수)) return { v:'', 말:`가공단가관리 ${공} ${이름} 「${기}」 가 숫자가 아님` };
    const v = String(Math.round(수 * (+n[0]) / 1000 * 100) / 100);
    return { v, 말:`가공단가관리 ${공} ${이름} ${기} × (규격 W ${n[0]} ÷ 1000) = ${v}` }; }
  if(/엣지/.test(공)){   /* v2.89.0 v2.235.0 단가 = 엣지두께·보드두께 칸 */
    const t = 엣지단가(공, o.p), 이름 = `엣지두께 ${t.엣} · 보드두께 ${t.보}`;
    if(!t.엣) return { v:'', 말:`품목등록업로드 엣지두께 ${t.e ? '「' + t.e + '」' : '빈칸'} — 가공단가관리 ${공} 단가 칸 = 엣지두께 1 · 0.45` };
    if(!t.보) return { v:'', 말:`품목등록업로드 보드두께 ${t.b ? '「' + t.b + '」' : '빈칸'} — 가공단가관리 ${공} 엣지두께 ${t.엣} 단가 칸 = 보드두께 12 · 15 · 18 · 28` };
    const 단 = t.단; if(!단) return { v:'', 말:`가공단가관리 ${공} ${이름} 단가 빈칸` };
    const 수 = +단.replace(/,/g, ''); if(!isFinite(수)) return { v:'', 말:`가공단가관리 ${공} ${이름} 단가 「${단}」 가 숫자가 아님` };
    const n = String(o.규 || '').match(/\d+(?:\.\d+)?/g), eW = 값(o.p, '엣지W').trim(), eD = 값(o.p, '엣지D').trim();
    if(!n || n.length < 2) return { v:'', 말:`규격 「${String(o.규 || '').trim()}」에서 W·D 를 못 찾음 — 엣지 단가 = ((W×엣지W + D×엣지D) ÷ 1000) × 가공단가관리 ${공} ${이름} 단가` };
    if(eW === '' || eD === '') return { v:'', 말:`품목등록업로드 엣지W·엣지D 빈칸 — 엣지 단가 = ((W×엣지W + D×엣지D) ÷ 1000) × 가공단가관리 ${공} ${이름} 단가` };
    const v = String(Math.round(((+n[0] * +eW + +n[1] * +eD) / 1000) * 수 * 100) / 100);
    return { v, 말:`((${n[0]}×${eW} + ${n[1]}×${eD}) ÷ 1000) × 가공단가관리 ${공} ${이름} 단가 ${단} = ${v}` }; }
  const 두b = 값(o.p, '보드두께').trim(), 두t = 두b ? 두께단가(공, 두b) : { 키:'', 단:'' };   /* v2.143.0 두께 칸 숫자가 보드두께와 맞으면 그 단가, 없으면 기준단가 */
  const 단 = 두t.단 || String(저값(가공단가, '단가@' + 공, 구가값(공)) ?? '').trim(); if(!단) return { v:'', 말:'' };   /* v2.104.0 기본 = 구매+가공 가공 단가 */
  if(/보링/.test(공)){
    const 수 = +단.replace(/,/g, ''); if(!isFinite(수)) return { v:'', 말:`가공단가관리 ${공} 단가 「${단}」 가 숫자가 아님` };
    const 경 = /경첩/.test(공), g = 경 ? 경첩고름(o.p, o.모, o.규) : null, 칸 = g && !g.옛 ? '경첩보링수량' : '보링수량';   /* v2.407.0 */
    const b = 경 ? { v:g.v, 말:g.손 ? '품목등록업로드 입력' : g.옛 ? '등록된 셈' : '명세 자동' } : 보링수량값(o.p, o.모, o.규), 개 = +String(b.v).replace(/,/g, '');
    if(!b.v || !isFinite(개)) return { v:'', 말:`품목등록업로드 ${칸} ${b.v ? '「' + b.v + '」 가 숫자가 아님' : '빈칸'} — ${공} 단가 = 가공단가관리 ${공} 단가 × ${칸}` };
    const v = String(Math.round(수 * 개 * 100) / 100);
    return { v, 말:`가공단가관리 ${공} 단가 ${단} × ${칸} ${b.v}(${b.말}) = ${v}` }; }
  if(!/재단/.test(공)) return { v:단, 말:'가공단가관리에서 옴' };
  const 수 = +단.replace(/,/g, ''); if(!isFinite(수)) return { v:'', 말:`가공단가관리 ${공} 단가 「${단}」 가 숫자가 아님` };
  const r = 재단셈(o.p, o.모, o.규); if(!r.n) return { v:'', 말:`재단률 없음 — ${r.왜 || ''} · 가공단가관리 ${공} 단가 ÷ 재단률` };
  const v = String(Math.round(수 / r.n * 100) / 100);
  return { v, 말:`가공단가관리 ${공} 단가 ${단} ÷ 재단률 ${r.n} = ${v} — ${r.근거 || ''}` };
}
/* v2.69.0 본사창고관리 */
const 본사창고 = '#본사창고';
let 창고그룹목록 = ['본사'];   /* v2.78.0 영림원 사용자정의코드 8195 창고그룹에 등록된 값(「본사」 8195001, 11-24 기록 4199e10) — 입력폼 창고등록 창고그룹은 글 칸(목록 없음) */   /* v2.76.0 창고그룹 드롭 목록 — 영림원 501081 창고그룹 = 코드도움(지금 0건) · 입력폼에 창고그룹 완료 목록이 생기면 여기에 이음(지금 없음 → 빈 목록 + 칸 주황) */
const 창고칸 = [['창명','창고명','글'],['창그룹','창고그룹','드롭'],['창부서','현장부서','드롭'],['창외주','외주거래처','드롭'],['창위탁','위탁거래처','드롭'],['창담당','담당자','글'],['창구분','창고구분','드롭'],['창안씀','사용안함','드롭']];
/* v2.148.0 본사창고관리 워크센터 지정 — 저장 _입력.값['#본사창고']['센지정@n'] = ✓ · ['센명@n'] = 워크센터 이름(사람이 씀, 짓지 않음)
   지정 + 이름 빈칸 = 빨강 · 입력폼 4 워크센터등록 완료(워크센터목록) = 초록 · 아니면 노랑(신규 → 보내기 워크센터등록) · 지정 안 함 = 이름 칸 막음 */
/* v2.150.0 등록 상태 칸 — 입력폼 erp_warehouses · erp_workcenters 같은 이름 문서 상태 글자(ylwGone 뺌 · 완료가 있으면 완료 · 아니면 가장 늦은 문서) · 없으면 미등록 · 로그인 없어 못 읽음 = 빈칸 */
function 등록칸(종, 이름){ 이름 = String(이름 ?? '').trim(); if(!이름) return '';
  const 목 = 종==='창고' ? window.폼창고상태 : window.폼워크센터상태, 화 = 종==='창고' ? '창고등록' : '워크센터등록';
  if(!목) return { v:'', t:`입력폼 ${화} 자료 못 읽음(입력폼 로그인 없음)` };
  const 들 = 목.filter(r => !r.ylwGone && String(r.name || '').trim()===이름), 때 = r => String(r.updatedAt || r.createdAt || '');
  const r = 들.find(x => x.status==='완료') || 들.sort((a, b) => 때(b) < 때(a) ? -1 : 1)[0];
  if(!r) return { v:'미등록', 신:`입력폼 ${화}에 「${이름}」 없음` };
  const st = String(r.status || '대기'), c = { v:st, t:`입력폼 ${화} 「${이름}」 — ${st}` + (r.error ? ' — ' + r.error : '') };
  if(st==='완료') c.완 = c.t; else if(st==='오류') Object.assign(c, { 모:c.t });
  return c; }
const 센지정됨 = n => String(저값(본사창고, '센지정@' + n, '')).trim()==='✓';
function 센터칸(p, n){ const 지 = { v:저값(p, '센지정@' + n, ''), 편:{ p, k:'센지정@' + n }, 드롭:1, t:'워크센터 지정 — ✓ = 이 창고를 현장창고로 쓰는 자체생산 워크센터' };
  if(!센지정됨(n)) return [지, { v:'', t:'워크센터 지정 안 함' }];
  const 창 = String(저값(p, '창명@' + n, '')).trim(), v = String(저값(p, '센명@' + n, 창)).trim(), c = { v, 편:{ p, k:'센명@' + n }, 살:1, t:'워크센터 — 영림원 4 워크센터등록 워크센터 이름 · ' + 살말 };
  if(!파랑(p, '센명@' + n) && !더럽.has(p + '\t센명@' + n) && v) c.기 = '기본값 = 이 줄 창고명 — 고치면 이 값';   /* v2.148.1 */
  if(!v) return [지, Object.assign(c, { 꼭:1, 모:'꼭 채울 칸 — 워크센터 지정 ✓ 인데 워크센터 이름 빈칸' })];
  if(워크센터읽음){ if(워크센터목록.some(w => w.이름===v)) c.완 = '입력폼 워크센터등록 완료'; else c.신 = '신규 — 입력폼 4 워크센터등록으로 보냄'; }
  return [지, c]; }
function 센터줄들(){ if(!창고읽음 || !워크센터읽음) return null;
  return 창고줄들().filter(센지정됨).map(n => { const g = k => String(저값(본사창고, k + '@' + n, '') ?? '').trim();
      return { 이름:String(저값(본사창고, '센명@' + n, g('창명')) ?? '').trim(), 창:g('창명'), 부서:g('창부서') }; })   /* v2.148.1 기본값 = 창고명 */
    .filter(z => z.이름 && z.창 && !워크센터목록.some(w => w.이름===z.이름))
    .map(z => ({ 열쇠:z.이름, 상태:'보냄', 워크센터등록:{ 워크센터:z.이름, 생산부서:z.부서, 워크센터구분:'자체생산', 외주거래처:'', 현장창고:z.창 }, 임시:z.부서 ? [] : ['생산부서'] })); }
function 창고줄들(){ const 입 = Object.assign({}, 입력[본사창고] || {}), ns = new Set();
  for(const x of 더럽.keys()){ const [p, k] = x.split('\t'); if(p===본사창고) 입[k] = 더럽.get(x); }
  for(const [k, v] of Object.entries(입)){ const m = /^창[^@]+@(\d+)$/.exec(k); if(m && String(v ?? '').trim()) ns.add(+m[1]); }
  return [...ns].sort((a, b) => a - b); }
let 완료창고 = new Set(), 창고읽음 = false;
let 창고부서목록 = [], 부서읽음 = false;   /* v2.78.0 현장부서 드롭 = 입력폼 부서등록 완료(로그인 기기) */
window.폼부서받음 = 줄 => { 부서읽음 = !!줄; 창고부서목록 = [...new Set((줄 || []).filter(r => !r.ylwGone).map(r => String(r.name||'').trim()).filter(Boolean))]; try{ if(계산시트[고른]) 계산그리기(고른); }catch(e){} };
let 본사그룹창고 = [];   /* v2.197.0 입력폼 창고등록 완료 중 창고그룹 「본사」 — 본사 조립 워크센터 드롭 */
window.폼창고받음 = 줄 => { 창고읽음 = !!줄; 완료창고 = new Set((줄 || []).filter(r => !r.ylwGone).map(r => String(r.name||'').trim()).filter(Boolean)); 본사그룹창고 = [...new Set((줄 || []).filter(r => !r.ylwGone && String(r.group || '').trim() === '본사').map(r => String(r.name||'').trim()).filter(Boolean))]; try{ if(계산시트[고른]) 계산그리기(고른); }catch(e){} try{ 모두보내기(); }catch(e){} };
const 계산시트 = {
  /* v2.48.0 원부자재 = 영림원에 등록된 자재 참고 목록 — 입력폼 자재등록(erp_materials) status 완료(영림원과 1:1, ylwGone 뺌)만.
     로그인 없으면 공개 사본 발주역입력_영림원폼/_자재(입력폼 bdCopyPub 이 씀). 창고 원부자재 시트(옛 엑셀)는 안 읽음 · 등록 기능 없음(보기만). */
  '원부자재': { 화:'500251', 영칸:new Set(재공칸), 탭:{ '':{ 칸:재공칸.concat(['구매처','자재코드']), 필:[] } },
    짜(){ const 트 = v => String(v ?? '').trim(), 구단 = c => [...new Set((구매단가처.get(트(c).toLowerCase()) || []).map(별명))].join(', ');   /* 구매처 = 입력폼 구매단가등록 완료만 */
      if(폼자재원) return { '': 폼자재원.map(r => [트(r.name), 트(r.code), 트(r.spec), 트(r.eng), 트(r.asset), 트(r.state), 트(r.io), 트(r.imp), 트(r.unit), 트(r.small),
          구단(r.code), 트(r.ylwCode || r.ylwSeq || '')]).sort((a,b) => a[1].localeCompare(b[1])) };
      if(공개완료원) return { '': 공개완료원.map(x => [트(x.자재명), 트(x.자재번호), 트(x.규격), '', 트(x.품목자산분류), '', '', '', 트(x.기준단위), [x.대분류,x.중분류,x.소분류].map(트).filter(Boolean).join(' > '),
          구단(x.자재번호), '']).sort((a,b) => a[1].localeCompare(b[1])) };
      return null; } },
  /* 8단계 */
  '품목별공정흐름유형등록': { 화:'500272', 영:true, 탭:{ '':{ 칸:['품명','품번','규격','공정흐름유형'], 필:['품명','공정흐름유형'] } },
    짜(){ const 품 = 보일품목(); if(!품) return null;
      return { '': 품.map(o => [o.명, o.p, o.규, o.f.v ? (o.f.자 ? 설(o.f.v, '부속명 규칙 자동 값(품목등록업로드 공정흐름 칸 — 저장 안 된 값)') : o.f.v) : 모('', 흐름없말(o))]) }; } },
  /* 9단계 (v2.24.0 시트) — 525162 일괄등록 → 500299 투입공정 고침 · 10단계 공정품 · 앞 공정 재공품 줄 */
  [공소시트]: { 화:'500299', 영:'탭', 머리:['제품명','제품번호','사업단위','규격','단위','공정차수','BOM차수','공정흐름유형'], 머리필:['사업단위','제품명','공정차수'],
    탭:{ 공정:{ 칸:['공정순서','공정','후속공정순서','워크센터','시간단위','표준 작업시간','공정품명','공정품번','규격','단위','공정검사여부','최종공정여부','제조방법등록여부'],   /* v2.44.0 기록 13칸(보관 11-04 · 화면 11-22) */
                필:['공정순서','공정','후속공정순서','워크센터','시간단위','표준 작업시간'] },
         소요자재:{ 칸:['표시순서','투입공정','자재명','자재번호','규격','투입단위','소요량(분자)','소요량(분모)','조달구분','품목자산분류','반제품공정차수','내부Loss율','외부Loss율','조립위치','특이사항'],   /* v2.44.0 기록 15칸 */
                필:['투입공정','자재명','투입단위','소요량(분자)','소요량(분모)','조달구분'] } },
    짜(){ const 품 = 보일품목(), t = 시트들.find(x => x.이름===BOM시트); if(!품 || !t) return null;
      const 칸 = t.칸||[], 짠 = BOM줄짜기(칸); if(!짠) return null;
      const J = k => 칸.indexOf(k), g = (r, k) => { const i = J(k); return i<0 ? '' : (r.v[i] ?? ''); }, 공정 = [], 소요자재 = [];
      for(const o of 품){
        const 머리 = [o.명, o.p, 사업칸(o.p), o.규, o.단, 차수칸(o.p), 설('00', 'BOM등록업로드 탭 BOM차수'), o.f.v || 모('', 흐름없말(o))];   /* v2.55.0 사업단위·공정차수 = 드롭·기록 기본값 */
        if(!o.공들.length) 공정.push(머리.concat([모('', 흐름없말(o)), 모('', 흐름없말(o)), 모('', 흐름없말(o)), '', '', '', '', '', '', '', '', '', '']));
        o.공들.forEach((공, i) => { const 끝 = i===o.공들.length-1, 중간 = !끝;
          const 일 = 일순위(o.p, 공);   /* v2.52.0 워크센터 = 제품별공정별워크센터등록 우선순위 1 */
          const 워칸 = 일 && 일.기본 && !일.업체 ? { v:일.wc, 기:'공정별 워크센터 기본값에서 옴' } : { v:일 ? 일.wc : '', 편:{ p:o.p, k:일 ? 업체열쇠(공, 일) : 'wc@' + 공 + '@1' }, 드롭:1 };   /* v2.70.0 기본값 줄 = 기본값 탭에서만 고침 */   /* v2.59.0 드롭(입력폼 워크센터 완료) — 고르면 제품별공정별워크센터등록 그 공정 우선순위 1 줄이 바뀜(같은 저장 열쇠) */
          if(일) 워칸.t = '제품별공정별워크센터등록 우선순위 ' + 일.r + ' 줄과 같은 값'; else Object.assign(워칸, { 꼭:1, 모:'꼭 채울 칸 — ' + 워크말(o, 공, 중간) + ' · 비면 영림원 저장이 막힘' });
          공정.push(머리.concat([i+1, 공정글(o, 공), 끝 ? i+1 : i+2, 워칸,
            ...(일 ? (v => [시간꼭(설(v[0], '제품별공정별워크센터등록 우선순위 1 줄 시간단위'), 'wct', '제품별공정별워크센터등록 우선순위 1 줄 시간단위'), 시간꼭(설(v[1], '제품별공정별워크센터등록 우선순위 1 줄 표준 작업시간'), 'wctm', '제품별공정별워크센터등록 우선순위 1 줄 표준 작업시간')])([일.t, 일.tm]) : [설(시간값, 통일말), 설(표준값, 통일말)]),   /* v2.65.0 빈칸·0 = 빨강 */   /* v2.55.0 500299 공정 표 시간 = 우선순위 1 워크센터 줄(11-04 기록) */
            중간 ? 설(`${o.명}_${공}`, '자재등록(재공품) 탭 자재명') : 설(o.명, '마지막 공정 공정품 = 이 품목(품목등록업로드 품명)'),
            중간 ? 재공번칸(o.p, 공) : 설(o.p, '마지막 공정 공정품 = 이 품목(품목등록업로드 품번)'),
            중간 ? ((v => v ? 설(v, '자재등록(재공품) 탭 규격') : 모('', '재공품 규격 — 자재등록(재공품) 탭 규격 칸에 넣으면 채워짐'))(저값(재공번(o.p, 공) || '#' + `${o.명}_${공}`, '재규격', o.규))) : o.규,   /* v2.66.0 기본 = 반제품 규격 */
            중간 ? 설(저값(재공번(o.p, 공) || '#' + `${o.명}_${공}`, '재단위', 'EA'), '자재등록(재공품) 탭 기준단위') : o.단, 고른칸(o.p, '검사@' + 공, '', '공정검사여부 — 체크(✓) · 제품별공정별워크센터등록 같은 칸과 같은 값'), 끝 ? '✓' : '', ''])); });   /* v2.64.0 */
        const 줄 = 짠.filter(r => (r.m || String(g(r,'모품목번호')).trim())===o.p && r.행!=='재공');   /* v2.50.0 BOM 이 단계 구조가 돼도 이 시트는 예전처럼(반제품 줄 · 재공품 줄은 아래에서 따로) */
        let 순 = 0;
        for(const r of 줄){ const 행 = r.행==='조립' ? '조립' : r.필 ? '엣지' : '재단', 투 = r.투 || g(r,'공정');   /* v2.43.0 BOM 공정은 모품목마다 하나 — 투입공정은 줄의 실제 공정 */ 순 = Math.max(순, Number(g(r,'표시순서'))||0);
          const 빈 = (k, v) => String(v ?? '').trim()==='' ? 모('', BOM모자말(행, k, r, 칸)) : v;
          소요자재.push(머리.concat([g(r,'표시순서'), 투 ? 공정글(o, 투) : 모('', 흐름없말(o)), 빈('하위품명', g(r,'하위품명')), 빈('하위품번', g(r,'하위품번')), g(r,'하위규격'),
            빈('투입단위', g(r,'투입단위')), 빈('소요량(분자)', g(r,'소요량(분자)')), 빈('소요량(분모)', g(r,'소요량(분모)')),
            (번 => { const 재 = (폼자재원 || []).some(m => String(m.code||'').trim()===번 && m.asset==='재공품'), 기 = 행==='조립' || 재 || 판지도.has(번) ? '제작' : '구매', k = '조달@' + 투 + '@' + 번, v = 저값(o.p, k, 기);   /* v2.55.0 조달구분 = 구매·제작 드롭, 기본 = 기록(자재 구매 / 반제품·재공품 제작) */
              return Object.assign({ v, 편:{ p:o.p, k }, 드롭:1, t:'자재 = 구매 · 반제품·재공품 = 제작' }, v ? {} : { 모:'조달구분 — 구매 · 제작' }); })(String(g(r,'하위품번')).trim()),
            행==='조립' || 판지도.has(String(g(r,'하위품번')).trim()) ? '반제품' : '', 행==='조립' || 판지도.has(String(g(r,'하위품번')).trim()) ? 글칸(o.p, '반차@' + String(g(r,'하위품번')).trim(), '00', '반제품공정차수 00') : '', g(r,'사내Loss율'), g(r,'사외Loss율'),
            글칸(o.p, '위치@' + 투 + '@' + String(g(r,'하위품번')).trim(), '', '조립위치'), 글칸(o.p, '특이@' + 투 + '@' + String(g(r,'하위품번')).trim(), '', '특이사항')])); }   /* v2.64.0 */
        /* v2.45.0 첫 공정에 들어가는 자재 줄이 없으면(예: 재공품재단 백판넬) 빨간 빈 줄 — T 11-21 시험: 그 공정 소요자재에 재공품 1/1 */
        if(o.반 && o.공들.length && !줄.some(r => (r.투 || g(r,'공정'))===o.공들[0])){ const 왜 = `첫 공정 「${o.공들[0]}」에 들어갈 자재가 없음 — 11-21 백색코-재단 시험: 이 공정 소요자재에 앞 가공 재공품 1/1`;
          소요자재.push(머리.concat([설(++순, 'BOM 줄 뒤 차례'), 공정글(o, o.공들[0]), 꼭('', 왜), 꼭('', 왜), '', 꼭('', 왜), 꼭('', 왜), 꼭('', 왜),
            고른칸(o.p, '조달@' + o.공들[0] + '@#빈', '', '조달구분 — 구매 · 제작'), '', '', '', '', 글칸(o.p, '위치@' + o.공들[0] + '@#빈', '', '조립위치'), 글칸(o.p, '특이@' + o.공들[0] + '@#빈', '', '특이사항')])); }   /* v2.64.0 */
        /* 10단계 ③ 다음 공정 소요자재에 앞 공정 재공품 1 EA */
        o.공들.forEach((공, i) => { if(!i) return; const 앞 = o.공들[i-1];
          소요자재.push(머리.concat([설(++순, 'BOM 줄 뒤 차례'), 공정글(o, 공), 설(`${o.명}_${앞}`, '앞 공정 재공품(자재등록(재공품) 탭 자재명)'), 재공번칸(o.p, 앞), 저값(재공번(o.p, 앞) || '#' + `${o.명}_${앞}`, '재규격', o.규), 설(저값(재공번(o.p, 앞) || '#' + `${o.명}_${앞}`, '재단위', 'EA'), '자재등록(재공품) 탭 기준단위'),
            { v:'1', t:'재공품 소요량(분자) · 고정 1' }, { v:'1', t:'재공품 소요량(분모) · 고정 1' },   /* v2.83.0 고정 1/1(입력 칸 아님 · 저장값 안 씀) · v2.82.0 기본 1/1 */
            (k => { const v = 저값(o.p, k, '제작'); return Object.assign({ v, 편:{ p:o.p, k }, 드롭:1, t:'재공품 = 제작' }, v ? {} : { 모:'조달구분 — 구매 · 제작' }); })('조달@' + 공 + '@' + 재공번(o.p, 앞)), '재공품', '', '', '', 글칸(o.p, '위치@' + 공 + '@' + 앞, '', '조립위치'), 글칸(o.p, '특이@' + 공 + '@' + 앞, '', '특이사항')])); });   /* v2.55.0 · v2.64.0 */
      }
      return { 공정, 소요자재 }; } },
  /* 10단계 ① */
  '자재등록(재공품)': { 화:'500251', 영칸:new Set(재공칸),   /* v2.43.0 칸 = 영림원 자재등록 500251 칸 이름·차례(입력폼 자재등록 칸 = 11-03 화면) — 머리 덧칸(부속품번·공정순서·공정) 뺌 */
    탭:{ '':{ 칸:재공칸.concat(분류키.map(k => k.replace('분류','') + '분류')), 필:['자재명','자재번호','품목자산분류','자재상태','기준단위','자재소분류'] } },
    짜(){ const 줄 = 재공품들(); if(!줄) return null;
      const 판 = 분류판정(줄.map(z => ({ q:z.번 || '#' + z.명, 원:분류키.map(k => 분류값(z.번 || '#' + z.명, k)) })));
      return { '': 줄.map(z => { const 완 = 완료자재(z.번), q = z.번 || '#' + z.명, 분 = 판.get(q), 다 = 분.표.every(Boolean);
        const 표 = (v, 왜) => 완 ? { v, 완:'입력폼 자재등록 완료' + (완===true ? '' : ' — ' + 완) } : 설(v, 왜);
        return [표(z.명, `반제품 품명 + _가공명(공정흐름 ${z.흐름}의 ${z.순}번째 공정 「${z.공}」, 마지막 공정 앞까지)`),
          z.번 ? 표(z.번, '반제품 품번 + 공정 접미사') : 꼭('', 재공번없말(z.공)),   /* v2.46.0 */ 재규칸(q, z.규), 글칸(q, '재영문', '', '영문명'), '재공품',   /* v2.64.0 */
          고른칸(q, '재상태', '사용', '자재상태 — 기본값'), 고른칸(q, '재내외', '내자', '내외자구분 — 기본값'), 고른칸(q, '재중요', 'A등급', '중요도 — 기본값'), 고른칸(q, '재단위', 'EA', '기준단위 — 기본값 EA'),
          다 ? 설(분.표[2], '대_중_소 — 영림원으로 보내는 자재소분류') : 꼭('', '영림원 500251 필수 — 대·중·소분류를 넣으면 「대_중_소」'),
          ...분류키.map((k, i) => { const c = { v:분류값(q, k), 편:{ p:q, k }, 드롭:1 };
            if(분.틀[i]) Object.assign(c, { 꼭:1, 모:'오류 — ' + 분.틀[i] }); else if(분.새[i]){ c.신 = '신규 — 입력폼 완료 분류에 없음 · 분류 규칙(8절) 통과'; c.분신 = 1; }
            return c; })]; }) }; } },
  /* 11단계 */
  '제품별공정별워크센터등록': { 화:'500865', 영:'탭', 필말:{ 워크센터:'영림원 필수', 시간단위:'영림원 필수', '표준 작업시간':'영림원 필수 · 0은 안 됨' },   /* v2.62.0 */ 머리:['제품명','제품번호','사업단위','규격','공정차수'], 머리필:['사업단위','제품명','공정차수'],   /* v2.52.0 칸 = 500865 위 표 + 가운데 표(11-04 화면) */
    탭:{ '':{ 칸:['공정순서','공정','후속공정순서','공정검사여부','최종공정여부','워크센터','워크센터구분','외주거래처','시간단위','표준 작업시간','우선순위'], 필:['워크센터','시간단위','표준 작업시간'] } },
    짜(){ const 품 = 보일품목(); if(!품) return null; const 줄 = [];
      for(const o of 품){ const 머리 = [o.명, o.p, 사업칸(o.p), o.규, 차수칸(o.p)];   /* v2.55.0 */
        if(!o.공들.length){ 줄.push(머리.concat([모('', 흐름없말(o)), 모('', 흐름없말(o)), '', '', '', '', '', '', '', '', ''])); continue; }
        o.공들.forEach((공, i) => { const 끝 = i===o.공들.length-1, 위 = [i+1, 공정글(o, 공), 끝 ? i+1 : i+2, 고른칸(o.p, '검사@' + 공, '', '공정검사여부 — 체크(✓) · 제품별공정별소요자재등록 같은 칸과 같은 값'), 끝 ? '✓' : ''];   /* v2.64.0 */
          const 목전 = 워크센터들(o.p, 공), 일z = 목전.slice().sort((a,b) => a.r - b.r || a.n - b.n)[0], 목 = 목전.filter(z => z === 일z || !(z.기본 || z.업체)), 겹 = new Set(목.map(z => z.r).filter((r, k, a) => a.indexOf(r)!==k));   /* v2.210.0 1순위 줄만 · 2순위 이상 = 손 값만 보임(주황, 안 보냄) · 기본값·업체 2순위 줄 안 만듦 */
          const 원n = 워크센터원(o.p, 공).map(z => z.n), 빈n = (원n.length ? Math.max(...원n) : 0) + 1;   /* v2.70.0 빈 줄 = 품목 자기 줄 다음 · v2.205.0 본사 매입처 자동 줄 다음 */
          for(const z of 목.concat(목.length ? [] : [{ n:빈n, wc:'', r:'' }])){ const 잠 = z.기본 && !z.업체;   /* v2.210.0 더 넣는 빈 줄 없음(워크센터가 하나도 없을 때만 고르는 빈 줄) */   /* v2.70.0 기본값 줄 = 기본값 탭에서만 고침 */
            const 워 = 워크센터목록.find(w => w.이름===z.wc), 빈 = !z.wc;
            const 워칸 = { v:z.wc, 편:{ p:o.p, k:업체열쇠(공, z) }, 드롭:1, 기:z.업체 ? `업체별 단품명 「${별명(z.업체)}」 에 든 제품 — 고치면 이 품목 값이 됨` : z.기본 ? '공정별 워크센터 기본값에서 옴 — 고치면 이 품목 값이 됨' : '' };   /* v2.205.0 */
            if(빈 && !목.length) Object.assign(워칸, { 모:'꼭 채울 칸 — ' + 워크말(o, 공, !끝), 꼭:1 });   /* v2.323.0 본사매입 까닭 걷어냄 */
            else if(빈) 워칸.t = '워크센터를 더 넣으려면 여기서 고름';
            else if(워크센터읽음 && !워) Object.assign(워칸, { 모:'입력폼 워크센터등록 완료에 없음', 꼭:1 });
            if(!빈 && z !== 일z) Object.assign(워칸, { 모:'우선순위 1 아님 — 보내지 않음(1순위만 등록)' });   /* v2.210.0 */
            const 순칸 = 빈 ? { v:'', t:'워크센터를 고르면 차례대로 1 · 2 · 3' } : { v:z.r, 편:{ p:o.p, k:'wcr@' + 공 + '@' + z.n }, 살:1, t:(z.손 ? '손으로 정한 우선순위' : '고른 차례(손으로 바꿀 수 있음)') + ' · ' + 살말, 기:z.업체 ? '임시 — 업체별 단품명 업체 목록 차례(우선순위 기준 없음)' : z.기본 ? '공정별 워크센터 기본값에서 옴' : '' };
            if(!빈 && 겹.has(z.r)) Object.assign(순칸, { 모:'같은 공정에 같은 우선순위', 꼭:1 });
            if(잠){ 워칸.편 = { p:o.p, k:'wcb@' + 공 + '@' + z.n };   /* v2.120.0 기본값 줄도 워크센터 드롭 — 고르면 이 품목 값 */
              if(z.바꿈){ delete 워칸.기; 워칸.t = `이 품목 값 — 기본값 「${z.기wc}」 대신 · 지우면 기본값`; } else 워칸.기 = z.부규 ? '자동 — ' + z.부규 + ' — 고르면 이 품목 값이 됨' : (z.품기본 ? '품목별' : z.제기본 ? `제품별(${z.제기본})` : z.자기본 ? `자재별(${z.자기본})` : '공정별') + ' 워크센터 기본값에서 옴 — 고르면 이 품목 값이 됨'; delete 순칸.편; delete 순칸.살; 순칸.t = '';
              if(z.조혼){ delete 워칸.편; delete 워칸.드롭; delete 워칸.t; 워칸.기 = '조혼생산제품정보 줄 — 모든 공정 워크센터 조혼가구'; 순칸.기 = 워칸.기; }   /* v2.220.0 */
              }   /* v2.334.0 */
            { const 규 = z === 일z && 완료잠긴번(o.p) && 재엣규칙(o.p, 공);   /* v2.334.0 진행중·완료 = 값 그대로, 표시만 */
              if(규){ 워칸.cls = '규칙다름'; 워칸[워칸.모 ? '모' : 워칸.기 ? '기' : 't'] = `규칙과 다름 — ${규.왜}(입력폼 진행중·완료라 값은 그대로)`; if(메뉴잠긴번('워크센터', o.p)){ delete 워칸.편; delete 워칸.드롭; } } }
            const 시칸 = c => { if(잠){ delete c.편; delete c.드롭; delete c.살; } return c; };
            줄.push(머리.concat(위, [워칸, 워 ? 설(워.구분, '입력폼 워크센터등록 값') : '', 워 ? 설(워.거래처, '입력폼 워크센터등록 값') : '', 빈 ? '' : 시칸(기칸(시간칸(o.p, 'wct@' + 공 + '@' + z.n), z, 'wct')), 빈 ? '' : 시칸(기칸(표준칸(o.p, 'wctm@' + 공 + '@' + z.n), z, 'wctm')), 순칸]));   /* v2.55.0 시간단위 드롭(초·분·시·일) · 표준 작업시간 입력 · v2.60.0 기본값 줄 = 기본값 시간 */
          } }); }
      return { '': 줄 }; } },
  /* v2.60.0 이 앱 설정 탭(영림원 화면 아님 — 연두 없음). 공정 = 입력폼 공정 완료(공개 사본 _공정) · 줄 = 공정 × 워크센터 */
  '공정별/품목별 워크센터 기본값': { 화:'설정', 필화:'500865', 필말:{ 워크센터:'영림원 필수', 시간단위:'영림원 필수', '표준 작업시간':'영림원 필수 · 0은 안 됨' },   /* v2.62.0 필수 = 500865 기준 */
    탭:{ '공정별':{ 칸:['공정','워크센터','워크센터구분','외주거래처','시간단위','표준 작업시간','우선순위'], 필:['워크센터','시간단위','표준 작업시간'] },
      '품목별':{ 칸:['품목명','품번','공정','워크센터','워크센터구분','외주거래처','시간단위','표준 작업시간','우선순위'], 필:['워크센터','시간단위','표준 작업시간'] },   /* v2.116.0 */
      '제품별':{ 칸:['제품번호','제품명','공정','워크센터','워크센터구분','외주거래처','시간단위','표준 작업시간','우선순위'], 필:['워크센터','시간단위','표준 작업시간'] },   /* v2.122.0 */
      '자재별':{ 칸:['자재번호','자재명','공정','워크센터','워크센터구분','외주거래처','시간단위','표준 작업시간','우선순위'], 필:['워크센터','시간단위','표준 작업시간'] } },   /* v2.121.0 */
    짜(){ if(!공정완료목록) return null; const 줄 = [], p = 공정기본;
      const 쓰는공 = new Set(); for(const o of 보일품목() || []) for(const 공 of o.공들) 쓰는공.add(공);   /* v2.99.0 화면 품목이 쓰는 공정 */
      for(const 공 of 공정완료목록){
        const 목 = 워크센터원(p, 공), 겹 = new Set(목.map(z => z.r).filter((r, k, a) => a.indexOf(r)!==k)), 빈n = (목.length ? Math.max(...목.map(z => z.n)) : 0) + 1;
        for(const z of 목.concat([{ n:빈n, wc:'', r:'' }])){ const 워 = 워크센터목록.find(w => w.이름===z.wc), 빈 = !z.wc;
          const 워칸 = { v:z.wc, 편:{ p, k:'wc@' + 공 + '@' + z.n }, 드롭:1 }; if(빈 && 목.length) 워칸.t = '워크센터를 더 넣으려면 여기서 고름';
          else if(빈 && 쓰는공.has(공)) Object.assign(워칸, { 모:'이 공정 워크센터 없음 — 제품별공정별워크센터등록 · 외주계약등록에 필요', 꼭:1 });   /* v2.99.0 */
          else if(!빈 && 워크센터읽음 && !워) Object.assign(워칸, { 모:'입력폼 워크센터등록 완료에 없음', 꼭:1 });
          const 순칸 = 빈 ? '' : Object.assign({ v:z.r, 편:{ p, k:'wcr@' + 공 + '@' + z.n }, 살:1, t:(z.손 ? '손으로 정한 우선순위' : '고른 차례') + ' · ' + 살말 }, 겹.has(z.r) ? { 모:'같은 공정에 같은 우선순위', 꼭:1 } : {});
          줄.push([공, 워칸, 워 ? 워.구분 : '', 워 ? 워.거래처 : '', 빈 ? '' : 시간칸(p, 'wct@' + 공 + '@' + z.n, '시간단위'), 빈 ? '' : 표준칸(p, 'wctm@' + 공 + '@' + z.n, '표준 작업시간'), 순칸]); } }

      /* v2.121.0 자재별 — 자재(입력폼 자재 완료 드롭) × 그 자재가 합판코드·필름코드인 화면 반제품의 공정 + 저장된 공정 · 맨 끝 빈 줄 = 자재 더하기
         v2.122.0 제품별 — 제품(입력폼 품목등록 완료 제품 드롭) × 그 제품 반제품의 공정 + 저장된 공정 · 같은 표 짜기(기본표) */
      const 기본표 = (문, 앞, 열, 들, 쓰임, 이름, 없음말, 말) => { const 표 = [];
        for(const { m, c, 못고침 } of 들){ const pp = typeof 앞==='function' ? 앞(c) : 앞 + c, 저공 = Object.keys(입력[pp] || {}).concat([...더럽.keys()].filter(x => x.startsWith(pp + '\t')).map(x => x.split('\t')[1])).map(k => (/^wc@(.+)@\d+$/.exec(k) || [])[1]).filter(Boolean);
          let 공들 = [...new Set([...((들.find(x => x.c===c && x.공들) || {}).공들 || 쓰임(c) || []), ...저공])], 첫 = true;   /* v2.153.0 본사 조립 = 조립만 */
          const 본사 = (들.find(x => x.c===c) || {}).본사, 옛본사 = (들.find(x => x.c===c) || {}).옛본사;
          if(!공들.length) 공들 = (공정완료목록 || []).slice();   /* v2.123.0 공정을 모르면 입력폼 공정 완료 모두 */
          const 번칸 = () => { const r = 첫 && !못고침 ? { v:c, 편:{ p:문, k:열 + '@' + m }, 드롭:1, t:말 + ' — 지우면 이 줄 빠짐' } : 옛본사 ? { v:c, 모:'기본구매처 본사 아님 — 본사 조립으로 고른 워크센터가 남아 있음(지우려면 워크센터 칸을 지움)' } : 본사 ? { v:c, t:'기본구매처 본사 — 조립 줄 저절로' } : { v:c }; 첫 = false; return r; };   /* v2.153.0 */
          if(!공들.length){ 표.push([번칸(), 이름(c), { v:'', t:없음말 }, '', '', '', '', '', '']); continue; }
          for(const 공 of 공들){ const 목 = 워크센터원(pp, 공), 겹 = new Set(목.map(z => z.r).filter((r, k, a) => a.indexOf(r)!==k)), 빈n = (목.length ? Math.max(...목.map(z => z.n)) : 0) + 1;
            for(const z of 목.concat([{ n:빈n, wc:'', r:'' }])){ const 워 = 워크센터목록.find(w => w.이름===z.wc), 빈 = !z.wc;
              const 워칸 = { v:z.wc, 편:{ p:pp, k:'wc@' + 공 + '@' + z.n }, 드롭:1, t:빈 ? (목.length ? '워크센터를 더 넣으려면 여기서 고름' : '비면 공정별 값을 씀') : '' };
              if(!빈 && 워크센터읽음 && !워) Object.assign(워칸, { 모:'입력폼 워크센터등록 완료에 없음', 꼭:1 });
              if(빈 && !목.length && 본사 && 공==='조립') Object.assign(워칸, { 모:'본사 조립 — 워크센터(입력폼 워크센터등록 완료)를 고름', 꼭:1 });   /* v2.153.0 */
              const 순칸 = 빈 ? '' : Object.assign({ v:z.r, 편:{ p:pp, k:'wcr@' + 공 + '@' + z.n }, 살:1, t:(z.손 ? '손으로 정한 우선순위' : '고른 차례') + ' · ' + 살말 }, 겹.has(z.r) ? { 모:'같은 공정에 같은 우선순위', 꼭:1 } : {});
              표.push([번칸(), 이름(c), 공, 워칸, 워 ? 워.구분 : '', 워 ? 워.거래처 : '', 빈 ? '' : 시간칸(pp, 'wct@' + 공 + '@' + z.n, '시간단위'), 빈 ? '' : 표준칸(pp, 'wctm@' + 공 + '@' + z.n, '표준 작업시간'), 순칸]); } } }
        const 빈m = (들.length ? Math.max(...들.map(x => x.m)) : 0) + 1; 표.push([{ v:'', 편:{ p:문, k:열 + '@' + 빈m }, 드롭:1, t:말 + '을 더 넣으려면 여기서 고름' }, '', '', '', '', '', '', '', '']);
        return 표; };
      const 자쓰임 = new Map(), 제쓰임 = new Map(), 제이름 = new Map(), 후이름 = 종 => { const 지 = new Map(기본후보(종).map(x => [x.v, x.글])); return c => 지.get(c) || ''; };
      for(const o of 보일품목() || []){ if(!o.반) 제이름.set(o.p, o.명);
        for(const c of [값(o.p, '합판코드'), 값(o.p, '필름코드')].map(v => String(v || '').trim()).filter(Boolean)){ if(!자쓰임.has(c)) 자쓰임.set(c, new Set()); o.공들.forEach(공 => 자쓰임.get(c).add(공)); }
        if(o.반 && o.모){ if(!제쓰임.has(o.모)) 제쓰임.set(o.모, new Set()); o.공들.forEach(공 => 제쓰임.get(o.모).add(공)); } }
      /* v2.123.0 공정 = 화면 품목 공정 → 없으면 품목등록업로드 줄 공정흐름(BOM흐름) → 그것도 없으면 입력폼 공정 완료 모두(기본표) */
      const 원I = k => (품목칸 || []).indexOf(k), 원줄 = [].concat(...(품목조각 || []).filter(Boolean)), 원트 = (r, i) => i < 0 ? '' : String(r.v[i] ?? '').trim();
      const 흐공 = 번 => { const o = (보일품목() || []).find(x => x.p===번); if(o) return o.공들; const g = 공통번묶(번); return 흐름공정(BOM흐름(g ? g.번 : 번).v).공들; };
      const 제공 = c => { if(제쓰임.has(c)) return [...제쓰임.get(c)]; const a = new Set(); for(const r of 원줄) if(원트(r, 원I('모품목(상위 품번)'))===c && 원트(r, 원I('품목자산분류'))==='반제품') 흐공(원트(r, 원I('품번'))).forEach(x => a.add(x)); return [...a]; };
      const 자이름 = 후이름('자재'), 제이름셈 = 후이름('제품'), 품이름 = 후이름('품목');
      const 제줄 = 기본표(제품기본, 제품기본앞, '제품', 제품기본줄(), 제공, 제이름셈, '화면에 이 제품 반제품 없음', '제품');
      const 자줄 = 기본표(자재기본, 자재기본앞, '자재', 자재기본줄(), c => [...(자쓰임.get(c) || [])], 자이름, '화면 반제품 합판코드·필름코드에 이 자재 없음', '자재');
      /* v2.123.0 품목별 — 고른 품목만(미리 깔지 않음) + 공통반자재 묶음 중 설정이 저장된 것(그대로 보임 · 여기서 못 지움) · 칸 차례 = 품목명 · 품번 */
      const 품들 = 품목고른줄(), 품본 = new Set(품들.map(x => x.c)), 품별명 = new Map(품목별후보().map(x => [x.c, x]));
      { const 본사들 = new Set((보일품목() || []).filter(o => !o.반 && String(o.구 || '').trim()==='본사').map(o => o.p));   /* v2.153.0 화면 제품 기본구매처 본사 = 조립 줄 저절로 */
        for(const c of 본사들){ const x = 품들.find(y => y.c===c); if(x) x.본사 = true; else { 품들.push({ m:0, c, 못고침:true, 본사:true, 공들:['조립'] }); 품본.add(c); } }
        const 남은 = new Set(Object.keys(입력).concat([...더럽.keys()].map(x => x.split('\t')[0])).filter(k => k.startsWith(품목번앞)).map(k => k.slice(품목번앞.length)));
        for(const c of 남은){ if(품본.has(c)) continue; const 다 = Object.assign({}, 입력[품목번앞 + c] || {}); for(const [x, v] of 더럽){ const [pp, k] = x.split('\t'); if(pp===품목번앞 + c) 다[k] = v; }
          if(Object.keys(다).some(k => /^wc@조립@/.test(k) && String(다[k] || '').trim())){ 품들.push({ m:0, c, 못고침:true, 옛본사:true }); 품본.add(c); } } }
      for(const g of 공통묶음들().filter(g => g.명 && g.번 && !품본.has(g.번))) if(Object.keys(입력[품목기본 + g.id] || {}).some(k => /^wc@/.test(k) && String(입력[품목기본 + g.id][k] || '').trim())) 품들.push({ m:0, c:g.번, 못고침:true });
      const 품줄 = 기본표(품목고른, 품기본키, '품목', 품들, 흐공, c => { const g = 공통번묶(c); return g ? g.명 : 품이름(c); }, '품목 공정흐름 없음', '품목').map(r => { const 번 = r[0] && typeof r[0] === 'object' ? r[0].v : r[0], 명 = 번 ? ((품별명.get(번) || {}).v || r[1] || 번) : ''; return [r[0] && typeof r[0] === 'object' ? Object.assign({}, r[0], { v:명, t:[r[0].t, 번].filter(Boolean).join(' · ') }) : 명, 번 || ''].concat(r.slice(2)); });   /* v2.282.0 품목명으로 고름 · 품번 = 보기 */
      return { '공정별': 줄, '품목별': 품줄, '제품별': 제줄, '자재별': 자줄 }; } },
  /* v2.69.0 영림원 창고등록 501081 표 칸 그대로(11-22 화면)
     저장 = _입력.값['#본사창고']['창명@n'|'창그룹@n'|'창부서@n'|'창외주@n'|'창위탁@n'|'창담당@n'|'창구분@n'|'창안씀@n'] · 맨 끝 빈 줄 = 더하기 · 칸을 모두 지우면 줄 빠짐 · 기본값 없음
     창고명 = 입력폼 창고등록 완료(erp_warehouses — 로그인 기기)와 같은 이름 = 초록 · 없으면 노랑(신규) */
  '본사창고관리': { 화:'501081', 영:true,
    탭:{ '':{ 칸:(n => n.slice(0, 1).concat(['창고 등록'], n.slice(1), ['워크센터 지정','워크센터','워크센터 등록']))(창고칸.map(x => x[1])),   /* v2.150.0 창고 등록(창고명 다음) · 워크센터 등록(끝) */ 필:['창고명','창고구분'] } },   /* v2.148.0 끝 두 칸 */
    짜(){ const p = 본사창고, 줄 = [], ns = 창고줄들(), 빈n = (ns.length ? Math.max(...ns) : 0) + 1;
      for(const n of ns.concat([빈n])){ const 빈 = n===빈n;
        줄.push(창고칸.map(([k, 이름, 꼴]) => { const 열 = k + '@' + n, v = 저값(p, 열, '');
          const c = 꼴==='드롭' ? { v, 편:{ p, k:열 }, 드롭:1, t:이름 } : { v, 편:{ p, k:열 }, 살:1, t:이름 + ' · ' + 살말 };
          if(빈){ if(k==='창명') c.t = '창고를 더 넣으려면 여기에 씀'; return c; }
          if((k==='창명' || k==='창구분') && !String(v).trim()) return Object.assign(c, { 꼭:1, 모:'꼭 채울 칸 — 영림원 501081 필수(빨강)' });
          if(k==='창부서' && String(저값(p, '창구분@' + n, '')).trim()==='현장창고' && !String(v).trim()) return Object.assign(c, { 꼭:1, 모:'꼭 채울 칸 — 창고구분이 현장창고면 현장부서 필수' });   /* v2.77.0 */
          if(k==='창그룹' && !창고그룹목록.length) Object.assign(c, { 모:'창고그룹 — 영림원 501081 창고그룹은 코드도움(등록된 그룹 0건) · 입력폼에 창고그룹 완료 목록 없음' });   /* v2.76.0 */
          const 출 = { 창그룹:'영림원 창고그룹 8195', 창부서:'입력폼 부서등록 완료', 창위탁:'입력폼 거래처등록 완료' }[k], 목 = k==='창그룹' ? 창고그룹목록 : k==='창부서' ? 창고부서목록 : k==='창위탁' ? [...거래처이름] : null;   /* v2.79.0 위탁거래처 = 거래처 */
          if(목 && !목.length) Object.assign(c, { 모:이름 + ' — 목록 없음(' + 출 + (k==='창그룹' ? '' : ' — 입력폼 로그인 없거나 0건') + ')' });
          else if(k==='창부서' && 목 && String(v).trim()){ if(목.includes(String(v).trim())) c.완 = '입력폼 부서등록 완료'; else c.신 = '신규 — 입력폼 부서등록 완료에 없음 · 입력폼 창고 받기 때 부서등록 대기 함께(부서 다음 창고)'; }   /* v2.80.0 */
          else if(목 && String(v).trim() && !목.includes(String(v).trim())) Object.assign(c, { 밖:1, t:이름 + ' — 목록에 없음(' + 출 + ')' });   /* v2.78.0 */
          if(k==='창명' && 창고읽음){ if(완료창고.has(String(v).trim())) c.완 = '입력폼 창고등록 완료'; else c.신 = '신규 — 입력폼 창고등록 완료에 없음'; }
          return c; }).reduce((a, c, j) => j===0 ? a.concat([c, 빈 ? '' : 등록칸('창고', 저값(p, '창명@' + n, ''))]) : a.concat([c]), []).concat(빈 ? ['', '', ''] : 센터칸(p, n).concat([센지정됨(n) ? 등록칸('워크센터', String(저값(p, '센명@' + n, 저값(p, '창명@' + n, ''))).trim()) : { v:'', t:'워크센터 지정 안 함' }]))); }
      return { '': 줄 }; } },
  /* v2.74.0
     줄 = 화면 품목(보일품목) 공정흐름의 공정 전부(나온 차례) · 저장 = _입력.값['#가공단가']['단가@공정'|'기준@공정'] · 단가 → 외주계약등록 외주단가 기본값(손 값 먼저) · 계산 논리 = 코드 식 그대로 글자로(엣지 = 필름셈 · 재단 = 재단셈/원장재단수량) */
  /* v2.115.0 공통반자재 — 묶음마다 품목명·품번(사람) · 묶인 반제품(지우면 풂) */
  /* v2.118.0 공통반자재 — 묶음마다 묶인 반제품 한 줄씩(위아래) · 앞 다섯 칸 합침 · 묶음 사이 굵은 선 */
  '공통반자재': { 화:'설정',
    탭:{ '':{ 칸:['규격','원장','공통반자재 품목명','공통반자재 품번','품목대분류','품목중분류','품목소분류','제품','품명','원장','품번'], 필:['공통반자재 품목명','공통반자재 품번'] } },
    짜(){ if(!품목칸 || !품목원.length || 품목원.some(x => !x)) return null;
      const I = k => 품목칸.indexOf(k), pi = I('품번'), ni = I('품명'), mi = I('모품목(상위 품번)'), gi = I('규격'), 원줄 = [].concat(...품목원), 줄 = [];
      let 해제칸 = null;
      /* v2.278.0 공통 품번이 입력폼 품목 완료인 묶음 = 묶음 줄·더하기 줄·더할 후보 줄 모든 칸에 cls 공완(첫 칸 공완머) → 완료접칠 이 tr.완료접(「완료 보기」 단추) · 보이기만 · 로그인 없음(폼결과 없음) = 안 숨김 */
      const 품결 = window.폼결과 && 폼결과.다() ? (폼결과.결과('품목') || {}) : null, 공완칠 = (g, s) => { if(!품결 || !g.번 || !폼완(품결[g.번])) return;
        for(let i = s; i < 줄.length; i++) 줄[i] = 줄[i].map((c, j) => { if(c && c.숨) return c; const o = c && typeof c === 'object' ? c : { v:c }; return Object.assign({}, o, { cls:[o.cls, '공완', i === s && j === 0 ? '공완머' : ''].filter(Boolean).join(' ') }); }); };
      for(const g of 공통묶음들()){ const 들 = 원줄.filter(z => g.줄.includes(String(z.v[pi] ?? '').trim())); if(!들.length) continue; const 공시작 = 줄.length;
        const 모 = [...new Set(들.map(z => String(z.v[mi] ?? '').trim()))], n = 들.length, 대 = 들[0], 대번 = String(대.v[pi] ?? '').trim();
        const 번겹 = g.번 && 원줄.some(z => String(z.v[pi] ?? '').trim()===g.번 && !g.줄.includes(g.번));
        const 번칸 = Object.assign(글칸(공통자리, '번@' + g.id, '', '공통반자재 품번 — 묶인 줄 모두 이 품번', '공통반자재 품번'), { 드롭:1 });   /* v2.198.0 드롭 */
        const 진말 = (g.처 || '진아산업') + ' 단가표 줄 — 보드매입현황 단가표에서 고침';
        if(g.진아){ delete 번칸.편; delete 번칸.드롭; delete 번칸.살; delete 번칸.꼭; delete 번칸.모; Object.assign(번칸, { v:g.번, 참:1, t:진말 + ' · 자재번호' }); }   /* v2.233.0 · v2.234.1 빈 손 값의 빨강 표시 지움 */
        if(번겹) Object.assign(번칸, { 꼭:1, 모:'같은 품번이 다른 품목에 있음 — ' + g.번 });
        { const 동 = g.번 ? 동기안됨(g.번) : null; if(동) Object.assign(번칸, { 꼭:1, 모:동기말(동) }); }   /* v2.130.0 */
        /* v2.130.0 규격이 묶음 대다수와 다른 줄·묶음 규격 칸 = 주황(모자람), 차이 = 마우스 */
        const 크들 = 들.map(z => (String(z.v[gi] ?? '').match(/(\d+(?:\.\d+)?)\s*\*\s*(\d+(?:\.\d+)?)/) || []).slice(1).map(Number)), 차 = 규차이(크들.filter(k => k.length >= 2)), 기준 = 차.length ? 차[0][0] : '';
        const 묶원 = 값(대번, '합판코드').trim(), 원들 = 들.map(z => 값(String(z.v[pi] ?? '').trim(), '합판코드').trim()), 원다름 = new Set(원들).size > 1 ? [...new Set(원들)].map(v => (v || '빈칸') + ' ' + 원들.filter(x => x===v).length + '줄').join(' / ') : '';   /* v2.132.0 */
        const 다른 = k => 차.length > 1 && k.length >= 2 && 규열쇠(k) !== 기준, 차말 = k => '규격 ' + k.join('*') + ' — 묶음 기준 ' + 기준 + '(' + 차[0][1] + '줄)과 ' + Math.max(...k.slice().sort((a, b) => a - b).map((v, j) => Math.abs(v - Number(기준.split('*')[j])))) + 'mm 다름';
        const 합 = c => Object.assign(c, { rs:g.진아 ? n : n + 1, 선:1 }), 참 = (v, t, 선) => Object.assign({ v, 참:1, t }, 선 ? { 선:1 } : {});
        const 섞 = (() => { const L = 들.filter(z => 도어쪽(String(z.v[pi] ?? '').trim(), String(z.v[ni] ?? '').trim()) === 'L').length, R = 들.filter(z => 도어쪽(String(z.v[pi] ?? '').trim(), String(z.v[ni] ?? '').trim()) === 'R').length; return L && R ? 'L·R 섞임 — 도어L ' + L + '줄 · 도어R ' + R + '줄' : ''; })();   /* v2.189.0 */
        const 진원 = g.진아 ? (() => { const 원 = 진아원장줄(g), 필 = 진아필름줄(g).filter(Boolean);   /* v2.236.2 진아 공통부속 원장 칸 = 단가표 원장(부속 원래 원장 아님) · 필름·단가 = 마우스 */
          return { 밖:원.filter(Boolean).map(w => w.번).filter(b => 등록자재번 && 등록자재번.size && !등록자재번.has(String(b).trim()) && !판지도.has(String(b).trim())), v:원.filter(Boolean).map(w => w.번).join(' · '), t:[진말, ...원.filter(Boolean).map(w => '원장 ' + w.번 + (w.량 ? ' · 1매에서 ' + w.량 + '개' : ' · 소요량 빈칸')), ...필.map(f => '필름 ' + f.번 + ' · 1M에서 ' + (f.량 || '빈칸') + '개'), '단가 ' + (g.단 !== '' && g.단 != null ? Number(g.단).toLocaleString('ko-KR') + '원' : '빈칸')].join(' · ') }; })() : null;
        들.forEach((z, i) => { const 명 = 참(String(z.v[ni] ?? '').trim(), '원래 품명 — 모품목 ' + String(z.v[mi] ?? '').trim(), !i), 번 = Object.assign(참(String(z.v[pi] ?? '').trim(), g.진아 ? '원래 품번 — ' + 진말 : '원래 품번 — 지우면 이 묶음에서 뺌', !i), g.진아 ? {} : { 편:{ p:공통자리, k:'#빼@' + g.id + '@' + String(z.v[pi] ?? '').trim() } });   /* v2.133.0 빼기 */
          if(다른(크들[i])){ 명.모 = 차말(크들[i]); 번.모 = 차말(크들[i]); }
          /* v2.132.0 줄마다 그 반제품 원장(합판코드 보이는 값 = BOM 재단 하위와 같은 값) · 묶음 원장과 다르면 주황 */
          const 줄원 = 값(String(z.v[pi] ?? '').trim(), '합판코드').trim(), 원칸 = 참(줄원, '원장(합판코드) — ' + String(z.v[pi] ?? '').trim(), !i);
          if(줄원 !== 묶원) 원칸.모 = '원장 ' + (줄원 || '빈칸') + ' — 묶음 원장 ' + (묶원 || '빈칸') + '과 다름';
          줄.push(i ? [{ 숨:1 }, { 숨:1 }, { 숨:1 }, { 숨:1 }, { 숨:1 }, { 숨:1 }, { 숨:1 }, { 숨:1 }, 명, 원칸, 번]
            : [합(Object.assign(참(String(대.v[gi] ?? '').trim(), '규격 — ' + [...new Set(들.map(x => String(x.v[gi] ?? '').trim()))].join(' / ')), 차.length > 1 ? { 모:'규격이 서로 다름 — ' + 차.map(([k, n]) => k + ' ' + n + '줄').join(' / ') } : {}, 섞 ? { 꼭:1, 모:섞 } : {})), 합(진원 ? Object.assign(참(진원.v, 진원.t), 진원.밖.length ? { 꼭:1, 모:'입력폼 자재등록 완료 아님 — ' + 진원.밖.join(', ') + ' · ' + 진원.t } : {}) : Object.assign(참(묶원, '원장(합판코드)'), 원다름 ? { 모:'원장이 서로 다름 — ' + 원다름 } : {})),
               합(g.진아 ? Object.assign(참(g.명, 진말 + ' · 자재명'), g.명 ? {} : { 꼭:1, 모:'단가표 자재명 빈칸' }) : Object.assign(글칸(공통자리, '명@' + g.id, '', '공통반자재 품목명 — 묶인 줄 모두 이 품명', '공통반자재 품목명'), { 드롭:1 })), 합(번칸), ...공통분류칸(g, 대).map(합), 합({ v:String(모.length), t:모.join(' · ') }), 명, 원칸, 번]); });
        if(g.진아){ 공완칠(g, 공시작); continue; }   /* v2.233.0 진아 = 해제·더하기 줄·후보 없음 */
        { const 막 = 해제막힘(g); 해제칸 = 막 ? { v:'해제', cls:'공해제 공해제막', t:막 } : { v:'해제', cls:'공해제', 키:{ p:공통자리, k:'#해@' + g.id } }; }   /* v2.201.0 묶음 해제 */
        줄.push([{ 숨:1 }, { 숨:1 }, { 숨:1 }, { 숨:1 }, { 숨:1 }, { 숨:1 }, { 숨:1 }, { 숨:1 }, 해제칸, { v:'' }, { v:'', 편:{ p:공통자리, k:'#더@' + g.id }, 드롭:1, t:'이 묶음에 더할 반제품 — 원장 같고 규격 같거나 1~2mm(물음) · 다른 묶음에 든 것은 옮김(물음)' }]);   /* v2.133.0 더하기 줄 */
        /* v2.135.0 더할 후보를 묶음 바로 아래 줄로(옅은 청록 td.후보줄) · 공통반자재 품번 칸 「묶기」(누름 = 더하기 줄과 같은 길 · 1~2mm·옮김은 물음) */
        for(const c of 공통더후보(g.id)){ const z = 원줄.find(x => String(x.v[pi] ?? '').trim()===c.v), 말 = '더할 후보 — 원장 ' + 묶원 + ' · 규격 ' + c.규 + (c.mm ? ' · ' + c.mm + 'mm 다름(누르면 물음)' : '') + (c.h ? ' · 다른 묶음 ' + (c.h.명 ? '「' + c.h.명 + '」' : '(이름 없음)') + '에 있음(누르면 옮길지 물음)' : '');
          const 후 = (v, o) => Object.assign({ v, cls:'후보줄', t:말 }, o || {});
          if(c.완){ const 완말 = '더할 후보 — 입력폼 품목 완료 공통 「' + c.명 + '」(' + c.v + ') · 원장 ' + 묶원 + ' · 규격 ' + c.규 + (c.mm ? ' · ' + c.mm + 'mm 다름' : '') + ' — 누르면 이 묶음 품목명·품번 = 그 품목(물음)', 완후 = (v, o) => Object.assign({ v, cls:'후보줄', t:완말 }, o || {});   /* v2.200.0 ② */
            줄.push([완후(c.규), 완후(묶원), 완후(c.명), 완후('묶기', { cls:'후보줄 후묶기', 키:{ p:공통자리, k:'#완@' + g.id + '@' + c.v } }), 완후(''), 완후(''), 완후(''), 완후(''), 완후(c.명), 완후(묶원), 완후(c.v)]); continue; }
          줄.push([후(z ? String(z.v[gi] ?? '').trim() : c.규), 후(값(c.v, '합판코드').trim()), 후(c.h ? (c.h.명 || '') : ''), 후('묶기', { cls:'후보줄 후묶기', 키:{ p:공통자리, k:'#후@' + g.id + '@' + c.v } }), 후(''), 후(''), 후(''), 후(z ? String(z.v[mi] ?? '').trim() : ''), 후(c.글), 후(값(c.v, '합판코드').trim()), 후(c.v)]); }
        공완칠(g, 공시작); }
      return { '': 줄 }; } },
  /* v2.137.0 이 쪽 눈에 안 보이는 규칙 한 줄씩(발주역입력/CLAUDE.md 판 기록에서) · 읽기만 · ⚠ 규칙을 넣거나 바꾸면 `기록줄` 도 같이 고친다 */
  [담당자자리명]: { 화:'설정',   /* v2.298.0 */
    탭:{ '':{ 칸:['번호','질문','근거','답','상태'], 필:[] } },
    짜(){ const 입 = 입력[담당자자리] || {}, 씨 = 담당자질문들.length; let 끝 = 씨;
      for(const k of Object.keys(입).concat([...더럽.keys()].filter(x => x.startsWith(담당자자리 + '\t')).map(x => x.slice(담당자자리.length + 1)))){ const m = k.match(/^질문@(\d+)$/); if(m && +m[1] > 끝 && String(저값(담당자자리, k, '')).trim()) 끝 = +m[1]; }
      const 칸 = (k, 기) => ({ v:저값(담당자자리, k, 기), 편:{ p:담당자자리, k } }), 줄 = [];
      for(let n = 1; n <= 끝 + 1; n++){ const 씨앗 = 담당자질문들[n - 1] || ['', ''], 질 = 칸('질문@' + n, 씨앗[0]);
        if(n > 씨 && n <= 끝 && !String(질.v).trim()) continue;
        const 답 = 칸('답@' + n, ''), 빈 = n === 끝 + 1;
        줄.push([빈 ? '' : String(n), 질, 칸('근거@' + n, 씨앗[1]), 답, 빈 ? '' : Object.assign(칸('상태@' + n, String(답.v).trim() ? '답함' : '대기'), { 드롭:1 })]); }
      return { '': 줄 }; } },
  '기록': { 화:'설정',   /* v2.142.0 「사용자 결정」 표(v2.138~2.141) 걷음 · 프로그램 규칙만 */
    탭:{ '프로그램 규칙':{ 칸:['규칙','어디'], 필:[] } },
    짜(){ return { '프로그램 규칙': 기록줄.map(r => r.map(v => ({ v }))) }; } },
  /* v2.127.0 바꾼 기록(#품번바꿈 기록@원래⇥새 = 바꾼 때, 지우지 않음) + 지금 바꿈(기록 없는 것은 날짜 빈칸). 보기만 */
  '폐기품번 변경': { 화:'설정',
    탭:{ '':{ 칸:['원래 품번','새 품번','품명','바꾼 날짜'], 필:[] } },
    짜(){ if(!품목칸 || !품목원.length || 품목원.some(x => !x)) return null;
      const pi = 품목칸.indexOf('품번'), ni = 품목칸.indexOf('품명'), 명 = new Map();
      for(const r of [].concat(...품목원)){ const q = String(r.v[pi] ?? '').trim(); if(q && !명.has(q)) 명.set(q, String(r.v[ni] ?? '').trim()); }
      const 키 = new Set(Object.keys(입력[바꿈자리] || {})); for(const x of 더럽.keys()) if(x.startsWith(바꿈자리 + '\t')) 키.add(x.slice(바꿈자리.length + 1));
      const 들 = [], 본 = new Set();
      const 옛때 = new Map();   /* v2.164.2 옛 꼴 「기록@원⇥새」 은 저장 때 ⇥ 뒤가 잘려 「기록@원」 만 남았음 → 그 원래 품번의 지금 새 품번 날짜로 */
      for(const k of 키){ if(!k.startsWith('기록@')) continue; const 몸 = k.slice(3), j = 몸.indexOf('→'), [원, 새] = j >= 0 ? [몸.slice(0, j), 몸.slice(j + 1)] : 몸.split('\t');
        if(원 && !새){ 옛때.set(원, 원값(바꿈자리, k)); continue; } if(!원 || !새) continue; 본.add(원 + '\t' + 새); 들.push([원, 새, 원값(바꿈자리, k)]); }
      for(const [원, 새] of 품번바꿈들()) if(!본.has(원 + '\t' + 새)) 들.push([원, 새, 옛때.get(원) || '']);
      들.sort((a, b) => (a[2] || '9') < (b[2] || '9') ? -1 : (a[2] || '9') > (b[2] || '9') ? 1 : 0);
      const 지금 = 품번바꿈들();
      return { '': 들.map(([원, 새, 때]) => [{ v:원, t:폐기품번 && 폐기품번.has(원) ? '입력폼 품목등록 완료 — 품목상태 폐기' : '' }, { v:새, t:지금.get(원)===새 ? '지금 쓰는 품번' : '지금은 ' + (지금.get(원) || 원) }, { v:명.get(원) || '' }, { v:때, t:때 ? '' : '날짜 기록 전에 바꿈' }]) }; } },
  /* v2.296.0
     줄 = 품목등록업로드(창고 시트 · 조혼 줄 뺌) 반제품 줄의 시트 합판코드(자재)·필름코드(엣지) 글자, 중복 없이 · 드롭 = 입력폼 자재 완료 합판(md·pb) / 필름(ed) · 저장 = _입력 #자재매칭 「합판코드@시트코드」·「필름코드@시트코드」
     기본(저장 전) = 옛 시트짝표 값(회색) · 적용 = 시트짝(손 값·동일속성 다음 차례 그대로 · 잠긴 줄·NC·속고/서랍재/서랍쫄대 안 함) */
  [매칭자리명]: { 화:'설정',
    탭:{ '':{ 칸:['구분','테스트서버용','vivic 자재명','줄 수','자재번호','색상구분','자재두께','자재명','규격'], 필:[] } },   /* v2.306.0 비고 열 걷음 → vivic 자재명 칸 마우스 = 제품명|부속명 표(비빅표) */   /* v2.304.0 vivic 자재명 열 = 제품정보 합판·필름 값 줄만 */   /* v2.300.0 저장 = #자재매칭 「색상구분@시트코드」(합판만) · 로앤·이룸 제품명 자동 조건 */
    짜(){ const 목 = 매칭목록(); if(!목) return null; 비빅읽기(); const 비 = 비빅자재들();   /* v2.304.0 제품정보 합판·필름 값 = 맨 뒤 줄 */
      const 표 = 매칭두께표();
      /* v2.350.0 영림원 새 코드 줄 = 같은 목록 · 위 테스트서버용 줄과 같은 차례(자재 먼저 · 줄 수 많은 것 먼저)로 섞음 */
      const 새섞 = (표.새 || []).map(x => { const 종 = x.종 === '자재' ? '합판' : '필름', m = 자재목록[종].find(z => z.code === x.c) || null;
        return { 종:x.종, n:x.n, 줄:[x.종, { v:'영림원 새 코드', t:'자재매칭에 짝이 없는 영림원 코드 — 품목등록업로드 ' + x.칸 + '에 쓰임(' + x.n + '줄) · 위 줄에서 이 코드를 자재번호로 고르면 이 줄은 빠짐', 기:'영림원 새 코드' }, '', String(x.n), { v:x.c, t:'영림원 등록 코드 — 이 줄의 자재두께가 품목등록업로드 ' + (x.종 === '자재' ? '보드두께' : '엣지두께') + ' 자동값' }, '', 자두칸(영림원앞 + x.c, 표.칸두.get(영림원앞 + x.c) || ''), m ? m.name || '' : '', m ? m.spec || '' : ''] }; });
      const 위 = 목.map(x => { const k = x.칸 + '@' + x.c, 기 = 매칭기본(x.칸, x.c), 저 = 매칭값(x.칸, x.c), v = 저 === null ? 기 : 저, 종 = x.칸 === '합판코드' ? '합판' : '필름', m = v ? 자재목록[종].find(z => z.code === v) : null;
        const 두 = 매칭두께(x.칸, x.c), 안맞 = !!m && !!두 && !두께맞음(m, 두, 종);
        const c = Object.assign({ v, 편:{ p:매칭자리, k }, 드롭:1, t:'품목등록업로드 ' + x.칸 + ' — 테스트서버용 「' + x.c + '」 줄에 이 자재' },
          저 === null && 기 ? { 기:'등록된 같은 시트 코드 짝 — 고르면 이 값' } : {}, !v ? { 모:'매칭 없음' } : v && !m ? { 꼭:1, 모:'입력폼 자재등록 완료 아님 — ' + v } : 안맞 ? { 모:'두께 다름 — 테스트서버용 ' + 두 + ' · 자재 소분류 ' + (m.sm || '빈칸') } : {});
        const 판 = x.칸 === '합판코드', 색 = 판 ? { v:매칭값('색상구분', x.c) || '', 편:{ p:매칭자리, k:'색상구분@' + x.c }, 드롭:1, t:'로앤·이룸 출고내역 제품명 자동 — 같은 색상구분만' } : '';
        return [판 ? '자재' : '엣지', x.c, '', x.n, c, 색, 자두칸(x.c, 표.칸두.get(x.c) || ''), m ? m.name || '' : '', m ? m.spec || '' : '']; });
      { const 앞 = (a, b) => (a.종 === b.종 ? 0 : a.종 === '자재' ? -1 : 1) || b.n - a.n;   /* 위 줄 차례 = 매칭목록(자재 먼저 · 줄 수) */
        const 합 = [], 남 = 새섞.slice().sort(앞); let j = 0;
        목.forEach((x, i) => { const 위종 = { 종:x.칸 === '합판코드' ? '자재' : '엣지', n:x.n }; while(j < 남.length && 앞(남[j], 위종) < 0) 합.push(남[j++].줄); 합.push(위[i]); });
        while(j < 남.length) 합.push(남[j++].줄); 위.length = 0; 위.push(...합); }
      return { '': 위.concat(비 ? 비.map(nm => {
        const 칸 = nm.종 === '자재' ? '합판코드' : '필름코드', 종 = nm.종 === '자재' ? '합판' : '필름', k = 칸 + '@' + 비빅앞 + nm.이름, v = 매칭값(칸, 비빅앞 + nm.이름) || '', m = v ? 자재목록[종].find(z => z.code === v) : null;
        const c = Object.assign({ v, 편:{ p:매칭자리, k }, 드롭:1, t:'vivic 제품정보 ' + (nm.종 === '자재' ? '합판' : '필름') + ' 「' + nm.이름 + '」 — 영림원 자재' }, !v ? { 모:'매칭 없음' } : !m ? { 꼭:1, 모:'입력폼 자재등록 완료 아님 — ' + v } : {});   /* v2.316.0 등록완료 자재 아닌 저장값 = 빨강(지우지 않음) */
        return [nm.종, '', nm.이름, String(nm.출처.length), c, '', 자두칸(비빅앞 + nm.이름, 표.칸두.get(비빅앞 + nm.이름) || ''), m ? m.name || '' : '', m ? m.spec || '' : '']; }) : []) }; } },
  '가공단가관리': { 화:'설정',
    탭:{ '':{ 칸:['공정','두께','가공코드','단가','단가 기준','소요량 계산 논리'], 필:[] } },   /* v2.143.0 두께 열(공정 다음) */
    짜(){ const 품 = 보일품목(); if(!품) return null; const 공들 = [];
      for(const o of 품) for(const 공 of o.공들) if(공!=='조립' && !공들.includes(공)) 공들.push(공);   /* v2.75.0 조립 = 다른 길로 단가가 옴 → 뺌 */
      const 쓰는 = new Set(공들.filter(x => !AMT통합인(x)));   /* v2.361.0 AMT통합가공 단가 = 제품마다 외주계약등록에서 */   /* 단가 빈칸 빨강 = 화면 품목이 쓰는 공정만(v2.99.0 그대로) */
      { const 있 = 공 => 공들.some(x => 접미열쇠(x)===접미열쇠(공)), 완 = 공정완료목록 || [];   /* v2.101.0 가공코드 표 공정 · 손으로 더한 공정도 줄 */
        for(const k of Object.keys(공정접미)) if(!있(k)) 공들.push(완.find(x => 접미열쇠(x)===k) || k);
        for(const k of 완) if(!있(k)) 공들.push(k);   /* v2.102.0 입력폼 공정 완료 전부(이름 그대로) */
        for(const k of 가공코드키들()) if(!있(k)) 공들.push(k); }
      const 완있 = 공 => (공정완료목록 || []).some(x => 접미열쇠(x)===접미열쇠(공));
      const 공칸 = 공 => !쓰는.has(공) && !(접미열쇠(공) in 공정접미) && !완있(공) ? { v:공, 모:'입력폼 공정 완료에 없음 — 손으로 더한 공정' } : 공;   /* v2.102.0 주황 */
      const R = window.원장재단수량 || { 기본:{ 전단컷:5, 톱날:4.5 } }, fc = R.기본.전단컷, bt = R.기본.톱날;
      const 논리 = 공 => /엣지/.test(공) ? '외주단가 = ((W × 엣지W + D × 엣지D) ÷ 1000) × 두께 단가'   /* v2.89.0 */
        : /보링/.test(공) ? '외주계약 보링 외주단가 = 이 단가 × 품목등록업로드 그 부속의 ' + (/경첩/.test(공) ? '경첩보링수량' : '보링수량') + '(소수 둘째 자리)'   /* v2.91.0 */
        : /우라홈/.test(공) ? '외주단가 = 단가 × (W ÷ 1000)'   /* v2.141.0 */
        : /재단/.test(공) ? `원장 소요량 = 1/원장당 · 원장당 = ⌊(원장W−${fc}+${bt})÷(부속W+${bt})⌋ × ⌊(원장D−${fc}+${bt})÷(부속D+${bt})⌋(결보호 X 면 돌려 더 많은 쪽) · 부속 = 규격 · 원장 = BOM 재단 줄 하위규격(없으면 2440×1220) · 에이엠티 재단편집 값이 있으면 그 값` : '';
      const 코드들 = 공들.map(공 => 가공코드(공)), 코드칸 = (공, i) => { const 기 = 공정접미[접미열쇠(공)] || '', 키 = 가공코드키들().filter(x => 접미열쇠(x)===접미열쇠(공)).find(x => 파랑(가공단가, '코드@' + x) || 더럽.has(가공단가 + '\t코드@' + x)) || 공;
          const c = 글칸(가공단가, '코드@' + 키, 기, '가공코드 — 재공품 자재번호 = 반제품 품번 + 이 코드'); c.v = 코드들[i];
          if(!파랑(가공단가, '코드@' + 키) && !더럽.has(가공단가 + '\t코드@' + 키) && 기) c.기 = '11-23 표 값 — 고치면 이 값';
          const 구 = x => 구가공정.has(접미열쇠(x));   /* v2.147.0~1 구매+가공품 공정끼리 = 예외 */
          const 같 = 코드들[i] && 공들.filter((x, j) => j!==i && 코드들[j]===코드들[i] && !(구(공) && 구(x))); if(같 && 같.length) Object.assign(c, { 꼭:1, 모:'같은 가공코드 — ' + 같.join(' · ') });
          return c; };   /* v2.101.0 */
      const 단가칸 = 공 => { const x = 구가단가.get(접미열쇠(공)), c = 글칸(가공단가, '단가@' + 공, x ? x.v : '', '가공단가 — 외주계약등록 외주단가 기본값', 쓰는.has(공) ? '가공단가 — 외주계약등록 외주단가에 필요' : '');
          if(x && !파랑(가공단가, '단가@' + 공) && !더럽.has(가공단가 + '\t단가@' + 공)){ const 글 = '매입현황 ' + x.출처.join(' · ') + ' 명세서 단가 — ' + x.달.map(y => y[0] + ' ' + y[1]).join(' · ');
            c.기 = 글 + ' — 고치면 이 값'; if(x.여럿) c.모 = '달마다 다름 · 가장 최근 값 — ' + 글; }
          return c; };   /* v2.104.0 */
      const 두께줄 = 공 => {   /* v2.106.0 두께별 단가 줄 · v2.143.0 모든 공정 · 두께 = 따로 열(저장 열쇠 그대로 단가@공정@두께) · 두께 더하기 = 공정 줄 두께 칸 */
        const 쓰는두께 = new Set((보일품목() || []).filter(o => o.반 && o.공들.includes(공)).map(o => 값(o.p, '보드두께').trim()).filter(Boolean));
        return 두께키들(공).map(t => [{ v:공 }, { v:t }, '', 글칸(가공단가, '단가@' + 공 + '@' + t, '', `가공단가 — ${공} 두께 ${t}` + (/재단/.test(공) ? ` · 외주계약 ${공} 외주단가 = 이 단가 ÷ 재단률` : ` · 보드두께 ${t} 인 품목은 기준단가 대신 이 단가`), /재단/.test(공) && 쓰는두께.has(t) ? `${공} 두께 ${t} 단가 — 외주계약등록 외주단가에 필요` : ''), 글칸(가공단가, '기준@' + 공 + '@' + t, '', '임시 — 단가 기준'), '']); };
      const 엣지줄 = 공 => { if(/재단|우라홈/.test(공) || !/엣지/.test(공)) return [];   /* v2.235.0 엣지두께 × 보드두께 8칸 */
        const 쓰는칸 = new Set((보일품목() || []).filter(o => o.반 && o.공들.includes(공)).map(o => { const f = 엣지칸찾(o.p); return f.엣 + '@' + f.보; }));
        return [].concat(...엣지두께들.map(e => 엣지보드들.map(b => { const k = 엣지칸키(공, e, b), 옛 = 옛엣지단가(공, b);
          const c = 글칸(가공단가, k, 옛, `가공단가 — ${공} 엣지두께 ${e} · 보드두께 ${b} · 외주계약 ${공} 외주단가 = ((W×엣지W + D×엣지D) ÷ 1000) × 이 단가`, 쓰는칸.has(e + '@' + b) ? `${공} 엣지두께 ${e} · 보드두께 ${b} 단가 — 외주계약등록 외주단가에 필요` : '');
          if(옛 && !파랑(가공단가, k) && !더럽.has(가공단가 + '\t' + k)) c.기 = `옛 엣지 단가(보드두께 ${b} 두께 단가 또는 기준단가) — 고치면 이 값`;
          return [{ v:공 }, { v:`엣지두께 ${e} · 보드두께 ${b}` }, '', c, '', '']; }))); };
      const 띠줄 = 공 => 공 !== '엣지' ? [] : 자재목록.필름.filter(m => 원단엣지(m.code)).map(m => [{ v:공 }, { v:m.code }, '',
          글칸(가공단가, '띠수@' + m.code, 띠수기본(m.spec), `${m.code} — 폭 1.2M × 길이 1M 한 장에서 나오는 띠 수`, '현진 엣지 소요량(분모)에 필요'), { v:'띠 수' }, '소요량 = 필름 소요량(M) ÷ 띠 수']);   /* v2.395.0 */
      const 한단가 = 공 => { const c = 단가칸(공); if(/재단/.test(공)){ delete c.꼭; delete c.모; c.t = '두께별 단가를 씀(아래 줄) — 이 칸은 ' + 공 + ' 외주단가에 안 씀'; } else if(엣지줄(공).length){ delete c.꼭; delete c.모; c.t = '두께 단가가 없을 때 쓰는 값'; } return c; };
      return { '': [].concat(...공들.map((공, i) => [[공칸(공), 글칸(가공단가, '#새두께@' + 공, '', `${공} 두께 — 숫자를 넣으면 그 두께 단가 줄이 생김(보드두께가 맞는 품목은 그 단가)`), 코드칸(공, i), 한단가(공), 글칸(가공단가, '기준@' + 공, '', '임시 — 단가 기준'), 논리(공)]].concat(두께줄(공), 엣지줄(공), 띠줄(공))))
        .concat([[글칸(가공단가, '#새공정', '', '공정 추가'), '', '', '', '', '']]) }; } },   /* v2.101.0 빈 줄 = 공정 추가 */
  /* 12단계 */
  '외주계약등록': { 화:'501605', 머리:['제품명','제품번호','사업단위','외주거래처'], 머리필:['사업단위','외주거래처'],
    탭:{ '':{ 칸:['공정차수','공정','외주품명','외주품번','통화','정산기준','부가세포함여부','외주단가','적용시작일','AMT 제품단가'], 필:['제품명','공정차수','공정','통화','정산기준','외주단가','적용시작일'] } },
    짜(){ const 품 = 보일품목(); if(!품) return null; const 줄 = [], 통줄 = [];
      for(const o of 품) o.공들.forEach((공, i) => { const 끝 = i===o.공들.length-1, 처음 = 줄.length;
        const 일 = 일순위(o.p, 공), 워 = 일 && 워크센터목록.find(w => w.이름===일.wc);   /* v2.55.0 외주거래처 = 우선순위 1 워크센터의 외주거래처 */
        if(본사조립(o.p, 공) && !(일 && 일.바꿈 && 워 && 워.거래처)) return;   /* v2.394.0 손으로 사외 업체를 고르면 계약 줄 */   /* v2.197.0 본사 조립 = 사내 — 외주계약 줄 없음 */
        if(일 && 일.본재 && 일.wc === 본사조립워크) return;   /* v2.322.0 현진 구매가공품 본사 재단 = 사내 — 외주계약 줄 없음(재단비 없음) */
        if(워 && 워.구분==='자체생산') return;   /* v2.151.0 1순위 워크센터 자체생산 = 외주계약 대상 아님(영림원 501605 = 사외외주만, 화면별-요령 11-23) */
        const 후 = 외주후보(o.p, 공).filter(z => 일 && z.wc === 일.wc), 뒤 = () => [   /* v2.209.0 우선순위 1 워크센터 외주처 줄만(2·3순위 줄 안 만듦) */
          차수칸(o.p), 공정글(o, 공),
          영(끝 ? '' : `${o.명}_${공}`, '「미등록공정 가져오기」가 넣음' + (끝 ? '' : ' — 중간 공정 = 공정품(재공품)')), 끝 ? 영('', '「미등록공정 가져오기」가 넣음') : 재공번칸(o.p, 공),
          ((k, 내, 어디) => { const v = 저값(o.p, k, 내==='내자' ? 'KRW' : ''); return Object.assign({ v, 편:{ p:o.p, k }, 드롭:1, t:내==='내자' ? `외주품목 내외자구분 내자(${어디}) → KRW` : '통화' }, v ? {} : { 모:`통화 — 외주품목 내외자구분 「${내 || '빈칸'}」(${어디}) · 내자일 때만 KRW` }); })('통화@' + 공, 끝 ? o.내 : 저값(재공번(o.p, 공) || '#' + `${o.명}_${공}`, '재내외', '내자'), 끝 ? '품목등록업로드' : '자재등록(재공품)'), (k => { const v = 저값(o.p, k, '수량'); return Object.assign({ v, 편:{ p:o.p, k }, 드롭:1, t:'정산기준 = 수량' }, v ? {} : { 모:'정산기준' }); })('정산@' + 공), (부가세포함공정(공)
            ? 고른칸(o.p, '부가세@' + 공, '✓', '부가세포함여부 — 가공·조립 단가 = 부가세 포함(고치면 이 품목 값)')   /* v2.390.0 */
            : AMT통합인(공) ? 고른칸(o.p, '부가세@' + 공, '✓', '부가세포함여부 — 에이엠티 그외가공 명세 단가 = VAT포함(고치면 이 품목 값)')   /* v2.361.0 */
            : 고른칸(o.p, '부가세@' + 공, '', '부가세포함여부 — 영림원 501605 체크 칸(새 줄 기본 끔 — 입력자 c2bd154)')),   /* v2.76.0 */
          ((기 => (c => String(c.v ?? '').trim() && Number(String(c.v).replace(/,/g, ''))!==0 ? (파랑(o.p, '단가@' + 공) ? c : Object.assign(c, { 기:기.말 + ' — 고치면 이 품목 값이 됨' })) : Object.assign(c, { 꼭:1, 모:'꼭 채울 칸 — 외주단가 · 0은 안 됨' + (기.말 ? ' · ' + 기.말 : '') }))(Object.assign(글칸(o.p, '단가@' + 공, 기.v, '외주단가'), 공 === '조혼가공통합' && 조혼단가목록(o.p) ? { 드롭:1 } : {}, 기.틀 ? { 꼭:1, 모:기.틀 } : {})))(가공단가기(o, 공)))   /* v2.74.0 기본 = 가공단가관리 단가 · v2.75.0 재단 = 단가 ÷ 원장당 · 조립 = 연결 없음 */, ((c => String(c.v ?? '').trim() ? c : Object.assign(c, { 꼭:1, 모:'꼭 채울 칸 — 적용시작일' }))(((c => 파랑(o.p, '시작@' + 공) ? c : Object.assign(c, { 기:'적용시작일 기본값 20250101 — 고치면 이 품목 값이 됨' }))(글칸(o.p, '시작@' + 공, '20250101', '적용시작일')))))   /* v2.86.0 */,
          AMT통합인(공) && o.모 ? ((c, 자) => { if(!자.손){ c.v = 자.v; if(자.v){ delete c.꼭; delete c.모; c.기 = '자동 — ' + 자.왜 + ' · 고치면 이 제품 값'; } else c.모 = '꼭 채울 칸 — 제품 1개의 AMT 단가 · ' + 자.왜; } return c; })(Object.assign(글칸(o.모, '단가@' + 공, '', '제품 1개의 AMT 단가(VAT포함) — 이 제품 부속 외주단가로 나뉨 · 영림원에는 안 들어감', '제품 1개의 AMT 단가'), AMT명세.length ? { 드롭:1 } : {}), AMT제품단가(o.모)) : ''];   /* v2.363.0 맨 끝 칸 = 보내기 안 함(외주계약 보내기 = 앞 13칸) */
            /* v2.93.0 같은 열쇠 = 후보 줄 모두 같은 값 */
        if(!후.length) 줄.push([o.명, o.p, 사업칸(o.p), 워 && 워.거래처 ? 설(워.거래처, '제품별공정별워크센터등록 우선순위 1 워크센터 「' + 일.wc + '」 의 외주거래처') : (워크센터읽음 ? 꼭 : 모)('', `${워크센터읽음 ? '영림원 필수 외주거래처 — ' : ''}그 공정 워크센터의 외주거래처` + 업체말(o)),   /* v2.86.0 입력폼 워크센터 목록을 받았는데도 비면 빨강 */ ...뒤()]);
        else 후.forEach(() => 줄.push([o.명, o.p, 사업칸(o.p), 외주처칸(o.p, 공, 일), ...뒤()]));   /* v2.64.0 */
        if(AMT통합인(공) && o.모) 줄.slice(처음).forEach(r => 통줄.push({ r, o })); });
      AMT칸막기(통줄);   /* v2.367.0 */
      계약폼맞춤(줄);   /* v2.371.4 */
      return { '': 줄 }; } }
};
/* BOM 필수 칸이 빈 까닭 — BOM등록업로드 표 칠(BOM빈칠) · 소요자재 시트가 같이 씀 */
function BOM모자말(행, k, r, 칸){
  const 번 = 칸 && r ? String(r.v[칸.indexOf('하위품번')] ?? '').trim() : '';
  if(k==='하위품명' || k==='하위품번' || k==='하위규격'){
    if(행==='조립') return '품목등록업로드 그 반제품 품명 · 품번';
    if(행==='재공') return '앞 공정 재공품 — 자재등록(재공품) 탭 품명 · 품번(품번 = 공정 접미사 표)';
    if(k==='하위품명' && 번) return `입력폼 자재 완료 목록에서 「${번}」을 못 찾음 — 입력폼 로그인 · 자재등록 확인`;
    return `품목등록업로드 「${행==='엣지' ? '필름코드' : '합판코드'}」 칸에 넣으면 채워짐(입력폼 자재 완료 목록에서 고름)`; }
  if(k==='소요량(분자)' || k==='소요량(분모)')
    return 행==='조립' ? '품목등록업로드 「소요량」 칸(공정흐름 옆)에 넣으면 채워짐' : 행==='엣지' ? '품목등록업로드 「필름 소요량(M)」 이 비었음' : '재단률을 못 셈 — 품목등록업로드 규격 · 원장 엑셀 결보호';
  if(k==='투입단위') return '품목등록업로드 그 반제품 기준단위';
  return '품목등록업로드에 값 없음';
}
function BOM빈칠(){   /* BOM등록업로드 표 — 필수 칸이 비면 빨강(v2.97.0, 전엔 주황) + 까닭(마우스) */
  const 통 = 받은[BOM시트], t = 시트들.find(x => x.이름===BOM시트); if(!통 || !통.querySelector || !t) return;
  const 칸 = t.칸||[], 필 = 필수칸[BOM시트];
  통.querySelectorAll('tbody tr').forEach(tr => { const 행 = tr.dataset.행; if(!행) return;
    칸.forEach((k, i) => { if(!필.has(k)) return; const td = tr.cells[i]; if(!td) return;
      const 빈 = td.textContent.trim()==='';
      if(빈){ td.classList.remove('모자람'); td.classList.add('꼭'); td.dataset.빈꼭 = '1'; td.title = BOM모자말(행, k, { v:[...tr.cells].map(c => c.textContent) }, 칸); }   /* v2.97.0 영림원 필수 빈칸 = 빨강(흐름 「확인필요」 에 셈) */
      else if(td.dataset.빈꼭){ td.classList.remove('꼭', '모자람'); delete td.dataset.빈꼭; td.removeAttribute('title'); } });
    const hi = 칸.indexOf('하위유무'), td = hi<0 ? null : tr.cells[hi];   /* v2.45.0 조립 줄 하위유무 = 꼭(T 시험: 제품 BOM 은 올린 뒤 표에서 켬 — 11-03) */
    if(td){ const v = td.textContent.trim(), bi = 칸.indexOf('하위품번'), s = bi<0 ? '' : tr.cells[bi].textContent.trim();   /* v2.68.0 자동값 — 빨강 걷음 */
      td.classList.remove('꼭', '모자람');
      if(v) td.title = '자동 — 하위품번 ' + s + (v==='1' ? ' 이 이 BOM 모품목에 있음(하위 BOM 있음)' : ' 이 이 BOM 모품목에 없음(자재)'); } });
}
let 계산탭 = {}, 계산자리 = null;
/* v2.97.0 영림원 필수 칸(머리 빨강)이 비고 주황(모)뿐이면 빨강(꼭)으로 — 화면·흐름 상태만(보내기는 d.짜() 그대로).
   뺌: 영림원이 채우는 칸(영) · 외주계약 외주거래처를 입력폼 워크센터 목록 없이(로그인 없음) 못 셀 때(v2.86 그대로) · 「더하기」 빈 줄(모 없음). */
/* v2.114.0 대조 자료 읽음 — 못 읽음·읽는 중이면 그 자료와 대조하는 칸 = 빨강(통과시키지 않음) */
const 자료읽음 = {
  분류:() => !!(폼분류 || 공개분류), 자재:() => !!(폼자재 || 공개완료자재), 공정흐름:() => !!공정읽음, 공정:() => 공정완료목록 !== null,
  거래처:() => 폼거래처 !== null || 공개거래처.length > 0, 워크센터:() => !!워크센터읽음, 창고:() => !!창고읽음, 부서:() => !!부서읽음,
  업체별단품:() => 단품업체 !== null, 로앤:() => !!로앤읽음, 이룸:() => 이룸읽음, 진아:() => 진아읽음 };   /* v2.222.0 */
const 자료이름 = { 분류:'입력폼 분류', 자재:'입력폼 자재', 공정흐름:'입력폼 공정흐름', 공정:'입력폼 공정', 거래처:'입력폼 거래처', 워크센터:'입력폼 워크센터', 창고:'입력폼 창고', 부서:'입력폼 부서', 업체별단품:'업체별 단품명', 로앤:'로앤 출고내역', 이룸:'이룸 출고내역' };
const 의존칸 = {
  '자재등록(재공품)':{ 대분류:['분류'], 중분류:['분류'], 소분류:['분류'], 자재소분류:['분류'] },
  '품목별공정흐름유형등록':{ 공정흐름유형:['공정흐름'] },
  '제품별공정별소요자재등록':{ 공정흐름유형:['공정흐름'], 워크센터:['워크센터'] },
  '제품별공정별워크센터등록':{ 워크센터:['워크센터'], 외주거래처:['워크센터','거래처'] },
  '외주계약등록':{ 외주거래처:['워크센터','거래처'] },
  '공정별/품목별 워크센터 기본값':{ 공정:['공정'], 워크센터:['워크센터'], 외주거래처:['워크센터','거래처'] },
  '본사창고관리':{ 창고명:['창고'], 현장부서:['부서'], 외주거래처:['거래처'], 위탁거래처:['거래처'] },
  '가공단가관리':{ 공정:['공정'] } };
const 품목의존 = { 공정흐름:['공정흐름'], 합판코드:['자재'], 필름코드:['자재'], 기본구매처:['거래처','업체별단품'], 보링수량:['로앤'], 경첩보링수량:['로앤','이룸'] };
const 못읽음글 = 들 => '입력폼 자료 못 읽음 — ' + 들.map(k => 자료이름[k]).join(' · ');
const 자료모양 = () => Object.keys(자료읽음).map(k => 자료읽음[k]() ? 1 : 0).join('');
/* v2.391.0 값이 있는데 틀린 칸의 까닭('' = 맞음). 빈칸은 전처럼 꼭 규칙이 봄.
   소요량 = 0보다 큰 숫자(쉼표 없이 — 분수() 가 쉼표를 못 읽음) · 외주단가 = 0보다 큰 숫자(천 단위 쉼표 됨) · 가공단가관리 단가 = 0 이상 숫자 · 적용시작일 = 있는 날짜 · 공정차수 = 두 자리 숫자
   재공품 규격 = 반제품 규격(기)이 가로*세로 꼴일 때만 같은 꼴인지 봄. 큰 숫자·소수는 안 막음(기준 없음). 보링수량은 보링칠이 봄.
   칠하고 세기만 함 — 저장 값·보내기 셈은 안 바꿈. 입력폼 대기·진행중·완료로 잠긴 줄은 안 봄 */
const 규격꼴 = v => /^\d+(\.\d+)?(\*\d+(\.\d+)?){1,2}$/.test(v) && v.split('*').every(n => +n > 0);
function 틀린왜(p, k, v, 기){
  k = String(k); v = String(v ?? '').trim(); if(!v) return '';
  if(k.startsWith('투입수량@')) return /^\d+(\.\d+)?$/.test(v) && +v > 0 ? '' : `소요량 「${v}」 — 0보다 큰 숫자만`;
  if(/^(엣지)?단가@/.test(k)){ const 수 = /^(\d+|\d{1,3}(,\d{3})+)(\.\d+)?$/.test(v) ? +v.replace(/,/g, '') : NaN;
    return p === 가공단가 ? (수 >= 0 ? '' : `단가 「${v}」 — 숫자만(마이너스 안 됨)`) : 수 > 0 ? '' : `외주단가 「${v}」 — 0보다 큰 숫자만`; }
  if(k.startsWith('시작@')){ const m = /^(\d{4})(-?)(\d{2})\2(\d{2})$/.exec(v), d = m && new Date(Date.UTC(+m[1], +m[3] - 1, +m[4]));
    return d && d.getUTCMonth() === +m[3] - 1 && d.getUTCDate() === +m[4] ? '' : `적용시작일 「${v}」 — 있는 날짜만(예: 20250101)`; }
  if(k === '공정차수' || k.startsWith('반차@')) return /^\d{2}$/.test(v) ? '' : `공정차수 「${v}」 — 두 자리 숫자만(예: 00)`;
  if(k === '재규격') return !규격꼴(String(기 ?? '').trim()) || 규격꼴(v) ? '' : `규격 「${v}」 — 가로*세로 숫자만(예: ${기})`;
  return '';
}
function 필수빨강(u, 짠){
  const d = 계산시트[u]; if(!d || !짠) return 짠;
  for(const t of Object.keys(d.탭)) for(const r of 짠[t] || []) for(const c of r){ if(!c || typeof c !== 'object' || !c.편 || !c.편.p || c.꼭) continue;
    const 왜 = 틀린왜(c.편.p, c.편.k, c.v, c.규기); if(왜 && !(탭메뉴[u] && 메뉴잠긴번(탭메뉴[u], c.편.p))){ c.꼭 = 1; c.모 = 왜; } }   /* v2.391.0 */
  for(const t of Object.keys(d.탭)){ const 열 = d.탭[t], 칸 = (d.머리||[]).concat(열.칸), 필 = new Set((d.머리필||[]).concat(열.필));
    for(const r of 짠[t] || []) r.forEach((c, i) => { if(!c || typeof c!=='object' || !필.has(칸[i]) || c.꼭 || c.영 || !c.모 || String(c.v ?? '').trim()) return;
      if(u==='외주계약등록' && 칸[i]==='외주거래처' && !워크센터읽음) return;
      c.꼭 = 1; });
    const 의 = 의존칸[u] || {};   /* v2.114.0 */
    const 명못 = ['로앤','이룸'].filter(x => !자료읽음[x]()), 경줄 = r => r.some(c => String((c && typeof c === 'object' ? c.v : c) ?? '').includes('경첩보링'));   /* v2.414.0 경첩보링 업체(문경첩워크)는 명세를 읽은 뒤에만 */
    칸.forEach((k, i) => { const 못0 = (의[k] || []).filter(x => !자료읽음[x]()), 경 = 의[k] && 의[k].includes('워크센터') ? 명못 : []; if(!못0.length && !경.length) return;
      for(const r of 짠[t] || []){ const 못 = 경.length && 경줄(r) ? 못0.concat(경) : 못0; if(!못.length) continue; let c = r[i]; if(c == null) continue; if(typeof c !== 'object') c = r[i] = { v:c };
        if(c.영 || (!String(c.v ?? '').trim() && !c.모 && !c.편)) continue;
        c.꼭 = 1; c.모 = 못읽음글(못); } }); }
  return 짠;
}
function 계산그리기(u){ try{ return 흐름메뉴.includes(u) ? 계산그리기속(u) : 전체로(() => 계산그리기속(u)); } finally{ if(못저장.size) 못칠(); 단가띠칠(); } }   /* v2.288.0 다시 그려도 저장 못 한 칸 빨강 그대로 */   /* v2.224.0 설정 탭 = 두 흐름 같은 값 */
let 통일표못 = false;
function 계산그리기속(u){
  const 속 = document.getElementById('속'), d = 계산시트[u], 셈 = 필수빨강(u, d.짜()), 짠 = u===공소시트 ? 소요폼줄(셈) : 셈;   /* v2.97.0 · v2.396.0 */
  if(!짠){ 속.innerHTML = '<div class="state"><div class="big">읽는 중입니다…</div></div>'; return; }
  const 탭들 = Object.keys(d.탭); if(!탭들.includes(계산탭[u])) 계산탭[u] = 탭들[0];
  const t = 계산탭[u], 열 = d.탭[t], 칸 = (d.머리||[]).concat(열.칸), 필 = new Set((d.머리필||[]).concat(열.필)), 자 = u + '\t' + t;
  const 옛통 = 속.querySelector('.표통[data-계산]'), 옛자리 = 옛통 && 계산자리===자 ? [옛통.scrollLeft, 옛통.scrollTop] : null;
  const 갈래 = [...document.querySelectorAll(`#고름 .chip[data-t][data-u="${CSS.escape(u)}"]`)];   /* v2.84.0 흐름 안 하위 탭이 있으면 표 위 단추 대신 그것 */
  갈래.forEach(b => { b.classList.toggle('on', b.dataset.t===t); b.textContent = `${b.dataset.t} ${(짠[b.dataset.t]||[]).length}`; });
  if(갈래.length) 흐름상태예약();   /* v2.103.0 글을 다시 쓰면 갈래 상태 표시도 다시 */
  const 단추 = 탭들.length>1 && !갈래.length ? '<div class="months">' + 탭들.map(k => `<button class="chip${k===t?' on':''}" data-t="${k}">${k} ${짠[k].length}</button>`).join('') + '</div>' : '';
  const 줄 = 짠[t];
  if(u === '원부자재' && window.통일표 && !통일표못 && 줄.length){   /* v2.378.0 표 통일 첫 표 — Tabulator 원본(통일표.js) · 파일을 못 읽으면 아래 전 표 그대로 */
    let 상 = 속.querySelector(':scope > .통일표통'); if(!상){ 상 = document.createElement('div'); 상.className = '표통 통일표통'; 속.replaceChildren(상); }
    계산자리 = 자;
    const 옛 = (() => { try{ return JSON.parse(localStorage.getItem('영림원품목등록_칸넓이') || '{}') || {}; }catch(e){ return {}; } })();   /* 전 표에서 고친 칸 넓이 이어받기 */
    통일표.그리기(상, { 이름:'영림원품목등록_' + u, 줄:줄.map(r => r.map(칸값)), 옛너비:k => +옛[u + '|0|' + k] || 0,
      칸:칸.map(k => ({ 이름:k, 필:필.has(k), 영:!!(d.영칸 && d.영칸.has(k)), 말:d.영칸 && d.영칸.has(k) ? `영림원 ${d.화} 열` : '' })) })
      .catch(e => { console.warn('통일표', e); 통일표못 = true; if(고른 === u) 계산그리기(u); });
    return; }
  let h = '<table class="dpr-t"><thead><tr>' + 칸.map((k, i) => { const p = 필.has(k);
    const 연 = d.영===true || (d.영==='탭' && i >= (d.머리||[]).length) || (d.영칸 && i >= (d.머리||[]).length && d.영칸.has(k));   /* v2.48.0 영칸 = 그 이름 열만 */   /* v2.44.0 '탭' = 화면 머리 칸 뒤 표 칸만 */
    const t2 = [연 ? `영림원 ${d.화} 열` : '', p ? ((d.필말 && d.필말[k]) || `영림원 필수(${d.필화 || d.화})`) : ''].filter(Boolean).join(' · ');   /* v2.62.0 필말 = 칸별 필수 까닭 */   /* v2.43.0 d.영 = 칸 모두 영림원 열(연두) */
    return `<th class="${(i===0?'dpr-k':'') + (p?' 필수':'') + (연?' 영열':'') + (k==='공정' && u.startsWith('제품별공정별') ? ' 공정열' : '')}"${t2?` title="${t2}"`:''}>${글(k)}</th>`; }).join('') + '</tr></thead><tbody>';   /* v2.120.1 공정열 = 최소 너비 고정 */
  /* v2.52.0 칸 = {v, 편:{p,k}(입력 칸 — 표입력), 드롭, 모, 꼭, 영, 완, t} · 같은 탭·같은 꼴이면 표를 다시 만들지 않고 칸만 고침(고른 칸·민 자리 그대로) */
  const 칸들 = 줄.map(r => r.map((c, i) => { const v = 칸값(c), o = c && typeof c==='object' ? c : {};
    const cls = ((i===0?'dpr-k':'') + (typeof v==='number'?' num':'') + (o.편?' 편':'') + (o.드롭?' 드롭칸':'') + (o.살?' 살구':'') + (o.편 && o.편.p && 파랑(o.편.p, o.편.k)?' 저장값':'') + (o.모?' 모자람':'') + (o.꼭?' 꼭':'') + (o.영?' 영채움':'') + (o.참?' 참고':'') + (o.선?' 묶선':'') + (o.완?' 등완':'') + (o.신?' 신규':'') + (o.분신?' 분류신규':'') + (o.기?' 기본값':'') + (o.밖?' 목록밖':'') + (o.cls?' ' + o.cls:'')).trim();   /* v2.135.0 cls = 덧 class */
    return { v, cls, 말:o.모 || o.영 || o.완 || o.신 || o.기 || o.t || '', p:o.편 ? o.편.p : (o.키 ? o.키.p : ''), k:o.편 ? o.편.k : (o.키 ? o.키.k : ''), rs:o.rs || 0, 숨:!!o.숨 }; }));   /* v2.118.0 rs = 합친 칸 · 숨 = 위 칸에 합쳐짐 */
  const 옛표 = 옛통 && 계산자리===자 && 옛통.querySelector('table');
  const 꼴 = 칸들.map(r => r.map(d => d.숨 ? '-' : (d.rs || 1)).join(',')).join(';');   /* v2.119.3 합친 칸 꼴 */
  if(옛표 && 옛표.tHead.rows[0].cells.length===칸.length && 옛표.tBodies[0].rows.length===칸들.length && (옛표.dataset.꼴 || '') === 꼴){
    const 원r = 원줄(옛표);   /* v2.327.0 정렬된 표 = 칸들 n째 = 원래 n째 줄 */
    칸들.forEach((r, n) => { let j = 0; r.forEach(d => { if(d.숨) return; const td = (window.표기능 ? window.표기능.원칸(원r[n]) : 원r[n].cells)[j++]; if(!td) return;
      for(const x of ['등단','등말','등묶','등후','등후k','등잠','등막','잠말']) delete td.dataset[x];   /* 앞 그림의 잠금 자국 — 잠김칠이 새로 셈 */
      const 편집 = td.classList.contains('편집중'), 고 = [...td.classList].filter(x => /^고름|^표입력/.test(x));
      td.className = [d.cls, ...고, 편집 ? '편집중' : ''].filter(Boolean).join(' ');
      if(d.말) td.title = d.말; else td.removeAttribute('title');
      if(d.k){ td.dataset.p = d.p; td.dataset.k = d.k; } else { delete td.dataset.p; delete td.dataset.k; }
      if(!편집 && td.textContent !== String(d.v ?? '')) td.textContent = d.v ?? ''; }); });
    속.querySelectorAll('.months .chip').forEach(b => { b.textContent = `${b.dataset.t} ${짠[b.dataset.t].length}`; });
    옛표.dataset.탭 = u; 잠김칠(옛표);   /* v2.108.0 · v2.169.0 탭 */
    return;
  }
  for(const r of 칸들) h += '<tr>' + r.map(d => d.숨 ? '' : `<td${d.rs > 1 ? ` rowspan="${d.rs}"` : ''}${d.cls?` class="${d.cls}"`:''}${d.말?` title="${글(d.말)}"`:''}${d.k?` data-p="${글(d.p)}" data-k="${글(d.k)}"`:''}>${글(d.v)}</td>`).join('') + '</tr>';
  h += '</tbody></table>';
  const 옛너 = 옛통 && 계산자리===자 ? 너비읽기(옛통) : null;   /* v2.119.1 */
  속.innerHTML = 단추 + (줄.length ? `<div class="표통" data-계산="1">${h}</div>` : '<div class="state"><div class="big">줄 없음</div></div>');
  if(옛너) 너비지킴(속.querySelector('.표통'), 옛너);
  { const 새t = 속.querySelector('.표통 table'); if(새t) 새t.dataset.꼴 = 꼴; }   /* v2.119.3 */
  계산자리 = 자;
  const 통 = 속.querySelector('.표통'); if(통 && 옛자리){ 통.scrollLeft = 옛자리[0]; 통.scrollTop = 옛자리[1]; }
  const 새표 = 통 && 통.querySelector('table');
  if(새표) 새표.dataset.탭 = u; 잠김칠(새표);   /* v2.108.0 · v2.169.0 탭 */
  if(새표 && window.표입력 && 새표.querySelector('td.편')){ 통.tabIndex = 0;   /* v2.52.0 입력 칸 = 다른 입력 칸과 같은 공용 표입력.js */
    표입력.표(새표, { 이름:u, 열: td => String(td.dataset.k || '').split('@')[0], 칸: td => td.classList.contains('편'), 막음: () => false, 알림: (td, 글자) => 막음알림(td, 글자),
      읽기: td => td.textContent.trim(), 쓰기: 목 => 바꿈(목.map(([td, v]) => ({ p:td.dataset.p, k:td.dataset.k, v }))),
      목록: td => { const k = String(td.dataset.k||''), p = td.dataset.p;
        if(p===제품기본 && k.startsWith('제품@')) return 기본후보('제품').map(x => { const u = 완료업체(x.v); return { ...x, 업:u, 덧:x.덧 || u.join(' · ') }; });   /* v2.182.0 거래처 체크 */   /* v2.123.0 검색 = 영림원품목등록 제품 + 입력폼 품목등록 완료 제품 */
        if(p===자재기본 && k.startsWith('자재@')) return 기본후보('자재').map(x => ({ ...x, 업:완료업체(x.v) }));   /* v2.177.0 업체 체크 */   /* v2.123.0 검색 = 영림원품목등록 합판·필름코드 + 입력폼 자재 완료 */
        if(p===품목고른 && k.startsWith('품목@')){ const 묶번 = c => { const g = 공통번묶(c); return g ? g.번 : c; }, m = +k.slice(3), 고 = new Set(품목고른줄().filter(x => x.m !== m).map(x => 묶번(x.c)));   /* v2.285.0 다른 줄에 고른 품목 뺌 · 자기 줄 값은 둠 */
          return 품목별후보().filter(x => !고.has(x.c)).map(x => { const u = 완료업체(x.c); return { v:x.v, title:x.c, 업:u, 덧:u.join(' · ') }; }); }   /* v2.282.0 품목명 · 품목등록업로드에 있는 것만 */   /* v2.182.0 거래처 체크 */   /* v2.123.0 검색 = 영림원품목등록 품목 + 입력폼 품목등록 완료 */
        if(p===공통자리 && (k.startsWith('중@') || k.startsWith('소@'))){ const g = 공통묶음들().find(x => x.id === k.slice(2)) || {}, 완 = 폼품목분류 || [];   /* v2.193.0 */
          return [...new Set(완.filter(x => x[0] === g.대 && (k[0] === '중' || x[1] === g.중)).map(x => k[0] === '중' ? x[1] : x[2]))].map(v => ({ v })); }
        if(p===공통자리 && (k.startsWith('명@') || k.startsWith('번@'))) return 공통명번후보(k.slice(2)).map(x => k[0] === '명' ? { v:x.명, 덧:[x.번, x.덧].filter(Boolean).join(' · ') } : { v:x.번, 글:x.명, 덧:x.덧 }).filter(x => x.v);   /* v2.198.0 */
        if(p===공통자리 && k.startsWith('#더@')) return 공통더후보(k.slice(3)).map(o => ({ v:o.v, 글:o.글, 덧:o.덧 }));   /* v2.133.0 */
        if(p === 담당자자리 && k.startsWith('상태@')) return 담당자상태.map(v => ({ v }));   /* v2.298.0 */
        if(p === 매칭자리 && k.startsWith('색상구분@')) return 색상구분목록().map(v => ({ v }));   /* v2.300.0 한번 입력된 구분명 */
        if(p === 매칭자리 && !k.startsWith('자재두께@')){ const 종 = k.startsWith('합판코드@') ? '합판' : '필름', c0 = k.slice(k.indexOf('@') + 1), 두 = c0.startsWith(비빅앞) ? '' : 매칭두께(k.split('@')[0], c0);
          return 자재차례(자재목록[종], 두, 종).map(m => ({ v:m.code, 글:m.name, 덧:m.구처 || '', 업:완료업체(m.code), 찾:[m.spec, m.sm] })); }   /* v2.312.0 찾기 = 규격·소분류도 */   /* v2.296.0 자재매칭 = 입력폼 자재 완료(두께 맞는 것 먼저) · v2.304.0 vivic 후보 걷음 */
        if(k === '단가@' + AMT통합) return AMT단가목록(p);   /* v2.361.0 */
        if(k === '단가@조혼가공통합'){ const 목 = 조혼단가목록(p); if(목) return 목.map(x => ({ v:x.v, 글:x.글, 덧:x.덧, title:x.title })); }   /* v2.249.0 */
        { const 공 = k.split('@')[1], pp = String(p || ''), 제 = pp.startsWith(품목번앞) ? pp.slice(품목번앞.length) : pp;   /* v2.197.0 본사 조립 = 창고그룹 본사 */
          if((k.startsWith('wc@') || k.startsWith('wcb@')) && 본사조립(제, 공)) return 본사그룹창고.map(n => { const w = 워크센터목록.find(x => x.이름 === n); return { v:n, 글:w ? w.구분 : '', 덧:w ? '' : '워크센터등록 완료 아님' }; }); }
        if(k.startsWith('wc@') || k.startsWith('wcb@')) return 워크센터목록.map(w => ({ v:w.이름, 글:w.구분, 덧:w.거래처, 업:w.거래처 ? [별명(w.거래처)] : [] }));   /* v2.182.0 거래처 체크 = 외주거래처 */
        if(k.startsWith('창외주@')) return 외주목록.map(x => ({ v:x.code, 글:x.name }));   /* v2.93.0 외주계약 외주거래처 */
        if(k.startsWith('창그룹@')) return 창고그룹목록.map(v => ({ v }));
        if(k.startsWith('창부서@')) return 창고부서목록.map(v => ({ v }));   /* v2.78.0 */
        if(k.startsWith('창위탁@')) return [...거래처이름].sort((a, b) => a.localeCompare(b, 'ko')).map(v => ({ v }));   /* v2.79.0 */   /* v2.76.0 */   /* v2.69.0 입력폼 거래처 완료 외주가공거래처 */
        const 고 = 목록고름(k);   /* v2.55.0 · v2.64.0 */
        if(고) return 고.map(v => ({ v }));
        if(분류키.includes(k)){ const 완 = 분류완료(), 대 = 분류값(p,'분류대').trim(), 중 = 분류표기([대, 분류값(p,'분류중'), ''])[1], 유 = a => [...new Set(a.filter(Boolean))].map(v => ({ v }));   /* v2.54.0 */
          return k==='분류대' ? 유(완.map(x => x[0])) : k==='분류중' ? 유(완.filter(x => x[0]===대).map(x => x[1])) : 유(완.filter(x => x[0]===대 && x[1]===중).map(x => x[2])); }
        return []; },
      목록머리: td => { if(td.dataset.k !== '단가@조혼가공통합') return ''; const r = 조혼원.find(x => x.열쇠 === td.dataset.p); if(!r || !String((r.v || [])[45] ?? '').trim()) return ''; const 명 = String(r.v[0] ?? ''); return '본 품목 · ' + 명.slice(명.lastIndexOf('_') + 1).trim() + ' · ' + String(r.v[2] ?? '').trim(); },
      대신: (td, { 열기, 글쇠 }) => { if(td.dataset.k !== '단가@' + AMT통합 || !(열기 || /[^\d.,\s]/.test(글쇠))) return false;   /* v2.368.0 AMT 제품단가 목록 = 찾기 칸 있는 창(▾ · 글자 치기) · 숫자 = 전처럼 칸에 바로 */
        const p = td.dataset.p, 목 = AMT단가목록(p); if(!목.length) return false; 표입력.창(td, 목, 'AMT단가', v => 바꿈([{ p, k:'단가@' + AMT통합, v }])); return true; },
      기억안씀: td => (td.dataset.p === 공통자리 && /^(명|번)@/.test(String(td.dataset.k || ''))) || (td.dataset.k === '단가@조혼가공통합' && !!조혼단가목록(td.dataset.p)) || td.dataset.k === '단가@' + AMT통합,   /* v2.249.0 조혼단가 드롭 = 파일 후보만 */   /* v2.198.1 공통 품목명·품번 드롭 = 묶인 줄 + 같은 규칙 완료 공통만(표입력.js v13) */
      목록만: td => { const k = String(td.dataset.k||''); return (td.dataset.p === 매칭자리 && !k.startsWith('색상구분@') && !k.startsWith('자재두께@')) || k.startsWith('#더@') || k.startsWith('wc@') || k.startsWith('wcb@') || (td.dataset.p===자재기본 && k.startsWith('자재@')) || (td.dataset.p===제품기본 && k.startsWith('제품@')) || (td.dataset.p===품목고른 && k.startsWith('품목@')) || k.startsWith('창외주@') || k.startsWith('창그룹@') || (!!목록고름(k) && !k.startsWith('정산@')); } }); }
  속.querySelectorAll('.months .chip').forEach(b => b.onclick = () => { 계산탭[u] = b.dataset.t; 계산그리기(u); });
}

/* ── v2.2.0 품목등록업로드 입력 칸 · BOM등록업로드 연동 ──

   · 세 칸은 창고 시트 값(원본 엑셀 값)을 보이지 않고 입력값만 보인다. 입력값 = 창고 `_입력` {값:{품번:{칸:값}}, 고친때} — 품번이 열쇠라 같은 품번 줄은 모두 같은 값.
   · 저장 = 바뀐 칸만 setDoc merge(0.3초 뒤) · 저장된 값 파랑 · 실패 = 맨 위 빨간 띠(보드매입현황 v1.13 과 같음).
   · 연동 = BOM등록업로드 「가공」 줄: 모품목번호 X 의 하위품번이 품목등록업로드 X 줄의 **원래** 합판코드(또는 필름코드)와 같은 줄
     → X 의 입력 합판코드(필름코드)가 있으면 하위품번 = 입력값, 하위품명 = (원래 하위품명이 품번과 같으면) 입력값 / (아니면) 자재명, 하위규격 = 자재 규격(목록에 없으면 원래 값).
     입력값이 빈칸이면 원래 BOM 값 그대로(임시). 원래 필름 줄이 없는 반제품(합판 줄만)에 필름코드를 넣어도 BOM 줄은 생기지 않는다(임시). */
const 편칸 = ['품목설명','합판코드','필름코드','투입수량','기본구매처'], 고를칸 = { 합판코드:'합판', 필름코드:'필름', 기본구매처:'외주', 공정흐름:'공정', 엣지W:'엣지수', 엣지D:'엣지수', 결보호:'결보호' };   /* v2.110.0 */
const 결보호값 = ['O','X'];
/* v2.6.0 공정흐름 — 품명 앞 덧칸(영림원 시트 칸 아님, 창고 시트에도 없음). 목록 안 값만 들어감. v2.11.0 BOM 가공 줄 공정 = 이 흐름(BOM공정칠)
   v2.22.0 목록 = 입력폼 공정흐름 완료(공정목록받기) — 코드 속 목록·화면 전용 _공정목록·추가/삭제 창 없음. 공정읽음 전엔 목록 밖 빨강 안 칠함 */
let 공정목록 = [], 공정읽음 = false;
/* v2.3.0 반제품만 입력 — 제품 줄의 이 칸은 td.막음(경고만). 투입수량 열쇠 = 「투입수량@모품목」(BOM 조립 줄 짝) */
const 반제품칸 = new Set(['합판코드','필름코드','투입수량','기본구매처']);
/* v2.27.0 공정흐름 앞 덧칸 「보드두께」·「엣지두께」(반제품만, 글자 그대로) — 합판·필름 드롭 차례의 단서 */
const 두께칸 = ['보드두께','엣지두께'], 두께짝 = { 합판:'보드두께', 필름:'엣지두께' };
/* v2.40.0 품명 옆 덧칸 엣지W·엣지D — 반제품이고 보이는 공정흐름(BOM흐름 = 사람 값, 없으면 자동)의 공정에 「엣지」 가 든 줄만 입력(0·1·2) */
const 엣지칸 = ['엣지W','엣지D'], 엣지수 = ['0','1','2'];
const 엣지관련칸 = ['엣지두께','엣지W','엣지D','필름코드'];   /* v2.157.0 공정흐름에 엣지 없으면 막는 칸(한 규칙) */
/* v2.361.0
   부속(반제품) = 조혼가공통합과 같음(그 한 공정 밑 원장 합판 + 엣지필름 · 합판코드 꼭 · 엣지 칸 열림 · 보링수량 막음) · 외주단가만 다름 = v2.363.0 제품 단가 하나를 부속 줄에 나눔(가공단가관리 안 씀)
   단가 드롭 = 에이엠티 그외가공 명세(제품 단위, VAT포함) — 이름 닮은 줄 먼저 · 자동으로 넣지 않음 · 워크센터 처음 값 = AMT */
function 엣지있음(p){ const f = BOM흐름(p);
  if(통합흐름(f.v)){ const j = 조혼값.get(p); if(j && '조혼엣지' in j) return j.조혼엣지 === '있음'; if(AMT통합인(f.v)) return !통합무엣(p); }   /* v2.159.4 조혼생산제품정보 줄 + 흐름 조혼가공통합 = 엑셀 엣지면 기준(그 메뉴가 보냄) */
  return !!f.v && 흐름공정(f.v).공들.some(x => x.includes('엣지')); }
/* v2.234.0 — 조혼 구역 반제품 줄 엣지W·D = 늘 입력(공정흐름·엣지면·부속 막음 없음)
   저장 = 조혼생산제품정보 _입력.값[줄키] (그 메뉴 손 값과 같은 자리 · 같은 묶음 모든 벌 같이) + _보내기 그 줄 값 바로 고침(그 메뉴가 안 열려 있어도 두 화면 같음) · 빈칸 = 엣지면 규칙 값
   v2.237.0 — 엣지W·D 연결을 조혼 구역 모든 입력 칸으로 넓힘:
   · 조혼칸 = 반제품 보드두께·엣지두께·보링수량·공정흐름·소요량(투입수량@모품목 → 조혼 「소요량」)·엣지W·엣지D·결보호·합판코드·필름코드·기본구매처·품목설명 / 제품 품목설명
   · 손으로 고침 = 조혼 _입력.값[줄키][칸](같은 묶음 모든 벌) + _보내기 그 줄키 줄 바로 고침 · 화면 값 = 조혼 값(이 페이지 _입력 옛 손 값 안 봄 — 옛 값은 조혼맞춤 이 조혼으로 한 번 옮기고 비움)
   · 색 칸(보드두께·엣지두께·합판코드·필름코드) = 벌(단품)마다 색이 달라서 조혼 _입력.값[줄키]['칸@단품코드'] (그 벌만 — 손 고침·색상 자동 값·옛 값 모두) · _보내기 값 「벌@칸」 · 지우면 그 벌 값 지움(그 줄키 공통 값으로)
     (옛 이 페이지 손 합판코드가 같은 줄키 벌마다 달랐음 — 예 b27 ivc·bkc — 그래서 공통 자리에 안 넣음)
   · 엣지 없는 줄(조혼엣지 빈칸) 엣지두께·필름코드 = 색 자동 안 옮김(그 메뉴가 막는 칸) · 영림원 등록 완료(잠긴) 품번 = 안 고침 */
const 조혼반 = p => { if(!조혼값.has(p)) return false; const i = 품목칸 ? 품목칸.indexOf('품목자산분류') : -1, r = 조혼원.find(x => x.열쇠 === p); return !!r && i >= 0 && String((r.v || [])[i] ?? '').trim() === '반제품'; };
const 조혼제 = p => { if(!조혼값.has(p)) return false; const i = 품목칸 ? 품목칸.indexOf('품목자산분류') : -1, r = 조혼원.find(x => x.열쇠 === p); return !!r && i >= 0 && String((r.v || [])[i] ?? '').trim() === '제품'; };
const 조혼엣지칸 = (p, k) => 엣지칸.includes(k) && 조혼반(p) && !백재단(p);
const 조혼덧 = ['보드두께','엣지두께','보링수량','공정흐름','엣지W','엣지D','결보호'], 조혼칸목 = 조혼덧.concat(['합판코드','필름코드','기본구매처','품목설명']), 조혼벌칸 = [...색칸, '결보호'];   /* v2.425.4 결보호 = 제품마다(자작 O · 화이트 X) */
const 조혼키 = k => String(k).startsWith('투입수량@') ? '소요량' : k;   /* 조혼 _입력 칸 이름 */
const 조혼칸 = (p, k) => { k = String(k); if(조혼반(p)) return 조혼칸목.includes(k) || k.startsWith('투입수량@'); return k === '품목설명' && 조혼제(p); };
const 조혼모 = r => { const i = 품목칸 ? 품목칸.indexOf('모품목(상위 품번)') : -1; return i < 0 ? '' : String((r.v || [])[i] ?? '').trim(); };
const 조혼줄키 = r => { const j = r.값 || {}; if(j.조혼줄키) return j.조혼줄키;   /* 옛 _보내기 = 행 「조혼:시트:묶음행:단품코드:줄행(R|L)」 에서 읽음 */
  const a = String(r.행 || '').replace(/^조혼:/, '').split(':'); if(a.length < 4) return ''; const m = /^(\d+)([LR])?$/.exec(a[a.length - 1]); if(!m) return '';
  return a.slice(0, -3).join(':') + '\t' + m[1] + (m[2] ? '\t' + m[2] : ''); };
let 조혼도는 = 0;   /* v2.381.0 아직 안 끝난 조혼 저장 수 */
let 조혼입력 = null;   /* v2.237.0 조혼 _입력(손 값 — 공통·벌 값 셈) */
function 조혼쓰기(목){   /* 목 = [{p, k, v, 벌?}] — 벌 = 그 벌만(색 칸은 늘 벌) */
  const { doc, setDoc, deleteField, runTransaction } = window.fbRead, 자리 = ['artifacts','vivivic-4b7ef','public','data','발주역입력_조혼생산제품정보'], 넣 = {}, 베낌 = 줄 => 줄.map(r => Object.assign({}, r, { 값:Object.assign({}, r.값 || {}), v:(r.v || []).slice() })), 새줄 = 베낌(조혼원);
  const 손 = Object.assign({}, (조혼입력 && 조혼입력.값) || {}), 투i = 품목칸 ? 품목칸.indexOf('투입수량') : -1;
  const 놓 = (키, k, v) => { (넣[키] = 넣[키] || {})[k] = v ? v : deleteField(); 손[키] = Object.assign({}, 손[키] || {}); if(v) 손[키][k] = v; else delete 손[키][k]; };
  const 줄값 = (r, k, v) => { if(k === '소요량'){ const t = '투입수량@' + 조혼모(r); r.값[t] = v; if(투i >= 0) r.v[투i] = v; } else r.값[k] = v; };
  const 공값 = (r, k) => { const s = (손[조혼줄키(r)] || {})[k]; if(s != null && s !== '') return { v:String(s), 손:true };   /* 그 줄키 공통 값(손 → 규칙) */
    return { v:조혼덧.includes(k) || k === '소요량' ? String(r.값['규칙@' + k] ?? '') : '', 손:false }; };
  const 고침 = 새줄 => {   /* v2.335.0 고침 = 줄 목록에 이번 고침만 얹음(이 창 줄 · 저장 때 창고 최신 줄에 다시) */
  for(let x of 목){ const v = String(x.v ?? '').trim(), k = 조혼키(x.k), 들 = 새줄.filter(r => r.열쇠 === x.p); if(!들.length) continue; x = Object.assign({}, x, { 벌:x.벌 || 조혼벌칸.includes(k) });
    if(조혼제(x.p)){ 놓(x.p, k, v); for(const r of 들){ if(v) r.값[k] = v; else delete r.값[k]; } continue; }   /* 제품 품목설명 = _입력.값[단품코드] */
    if(x.벌){ for(const r of 들){ const 키 = 조혼줄키(r), c = 조혼모(r); if(!키 || !c) continue; 놓(키, k + '@' + c, v);
        if(x.자동 && v) 놓(키, '자동@' + k + '@' + c, '1'); else if((손[키] || {})['자동@' + k + '@' + c] != null) 놓(키, '자동@' + k + '@' + c, '');   /* v2.244.0 자동 맞추기 값 = 자동@(손@·벌@ 아님 · 파랑·저장값 아님) */
        if(v && x.자동){ 줄값(r, k, v); r.값['자동@' + k] = '1'; delete r.값['벌@' + k]; delete r.값['손@' + k]; continue; } delete r.값['자동@' + k];
        if(v){ 줄값(r, k, v); r.값['벌@' + k] = '1'; r.값['손@' + k] = '1'; } else { const g = 공값(r, k); delete r.값['벌@' + k]; if(g.v || 조혼덧.includes(k)) 줄값(r, k, g.v); else delete r.값[k]; if(g.손) r.값['손@' + k] = '1'; else delete r.값['손@' + k]; } }
      continue; }
    const 키들 = new Set(들.map(조혼줄키).filter(Boolean));
    for(const 키 of 키들) 놓(키, k, v);   /* 손 값 = 그 묶음 모든 벌 */
    for(const r of 새줄) if(키들.has(조혼줄키(r))){ const g = 공값(r, k); delete r.값['벌@' + k]; if(g.v || 조혼덧.includes(k) || k === '소요량') 줄값(r, k, g.v); else delete r.값[k]; if(g.손) r.값['손@' + k] = '1'; else delete r.값['손@' + k]; } }
  }; 고침(새줄);
  if(!Object.keys(넣).length) return Promise.resolve(true);
  /* v2.381.0 저장 실패 = 그 칸 빨강 · 맨 위 빨간 띠 · 창 닫을 때 경고(다른 칸과 같게) · 돌려줌 = 저장됐나 */
  const 손칸 = 목.filter(x => !x.자동).map(x => 열쇠(x.p, x.k)), 때 = new Date().toISOString(), 못 = e => { 조혼도는--; const 왜 = (e && (e.code || e.message)) || ''; for(const x of 손칸) 못저장.set(x, '저장 못 함 — ' + 왜); 못칠(); 폼상태('저장하지 못했습니다 ' + 왜, true);
    if(손칸.length) 큰알림('⚠ 저장하지 못했습니다 — 새로고침하지 마십시오. 인터넷을 확인하고 빨간 칸을 다시 고치면 다시 저장합니다. ' + 왜); return false; };
  조혼도는++;
  조혼입력 = Object.assign({}, 조혼입력 || {}, { 값:손 }); 조혼원 = 새줄; 조혼값 = new Map(새줄.map(r => [r.열쇠, r.값 || {}])); 캐시비움(); try{ 칸칠(); 연동칠(); }catch(e){}
  /* v2.335.0 _보내기 = 통째로 안 덮음 — 창고 최신 줄을 읽어 이번 고침만 얹어 씀(다른 창이 고친 줄 지킴 · 다른 칸 그대로) */
  return setDoc(doc(window.db, ...자리, '_입력'), { 값:넣, 고친때:때 }, { merge:true }).then(() => runTransaction(window.db, async 한 => { const 곳 = doc(window.db, ...자리, '_보내기'), d = await 한.get(곳), 옛 = d.exists() ? d.data() : {};
    let 줄 = 새줄; if(Array.isArray(옛.줄)){ 줄 = 베낌(옛.줄); 고침(줄); } 한.set(곳, Object.assign({}, 옛, { 줄, 고친때:때 })); })).then(() => { 조혼도는--; for(const x of 손칸) 못저장.delete(x); 못칠(); if(!못저장.size) 큰알림(null); 폼상태(''); return true; }, 못);
}
/* v2.237.0 조혼맞춤 — 색상 자동 값(벌마다)·이 페이지 옛 손 값을 조혼생산제품정보로 옮김(다를 때만 · 같으면 안 씀) · 조혼 _보내기·_입력·색설정·이 페이지 _입력·색상 고침 뒤 0.6초 */
let 조혼맞춤틀 = 0;
function 조혼맞춤예약(){ if(작업쪽) return; clearTimeout(조혼맞춤틀); 조혼맞춤틀 = setTimeout(() => { try{ 조혼맞춤(); }catch(e){ console.warn('조혼맞춤', e); } }, 600); }
function 조혼맞춤(){
  if(!조혼원.length || !품목칸 || !색설정.목록 || 입력새 === null || !조혼입력 || !공꼬리.size || !window.fbRead || !window.fbRead.setDoc) return;
  if(!(window.폼로그인 && 폼상태쓸만() && Object.values(보내기들).every(b => b.준비()) && !등록잠금틀 && !저장도는())){ 조혼맞춤틀 = setTimeout(조혼맞춤예약, 1500); return; }   /* v2.426.0 등록 완료·입력 중 줄을 다 알기 전에는 안 씀(기다렸다 다시) */
  const 목 = [], 본 = new Set(), 옛 = [], 손 = 조혼입력.값 || {};
  for(const r of 조혼원){ const p = r.열쇠; if(!p || String(p).startsWith('#') || !조혼반(p) || 등록잠긴번(p)) continue; const 키 = 조혼줄키(r), c = 조혼모(r); if(!키) continue;
    for(const k of 조혼칸목.concat(['투입수량@' + c])){ const o = (입력[p] || {})[k]; if(o == null || String(o).trim() === '' || 더럽.has(열쇠(p, k))) continue;   /* 옛 손 값 → 조혼 */
      옛.push([p, k]); if(!본.has(p + '\t' + k)){ 본.add(p + '\t' + k); if(!(색칸.has(k) && 색값(p, k) && !색값(p, k).보드)) 목.push({ p, k, v:String(o).trim() }); } }
    for(const k of 색칸){ if(본.has(p + '\t#' + k)) continue; if((k === '엣지두께' || k === '필름코드') && (r.값 || {}).조혼엣지 !== '있음') continue;
      const 색0 = 색값(p, k), 색 = 색0 && !색0.보드 ? 색0 : null, 벌 = (손[키] || {})[k + '@' + c]   /* v2.246.0 보드엣지(엣지 색 = 보드 색)는 조혼 손 칸에 옮겨 쓰지 않음 */, 자 = String((손[키] || {})['자동@' + k + '@' + c] ?? '') === '1';
      if(색 && (String(벌 ?? (r.값 || {})[k] ?? '') !== 색.v || (벌 != null && !자))){ 본.add(p + '\t#' + k); 목.push({ p, k, v:색.v, 벌:true, 자동:true }); } } }   /* 지금 보이는 값과 다를 때 · v2.244.0 벌 값이 있는데 자동@ 표시 없을 때(같은 값 + 표시만 · 벌 값 없는 칸은 안 씀) */
  const 씀 = 목.length ? 조혼쓰기(목) : Promise.resolve(true);
  if(옛.length) 씀.then(됨 => { if(!됨) return; for(const [p, k] of 옛) if(!더럽.has(열쇠(p, k))) 더럽.set(열쇠(p, k), ''); 캐시비움(); clearTimeout(저장틀); 저장틀 = setTimeout(저장, 300); });   /* v2.381.0 조혼에 저장된 뒤에만 옛 손 값을 지움 */
}
const 엣지막글 = 반 => 반 ? '공정흐름에 엣지 없음' : '제품 — 반제품만 입력됩니다';
const NC막말 = k => '공정흐름 NC멤브레인 — ' + k + ' 입력 막음', NC흐름 = p => 접미열쇠(BOM흐름(p).v)==='nc멤브레인', NC막글 = NC막말('결보호');   /* v2.156.0 */
/* v2.268.0 공정흐름 NC멤브레인 반제품 = 합판코드·필름코드 입력 막음(값은 그대로 보임·보냄 · 원장 = 진아산업 단가표) · 잠긴 줄 = 잠김 표시 그대로 */
const NC자재막 = (p, k) => (k === '합판코드' || k === '필름코드') && NC흐름(p) && !자리잠김왜(p, k);
function 엣지td(p, 반, k){
  return 반 ? `<td class="편 num 드롭칸" data-k="${k}" data-반="1">${글(값(p,k))}</td>`   /* v2.157.0 엣지 막음 = 엣지칠 */
    : `<td class="막음 엣지막" data-k="${k}" data-반="0" data-알림="${엣지막글(false)}" title="${엣지막글(false)}"></td>`;
}
/* v2.41.0 필름 소요량(M) = ((규격 첫 숫자+40)×엣지W + (둘째 숫자+40)×엣지D)/1000 — 엣지 칸 켜진 반제품만 · W·D 하나만 있으면 빈 쪽 0 · 화면만(저장 없음) */
function 필름셈(규, W, D){
  const n = String(규||'').match(/\d+(?:\.\d+)?/g);
  if(!n || n.length<2) return { 못:`규격 「${String(규||'').trim()}」에서 숫자 둘을 못 찾음` };
  const v = ((+n[0] + 40) * (+W || 0) + (+n[1] + 40) * (+D || 0)) / 1000;
  return { v:String(Math.round(v * 1000) / 1000), 근거:`((${n[0]}+40)×${W||0} + (${n[1]}+40)×${D||0}) ÷ 1000` };
}
function 필름값(p, 규){   /* v2.42.0 화면 칸과 같은 값(빈칸 = '') — BOM 엣지 줄 분자 */
  const W = 값(p,'엣지W').trim(), D = 값(p,'엣지D').trim();
  if(!(W || D) || !엣지있음(p)) return '';
  const 셈 = 필름셈(규, W, D); return 셈.못 ? '' : 셈.v;
}
/* v2.395.0 현진 엣지(ed-현진-…) 소요량 분모 = 1.2M 폭 한 장에서 나오는 띠 수
   처음 값 = ⌊(1200 − 30 − 30 + 5) ÷ (규격 끝 숫자(띠 폭 mm) + 5)⌋(18 = 49 · 21 = 44) · 가공단가관리 엣지 아래 자재별 줄에서 고침 · 다른 업체 엣지 = 1 · 못 정하면 null(빨강) */
const 원단엣지 = c => /^ed-현진-/.test(String(c ?? ''));
const 띠수기본 = 규 => { const m = /\/\s*(\d+(?:\.\d+)?)\s*$/.exec(String(규 ?? '')); return m && +m[1] ? String(Math.floor((1200 - 30 - 30 + 5) / (+m[1] + 5))) : ''; };
function 엣지분모(c, 규){ if(!원단엣지(c)) return 1; const n = Number(저값(가공단가, '띠수@' + c, 띠수기본(규))); return n > 0 && Number.isInteger(n) ? n : null; }
function 합판칠(){   /* v2.51.0 공정흐름에 「재단」·「재공품재단」 이 있는 반제품 = 합판코드(원장 · 구매+가공 재공품) 꼭 — 비면 빨강(td.꼭) */
  const 통 = 받은[품목시트]; if(!통 || !통.querySelector) return;
  통.querySelectorAll('td.편[data-k="합판코드"]').forEach(td => {
    if(td.classList.contains('편집중')) return;
    const p = td.parentNode.dataset.p, f = BOM흐름(p), 공들 = 흐름공정(f.v).공들, 공 = 공들.find(x => x==='재단' || x==='재공품재단') || (통합흐름(f.v) ? String(f.v).trim() : undefined);   /* v2.240.0 가공만들기 원장 줄 조건과 같게: 조혼가공통합 흐름도 원장(합판코드) 꼭 */
    const 빈 = !!공 && !값(p,'합판코드').trim();
    const 코 = 값(p,'합판코드').trim(), 두 = 값(p,'보드두께').trim(), m = 코 && 두 ? 자재목록.합판.find(x => x.code===코) : null, 안맞 = !!m && !두께맞음(m, 두, '합판');   /* v2.144.0 들어 있는 합판코드가 보드두께와 안 맞음 = 빨강(값은 그대로) */
    td.classList.toggle('꼭', 빈 || 안맞);
    if(빈) td.title = `공정흐름 「${f.v}」 의 「${공}」 에 들어갈 ${공==='재단' || 통합흐름(공) ? '원장 합판' : '구매+가공 원장(원자재)'} — 드롭에서 고르면 BOM 줄이 생김`;
    else if(안맞) td.title = `합판코드 두께 다름 — ${코}(소분류 ${m.sm || '빈칸'})는 보드두께 ${두} 와 안 맞음`;
    else if(td.title.startsWith('공정흐름 「') || td.title.startsWith('합판코드 두께 다름')) td.removeAttribute('title');
  });
}
function 필름칠(){
  const 통 = 받은[품목시트]; if(!통 || !통.querySelector) return;
  통.querySelectorAll('td[data-k="필름소요"]').forEach(td => {
    const p = td.parentNode.dataset.p, W = 값(p,'엣지W').trim(), D = 값(p,'엣지D').trim();
    const 켬 = td.dataset.반==='1' && 엣지있음(p), 셈 = 켬 ? 필름셈(td.dataset.규, W, D) : null;
    const 못 = !!(셈 && 셈.못), 글자 = 셈 && !못 && (W || D) ? 셈.v : '';
    글넣기(td, 글자); td.classList.toggle('필름못', 못);
    if(못) td.title = 셈.못; else if(글자) td.title = 셈.근거; else td.removeAttribute('title');
  });
  잠김칠(받은[품목시트]);   /* v2.108.1 */
}
/* v2.90.0 보링수량 = 로앤 출고내역 보링규격(화면 값) — 짝 = ① 그 반제품 모품목(상위 품번) = 로앤 「단품 추가」 로 고른 단품코드(발주역입력_로앤_단품)인 로앤 제품명
   ② 로앤 품목명(첫 사이즈 앞 글자)에 매칭된 부속명(발주역입력_로앤_품목명/_전체 — 나뉘면 위·아래, 부속명이 없으면 로앤 화면 글자 = 나눈이름·품목명) = 이 줄 품명 마지막 「_」 뒤
   ③ 로앤 품목 사이즈(숫자*숫자) ↔ 이 줄 규격 — 두 숫자가 2mm 안(돌려도 됨). 규격·사이즈를 못 읽으면 사이즈는 안 봄.
   값 하나 = 그 값 · 여럿 = 가장 많은 값 + 주황 · 없음 = 빈칸(공정흐름에 보링이 있으면 빨강 바탕). 자동 값은 저장 안 함(옅은 글자) · 사람이 넣은 값(파랑) 먼저. 이유 = 마우스. */
let 로앤대표 = new Map(), 로앤달 = {}, 로앤단품 = {}, 로앤부속 = null, 로앤옛 = null, 로앤읽음 = false, 로앤제들 = new Map(), 로앤다시 = null, 시트부속캐 = null;   /* v2.297.0 로앤제들 = 단품코드 → 그 단품을 고른 로앤 제품명들 */
let 이룸달 = {}, 이룸제들 = new Map(), 이룸부속 = null, 이룸읽음 = false, 로앤따 = null, 이룸따 = null, 명세틀 = 0, 명세돈 = { 이룸:{}, 로앤:{} };   /* v2.401.0 */
const 고른단품들 = x => { const 뺀 = new Set((Array.isArray(x.뺀단품들) ? x.뺀단품들 : []).map(c => String(c).toLowerCase()));   /* 자동단품(단품자동.js v29)도 — 사람이 뺀 것(뺀단품들) 빼고 */
  return [...new Set([...(Array.isArray(x.단품들) ? x.단품들 : x.단품코드 ? [x] : []), ...(x.자동단품 ? [x.자동단품] : []).filter(z => !뺀.has(String(z && z.단품코드 || '').toLowerCase()))].map(z => String(z && z.단품코드 || '').trim()).filter(Boolean))]; };
function 명세바뀜(){ 보링찾기캐시.clear(); 셈기억.clear(); if(!받음끝 || 명세틀) return; 명세틀 = setTimeout(() => { 명세틀 = 0; 보링칠(); 다시칠예약(); 흐름상태예약(); }, 300); }
function 로앤구독(){
  const { doc, collection, onSnapshot } = window.fbRead, 자리 = ['artifacts','vivivic-4b7ef','public','data'];
  let 달됨 = false, 단됨 = false, 부됨 = false, 옛됨 = false;
  const 다 = 로앤다시 = () => { 로앤읽음 = 달됨 && 단됨 && 부됨 && 옛됨 && 품목칸 !== null && 품목조각.every(x => x);   /* v2.333.0 시트 부속(시트부속)도 다 온 뒤 */ 보링찾기캐시.clear(); 보링칠(); 기본꼭칠();   /* v2.106.1 */ try{ if(계산시트[고른]) 계산그리기(고른); }catch(e){} try{ 흐름상태예약(); }catch(e){} try{ 모두보내기(); }catch(e){} };   /* v2.91.0 외주계약 보링 단가 따라감 */
  onSnapshot(collection(window.db, ...자리, '발주역입력_로앤'), q => { 로앤달 = {}; q.docs.forEach(d => { if(!d.id.startsWith('_')) 로앤달[d.id] = d.data(); }); 달됨 = true; 다(); }, () => {});
  onSnapshot(collection(window.db, ...자리, '발주역입력_로앤_단품'), q => { 로앤단품 = {}; q.docs.forEach(d => { const x = d.data() || {}, 제 = String(x.제품명 || d.id).trim();
    로앤단품[제] = 고른단품들(x); });
    로앤대표 = new Map(); q.docs.forEach(d => { const x = d.data() || {}, 제 = String(x.제품명 || d.id).trim(); for(const c of Array.isArray(x.대표단품들) ? x.대표단품들 : []) 로앤대표.set(String(c).toLowerCase(), 제); });   /* v2.338.0 단품 → 대표 로앤 제품명 */
    로앤제들 = new Map(); for(const [제, cs] of Object.entries(로앤단품)) for(const c of cs){ if(!로앤제들.has(c)) 로앤제들.set(c, new Set()); 로앤제들.get(c).add(제); }   /* v2.297.0 */
    단됨 = true; 다(); }, () => {});
  onSnapshot(doc(window.db, ...자리, '발주역입력_로앤_품목명', '_전체'), d => { 로앤부속 = d.exists() ? d.data() : {}; if(이룸따) 이룸따._넣기('로앤', 로앤부속); 부됨 = true; 다(); }, () => {});
  /* v2.401.0 이룸 명세(엣지W·D 빈칸 채움) · 부속따름(같은 제품명·품목명·사이즈 줄의 부속명 — 로앤·이룸 화면과 같은 규칙) */
  { let 달 = false, 단 = false, 부 = false, 돈 = false; const 이 = () => { 이룸읽음 = 달 && 단 && 부 && 돈; 명세바뀜(); };
    Promise.all(['이룸', '로앤'].map(async n => { 명세돈[n] = Object.fromEntries(await 담당자자료.모음(n)); })).catch(() => {}).then(() => { 돈 = true; 보링찾기캐시.clear(); 이(); });   /* v2.408.1 명세 단가 = 담당자 전용 칸(열린 자리는 빈칸) */
    onSnapshot(collection(window.db, ...자리, '발주역입력_이룸'), q => { 이룸달 = {}; q.docs.forEach(d => { if(!d.id.startsWith('_')) 이룸달[d.id] = d.data(); }); 달 = true; 이(); }, () => {});
    onSnapshot(collection(window.db, ...자리, '발주역입력_이룸_단품'), q => { 이룸제들 = new Map(); q.docs.forEach(d => { const x = d.data() || {}, 제 = String(x.제품명 || d.id).trim(); for(const c of 고른단품들(x)){ if(!이룸제들.has(c)) 이룸제들.set(c, new Set()); 이룸제들.get(c).add(제); } }); 단 = true; 이(); }, () => {});
    onSnapshot(doc(window.db, ...자리, '발주역입력_이룸_품목명', '_전체'), d => { 이룸부속 = d.exists() ? d.data() : {}; if(로앤따) 로앤따._넣기('이룸', 이룸부속); 부 = true; 이(); }, () => {});
    if(window.부속따름){ 로앤따 = 부속따름.만들기({ 쪽:'로앤' }); 이룸따 = 부속따름.만들기({ 쪽:'이룸' });
      let 재값 = null, 재줄 = null; const 재 = () => { if(!재값 || !재줄) return; 로앤따._넣기('재단', 재값, 재줄); 이룸따._넣기('재단', 재값, 재줄); 명세바뀜(); };
      onSnapshot(doc(window.db, ...자리, '발주역입력_재단_품목명', '_전체'), d => { 재값 = d.exists() ? d.data() : {}; 재(); }, () => {});
      onSnapshot(collection(window.db, ...자리, '발주역입력_재단'), q => { 재줄 = q.docs.filter(d => !d.id.startsWith('_')).flatMap(d => 부속따름.재단줄(d.data() || {})); 재(); }, () => {}); } }
  onSnapshot(doc(window.db, ...자리, '발주역입력_로앤_품목명', '_옛잠김'), d => { 로앤옛 = d.exists() ? d.data() : {}; 옛됨 = true; 다(); }, () => {});   /* v2.334.0 12-16 비우기 전 사본(쓰지 않고 읽기만) — 진행중·완료 품번의 보링수량이 안 바뀌게 */
}
const 로앤품목명 = s => { s = String(s ?? ''); const m = s.match(/\d+(?:\.\d+)?\s*\*\s*\d/); return (m ? s.slice(0, m.index) : s).trim(); };   /* 로앤.html 품목명 */
const 두수 = s => { const m = String(s ?? '').match(/(\d+(?:\.\d+)?)\s*\*\s*(\d+(?:\.\d+)?)/); return m ? [+m[1], +m[2]] : null; };
/* v2.333.0 고른 단품의 테스트서버용 부속(품번 있는 반제품 — 단품자동.js 테셈과 같은 줄) : 단품코드(소문자) → [{부, 규}] */
function 시트부속(c){
  if(!시트부속캐){ 시트부속캐 = new Map(); const I = k => 품목칸.indexOf(k), ai = I('품목자산분류'), pi = I('품번'), ni = I('품명'), gi = I('규격'), mi = I('모품목(상위 품번)'), 트 = (r, i) => i < 0 ? '' : String(r.v[i] ?? '').trim();
    for(const r of [].concat(...품목원.filter(Boolean))){ if(트(r, ai) !== '반제품' || !트(r, pi)) continue; const n = 트(r, ni), j = n.lastIndexOf('_'), 부 = j >= 0 ? n.slice(j+1).trim() : '', 규 = 두수(트(r, gi)); if(!부 || !규) continue;
      const k = 트(r, mi).toLowerCase(); (시트부속캐.get(k) || 시트부속캐.set(k, []).get(k)).push({ 부, 규 }); } }
  return 시트부속캐.get(String(c).toLowerCase()) || [];
}
function 로앤보이는(m, 제, 품글, 옛){   /* 로앤 월별 명세 품목명 칸(부속명통일 월품목칸)과 같은 글자 — 규칙 = 출고줄.js */
  const 나눈 = { '상지판':['상판','지판'] }[m] || [m + 'R', m + 'L'];   /* 부속명통일 나눈이름 */
  if(!옛){ const x = 출고줄.셈(로앤부속, String(제 ?? ''), m, 출고줄.사정(품글), (로앤단품[제] || []).flatMap(시트부속)), 이름 = x.나 ? 나눈 : [m]; return x.들.map((y, i) => y.v || 이름[i]); }
  /* 잠긴 품번 = 12-16 전 규칙 그대로(사본 로앤옛: 줄부속 → 줄자동 → 제부속 · 줄분할) */
  const 부 = 로앤옛.제부속 || {}, 줄 = 로앤옛.줄부속 || {}, 자 = 로앤옛.줄자동 || {}, 줄분 = 로앤옛.줄분할 || {}, 사 = 출고줄.사정(품글), 단 = 제 ? [...((로앤옛.단품 || {})[제] || []), '제품:' + 제] : [];
  const 찾 = 반 => { const 열 = c => [c, m, 사].join('\t') + (반 ? '\t' + 반 : ''); for(const c of 단) if(줄[열(c)] != null) return String(줄[열(c)]); for(const c of 단) if(자[열(c)]) return String(자[열(c)]); return 부[String(제 ?? '') + '\t' + (반 ? m + '\t' + 반 : m)] || ''; };
  return 단.some(c => 줄분[[c, m, 사].join('\t')]) ? [찾('위') || 나눈[0], 찾('아래') || 나눈[1]] : [찾('') || m];
}
/* v2.401.0 (12-27)
   명세 한 줄의 부속명을 연결된 제품마다 그 제품 부속(테스트서버용)으로 정함: 사람 값 → 따름(부속따름.js) → 그 제품 부속 자동. 사이즈 ±2mm 부속 중에서만.
     좌우 = 명세가 한쪽만 적은 줄이 아니면 짝도(사이즈가 1mm 달라 한쪽만 붙던 것) · 사람 값이 다른 제품 부속명이면 끝 낱말이 같은 이 제품 부속(고정선반L → 고정선반 · 도어 → 템바도어, 측판 ↔ 중측판은 다른 부속).
   보링 = 전 규칙(로앤보이는)으로 못 찾은 부속만 이 규칙(후.새) · 손 값이 있으면 손 값 그대로. */
function 제품부속명(부값, 따, m, 제, 품글, 모){
  const 부들 = 시트부속(원번(String(모 ?? '').trim())), s = 두수(품글), 사 = 출고줄.사정(품글), 돌차 = a => Math.min(Math.max(Math.abs(a[0]-s[0]), Math.abs(a[1]-s[1])), Math.max(Math.abs(a[0]-s[1]), Math.abs(a[1]-s[0])));
  const 맞 = s ? [...new Set(부들.filter(x => 돌차(x.규) <= 2).map(x => x.부))] : []; if(!맞.length) return [];
  const 열 = 출고줄.열(제, m, 사), 사람 = ['', '\t위', '\t아래'].some(b => ((부값 || {}).출고부속 || {})[열 + b]) || !!((부값 || {}).출고분할 || {})[열]; let 값들 = 부값, 근 = 사람;
  if(!사람 && 따){ const t = 따.찾기(부값, 제, m, 사); if(t && !t.갈){ 근 = true; 값들 = { 출고분할:t.분 ? { [열]:t.분 } : {}, 출고부속:Object.fromEntries(Object.entries(t.부).map(([반, v]) => [열 + (반 ? '\t' + 반 : ''), v])) }; } }
  const 셈들 = 출고줄.셈(값들, 제, m, 사, 부들).들, 이름 = 셈들.map(y => y.v).filter(Boolean);
  if(!이름.length && !셈들.some(y => y.손)) 이름.push(...출고줄.셈({}, 제, m, 사, 부들).들.map(y => y.v).filter(Boolean));   /* v2.406.0 「안나눔」 이라 이름이 빈 줄 = 사이즈가 맞는 부속 모두(가와 = 측판L·R) */
  if(!이름.length) 이름.push(m);
  const 대신 = n => /^측판[LR]$/.test(n) && !부들.some(x => x.부 === n) && 맞.includes('중' + n) ? '중' + n : n;   /* v2.405.0 이 제품에 측판R 이 없고 같은 사이즈 중측판R 이 있으면 명세의 측판R = 중측판R(베이비 하프옷장 · 알렉스 서랍장) */
  이름.splice(0, 이름.length, ...이름.map(대신));
  const 밑 = n => n.replace(/\([^)]*\)/g, '').replace(/[-\s]*[LRS]$/, '').trim(), 끝 = (a, b) => a === b || (a.endsWith(b) && !(b === '측판' && a === '중측판'));
  const out = new Set(이름.filter(n => 맞.includes(n)));
  if(!out.size) for(const n of 이름){ const b = 밑(n); const 같 = 맞.filter(x => 밑(x) === b), 들 = 같.length ? 같 : 맞.filter(x => b && 끝(밑(x), b)); if(new Set(들.map(밑)).size === 1) 들.forEach(x => out.add(x)); }
  const 양 = 출고줄.양쪽(m), 한쪽 = !양 && /[LR]$/.test(m); if(양 || (!근 && !한쪽)) for(const n of [...out]){ const z = /[LR]$/.test(n) ? 대신(n.slice(0, -1) + (n.endsWith('L') ? 'R' : 'L')) : ''; if(z && 맞.includes(z)) out.add(z); }
  return [...out];
}
/* 이룸 엣지규격 1~4면 → 엣지W·D(엣면값) — 다른 자동 규칙이 모두 빈칸일 때만(맨 끝) · 여럿 = 가장 많은 값 */
function 이룸엣지(p){
  if(!이룸읽음 || 완료잠긴번(p) || 조혼값.has(p)) return null; const 열 = '이엣\t' + p; if(보링찾기캐시.has(열)) return 보링찾기캐시.get(열);
  const 셈 = new Map();
  for(const 모 of 색모.get(p) || []){ const 제set = 이룸제들.get(원번(모)) || 이룸제들.get(모), 부속 = 공모꼬리.get(p + '\t' + 모) || 공꼬리.get(p); if(!제set || !부속) continue;
    const 규들 = 시트부속(원번(모)).filter(x => x.부 === 부속).map(x => x.규);
    for(const d of Object.values(이룸달)){ const 칸 = d.칸 || [], [pi, qi, gi, di] = ['제품명', '품목', '엣지규격', '출고일'].map(k => 칸.indexOf(k)); if(pi < 0 || qi < 0 || gi < 0) continue;
      for(const r of d.줄 || []){ const 제 = String(r.v[pi] ?? '').trim(); if(!제set.has(제)) continue; const 면 = String(r.v[gi] ?? '').trim(); if(!엣면값[면]) continue;
        const 품 = String(r.v[qi] ?? '').trim(), y = 두수(품); if(!y || !규들.some(g => Math.min(Math.max(Math.abs(y[0]-g[0]), Math.abs(y[1]-g[1])), Math.max(Math.abs(y[1]-g[0]), Math.abs(y[0]-g[1]))) <= 2)) continue;
        if(!제품부속명(이룸부속, 이룸따, 로앤품목명(품), 제, 품, 모).includes(부속)) continue;
        const o = 셈.get(면) || 셈.set(면, { n:0, 글:new Set() }).get(면); o.n++; o.글.add('이룸 ' + 제 + ' · ' + 품 + (di < 0 ? '' : ' · ' + String(r.v[di] ?? '').trim())); } } }
  const 들 = [...셈].sort((a, b) => b[1].n - a[1].n), 답 = 들.length ? { z:엣면값[들[0][0]], 근거:들.map(([면, o]) => '엣지규격 ' + 면 + ' ×' + o.n + '\n' + [...o.글].slice(0, 3).join('\n')).join('\n') } : null;
  보링찾기캐시.set(열, 답); return 답;
}
/* v2.297.0 (12-13)
   로앤 찾기 = ① 제품명: 이 줄 모품목(상위 품번)을 로앤 「단품 추가」 로 고른 로앤 제품명(발주역입력_로앤_단품 — 로앤제들)의 줄만
   ② 부속명: 그 제품 아래 이 부속 줄의 원래 품명(품목등록test서버용 「제품명_부속명」 — 공통반자재로 품명이 바뀌어도 원래 것) 마지막 「_」 뒤(공모꼬리 = 품번⇥모품목) = 로앤 품목명에 매칭된 부속명(로앤보이는 — 발주역입력_로앤_품목명/_전체)
   ③ 사이즈 ±2mm(돌려도 됨) 그대로 — 12-13 화면 값: 사이즈를 빼면 같은 제품 안 고정선반L 762*357(12)·고정선반S 499*357(8), ALEX 2-400 측판 1110·748 이 섞여 값 여럿 5 → 16.
   값 = 로앤 값이 있으면 로앤(손 값이 있어도 — 손 값이 로앤 값 여럿 중 하나면 그 값) · 로앤 값이 없을 때만 손 값. 손 값은 지우지 않음(로앤 짝이 없어지면 다시 보임).
   입력폼 문서(대기·진행중·완료)로 잠긴 품번 = 전 규칙(v2.252.0 — 손 값 먼저 · 부속명+사이즈, 제품 안 봄) 그대로. */
/* v2.252.0 (12-09)
   로앤 찾기 = 부속명 같음 + 사이즈 ±2mm(돌려도 됨) · 모품목·단품 짝으로 좁히지 않음 · 사이즈를 못 읽는 줄은 안 봄. 제들 = 찾은 로앤 제품명. (v2.297.0 부터 잠긴 품번만) */
const 보링찾기캐시 = new Map();   /* v2.252.0 로앤 자료가 바뀌면 비움(로앤구독 다) */
let 공모꼬리 = new Map();   /* v2.297.0 반제품 품번⇥모품목 → 그 제품 아래 부속명(원래 품명 꼬리) */
const 로앤제품들 = 모 => { 모 = String(모 ?? '').trim(); return 모 ? (로앤제들.get(원번(모)) || 로앤제들.get(모) || null) : null; };
const 보링잠김 = p => 완료잠긴번(p);   /* v2.320.0 보링수량 옛 규칙 = 진행중·완료 품번(전 = 입력폼 문서 있는 모든 품번 — 대기 포함) */
const 보링숫자 = v => /^\d+(\.\d+)?$/.test(String(v ?? '').replace(/,/g, '').trim());   /* v2.317.1 보링수량 = 숫자만 */
function 보링찾기(모, 부속명, 규, 옛){
  const 제set = 옛 ? null : 로앤제품들(모);
  const 열 = (옛 ? '옛' : 모) + '\t' + 부속명 + '\t' + 규; if(보링찾기캐시.has(열)) return 보링찾기캐시.get(열);
  const 규수 = 두수(규), 후 = [], 비숫 = [], 못 = [];
  if(!부속명 || !규수 || (!옛 && !제set)) return { 제들:[], 후, 제없음: !옛 && !제set };
  for(const m of Object.keys(로앤달).sort()){
    const d = 로앤달[m], 칸 = d.칸 || [], at = k => 칸.indexOf(k), pi = at('제품명'), qi = at('품목'), gi = at('보링규격');
    if(pi<0 || qi<0 || gi<0) continue;
    for(const r of d.줄 || []){
      const 제 = String(r.v[pi] ?? '').trim(); if(제set && !제set.has(제)) continue;
      const 품 = String(r.v[qi] ?? '').trim(), 사 = 두수(품); if(!사) continue;
      const 차 = (a, b) => Math.max(Math.abs(a[0]-b[0]), Math.abs(a[1]-b[1])), c = Math.min(차(사, 규수), 차([사[1], 사[0]], 규수)); if(c > 2) continue;
      const 규값 = String(r.v[gi] ?? '').trim();
      if(!로앤보이는(로앤품목명(품), 제, 품, 옛).includes(부속명)){ if(!옛 && 보링숫자(규값)) 못.push({ 제, 품, 달:m, 규:규값, 차:c, 사:사[0] + '*' + 사[1], 새:true }); continue; }
      if(!보링숫자(규값)){ if(규값) 비숫.push(제 + ' · ' + 품 + ' · ' + 규값); continue; }   /* v2.317.1 「개당」 등 숫자 아닌 보링규격 = 후보·자동값에서 뺌(그것뿐이면 로앤 짝 없음 → 보링파일 참고) */
      후.push({ 제, 품, 달:m, 규:규값, 차:c, 사:사[0] + '*' + 사[1] });
    }
  }
  if(!후.length && 못.length){ const 기 = new Map(); for(const x of 못){ const k = x.제 + '\t' + x.품; if(!기.has(k)) 기.set(k, 제품부속명(로앤부속, 로앤따, 로앤품목명(x.품), x.제, x.품, 모).includes(부속명)); if(기.get(k)) 후.push(x); } }   /* v2.401.0 */
  const 답 = { 제들:[...new Set(후.map(x => x.제))], 후, 로앤제:제set ? [...제set] : [], 비숫:[...new Set(비숫)] }; if(로앤읽음) 보링찾기캐시.set(열, 답); return 답;
}
/* v2.338.0 (12-17)
   로앤 화면 단품 단추 ★(같은 단품을 둘 이상 로앤 제품명이 고른 때) = 그 단품의 대표 로앤 제품명(창고 발주역입력_로앤_단품/{제품명}.대표단품들 — 단품 하나에 대표 하나).
   대표가 이 줄 후보 제품명 중에 있고 그 이름 줄이 있으면 그 줄 값만 셈 · 대표 없음·대표 줄 없음 = 전처럼 모든 줄 중 가장 많은 값.
   진행중·완료 품번(옛) = 전 셈 그대로. 드롭·손 값 고름은 모든 값(전들). */
function 보링자동(p, 모, 규){   /* 보링칠 과 같은 셈 → { v, 들, 전들, 대제, 후, 제들, 부속명, 옛, 제없음, 로앤제 } */
  const 옛 = 보링잠김(p), 부속명 = (옛 ? '' : 공모꼬리.get(p + '\t' + String(모 ?? '').trim())) || 공꼬리.get(p) || '', { 제들, 후, 제없음, 로앤제, 비숫 } = 보링찾기(모, 부속명, 규, 옛);
  const 세 = 줄 => { const 셈 = new Map(); for(const x of 줄) if(x.규) 셈.set(x.규, (셈.get(x.규) || 0) + 1); return [...셈.entries()].sort((a,b) => b[1]-a[1]); };
  let 대제 = '', 쓴 = 후;
  if(!옛 && 제들.length > 1){ const 모글 = String(모 ?? '').trim(), 대 = 로앤대표.get(String(원번(모글)).toLowerCase()) || 로앤대표.get(모글.toLowerCase());
    if(대 && 제들.includes(대)){ 대제 = 대; 쓴 = 후.filter(x => x.제 === 대); } }
  const 전들 = 세(후), 들 = 대제 ? 세(쓴) : 전들;
  return { v: 들.length ? 들[0][0] : '', 들, 전들, 대제, 후, 제들, 부속명, 옛, 제없음:!!제없음, 로앤제:로앤제 || [], 비숫:비숫 || [] };
}
/* v2.341.0 (12-17)
   규격 팝업(규격찾기.js)을 연 줄에 로앤 틀 보링규격 칸 누름 = 손 값 자리 `보링팝`(보링수량 손 값과 따로) · 보링고름 맨 앞(로앤 자동·대표·손 값보다 먼저) · 같은 값 다시 누름 = 지움.
   진행중·완료 품번(옛 규칙) = 안 씀 · 잠긴 줄 = 못 고름(보링수량 칸과 같은 잠금). */
function 보링팝고름(p, v){
  p = String(p ?? '').trim(); v = String(v ?? '').replace(/,/g, '').trim(); if(!p || !보링숫자(v)) return;
  const 왜 = 자리잠김왜(p, '보링수량'); if(왜){ 막음알림(null, '잠긴 품번 — ' + 왜); return; }
  if(!보링있음(p)){ 막음알림(null, 보링막글); return; }
  바꿈([{ p, k:'보링팝', v: String(원값(p, '보링팝') ?? '').trim() === v ? '' : v }]); try{ 보링칠(); }catch(e){}
}
window.보링팝고름 = 보링팝고름;
/* v2.358.0 (12-22) 규격 팝업을 연 줄의 제품(모품목 원래·지금 품번)·부속명(그 제품 아래 원래 이름) — 규격찾기.js v9 가 틀에 보냄 */
window.규격줄짝 = tr => {
  const td = tr && tr.querySelector('td[data-k="보링수량"][data-반="1"]'); if(!td) return null;
  const p = String(tr.dataset.p ?? '').trim(), 모 = String(td.dataset.모 ?? '').trim(), 부속 = 공모꼬리.get(p + '\t' + 모) || 공꼬리.get(p) || '';
  const pi = 품목칸.indexOf('품번'), 줄 = [].concat(...품목조각.filter(Boolean)).find(r => [원번(모), 모].includes(String(r.v[pi] ?? '').trim()));
  return 모 && 부속 ? { 모들:[...new Set([원번(모), 모])], 부속:String(부속).trim(), 이름:줄 ? String(줄.v[품목칸.indexOf('품명')] ?? '').trim() : '' } : null;   /* v2.403.0 이름 = 명세 이름 견줌 */
};
/* v2.344.0 (12-17)
   규격 팝업(규격찾기.js v7)을 연 줄에 이룸 틀 엣지규격 칸 누름 = 엣지W·엣지D 손 값(직접 친 것과 같은 자리 · 바꿈) · 있던 값도 덮음 · 1~4면 꼴 아니면 안 넣음 · 잠긴 줄·흐름에 엣지 없는 줄 = 칸과 같은 막음 */
const 엣면값 = { '1면':['1','0'], '2면':['2','0'], '3면':['1','2'], '4면':['2','2'] };
function 엣지팝고름(p, v){
  p = String(p ?? '').trim(); const z = 엣면값[String(v ?? '').trim()]; if(!p || !z) return;
  const 왜 = 자리잠김왜(p, '엣지W'); if(왜){ 막음알림(null, '잠긴 품번 — ' + 왜); return; }
  if(!조혼엣지칸(p, '엣지W') && !엣지있음(p)){ 막음알림(null, 엣지막글(true)); return; }
  바꿈([{ p, k:'엣지W', v:z[0] }, { p, k:'엣지D', v:z[1] }]);
}
window.엣지팝고름 = 엣지팝고름;
const 도어부속 = p => /도어|문짝|^문/.test(공꼬리.get(p) || '');   /* v2.412.0 (12-27) */
function 보링고름(p, 모, 규){   /* v2.297.0 보링수량 칸 값 하나 — { v, 손, 로, a, 덮 } · 팝업에서 고른 값 → 손 값 → 로앤 */
  const 손 = 값(p,'보링수량').trim(), a = 로앤읽음 ? 보링자동(p, 모, 규) : null;
  { const 팝 = String(원값(p, '보링팝') ?? '').trim(); if(팝 && 보링숫자(팝) && !보링잠김(p)) return { v:팝, 손, a, 로:false, 팝:true }; }   /* v2.341.0 팝업에서 고른 값 = 맨 앞 */
  if(!a || !a.들.length || (!a.옛 && 도어부속(p))) return { v:손, 손, a, 로:false };
  if(손 && !a.옛 && a.전들.some(([v]) => v === 손)) return { v:손, 손, a, 로:true, 고름:a.전들.length > 1 };   /* 로앤 값 여럿 중 고른 손 값 */
  return 손 ? { v:손, 손, a, 로:false } : { v:a.v, 손, a, 로:true };   /* v2.411.0 손 값 언제나 먼저 — v2.349.0 「로앤 값 우선」 걷음 */
}
function 보링수량값(p, 모, 규){   /* v2.91.0 화면 보링수량 칸 값 · v2.297.0 로앤 먼저(손 값은 로앤 짝이 없을 때만 — 잠긴 품번은 전처럼 손 먼저) */
  if(!보링있음(p)) return { v:'', 말:보링막글 };   /* v2.92.0 */
  const g = 보링고름(p, 모, 규);
  if(g.팝) return { v:g.v, 말:'로앤 명세 팝업에서 고른 값(최우선)' };   /* v2.341.0 */
  if(!g.로) return { v:g.v, 말:g.v ? '품목등록업로드 입력' : '' };
  return { v:g.v, 말: g.고름 ? '로앤 · 여럿 중 고른 값' : g.a.대제 ? '로앤 자동 · 대표 제품명 「' + g.a.대제 + '」 값' + (g.a.들.length > 1 ? '(여럿 중 가장 많은 값)' : '') : g.a.들.length > 1 ? '로앤 자동 · 여럿 중 가장 많은 값' : '로앤 자동' };
}
const 보링공 = x => x.includes('보링') && !x.includes('경첩');   /* v2.409.0 경첩보링만 있는 흐름(재단-엣지-경첩보링) = 보링수량 안 씀 */
const 보링있음 = p => 흐름공정(원흐름(p).v).공들.some(보링공);   /* v2.211.0 칸 값 흐름(보링수량 0 이어도 칸은 열림) */   /* v2.92.0 보이는 공정흐름(사람 값, 없으면 자동)에 보링·경첩보링 … */
const 보링막글 = '공정흐름에 보링 없음';
/* v2.247.0 (12-09) 보링수량 칸 드롭 — 22·23 「추천실행」 · 24 「보링파일 유사사이즈의 보링수량을 보여줘」.
   로앤 값 여럿 = 로앤 보링규격 값마다(글 = 로앤 제품명 · 마우스 = 로앤 줄) · 로앤 값 없음 = 보링파일 참고(보링검색.참고 — 규격 ±2mm · 부속명 · 두께, 두 장 파일 ÷2) 값마다(글 = W×H×T · 마우스 = 파일 길).
   자동 입력 안 함 — 칸은 빈칸 그대로, 고르면 손 값(바꿈). 로앤 값 하나 = 드롭 없음(그대로). */
/* v2.252.0 드롭 = 늘 두 단: 윗줄 = 로앤 값(값마다 로앤 품목 사이즈 · 많은 차례) · 아랫줄 = 보링파일 유사 사이즈 값(W*D·D*W 무관, 값마다 파일 사이즈). 고르면 손 값. */
/* 보링파일 참고 줄 — v2.424.0 도어 = 35파이(종 '경첩')와 나머지(종 '일반')를 나눠 셈(보링검색.참고) */
function 파일참고(p, 규, 부속명, 종){ const 두 = 값(p,'보드두께'), 참열 = '참\t' + 종 + '\t' + 규 + '\t' + 부속명 + '\t' + 두; let 참 = 보링찾기캐시.get(참열);   /* v2.402.0 */
  if(!참){ 참 = (window.보링검색 && window.보링검색.참고 && window.보링검색.참고(규, 부속명, 두, 종)) || []; if(참.length) 보링찾기캐시.set(참열, 참); }
  return 참; }
function 파일목록(p, 규, 부속명, 종){
  const 규수 = 두수(규), 돌 = (x, y) => (규수 && Math.abs(x - 규수[0]) + Math.abs(y - 규수[1]) > Math.abs(y - 규수[0]) + Math.abs(x - 규수[1])) ? [y, x] : [x, y];
  const 참 = 파일참고(p, 규, 부속명, 종), 묶 = new Map();
  for(const f of 참){ const k = String(Math.round(f.수 * 10) / 10); if(!묶.has(k)) 묶.set(k, []); 묶.get(k).push(f); }
  const 파글 = f => { const [w, d] = 돌(f.W, f.H); return w + '*' + d + '*' + f.T + (f.쪽 ? ' ' + f.쪽 : ''); };   /* v2.315.6 두 장 파일 위·아래 판 = 상·하 */
  return [...묶.entries()].sort((x, y) => y[1].length - x[1].length || +x[0] - +y[0]).map(([v, fs]) => ({ v, n:fs.length,
    글:[...new Set(fs.map(파글))].join(' · '), title:fs.map(f => 파글(f) + (f.둘 && !f.쪽 && (f.미 || f.짝) ? ' ÷2' : '') + ' · ' + f.길 + (f.미 ? '\n  확인 안 됨 — ' + f.까닭 : f.근 ? '\n  ' + f.근 : '')).join('\n'),
    다름:fs.every(f => f.미) }));   /* v2.315.6 확인 안 된 값(두 장 애매·단서 없음·짝) = 주황 왼쪽 줄 · 까닭 = 마우스 */
}
function 보링목록(td){
  const tr = td.parentNode, p = tr && tr.dataset.p; if(!p) return [];
  const a = 보링자동(p, td.dataset.모, td.dataset.규);
  const 규수 = 두수(td.dataset.규), 돌 = (x, y) => (규수 && Math.abs(x - 규수[0]) + Math.abs(y - 규수[1]) > Math.abs(y - 규수[0]) + Math.abs(x - 규수[1])) ? [y, x] : [x, y];   /* v2.254.0 이 줄 가로·세로 순서로 */
  const 위 = a.전들.map(([v, n]) => { const 줄 = a.후.filter(x => x.규 === v);   /* v2.337.0 드롭 = 모든 로앤 값(제품명 맞는 값만 아님) */
    return { v:String(v), n, 글:[...new Set(줄.map(x => { const q = 두수(x.품) || [0, 0], [w, d] = 돌(q[0], q[1]); return w + '*' + d; }))].join(' · '), title:[...new Set(줄.map(x => x.제 + ' · ' + x.품 + ' · ' + x.달))].join('\n') }; });
  const 아래 = 파일목록(p, td.dataset.규, a.부속명, '일반');
  return 위.concat(아래);
}
document.addEventListener('보링참고읽음', () => { 보링찾기캐시.clear(); try{ 보링칠(); }catch(e){} 명세바뀜(); });   /* v2.424.0 경첩 자동값이 바뀌면 외주단가도 */
/* v2.407.0 (12-27) 경첩보링 단가 = 가공단가관리 경첩보링 단가 × 「경첩보링수량」(보링수량과 안 섞임).
   명세(이룸 「경첩)문…」 · 로앤)에는 경첩 개수가 없고 도어 1장 단가만 있음 → 개수 = 1장 단가 ÷ 가공단가관리 경첩보링 단가, 1 이상으로 나누어떨어질 때만.
   자동 = 이 줄 모품목에 연결된 명세 제품 + 부속명 + 사이즈 ±2mm(보링수량과 같은 짝) · 손 값 먼저 · 여럿 = 가장 많은 값 + 주황 · 없음 = 빈칸(빨강). 보링수량을 대신 쓰지 않음.
   입력폼 진행중·완료 품번에 명세 값도 없으면 = 전에 셈한 수량(보링수량). 등록된 외주계약 단가는 입력폼 계약 값 그대로(계약폼맞춤·외계약합침). */
const 수량칸 = k => k === '보링수량' || k === '경첩보링수량';
const 경첩있음 = p => 흐름공정(원흐름(p).v).공들.some(x => x.includes('경첩')), 경첩막글 = '공정흐름에 경첩보링 없음';
const 경첩기준 = p => { const b = 값(p, '보드두께').trim(); return String((b && 두께단가('경첩보링', b).단) || 저값(가공단가, '단가@경첩보링', 구가값('경첩보링')) || '').replace(/,/g, '').trim(); };
const 경첩개수 = (p, 단가) => { const n = +String(단가 ?? '').replace(/,/g, '') / +경첩기준(p); return isFinite(n) && n >= 1 && Number.isInteger(n) ? String(n) : ''; };
function 경첩줄들(){ const 열 = '경첩줄'; if(보링찾기캐시.has(열)) return 보링찾기캐시.get(열); const o = [];
  for(const [쪽, 달들, 단칸] of [['이룸', 명세돈.이룸, '엣지단가'], ['로앤', 명세돈.로앤, '보링단가']]) for(const [달, d] of Object.entries(달들)){ const 칸 = d.칸 || [], [pi, qi, di] = ['제품명', '품목', 단칸].map(k => 칸.indexOf(k)); if(pi < 0 || qi < 0 || di < 0) continue;
    for(const r of d.줄 || []){ const 품 = String(r.v[qi] ?? '').trim(); if(!품.includes('경첩')) continue; const 사 = 두수(품), 단 = String(r.v[di] ?? '').trim(); if(사 && 단) o.push({ 쪽, 달, 제:String(r.v[pi] ?? '').trim(), 품, 사, 단 }); } }
  if(로앤읽음 && 이룸읽음) 보링찾기캐시.set(열, o); return o; }
function 경첩찾기(p, 모, 규){   /* → { 맞:[이 제품 줄], 곁:[같은 사이즈 다른 제품 줄] } */
  const 열 = '경첩\t' + p + '\t' + 모 + '\t' + 규; if(보링찾기캐시.has(열)) return 보링찾기캐시.get(열); const 규수 = 두수(규), 맞 = [], 곁 = [], 모글 = String(모 ?? '').trim(), 부속 = 공모꼬리.get(p + '\t' + 모글) || 공꼬리.get(p) || '';
  if(규수) for(const x of 경첩줄들()){ const 차 = (a, b) => Math.max(Math.abs(a[0]-b[0]), Math.abs(a[1]-b[1])); if(Math.min(차(x.사, 규수), 차([x.사[1], x.사[0]], 규수)) > 2) continue;
    const 제들 = 모글 && (x.쪽 === '이룸' ? 이룸제들 : 로앤제들), 연 = 제들 && (제들.get(원번(모글)) || 제들.get(모글)), m = 로앤품목명(x.품), 부값 = x.쪽 === '이룸' ? 이룸부속 : 로앤부속, 따 = x.쪽 === '이룸' ? 이룸따 : 로앤따;
    const 이름 = 연 && 연.has(x.제) ? 제품부속명(부값, 따, m, x.제, x.품, 모글) : [];
    (이름.includes(부속) || (연 && 연.has(x.제) && !이름.length && 제품부속명({}, null, m.replace(/경첩\)?/, '').trim().replace(/^문짝?/, '도어'), x.제, x.품, 모글).includes(부속)) ? 맞 : 곁).push(x); }
  const 답 = { 맞, 곁 }; if(로앤읽음 && 이룸읽음) 보링찾기캐시.set(열, 답); return 답; }
function 경첩셈(p, 줄){ const m = new Map(); for(const x of 줄){ const v = 경첩개수(p, x.단); if(v) (m.get(v) || m.set(v, []).get(v)).push(x); } return [...m].sort((a, b) => b[1].length - a[1].length); }
/* v2.424.0 (12-27) 명세 줄이 없을 때만 보링파일의 35파이 수:
   폴더 = 이 제품(보링검색.제품폴더) · 부속명 도어 · 사이즈 ±2mm · 확인 안 된 두 장 파일 없음 · 수량이 하나일 때만. 아니면 목록에만 */
function 경첩파일(p, 모, 규){ if(!window.보링검색 || !window.보링검색.제품폴더) return null; const 모글 = String(모 ?? '').trim(), 부속 = 공모꼬리.get(p + '\t' + 모글) || 공꼬리.get(p) || '';
  const pi = 품목칸.indexOf('품번'), 줄 = [].concat(...품목조각.filter(Boolean)).find(r => String(r.v[pi] ?? '').trim() === 모글), 명 = 줄 ? String(줄.v[품목칸.indexOf('품명')] ?? '').trim() : '';
  const 들 = 명 ? 파일참고(p, 규, 부속, '경첩').filter(f => window.보링검색.제품폴더(f.길, 명)) : [], 수 = new Set(들.map(f => f.수));
  return 들.length && !들.some(f => f.미) && 수.size === 1 && Number.isInteger(들[0].수) ? { v:String(들[0].수), 글:들.map(f => f.길).join('\n') } : null; }
function 경첩고름(p, 모, 규){   /* → { v, 손, 들, 맞, 옛 } */
  const 손 = 값(p, '경첩보링수량').trim(); if(손) return { v:손, 손, 들:[], 맞:[] };
  const 읽 = 로앤읽음 && 이룸읽음, 맞 = 읽 ? 경첩찾기(p, 모, 규).맞 : [], 들 = 경첩셈(p, 맞);
  if(!들.length && 보링잠김(p)) return { v:보링수량값(p, 모, 규).v, 손:'', 들, 맞, 옛:true };
  if(읽 && !맞.length){ const 파 = 경첩파일(p, 모, 규); if(파) return { v:파.v, 손:'', 들, 맞, 파 }; }
  return { v:들.length ? 들[0][0] : '', 손:'', 들, 맞 }; }
const 경첩줄글 = xs => [...new Set(xs.map(x => x.쪽 + ' ' + x.제 + ' · ' + x.품 + ' · 1장 ' + x.단))].slice(0, 6).join('\n');
function 경첩목록(td){ const p = td.parentNode.dataset.p, { 맞, 곁 } = 경첩찾기(p, td.dataset.모, td.dataset.규), 글 = xs => [...new Set(xs.map(x => x.제))].slice(0, 4).join(' · '), 위 = 경첩셈(p, 맞);
  return 위.concat(경첩셈(p, 곁).filter(([v]) => !위.some(x => x[0] === v))).map(([v, xs]) => ({ v, n:xs.length, 글:글(xs), title:경첩줄글(xs) }))
    .concat(파일목록(p, td.dataset.규, 공모꼬리.get(p + '\t' + String(td.dataset.모 ?? '').trim()) || 공꼬리.get(p) || '', '경첩')); }
function 경첩칠(통){
  통.querySelectorAll('td[data-k="경첩보링수량"][data-반="1"]').forEach(td => {
    if(td.classList.contains('편집중')) return; const p = td.parentNode.dataset.p, 켬 = 경첩있음(p);
    ['편','num','살구'].forEach(c => td.classList.toggle(c, 켬)); td.classList.toggle('막음', !켬); td.classList.remove('공자동','보링여럿','드롭칸');
    if(!켬){ 글넣기(td, ''); td.dataset.알림 = td.title = 경첩막글; return; }
    delete td.dataset.알림; const 목 = 로앤읽음 && 이룸읽음 ? 경첩목록(td) : [], g = 경첩고름(p, td.dataset.모, td.dataset.규);
    td.classList.toggle('드롭칸', 목.length > 0); td.classList.toggle('살구', !목.length); 글넣기(td, g.v);
    if(g.들.length || g.파){ td.classList.add('공자동'); if(g.들.length > 1) td.classList.add('보링여럿'); }
    td.title = g.파 ? '자동 — 보링파일 35파이 1장 ' + g.v + '개\n' + g.파.글 : g.손 ? 살말 : g.옛 ? '등록된 외주계약 단가를 셈한 수량(보링수량)' : g.들.length ? '자동 — 명세 1장 단가 ÷ 경첩보링 단가 ' + 경첩기준(p) + '\n' + g.들.map(([v, xs]) => v + ' ×' + xs.length + '\n' + 경첩줄글(xs)).join('\n')
      : g.맞.length ? '명세 1장 단가가 경첩보링 단가 ' + 경첩기준(p) + ' 로 나누어떨어지지 않음 — 직접 넣기\n' + 경첩줄글(g.맞) : 살말;
  }); }
function 경첩팝고름(p, 단가){   /* 규격 팝업(로앤·이룸)의 경첩 줄 누름 = 손 값 · 같은 값 다시 누름 = 지움 */
  p = String(p ?? '').trim(); if(!p) return; const 왜 = 자리잠김왜(p, '경첩보링수량'); if(왜){ 막음알림(null, '잠긴 품번 — ' + 왜); return; }
  if(!경첩있음(p)){ 막음알림(null, 경첩막글); return; }
  const v = 경첩개수(p, 단가); if(!v){ 막음알림(null, '명세 1장 ' + 단가 + ' ÷ 경첩보링 단가 ' + (경첩기준(p) || '빈칸') + ' = 딱 떨어지지 않음 — 수량을 직접 넣어 주세요'); return; }
  바꿈([{ p, k:'경첩보링수량', v: String(원값(p, '경첩보링수량') ?? '').trim() === v ? '' : v }]); 보링칠(); 기본꼭칠();
}
window.경첩팝고름 = 경첩팝고름;
function 보링칠(){
  const 통 = 받은[품목시트]; if(!통 || !통.querySelector) return;
  통.querySelectorAll('td[data-k="보링수량"][data-반="1"]').forEach(td => {
    if(td.classList.contains('편집중')) return;
    const p = td.parentNode.dataset.p, 켬 = 보링있음(p);
    td.classList.toggle('편', 켬); td.classList.toggle('num', 켬); td.classList.toggle('살구', 켬); td.classList.toggle('막음', !켬);
    if(!켬){ td.classList.remove('공자동','보링여럿','보링없음'); 글넣기(td, ''); td.dataset.알림 = td.title = 보링막글; return; }
    delete td.dataset.알림;
    td.classList.remove('공자동','보링여럿','보링없음');
    const 목 = 로앤읽음 ? 보링목록(td) : [];   /* v2.252.0 늘 두 단(로앤 · 보링파일) · v2.247.0 로앤 값 여럿 = 로앤 값 드롭 · 로앤 없음 = 보링파일 참고 드롭(고르면 손 값) */
    td.classList.toggle('드롭칸', 목.length > 0); td.classList.toggle('살구', !목.length);
    const g = 보링고름(p, td.dataset.모, td.dataset.규), 목글 = 목.length ? '\n' + 목.map(x => x.v + ' — ' + x.글).join('\n') : '';   /* v2.297.0 로앤 먼저(잠긴 품번 = 손 먼저) */
    if(g.팝){ 글넣기(td, g.v); td.title = '로앤 명세 팝업에서 고른 값 — 최우선(팝업에서 같은 값을 다시 누르면 지움)' + (g.손 ? '\n보링수량 입력값 ' + g.손 + '(안 씀)' : '') + 목글; return; }   /* v2.341.0 */
    if(g.손 && g.v === g.손){ 글넣기(td, g.손);
      if(!보링숫자(g.손)){ td.classList.add('보링없음'); td.title = '저장 값 「' + g.손 + '」 — 숫자 아님' + 목글; return; }   /* v2.317.1 저장된 「개당」 등 = 지우지 않고 빨강 */
      td.title = 살말 + 목글; return; }
    글넣기(td, 로앤읽음 && g.a.들.length ? g.v : ''); td.title = 살말;
    if(!로앤읽음) return;
    if(!g.a.옛 && 도어부속(p)){ td.classList.add('보링없음'); td.title = '도어 — 로앤 명세 보링수량을 자동으로 넣지 않음' + 목글; return; }   /* v2.412.0 */
    const { 부속명, 후, 들, 옛, 제없음, 로앤제 } = g.a;
    const 보링흐름 = 보링있음(p);
    if(!들.length){
      if(보링흐름){ td.classList.add('보링없음');
        td.title = (제없음 ? `로앤 — 모품목 ${td.dataset.모} 을(를) 고른 로앤 제품명 없음(로앤 단품 추가)`
            : `로앤 — ${옛 ? '' : '제품 「' + 로앤제.join(' · ') + '」 · '}부속명 「${부속명}」 · 규격 ${td.dataset.규}(±2mm) 줄 없음`)
          + (g.a.비숫.length ? '\n숫자 아닌 보링규격(뺌) — ' + g.a.비숫.join(' / ') : '')
          + (목.length ? '\n보링파일 ' + 목.map(x => x.v + ' (' + x.n + ')').join(' · ') : ''); }
      return; }
    td.classList.add('공자동');
    if(들.length > 1) td.classList.add('보링여럿');
    const 차들 = [...new Set(후.filter(x => x.차 > 0).map(x => x.품))];
    const 대제 = g.a.대제;
    td.title = (대제
        ? `자동 — 대표 로앤 제품명 「${대제}」 값(로앤 화면 ★) · 부속명 「${부속명}」\n` + 들.map(([v,n]) => `보링규격 ${v} ×${n}`).join('\n')
          + `\n— 다른 로앤 제품명(안 씀) —\n` + g.a.전들.map(([v]) => [v, 후.filter(x => x.규 === v && x.제 !== 대제)]).filter(x => x[1].length).map(([v, xs]) => `보링규격 ${v} ×${xs.length} · ${[...new Set(xs.map(x => x.제))].join(' · ')}`).join('\n')
        : `자동 — 로앤 ${[...new Set(후.map(x => x.제))].join(' · ')} · 부속명 「${부속명}」\n` + 들.map(([v,n]) => `보링규격 ${v} ×${n}`).join('\n')
          + (g.a.제들.length > 1 ? '\n로앤 화면(사이즈 누름 → 로앤 틀)에서 단품 옆 ★ 로 대표 제품명을 고르면 그 값만 씀' : ''))
      + (후.every(x => x.새) ? '\n' + [...new Set(후.map(x => x.제 + ' · ' + x.품 + ' · ' + x.달))].slice(0, 5).join('\n') : '')   /* v2.401.0 */
      + (차들.length ? `\n사이즈 차이(규격 ${td.dataset.규}) — ${차들.join(' · ')}` : '');
  });
  경첩칠(통);   /* v2.407.0 */
  잠김칠(통);   /* v2.108.0 */
}
function 엣지칠(통 = 받은[품목시트]){   /* v2.157.0 엣지 관련 칸 한 규칙 — 반제품 줄 공정흐름에 엣지 없으면 막음(값 그대로 보임) · 있으면 원래 칸으로 */
  if(!통 || !통.querySelector) return;
  통.querySelectorAll(엣지관련칸.map(k => `td[data-k="${k}"][data-반="1"]`).join(',')).forEach(td => {
    if(td.classList.contains('편집중') || td.classList.contains('색자동')) return;   /* v2.218.0 색상 자동 칸 = 그대로 막음 */
    if(td.dataset.엣원 == null) td.dataset.엣원 = [...td.classList].filter(c => ['편','드롭칸','살구'].includes(c)).join(' ');
    const pp = td.parentNode.dataset.p, 없부 = 엣지없부속(pp) && !(td.dataset.k === '필름코드' && 고정값(pp, '필름코드')),   /* v2.241.0 서랍재 필름코드 = 고정값 칸(고치면 확인창) */ 켬 = 조혼엣지칸(pp, td.dataset.k) || (!없부 && 엣지있음(pp)),   /* v2.234.0 조혼 엣지W·D = 늘 켬 */ 원 = td.dataset.엣원.split(' ').filter(Boolean), 막글 = 없부 ? '부속 「' + 공꼬리.get(pp) + '」 — 엣지 없음' : NC자재막(pp, td.dataset.k) ? NC막말(td.dataset.k) : 엣지막글(true);   /* v2.218.0 속고·서랍재 = 늘 막음 */
    원.forEach(c => td.classList.toggle(c, 켬)); td.classList.toggle('막음', !켬); td.classList.toggle('엣지막', !켬);
    if(백빈(pp, td.dataset.k) && td.textContent) td.textContent = '';   /* v2.398.0 */
    if(켬){ if(td.dataset.엣막){ const 옛 = td.dataset.알림; delete td.dataset.엣막; delete td.dataset.알림; if(td.title===옛) { if(td.classList.contains('살구')) td.title = 살말; else td.removeAttribute('title'); } } }
    else { td.dataset.엣막 = '1'; td.dataset.알림 = td.title = 막글; }
  });
  통.querySelectorAll('td[data-k="결보호"][data-반="1"]').forEach(td => {   /* v2.156.0 공정흐름 NC멤브레인 = 결보호 막음(값은 그대로 보임) */
    if(td.classList.contains('편집중')) return;
    if(td.dataset.엣원 == null) td.dataset.엣원 = [...td.classList].filter(c => ['편','드롭칸'].includes(c)).join(' ');
    const 켬 = !NC흐름(td.parentNode.dataset.p), 원 = td.dataset.엣원.split(' ').filter(Boolean);
    원.forEach(c => td.classList.toggle(c, 켬)); td.classList.toggle('막음', !켬); td.classList.toggle('엣지막', !켬);
    if(켬){ if(td.dataset.엣막){ delete td.dataset.엣막; delete td.dataset.알림; if(td.title===NC막글) td.removeAttribute('title'); } }
    else { td.dataset.엣막 = '1'; td.dataset.알림 = td.title = NC막글; }
  });
  통.querySelectorAll('td[data-k="합판코드"][data-반="1"]').forEach(td => {   /* v2.268.0 NC멤브레인 = 합판코드 막음(값 그대로 보임 · 빨강 안 셈) — 결보호와 같은 꼴 */
    if(td.classList.contains('편집중') || td.classList.contains('색자동') || td.dataset.등잠) return;
    const 막 = NC자재막(td.parentNode.dataset.p, '합판코드'), 말 = NC막말('합판코드'); if(!막 && !td.dataset.엣막) return;
    ['편','드롭칸'].forEach(c => td.classList.toggle(c, !막)); td.classList.toggle('막음', 막); td.classList.toggle('엣지막', 막);
    if(막){ td.classList.remove('꼭', '공자동', '동일다름'); delete td.dataset.기꼭; delete td.dataset.부속; delete td.dataset.짝빈; td.dataset.엣막 = '1'; td.dataset.알림 = td.title = 말; }
    else { delete td.dataset.엣막; delete td.dataset.알림; if(td.title === 말) td.removeAttribute('title'); td.textContent = 값(td.parentNode.dataset.p, '합판코드'); }
  });
  잠김칠(통);   /* v2.108.0 */
}
let 막음틀 = null;
function 막음알림(td, 따로){   /* v2.5.0 칸마다 글(td data-알림) — 없으면 반제품 글 · v2.6.0 따로 = 그 글 */
  if(td && td.classList && (td.classList.contains('막음') || td.classList.contains('잠김'))){ if(!td.title) td.title = 따로 || td.dataset.알림 || '제품 — 반제품만 입력됩니다'; return; }   /* v2.108.0 막힌 칸 = 쪽지 없이 마우스만 */
  let el = document.querySelector('.막음알림');
  if(!el){ el = document.createElement('div'); el.className = '막음알림'; document.body.appendChild(el); }
  el.textContent = 따로 || (td && td.dataset && td.dataset.알림) || '제품 — 반제품만 입력됩니다';
  const r = td ? td.getBoundingClientRect() : { left:innerWidth/2-90, bottom:innerHeight/2 };
  el.style.left = Math.max(4, Math.min(r.left, innerWidth - 200)) + 'px';
  el.style.top = Math.min(r.bottom + 2, innerHeight - 30) + 'px';
  el.hidden = false; clearTimeout(막음틀); 막음틀 = setTimeout(() => { el.hidden = true; }, 1500);
}
const BOM시트 = 'BOM등록업로드';
/* v2.4.0 영림원 필수 칸 — 11-19 영림원 테스트서버 조회: 품목등록업로드 500259 SS1 · BOM등록업로드 500302 SSNew 칸 ControlKey 에 NOS(= 화면 빨간 머리) */
/* v2.39.0 영림원 품목등록업로드 500259 SS1 보이는 칸 45 — 11-19 영림원 테스트서버 조회(objOriSheetData, HID 뺌) 이름·차례 그대로 */
const 영림원열 = new Set(['품명','품번','규격','영문명','품목자산분류','기준단위','품목대분류','품목중분류','품목소분류','품목상태','내외자구분','중요도','세트품목여부','부서','담당자',
  '판매단가에 부가세포함여부','URL','부가세구분','부가세종류','Lot 관리 여부','Serial 관리 여부','유통기한구분','유통기간','Serial No. 식별코드','소요량계산방식','소요량산정구분',
  '사내Loss율','외주Loss율','생산유형구분','적정Lot사이즈','생산LeadTime(일)','Batch생산여부','Batch Size','출고구분','제조사','기본구매처','구매최소수량','구매간격수량',
  '평균조달일수','적정발주수량','구매단가에 부가세포함 여부','관세율','납기구분','수탁거래처','품목설명']);
const 필수칸 = {
  [품목시트]: new Set(['품명','품번','품목자산분류','기준단위','품목소분류','품목상태']),
  [BOM시트]: new Set(['모품목명','모품목번호','모품목BOM차수','하위품명','하위품번','투입단위','소요량(분자)','소요량(분모)'])
};
/* v2.400.0 칸 값·공정흐름 셈 기억: 같은 칸 값을 한 번 그릴 때 수십만 번 다시 셈하던 것(외주계약 한 번 = 바꾼원 144만 번) → 한 번만.
   기억은 지금 도는 일 하나 동안만(끝나면 저절로 비움) · 캐시비움·더럽 바뀜 = 바로 비움 · 짝·두께·묶음을 셈하는 도중(짝중·두께중·자동셈중·본재중·본흐름중)의 임시 값은 기억 안 함 */
const 셈기억 = new Map(); let 셈기억틀 = false;
const 기억셈 = (이름, f) => (p, k) => { if(짝중 || 두께중 || 자동셈중 || 본재중 || 본흐름중) return f(p, k); const x = 이름 + p + '\t' + k; if(셈기억.has(x)) return 셈기억.get(x);
  const v = f(p, k); if(!셈기억틀){ 셈기억틀 = true; queueMicrotask(() => { 셈기억틀 = false; 셈기억.clear(); }); } 셈기억.set(x, v); return v; };
class 비움맵 extends Map { set(k, v){ 셈기억.clear(); return super.set(k, v); } delete(k){ 셈기억.clear(); return super.delete(k); } clear(){ 셈기억.clear(); super.clear(); } }
let 입력 = {}, 더럽 = new 비움맵(), 연동줄 = [], 조립줄 = [], 모줄 = [];
let 자재목록 = { 합판:[], 필름:[] }, 폼자재 = null, 공개자재 = [], 등록자재번 = null;   /* v2.302.0 등록자재번 = 입력폼 자재 완료 자재번호 모두 */
const 열쇠 = (p,k) => p + '\t' + k;
const 원값 = (p,k) => { const x = 열쇠(p,k); if(더럽.has(x)) return 더럽.get(x); const o = 입력[p]; if(o && o[k] != null) return String(o[k]);
  const q = 바꾼원(p); return q ? 원값(q, k) : ''; };   /* 그 줄에 넣은 값(손 값)만 · v2.126.0 품번을 바꾼 줄 = 그 줄 값이 없으면 원래 품번 값 */
/* v2.126.0 저장 _입력 #품번바꿈 {번@원래 품번: 새 품번}(반제품만) · 공통적용 에서 그 줄 품번을 바꿔 셈(공통반자재 번호와 같은 길) */
const 바꿈자리 = '#품번바꿈';
let 바꿈캐시 = null;
function 품번바꿈들(){ if(바꿈캐시) return 바꿈캐시; 캐시예약(); return 바꿈캐시 = 품번바꿈셈(); }
function 품번바꿈셈(){ const 키 = new Set(Object.keys(입력[바꿈자리] || {})); for(const x of 더럽.keys()) if(x.startsWith(바꿈자리 + '\t')) 키.add(x.slice(바꿈자리.length + 1));
  const m = new Map(); for(const k of 키){ if(!k.startsWith('번@')) continue; const 새 = 원값(바꿈자리, k).trim(); if(새 && 새 !== k.slice(2)) m.set(k.slice(2), 새); } return m; }
const 원번 = p => 바꾼원(p) || p;   /* v2.165.0 원래 제품 품번으로 묶인 곳(업체별 단품명·고른제품·제품별 기본값·로앤 단품)은 원래 품번으로 */
function 바꾼원(p){ if(!p || String(p).startsWith('#')) return ''; const m = 품번바꿈들(); if(!m.size) return '';
  for(const [원, 새] of m){ if(새 === p) return 원; if(String(p).startsWith(새 + '_')) return 원 + String(p).slice(새.length); } return ''; }
/* v2.96.0 동일속성 — 손 값이 빈 칸이면 같은 묶음 짝 반제품의 손 값(값이 하나일 때 · 여럿이면 가장 많은 값) */
const 동일칸 = new Set(['보드두께','엣지두께','공정흐름','엣지W','엣지D','합판코드','필름코드','결보호']);   /* v2.98.1 사람이 넣는 속성 칸만 — 보링수량 뺌 · v2.111.0 결보호 더함 */
let 동일묶음 = {}, 동일짝 = new Map();
/* v2.115.0 공통반자재 — 저장 _입력 #공통 {줄@id: '원품번|…', 명@id, 번@id} */
const 공통자리 = '#공통';
const 공통대 = '공통부속';   /* v2.193.0 — 새로 묶는 묶음 = 대@ 공통부속(묶인 줄 품목대분류) · 중@·소@ = 공통반자재 탭 입력(짓지 않음) */
/* v2.162.0~1 열 제목 빨강 수 — #속 모든 표: 열마다 tbody 빨강(td.꼭) 칸 수(구역 안 나눔)를 틀고정 머리(그 열 하나만 덮는 가장 아래 th)에 · 0 = 없앰 · 빨강이 바뀔 때마다(class·줄 바뀜 지켜봄) */
/* v2.280.0 열 수 = 흐름 「확인필요」 셈과 같은 칸(빨강 · 주황 · 노랑, 분류 신규 뺌) · 잠긴 줄(등록줄) · 숨긴 줄 뺌 · 색 = 그 열에서 가장 센 것 */
const 셀다 = tr => !tr.hidden && !tr.classList.contains('등록줄');
const 칸급 = td => { const l = td.classList; if(흐름빨.some(k => l.contains(k))) return 1; if(흐름주.some(k => l.contains(k))) return 2; if(!l.contains('분류신규') && 흐름노.some(k => l.contains(k))) return 3; return 0; };
function 열빨셈(t){ if(t.classList.contains('품표')) return;   /* v2.421.0 */
  const 머 = t.tHead; if(!머) return;
  const 아래 = [], 차 = [];
  [...머.rows].forEach((tr, ri) => { let c = 0; for(const th of tr.cells){ while(차[ri] && 차[ri][c]) c++; const cs = th.colSpan || 1, rs = th.rowSpan || 1;
    for(let a = 0; a < rs; a++){ 차[ri + a] = 차[ri + a] || []; for(let b = 0; b < cs; b++) 차[ri + a][c + b] = 1; } if(cs === 1) 아래[c] = th; c += cs; } });
  const 수 = [], 몸 = [];
  let ri = 0; for(const tb of t.tBodies) for(const tr of tb.rows){ let c = 0;
    for(const td of tr.cells){ while(몸[ri] && 몸[ri][c]) c++; const cs = td.colSpan || 1, rs = td.rowSpan || 1;
      for(let a = 1; a < rs; a++){ 몸[ri + a] = 몸[ri + a] || []; for(let b = 0; b < cs; b++) 몸[ri + a][c + b] = 1; }
      if(cs === 1 && 셀다(tr)){ const g = 칸급(td); if(g){ const x = 수[c] = 수[c] || [0, 0, 0]; x[g - 1]++; } } c += cs; }
    ri++; }
  const 달 = (th, x) => { if(!th) return; let b = th.querySelector(':scope>.열빨'); const n = x ? x[0] + x[1] + x[2] : 0;
    if(!n){ if(b) b.remove(); return; }
    if(!b){ b = document.createElement('span'); th.appendChild(b); }
    const 클 = '열빨' + (x[0] ? '' : x[1] ? ' 주' : ' 노'); if(b.className !== 클) b.className = 클;
    const g = String(n), m = '빨강 ' + x[0] + ' · 주황 ' + x[1] + ' · 노랑 ' + x[2]; if(b.textContent !== g) b.textContent = g; if(b.title !== m) b.title = m; };
  아래.forEach((th, c) => 달(th, 수[c]));
}
(function(){ const 속 = document.getElementById('속'); if(!속 || !window.MutationObserver) return; let f = 0;
  const 다 = () => { f = 0; 속.querySelectorAll('table').forEach(t => { try{ 열빨셈(t); }catch(e){} }); };
  new MutationObserver(ms => { if(f) return; if(ms.every(m => m.target.nodeType === 1 && (m.target.classList.contains('열빨') || (m.type === 'childList' && [...m.addedNodes, ...m.removedNodes].every(n => n.nodeType === 1 && n.classList.contains('열빨')))))) return; f = requestAnimationFrame(다); })
    .observe(속, { subtree:true, childList:true, attributes:true, attributeFilter:['class','hidden'] });   /* v2.280.0 숨긴 줄도 */
})();
const 기록줄 = [
  ["업체별 단품명에 없는 제품은 등록저장에 들어가지 않음", "품목등록업로드"],
  ["조혼생산제품정보에 있는 제품은 품목등록test서버용에서 체크할 수 없음", "품목등록test서버용"],
  ["입력폼에서 대기·진행중·완료인 줄은 고칠 수 없음", "모든 탭"],
  ["같은 품번이 다른 부속에 쓰이면 등록저장이 막힘", "품목등록업로드"],
  ["새 중분류·소분류 이름은 앞 분류 이름 + _ 로 시작", "품목등록업로드"],
  ["공통반자재 묶음에 도어L과 도어R을 함께 넣지 않음", "공통반자재"],
  ["보드두께·엣지두께는 자재매칭 값이 먼저. 고치려면 자재매칭에서 고침", "품목등록업로드"],
  ["보링수량은 직접 넣은 값이 먼저. 도어는 로앤 명세 값이 자동으로 들어가지 않음", "품목등록업로드"],
  ["2.7T 백판넬은 재단. 타공하는 백판넬은 재단-홀가공을 직접 고름", "품목등록업로드"],
  ["우선순위 1 워크센터만 보냄", "제품별공정별워크센터등록"],
  ["AMT통합가공은 제품마다 AMT 제품단가 한 칸만 넣음. 부속 단가는 자동으로 나뉨", "외주계약등록"],
  ["외주단가 0은 등록할 수 없음. 적용시작일 기본값은 20250101", "외주계약등록"],
  ["부가세포함여부는 NC멤브레인만 처음 값이 빈칸", "외주계약등록"],
];   /* v2.137.0 기록 탭 */
let 공통캐시 = null, 보일캐시 = null, 캐시틀 = 0;   /* v2.119.0 한 차례 안에서 한 번 셈 */
function 캐시비움(){ 셈기억.clear(); 두께표캐시 = null; 바꿈캐시 = null; 공통캐시 = null; 보일캐시 = null; 자재캐시 = null; 제품캐시 = null; try{ 후보캐시 = null; }catch(e){} }
function 캐시예약(){ if(!캐시틀) 캐시틀 = setTimeout(() => { 캐시틀 = 0; 캐시비움(); }, 0); }
/* v2.286.0 품목명·품번 있는 손 공통 묶음(진아 뺌)에 안 묶인 반제품이
   다른 제품 · 같은 합판코드 · 규격 똑같음(돌려도, 0mm) · 도어 L·R 안 섞음 · 잠기지 않음(입력폼 문서 없음) · 품목등록업로드에 나온 줄 · 맞는 묶음이 하나 · 그 제품에서 한 줄만 → 셈으로 그 묶음에 붙임(저장 안 함, g.자동).
   1~2mm · 묶음 둘 · 구분 없는 도어 = 전처럼 「묶기」 후보. 풀기 = #공통 「자동뺌@품번」=1 → 다시 안 붙음. 손 묶음 줄@ 쓸 때 자동 줄은 안 넣음(바꿈). */
let 공통기본 = null, 자동셈중 = false, 자동기억 = new Map();   /* v2.287.0 한 번 붙은 줄 = 합판 견줌을 다시 안 함(붙으면 그 줄 합판이 묶음 값으로 바뀌어 다음 셈에 떨어지고 다시 붙는 것을 2초마다 되풀이 → 온 화면 다시 그림) */
function 공통묶음들(){ if(공통캐시) return 공통캐시; if(자동셈중) return 공통기본 || []; 캐시예약(); const 기 = 공통묶음셈(); let 결 = 기; 자동셈중 = true; 공통기본 = 기;
  try{ 결 = 자동붙임(기); }catch(e){ console.warn('자동붙임', e); } finally{ 자동셈중 = false; } return 공통캐시 = 결; }
function 자동뺌(q){ return String(원값(공통자리, '자동뺌@' + q) || '').trim() === '1'; }
/* v2.289.0 묶음 합판코드 = 공통 품번 줄 값 먼저(전 = 묶인 첫 줄 값 → LS 묶음처럼 묶인 줄 합판이 빈칸이면 묶음이 대상에서 빠짐) · 없으면 묶인 줄 중 처음 나온 값 */
let 묶시트캐시 = null; const 묶시트합 = q => { if(!묶시트캐시){ 묶시트캐시 = new Map(); const pi = 품목칸.indexOf('품번'), hi = 품목칸.indexOf('합판코드'); if(pi >= 0 && hi >= 0) for(const r of [].concat(...품목원.filter(Boolean))){ const p = String(r.v[pi] ?? '').trim(); if(p && !묶시트캐시.has(p)) 묶시트캐시.set(p, String(r.v[hi] ?? '').trim()); } setTimeout(() => { 묶시트캐시 = null; }, 0); } return 묶시트캐시.get(q) || ''; };
const 묶원판 = q => String(값원(q, '합판코드') ?? '').trim() || 묶시트합(q);   /* v2.309.0 묶기 후보 판단 = 원장 근거(값원: 시트 원래 합판·자재매칭 짝·손 값) — 화면·보내기 빈칸 규칙(v2.302 등록 자재만 · v2.303 NC 빈칸)과 따로 */
function 묶음합원(g, 줄){ return 묶원판(g.번) || (줄.map(묶원판).find(Boolean) || ''); }
function 묶음합(g, 줄){ return String(값(g.번, '합판코드') ?? '').trim() || (줄.map(q => String(값(q, '합판코드') ?? '').trim()).find(Boolean) || ''); }
function 자동붙임(기){
  if(!품목칸 || !품목원.length || 품목원.some(x => !x)) return 기;
  const I = k => 품목칸.indexOf(k), pi = I('품번'), ni = I('품명'), ai = I('품목자산분류'), mi = I('모품목(상위 품번)'), gi = I('규격'), 트 = (r, i) => String(r.v[i] ?? '').trim();
  const 원줄 = [].concat(...품목원.filter(Boolean)), 크기 = r => (트(r, gi).match(/(\d+(?:\.\d+)?)\s*\*\s*(\d+(?:\.\d+)?)/) || []).slice(1).map(Number), 줄찾 = new Map();
  for(const r of 원줄){ const q = 트(r, pi); if(q && !줄찾.has(q)) 줄찾.set(q, r); }
  const 묶인 = new Set(기.flatMap(g => g.줄)), 범 = 후보범위(원줄);
  /* v2.327.0 완료 묶음(공통 품번·묶인 줄 모두 입력폼 완료 잠김 → 자재매칭 짝을 안 써 합판 값이 빈칸, 예 LS-mrL) = 시트 원래 합판(묶시트합)이 하나로 같으면 그것으로 견줌(합판 값이 있는 묶음은 전과 같음) */
  const 표 = 기.filter(g => g.명 && g.번 && !g.진아).map(g => { const 들 = g.줄.map(q => 줄찾.get(q)).filter(Boolean), 시들 = [...new Set(들.map(z => 묶시트합(트(z, pi))).filter(Boolean))]; return { g, 합:묶음합(g, 들.map(z => 트(z, pi))), 시:시들.length === 1 ? 시들[0] : '', 크:들.map(크기).filter(k => k.length >= 2), 모:new Set(들.map(z => 트(z, mi))), 쪽:new Set(들.map(z => 도어쪽(트(z, pi), 트(z, ni))).filter(Boolean)) }; }).filter(x => (x.합 || x.시) && x.크.length);
  if(!표.length) return 기;
  const 붙 = new Map(), 셈 = new Map();
  for(const r of 원줄){ if(트(r, ai) !== '반제품') continue; const q = 트(r, pi), 모 = 트(r, mi), 명 = 트(r, ni); if(!q || 묶인.has(q) || 붙.has(q) || !범.has(q) || 자동뺌(q) || 등록잠긴번(q) || 폼문서있음(q) || 도어무(q, 명)) continue;
    const 억 = 자동기억.get(q), 합 = 값(q, '합판코드').trim(), 시 = 묶시트합(q), 크 = 크기(r); if((!합 && !억 && !시) || 크.length < 2) continue; const 쪽 = 도어쪽(q, 명);
    const 맞 = 표.filter(x => (억 ? x.g.id === 억 : x.합 ? !!합 && x.합 === 합 : x.시 === 시) && !x.모.has(모) && x.크.some(k => 규같음(k, 크)) && (!쪽 || !x.쪽.size || (x.쪽.size === 1 && x.쪽.has(쪽))));
    if(맞.length !== 1) continue; 붙.set(q, 맞[0].g.id); const k = 맞[0].g.id + '\t' + 모; 셈.set(k, (셈.get(k) || 0) + 1); }
  for(const [q, id] of [...붙]){ const 모 = 트(줄찾.get(q), mi); if(셈.get(id + '\t' + 모) > 1) 붙.delete(q); }   /* 한 제품에서 둘 이상 = 사람이 고름 */
  for(const [q, id] of 붙) 자동기억.set(q, id);
  if(!붙.size) return 기;
  자동저장예약();   /* v2.327.0 붙은 줄 = #공통 줄@ 에 저장(열 때 상태와 상관없이 모든 메뉴가 같은 공통 품번) */
  return 기.map(g => { const 새 = [...붙].filter(([, id]) => id === g.id).map(([q]) => q); return 새.length ? Object.assign({}, g, { 줄:g.줄.concat(새), 자동:새 }) : g; }); }
const 자동줄 = id => new Set(((공통묶음들().find(o => o.id === id) || {}).자동) || []);
/* v2.327.0 — 자동붙임(셈만)은 열 때마다 새로 셈해 어떤 열기에선 안 붙음(12-14 A1-aw12a·b 이동선반 → 외주계약에 원래 품번 4줄). 다 받은 뒤(보내기·입력폼 결과·자재·로그인) 붙은 줄을 그 묶음 `줄@` 에 더해 저장 = 사람 묶음과 같음.
   자동뺌·입력폼 문서 있는 줄·잠긴 줄은 안 넣음 · 다 받기 전 = 기다렸다 다시 · 로그인 없음 = 안 씀(쓰기지킴) */
let 자동저장틀 = 0, 자동저장수 = 0;
function 자동저장예약(){ if(자동저장틀 || 자동저장수 > 200) return; 자동저장틀 = setTimeout(() => { 자동저장틀 = 0; 자동저장수++; try{ 자동저장(); }catch(e){ console.warn('자동붙임 저장', e); } }, 1500); }
function 자동저장(){
  if(!window.폼로그인 || !window.fbRead || !window.fbRead.setDoc) return;
  const 다받음 = 뺌정함 && 등록자재번 && window.폼결과 && 폼결과.다 && 폼결과.다() && 메뉴칩 && 메뉴칩.품목 && 입력새 !== null && !더럽.size && Object.values(보내기들).every(b => b.준비());
  if(!다받음){ 자동저장예약(); return; }
  let n = 0;
  for(const g of 공통묶음들()){ const 자 = (g.자동 || []).filter(q => !자동뺌(q) && !등록잠긴번(q) && !폼문서있음(q)); if(!자.length) continue;
    const 옛 = String(원값(공통자리, '줄@' + g.id) || '').split('|').map(q => q.trim()).filter(Boolean), 새 = [...new Set(옛.concat(자))];
    if(새.length === 옛.length) continue; 더럽.set(열쇠(공통자리, '줄@' + g.id), 새.join('|')); n++; }
  if(!n) return; 캐시비움(); clearTimeout(저장틀); 저장틀 = setTimeout(저장, 300); }
function 공통묶음셈(){
  const 키 = new Set(Object.keys(입력[공통자리] || {})); for(const x of 더럽.keys()) if(x.startsWith(공통자리 + '\t')) 키.add(x.slice(공통자리.length + 1));
  const 손 = [...키].filter(k => k.startsWith('줄@')).map(k => { const id = k.slice(2), 줄 = [...new Set(원값(공통자리, k).split('|').map(x => x.trim()).filter(Boolean))];
    return { id, 줄, 명:원값(공통자리, '명@' + id).trim(), 번:원값(공통자리, '번@' + id).trim(), 대:원값(공통자리, '대@' + id).trim(), 중:원값(공통자리, '중@' + id).trim(), 소:원값(공통자리, '소@' + id).trim() }; }).filter(g => g.줄.length >= 2);
  /* v2.233.0 진아 단가표 줄 = 공통 묶음(부속 하나여도). 고른 부속이 사람이 묶은 공통반자재 품번이면 그 묶음의 부속 모두를 가져옴(그 묶음 중·소분류 이어받음) · 품번을 바꾼 부속 = 원래 품번 */
  const 진 = 진아묶음들.map(g => { const 흡 = [], 줄 = [...new Set(g.줄.flatMap(p => { const m = 손.find(x => x.번 === p); if(m){ 흡.push(m); return m.줄; } return [바꾼원(p) || p]; }))];
    return Object.assign({}, g, { 줄, 흡:흡.map(m => m.번), 대:공통대, 중:g.진중 || 원값(공통자리, '중@' + g.id).trim() || ((흡.find(m => m.중) || {}).중 || ''), 소:g.진소 || 원값(공통자리, '소@' + g.id).trim() || ((흡.find(m => m.소) || {}).소 || '') }); });   /* v2.236.0 중·소 = 단가표 묶음 값 먼저(두 화면 한 자리) */
  const 진줄 = new Set(진.flatMap(g => g.줄));
  return 손.map(g => Object.assign(g, { 줄:g.줄.filter(q => !진줄.has(q)) })).filter(g => g.줄.length >= 2).concat(진)
    .sort((a, b) => 공통차례(a) - 공통차례(b) || (a.id < b.id ? -1 : 1));   /* v2.119.1 저장 뒤에도 같은 차례 */
}
function 공통차례(g){ if(!품목칸) return 0; const pi = 품목칸.indexOf('품번'); let i = 0; for(const z of 품목원){ for(const r of (z || [])){ if(g.줄.includes(String(r.v[pi] ?? '').trim())) return i; i++; } } return i; }
/* v2.119.1 표를 새로 만들어도 열 너비·민 자리 그대로 */
function 너비읽기(통){ const t = 통 && 통.isConnected && 통.querySelector && 통.querySelector('table'); if(!t || !t.tHead) return null; const 머 = t.tHead.rows[t.tHead.rows.length - 1];
  return [...머.cells].map(c => [c.firstChild ? c.firstChild.textContent : '', c.getBoundingClientRect().width]); }   /* v2.165.0 빨강 숫자(.열빨) 뺀 머리 글자 */
function 너비지킴(통, 너){ const t = 통 && 통.querySelector && 통.querySelector('table'); if(!너 || !t || !t.tHead) return; const 머 = t.tHead.rows[t.tHead.rows.length - 1];
  [...머.cells].forEach((c, i) => { const x = 너[i]; if(x && x[0] === (c.firstChild ? c.firstChild.textContent : '') && x[1] > 0) c.style.minWidth = Math.round(x[1]) + 'px'; }); }
function 품목표다시(){ const 옛 = 받은[품목시트], 자리 = 옛 && 옛.isConnected ? [옛.scrollLeft, 옛.scrollTop] : null, 너 = 너비읽기(옛);
  받은[품목시트] = 표만들기(품목칸, [].concat(...품목조각), 품목시트); 너비지킴(받은[품목시트], 너);
  if(고른===품목시트){ document.getElementById('속').replaceChildren(받은[품목시트], ...(받은[품목시트].__폐기 ? [받은[품목시트].__폐기] : [])); if(자리){ 받은[품목시트].scrollLeft = 자리[0]; 받은[품목시트].scrollTop = 자리[1]; } } }
let 공통판 = '';
/* v2.202.0 —
   품목자산분류 반제품 줄 품목대·중·소분류 = 반제품분류(입력폼 5 분류 제상품 완료 2003018 / 2002121 / 2001272) · 공통부속 묶음(대@ 있음, v2.193) 줄은 그대로 · 입력폼 품목 문서 있는 줄은 뒤 v2.194 가 그 문서 분류로 */
const 반제품분류 = ['재공품','재공품_재공품','재공품_재공품_재공품'];
function 반분류적용(r){ if(!품목칸 || !r) return r; const ai = 품목칸.indexOf('품목자산분류'); if(String(r.v[ai] ?? '').trim() !== '반제품') return r;
  if(r.공묶){ const g = 공통묶음들().find(x => x.id === r.공묶); if(g && g.대) return r; }
  const ix = 품분류칸.map(c => 품목칸.indexOf(c)); if(ix.some(i => i < 0) || ix.every((i, j) => String(r.v[i] ?? '').trim() === 반제품분류[j])) return r;
  const v = r.v.slice(); ix.forEach((i, j) => { if(!(r.손분류 && r.손분류[j])) v[i] = 반제품분류[j]; }); return Object.assign({}, r, { v }); }   /* v2.220.0 손 값 칸은 그대로 */
function 공통적용(){ return 품목칸 ? 조혼겹뺌(판줄넣기(공통적용앞())) : 품목원.slice(); }
/* v2.425.6 조혼생산제품정보에서 넘긴 제품과 품번이 같은 시트 제품(과 그 부속)은 줄에서 뺌 — 전: 보내기에 시트 줄이 먼저 잡혀 분류가 빈칸, BOM·소요자재에 옛 부속이 섞임(비르케) */
function 조혼겹뺌(조각){ const [pi, ai, mi] = ['품번','품목자산분류','모품목(상위 품번)'].map(c => 품목칸.indexOf(c)), 글 = (r, i) => i < 0 ? '' : String(r.v[i] ?? '').trim();
  const 제 = new Set(조혼줄.filter(r => 글(r, ai) === '제품').map(r => 글(r, pi)).filter(Boolean)); if(!제.size) return 조각;
  return 조각.map(z => z && z.some(r => !r.조혼 && (제.has(글(r, pi)) || 제.has(글(r, mi)))) ? z.filter(r => r.조혼 || !(제.has(글(r, pi)) || 제.has(글(r, mi)))) : z); }
function 공통적용앞(){
  const ni = 품목칸.indexOf('품명'), pi = 품목칸.indexOf('품번'), ai = 품목칸.indexOf('품목자산분류'), mi = 품목칸.indexOf('모품목(상위 품번)'), m = new Map();
  for(const g of 공통묶음들()) for(const q of g.줄) if(!m.has(q)) m.set(q, g);
  const 바꿈 = 품번바꿈들();
  return 품목원.map(z => z && z.map(r => { const q = String(r.v[pi] ?? '').trim(), g = String(r.v[ai] ?? '').trim()==='반제품' && m.get(q); if(!g) return r;
    const v = r.v.slice(); if(g.명) v[ni] = g.명; if(g.번) v[pi] = g.번; if(g.대){ [['품목대분류', g.대], ['품목중분류', g.중], ['품목소분류', g.소]].forEach(([c, x]) => { const i = 품목칸.indexOf(c); if(i >= 0) v[i] = x; }); }   /* v2.193.0 공통부속 대분류 */ return Object.assign({}, r, { v, 공원:q, 공묶:g.id, 원명:String(r.v[ni] ?? '').trim() }); }))
    .map(z => z && z.map(반분류적용))   /* v2.202.0 반제품 품목 분류 = 재공품 / 재공품_재공품 / 재공품_재공품_재공품(공통부속 대@ 묶음 줄 뺌) */
    .map(z => z && z.map(r => { const q = String(r.v[pi] ?? '').trim(), 새 = !r.공묶 && String(r.v[ai] ?? '').trim()==='반제품' && 바꿈.get(q); if(!새) return r;   /* v2.126.0 품번 바꿈 */
      const v = r.v.slice(); v[pi] = 새; return Object.assign({}, r, { v, 번원:q }); }))
    .map(z => z && z.map(r => { const 자 = String(r.v[ai] ?? '').trim(), q = String(r.v[pi] ?? '').trim();   /* v2.165.0 제품 품번 바꿈 = 제품 줄 + 그 반제품 모품목 */
      if(자==='제품'){ const 새 = 바꿈.get(q); if(!새) return r; const v = r.v.slice(); v[pi] = 새; return Object.assign({}, r, { v, 번원:q }); }
      if(자==='반제품' && mi>=0){ const 모 = String(r.v[mi] ?? '').trim(), 새 = 바꿈.get(모); if(!새) return r; const v = r.v.slice(); v[mi] = 새; return Object.assign({}, r, { v, 모원:모 }); }
      return r; }))
    .map(z => z && z.map(r => 손분류적용(r, pi)))
    .map(z => z && z.map(r => { const 폼 = 폼품분류(String(r.v[pi] ?? '').trim()); if(!폼) return r; const v = r.v.slice(); let 바 = false;   /* v2.194.0 입력폼 품목 문서 있는 줄 = 그 문서 분류 */
      ['품목대분류','품목중분류','품목소분류'].forEach((c, j) => { const i = 품목칸.indexOf(c); if(i >= 0 && String(v[i] ?? '').trim() !== 폼[j]){ v[i] = 폼[j]; 바 = true; } }); return 바 ? Object.assign({}, r, { v }) : r; }))
    .concat(조혼줄.length ? [조혼줄.map(r => 손분류적용(r, pi)).map(r => { const x = 반분류적용(r); if(x === r) return r; const 폼 = 폼품분류(String(x.v[pi] ?? '').trim()); if(!폼) return x; const v = x.v.slice(); ['품목대분류','품목중분류','품목소분류'].forEach((c, j) => { const i = 품목칸.indexOf(c); if(i >= 0) v[i] = 폼[j]; }); return Object.assign({}, x, { v }); })] : []);   /* v2.159.0 조혼생산제품정보 줄 = 끝 조각 · v2.202.0 반제품 분류(입력폼 문서 있으면 그 분류) */
}
/* v2.194.0 — 입력폼 품목 문서(폼결과, bd 이음)가 있는 품번 = 품목대·중·소분류 = 그 문서 small(「대 > 중 > 소」) */
function 폼품분류(p){ if(!p || !window.폼결과 || !폼결과.문서) return null; const d = 폼결과.문서('품목', p); if(!d) return null; const x = String(d.small ?? '').split('>').map(t => t.trim()); return x.length === 3 && x.every(Boolean) ? x : null; }
function 폼분류판(){ const 결 = window.폼결과 && 폼결과.결과 ? 폼결과.결과('품목') : null; if(!결) return ''; return Object.keys(결).sort().map(k => { const d = 폼결과.문서('품목', k); return k + '=' + (d ? String(d.small ?? '') : ''); }).join('\n'); }
function 손분류적용(r, pi){ const q = String(r.v[pi] ?? '').trim(); if(!q || r.공묶) return r; const 손 = 품분류칸.map(c => String(원값(q, c) ?? '').trim()); if(!손.some(Boolean)) return r;   /* v2.220.0 품목 분류 손 값 = 자동값보다 먼저(공통 묶음 줄 = 공통반자재 탭) */
  const v = r.v.slice(); 품분류칸.forEach((c, j) => { const i = 품목칸.indexOf(c); if(i >= 0 && 손[j]) v[i] = 손[j]; }); return Object.assign({}, r, { v, 손분류:손 }); }
function 손분류판(){ const 목 = new Map(); for(const [p, o] of Object.entries(입력 || {})) for(const c of 품분류칸) if(o && o[c] != null) 목.set(열쇠(p, c), o[c]);
  for(const [x, v] of 더럽) if(품분류칸.includes(x.split('\t')[1])) 목.set(x, v); return [...목].map(x => x.join('\t')).sort().join('\n'); }   /* v2.399.0 저장 전·뒤 = 같은 글(전 = 「더」 표시로 두 번 바뀜) */
let 손분류본 = '';
/* v2.399.0 품목 분류 손 값은 다른 메뉴 셈에 안 쓰임 → 품목 줄 값과 그 표의 분류 칸·신규 표시·줄 표시·품목 단추만 고침(표 안 새로 만듦) */
function 분류만고침(){
  손분류본 = 손분류판(); if(!품목원.length || 품목원.some(x => !x)) return; 캐시비움(); 품목조각 = 공통적용(); 셈기억.clear(); 캐시비움();
  const 통 = 받은[품목시트]; if(!통 || !통.querySelectorAll) return;
  통.querySelectorAll(품분류칸.map(k => `td[data-k="${k}"]`).join(',')).forEach(td => { if(td.classList.contains('편집중')) return; const p = td.parentNode.dataset.p, k = td.dataset.k; 글넣기(td, 값(p, k)); });
  품목분류칠(통); 잠김칠(통); 못칠();
  document.querySelectorAll('#고름 .흐름줄 .chip[data-u]').forEach(b => { if(b.dataset.u === 품목시트 && !b.dataset.t) 흐름단추칠(b); });
  try{ if(window.등록저장칠) 등록저장칠(); }catch(e){} }
function 공통확인(){   /* 묶음·이름·번호가 바뀌면 품목 줄을 다시 셈 → 모든 탭 */
  const 판 = JSON.stringify([[...판지도], 공통묶음들(), [...품번바꿈들()], 폼분류판(), 색판()]);   /* v2.220.0 품목 분류 손 값 */   /* v2.218.0 색상 */ if(판 === 공통판){ if(손분류판() !== 손분류본) 분류만고침(); return false; } 공통판 = 판; 손분류본 = 손분류판();   /* v2.126.0 품번 바꿈도 */
  if(!품목원.length || 품목원.some(x => !x)) return false;
  캐시비움(); 품목조각 = 공통적용(); 셈기억.clear(); 캐시비움();   /* v2.287.0 품목표 다시 그림 = 아래 고른제품바뀜 → 품목다시 한 번(전 = 여기서 한 번 더) */
  try{ 고른제품바뀜(); }catch(e){ try{ if(받은[품목시트]) 품목표다시(); }catch(e2){} }
  return true;
}
const 공통번묶 = p => 공통묶음들().find(g => g.번 && g.번 === p) || null;
const 공통비교칸 = ['공정흐름','결보호','보링수량','경첩보링수량','보드두께','엣지두께','합판코드','필름코드','엣지W','엣지D'];
function 공통다름(p, k){ const g = 공통번묶(p); if(!g) return null; const 들 = [...new Set(g.줄.map(q => 원값(q, k).trim() || (동일칸.has(k) ? ((동일값(q, k) || {}).v || '') : '')).filter(Boolean))]; return 들.length > 1 ? 들 : null; }
/* v2.130.0 규격 똑같음(돌려도) = 「묶기」 · 1~2mm 차이 = 「질문」(누르면 묻고 묶음) */
const 규열쇠 = k => [...k].sort((a, b) => a - b).join('*');
const 규같음 = (a, b) => 규열쇠(a) === 규열쇠(b);
function 규차이(들){ const 셈 = new Map(); 들.forEach(k => { const x = 규열쇠(k); 셈.set(x, (셈.get(x) || 0) + 1); }); return [...셈].sort((a, b) => b[1] - a[1]); }
/* v2.130.0 입력폼 품목등록 완료 품번이 영림원과 맞춰졌는지(입력폼 ylwSure 와 같은 셈) */
let 완료동기 = new Map();
const 동기안됨 = 번 => null;   /* v2.183.0 걷음: 입력폼 완료면 완료(옛 「영림원 불러오기」 확인 표시로 빨강 안 함) */
const 동기말 = x => '입력폼 품목등록 완료 — 영림원과 동기화 안 됨' + (x.차이 ? '(영림원과 다름: ' + x.차이 + ')' : '(영림원에서 불러오기로 확인 안 됨)');
/* v2.189.0 — 도어L(품번 doL · 품명 끝 「도어L」) 과 도어R(doR · 「도어R」) 은 한 묶음에 섞지 않음 ·
   구분 없는 도어(-do_ · 「도어」)·도어 아닌 것은 어느 쪽과도 묶임(지금 규칙 그대로) · 이미 섞인 묶음은 공통반자재 탭 빨강 표시만 */
function 도어쪽(q, 명){ q = String(q ?? ''); const 꼬 = String(명 ?? '').split('_').pop().trim(); if(/doL/.test(q) || 꼬 === '도어L') return 'L'; if(/doR/.test(q) || 꼬 === '도어R') return 'R'; return ''; }
const 도어무 = (q, 명) => !도어쪽(q, 명) && (/-do(?:_|$)/.test(String(q ?? '')) || String(명 ?? '').split('_').pop().trim() === '도어');   /* 구분 없는 도어 = 어느 쪽에 넣을지 사람이 고름(저절로 안 정함) */
function 원명of(q){ if(!품목칸) return ''; const pi = 품목칸.indexOf('품번'), ni = 품목칸.indexOf('품명'); for(const z of 품목원) for(const r of (z || [])) if(String(r.v[pi] ?? '').trim() === q) return String(r.v[ni] ?? '').trim(); return ''; }
function 줄쪽들(줄){ return new Set((줄 || []).map(q => 도어쪽(q, 원명of(q))).filter(Boolean)); }
function 공통후보(){   /* 다른 제품 · 합판코드 같음 · 규격 ±2mm — 아직 안 묶인 반제품 · v2.277.0 동일속성 묶음 조건 뺌 */
  if(!품목칸) return new Map();
  const I = k => 품목칸.indexOf(k), pi = I('품번'), ni = I('품명'), ai = I('품목자산분류'), mi = I('모품목(상위 품번)'), gi = I('규격'), 트 = (r, i) => String(r.v[i] ?? '').trim();
  const 묶인 = new Set(공통묶음들().flatMap(g => g.줄)), 통 = new Map();
  const 원줄 = [].concat(...품목원.filter(Boolean)), 줄찾 = q => 원줄.find(z => 트(z, pi)===q), 크기 = r => (트(r, gi).match(/(\d+(?:\.\d+)?)\s*\*\s*(\d+(?:\.\d+)?)/) || []).slice(1).map(Number);
  const 범 = 후보범위(원줄);   /* v2.200.0 후보 = 품목등록업로드에 나온 줄만 */
  const 맞2 = (a, b) => (Math.abs(a[0]-b[0]) <= 2 && Math.abs(a[1]-b[1]) <= 2) || (Math.abs(a[0]-b[1]) <= 2 && Math.abs(a[1]-b[0]) <= 2);
  const 기존 = 공통묶음들().filter(g => g.명 && g.번 && !g.진아).map(g => { const 들 = g.줄.map(줄찾).filter(Boolean); return { g, 합:묶음합원(g, 들.map(z => 트(z, pi))), 크:들.map(크기).filter(x => x.length >= 2), 모:들.map(z => 트(z, mi)), 쪽:new Set(들.map(z => 도어쪽(트(z, pi), 트(z, ni))).filter(Boolean)) }; }).filter(x => x.합 && x.크.length);
  const 기존찾 = r => { const q = 트(r, pi), 합 = 묶원판(q), 크 = 크기(r); if(!합 || 크.length < 2) return null; const 쪽 = 도어쪽(q, 트(r, ni)), 맞쪽 = x => !쪽 || !x.쪽.size || (x.쪽.size === 1 && x.쪽.has(쪽));   /* v2.189.0 */
    if(도어무(q, 트(r, ni))){ const 들 = 기존.filter(x => x.합===합 && x.크.some(k => 맞2(k, 크))); return 들.length === 1 ? 들[0] : null; }   /* v2.189.0 구분 없는 도어 = 맞는 묶음이 하나일 때만 · 여럿(L·R)이면 공통반자재 탭에서 고름 */
    return 기존.find(x => 맞쪽(x) && x.합===합 && x.크.some(k => 규같음(k, 크))) || 기존.find(x => 맞쪽(x) && x.합===합 && x.크.some(k => 맞2(k, 크))) || null; };   /* v2.129.0 이름·번호 있는 묶음에 맞으면 그 묶음 후보가 먼저 */
  for(const r of 원줄){ if(트(r, ai)!=='반제품') continue; const q = 트(r, pi), 모 = 트(r, mi), 묶 = 동일묶음[모] || ''; if(!q || 묶인.has(q) || !범.has(q) || 기존찾(r)) continue;
    const 합 = 묶원판(q), 크 = (트(r, gi).match(/(\d+(?:\.\d+)?)\s*\*\s*(\d+(?:\.\d+)?)/) || []).slice(1).map(Number); if(!합 || 크.length < 2) continue;
    const 열 = 합; if(!통.has(열)) 통.set(열, []); 통.get(열).push({ q, 모, 명:트(r, ni), w:크[0], d:크[1], 묶, 합, 쪽:도어쪽(q, 트(r, ni)) || (도어무(q, 트(r, ni)) ? '무' : '') }); }
  const 결 = new Map();
  for(const 들 of 통.values()){ const 위 = 들.map((_, i) => i), 뿌 = i => 위[i]===i ? i : (위[i] = 뿌(위[i])), 쪽 = 들.map(x => x.쪽);   /* v2.189.0 무리마다 도어 쪽 — L·R 안 섞음 */
    const 맞 = (a, b) => (Math.abs(a.w-b.w) <= 2 && Math.abs(a.d-b.d) <= 2) || (Math.abs(a.w-b.d) <= 2 && Math.abs(a.d-b.w) <= 2);
    for(let i=0;i<들.length;i++) for(let j=i+1;j<들.length;j++) if(들[i].모 !== 들[j].모 && 맞(들[i], 들[j])){ const a = 뿌(i), b = 뿌(j); if(a === b || (쪽[a] && 쪽[b] && 쪽[a] !== 쪽[b])) continue; 위[a] = b; 쪽[b] = 쪽[b] || 쪽[a]; }
    const 무리 = new Map(); 들.forEach((x, i) => { const k = 뿌(i); if(!무리.has(k)) 무리.set(k, []); 무리.get(k).push(x); });
    for(const 줄 of 무리.values()){ const 모들 = [...new Set(줄.map(x => x.모))]; if(모들.length < 2) continue;
      const 차 = 규차이(줄.map(x => [x.w, x.d]));
      const g = { id:줄[0].q, 줄:[...new Set(줄.map(x => x.q))], 모들, 묶:줄[0].묶, 합:줄[0].합, 규:줄.map(x => x.w + '*' + x.d), 질문:차.length > 1, 차, 규별:줄.map(x => [x.q, 규열쇠([x.w, x.d])]) };
      for(const x of 줄) 결.set(x.q, g); } }
  /* v2.129.0 품목명·품번이 들어간 공통 묶음과 합판코드 같고 규격 ±2mm 인
     안 묶인 반제품(동일속성 묶음 상관없음 — 새 후보보다 먼저) = 그 묶음에 더할 후보 · 「묶기」 = 그 묶음 줄@id 에 더함(이름·번호 그대로) */
  const 더 = new Map();
  for(const r of 원줄){ if(트(r, ai)!=='반제품') continue; const q = 트(r, pi); if(!q || 묶인.has(q) || 결.has(q) || !범.has(q)) continue;
    const 크 = 크기(r), e = 기존찾(r); if(!e) continue;
    if(!더.has(e.g.id)) 더.set(e.g.id, { e, 새:[] }); 더.get(e.g.id).새.push({ q, 모:트(r, mi), 규:크.join('*') }); }
  for(const { e, 새 } of 더.values()){ const 차 = 규차이(e.크.concat(새.map(x => x.규.split('*').map(Number))));
    const c = { id:e.g.id, 줄:[...new Set(e.g.줄.concat(새.map(x => x.q)))], 모들:[...new Set(e.모.concat(새.map(x => x.모)))], 합:e.합, 규:e.크.map(k => k.join('*')).concat(새.map(x => x.규)), 기존:e.g, 질문:차.length > 1, 차,
      규별:e.g.줄.map(q => { const z = 줄찾(q), k = z ? 크기(z) : []; return [q, k.length >= 2 ? 규열쇠(k) : '']; }).filter(x => x[1]).concat(새.map(x => [x.q, 규열쇠(x.규.split('*').map(Number))])) };
    결.set(e.g.id, c); for(const x of 새) 결.set(x.q, c); }
  return 결;
}
/* v2.133.0 공통반자재 탭 묶음마다 더하기·빼기.
   더할 후보 = 원장(합판코드) 같고 규격 같거나 1~2mm 인 반제품 · 안 묶인 것 + 다른 묶음에 든 것(옮김) · 고를 때 1~2mm·옮김이면 묻기 */
/* v2.193.0 공통반자재 탭 품목대·중·소분류 — 대@ 있는 묶음 = 대 「공통부속」(고정) · 중·소 = 입력(드롭 = 입력폼 완료 제상품 분류 중 그 대분류) · 빈칸 빨강 · 대_중_소 꼴 아님 빨강 · 입력폼에 없으면 노랑 / 대@ 없는 묶음(그 전 묶음) = 묶인 첫 줄 값(읽기) */
function 공통분류칸(g, 첫){ { const 폼 = 폼품분류(g.번); if(폼) return 폼.map(v => ({ v, 참:1, t:'입력폼 품목 문서 분류 — ' + 폼.join(' > ') })); }   /* v2.194.0 */
  const 칸 = ['품목대분류','품목중분류','품목소분류'].map(c => { const i = 품목칸.indexOf(c); return i < 0 ? '' : String(첫.v[i] ?? '').trim(); });
  if(!g.대) return 칸.map(v => ({ v, 참:1, t:'묶인 줄 분류(공통부속 전 묶음 — 그대로)' }));
  const 완 = 폼품목분류, 칠 = (o, i, 앞) => { const v = String(o.v ?? '').trim(); if(!v) return o;
    if(!v.startsWith(앞 + '_') || v.length <= 앞.length + 1) return Object.assign(o, { 꼭:1, 모:'대_중_소 꼴 아님 — 「' + 앞 + '_」 로 시작' });
    const 경 = [g.대, g.중, g.소].slice(0, i + 1); if(완 && !완.some(x => 경.every((y, j) => x[j] === y))) { o.신 = '신규 — 입력폼 완료 품목 분류(제상품)에 「' + 경.join(' > ') + '」 없음'; o.분신 = 1; } return o; };
  return [{ v:g.대, 참:1, t:'공통부속 묶음 — 품목대분류 고정' },
    칠(진분(Object.assign(글칸(공통자리, '중@' + g.id, '', '품목중분류 — 묶인 줄 모두', '품목중분류'), { 드롭:1 }), g, g.중), 1, g.대),
    칠(진분(Object.assign(글칸(공통자리, '소@' + g.id, '', '품목소분류 — 묶인 줄 모두', '품목소분류'), { 드롭:1 }), g, g.소), 2, g.중 || (g.대 + '_'))]; }
/* v2.236.0 — 진아 공통부속 중·소 = 창고 _진아거래명세.묶음[대표 원열쇠].중·소 한 자리(보드매입현황 단가표와 같은 값) · 대 = 「공통부속」 고정(v2.193) · 고침 = 진아분류쓰기 */
function 진분(o, g, v){ if(!g.진아) return o; o.v = v || ''; if(String(o.v).trim()){ delete o.꼭; delete o.모; } else if(!o.꼭) Object.assign(o, { 꼭:1, 모:'꼭 채울 칸 — ' + (o.편.k.startsWith('중@') ? '품목중분류' : '품목소분류') }); return o; }
function 진아분류쓰기(g, 종, v){ const { doc, setDoc } = window.fbRead; if(!setDoc || !g || !g.키) return;
  setDoc(doc(window.db, 'artifacts','vivivic-4b7ef','public','data','발주역입력_영림원폼',g.문서 || '_진아거래명세'), { 묶음:{ [g.키]:{ [종]:String(v ?? '').trim() } } }, { merge:true })
    .then(() => 폼상태('저장됨 ' + new Date().toLocaleTimeString('ko-KR',{hour:'2-digit',minute:'2-digit'})), e => 큰알림('⚠ 진아 단가표 분류를 저장하지 못했습니다 — ' + ((e && (e.code || e.message)) || ''))); }
/* v2.198.0 후보 = ① 그 묶음에 묶인 줄 원래 품명·품번 ② 다른 공통 묶음 중 공통 품번이 입력폼 품목 완료이고 같은 규칙(기존 묶음 더하기 판단 그대로 — 원장(합판코드) 같음 · 규격 ±2mm(돌려도) · 도어 L·R 안 섞음)인 것의 입력폼 문서 품명·품번 · 짝 자동 채움 없음 */
function 공통명번후보(id){ const g = 공통묶음들().find(x => x.id === id); if(!g || !품목칸) return [];
  const I = k => 품목칸.indexOf(k), pi = I('품번'), ni = I('품명'), gi = I('규격'), 트 = (r, i) => String(r.v[i] ?? '').trim(), 원줄 = [].concat(...품목원.filter(Boolean));
  const 크기 = r => (트(r, gi).match(/(\d+(?:\.\d+)?)\s*\*\s*(\d+(?:\.\d+)?)/) || []).slice(1).map(Number);
  const 맞2 = (a, b) => (Math.abs(a[0]-b[0]) <= 2 && Math.abs(a[1]-b[1]) <= 2) || (Math.abs(a[0]-b[1]) <= 2 && Math.abs(a[1]-b[0]) <= 2);
  const 들 = 원줄.filter(z => g.줄.includes(트(z, pi))), 목 = [], 본 = new Set();
  for(const z of 들){ const k = 트(z, pi) + '\t' + 트(z, ni); if(본.has(k)) continue; 본.add(k); 목.push({ 명:트(z, ni), 번:트(z, pi), 덧:'묶인 줄 — 모품목 ' + 트(z, I('모품목(상위 품번)')) }); }
  if(!들.length) return 목;
  const 원 = 묶원판(트(들[0], pi)), 크들 = 들.map(크기).filter(k => k.length >= 2), 쪽 = 줄쪽들(g.줄), 결 = (window.폼결과 && 폼결과.결과 && 폼결과.결과('품목')) || {};
  for(const h of 공통묶음들()){ if(h.id === id || !h.번 || !결[h.번] || 결[h.번].상태 !== '완료') continue;
    const hd = 원줄.filter(z => h.줄.includes(트(z, pi))); if(!hd.length || 묶원판(트(hd[0], pi)) !== 원) continue;
    if(!hd.map(크기).filter(k => k.length >= 2).some(k => 크들.some(x => 맞2(x, k)))) continue;
    const 쪽h = 줄쪽들(h.줄); if(쪽.size && 쪽h.size && [...쪽].some(x => !쪽h.has(x))) continue;
    const d = 폼결과.문서 ? 폼결과.문서('품목', h.번) : null, 명 = String((d && d.name) || h.명 || '').trim(), 번 = String((d && d.code) || h.번).trim();
    const kk = 번 + '\t' + 명; if(본.has(kk)) continue; 본.add(kk); 목.push({ 명, 번, 덧:'입력폼 품목 완료 공통' }); }
  return 목; }
/* v2.192.0 — 더할 후보 = 입력폼 품목 문서 없는 보통 줄만(다른 묶음에 든 줄 = 그 묶음 공통 품번 문서) */
const 폼문서있음 = p => { const mm = 메뉴칩.품목; if(!mm || !p) return false; const c = mm.get(p) || mm.get(바꾼원(p)) || {}; return ['대기', '진행중', '완료', '오류'].some(t => c[t]); };
/* v2.200.0 — 묶기 후보(공통후보 · 더할 후보 · 더하기 줄 드롭) = 품목등록업로드에 나온 줄(한제품번호 — 테스트서버용 체크 · 조혼 체크) + 입력폼 품목 완료 공통반자재(같은 규칙 — v2.198 품목명·품번 드롭과 같음) · 이미 묶인 줄은 그대로 */
const 후보범위 = 원줄 => 전체로(() => 한제품번호(품목칸, 원줄 || [].concat(...품목원.filter(Boolean)))) || new Set();   /* v2.224.0 공통반자재 = 설정(전체) */
function 공통더후보(id){ const g = 공통묶음들().find(x => x.id===id); if(!g || !품목칸) return [];
  const I = k => 품목칸.indexOf(k), pi = I('품번'), ni = I('품명'), ai = I('품목자산분류'), gi = I('규격'), 트 = (r, i) => String(r.v[i] ?? '').trim(), 원줄 = [].concat(...품목원.filter(Boolean));
  const 크기 = r => (트(r, gi).match(/(\d+(?:\.\d+)?)\s*\*\s*(\d+(?:\.\d+)?)/) || []).slice(1).map(Number), 숫 = k => 규열쇠(k).split('*').map(Number);
  const 차mm = (a, b) => Math.max(...숫(a).map((v, j) => Math.abs(v - 숫(b)[j])));
  const 들 = 원줄.filter(z => g.줄.includes(트(z, pi))); if(!들.length) return [];
  const 원 = 묶원판(트(들[0], pi)), 크들 = 들.map(크기).filter(k => k.length >= 2); if(!원 || !크들.length) return [];
  const 다른묶 = new Map(); 공통묶음들().forEach(h => { if(h.id!==id) h.줄.forEach(q => 다른묶.set(q, h)); });
  const 목 = [], 본 = new Set(g.줄.concat(공통묶음들().filter(h => h.진아).flatMap(h => h.줄))), 범 = 후보범위(원줄);   /* v2.233.0 진아 단가표 부속 = 옮길 후보 아님 */
  for(const r of 원줄){ if(트(r, ai)!=='반제품') continue; const q = 트(r, pi); if(!q || 본.has(q)) continue; 본.add(q); if(!범.has(q)) continue;   /* v2.200.0 */
    if(묶원판(q) !== 원) continue; const k = 크기(r); if(k.length < 2) continue;
    { const 쪽 = 도어쪽(q, 트(r, ni)), 묶쪽 = 줄쪽들(g.줄); if(쪽 && 묶쪽.size && !(묶쪽.size === 1 && 묶쪽.has(쪽))) continue; }   /* v2.189.0 도어 L·R 안 섞음 */
    const mm = Math.min(...크들.map(x => 차mm(x, k))); if(mm > 2) continue;
    const h = 다른묶.get(q); if(폼문서있음(h ? (h.번 || q) : q)) continue;   /* v2.192.0 입력폼에 문서 있는 줄(대기·진행중·완료·오류) = 후보 아님 */
    목.push({ v:q, 글:트(r, ni), 덧:[원, k.join('*') + (mm ? ' (' + mm + 'mm 다름)' : ''), h ? '묶음 ' + (h.명 ? '「' + h.명 + '」' : '이름 없음') : ''].filter(Boolean).join(' · '), mm, h, 규:k.join('*') }); }
  { const 결 = (window.폼결과 && 폼결과.결과 && 폼결과.결과('품목')) || {}, 쪽 = 줄쪽들(g.줄), 완 = [];   /* v2.200.0 ② 입력폼 품목 완료 공통반자재(같은 규칙 — 원장 같음 · 규격 ±2mm · 도어 L·R 안 섞음) — 고르면 이 묶음 품목명·품번 = 그 입력폼 문서(v2.198 드롭과 같은 길) */
    for(const h of 공통묶음들()){ if(h.id === id || !h.번 || h.번 === g.번 || !결[h.번] || 결[h.번].상태 !== '완료') continue;
      const hd = 원줄.filter(z => h.줄.includes(트(z, pi))); if(!hd.length || 묶원판(트(hd[0], pi)) !== 원) continue;
      const hk = hd.map(크기).filter(k => k.length >= 2); if(!hk.length) continue; const mm = Math.min(...hk.map(k => Math.min(...크들.map(x => 차mm(x, k))))); if(mm > 2) continue;
      const 쪽h = 줄쪽들(h.줄); if(쪽.size && 쪽h.size && [...쪽].some(x => !쪽h.has(x))) continue;
      const d = 폼결과.문서 ? 폼결과.문서('품목', h.번) : null, 명 = String((d && d.name) || h.명 || '').trim(), 번 = String((d && d.code) || h.번).trim();
      if(목.some(o => o.v === 번) || 완.some(o => o.v === 번)) continue;
      완.push({ v:번, 글:명, 덧:[원, hk[0].join('*') + (mm ? ' (' + mm + 'mm 다름)' : ''), '입력폼 품목 완료 공통'].join(' · '), mm, 규:hk[0].join('*'), 완:h, 명 }); }
    return 목.sort((a, b) => a.mm - b.mm).concat(완.sort((a, b) => a.mm - b.mm)); } }
let 후보캐시 = null; const 후보들 = () => { if(!후보캐시){ 후보캐시 = 공통후보(); setTimeout(() => { 후보캐시 = null; }, 0); } return 후보캐시; };
function 공통td(r, p, 반){
  if(!반) return '<td class="막음" data-k="공통"></td>';
  if(r.공묶){ const g = 공통묶음들().find(x => x.id===r.공묶); if(!g) return '<td></td>';
    const 모 = [...new Set([].concat(...품목원.filter(Boolean)).filter(z => g.줄.includes(String(z.v[품목칸.indexOf('품번')] ?? '').trim())).map(z => String(z.v[품목칸.indexOf('모품목(상위 품번)')] ?? '').trim()))];
    const 동 = g.번 ? 동기안됨(g.번) : null;   /* v2.130.0 */
    const 빈 = !g.명 || !g.번 || !!동, 말 = `여러 제품에 중복되는 공통반자재 — 제품 ${모.length}: ${모.join(' · ')}` + (!g.명 || !g.번 ? ' · 꼭 채울 칸 — 공통반자재 품목명·품번 빈칸(입력설정 공통반자재)' : '') + (동 ? ' · ' + 동기말(동) : '');
    if((g.자동 || []).includes(r.공원)) return `<td class="공묶 공자동묶${빈 ? ' 꼭' : ''}" data-k="공통" data-자동="${글(r.공원)}" title="${글('저절로 묶임 — 묶음 ' + (g.명 || g.id) + ' 와 같은 합판 · 사이즈 · ' + 말)}">공통</td>`;   /* v2.286.0 */
    return `<td class="공묶${빈 ? ' 꼭' : ''}" data-k="공통"${g.진아 ? '' : ` data-묶="${글(g.id)}"`} title="${글(말 + (g.진아 ? ' · ' + (g.처 || '진아산업') + ' 단가표 줄 — 풀기·이름은 단가표에서' : ''))}">공통</td>`; }   /* v2.233.0 */
  const c = 후보들().get(p);
  const 차말 = c && c.질문 ? ' · 규격 차이(mm): ' + c.차.map(([k, n]) => k + ' ' + n + '줄').join(' / ') + ' — 누르면 묻고 묶음' : '';   /* v2.130.0 · v2.131.0 칸 글은 「묶기」 */
  if(c && c.질문) return `<td class="공후보" data-k="공통" data-후보="${글(c.id)}" title="${글(`공통반자재 후보 — ` + (c.기존 ? `공통 묶음 「${c.기존.명}」(${c.기존.번}) 에 더함 · ` : '') + `원장 ${c.합} · 규격 ${[...new Set(c.규)].join(' / ')}` + 차말 + ` — 제품 ${c.모들.length}: ${c.모들.join(' · ')}`)}">묶기</td>`;
  if(c && c.기존) return `<td class="공후보" data-k="공통" data-후보="${글(c.id)}" title="${글(`공통반자재 후보 — 공통 묶음 「${c.기존.명}」(${c.기존.번}) 에 더함 · 원장 ${c.합} · 규격 ${[...new Set(c.규)].join(' / ')} — 제품 ${c.모들.length}: ${c.모들.join(' · ')}`)}">묶기</td>`;   /* v2.129.0 */
  if(c) return `<td class="공후보" data-k="공통" data-후보="${글(c.id)}" title="${글(`공통반자재 후보 — 원장 ${c.합} · 규격 ${[...new Set(c.규)].join(' / ')} — 제품 ${c.모들.length}: ${c.모들.join(' · ')}`)}">묶기</td>`;
  return '<td data-k="공통"></td>';
}
document.addEventListener('click', e => { const 해 = e.target.closest && e.target.closest('td.공해제[data-k^="#해@"]'); if(해){ 바꿈([{ p:공통자리, k:해.dataset.k, v:'' }]); return; } });   /* v2.201.0 묶음 해제 */
document.addEventListener('click', e => { const 후 = e.target.closest && e.target.closest('td.후묶기[data-k^="#후@"], td.후묶기[data-k^="#완@"]');   /* v2.135.0 공통반자재 탭 후보 줄 「묶기」 · v2.200.0 #완@ = 입력폼 완료 공통 */
  if(후){ const 나 = 후.dataset.k.slice(3).split('@'); 바꿈([{ p:공통자리, k:'#더@' + 나[0], v:나.slice(1).join('@') }]); return; } });
document.addEventListener('click', e => { { const 자 = e.target.closest && e.target.closest('td.공묶[data-자동]'); if(자){ if(confirm('공통반자재 묶음을 풀겠습니까?')) 바꿈([{ p:공통자리, k:'자동뺌@' + 자.dataset.자동, v:'1' }]); return; } }   /* v2.286.0 저절로 묶인 줄 풀기 = 그 줄만 · 다시 안 붙음 */
  const 묶 = e.target.closest && e.target.closest('td.공묶[data-묶]'); if(묶){ if(confirm('공통반자재 묶음을 풀겠습니까?')) 바꿈([{ p:공통자리, k:'줄@' + 묶.dataset.묶, v:'' }]); return; }   /* v2.118.0 풀기 */
  const td = e.target.closest && e.target.closest('td.공후보[data-후보]'); if(!td) return;
  const c = 공통후보().get(td.dataset.후보); if(!c) return;
  if(c.질문){ const 기준 = c.차[0][0], 숫 = k => k.split('*').map(Number), mm = k => Math.max(...숫(k).map((v, j) => Math.abs(v - 숫(기준)[j])));   /* v2.131.0 누를 때마다 차이·다른 줄 보이고 묻기 */
    const 다른 = (c.규별 || []).filter(([, k]) => k !== 기준).map(([q, k]) => q + ' ' + k + ' (' + mm(k) + 'mm)');
    if(!confirm('규격이 똑같지 않습니다.\n기준 ' + 기준 + ' — ' + c.차[0][1] + '줄\n다른 줄: ' + 다른.join(', ') + '\n공통반자재로 묶겠습니까?')) return; }
  바꿈([{ p:공통자리, k:'줄@' + c.id, v:c.줄.join('|') }].concat(c.기존 ? [] : [{ p:공통자리, k:'대@' + c.id, v:공통대 }])); });   /* v2.193.0 새 묶음 = 품목대분류 「공통부속」 */
/* v2.281.0 품목 대·중·소분류 칸 글 = 품목 줄(공통적용 셈: 반제품 재공품 · 공통부속 묶음 · 손 값 · 입력폼 문서) 값.
   전에는 다시 칠(칸칠·바로칸)이 손 값(원값)만 써서, 손 값 없는 줄(재공품 자동)이 처음 그린 뒤 빈칸이 됐음. 고친 뒤 셈 전(더럽)은 고친 값. */
let 줄분류판 = null, 줄분류표 = null;   /* v2.425.3 같은 품번이 시트와 조혼생산제품정보에 다 있으면 조혼 줄 값(비르케 — 시트 줄은 조혼겹 으로 안 보임) */
function 줄분류(p, k){ if(!품목칸 || 더럽.has(열쇠(p, k))) return null;
  if(줄분류판 !== 품목조각){ 줄분류판 = 품목조각; 줄분류표 = new Map(); const pi = 품목칸.indexOf('품번'), ix = 품분류칸.map(c => 품목칸.indexOf(c));
    if(pi >= 0 && ix.every(i => i >= 0)) for(const z of 품목조각) for(const r of (z || [])){ const q = String(r.v[pi] ?? '').trim(); if(q && (r.조혼 || !줄분류표.has(q))) 줄분류표.set(q, ix.map(i => String(r.v[i] ?? ''))); } }
  const a = 줄분류표.get(p); return a ? a[품분류칸.indexOf(k)] : null; }
/* v2.303.0 공정흐름 NC멤브레인 반제품 = 합판코드·필름코드·엣지두께·엣지W·엣지D 늘 빈칸(손 값·시트 짝·공통 묶음·동일속성·색상·부속명 규칙·자재매칭 모든 길 · 화면·보내기 모두) · 입력폼 완료 잠긴 줄 = 그대로 · 진아 원장 셈(진아원장코드·진아부속목록)은 값NC 로 옛 값을 봄 */
const NC빈칸목 = new Set(['합판코드','필름코드','엣지두께','엣지W','엣지D']);
const NC빈칸 = (p,k) => NC빈칸목.has(k) && !완료잠긴번(p) && NC흐름(p);
/* v2.398.0 부속명 백판넬 + 2.7(이름 또는 넣은 보드두께) = 공정흐름 「재단」(손 값·자동·동일속성보다 먼저) · 엣지 칸 빈칸 · 통합 흐름(AMT통합가공·조혼가공통합)과 입력폼 진행중·완료 품번 = 그대로 */
const 백재단 = p => { const t = 공꼬리.get(p) || ''; return t.startsWith('백판넬') && (/2\.7/.test(t) || 원값(p, '보드두께').trim() === '2.7') && !완료잠긴번(p) && !통합흐름(값NC(p, '공정흐름')); };
/* v2.415.0 손으로 고른 「재단-홀가공」만 받음 */
const 백타공흐름 = '재단-홀가공', 백흐름 = p => String(조혼칸(p, '공정흐름') ? (조혼값.get(p) || {}).공정흐름 ?? '' : 원값(p, '공정흐름')).trim() === 백타공흐름 ? 백타공흐름 : '재단';
const 백빈 = (p,k) => 엣지관련칸.includes(k) && 백재단(p), 백막글 = '2.7T 백판넬 — 공정흐름 「재단」, 타공하면 「재단-홀가공」', 백받음 = (p, v) => v === '재단' || v === 백타공흐름 || 통합흐름(v) || !백재단(p);
const 값 = 기억셈('값', (p,k) => k === '공정흐름' && 백재단(p) ? 백흐름(p) : NC빈칸(p,k) || 백빈(p,k) ? '' : 값NC(p,k));
const 값NC = (p,k) => { const v = 값원(p,k); if((k === '합판코드' || k === '필름코드') && v && 등록자재번 && 등록자재번.size && !등록자재번.has(String(v).trim()) && !완료잠긴번(p)) return ''; return v; };   /* v2.302.0 영림원(입력폼 완료) 자재가 아니면 빈칸 */
const 값원 = (p,k) => { if(k === 제흐름칸) return 원값(p, k) || '조립'; if(k === '공정흐름'){ const v = (판지도.get(p) || {}).공정 || 제통합흐름(p); if(v) return v; }   /* v2.364.0 */
  if(품분류칸.includes(k)){ const z = 줄분류(p, k); if(z != null) return z; }
  if(색칸.has(k)){ const c = 색값(p, k); if(c) return c.v; if(색빈(p, k)) return ''; }   /* v2.218.0 제품 색상 = 손 값보다 먼저 · v2.244.0 색상 있는데 규칙 빈칸 = 빈칸(옛 값 안 씀) */
  { const f = 고정값(p, k); if(f && !고정바꿈(p, k)) return f.v; }   /* v2.244.0 전 제품 고정값 = 손 값보다 먼저(확인창으로 바꾼 값만 예외) */
  if(조혼엣지칸(p, k)) return String(조혼값.get(p)[k] ?? '');   /* v2.234.0 조혼 반제품 엣지W·D = 조혼생산제품정보 값(두 화면 같음) */
  if(k === '보드두께' || k === '엣지두께'){ const m = 매두짝(p, k); if(m) return m.v; }   /* v2.355.0 자재매칭 두께 = 손 값보다 먼저(손 값은 지우지 않음 · 자동값 없으면 손 값) */
  const v = 조혼칸(p, k) ? '' : 원값(p,k); if(v !== '') return v;   /* v2.237.0 조혼칸 = 조혼생산제품정보 값(이 페이지 옛 손 값 안 봄) */
  if(k === '합판코드' || k === '필름코드'){ const m = 시트짝(p, k); if(m) return m.v; }
  if(k === '보드두께' || k === '엣지두께'){ const m = 매두짝(p, k); if(m) return m.v; }   /* v2.343.0 자재매칭 두께 = 손 값 다음(코드 짝과 같은 자리) */   /* v2.317.0 자재매칭 짝 = 손 값 다음(공통 묶음·동일속성·고정값 밖 자동보다 먼저) */
  { const j = 조혼값.get(p); if(j && j[k] != null && j[k] !== '') return String(j[k]); }   /* v2.159.0 조혼생산제품정보 메뉴 값(손 값 다음) */
  { const f = 고정값(p, k); if(f) return f.v; }   /* v2.241.0 서랍재·속고 전 제품 고정값(손 값 다음) */
  if(k === '공정흐름' && 멤브(p)){ const g = 공통번묶(p); if(!g || !g.줄.concat(g.흡 || []).some(q => 원값(q, k).trim())) return 'NC멤브레인'; }   /* v2.268.0 멤브레인 자재 = 부속명·동일속성 자동보다 먼저(손 값이 맨 앞) */
  if(!k.startsWith('투입수량@')){ const g = 공통번묶(p); if(g){ if(g.진아) for(const n of g.흡 || []){ const w = 원값(n, k); if(w !== '') return w; } const 들 = [...new Set(g.줄.map(q => 원값(q, k).trim() || (동일칸.has(k) ? ((동일값(q, k) || {}).v || '') : '')).filter(Boolean))]; if(들.length === 1) return 들[0]; if(들.length > 1) return ''; if(g.진아 && k === '공정흐름' && 공정목록.includes('NC멤브레인')) return 'NC멤브레인'; } }   /* v2.233.0 진아 단가표에 이은 부속 = NC멤브레인 부속만 · v2.115.0 공통 번호 = 묶인 줄 손 값이 하나일 때 */
  if(k.startsWith('투입수량@')) return 시트투입(p, k.slice(5));   /* v2.100.0 품목등록test서버용 투입수량 */
  if(!동일칸.has(k)) return v; if(k==='공정흐름' && (공꼬리.get(p)==='중측판' || 공꼬리.get(p)==='전도방지')){ const a = 부속규칙(p, k); if(a) return a.v; }   /* v2.140.0 중측판 공정흐름 = 규칙이 동일속성보다 먼저(손 값은 그대로 먼저) */
  const d = 동일값(p,k); if(d && d.v) return d.v; const a = 부속규칙(p, k); return a ? a.v : ''; };   /* v2.139.0 손 값·동일속성 다 비면 부속명 규칙 */
/* v2.139.0 사용자 부속명 자동 규칙(11-26) — 손 값 먼저 · 동일속성 값 다음 · 둘 다 비면 이 값
   ① 같은 제품 측판R·측판L·중측판 규격이 같으면(돌려도 같음, 1~2mm 다름은 아님) 중측판 엣지W·엣지D·엣지두께·보드두께 = 측판 값(측판R·L 값이 같을 때만) · 공정흐름 = 재단-엣지-우라홈-보링
   ② 부속명 상판·지판·도어R·도어L·도어 = 엣지W 2 · 엣지D 2 · 엣지두께 1 */
const 부속2 = ['상판','지판','도어R','도어L','도어'], 부속2값 = { 엣지W:'2', 엣지D:'2', 엣지두께:'1' };
let 중측찾 = null, 중측판 = [];
function 중측판짝(p){ if(!품목칸) return null; const pi = 품목칸.indexOf('품번'), mi = 품목칸.indexOf('모품목(상위 품번)'), gi = 품목칸.indexOf('규격'), 트 = (r, i) => String(r.v[i] ?? '').trim();
  if(!중측찾 || 중측판.length !== 품목조각.length || 중측판.some((x, i) => x !== 품목조각[i])){ 중측판 = 품목조각.slice(); 중측찾 = { 번:new Map(), 모:new Map() };   /* v2.402.0 품번·모품목으로 바로 찾음(칸마다 표 전체를 훑던 것) */
    for(const r of [].concat(...품목조각.filter(Boolean))){ const q = 트(r, pi), m = 트(r, mi); if(!중측찾.번.has(q)) 중측찾.번.set(q, r); (중측찾.모.get(m) || 중측찾.모.set(m, []).get(m)).push(r); } }
  const 나 = 중측찾.번.get(p); if(!나) return null;
  const m = 트(나, mi), 크 = r => (트(r, gi).match(/(\d+(?:\.\d+)?)\s*\*\s*(\d+(?:\.\d+)?)/) || []).slice(1).map(Number), k0 = 크(나); if(k0.length < 2) return null;
  const 짝 = t => 중측찾.모.get(m).find(r => 공꼬리.get(트(r, pi))===t), R = 짝('측판R'), L = 짝('측판L'); if(!R || !L) return null;
  const kR = 크(R), kL = 크(L); if(kR.length < 2 || kL.length < 2 || !규같음(kR, k0) || !규같음(kL, k0)) return null;
  return { R:트(R, pi), L:트(L, pi), 규:트(나, gi) }; }
function 부속규칙(p, k){ return 부속규칙앞(p, k) || 시트속성(p, k) || (k === '공정흐름' ? 로앤흐름(p) : null); }   /* v2.264.0 보드두께·엣지두께·결보호 = 맨 끝 차례 */
/* v2.424.0 (12-27) 공정흐름 빈칸의 맨 끝 차례: 연결된 로앤 명세에 이 제품·부속명·사이즈(±2mm) 줄이 있고 보링규격이 1 이상 = 「재단-엣지-보링」(등록완료 420줄 중 415줄이 이 흐름) ·
   그 줄이 모두 nc 표기 = 「재단-엣지-보링-NC」 · 섞이면 빈칸 · 도어 · 조혼 줄 · 완료 품번 · 동일속성 값이 있는 줄 = 안 함 */
const 로흐름 = 후 => { const 셀 = 후.filter(y => +String(y.규).replace(/,/g, '') > 0), nc = 셀.filter(y => /nc/i.test(y.품)).length; return !셀.length || (nc && nc < 셀.length) ? '' : nc ? '재단-엣지-보링-NC' : '재단-엣지-보링'; };
function 로앤흐름(p){ if(!로앤읽음 || 조혼값.has(p) || 완료잠긴번(p) || 도어부속(p) || (동일값(p, '공정흐름') || {}).v) return null; const 후 = [];
  for(const 모 of 색모.get(p) || []){ const 부속 = 공모꼬리.get(p + '\t' + 모) || 공꼬리.get(p); if(부속) for(const x of 시트부속(원번(모))) if(x.부 === 부속) 후.push(...보링찾기(모, 부속, x.규.join('*')).후); }
  const v = 로흐름(후); return v && 공정목록.includes(v) ? { v, 근거:'자동 — 로앤 명세 ' + [...new Set(후.map(x => x.제 + ' · ' + x.품))].slice(0, 3).join(' / ') + ' = ' + v } : null; }
/* v2.268.0 반제품 공정흐름 빈칸 = NC멤브레인(입력폼 완료 공정흐름 글자) · 화면 셈만 · 조혼생산제품정보 줄·잠긴 줄 안 함.
   멤브레인 = 시트 합판코드가 멤브코(원부자재코드 표 가공 「멤브레인+라미날」) 또는 멤브행(본사1208 신발장 원본 자재 글자가 「15T-MD-E1-멤브레인」·「15T-MD-E0-멤브레인」 인 줄의 행 번호) + 합판코드 md_15_rs_wt 그대로. md_15_rs_wt 는 표에 「라미날(단)」 이라 코드만으로는 안 봄 → 새 줄을 올릴 때 원본이 멤브레인이면 여기 행을 더함 */
const 멤브코 = new Set(['md_15_mr_wta', 'md_18_mr_wta']), 멤브행 = new Set([10507, 10508, 10516, 10517, 10525, 10526, 10534, 10535, 10544, 10545, 10546, 10555, 10556, 10557, 10569, 10581]);
let 멤브셈 = null, 멤브판 = null;
function 멤브(p){ if(!공정목록.includes('NC멤브레인') || !품목칸 || !품목조각.length || 품목조각.some(x => !x)) return '';
  if(!멤브셈 || 멤브판.length !== 품목조각.length || 멤브판.some((x, i) => x !== 품목조각[i])){ 멤브셈 = new Map(); 멤브판 = 품목조각.slice();
    const pi = 품목칸.indexOf('품번'), ai = 품목칸.indexOf('품목자산분류'), hi = 품목칸.indexOf('합판코드'), 트 = (r, i) => i < 0 ? '' : String(r.v[i] ?? '').trim();
    for(const r of [].concat(...품목조각)){ const q = 트(r, pi), c = 트(r, hi); if(!q || r.조혼 || 트(r, ai) !== '반제품') continue;
      const 왜 = 멤브코.has(c) ? '시트 합판코드 ' + c : 멤브행.has(Number(r.뿌리 || r.행)) && c === 'md_15_rs_wt' ? '원본 자재 멤브레인 · ' + c : '';
      멤브셈.set(q, 멤브셈.has(q) && !(멤브셈.get(q) && 왜) ? '' : 왜); } }
  return (!조혼값.has(p) && !완료잠긴번(p) && 멤브셈.get(String(p))) || ''; }
/* v2.298.0 엣지W·D = 원본 시트 엣지면을 아는 줄은 부속명 규칙(상판·지판·도어 2·2 · 이동선반 1·1)보다 원본 먼저 · 입력폼 완료 품번·조혼 줄은 옛 그대로 · 한쪽을 손으로 다르게 넣은 줄은 안 씀 */
function 원본엣우선(p, k){ if((k !== '엣지W' && k !== '엣지D') || 조혼값.has(p) || 완료잠긴번(p)) return null; const n = 원엣면(p), z = 엣면표[n]; if(!z) return null;
  const i = k === '엣지W' ? 0 : 1, 딴 = i ? '엣지W' : '엣지D', 손 = String(원값(p, 딴) ?? '').trim() || ((동일값(p, 딴) || {}).v || ''); if(손 && 손 !== z[1 - i]) return null;
  return { v:z[i], 근거:'자동 — 원본 시트 엣지면 ' + n + ' = 엣지W ' + z[0] + ' · 엣지D ' + z[1] + ' (원본 우선)' }; }
function 부속규칙앞(p, k){ if(k === '공정흐름'){ const 왜 = 멤브(p); if(왜) return { v:'NC멤브레인', 근거:'자동 — 멤브레인 자재(' + 왜 + ') 공정흐름 NC멤브레인' }; }   /* v2.268.0 */
  const t = 공꼬리.get(p); if(!t) return null;
  if(k === '합판코드' || k === '필름코드') return 짝규칙(p, k);   /* v2.257.0 */
  { const 서 = 서랍엣(p, k) || 서속결(p, k); if(서) return 서; }   /* v2.371.2 */
  if(부속2.includes(t) && 부속2값[k]){ const 원 = 원본엣우선(p, k); if(원) return 원; }   /* v2.298.0 */
  if(부속2.includes(t) && 부속2값[k]) return { v:부속2값[k], 근거:'자동 — 부속명 「' + t + '」 규칙(엣지W 2 · 엣지D 2 · 엣지두께 1)' };
  if(t.startsWith('이동선반') && (k==='엣지W' || k==='엣지D') && 본사이선(p)){ const n = 원엣면(p), z = 엣면표[n]; return { v:z[k === '엣지W' ? 0 : 1], 근거:'자동 — 원본 시트 엣지면 ' + n + ' = 엣지W ' + z[0] + ' · 엣지D ' + z[1] }; }   /* v2.271.0 */
  if(t.startsWith('이동선반') && (k==='엣지W' || k==='엣지D')){ const 원 = 원본엣우선(p, k); if(원) return 원; }   /* v2.298.0 */
  if(t.startsWith('이동선반') && (k==='엣지W' || k==='엣지D')) return { v:'1', 근거:'자동 — 부속명 「' + t + '」 이동선반 규칙(엣지W 1 · 엣지D 1)' };   /* v2.158.0 */
  if(t==='전도방지' && k==='공정흐름' && 조혼반(p)){ if(String((조혼값.get(p) || {}).공정흐름 ?? '').trim()) return null;   /* v2.261.0 조혼 반제품만 · 손 값 있으면 안 씀 */
    return 공정목록.includes('재단') ? { v:'재단', 근거:'자동 — 조혼 부속명 「전도방지」 공정흐름 재단' } : null; }
  if(t==='중측판' && ['엣지W','엣지D','엣지두께','보드두께','공정흐름'].includes(k)){ const g = 중측판짝(p); if(!g) return null;
    if(k==='공정흐름') return 공정목록.includes('재단-엣지-우라홈-보링') ? { v:'재단-엣지-우라홈-보링', 근거:'자동 — 같은 제품 측판R·측판L과 같은 사이즈(' + g.규 + ') 중측판 공정흐름' } : null;
    const a = 원값(g.R, k).trim() || ((동일값(g.R, k) || {}).v || ''), b = 원값(g.L, k).trim() || ((동일값(g.L, k) || {}).v || ''); if(!a || a!==b) return null;
    return { v:a, 근거:'자동 — 같은 제품 측판R(' + g.R + ')·측판L(' + g.L + ')과 같은 사이즈(' + g.규 + ') 중측판 = 측판 ' + k }; }
  return null; }
/* v2.257.0 합판코드·필름코드 빈칸 자동(손 값·조혼 값·동일속성 다음 · 잠긴 줄·NC멤브레인 안 함 · 회색).
   v2.258.0 색 = 제품 색상 → 없으면 품명 안 구매자재설정 색상 이름(하나로 정해질 때만) · 보드두께 3 = 2.7.
   값 = 구매자재설정 그 색 ⇥ 두께(2.7 = 용도 백판넬·속고) 보드·엣지(엣지는 코드 두께가 엣지두께와 맞을 때만) → 없으면 짝표(색 있는 조합만) · 색 모름 = 모든 색상이 같은 값일 때만, 아니면 빈칸 + 마우스 까닭(짝빈칠) */
const 짝표 = new Map([
  ['기존|발리오크|18|1|', ['PB18T_BO','tr_1*18_bo']], ['기존|발리오크|18|0.45|재단-엣지', ['pb-18-ra-boc','tr_0.45*18_bo']],
  ['조혼|화이트블랙|18|1|조혼가공통합', ['PB18T_201','tr_1*18_bk']], ['조혼|화이트블랙|18|1|재단', ['PB18T_201','tr_1*18_bk']], ['조혼|화이트블랙|12|0.45|재단-엣지', ['pb-12-oc-beoc','tr_0.45*12_be']], ['조혼|화이트블랙|15||재단', ['pb-15-ra-wtc','']],
  ['조혼|크림버치|18|1|조혼가공통합', ['pb-18LPM-giv','tr_1*18_bi']], ['조혼|크림버치|18|1|재단', ['pb-18LPM-giv','tr_1*18_bi']], ['조혼|크림버치|12|0.45|재단-엣지', ['pb-12-oc-beoc','tr_0.45*12_be']], ['조혼|크림버치|15||재단', ['pb-15-ra-wtc','']],
  ['조혼|블랙버치|18|1|조혼가공통합', ['PB18T_bk','tr_1*18_bi']], ['조혼|블랙버치|18|1|재단', ['PB18T_bk','tr_1*18_bi']], ['조혼|블랙버치|12|0.45|재단-엣지', ['pb-12-oc-beoc','tr_0.45*12_be']], ['조혼|블랙버치|15||재단', ['pb-15-ra-wtc','']]]);
let 짝중 = false, 품명표 = null, 품명표판 = null;
function 품명들(){
  const 판 = 품목조각.map(x => x ? x.length : -1).join(',');
  if(품명표판 !== 판){ 품명표판 = 판; 품명표 = new Map(); const pi = 품목칸.indexOf('품번'), ni = 품목칸.indexOf('품명'); for(const r of [].concat(...품목조각.filter(Boolean))) 품명표.set(String(r.v[pi] ?? '').trim(), String(r.v[ni] ?? '').trim()); }
  return 품명표; }
function 품명색(p){ const 모 = 색모.get(p); if(!모 || !모.size || !색설정.목록 || !품목칸) return ''; 품명들();
  const 하나 = 명 => { const 들 = 색설정.목록.filter(c => c.이름 && 명.includes(c.이름)), 남 = 들.filter(c => !들.some(d => d !== c && d.이름.includes(c.이름))); return 남.length === 1 ? 남[0].id : ''; };
  const 들 = [...new Set([...모].map(m => 하나(품명표.get(m) || '')))]; return 들.length === 1 ? 들[0] : ''; }
/* v2.295.0 자동 규칙 값(시트 코드 매칭·두께·색상 짝·멤브레인 흐름·부속워크·조립업체)은 입력폼 「완료」 품번만 안 씀.
   전 = 대기·진행중도 안 씀 → 등록저장으로 대기 문서가 생기자 그 부속 보드두께·합판코드·워크센터가 빈칸/옛 값이 되어 아직 안 잠긴 메뉴(외주계약 등) 외주단가가 빨강. 대기 문서는 이 값으로 만든 것이라 같음. */
const 완료잠긴번 = p => /(진행중|완료)$/.test(String(등록잠긴번(p) || ''));   /* v2.320.0 자동 규칙이 옛 값을 지키는 품번 = 입력폼 진행중·완료(대기 = 새 규칙 값) · 보링수량도 이 하나(보링잠김) */
function 짝셈(p, k){ if(짝중 || 완료잠긴번(p) || NC흐름(p)) return null;
  { const g0 = 색부속(p); if(g0 === '속고' || g0 === '서랍재' || g0 === '서랍쫄대') return null; }   /* v2.258.1 — 속고·서랍재·서랍쫄대 = 이 규칙 밖 */
  if(조혼칸(p, k) && String(((조혼값.get(p) || {})[k]) ?? '').trim()) return null;
  if(k === '필름코드' && !엣지있음(p)) return null;
  짝중 = true; try{
    const 트 = x => String(x ?? '').trim(), 원두 = 트(값(p, '보드두께')), 두 = 원두 === '3' ? '2.7' : 원두, 엣 = 트(값(p, '엣지두께')), 흐 = 트(본보기(() => 값(p, '공정흐름'))), 그 = 조혼값.has(p) ? '조혼' : '기존';
    const 제 = 색고름(p), 명색 = 제 ? '' : 품명색(p), 색 = 제 || 명색, 출 = 제 ? '제품 색상' : '품명 색';
    const g = 색부속(p), 용 = 두 === '2.7' ? (g === '백판넬' || g === '속고' ? g : '') : null; if(두 === '2.7' && !용) return null;
    const 설 = id => { const c = (색설정.값 || {})[id + '\t' + 두 + (용 ? '\t' + 용 : '')] || {}, b = 트((c.보드 || {}).코드), e = 트((c.엣지 || {}).코드); return { b, e:e && 엣 && e.startsWith('tr_' + 엣 + '*') ? e : '' }; };
    let 합 = '', 필 = '', 근 = '';
    if(색){ const c = 설(색); if(c.b && (두 === '2.7' || c.e || !엣지있음(p))){ 합 = c.b; 필 = c.e; 근 = '구매자재설정 「' + (색이름(색) || 색) + '」 ' + 두 + (용 ? ' ' + 용 : '') + (원두 === '3' ? ' (보드두께 3 = 2.7)' : ''); }
      else if(두 !== '2.7'){ const z = 짝표.get([그, 색이름(색) || 색, 두, 엣, 흐].join('|')); if(z){ [합, 필] = z; 근 = '등록된 같은 조합(' + 그 + ' · ' + (색이름(색) || 색) + ' · ' + 두 + ' · ' + (엣 || '엣지 빈칸') + ' · ' + (흐 || '흐름 빈칸') + ')'; } } }
    else { const 들 = (색설정.목록 || []).map(c => 설(c.id)); if(들.length && 들.every(c => c.b && c.b === 들[0].b && c.e === 들[0].e) && (두 === '2.7' || 들[0].e || !엣지있음(p))){ 합 = 들[0].b; 필 = 들[0].e; 근 = '구매자재설정 모든 색상 ' + 두 + ' 같음'; }
      else return { 빈:true, 근거:'색 모름 — 제품 색상 빈칸 · 품명에 구매자재설정 색상 이름 없음(또는 둘 이상) → ' + k + ' 자동 안 함' }; }
    if(!근) return null;
    const 남 = 트(값(p, k === '합판코드' ? '필름코드' : '합판코드')), v = k === '합판코드' ? 합 : 필;
    if(!v || (남 && 남 !== (k === '합판코드' ? 필 : 합))) return null;
    return { v, 짝:[합, 필], 근거:'자동 — ' + 근 + (명색 ? ' · 색 = 품명' : '') + ' = 합판 ' + 합 + (필 ? ' · 필름 ' + 필 : '') }; }
  finally{ 짝중 = false; } }
/* v2.263.0 품목등록test서버용 시트 코드(pb_·md_·ed_) → 실제 자재. 차례 = 손 값·동일속성 다음, 색상 값·짝셈보다 먼저(v2.265.0 · 색 몰라도 됨) · 저장 안 함.
   표 = 12-10 입력폼 완료 BOM 문서에 실제 들어간 자재로 셈, 짝이 늘 하나인 것만. [자재, 두께(합판 = 보드 · 필름 = 엣지), 필름만 보드두께]
   뺀 것(갈림·두께 다름·색 없음): ed_001_21_bo_cn(tr_1*18_bo 9 · tr_0.45*18_bo 12) · ed_045_21_bo_cn · ed_045_21_wt_cn + pb_18_ld_wt · ed_045_21_za_cn · md_15_mr_wta(NC) · pb_18_ld_any */
const 시트짝표 = { 합판코드:{ pb_18_ld_wt:['PB18T_201','18'], pb_18_od_wta:['pb-18-or-wto','18'], pb_18_ld_bo:['PB18T_BO','18'], pb_18_rd_bo:['pb-18-ra-boc','18'], pb_18_ld_iv:['pb-18LPM-giv','18'], pb_18_ld_no:['PB18T_NO','18'],
    pb_12_mo_be:['pb-12-oc-beoc','12'], pb_28_ld_wt:['PB28T_201','28'], pb_28_ld_no:['PB28T_NO','28'], md_27_rd_wt:['md-2.7-ra-wtc','2.7'], md_27_rd_bo:['md-2.7-ra-boc','2.7'], md_27_rd_iv:['md-2.7-ra-ivc','2.7'], md_27_rd_be:['md-2.7-ra-bec','2.7'] },
  필름코드:{ ed_001_21_wt_cn:['tr_1*18_wt','1','18'], ed_001_21_za_cn:['tr_1*18_bi','1','18'], ed_001_21_wo_cn:['tr_1*18_wo','1','18'], ed_001_31_wt_cn:['tr_1*28_wt','1','28'], ed_001_31_wo_cn:['tr_1*28_wo','1','28'], ed_045_15_be_cn:['tr_0.45*12_be','0.45','12'],
    'ed_045_21_wt_cn|pb_18_od_wta':['tr_0.45*18_wt','0.45','18'] } };
let 시트코표 = null, 시트코판 = null;
function 시트코(p, k){   /* 품번 → 시트 합판코드·필름코드 글자(공통 묶음 여러 줄이면 하나로 같을 때만) */
  if(!품목칸 || !품목조각.length || 품목조각.some(x => !x)) return '';
  if(!시트코표 || 시트코판.length !== 품목조각.length || 시트코판.some((x, i) => x !== 품목조각[i])){ 시트코표 = new Map(); 시트코판 = 품목조각.slice();
    const pi = 품목칸.indexOf('품번'), 들 = ['합판코드','필름코드'].map(x => [x, 품목칸.indexOf(x)]);
    for(const r of [].concat(...품목조각)) for(const [x, i] of 들){ const v = i < 0 ? '' : String(r.v[i] ?? '').trim(), 키 = String(r.v[pi] ?? '').trim() + '\t' + x; if(v) 시트코표.set(키, 시트코표.has(키) && 시트코표.get(키) !== v ? '?' : v); } }
  return 시트코표.get(String(p) + '\t' + k) || ''; }
/* v2.296.0 자재매칭 — 저장된 짝(#자재매칭 「칸@시트코드」)이 있으면 그 값이 먼저(빈칸으로 저장 = 짝 없음) · 없으면 위 시트짝표. 손 짝 = [자재, , , 1] → 두께는 그 자재 소분류로 견줌 */
function 매칭값(k, c){ const 키 = k + '@' + c, x = 매칭자리 + '\t' + 키; if(더럽.has(x)) return String(더럽.get(x) ?? '').trim(); const 입 = 입력[매칭자리]; return 입 && 키 in 입 ? String(입[키] ?? '').trim() : null; }
/* v2.300.0 색상구분 드롭 = 저장·입력 중 구분명(중복 없이) */
function 색상구분목록(){ const 다 = new Set(), 입 = 입력[매칭자리] || {};
  for(const [키, v] of Object.entries(입)) if(키.startsWith('색상구분@') && String(v ?? '').trim()) 다.add(String(v).trim());
  for(const [x, v] of 더럽) if(x.startsWith(매칭자리 + '\t색상구분@')){ const t = String(v ?? '').trim(); if(t) 다.add(t); }
  return [...다].sort((a, b) => a.localeCompare(b, 'ko')); }
const 매칭기본 = (k, c) => ((시트짝표[k] || {})[c] || [''])[0];
/* v2.342.0 엣지 = 자재번호(필름코드 짝) 글자, 0.45 먼저 · 손 값(#자재매칭 「자재두께@코드」) > 자동(회색) */
const 엣두 = v => /0\.45/.test(v) ? '0.45' : /1/.test(v) ? '1' : '';
const 자두칸 = (c, 자) => { const 저 = 매칭값('자재두께', c); return Object.assign({ v:저 === null ? 자 : 저, 편:{ p:매칭자리, k:'자재두께@' + c }, t:'자재두께' }, 저 === null && 자 ? { 기:'자동 — 고치면 이 값' } : {}); };
/* v2.343.0
   두께표 = 자재매칭 줄마다 자동 두께(칸두 · 열쇠 = 시트코드 / vivic:이름) + 자재번호 → 쓰는 두께(손 값 먼저 · 위 테스트서버용 줄 먼저) — 자재매칭 탭과 품목등록업로드가 같이 씀 */
let 두께표캐시 = null, 두께중 = false;
function 매칭두께표(){ if(두께표캐시) return 두께표캐시; const 목 = 매칭목록(); if(!목) return null;
  const 칸두 = new Map(), 판 = new Map(), 필 = new Map(), 넣 = (M, v, c, 자) => { const 저 = 매칭값('자재두께', c), t = 저 === null ? 자 : 저; if(v && t && !M.has(v)) M.set(v, t); };
  for(const x of 목){ const 저 = 매칭값(x.칸, x.c), v = 저 === null ? 매칭기본(x.칸, x.c) : 저, 판이 = x.칸 === '합판코드', 자 = 판이 ? 매칭두께(x.칸, x.c) : 엣두(v); 칸두.set(x.c, 자); 넣(판이 ? 판 : 필, v, x.c, 자); }
  const 위판 = new Map(판);
  for(const nm of 비빅자재들() || []){ const 자재 = nm.종 === '자재', c = 비빅앞 + nm.이름, v = 매칭값(자재 ? '합판코드' : '필름코드', c) || '', 자 = 자재 ? 위판.get(v) || '' : 엣두(v); 칸두.set(c, 자); 넣(자재 ? 판 : 필, v, c, 자); }
  let 새 = []; { const 앞두 = 두께중; 두께중 = true; try{ 새 = 영림원새코드(목); } finally{ 두께중 = 앞두; } }   /* 값(합판·필름) 셈 중 두께 셈이 이 표를 다시 부르지 않게 */   /* v2.350.0 영림원 새 코드 줄 = 위 줄 다음 차례(위에 같은 자재번호가 있으면 안 생김) */
  for(const x of 새){ const 판이 = x.종 === '자재', c = 영림원앞 + x.c, 자 = 판이 ? 영판두(x.c) : 엣두(x.c); 칸두.set(c, 자); 넣(판이 ? 판 : 필, x.c, c, 자); }
  캐시예약(); return 두께표캐시 = { 칸두, 판, 필, 새 }; }
/* v2.350.0 (12-19)
   영림원 새 코드 = 품목등록업로드 반제품 줄(조혼·입력폼 진행중/완료 잠긴 줄 뺌)의 지금 합판코드·필름코드 값 중 자재매칭 어느 줄(테스트서버용·vivic)의 자재번호에도 없는 것 · 같은 목록 한 줄(테스트서버용 칸 = 회색 「영림원 새 코드」)
   자재두께 자동 = 엣지 → 코드 글자(엣두) · 자재 → 코드 앞 숫자(영판두: PB18T_·pb-18-·md-2.7-·md2.7 → 18 · 2.7) · 손 입력 = #자재매칭 「자재두께@영림원:코드」 · 위 줄에서 이 코드를 자재번호로 고르면 이 줄은 저절로 빠짐 */
const 영림원앞 = '영림원:';
const 영판두 = c => { const m = String(c).match(/^(?:pb|md)[-_]?(\d+(?:\.\d+)?)/i); return m ? (m[1] === '27' ? '2.7' : String(Number(m[1]))) : ''; };
function 영림원새코드(목){ const pi = 품목칸.indexOf('품번'), ai = 품목칸.indexOf('품목자산분류'); if(pi < 0) return [];
  const 있 = { 합판코드:new Set(), 필름코드:new Set() };
  for(const x of 목){ const 저 = 매칭값(x.칸, x.c), v = 저 === null ? 매칭기본(x.칸, x.c) : 저; if(v) 있[x.칸].add(v); }
  for(const nm of 비빅자재들() || []){ const 칸 = nm.종 === '자재' ? '합판코드' : '필름코드', v = 매칭값(칸, 비빅앞 + nm.이름) || ''; if(v) 있[칸].add(v); }
  const 수 = new Map(), 본 = new Set();
  for(const r of [].concat(...품목조각)){ if(r.조혼 || (ai >= 0 && String(r.v[ai] ?? '').trim() !== '반제품')) continue;
    const p = String(r.v[pi] ?? '').trim(); if(!p || 본.has(p) || 완료잠긴번(p)) continue; 본.add(p);
    for(const k of ['합판코드', '필름코드']){ const c = String(값(p, k) ?? '').trim(); if(!c || 있[k].has(c)) continue; const 키 = k + '\t' + c; 수.set(키, (수.get(키) || 0) + 1); } }
  return [...수].map(([키, n]) => { const [칸, c] = 키.split('\t'); return { 종:칸 === '합판코드' ? '자재' : '엣지', 칸, c, n }; }); }
function 매두짝(p, k){ if(짝중 || 두께중 || 조혼값.has(p) || 완료잠긴번(p)) return null;
  두께중 = true; try{ const 칸 = k === '보드두께' ? '합판코드' : '필름코드', c = String(값(p, 칸) ?? '').trim(), 표 = c ? 매칭두께표() : null, v = 표 ? (k === '보드두께' ? 표.판 : 표.필).get(c) : '';
    return v ? { v, 근거:'자동 — 자재매칭 ' + c + ' 자재두께 ' + v } : null; } finally { 두께중 = false; } }
const 매칭두께 = (k, c) => { if(k === '합판코드'){ const m = String(c).match(/^(?:pb|md)_(\d+)_/); return m ? (m[1] === '27' ? '2.7' : m[1]) : ''; } return c.startsWith('ed_001_') ? '1' : c.startsWith('ed_045_') ? '0.45' : ''; };
let 매칭캐시 = null, 매칭판 = null;
function 매칭목록(){ if(!품목칸 || !품목조각.length || 품목조각.some(x => !x)) return null;
  if(매칭캐시 && 매칭판.length === 품목조각.length && 매칭판.every((x, i) => x === 품목조각[i])) return 매칭캐시;
  const ai = 품목칸.indexOf('품목자산분류'), 수 = new Map();
  for(const r of [].concat(...품목조각)){ if(r.조혼 || (ai >= 0 && String(r.v[ai] ?? '').trim() !== '반제품')) continue;
    for(const k of ['합판코드', '필름코드']){ const i = 품목칸.indexOf(k), c = i < 0 ? '' : String(r.v[i] ?? '').trim(); if(!c) continue; const 키 = k + '\t' + c; 수.set(키, (수.get(키) || 0) + 1); } }
  매칭판 = 품목조각.slice();
  return 매칭캐시 = [...수].map(([키, n]) => { const [칸, c] = 키.split('\t'); return { 칸, c, n }; }).sort((a, b) => (a.칸 === b.칸 ? 0 : a.칸 === '합판코드' ? -1 : 1) || b.n - a.n || a.c.localeCompare(b.c)); }
/* v2.304.0
   (v2.301 단서·새 줄·후보 걷음) — 창고 발주역입력_비빅품목등록 분류 「제품정보」 표(숨은 시트 뺌)에서 칸 글자가 「합판」·「필름」 인 머리 칸 아래 같은 열 값(다음 머리 줄까지)만 모음 · 글자 그대로(앞뒤 빈칸·줄바꿈만 정리) · 중복 없이 한 줄씩
   자재매칭 맨 뒤 줄: 구분 = 자재(합판 열)·엣지(필름 열) · vivic 자재명 = 그 값(마우스 = 시트!셀 출처) · 줄 수 = 나온 칸 수 · 자재번호 드롭 = 입력폼 자재 완료(저장 열쇠 「합판코드@vivic:값」·「필름코드@vivic:값」, 사람이 고를 때만) · 품목등록업로드 적용 없음 */
const 비빅자리 = ['artifacts','vivivic-4b7ef','public','data','발주역입력_비빅품목등록'], 비빅분류 = ['제품정보'], 비빅앞 = 'vivic:';
let 비빅 = { 상태:'', 표:null, 자재:null };
function 비빅읽기(){ if(비빅.상태 || !window.fbRead || !window.fbRead.getDoc || !window.db) return; 비빅.상태 = '읽는중';
  const { doc, getDoc } = window.fbRead;
  getDoc(doc(window.db, ...비빅자리, '_목록')).then(s => { const 목 = (s.exists() && s.data()) || {}, 숨 = new Set((목.시트 || []).filter(x => x.상태 === 'hidden').map(x => x.이름)), ids = [...new Set((목.분류 || []).filter(x => 비빅분류.includes(x.이름)).flatMap(x => x.조각 || []))];
    return Promise.all(ids.map(id => getDoc(doc(window.db, ...비빅자리, id)))).then(ds => { 비빅.표 = ds.flatMap(d => (d.exists() && d.data().표) || []).filter(t => 비빅분류.includes(t.분류) && !숨.has(t.시트)); 비빅.자재 = null; 비빅.상태 = '됨';
      try{ if(고른 === 매칭자리명) 계산그리기(고른); }catch(e){} }); }).catch(() => { 비빅.상태 = '못읽음'; }); }
/* → [{종:'자재'|'엣지', 이름, 출처:['시트!셀', …]}] (자재 먼저 · 많이 나온 차례) */
function 비빅자재들(){ if(비빅.자재) return 비빅.자재; if(!비빅.표) return null;
  const 열글 = c => { let s = ''; while(c > 0){ const r = (c - 1) % 26; s = String.fromCharCode(65 + r) + s; c = (c - 1 - r) / 26; } return s; }, 모 = new Map();
  for(const t of 비빅.표){ const g = new Map();
    for(const x of t.칸 || []){ if(!g.has(x.r)) g.set(x.r, new Map()); g.get(x.r).set(x.c, String(x.v ?? '').replace(/\s+/g, ' ').trim()); }
    let 머리 = null, 덩 = [];   /* v2.305.0 덩 = 머리 줄 한 벌(옆으로 여러 제품) — {s, e, 구:구성 열, 명:제품명} · v2.306.0 짝 = [제품명, 부속명] 마우스 표 */
    for(const r of [...g.keys()].sort((a, b) => a - b)){ const 줄 = g.get(r), 새 = [...줄].filter(([, v]) => v === '합판' || v === '필름');
      if(새.length){ 머리 = new Map(새); const 위 = g.get(r - 1) || new Map(), 구들 = [...줄].filter(([, v]) => v === '구성').map(([c]) => c).sort((a, b) => a - b);
        덩 = 구들.map(k => { let s0 = k; while(줄.get(s0 - 1) && 줄.get(s0 - 1) !== '마감 사이즈') s0--; return { s:s0, 구:k }; });
        덩.forEach((d, i) => { d.e = i + 1 < 덩.length ? 덩[i + 1].s - 1 : Infinity; const 칸 = [...위].filter(([c, v]) => c >= d.s && c <= d.e && v).sort((a, b) => a[0] - b[0]); d.명 = (칸.length > 1 ? 칸.slice(1) : 칸).map(([, v]) => v).join(' '); });
        continue; } if(!머리) continue;
      for(const [c, h] of 머리){ const v = 줄.get(c); if(!v) continue; const 종 = h === '합판' ? '자재' : '엣지', 키 = 종 + '\t' + v;
        if(!모.has(키)) 모.set(키, { 종, 이름:v, 출처:[], 짝:[] }); const o = 모.get(키); o.출처.push(t.시트 + '!' + 열글(c) + r);
        const d = 덩.find(x => c >= x.s && c <= x.e), 명 = d ? d.명 : '', 부 = d ? 줄.get(d.구) || '' : ''; if((명 || 부) && !o.짝.some(([a, b]) => a === 명 && b === 부)) o.짝.push([명, 부]); } } }
  return 비빅.자재 = [...모.values()].sort((a, b) => (a.종 === b.종 ? 0 : a.종 === '자재' ? -1 : 1) || b.출처.length - a.출처.length || a.이름.localeCompare(b.이름, 'ko')); }
/* v2.306.0 자재매칭 vivic 줄(테스트서버용 빈칸)의 vivic 자재명 칸에 마우스 = 제품명|부속명 표(겹친 짝 한 번 · 원본 글자)
   모양 = 칸말 말풍선 + 이 화면 표(dpr-t) 그대로 · 높이 고정(그 안에서만 굴림) · 화면 안에 놓음 · 표 위로 옮겨도 안 사라짐 · 코드 줄엔 안 뜸 */
let 비빅표 = null, 비빅표틀 = 0, 비빅표칸 = null;
function 비빅표찾(td){ if(고른 !== 매칭자리명 || !td || td.cellIndex !== 2 || !td.closest('#속 .dpr-t tbody')) return null; const tr = td.parentNode;
  if(!tr.cells[1] || tr.cells[1].textContent.trim()) return null; const 종 = tr.cells[0].textContent.trim(), 이름 = td.textContent.trim();
  return (비빅자재들() || []).find(x => x.종 === 종 && x.이름 === 이름) || null; }
function 비빅표숨(){ clearTimeout(비빅표틀); 비빅표칸 = null; if(비빅표) 비빅표.style.display = 'none'; }
function 비빅표보임(td, o){ if(!비빅표){ 비빅표 = document.createElement('div'); 비빅표.className = '칸말'; 비빅표.style.cssText = 'pointer-events:auto;padding:0;max-width:none;max-height:260px;overflow:auto;white-space:normal'; document.body.appendChild(비빅표); }
  비빅표.innerHTML = '<table class="dpr-t"><thead><tr><th>제품명</th><th>부속명</th></tr></thead><tbody>' + o.짝.map(([a, b]) => `<tr><td>${글(a)}</td><td>${글(b)}</td></tr>`).join('') + '</tbody></table>';
  /* v2.308.0 표 = 자재명 칸 왼쪽(오른쪽 끝 = 칸 왼쪽 끝 · 구분·테스트서버용 열과 표 밖 빈 곳) · 칸 왼쪽 자리가 좁으면 그 넓이 안에서 가로로 굴림 → 자재번호부터 오른쪽 입력·드롭 칸은 어떤 줄에서도 안 덮음 */
  비빅표.style.width = ''; 비빅표.style.display = 'block'; 비빅표.scrollTop = 0; 비빅표.scrollLeft = 0;
  const r = td.getBoundingClientRect(), 끝 = Math.max(4, r.left), H = innerHeight; let w = 비빅표.offsetWidth;
  if(w > 끝 - 4){ w = Math.max(40, 끝 - 4); 비빅표.style.width = w + 'px'; }
  const h = 비빅표.offsetHeight; let l = 끝 - w, t = r.top; if(t + h > H - 4) t = Math.max(4, H - h - 4);
  비빅표.style.left = l + 'px'; 비빅표.style.top = t + 'px'; }
document.addEventListener('pointerover', e => { if(e.pointerType !== 'mouse') return;
  if(비빅표 && 비빅표.contains(e.target)){ clearTimeout(비빅표틀); return; }
  const td = e.target.closest ? e.target.closest('td') : null, o = 비빅표찾(td);
  if(o && o.짝.length){ if(td === 비빅표칸) return; clearTimeout(비빅표틀); 비빅표칸 = td; 비빅표틀 = setTimeout(() => { if(비빅표칸 === td) 비빅표보임(td, o); }, 150); return; }
  if(비빅표칸 || (비빅표 && 비빅표.style.display === 'block')) 비빅표숨(); }, true);   /* v2.308.0 칸·표 밖 = 곧바로 닫음(옆 칸 누름 방해 없음) */
document.addEventListener('pointerdown', e => { if(비빅표 && !비빅표.contains(e.target)) 비빅표숨(); }, true);
/* v2.351.0 (12-19) v2.352.0 「설명이 너무 많네 테스트서버용의 값만 … 딱 값만 나오게 하고 값이 없으면 빈칸」
   품목등록업로드 합판코드·필름코드 칸 마우스 = 칸 title 밑에 덧말(칸말.js v2 칸말덧) = 이 줄 테스트서버용 코드 글자만(시트코 · 같은 품번 줄마다 다르면 「, 」 로 이음) · 없으면 「빈칸」 글자(v2.352.1) · 보이기만(값·셈·저장 그대로) */
function 테섭말(td){ if(고른 !== 품목시트 || !td || !td.closest('#속')) return ''; const tr = td.parentNode, p = tr && tr.dataset ? tr.dataset.p : '', k = td.dataset.k; if(!p || (k !== '합판코드' && k !== '필름코드')) return '';
  const c = 시트코(p, k); if(c !== '?') return c || '빈칸';   /* v2.352.0 v2.352.1 「값이 빈칸 이라고 표기」 */
  const pi = 품목칸.indexOf('품번'), i = 품목칸.indexOf(k), 들 = new Set();
  for(const r of [].concat(...품목조각)){ if(String(r.v[pi] ?? '').trim() !== String(p)) continue; const v = String(r.v[i] ?? '').trim(); if(v) 들.add(v); }
  return [...들].join(', ') || '빈칸'; }
window.칸말덧 = { 곳:'#속 tr[data-p] > td[data-k="합판코드"], #속 tr[data-p] > td[data-k="필름코드"]', 글:테섭말, 만:true };   /* v2.353.0 이 칸 말풍선 = 테스트서버용 값 하나만(원래 title 글은 안 띄움 · title 값 그대로) */
/* v2.425.0 (12-28) 제품명에 「그로잉핏」 과 「화이트」 가 든 제품의 18T 화이트 보드(PB18T_201) 부속 필름코드 = 1T 블랙. 시트 코드 짝과 같은 자리(손 값 먼저 · 엣지 있는 흐름만 · 입력폼 진행중·완료 품번 안 바뀜) */
const 그로화이트 = p => { const 모 = 색모.get(p); if(!모 || !모.size || !품목칸) return false; const 명 = 품명들(); return [...모].every(m => { const n = 명.get(m) || ''; return n.includes('그로잉핏') && n.includes('화이트'); }) && (시트짝of(p, '합판코드') || [])[0] === 'PB18T_201'; };
const 시트짝of = (p, k) => { if(k === '필름코드' && 그로화이트(p)) return ['tr_1*18_bk', '1', '18']; const c = 시트코(p, k); if(!c) return null; const 손 = 매칭값(k, c); if(손 !== null) return 손 ? [손, '', '', 1] : null; const m = 시트짝표[k]; return m[c] || m[c + '|' + 시트코(p, '합판코드')] || null; };
/* v2.317.0 합판코드·필름코드 차례 = 손 값 → 자재매칭 짝(저장 짝 → 코드 기본 짝) → 그 밖 자동(공통 묶음·동일속성 등) · `값원` 에서 손 값 바로 다음.
   두께·손 합판이 안 맞아도 짝은 버리지 않음 → 넣고 주황(td.동일다름 · 마우스 = 까닭 `안맞`) · 안 넣는 줄(전과 같음) = 조혼 줄 · 입력폼 완료 잠긴 줄 · NC멤브레인 · 필름인데 흐름에 엣지 없음 · 고정값 부속(서랍재·속고·서랍쫄대) · 짝 자재가 입력폼 완료 아님 */
function 시트짝(p, k){ if(짝중) return null; const 짝 = 시트짝of(p, k); if(!짝 || 조혼값.has(p) || 완료잠긴번(p) || NC흐름(p) || (k === '필름코드' && !엣지있음(p))) return null;
  { const g = 색부속(p); if(g === '속고' || g === '서랍재' || g === '서랍쫄대') return null; }
  if(k === '필름코드'){ const w = String(값(p, '엣지W') ?? '').trim(), d = String(값(p, '엣지D') ?? '').trim(); if(w === '0' && d === '0') return null; }   /* v2.317.3 엣지W·D 모두 0 = 엣지 없음 → 필름 짝 안 넣음(흐름에 엣지 없음과 같게 · 실제 칸으로 판정) */
  const 짝m = (k === '합판코드' ? 자재목록.합판 : 자재목록.필름).find(m => m.code === 짝[0]); if(!짝m) return null;   /* 입력폼 완료 자재만 */
  const 합짝 = k === '필름코드' ? 시트짝of(p, '합판코드') : null;
  짝중 = true; 색끔 = true; try{ const 트 = x => String(x ?? '').trim(), 두0 = 트(값(p, '보드두께')), 두 = 두0 === '3' ? '2.7' : 두0, 엣 = 트(값(p, '엣지두께')), 합 = k === '필름코드' ? 트(값(p, '합판코드')) : '', 안 = [];
    if(짝[3]){ if(k === '합판코드' ? 두 && !두께맞음(짝m, 두, '합판') : 엣 && !두께맞음(짝m, 엣, '필름')) 안.push((k === '합판코드' ? '보드두께 ' + 두 : '엣지두께 ' + 엣) + ' 와 ' + 짝[0] + '(소분류 ' + (짝m.sm || '빈칸') + ') 두께 다름'); }
    else { if(두 && 두 !== (k === '합판코드' ? 짝[1] : 짝[2])) 안.push('보드두께 ' + 두 + ' 와 짝 두께 ' + (k === '합판코드' ? 짝[1] : 짝[2]) + ' 다름'); if(k === '필름코드' && 엣 && 엣 !== 짝[1]) 안.push('엣지두께 ' + 엣 + ' 와 짝 두께 ' + 짝[1] + ' 다름'); }
    if(합 && 합짝 && 합 !== 합짝[0]) 안.push('합판코드 ' + 합 + ' — 자재매칭 합판 ' + 합짝[0] + ' 과 다름');
    return { v:짝[0], 근거:'자동 — ' + (짝[3] ? '자재매칭' : '등록된 같은 시트 코드') + '(' + 시트코(p, k) + ') = ' + (k === '합판코드' ? '합판 ' : '필름 ') + 짝[0], 안맞:안.join(' · ') }; }
  finally{ 짝중 = false; 색끔 = false; } }
/* v2.264.0 빈칸일 때만 · 맨 끝 차례 · 저장 안 함 · 조혼생산제품정보 줄·잠긴 줄 안 함.
   보드두께 = 시트 합판코드 안 숫자(27 = 2.7) · 엣지두께 = 시트 필름코드 ed_001 = 1 · ed_045 = 0.45(등록과 어긋나는 조합은 빈칸) · 결보호 = 그 줄 합판코드(실제 자재)마다 등록완료 줄 값이 하나인 것만 · 내추럴오크 = O.
   ⚠ 짝중(합판·필름 짝 셈 안)에서는 늘 null — 새로 채운 두께로 짝셈이 새로 걸리지 않음(합판·필름 = v2.263.0 그대로) · 맴돌지 않음 */
const 결보호표 = { O:['PB18T_BO','pb-18-ra-boc','PB18T_NO','pb-18-ra-noc','PB28T_NO'], X:['PB18T_201','PB18T_bk','md-2.7-ra-bkc','pb-18-or-wto','pb-18LPM-giv','pb-12-oc-beoc','PB28T_201','md-2.7-ra-wtc','md-2.7-ra-boc','md-2.7-ra-ivc','md-2.7-ra-bec','md-2.7-ra-noc'] };
/* v2.266.0 엣지W·D 빈칸일 때만 · 맨 끝 차례(손 값 → 동일속성 → 부속명 규칙 → 원본 엣지면 → 부속명+자재 짝) · 저장 안 함 · 조혼생산제품정보 줄·잠긴 줄·엣지 없는 흐름·속고·서랍재·서랍쫄대·NC멤브레인 안 함.
   엣지면 = `_업체별단품고름.원[행].엣`(원본 시트 숫자 4·3·2·1, 빈 줄은 칸 없음) · 짝 = 12-10 입력폼 품목 완료 줄에서 늘 한 값이던 [부속명 바탕(괄호·끝 L/R/S 뗌)|실제 합판코드]. 뺀 것: 중측판|PB18T_201(W1 12 · W2 5) · 슬라이딩판 · 이동선반·상판·지판·도어(부속명 규칙이 먼저) · 보호대|pb-18LPM-giv(한 줄뿐) */
const 엣면표 = { 4:['2','2'], 3:['1','2'], 2:['2','0'], 1:['1','0'] };
const 부속엣표 = { 측판:['2','0',['PB18T_201','PB18T_BO','PB18T_bk','pb-18LPM-giv']], 중측판:['1','0',['PB18T_BO','PB18T_bk','pb-18LPM-giv']], 고정선반:['1','0',['PB18T_201','PB18T_bk','pb-18LPM-giv']], 전면쫄대:['1','0',['PB18T_201','PB18T_bk','pb-18LPM-giv']],
  마이다:['2','2',['PB18T_201','PB18T_bk','pb-18LPM-giv']], 도어상:['2','2',['PB18T_201']], 손잡이:['2','2',['PB18T_201']], 보호대:['2','0',['PB18T_201']] };
let 엣면원 = null, 엣새번 = new Set(), 본사번 = new Set(), 엣면셈 = null, 엣면판 = null, 엣면판원 = null;
function 엣면구독(){ window.fbRead.onSnapshot(window.fbRead.doc(window.db, 'artifacts', 'vivivic-4b7ef', 'public', 'data', '발주역입력_영림원품목등록', '_업체별단품고름'), d => { 엣면원 = (d.exists() && d.data().원) || {}; if(받은[품목시트] && 품목조각.length && 품목조각.every(x => x)){ 품목표다시(); 연동칠(); } }, () => {}); }
function 원엣면(p){   /* 품번 → 원본 엣지면 숫자(공통 묶음 여러 줄이 다르면 '?') */
  const 원 = 단품고 ? 단품고.상.원 : 엣면원; if(!원 || !품목칸 || !품목조각.length || 품목조각.some(x => !x)) return '';
  if(!엣면셈 || 엣면판원 !== 원 || 엣면판.length !== 품목조각.length || 엣면판.some((x, i) => x !== 품목조각[i])){ 엣면셈 = new Map(); 엣새번 = new Set(); 본사번 = new Set(); 엣면판 = 품목조각.slice(); 엣면판원 = 원; const pi = 품목칸.indexOf('품번');
    for(const r of [].concat(...품목조각)){ const v = r.조혼 ? '' : String((원[r.행] || {}).엣 ?? ''), q = String(r.v[pi] ?? '').trim(); if(q && !r.조혼 && 원[r.행]){ 엣새번.add(q); if(본사행(+(r.뿌리 || r.행))) 본사번.add(q); } if(v && q) 엣면셈.set(q, 엣면셈.has(q) && 엣면셈.get(q) !== v ? '?' : v); } }
  return 엣면셈.get(String(p)) || ''; }
/* v2.271.0 본사1208 첫째·둘째 시트에서 올린 행(12-09)의 이동선반 = 원본 엣지면이 이동선반 규칙(1·1)보다 먼저. 유한·럭스(10224~10467)·조혼(10701~)은 1·1 그대로 */
/* v2.274.0 r.뿌리 = 분할로 생긴 줄의 원본 줄 행(업체단품고름.js v6) */
const 본사행 = h => (h >= 10002 && h <= 10096) || (h >= 10469 && h <= 10640) || (h >= 10919 && h <= 10935) || (h >= 10936 && h <= 11118);   /* v2.274.1 vivic 품목등록1209 낮은 거실장·협탁 · v2.326.1 Vivic품목등록1213 본사 시트 새 제품 */
function 본사이선(p){ const n = 조혼값.has(p) ? '' : 원엣면(p); return !!엣면표[n] && 본사번.has(String(p)); }
function 서랍새(p){ if(색부속(p) !== '서랍재' || 조혼값.has(p)) return false; 원엣면(p); return 엣새번.has(String(p)); }   /* v2.269.0 업체별 단품에서 올린 새 줄(원본 엣지면을 아는 줄)의 서랍재 */
function 엣지자동(p, k){ if(!엣지있음(p) || NC흐름(p)) return null; { const g = 색부속(p); if(g === '속고' || g === '서랍쫄대') return null; }
  const i = k === '엣지W' ? 0 : 1, 딴 = i ? '엣지W' : '엣지D', 손 = String(원값(p, 딴) ?? '').trim() || ((동일값(p, 딴) || {}).v || ''), 낼 = (z, 근거) => 손 && 손 !== z[1 - i] ? null : { v:z[i], 근거 };   /* 한쪽을 다르게 넣은 줄 = 나머지도 안 넣음 */
  const n = 원엣면(p); if(n) return 엣면표[n] ? 낼(엣면표[n], '자동 — 원본 시트 엣지면 ' + n + ' = 엣지W ' + 엣면표[n][0] + ' · 엣지D ' + 엣면표[n][1]) : null;
  const t = 바탕(String(공꼬리.get(p) || '').replace(/\([^)]*\)/g, '').trim()), z = Object.hasOwn(부속엣표, t) ? 부속엣표[t] : null, c = z ? String(값(p, '합판코드') ?? '').trim() : '';
  if(c && z[2].includes(c)) return 낼(z, '자동 — 지난 등록 같은 부속명 「' + t + '」 + 자재 ' + c + ' = 엣지W ' + z[0] + ' · 엣지D ' + z[1]);
  const 이 = 이룸엣지(p); return 이 ? 낼(이.z, '자동 — 이룸 명세 ' + 이.근거) : null; }   /* v2.401.0 */
function 시트속성(p, k){ if(짝중 || (k !== '결보호' && k !== '엣지W' && k !== '엣지D') || 조혼값.has(p) || 완료잠긴번(p)) return null;   /* v2.343.0 보드두께·엣지두께 = 자재매칭(두께짝) */
  if(k === '엣지W' || k === '엣지D') return 엣지자동(p, k);   /* v2.266.0 */
  if(NC흐름(p)) return null;   /* v2.424.0 테스트서버용 시트 코드가 없는 새 제품도 = 실제 합판코드로 */ const c = String(값(p, '합판코드') ?? '').trim(), v = !c ? '' : 결보호표.O.includes(c) ? 'O' : 결보호표.X.includes(c) ? 'X' : '';
  return v ? { v, 근거:'자동 — 등록된 같은 자재(' + c + ') 결보호 ' + v } : null; }
function 짝규칙(p, k){ const s = 조혼값.has(p) ? null : 시트짝(p, k); if(s) return s; if(!조혼값.has(p)) return null;   /* v2.302.0 자재매칭 짝 없음 = 빈칸 */   /* v2.265.0 시트 매칭 먼저 · 없는 줄만 색상 짝 */
  const a = 짝셈(p, k); if(a && !a.빈){ const 딴 = 조혼값.has(p) ? null : 시트짝(p, k === '합판코드' ? '필름코드' : '합판코드'); if(!딴 || !a.짝 || !a.짝[0] || a.짝[k === '합판코드' ? 1 : 0] === 딴.v) return a; }
  return 조혼값.has(p) ? 시트짝(p, k) : null; }
function 짝빈칠(통){ 통.querySelectorAll('td.편[data-k="합판코드"],td.편[data-k="필름코드"]').forEach(td => { if(td.classList.contains('편집중')) return;
  if(td.dataset.짝빈 != null){ const 말 = td.dataset.짝빈; if(td.title === 말) td.removeAttribute('title'); else if(td.title.endsWith(' · ' + 말)) td.title = td.title.slice(0, -(말.length + 3)); delete td.dataset.짝빈; }
  const p = td.parentNode.dataset.p; if(!p || td.textContent.trim() || 원값(p, td.dataset.k) !== '') return;
  const a = 짝셈(p, td.dataset.k); if(!a || !a.빈) return; td.dataset.짝빈 = a.근거; td.title = td.title ? td.title + ' · ' + a.근거 : a.근거; }); }
/* v2.100.0 품목등록test서버용 화면 = 창고 품목등록업로드 줄 그대로 → 그 반제품 줄(품번 + 모품목(상위 품번))의 「투입수량」 칸 값. 조각이 바뀌면 다시 셈 */
let 투입표 = null, 투입판 = null;
function 시트투입(p, m){
  if(!품목칸 || !품목조각.length || 품목조각.some(x => !x)) return '';
  if(!투입표 || !투입판 || 투입판.length !== 품목조각.length || 투입판.some((x, i) => x !== 품목조각[i])){
    투입표 = new Map(); 투입판 = 품목조각.slice();
    const I = k => 품목칸.indexOf(k), pi = I('품번'), mi = I('모품목(상위 품번)'), qi = I('투입수량'), 트 = (r, i) => i < 0 ? '' : String(r.v[i] ?? '').trim();
    if(qi >= 0) for(const r of [].concat(...품목조각)){ const q = 트(r, qi); if(q) 투입표.set(트(r, pi) + '\t' + 트(r, mi), q); }
  }
  return 투입표.get(String(p).trim() + '\t' + String(m).trim()) || '';
}
function 투입칠(통 = 받은[품목시트]){   /* 소요량·투입수량 칸 — 자동(시트) 값 = 회색 · 마우스 출처 */
  if(!통 || !통.querySelector) return;
  통.querySelectorAll('td.편[data-k^="투입수량@"]').forEach(td => { if(td.classList.contains('편집중')) return;
    const p = td.parentNode.dataset.p, k = td.dataset.k, 자 = 원값(p, k) === '' ? 시트투입(p, k.slice(5)) : '';
    td.classList.toggle('공자동', !!자);
    if(자) td.title = `품목등록test서버용 ${p} 투입수량 ${자}`; else if(td.title.startsWith('품목등록test서버용 ')) td.title = 살말; });
}
const 부속열쇠 = t => String(t || '').replace(/\d+(?:\.\d+)?\s*[*xX×]\s*\d+(?:\.\d+)?(?:\s*[*xX×]\s*\d+(?:\.\d+)?)?/g, '').replace(/\s+/g, '');
function 동일짝셈(){   /* 반제품 품번 → {g 묶음, k 부속, 짝:[같은 묶음 다른 제품의 같은 부속 반제품 품번]} */
  동일짝 = new Map(); if(!품목칸 || !품목원.length || 품목원.some(x => !x)) return;   /* v2.118.1 원래 줄(공통반자재 이름으로 안 바꾼) */
  const I = k => 품목칸.indexOf(k), pi = I('품번'), ai = I('품목자산분류'), mi = I('모품목(상위 품번)'), ni = I('품명'), 트 = (r, i) => i < 0 ? '' : String(r.v[i] ?? '').trim();
  const 묶별 = new Map();
  for(const r of [].concat(...품목원)){ if(트(r, ai) !== '반제품') continue; const m = 트(r, mi), g = 동일묶음[m]; if(!g) continue;
    const p = 트(r, pi), n = 트(r, ni), j = n.lastIndexOf('_'); if(!p || j < 0) continue; const k = 부속열쇠(n.slice(j + 1)); if(!k) continue;
    if(!묶별.has(g)) 묶별.set(g, new Map()); const mm = 묶별.get(g); if(!mm.has(k)) mm.set(k, []); mm.get(k).push({ p, m }); }
  for(const [g, mm] of 묶별) for(const [k, 들] of mm) for(const x of 들){ const 짝 = [...new Set(들.filter(y => y.m !== x.m && y.p !== x.p).map(y => y.p))];
    const 앞 = 동일짝.get(x.p); 동일짝.set(x.p, { g, k, 짝: 앞 ? [...new Set(앞.짝.concat(짝))] : 짝 }); }
}
/* v2.371.2 부속명 서랍재W·서랍재D 엣지W·D 빈칸 = 1 · 0 (엣지면 숫자·동일속성 안 봄) · 한쪽을 손으로 다르게 넣은 줄 · 조혼 줄 · 완료 품번 · 엣지 없는 흐름 = 안 함 */
function 서랍엣(p, k){ if((k !== '엣지W' && k !== '엣지D') || !/^서랍재[WD]$/.test(공꼬리.get(p) || '') || 조혼값.has(p) || 완료잠긴번(p) || NC흐름(p) || !엣지있음(p)) return null;
  const z = { 엣지W:'1', 엣지D:'0' }, 딴 = k === '엣지W' ? '엣지D' : '엣지W', 손 = String(원값(p, 딴) ?? '').trim(); return 손 && 손 !== z[딴] ? null : { v:z[k], 근거:'자동 — 서랍재 = 엣지W 1 · 엣지D 0(한 면)' }; }
/* v2.371.3 부속명 서랍재…·속고… 결보호 빈칸 = X · 조혼 줄 · 완료 품번 · NC멤브레인 = 안 함 */
/* v2.404.0 새로 채우는 자동 칸만(손 값 먼저 · 조혼 줄·완료 품번·NC멤브레인 = 안 함). 내추럴오크 = 합판코드가 내추럴오크 판이거나 제품 색상이 내추럴오크 · O = 내추럴오크 판(pb…)을 쓰는 부속만 */
const 오크색 = p => /내[추츄]럴\s*오크/.test(String(색이름(색고름(p) || 품명색(p)) || '').normalize('NFC'));
const 서속결 = (p, k) => { if(k !== '결보호') return null; const t = 공꼬리.get(p) || ''; if(!t || 조혼값.has(p) || 완료잠긴번(p) || NC흐름(p)) return null;
  if(/^(서랍재|속고)/.test(t)) return { v:'X', 근거:'자동 — 서랍재·속고 = 결보호 X' };
  const c = String(값(p, '합판코드') ?? '').trim(), 판 = /[-_]no[a-z]?$/i.test(c);
  if(/^(백판넬|후면보호대|후면판)/.test(t)) return 판 || 오크색(p) ? { v:'X', 근거:'자동 — 내추럴오크 제품 백판넬·후면보호대·후면판 = 결보호 X' } : null;
  return 판 && /^pb/i.test(c) ? { v:'O', 근거:'자동 — 내추럴오크 판 = 결보호 O' } : null; };
function 동일값(p, k){ if(서랍엣(p, k) || 서속결(p, k)) return null;   /* → null(묶음 아님) | {v, 온:[품번], 다름, 들:[[값, 품번…]], 없음} */
  const e = 동일짝.get(p) || 동일짝.get(바꾼원(p)); if(!e) return null;   /* v2.126.0 품번을 바꾼 줄 = 원래 품번 짝 */
  if(!e.짝.length) return { v:'', 없음:true, e };   /* v2.98.2 짝 없음 = 값 안 받음(v2.98.0 묶음 보드·엣지필름 걷음) */
  const 새만 = (k === '엣지W' || k === '엣지D') && 서랍새(p);   /* v2.269.0 새 서랍재 엣지W·D = 옛 서랍재(1·1) 값 안 받음 */
  const 셈 = new Map(); for(const y of e.짝){ if(새만 && !서랍새(y)) continue; const v = 원값(y, k).trim(); if(v && !(k === '공정흐름' && AMT통합인(v))){ if(!셈.has(v)) 셈.set(v, []); 셈.get(v).push(y); } }
  const 들 = [...셈.entries()].sort((a, b) => b[1].length - a[1].length);
  return 들.length ? { v:들[0][0], 온:들[0][1], 다름:들.length > 1, 들, e } : { v:'', e };
}
/* v2.99.0 품목등록업로드 기본 입력 — 반제품 줄, 보이는 값(손 값 · 자동 · 동일속성 받은 값)이 비면 빨강(td.꼭, data-기꼭). 막음 칸 · 제품 줄은 안 셈.
   공정흐름 · 소요량(덧칸 하나만) = 늘 · 흐름에 재단·재공품재단 → 보드두께 · 흐름에 엣지 든 공정 → 엣지두께 · 필름코드 · 엣지W · 엣지D · 흐름에 보링 든 공정 → 보링수량. 합판코드는 합판칠(v2.51). */
/* v2.108.0 입력 막힌 칸 = 한 회색(td.잠김) — 표 하나를 받아 다시 셈(전에 칠한 것 걷고).
   ① td.막음 ② 입력 칸(td.편)이 있는 열의 입력 안 되는 칸(붙박이 첫 칸 빼고) ③ 품목등록업로드 계산 칸(재단률 · 필름 소요량).
   바탕 색 표시가 있는 칸(빨강 꼭 · 주황 · 노랑 · 연한 파랑 영채움 …)은 그 표시가 먼저라 안 칠함. 까닭 = title(없으면 기본 글). */
const 잠김뺌 = ['고칸','공해제','꼭','모자람','영채움','신규','재단못','필름못','흐름없음','엣지없음','동일다름','보링여럿','보링없음','조립바뀜','편집중','후보줄'];   /* v2.135.0 후보줄 = 회색 안 칠함 */
const 품표뺌 = ['고칸','편집중'];   /* v2.421.0 품목등록업로드 = 막힌 칸은 다른 표시가 있어도 회색 */
function 단추잠김(td){   /* v2.168.0 공통 「공통」(풀기)·「묶기」 칸 · 공통반자재 탭 후보 줄 「묶기」 — 잠기면 누름 자리(data-) 걷음 · 회색 · 까닭 마우스 · 풀리면 되돌림 */
  const 묶 = td.dataset.묶 || td.dataset.등묶 || '', 후 = td.dataset.후보 || td.dataset.등후 || '', 후k = (td.dataset.k || '').startsWith('#후@') ? td.dataset.k : (td.dataset.등후k || '');
  if(!묶 && !후 && !후k) return;
  const 왜 = 묶 ? 묶id잠김왜(묶) : 후 ? 후보잠김왜(후) : 자리잠김왜(공통자리, 후k);
  if(왜 && !td.dataset.등단){ td.dataset.등단 = '1'; td.dataset.등말 = td.title || ''; td.title = td.classList.contains('꼭') && td.title ? 왜 + ' · ' + td.title : 왜;   /* v2.179.4 빨강 까닭도 보임 */ td.classList.add('잠김', '등록단추');
    if(td.dataset.묶){ td.dataset.등묶 = td.dataset.묶; delete td.dataset.묶; } if(td.dataset.후보){ td.dataset.등후 = td.dataset.후보; delete td.dataset.후보; } if(후k && td.dataset.k){ td.dataset.등후k = td.dataset.k; delete td.dataset.k; } }
  else if(!왜 && td.dataset.등단){ td.title = td.dataset.등말 || ''; td.classList.remove('잠김', '등록단추');
    if(td.dataset.등묶){ td.dataset.묶 = td.dataset.등묶; delete td.dataset.등묶; } if(td.dataset.등후){ td.dataset.후보 = td.dataset.등후; delete td.dataset.등후; } if(td.dataset.등후k){ td.dataset.k = td.dataset.등후k; delete td.dataset.등후k; } delete td.dataset.등단; delete td.dataset.등말; } }
/* v2.187.0 입력폼 완료(줄 칩 완료) 줄 = tr.완료접 · 접힘이면 hidden(표입력 위아래 옮김이 건너뜀).
   품목등록업로드 = 반제품 완료 줄 접힘 · 제품 줄은 그 제품과 반제품 줄 모두 완료일 때만. 보이기만(보내기·잠금·확인필요 셈 그대로). 기본 접힘 · 이 기기 기억 */
let 완료접힘 = !작업쪽;   /* v2.225.0 열 때는 늘 숨김(기기 기억 없앰) */
function 완료접칠(줄들, 칩메){ let 머 = null;
  const 완 = tr => (tr.dataset.등원 || tr.dataset.등상) === '완료', 중 = tr => 머 && 머.dataset.등상 === '등록중' && 등록막힘.has(tr.dataset.등원) && !BOM풀림(tr.dataset.p),   /* v2.398.0 등록중 제품 = 제품 줄만(오류·풀린 부속은 보임) */
    표 = (tr, v) => { tr.classList.toggle('완료접', v); tr.hidden = 완료접힘 && v; };
  if(!칩메){ 줄들.forEach(tr => { const 공 = !!tr.querySelector('td.공완'); if(공 || tr.classList.contains('완료접')) 표(tr, 공); }); return; }   /* v2.278.0 공통반자재 완료 묶음 */
  if(칩메 === '품목'){ let 무 = []; const 끝 = () => { if(머) 표(머, 완(머) && 무.every(완) && 제품완료(머.dataset.p)); };   /* v2.187.1 제품 줄 = 그 제품 보내기 조각 모든 줄 폼결과 완료 */
    줄들.forEach(tr => { if(tr.classList.contains('출처줄')) return; if(tr.classList.contains('제품줄')){ 끝(); 머 = tr; 무 = []; } else { 무.push(tr); 표(tr, 완(tr) || 중(tr)); } }); 끝(); }
  else 줄들.forEach(tr => { if(!tr.classList.contains('출처줄')) 표(tr, 완(tr)); }); }
/* v2.187.1 — 제품 완료 = 그 제품 보내기 조각(품목·재공품·BOM·공정흐름·소요자재·워크센터)의 모든 줄 열쇠가 폼결과(입력폼 지금 상태) 완료(재공품 = 단계 모두) · 저장 없음 · 로그인 전 = 완료 없음(품목등록test서버용 v1.8.0 과 같은 판단) */
const 제품메뉴 = ['품목', '재공품', 'BOM', '공정흐름', '소요자재', '워크센터'];
function 폼완(x){ if(!x || typeof x !== 'object') return false; if(typeof x.상태 === 'string') return x.상태 === '완료'; const v = Object.values(x).filter(y => y && typeof y === 'object'); return v.length > 0 && v.every(y => y.상태 === '완료'); }
function 제품완료(p){ if(!p || !window.폼결과 || !폼결과.다()) return false; const id = 조각이름(p); let n = 0;
  for(const m of 제품메뉴){ const S = 보내기들[m] && 보내기들[m].S; if(S && S.F && S.F.has(id)){ n++; continue; } const z = S && S.조 && S.조.get(id), 결 = 폼결과.결과(m) || {}; for(const x of ((z && z.줄) || [])){ n++; if(!폼완(결[x.열쇠])) return false; } }
  return n > 0; }
/* v2.199.0 등록중 쪽 —
   흐름 탭 줄 중 제품이 끝난 줄만 숨김(보이기만 — 셈·보내기·확인필요 그대로) · 끝남 = 제품완료(6 메뉴) + 그 제품 외주계약 줄 거래처 모두 완료 */
/* v2.326.0 —
   외주계약 줄 x(보내기 조각 선) 완료 = 그 거래처 입력폼 계약 줄(폼결과.계약행, 오류 문서 뺌) 중 같은 제품번호+공정이 있고 모두 완료 · v2.371.4 완료 문서가 기준이라 지난 보내기 사본 값과 안 견줌(등록저장도 완료 줄 = 입력폼 값) · 못 읽으면 거래처 통째(전처럼) · 작업완료·조각판정 같이 씀 */
function 외줄완판(){ const 결 = (window.폼결과 && 폼결과.결과('외주계약')) || {}, 캐 = new Map();
  return x => { if(!캐.has(x.열쇠)) 캐.set(x.열쇠, 외계약행(x.열쇠)); const 행 = 캐.get(x.열쇠); if(!행) return 폼완(결[x.열쇠]);
    const k = 외계약키(x.줄 || {}), 내 = 행.filter(y => 외행키(y.r) === k); return 내.length > 0 && 내.every(y => y.상태 === '완료'); }; }
function 작업완료(p){ if(!제품완료(p)) return false; const S = 보내기들.외주계약 && 보내기들.외주계약.S, z = S && S.조 && S.조.get(조각이름(p));
  return ((z && z.선) || []).every(외줄완판()); }
function 작업거름(줄들, 칩메, ki){ if(!칩메) return; const 지 = 제품지도(), 끝 = new Map(), 완 = q => { if(!q) return false; if(!끝.has(q)) 끝.set(q, 작업완료(q)); return 끝.get(q); };
  const 제of = p => { p = String(p || '').trim(); if(!p) return ''; if(지.has(p)) return 지.get(p); const o = 바꾼원(p); if(o && 지.has(o)) return 지.get(o); for(const [q, v] of 지) if(p.startsWith(q + '_')) return v; return ''; };
  const 숨 = (tr, v) => { tr.classList.toggle('작업숨', v); if(v) tr.hidden = true; else if(!(완료접힘 && tr.classList.contains('완료접'))) tr.hidden = false; };
  if(칩메 === '품목'){ let 제 = ''; 줄들.forEach(tr => { if(tr.classList.contains('출처줄')) return; if(tr.classList.contains('제품줄')) 제 = tr.dataset.p || ''; 숨(tr, 완(제of(tr.dataset.p) || 제)); }); return; }
  줄들.forEach(tr => { if(tr.classList.contains('출처줄')) return; let p = tr.dataset.p || ''; if(!p) for(const td of tr.cells){ const q = td.dataset.p || ''; if(q && !q.startsWith('#')){ p = q; break; } }
    if(!p && ki >= 0 && tr.cells[ki]) p = tr.cells[ki].textContent.trim();
    let 제 = 제of(p); if(!제) for(const td of [...tr.cells].slice(0, 4)){ 제 = 제of(td.textContent); if(제) break; }
    숨(tr, 완(제)); }); }
const 완료판정메뉴 = ['품목', '재공품', 'BOM', '공정흐름', '소요자재', '워크센터', '외주계약'];
function 완료후보(){   /* 뺄 수 있는 완료 제품 — 입력폼 완료 자료(저장된 보내기 조각 + 폼결과)만 봄(셈 안 함) */
  return 전체로(() => { const 줄 = [].concat(...품목조각), I = k => 품목칸.indexOf(k), pi = I('품번'), ai = I('품목자산분류'), mi = I('모품목(상위 품번)'), 글 = (r, i) => i < 0 ? '' : String(r.v[i] ?? '').trim();
    const 보 = 한제품번호() || new Set(), 끝 = new Set();
    for(const r of 줄){ const p = 글(r, pi); if(글(r, ai) === '제품' && 보.has(p) && 작업완료(p)) 끝.add(p); }
    const 모들 = new Map(); for(const r of 줄){ if(글(r, ai) !== '반제품') continue; const p = 글(r, pi), m = 글(r, mi); if(!p || !보.has(m)) continue; if(!모들.has(p)) 모들.set(p, new Set()); 모들.get(p).add(m); }
    for(let 또 = true; 또;){ 또 = false; for(const s of 모들.values()){ const a = [...s]; if(a.some(m => !끝.has(m))) a.forEach(m => { if(끝.delete(m)) 또 = true; }); } }
    return 끝; }); }
function 완료판정(){   /* 연 뒤 한 번 — 자료가 다 와야 정함. 로그인 없음 = 뺄 것 없음 */
  if(뺌정함) return true;
  if(window.폼로그인 !== false){
    if(!(window.폼결과 && 폼결과.다() && 품목칸 && 품목조각.length && 품목조각.every(Boolean) && 완료판정메뉴.every(m => 보내기들[m].S.조 !== null && 보내기들[m].S.머 !== undefined))) return false;
    뺀제품 = 완료접힘 || 작업쪽 ? 완료후보() : new Set(); }
  뺌정함 = true; 다시셈(); return true; }
function 완료풀림확인(){ if(!뺌정함 || !뺀제품.size) return; const 남 = 전체로(() => new Set([...뺀제품].filter(작업완료))); if(남.size === 뺀제품.size) return; 뺀제품 = 남; 다시셈(); }
async function 완료다넣기(){   /* 등록저장 직전 — 뺀 완료 제품을 넣고 화면 셈(빨강 막음 확인)이 끝날 때까지 */
  if(!뺀제품.size) return; 뺀제품 = new Set(); 다시셈(); 완료접단추();
  for(let i = 0; i < 300; i++){ await new Promise(r => setTimeout(r, 100)); if(window.등록계산끝()) return; } }
function 완료접바꿈(){ 완료접힘 = !완료접힘;
  if(!완료접힘 && 뺀제품.size){ 뺀제품 = new Set(); 다시셈(); }   /* v2.225.0 「완료 보기」 누를 때 셈 */
  document.querySelectorAll('tr.완료접').forEach(tr => { tr.hidden = 완료접힘; }); Object.values(받은).forEach(x => x && x.querySelectorAll && x.querySelectorAll('tr.완료접').forEach(tr => { tr.hidden = 완료접힘; })); 완료접단추(); }
function 완료접단추(){ const b = document.getElementById('완료접기'); if(!b) return; b.classList.toggle('on', !완료접힘);
  b.title = (완료접힘 ? '입력폼 완료·등록중 줄 숨김' : '입력폼 완료·등록중 줄 보임') + ' — 이 탭 ' + document.querySelectorAll('#속 tr.완료접').length.toLocaleString() + '줄' + (뺀제품.size ? ' · 완료 제품 ' + 뺀제품.size : '') + (document.querySelector('#속 td.공완머') ? ' · 공통 묶음 ' + document.querySelectorAll('#속 td.공완머').length : ''); }
/* v2.320.0 ④ — 진행중·완료 열쇠(보내기 옛 줄을 지키는 줄)의 화면 값이 보낸 값과 다르면 그 칸 주황(td.보낸다름) · 마우스 = 보낸 값.
   줄 ↔ 보내기 줄 = 머리 칸 이름이 보내기 칸 이름과 같은 열쇠 칸(품번·제품번호·모품목번호·자재번호·외주거래처·공정)으로 · 안 칸(BOM 하위·소요자재 공정/소요자재·외주계약 공정별계약) = 하위품번·표시순서·공정·공정순서·자재번호·제품번호·공정차수로.
   끝난 제품(보내기 조각을 안 받은 것)은 견줄 보낸 값이 없어 안 칠함 · 확인필요 셈에 안 넣음. */
const 보낸겉 = ['품번','제품번호','모품목번호','자재번호','외주거래처','공정'], 보낸안 = ['하위품번','표시순서','공정','공정순서','자재번호','제품번호','공정차수'];
function 보낸값칠(줄들, 머, 메, 머리수){
  if(!document.getElementById('보낸다름색')){ const st = document.createElement('style'); st.id = '보낸다름색'; st.textContent = 'td.보낸다름,td.규칙다름{background:#FFE0B2 !important;box-shadow:inset 3px 0 0 #F57C00}'; document.head.appendChild(st); }
  const 지움 = td => { if(!td.classList.contains('보낸다름')) return; td.classList.remove('보낸다름'); if(td.dataset.보낸말 != null){ td.title = td.dataset.보낸말; if(!td.title) td.removeAttribute('title'); delete td.dataset.보낸말; } };
  const b = 메 && 보내기들[메]; let 목 = null, 결 = null; if(b && window.폼로그인){ try{ 목 = b.모음(); 결 = 결과모음(b.S); }catch(e){ 목 = null; } }
  const 칸몸 = r => { for(const [k, v] of Object.entries(r || {})) if(!['열쇠','상태','지문','임시','추가'].includes(k) && v && typeof v === 'object' && !Array.isArray(v)) return v; return null; };
  const 글 = v => String(v ?? '').trim(), 같 = (a, c) => { if(글(a) === 글(c)) return true; const x = Number(글(a).replace(/,/g, '')), y = Number(글(c).replace(/,/g, '')); return 글(a) !== '' && 글(c) !== '' && !isNaN(x) && !isNaN(y) && x === y; };
  const 지킴 = (목 || []).filter(r => 옛지킴(메, (결 || {})[r.열쇠])).map(r => ({ r, 몸:칸몸(r) })).filter(x => x.몸);
  const 겉i = 보낸겉.map(k => [k, 머.indexOf(k)]).filter(x => x[1] >= 0);
  const 첫 = 겉i[0], 찾표 = new Map(), 밖 = [];   /* 첫 열쇠 칸 값으로 찾아 둠(줄마다 모두 훑지 않음) */
  if(첫) for(const x of 지킴){ const v = x.몸[첫[0]]; if(typeof v === 'string' || typeof v === 'number'){ const g = 글(v); if(!찾표.has(g)) 찾표.set(g, []); 찾표.get(g).push(x); } else 밖.push(x); }
  줄들.forEach(tr => {
    const 칸 = i => tr.cells[i] ? 글(tr.cells[i].textContent) : '';
    let 맞 = null;
    if(지킴.length && 겉i.length && !tr.classList.contains('출처줄') && tr.cells.length === 머.length){
      const 후 = (찾표.get(칸(첫[1])) || []).concat(밖).filter(x => { const 쓴 = 겉i.filter(([k]) => typeof x.몸[k] === 'string' || typeof x.몸[k] === 'number'); return 쓴.length && 쓴.every(([k, i]) => 글(x.몸[k]) === 칸(i)); });
      if(후.length === 1){ const 몸 = 후[0].몸, 안 = Object.values(몸).filter(Array.isArray); let 속 = null;
        for(const 배 of 안){ const 들 = 배.filter(z => { const 쓴 = 보낸안.filter(k => 머.includes(k) && k in z); return 쓴.length && 쓴.every(k => 글(z[k]) === 칸(머.indexOf(k))); }); if(들.length === 1){ 속 = 들[0]; break; } }
        맞 = i => { const k = 머[i], 앞 = i < 머리수 ? [몸, 속] : 안.length ? [속] : [몸]; for(const o of 앞) if(o && k in o && typeof o[k] !== 'object') return { v:o[k] }; return null; }; } }   /* 같은 이름 칸(머리 규격 · 소요자재 규격) = 머리 칸은 겉 줄 값 먼저 · 안 표 칸 = 짝 안 줄 값만(보낸 적 없는 새 안 줄 = 안 칠함) */
    [...tr.cells].forEach((td, i) => { const k = 머[i], m = 맞 && k && !보낸겉.includes(k) ? 맞(i) : null; if(!m || td.classList.contains('편집중')){ 지움(td); return; }
      if(같(m.v, td.textContent)){ 지움(td); return; }
      if(!td.classList.contains('보낸다름')){ td.dataset.보낸말 = td.getAttribute('title') || ''; td.classList.add('보낸다름'); }
      td.title = '입력폼 진행중·완료 — 보낸 값: ' + (글(m.v) || '(빈칸)') + (td.dataset.보낸말 ? '\n' + td.dataset.보낸말 : ''); });
  });
}
/* v2.402.0 한 번 다시 칠할 때 표 전체 잠김 검사를 다섯 번 하던 것 → 끝에 한 번(칸칠 동안 모아 둠) */
let 잠김모음 = null, 잠김안모음 = false;
function 잠김모아(f){ if(잠김모음 || 잠김안모음) return f(); 잠김모음 = new Set(); try{ return f(); } finally{ const 들 = 잠김모음; 잠김모음 = null; for(const x of 들) 잠김칠(x); } }
function 잠김칠(표){   /* v2.327.0 흐름 탭 정렬 — 칠하기·완료 접기·작업거름은 원래 줄 차례(원줄)로 · 끝에 지금 정렬대로 화면 차례만 */
  if(!표 || !표.querySelectorAll) return; if(표.tagName !== 'TABLE') 표 = 표.querySelector('table'); if(!표 || !표.tBodies[0]) return;
  if(잠김모음){ 잠김모음.add(표); return; }
  if(흐름메뉴.includes(표탭(표))) 원차달기(표); try{ 잠김칠속(표); } finally { try{ 줄정렬(표); }catch(e){ console.warn('줄정렬', e); } } }
function 잠김칠속(표){
  const 품표 = 표.classList.contains('품표'), 줄들 = 원줄(표), 입력열 = new Set(), 메 = 탭메뉴[표.dataset.탭 || ''] || '';   /* v2.169.0 계산 탭 = 그 탭 메뉴 잠금 */
  줄들.forEach(tr => [...tr.cells].forEach(td => {   /* v2.167.0 입력폼 대기·진행중·완료 품번 = 입력 칸 막음(풀리면 되돌림) */
    if(td.classList.contains('편집중')) return; const p = td.dataset.p || (tr.dataset && tr.dataset.p) || '', 왜 = (td.classList.contains('편') || td.dataset.등잠) ? 자리잠김왜(p, td.dataset.k, 메) : '';   /* v2.168.0 # 자리(공통·품목별·제품별·폐기 품번)도 */
    단추잠김(td);
    if(왜 && td.classList.contains('편')){ td.classList.remove('편'); td.dataset.등잠 = '1'; if(!td.classList.contains('막음')){ td.classList.add('막음'); td.dataset.등막 = '1'; } td.dataset.등말 = td.title || ''; td.title = 왜; }
    else if(!왜 && td.dataset.등잠){ td.classList.add('편'); if(td.dataset.등막) td.classList.remove('막음'); td.title = td.dataset.등말 || ''; delete td.dataset.등잠; delete td.dataset.등막; delete td.dataset.등말; } }));
  줄들.forEach(tr => [...tr.cells].forEach((td, i) => { if((td.classList.contains('편') || td.dataset.등잠) && td.dataset.k !== '#품번') 입력열.add(i); }));
  { /* v2.176.0 잠긴 줄 = tr.등록줄(회색 덮개)
       품목등록업로드 = 줄 품번 등록잠긴(품목 메뉴) · 흐름 탭 = 그 탭 메뉴로 잠긴 칸이 있는 줄 · 입력 칸 없는 탭(BOM · 품목별공정흐름) = 열쇠 칸(모품목번호 · 품번)이 그 메뉴에서 잠김. 까닭 = 칸 title(그대로) */
    const 머 = 표.tHead && 표.tHead.rows.length ? [...표.tHead.rows[표.tHead.rows.length - 1].cells].map(th => [...th.childNodes].filter(n => !(n.classList && n.classList.contains('열빨'))).map(n => n.textContent).join('').trim()) : [];
    const 메2 = 메 || (머.includes('모품목번호') && 머.includes('하위품번') ? 'BOM' : ''), 키칸 = { BOM:'모품목번호', 공정흐름:'품번' }[메2], ki = 키칸 ? 머.indexOf(키칸) : -1;
    줄들.forEach(tr => { if(tr.classList.contains('출처줄')) return; let 왜 = '';
      if(!메 && !메2 && tr.dataset.p) 왜 = tr.dataset.빈번 ? 등록잠긴번(tr.dataset.빈번) : BOM풀림(tr.dataset.p) ? '' : 등록잠긴번(tr.dataset.p);   /* v2.184.0 BOM 풀린 품번 = 고칠 칸 있음(회색 안 덮음) */
      const 열린품 = !메 && !메2 && tr.dataset.p && BOM풀림(tr.dataset.p);   /* v2.184.1 BOM 풀린 품번 줄 = 품목설명 등 잠긴 칸이 있어도 회색 안 덮음(고칠 칸이 있음) */
      if(!왜 && !열린품) for(const td of tr.cells) if(td.dataset.등잠){ 왜 = td.title || '잠김'; break; }
      if(!왜 && ki >= 0 && tr.cells[ki]) 왜 = 메뉴잠긴번(메2, tr.cells[ki].textContent.trim());
      tr.classList.toggle('등록줄', !!왜); });
    const 칩메 = 칩탭[표.dataset.탭 || ''] || (!메 && 메2 === 'BOM' ? 'BOM' : (받은[품목시트] && 받은[품목시트].contains && 받은[품목시트].contains(표) ? '품목' : ''));   /* v2.179.0 줄 상태 칩 */
    let 품제 = '';
    줄들.forEach(tr => { if(tr.classList.contains('출처줄')) return;
      let p = tr.dataset.p || ''; if(!p) for(const td of tr.cells){ const q = td.dataset.p || ''; if(q && !q.startsWith('#')){ p = q; break; } }
      if(!p && ki >= 0 && tr.cells[ki]) p = tr.cells[ki].textContent.trim();
      const 칩 = 칩메 && p ? 줄칩(칩메, p, !!tr.querySelector('td.꼭, td.목록밖')) : null;
      if(칩메 === '품목' && tr.classList.contains('제품줄')) 품제 = tr.dataset.p || '';
      const 원칩 = 칩 ? 칩[0] : '';   /* v2.253.0 완료 접기 = 품목 메뉴 상태 그대로 */
      if(칩 && 칩메 === '품목' && 품제 && 등록막힘.has(칩[0]) && window.폼결과 && 폼결과.다()){   /* v2.253.0 품목등록업로드 줄 = 그 제품 전체(품목·재공품·BOM·공정흐름·소요자재·워크센터·외주계약) 입력폼 상태: 모두 완료 = 완료 · 아니면 등록중 · 메뉴별 = 마우스 */
        const 내 = 완료판정메뉴.map(m => { const mm = 메뉴칩[m], c = mm && (mm.get(품제) || mm.get(바꾼원(품제))); const t = c ? ['진행중', '대기', '완료', '오류'].filter(x => c[x]).map(x => x + ' ' + c[x]).join(' · ') : ''; return t ? m + ' ' + t : ''; }).filter(Boolean).join('\n');
        const 남 = 완료판정메뉴.some(m => { const mm = 메뉴칩[m], c = mm && (mm.get(품제) || mm.get(바꾼원(품제))); return !!c && ['진행중', '대기', '오류'].some(x => c[x]); });   /* 외주계약 = 이 제품 계약 줄(거래처 문서 전체 아님) */
        칩[0] = !남 && 제품완료(품제) ? '완료' : '등록중'; 칩[1] = '입력폼 ' + 품제 + ' — ' + 칩[0] + (내 ? '\n' + 내 : ''); }
      const 첫 = tr.cells[0];   /* v2.180.1 ::before 의 attr() = 그 td 속성 → 첫 칸에도 글 */
      if(칩){ tr.dataset.등상 = 칩[0]; tr.dataset.등원 = 원칩; tr.title = 칩[1]; tr.dataset.등상말 = '1'; if(첫) 첫.dataset.등상 = 칩[0]; }
      else if(tr.dataset.등상말){ delete tr.dataset.등상; delete tr.dataset.등원; delete tr.dataset.등상말; tr.removeAttribute('title'); if(첫) delete 첫.dataset.등상; } });
    완료접칠(줄들, 칩메); 완료접단추(); if(작업쪽) 작업거름(줄들, 칩메, ki); if(칩메 !== '품목') try{ 보낸값칠(줄들, 머, 칩메, ((계산시트[표.dataset.탭 || ''] || {}).머리 || []).length); }catch(e){ console.warn('보낸값칠', e); } }   /* v2.165.0 폐기 품번 칸은 열을 회색으로 안 만듦 */
  줄들.forEach(tr => tr.classList.contains('출처줄') || [...tr.cells].forEach((td, i) => {   /* v2.161.0 출처 머리 줄 뺌 */
    const 계 = td.dataset.k==='재단률' || td.dataset.k==='필름소요';
    const 막 = !td.classList.contains('편') && (td.classList.contains('막음') || 계 || (입력열.has(i) && !td.classList.contains('dpr-k')));
    const 칠 = 막 && !(품표 ? 품표뺌 : 잠김뺌).some(c => td.classList.contains(c));
    if(칠){ td.classList.add('잠김');
      if(!td.title){ td.title = td.dataset.알림 || (계 ? '계산 값 — 입력 칸 아님' : td.classList.contains('막음') ? '제품 — 반제품만 입력됩니다' : '입력 칸 아님 — 계산·고정 값'); td.dataset.잠말 = '1'; } }
    else if(td.classList.contains('잠김') || td.dataset.잠말){ td.classList.remove('잠김'); if(td.dataset.잠말){ delete td.dataset.잠말; if(td.classList.contains('편')) td.removeAttribute('title'); } }
  }));
}
/* v2.327.0
   흐름 탭 7개(흐름메뉴) 표 머리 칸 누름 = 오름 → 내림 → 원래 차례. 줄(tr)마다 원래 차례 data-원차(처음 그린 차례) · 화면 차례만 바뀜(줄을 옮김) ·
   셈·저장·보내기·등록저장 = 줄 자료(짠·품목조각)라 그대로 · 줄 차례에 기대는 화면 코드(잠김칠·완료접칠·작업거름·빠른 고침·잠긴차례확인) = 원줄(원래 차례).
   한 줄씩 정렬(같은 값 = 원래 차례) · 빈칸 = 늘 아래 · 숫자는 수로 · 출처줄(품목등록test서버용·조혼생산제품정보) 구역 안에서만 · 합친 칸(rowspan) 줄 = 한 덩이.
   원래 차례로: 같은 머리 세 번째 누름 · 등록저장 누름 · 품목등록test서버용 고른 제품 바뀜 · 기존↔조혼 흐름 바꿈 · 새로고침(기억 = 이 창 안만). 칸 고치는 중(편집중)엔 줄을 안 옮김(끝나고 다시 칠할 때).
   v2.362.0 줄 차례 = 머리를 누른 때 한 번만 셈(정렬상태.차례) — 값을 넣어도 줄이 안 옮겨 감 · 머리를 다시 누르면 새로. */
const 정렬상태 = {}, 정렬탭 = u => 흐름메뉴.includes(u) || !!계산시트[u];   /* v2.384.0 입력설정·기록 탭 표도 같은 정렬 */
let 끈눌림 = false;
const 머글 = th => [...th.childNodes].filter(n => !(n.nodeType === 1 && (n.classList.contains('열빨') || n.classList.contains('칸끈')))).map(n => n.textContent).join('').trim();
function 표탭(표){ if(!표 || !표.dataset) return ''; if(표.dataset.탭) return 표.dataset.탭; for(const u of [품목시트, BOM시트]){ const x = 받은[u]; if(x && x.contains && x.contains(표)) return u; } return ''; }
const 정렬열쇠 = u => u + '\t' + ((계산시트[u] && 계산탭[u]) || '');
function 원차달기(표){ const 몸 = 표 && 표.tBodies && 표.tBodies[0]; if(!몸) return; const 처음 = !몸.querySelector('tr[data-원차]'); let 앞 = -1, 덧 = 0;
  for(const tr of 몸.rows){ const v = tr.dataset.원차; if(v != null && v !== ''){ 앞 = +v; 덧 = 0; continue; } 덧++; tr.dataset.원차 = String(처음 ? tr.sectionRowIndex : 앞 + 덧 / 1000); } }
function 원줄(표){ const 몸 = 표 && 표.tBodies && 표.tBodies[0]; if(!몸) return []; const 줄 = [...몸.rows];
  if(!표.dataset.정렬됨) return 줄; return 줄.map((tr, i) => [tr, tr.dataset.원차 == null || tr.dataset.원차 === '' ? 1e9 + i : +tr.dataset.원차]).sort((a, b) => a[1] - b[1]).map(x => x[0]); }
const 정렬값 = s => { s = String(s ?? '').trim(); if(s === '') return null; const n = s.replace(/,/g, ''); return /^-?\d+(\.\d+)?$/.test(n) ? +n : s; };
function 정렬견줌(a, b){ if(a === null || b === null) return a === b ? 0 : a === null ? 1 : -1; if(typeof a === 'number' && typeof b === 'number') return a - b;
  if(typeof a !== typeof b) return typeof a === 'number' ? -1 : 1; return a.localeCompare(b, 'ko', { numeric:true }); }
function 정렬줄열쇠(줄들){ const 센 = new Map(); return 줄들.map(tr => {   /* v2.362.0 표를 다시 만들어도 같은 줄 = 품번(없으면 칸의 품번·칸 이름, 그것도 없으면 앞 세 칸 글) + 몇째 */
  let k = tr.dataset.p || ''; if(!k){ const 칸 = window.표기능 ? window.표기능.원칸(tr) : [...tr.cells], td = 칸.find(x => x.dataset.p); k = td ? td.dataset.p + '\t' + (td.dataset.k || '') : 칸.slice(0, 3).map(x => x.textContent.trim()).join('\t'); }
  const n = 센.get(k) || 0; 센.set(k, n + 1); return k + '\n' + n; }); }
function 줄정렬(표){
  const u = 표탭(표); if(!정렬탭(u) || !표.tHead || !표.tBodies[0]) return;
  const 머r = 표.tHead.rows[표.tHead.rows.length - 1]; if(!머r) return;
  const 상 = 정렬상태[정렬열쇠(u)] || null, 머 = [...머r.cells].map(머글);
  let ci = -1; if(상){ let n = 0; 머.forEach((k, i) => { if(ci < 0 && k === 상.열){ if(n === (상.째 || 0)) ci = i; n++; } }); }
  [...머r.cells].forEach((th, i) => { const v = i === ci ? (상.방 > 0 ? '오름' : '내림') : ''; if((th.dataset.정렬 || '') !== v){ if(v) th.dataset.정렬 = v; else delete th.dataset.정렬; } });
  if(ci < 0 && !표.dataset.정렬됨) return;
  if(표.querySelector('td.편집중, td[contenteditable="true"]')) return;   /* 고치는 칸이 옮겨지면 입력이 끊김 */
  원차달기(표); 표.dataset.정렬됨 = '1'; const 원 = 원줄(표), 몸 = 표.tBodies[0];
  const 열쇠들 = ci >= 0 ? 정렬줄열쇠(원) : null, 옛차례 = ci >= 0 ? 상.차례 : null;   /* v2.362.0 머리를 누른 때의 줄 차례 — 값을 넣거나 표를 다시 그려도 줄이 안 옮겨 감 */
  let 새 = 원;
  if(ci >= 0){
    const 차 = [];   /* 원래 차례로 칸 자리(합친 칸 포함) */
    원.forEach((tr, r) => { let c = 0; const 줄차 = 차[r] = 차[r] || [];
      for(const td of tr.cells){ while(줄차[c]) c++; const cs = td.colSpan || 1, rs = td.rowSpan || 1;
        for(let a = 0; a < rs; a++){ const z = 차[r + a] = 차[r + a] || []; for(let b = 0; b < cs; b++) z[c + b] = td; } c += cs; } });
    const 덩 = []; for(let r = 0; r < 원.length;){ const tr = 원[r];
      if(tr.classList.contains('출처줄')){ 덩.push({ 칸막:true, 줄:[tr] }); r++; continue; }
      let 끝 = r; for(let x = r; x <= 끝; x++) for(const td of 원[x].cells) 끝 = Math.max(끝, Math.min(원.length - 1, x + (td.rowSpan || 1) - 1));
      let v = null; for(let x = r; x <= 끝 && v === null; x++){ const td = (차[x] || [])[ci]; if(td) v = 정렬값(td.textContent); }
      덩.push({ 줄:원.slice(r, 끝 + 1), v, n:r, 앞:옛차례 ? 옛차례.get(열쇠들[r]) : undefined }); r = 끝 + 1; }
    새 = []; let 구 = [];
    if(옛차례){ let 앞 = -1; for(const d of 덩){ if(d.칸막){ 앞 = -1; continue; } if(d.앞 === undefined) d.앞 = 앞; else 앞 = d.앞; } }   /* 새로 생긴 줄 = 원래 바로 위 줄 뒤 */
    const 내 = () => { if(옛차례) 구.sort((a, b) => a.앞 - b.앞 || a.n - b.n); else 구.sort((a, b) => { const k = 정렬견줌(a.v, b.v); return (a.v === null || b.v === null ? k : k * 상.방) || a.n - b.n; }); 구.forEach(d => 새.push(...d.줄)); 구 = []; };
    for(const d of 덩){ if(d.칸막){ 내(); 새.push(...d.줄); } else 구.push(d); } 내();
    if(!옛차례 && 덩.some(d => !d.칸막)){ const 자 = new Map(새.map((tr, i) => [tr, i])); 상.차례 = new Map(원.map((tr, i) => [열쇠들[i], 자.get(tr)])); } }
  const 지금 = [...몸.rows];
  if(!(지금.length === 새.length && 지금.every((tr, i) => tr === 새[i]))){ const f = document.createDocumentFragment(); 새.forEach(tr => f.appendChild(tr)); 몸.appendChild(f); }
  if(ci < 0) delete 표.dataset.정렬됨; }
function 정렬모두풀기(){ if(!Object.keys(정렬상태).length) return; for(const k in 정렬상태) delete 정렬상태[k];
  const 표들 = new Set([...document.querySelectorAll('#속 table.dpr-t')]); Object.values(받은).forEach(x => x && x.querySelectorAll && x.querySelectorAll('table.dpr-t').forEach(t => 표들.add(t)));
  표들.forEach(t => { try{ 줄정렬(t); }catch(e){ console.warn('줄정렬', e); } }); }
window.정렬모두풀기 = 정렬모두풀기;
(function(){
  const st = document.createElement('style'); st.textContent = '.dpr-t th[data-정렬="오름"]::after{content:"▲";font-size:8px;margin-left:2px}.dpr-t th[data-정렬="내림"]::after{content:"▼";font-size:8px;margin-left:2px}'; document.head.appendChild(st);
  let 끈톡 = 0;   /* 폰 = 칸 넓이 손잡이(머리 오른쪽 28px)를 짧게 누름 = 정렬(넓이는 0.3초 누르고 끎) */
  document.addEventListener('pointerdown', e => { const k = e.target.closest && e.target.closest('.칸끈, .열손'); 끈눌림 = !!k; 끈톡 = k && e.pointerType === 'touch' && k.matches('.꾹') ? performance.now() : 0; }, true);
  document.addEventListener('click', e => {
    const 등 = e.target.closest && e.target.closest('#등록저장'); if(등){ if(!등.disabled) 정렬모두풀기(); return; }   /* 등록저장 누름 = 원래 차례(등록저장.js 보다 먼저 들음) */
    const th = e.target.closest && e.target.closest('#속 table.dpr-t > thead th'); if(!th) return;
    const 톡 = 끈톡 && performance.now() - 끈톡 < 300; 끈톡 = 0;
    if((끈눌림 && !톡) || document.body.classList.contains('칸끄는중') || e.target.closest(톡 ? 'button, input, select, a' : '.칸끈, button, input, select, a')){ 끈눌림 = false; return; } 끈눌림 = false;
    const 표 = th.closest('table'), u = 표탭(표); if(!정렬탭(u)) return;
    const 머r = th.parentNode; if(머r !== 표.tHead.rows[표.tHead.rows.length - 1]) return;
    const 이름 = 머글(th), 째 = [...머r.cells].slice(0, th.cellIndex).filter(x => 머글(x) === 이름).length, 열쇠 = 정렬열쇠(u), 상 = 정렬상태[열쇠];
    if(!상 || 상.열 !== 이름 || (상.째 || 0) !== 째) 정렬상태[열쇠] = { 열:이름, 째, 방:1 }; else if(상.방 > 0){ 상.방 = -1; delete 상.차례; } else delete 정렬상태[열쇠];   /* v2.384.0 둘째 누름이 내림으로 안 바뀌던 것(오름 차례가 남아 있었음) */
    줄정렬(표); }, true);
})();
function 기본꼭칠(통 = 받은[품목시트]){
  if(!통 || !통.querySelector) return;
  통.querySelectorAll('tbody tr[data-p]').forEach(tr => {
    const p = tr.dataset.p, 공들 = 흐름공정(BOM흐름(p).v).공들, 재 = 공들.some(x => x==='재단' || x==='재공품재단'), 엣 = 공들.some(x => x.includes('엣지')), 보 = 보링있음(p), 보f = BOM흐름(p), 통 = AMT통합인(보f.v), 무엣 = 통 && (통합무엣(p) || (값(p, '엣지W').trim() === '0' && 값(p, '엣지D').trim() === '0'));   /* v2.361.1 AMT통합가공 = 재단·엣지를 안에 가짐 → 같은 빈칸 빨강(엣지W·D 둘 다 0 = 엣지 없음) */   /* v2.211.0 보링수량 필수 = 칸 값 흐름 */
    let 소본 = false;
    tr.querySelectorAll('td[data-k]').forEach(td => {
      const k = td.dataset.k; let 왜 = '';
      if(td.classList.contains('편') && !td.classList.contains('편집중') && !td.textContent.trim()){
        if(k==='공정흐름') 왜 = '공정흐름 — BOM · 품목별공정흐름 · 소요자재 · 외주계약에 필요';
        else if(k.startsWith('투입수량@')){ if(!소본 && !판지도.has(p)) 왜 = '소요량 — BOM 조립 줄 · 소요자재 분자'; 소본 = true; }
        else if(k==='보드두께' && (재 || 통)) 왜 = '보드두께 — 흐름에 재단(합판코드 드롭 차례)';
        else if(k==='결보호' && (재 || 통)) 왜 = '결보호 — 흐름에 재단(재단률 셈)';   /* v2.110.0 */
        else if((k==='엣지두께' || k==='필름코드' || k==='엣지W' || k==='엣지D') && (엣 || (통 && !무엣))) 왜 = k + ' — 흐름에 엣지(BOM 엣지 줄 · 필름 소요량)';
        else if(k==='보링수량' && 보) 왜 = '보링수량 — 흐름에 보링(외주계약 보링 단가)';
        else if(k==='경첩보링수량') 왜 = '경첩보링수량 — 흐름에 경첩보링(외주계약 경첩보링 단가)';   /* v2.407.0 칸이 열린 줄만 여기 옴 */
      } else if(k.startsWith('투입수량@')){ if(!소본 && td.classList.contains('편') && !td.classList.contains('편집중') && !메뉴잠긴번('BOM', p)) 왜 = 틀린왜(p, k, td.textContent); 소본 = true; }   /* v2.391.0 */
      else if(k==='재단률'){ 재단률칠(td); return; }   /* v2.109.0 */
      if(!왜 && td.classList.contains('편') && 공통비교칸.includes(k) && !원값(p, k).trim()){ const 다 = 공통다름(p, k); if(다) 왜 = '공통반자재 묶인 줄 값이 다름 — ' + 다.join(' · '); }   /* v2.115.0 */
      if(!왜 && 품목의존[k] && !td.classList.contains('편집중') && (td.classList.contains('편') || (k==='기본구매처' && td.textContent.trim()))
        && (!수량칸(k) || (보 && !원값(p, k).trim()))){ const 못 = 품목의존[k].filter(x => !자료읽음[x]()); if(못.length) 왜 = 못읽음글(못); }   /* v2.114.0 */
      if(k==='공정흐름' && !왜 && 보f.보0){ if(보f.보0못){ td.classList.add('꼭'); td.dataset.기꼭 = '1'; td.title = `보링수량 0 — 보링을 뺀 흐름 「${보f.보0못}」 이 입력폼 공정흐름 완료에 없음`; } else { if(td.dataset.기꼭){ delete td.dataset.기꼭; td.classList.remove('꼭'); } td.title = `보링수량 0 — 보링을 뺀 흐름 「${보f.v}」 으로 셈`; } return; }   /* v2.211.0 */
      if(k==='공정흐름' && (td.title || '').startsWith('보링수량 0 — ')) td.removeAttribute('title');
      if(!왜 && k==='기본구매처' && td.classList.contains('편') && 구매처없음(td.textContent)) 왜 = '기본구매처 「' + td.textContent.trim() + '」 — 영림원 거래처(입력폼 거래처등록 완료)에 없음';   /* v2.215.0 */
      if(왜){ td.classList.add('꼭'); td.dataset.기꼭 = '1'; td.title = '꼭 채울 칸 — ' + 왜; }
      else if(td.dataset.기꼭){ delete td.dataset.기꼭; if(!(k==='합판코드' && td.title.startsWith('공정흐름 「'))) td.classList.remove('꼭'); if(td.title.startsWith('꼭 채울 칸 — ')) td.removeAttribute('title'); }
    });
  });
  try{ 품목분류칠(통); }catch(e){ console.warn('품목 분류 검사', e); }   /* v2.170.0 */
  폐기칠(통);   /* v2.124.0 */
  겹부속칠(통);   /* v2.238.0 */
  잠김칠(통);   /* v2.108.0 */
}
/* v2.124.0
   품목등록업로드 품번이 입력폼 품목등록 완료 중 품목상태 「폐기」 품번과 같으면 그 품번 칸 빨강(td.꼭 → 확인필요) · 까닭 = 영림원 문구(11-26 시험, 500215·500259). */
function 폐기칠(통){
  const i = [...통.querySelectorAll(':scope > table > thead th')].findIndex(th => th.firstChild && th.firstChild.textContent.trim()==='품번'); if(i<0) return;
  const ni = [...통.querySelectorAll(':scope > table > thead th')].findIndex(th => th.firstChild && th.firstChild.textContent.trim()==='품명');
  const 줄들 = [...통.querySelectorAll('tbody tr[data-p]')], 원들 = new Map();   /* v2.126.0 같은 품번 = 다른 원래 품번 줄이 둘 이상 */
  if(품목칸){ const pi = 품목칸.indexOf('품번'); for(const r of [].concat(...품목조각.filter(Boolean))){ const q = String(r.v[pi] ?? '').trim(); if(!q) continue; if(!원들.has(q)) 원들.set(q, new Set()); 원들.get(q).add(r.공원 || r.번원 || q); } }
  줄들.forEach(tr => { const td = tr.cells[i]; if(!td) return; const p = tr.dataset.p;
    const 폐 = 폐기품번 && 폐기품번.has(p), 겹 = 바꾼원(p) && (원들.get(p) || new Set()).size > 1;
    if(폐 || 겹){ if(td.dataset.폐기 == null){ td.dataset.폐기 = td.getAttribute('title') ?? ''; } td.classList.add('꼭', '편', '살구'); td.dataset.k = '#품번'; td.title = `중복된 품번 ${p}이(가) 입력되었습니다.`; }   /* v2.165.0 이 칸에서도 바꿈 */
    else if(td.dataset.폐기 != null){ const t = td.dataset.폐기; delete td.dataset.폐기; td.classList.remove('꼭', '편', '살구', '세모자리'); delete td.dataset.k; if(t) td.title = t; else td.removeAttribute('title'); } });
  /* v2.125.0 표 위 상세 · v2.126.0 품번 칸 = 입력(원래 품번이 폐기인 반제품 줄 · 품번을 바꾼 줄) — 고친 품번은 그 줄을 쓰는 모든 탭으로 이어짐(공통적용) */
  const 걸린 = 줄들.filter(tr => tr.cells[i] && tr.cells[i].dataset.폐기 != null);   /* v2.149.0 지금 겹치는(빨강) 줄만 — 바꾼 줄은 「폐기품번 변경」 탭 */
  let 상 = 통.__폐기;   /* v2.164.0 표통 바깥 — 통 다음에 두고 CSS order 로 위(표통 첫 표·칸넓이 표 차례 그대로) */
  { const 옛 = 통.querySelector(':scope > .폐기상세'); if(옛) 옛.remove(); }
  if(!걸린.length){ if(상){ 상.remove(); 통.__폐기 = null; } return; }
  const 행 = 걸린.map(tr => { const p = tr.dataset.p, 원 = 바꾼원(p) || p, d = (폐기품번 && (폐기품번.get(원) || 폐기품번.get(p))) || {}, 걸림 = tr.cells[i] && tr.cells[i].dataset.폐기 != null;
    const 반 = !!tr.querySelector('td[data-반="1"]');
    return { 원, p, 반, 걸림, 칸:[ni>=0 && tr.cells[ni] ? tr.cells[ni].textContent : '', null, d.품명, d.품번, d.품목상태, 걸림 ? `중복된 품번 ${p}이(가) 입력되었습니다.` : ''] }; });
  const 판 = JSON.stringify(행);
  if(!상){ 상 = document.createElement('div'); 상.className = '폐기상세'; 상.tabIndex = 0; 통.__폐기 = 상; }
  if(통.parentNode && 상.previousElementSibling !== 통) 통.after(상);
  const 지 = window.표입력 && 표입력.지금(), 옛표 = 상.querySelector('table');
  if(상.dataset.판 === 판) return; if(지 && 지.편집 && 지.표 === 옛표) return;   /* 치는 중이면 그대로 */
  상.dataset.판 = 판;
  상.innerHTML = `<table class="dpr-t 폐기표"><thead><tr><th colspan="2">영림원품목등록</th><th colspan="3">입력폼 품목등록 완료</th><th rowspan="2">영림원 문구</th></tr><tr>`
    + ['품명','품번','품명','품번','품목상태'].map(x => `<th>${x}</th>`).join('') + '</tr></thead><tbody>'
    + 행.map(x => `<tr data-key="${글(x.원)}">` + x.칸.map((v, j) => j===1
        ? `<td class="편 살구${x.걸림?' 꼭':''}" data-원="${글(x.원)}" title="원래 품번 ${글(x.원)}">${글(x.p)}</td>`   /* v2.165.0 제품 줄도 */
        : `<td class="글빨">${글(v)}</td>`).join('') + '</tr>').join('') + '</tbody></table>';
  const 표 = 상.querySelector('table');
  if(window.표입력) 표입력.표(표, { 이름:'폐기상세', 열: td => td.dataset.원 ? '폐기품번' : '', 칸: td => td.classList.contains('편'), 막음: td => !td.classList.contains('편'),
    읽기: td => td.textContent.trim(),
    쓰기: 목 => { const d = new Date(), 때 = new Date(d - d.getTimezoneOffset() * 6e4).toISOString().slice(0, 16).replace('T', ' '), 묶 = [];   /* v2.126.0 · v2.127.0 같은 저장·기록(지우지 않음) */
      for(const [td, v0] of 목){ const 원 = td.dataset.원; if(!원) continue; const v = String(v0 ?? '').trim(), 지금 = 품번바꿈들().get(원) || 원; if(v === 지금) continue;
        묶.push({ p:바꿈자리, k:'번@' + 원, v: v === 원 ? '' : v }); if(v && v !== 원) 묶.push({ p:바꿈자리, k:'기록@' + 원 + '→' + v, v:때 }); }   /* v2.164.2 → (⇥ 는 저장 열쇠 p⇥k 에서 잘림) */
      if(묶.length) 바꿈(묶); } });
}
/* v2.238.0
   같은 품번 반제품 줄(기존·조혼 모든 줄)이 다른 부속이면 그 품번 칸 빨강(td.꼭 → 확인필요 · 등록저장 막힘) · 까닭 = 마우스.
   다른 부속 = 규격이 다름(띄어쓰기·x 무시, 둘 다 값 있을 때) · 조혼 가공단가가 다름(둘 다 값 있을 때) · 부속명이 다름(조혼 줄 = 품명 「제품명-색상_부속명」(v2.241.2 — 옛 「-_」 도) 마지막 _ 뒤 부속명 · 한쪽이 다른 쪽 끝 글자와 같으면 같은 이름).
   정상 공통부속(같은 품번 · 같은 이름·규격으로 여러 제품 아래, 예 kf/btks_800-b27_wt) = 안 칠함. 제품 줄 안 봄. 자료는 안 고침. */
let 겹부속판 = null, 겹부속조 = null, 겹부속캐시 = null;
function 겹부속(){
  if(겹부속판 === 품목조각 && 겹부속조 === 조혼원 && 겹부속캐시) return 겹부속캐시;
  const 결 = new Map(), I = k => 품목칸 ? 품목칸.indexOf(k) : -1, pi = I('품번'), ni = I('품명'), gi = I('규격'), ai = I('품목자산분류'), 트 = (v, i) => i < 0 ? '' : String(v[i] ?? '').trim();
  겹부속판 = 품목조각; 겹부속조 = 조혼원; 겹부속캐시 = 결;
  if(pi < 0 || ai < 0 || 품목조각.some(x => !x)) return 결;
  const 값행 = new Map(조혼원.map(r => [r.행, r.값 || {}])), m = new Map();
  for(const r of [].concat(...품목조각)){ if(트(r.v, ai) !== '반제품') continue; const p = 트(r.v, pi); if(!p) continue;
    let 명 = 트(r.v, ni); if(r.조혼){ const j = 명.lastIndexOf('_'); if(j >= 0) 명 = 명.slice(j + 1).trim(); }   /* v2.241.2 조혼 품명 「제품명-색상_부속명」(옛 「-_」 도) = 마지막 _ 뒤 */
    const 단 = r.조혼 ? String((값행.get(r.행) || {}).가공단가 ?? '').trim() : '';
    if(!m.has(p)) m.set(p, []); m.get(p).push({ 명, 규:트(r.v, gi), 단 }); }
  const 규 = v => v.replace(/\s+/g, '').replace(/[×xX]/g, '*'), 이름다름 = (a, b) => !!a && !!b && a !== b && !a.endsWith(b) && !b.endsWith(a);
  const 다름 = (a, b) => (a.규 && b.규 && 규(a.규) !== 규(b.규)) || (a.단 && b.단 && Number(a.단.replace(/,/g, '')) !== Number(b.단.replace(/,/g, ''))) || 이름다름(a.명, b.명);
  for(const [p, a] of m){ if(a.length < 2) continue; let 걸 = false;
    for(let i = 0; i < a.length && !걸; i++) for(let j = i + 1; j < a.length; j++) if(다름(a[i], a[j])){ 걸 = true; break; }
    if(!걸) continue;
    const 본 = new Set(), 목 = []; for(const x of a){ const t = [x.명, x.규, x.단 ? '가공단가 ' + x.단 : ''].filter(Boolean).join(' '); if(!본.has(t)){ 본.add(t); 목.push(t); } }
    결.set(p, '같은 품번 — 다른 부속: ' + 목.join(' / ')); }
  return 결;
}
function 겹부속칠(통){
  const i = [...통.querySelectorAll(':scope > table > thead th')].findIndex(th => th.firstChild && th.firstChild.textContent.trim()==='품번'); if(i<0) return;
  const 결 = 겹부속();
  통.querySelectorAll('tbody tr[data-p]').forEach(tr => { const td = tr.cells[i]; if(!td) return; const 말 = 결.get(tr.dataset.p);
    if(말 && td.dataset.폐기 == null){ if(td.dataset.겹부 == null) td.dataset.겹부 = td.getAttribute('title') ?? ''; td.classList.add('꼭'); if(td.title !== 말) td.title = 말; }
    else if(td.dataset.겹부 != null){ const t = td.dataset.겹부; delete td.dataset.겹부; if(td.dataset.폐기 == null && !td.dataset.기꼭) td.classList.remove('꼭'); if(t) td.title = t; else td.removeAttribute('title'); } });
}
function 동일칠(통 = 받은[품목시트]){
  if(!통 || !통.querySelector) return;
  통.querySelectorAll('td[data-k]').forEach(td => { const k = td.dataset.k; if(!동일칸.has(k)) return;
    td.classList.remove('동일다름'); if(td.title.startsWith('동일속성')) td.title = td.classList.contains('살구') ? 살말 : '';
    if(!td.classList.contains('편') || td.classList.contains('편집중')) return;
    if(td.dataset.부속){ delete td.dataset.부속; td.classList.remove('공자동'); if(td.title.startsWith('자동 — ')) td.title = td.classList.contains('살구') ? 살말 : ''; }   /* v2.139.0 */
    const p = td.parentNode.dataset.p;
    if(k === '합판코드' || k === '필름코드' || k === '보드두께' || k === '엣지두께'){ const m = k.endsWith('코드') ? 시트짝(p, k) : 매두짝(p, k); if(m && 값(p, k) === m.v){ td.dataset.부속 = '1'; td.classList.add('공자동'); td.title = m.근거 + (원값(p, k) !== '' ? ' · 손 값 같음' : '') + (m.안맞 ? ' · ' + m.안맞 : ''); if(m.안맞){ td.classList.add('동일다름'); td.classList.remove('꼭'); } if(td.textContent !== m.v) td.textContent = m.v; if(!k.endsWith('코드')){ const 손 = String(원값(p, k) ?? '').trim(); td.classList.remove('편', '살구', '드롭칸'); td.classList.add('막음'); td.title = m.근거 + ' · 자재매칭이 우선 — 고치려면 입력설정 자재매칭 자재두께에서' + (손 && 손 !== m.v ? ' · 옛 손 값 ' + 손 + '(안 씀)' : ''); td.dataset.알림 = td.title; } return; } }   /* v2.355.0 자재매칭 두께 = 못 고침 */   /* v2.317.0 자재매칭 = 회색 · 안 맞으면 주황 */
    if(원값(p, k) !== '') return;
    const d = 동일값(p, k);
    if(!(d && (d.v || d.다름)) || (k==='공정흐름' && (공꼬리.get(p)==='중측판' || 공꼬리.get(p)==='전도방지' || 멤브(p)))){ const a = 부속규칙(p, k); if(a && 값(p, k)===a.v){ td.dataset.부속 = '1'; td.classList.add('공자동'); td.title = a.근거; if(td.textContent !== a.v) td.textContent = a.v; return; } }   /* v2.139.0 부속명 규칙 = 회색(자동) · 출처 마우스 */
    if(!d) return;
    if(d.없음){ td.classList.add('동일다름'); td.title = `동일속성 「${d.e.g}」 — 같은 부속(${d.e.k}) 짝 없음`; return; }
    if(!d.v && !d.다름) return;
    if(d.다름) td.classList.add('동일다름');
    td.title = `동일속성 「${d.e.g}」 ${d.e.k} — ` + (d.다름 ? '값이 서로 다름: ' + d.들.map(([v, ps]) => `${v} (${ps.join(', ')})`).join(' · ') : `${d.온.join(', ')} 에서 옴`);
  });
}
const 파랑 = (p,k) => k === '공정흐름' && 제통합흐름(p) ? !!원값(p, 부흐름칸).trim() : 규칙이김(p, k) || 매칭같음(p, k) || 두께매칭이김(p, k) ? false : 조혼칸(p, k) ? (j => !!j['손@' + 조혼키(k)] || (!조혼덧.includes(k) && !String(k).startsWith('투입수량@') && String(j[k] ?? '') !== ''))(조혼값.get(p) || {}) : !더럽.has(열쇠(p,k)) && String(((입력[p]||{})[k]) ?? '') !== '';   /* v2.234.0 조혼 엣지W·D = 조혼생산제품정보 손 값이면 파랑 */
/* v2.317.0 손 값이 자재매칭 짝과 같은 칸 = 자재매칭(회색 자동)으로 보임 · 손 값은 그대로 둠 */
const 두께매칭이김 = (p, k) => (k === '보드두께' || k === '엣지두께') && !!매두짝(p, k);   /* v2.355.0 */
const 매칭같음 = (p, k) => { if(k !== '합판코드' && k !== '필름코드') return false; const w = String(원값(p, k) ?? '').trim(); if(!w) return false; const m = 시트짝(p, k); return !!m && m.v === w; };
function 폼상태(t, 나쁨){ const el = document.getElementById('폼상태'); if(el){ el.textContent = t; el.classList.toggle('bad', !!나쁨); } }

/* 자재 목록 — 입력폼 자재등록 완료(로그인 때) 또는 공개 사본. 합판 = 대분류 pb·md(보드) · 필름 = 대분류 엣지필름 (시트지 등 그 밖은 뺌 — 임시) */
/* v2.27.0 입력폼 분류 대분류 그대로: 합판 = md·pb · 필름 = ed (대소문자 같음) */
const 자재종류 = (big, sm) => { const b = String(big||'').trim().toLowerCase(); return b==='ed' ? '필름' : (b==='md' || b==='pb') ? '합판' : b==='현진가공' ? (String(sm||'').trim().startsWith('현진가공_엣지') ? '필름' : '합판') : ''; };   /* v2.307.0 현진가공 = 소분류 현진가공_엣지… 는 필름(엣지 줄) · 그 밖(재단·라미날/재단) = 합판(자재 줄) */
/* v2.27.0 두께 맞춤 — 소분류 끝 숫자. 소수점 없이 적힌 숫자는 첫 자리 뒤 소수점으로도 읽음(27 → 2.7 · 045 → 0.45 · 06 → 0.6).
   보드 2.7 = 3 · 엣지 0.45 = 0.6 */
const 두께같음 = { 합판:[[2.7,3]], 필름:[[0.45,0.6]] };
function 두께값들(글자, t){
  const g = String(글자||'').trim(); if(!g) return [];
  const 목 = new Set(), n = parseFloat(g); if(!isNaN(n)) 목.add(n);
  if(/^\d{2,}$/.test(g)) 목.add(parseFloat(g[0] + '.' + g.slice(1)));
  const 끝 = new Set();
  for(const v of 목){ const r = Math.round(v*1000)/1000; 끝.add(r);
    for(const 짝 of (두께같음[t]||[])) if(짝.includes(r)) 짝.forEach(x => 끝.add(x)); }
  return [...끝];
}
const 끝숫자 = m => { const x = String(m.sm||'').match(/(\d+(?:\.\d+)?)(?!.*\d)/); return x ? x[1] : ''; };
function 두께맞음(m, 두께, t){ if(!String(두께||'').trim()) return false;
  const a = 두께값들(두께, t), b = 두께값들(끝숫자(m), t);
  if(t==='필름' && /(^|[^\d.])(0\.45|045)(?!\d)/.test(String(m.sm||''))) b.push(...두께값들('0.45', t));   /* v2.152.0 소분류 안 0.45·045 = 0.45 */
  if(t==='필름' && /(^|[^\d.])001(?!\d)/.test(String(m.sm||''))) b.push(...두께값들('1', t));   /* v2.317.0 소분류 안 001 = 1T(ed_001-21_uv 등 — 시트 코드 ed_001_ 과 같게 읽음) */
  { const x = t==='필름' && String(m.spec||'').match(/^\s*(\d+(?:\.\d+)?)\s*T/i); if(x) b.push(...두께값들(x[1], t)); }   /* v2.317.0 규격 「1T/21」 = 1T */
  return a.some(v => b.includes(v)); }
/* v2.27.0 매입 누계 순위 자리 — shared 공통 파일이 올라오면 여기서 이음(지금은 순위 없음 = 이름순). 작을수록 위 */
/* v2.29.0 매입 누계 순위 = shared/자재매입순위.js 자료실(발주역입력_자재매입순위/누계) — 필름은 해피코 무리 먼저. 순위 없는 자재 = 묶음 끝 이름순 */
function 매입순위표(목, t){
  const 순 = window.자재매입순위 ? window.자재매입순위.자재순위(목, { 해피코먼저: t==='필름' }) : new Map();
  return m => { const x = 순.get(m.code); return x ? x.순위 : Infinity; };
}
/* v2.36.0 구매처
   ① 입력폼 구매단가등록(erp_purprices 완료, ylwGone 뺌) 그 품번 구매거래처 ② 없으면 매입 누계 순위 자료실(자재매입순위.통계) 거래처.
   여럿이면 자료실 거래처 차례(먼저 = 그 자재를 많이 산 쪽 아님 — 자료실은 금액을 안 담음, 명세 차례) → 이름순. 별명(유한가구 → 진아산업). 모름 = 빈 흐린 칸 */
let 구매단가처 = new Map();
window.폼구매단가받음 = (줄) => {
  구매단가처 = new Map();
  for(const r of (줄 || [])){ if(!r || r.ylwGone) continue; const c = String(r.code ?? '').trim().toLowerCase(), v = String(r.vendor ?? '').trim(); if(!c || !v) continue;
    if(!구매단가처.has(c)) 구매단가처.set(c, []); if(!구매단가처.get(c).includes(v)) 구매단가처.get(c).push(v); }
};
if(window.폼구매단가대기) window.폼구매단가받음(...window.폼구매단가대기);
/* v2.177.0 그 자재의 입력폼 구매단가등록 완료 구매거래처(별명) = 표입력.js v10 업체 체크 */
const 완료업체 = c => [...new Set((구매단가처.get(String(c || '').trim().toLowerCase()) || []).map(별명))];
function 구매처(m){
  const 통 = window.자재매입순위 ? window.자재매입순위.통계({ code:m.code, name:m.name }) : null;
  const 순 = 통 && 통.거래처 ? String(통.거래처).split('·').map(x => x.trim()).filter(Boolean) : [];
  let 목 = 구매단가처.get(String(m.code||'').trim().toLowerCase()) || [];   /* v2.196.0 — 덧 = 입력폼 구매단가 완료만(업체 체크와 1:1 · 매입 순위로 채우던 것 걷음, 순위는 차례에만) */
  const 자리 = x => { const i = 순.indexOf(x); return i < 0 ? 1e9 : i; };
  목 = [...new Set(목.map(별명))].sort((a,b) => 자리(a)-자리(b) || a.localeCompare(b));
  return { 구처: 목.length ? 목[0] + (목.length > 1 ? ` 외 ${목.length-1}` : '') : '', 구처전체: 목.join(', ') };
}
/* v2.144.0 합판코드 드롭 = 보드두께가 있으면 그 두께 자재만(없으면 전부) · 필름은 그대로 */
const 합판거름 = (원, t, 두) => t==='합판' && String(두 || '').trim() ? 원.filter(m => m.맞음) : 원;
function 자재차례(목, 두께, t){
  const 매입순위 = 매입순위표(목, t);
  const 셈 = m => [두께맞음(m, 두께, t) ? 0 : 1, 매입순위(m)];
  return 목.map(m => ({ m, k:셈(m) })).sort((a,b) => a.k[0]-b.k[0] || (a.k[1]===b.k[1] ? 0 : a.k[1] < b.k[1] ? -1 : 1) || (a.m.name||a.m.code).localeCompare(b.m.name||b.m.code) || a.m.code.localeCompare(b.m.code))
    .map(x => Object.assign({}, x.m, { 맞음: x.k[0]===0 }, 구매처(x.m)));   /* v2.36.0 구처·구처전체 */
}
function 자재정리(){
  const 사본 = (공개완료원 || []).map(x => { const 트 = v => String(v ?? '').trim(); return { code:트(x.자재번호), name:트(x.자재명), spec:트(x.규격), big:트(x.대분류), sm:트(x.소분류) }; });   /* v2.51.0 로그인 없으면 입력폼 완료 사본 _자재 도(구매+가공 재공품 md-… 등) */
  const 목 = 폼자재 || 공개자재.concat(사본), 본 = new Set(); 자재목록 = { 합판:[], 필름:[] }; 등록자재번 = new Set(목.map(m => String(m.code ?? '').trim()).filter(Boolean)); 셈기억.clear();
  for(const m of 목){ const t = 자재종류(m.big, m.sm); if(!t || !m.code || 본.has(m.code)) continue; 본.add(m.code); 자재목록[t].push(m); }
  for(const t in 자재목록) 자재목록[t].sort((a,b) => (a.name||a.code).localeCompare(b.name||b.code) || a.code.localeCompare(b.code));
  연동칠();
}
window.폼자재받음 = (줄) => {
  const 트 = v => String(v ?? '').trim();
  폼자재원 = 줄 ? 줄.filter(r => !r.ylwGone) : null;   /* v2.48.0 원부자재 탭 = 입력폼 자재등록 완료 그대로 */
  폼자재 = 줄 ? 줄.filter(r => !r.ylwGone).map(r => { const 길 = String(r.small||'').split('>').map(트); return { code:트(r.code), name:트(r.name), spec:트(r.spec), big:길[0], sm:길[길.length-1] }; }) : null;
  자재정리();
};
/* ── v2.43.0 재공품 → 입력폼 등록대기로 넘길 자료 = 공개 발주역입력_영림원폼/_재공품_영림원품목등록.보내기
   꼴 = 보드매입현황 「구매+가공품목」 보내기(_가공품목_{거래처}, 입력폼 v314~ mixPlan) 줄과 같음 — 분류 · 자재등록만(원장·공정·공정흐름 = 신규 아님 → 안 넘김).
   열쇠 = 재공품 자재번호 · 지문 = 줄 JSON · 임시 = 빈 임시 칸 이름(분류 등) — 임시가 있는 줄은 입력폼이 못 넘김(mixPlan 「임시 빈칸」).
   쓰는 때 = 화면 셈이 창고 보내기와 다를 때만 · 공정 이름이 확정(입력폼 흐름 상세)된 줄만 — 로그인 없는 기기에서 흐름 이름을 나눈 값으로 덮지 않게.
   mergeFields(보내기·고친때) — 입력폼이 쓰는 결과 칸은 안 건드림. */
const 재공품문서 = ['artifacts','vivivic-4b7ef','public','data','발주역입력_영림원폼','_재공품_영림원품목등록'];
let 재공품창고 = undefined, 재공품쓰는중 = false, 재공품쓴 = null;   /* v2.57.1 null — '' 이면 0줄 내용(지문 '')과 같아 0줄로 못 바꿨음 */   /* v2.46.2 이 창이 마지막으로 쓴 지문들 — 같은 내용은 한 번만 씀(다른 창과 맞서 되쓰지 않게) */
function 재공품구독(){
  const { doc, onSnapshot } = window.fbRead;
  /* v2.186.0 공개 사본(_공정·_분류·_자재) 안 읽음: 로그인 전 = 빈 값 · 공정 완료 = 입력폼 erp_processes(로그인 기기) */
  window.폼공정완료받음 = 줄 => { const 트 = v => String(v ?? '').trim(); 공정완료목록 = 줄 ? [...new Set(줄.filter(r => !r.ylwGone).map(r => 트(r.name)).filter(Boolean))] : null;
    try{ if(계산시트[고른]) 계산그리기(고른); }catch(e){} };
  if(window.폼공정완료대기) window.폼공정완료받음(...window.폼공정완료대기);
}
function 재공품줄들(){
  const 목 = 재공품들(); if(!목 || !공정읽음 || 목.some(z => !z.확)) return null;
  if(폼분류===null && 공개분류===null) return null;   /* v2.57.0 분류 완료 목록을 받기 전엔 안 셈(0줄로 덮지 않게) */
  const 판 = 분류판정(목.map(z => ({ q:z.번 || '#' + z.명, 원:분류키.map(k => 분류값(z.번 || '#' + z.명, k)) })));   /* v2.54.0 */
  목.forEach(z => { z.분 = 판.get(z.번 || '#' + z.명).표; });
  /* v2.58.0 v2.57 분류 기다림·_분류_ 보내기를 걷음.
     입력폼 6 자재등록(v328 재공품 받기)의 mixPlan 이 줄의 분류가 미등록이면(mixClsHave 없음) 분류 등록대기(clsV)를 먼저 만들고 자재(재공품)를 붙임 — 구매+가공품목과 같은 길. */
  return 목.filter(z => z.번).map(   /* v2.46.0 품번 없는 줄(접미사 표 밖 공정) = 안 보냄 */z => { const 줄 = { 열쇠:z.번, 상태:'보냄', 반제품:{ 품번:z.p, 공정흐름:z.흐름, 공정순서:z.순, 공정:z.공 },
      원장:null, 공정:{}, 공정흐름:{},
      분류:{ 품목구분:'자재', 대분류:z.분[0], 중분류:z.분[1], 소분류:z.분[2] },   /* v2.54.0 보이는 이름(대_중_소) */
      자재등록:{ 자재명:z.명, 자재번호:z.번, 규격:저값(z.번, '재규격', z.규 ?? ''), 영문명:저값(z.번, '재영문', ''), 품목자산분류:'재공품', 자재상태:저값(z.번, '재상태', '사용'), 내외자구분:저값(z.번, '재내외', '내자'), 중요도:저값(z.번, '재중요', 'A등급'), 기준단위:저값(z.번, '재단위', 'EA'), 자재소분류:z.분[2] },   /* v2.64.0 화면 값 */
      임시:['대분류','중분류','소분류'].filter((x, i) => !z.분[i]) };
    줄.지문 = JSON.stringify(줄); return 줄; });
}
function 재공품보내기(){
  if(재공품창고===undefined || 재공품쓰는중 || !window.fbRead || !window.fbRead.setDoc) return;
  const 줄 = 재공품줄들(); if(!줄) return;
  const 옛 = (재공품창고 && 재공품창고.보내기) || null;
  const 지문들 = 목 => (목||[]).map(z => z.지문).join('\n');   /* v2.46.1 창고는 맵 칸을 이름 차례로 돌려줘 통째 JSON 비교는 늘 다름 → 쓰기가 끝없이 돌았음. 지문(글자)으로 견줌 */
  if(옛 && 지문들(옛.줄)===지문들(줄)) return;
  if(지문들(줄)===재공품쓴) return;   /* v2.46.2 이미 이 내용을 썼는데 다른 창이 바꿈 → 되쓰지 않음(화면이 바뀌면 다시 씀) */
  if(!옛 && !줄.length) return;
  const 지금 = new Date().toISOString(), 새 = { 판:((옛 && 옛.판) || 0) + 1, 고친때:지금, 줄 };
  재공품쓰는중 = true; 재공품쓴 = 지문들(줄);
  const { doc, setDoc } = window.fbRead;
  setDoc(doc(window.db, ...재공품문서), { 보내기:새, 고친때:지금, 출처:'발주역입력 영림원품목등록' }, { mergeFields:['보내기','고친때','출처'] })
    .then(() => { 재공품창고 = Object.assign({}, 재공품창고, { 보내기:새 }); }, e => console.warn('재공품 보내기 못 씀', e))
    .finally(() => { 재공품쓰는중 = false; });
}
/* ── v2.53.0 제품별공정별워크센터 → 입력폼 등록대기로 넘길 자료 = 공개 발주역입력_영림원폼/_워크센터_영림원품목등록.보내기
   꼴 = 재공품 보내기와 같은 틀 {판, 고친때, 줄:[{열쇠, 상태:'보냄', 지문, 제품별공정별워크센터등록:{…}, 임시:[…]}]} · 한 줄 = 품목 + 공정 + 워크센터 + 우선순위.
   칸 이름 = 입력폼 v328 11 제품별공정별워크센터등록(erp_itemwcs) 칸 글자: 제품명 · 제품번호 · 공정차수 · 규격 · 공정순서 · 공정 · 워크센터 · 시간단위 · 표준작업시간 · 우선순위.
   열쇠 = 「제품번호\t공정\t워크센터」. 화면에 없는 값(공정차수 · 시간단위 · 표준작업시간) = 빈칸 + 임시. 쓰는 때 = 재공품 보내기와 같은 규칙(지문 다를 때만 · 한 창 한 번 · 공정 이름 확정 기기만 · 쓰기지킴 거침). */
const 워크센터문서 = ['artifacts','vivivic-4b7ef','public','data','발주역입력_영림원폼','_워크센터_영림원품목등록'];
let 워크센터창고 = undefined, 워크센터쓰는중 = false, 워크센터쓴 = null;
function 워크센터구독(){
  const { doc, onSnapshot } = window.fbRead;
}
function 워크센터줄들(){
  const 품 = 보일품목(); if(!품 || !공정읽음 || 품.some(o => !o.확)) return null;
  const 줄 = [];
  for(const o of 품) o.공들.forEach((공, i) => {
    for(const z of [일순위(o.p, 공)].filter(Boolean)){   /* v2.210.0 1순위 줄만 보냄 */
      const r = { 열쇠:o.p + '\t' + 공 + '\t' + z.wc, 상태:'보냄',
        제품별공정별워크센터등록:{ 제품명:o.명, 제품번호:o.p, 공정차수:저값(o.p, '공정차수', '00'), 규격:o.규, 공정순서:String(i+1), 공정:공, 워크센터:z.wc, 시간단위:z.t, 표준작업시간:z.tm, 우선순위:String(z.r) } };
      r.임시 = ['공정차수','시간단위','표준작업시간'].filter(k => !r.제품별공정별워크센터등록[k]);   /* v2.55.0 화면 값 — 빈 칸만 임시 */
      r.지문 = JSON.stringify(r); 줄.push(r); } });
  return 줄;
}
function 워크센터보내기(){
  if(워크센터창고===undefined || 워크센터쓰는중 || !window.fbRead || !window.fbRead.setDoc) return;
  const 줄 = 워크센터줄들(); if(!줄) return;
  const 옛 = (워크센터창고 && 워크센터창고.보내기) || null, 지문들 = 목 => (목||[]).map(z => z.지문).join('\n');
  if(옛 && 지문들(옛.줄)===지문들(줄)) return;
  if(!옛 && !줄.length) return;
  if(지문들(줄)===워크센터쓴) return;
  const 지금 = new Date().toISOString(), 새 = { 판:((옛 && 옛.판) || 0) + 1, 고친때:지금, 줄 };
  워크센터쓰는중 = true; 워크센터쓴 = 지문들(줄);
  const { doc, setDoc } = window.fbRead;
  setDoc(doc(window.db, ...워크센터문서), { 보내기:새, 고친때:지금, 출처:'발주역입력 영림원품목등록' }, { mergeFields:['보내기','고친때','출처'] })
    .then(() => { 워크센터창고 = Object.assign({}, 워크센터창고, { 보내기:새 }); }, e => console.warn('워크센터 보내기 못 씀', e))
    .finally(() => { 워크센터쓰는중 = false; });
}
/* ── v2.56.0 남은 탭 → 입력폼 등록대기로 넘길 자료(재공품·워크센터 보내기와 같은 꼴·같은 쓰는 규칙·쓰기지킴 거침)
   문서 = 공개 발주역입력_영림원폼/_{이름}_영림원품목등록 · 칸 보내기 = {판, 고친때, 줄:[{열쇠, 상태:'보냄', 지문, <메뉴 이름>:{…}, 임시:[빈 필수 칸]}]}
   빨강(꼭 채울 칸)이 남은 단위는 안 넣음(BOM 조립 줄 하위유무 빨강은 뺌 — 영림원에 올린 뒤 표에서 켜는 칸). 칸 이름 = 입력폼 v330 그 메뉴 칸 글자. */
const 꼭있음 = 줄 => 줄.some(c => c && typeof c==='object' && c.꼭);
const 칸글 = c => String(칸값(c) ?? '').trim();
/* v2.105.0 보내기 나눔 — 새 컬렉션 발주역입력_영림원품목등록_보내기
   머리 = /{이름} {보내기:{판, 고친때, 나눔:true, 제품들:[조각 이름 차례], (외주계약) 머리:[{열쇠,상태,사업단위,임시,지문,차례}]}, 결과(외주계약 = 거래처 열쇠, 입력폼이 씀)}
   조각 = /{이름}/제품/{조각} {줄:[줄…], 차례:[전체 차례 번호…], (외주계약) 선:[{열쇠, 줄, i}], 결과(입력폼이 씀)}
   조각 = 제품 품번(그 제품 · 반제품 · 재공품 줄) · 창고 = 창고명 · 모르는 것 = _기타. 줄·지문은 예전 한 문서 보내기와 글자까지 같음(입력폼이 모아 같은 꼴로 읽음). 옛 문서(발주역입력_영림원폼/_{이름}_영림원품목등록)는 안 지우고 안 씀. */
const 보내기자리 = ['artifacts','vivivic-4b7ef','public','data','발주역입력_영림원품목등록_보내기'];
const 조각이름 = k => (String(k ?? '').trim() || '_기타').replace(/\//g, '／');
function 제품지도(){ const m = new Map(), 품 = 보일품목(); if(!품) return m;
  for(const o of 품) m.set(o.p, o.반 ? (o.모 || o.p) : o.p);
  try{ for(const z of (재공품들() || [])) if(z.번) m.set(z.번, m.get(z.p) || z.p); }catch(e){}
  return m; }
const 나눔키 = { 창고:r => r.열쇠, 워크센터등록:r => r.열쇠, 품목:(r, 지) => 지.get(r.열쇠), BOM:(r, 지) => 지.get(r.열쇠), 품목별공정흐름:(r, 지) => 지.get(r.열쇠), 소요자재:(r, 지) => 지.get(r.열쇠),
  워크센터:(r, 지) => 지.get(String(r.열쇠).split('\t')[0]), 재공품:(r, 지) => 지.get(((r.반제품 || {}).품번)) || ((r.반제품 || {}).품번) };
const 외계약내용 = 목 => 같은꼴((목 || []).map(r => [r.열쇠, r.상태, (r.외주계약등록 || {}).사업단위, r.임시 || [], (r.외주계약등록 || {}).공정별계약 || []]));   /* v2.319.0 머리·조각에 실제로 쓰는 것만 */
const 짧은지문 = t => { let h1 = 0xdeadbeef, h2 = 0x41c6ce57; for(let i = 0; i < t.length; i++){ const c = t.charCodeAt(i); h1 = Math.imul(h1 ^ c, 2654435761); h2 = Math.imul(h2 ^ c, 1597334677); }
  h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909); h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909);
  return 'h' + (h2 >>> 0).toString(16) + (h1 >>> 0).toString(16) + ':' + t.length; };   /* v2.105.0 외주계약 지문 */
function 보내기모음(이름, 머, 조){   /* 머리 + 조각 → 예전 꼴 줄(입력폼 nwAssemble 과 같은 셈) */
  const b = 머 && 머.보내기; if(!b || !b.나눔) return null;
  const 목 = (b.제품들 || []).map(k => 조.get(k)).filter(Boolean);
  if(이름==='외주계약'){ const 선 = [].concat(...목.map(x => x.선 || [])).sort((a, c) => a.i - c.i);
    return (b.머리 || []).slice().sort((a, c) => a.차례 - c.차례).map(h => ({ 열쇠:h.열쇠, 상태:h.상태, 외주계약등록:{ 사업단위:h.사업단위, 외주거래처:h.열쇠, 공정별계약:선.filter(x => x.열쇠===h.열쇠).map(x => x.줄) }, 임시:h.임시, 지문:h.지문 })); }
  const 쌍 = []; for(const x of 목) (x.줄 || []).forEach((r, i) => 쌍.push([(x.차례 || [])[i] ?? 0, r]));
  return 쌍.sort((a, c) => a[0] - c[0]).map(x => x[1]);
}
/* v2.167.0 입력폼이 보내기 문서에 쓰는 결과(결과.{열쇠} = {상태} · 재공품 = 결과.{열쇠}.{단계} = {상태}, 입력폼 bdResOf)가
   대기·진행중·완료인 줄 = ① 보내기 값 그대로(옛 줄·옛 지문을 그대로 다시 씀 — 고쳐도 안 바뀜) ② 그 줄 품번의 입력 칸 모두 막음(색·까닭 = 마우스). 오류·결과 없음 = 그대로. */
const 등록막힘 = new Set(['대기','진행중','완료']);
/* v2.179.0 로그인 기기 = 입력폼 문서(erp_*)에서 바로 셈한 결과(../shared/폼결과.js — 입력폼 yinResSync·iwResSync·mixResSync 와 같은 셈) · 없으면 공개 보내기 문서 결과(입력폼이 써 둔 사본) */
function 결과모음(S){ const 산 = window.폼결과 && S.이름 ? 폼결과.결과(S.이름 === '품목별공정흐름' ? '공정흐름' : S.이름) : null; if(산) return Object.assign({}, 산);   /* v2.187.2 보내기 이름 「품목별공정흐름」 = 폼결과 「공정흐름」(v2.179 부터 이 하나만 공개 사본으로 읽던 것) */
  if(!window.폼로그인) return {};   /* v2.186.0 로그인 전 = 상태 빈 값(공개 결과 사본 안 씀) */
  const 결 = Object.assign({}, (S.머 && S.머.결과) || {}); if(S.조) for(const v of S.조.values()) Object.assign(결, (v && v.결과) || {}); return 결; }
/* v2.191.0 재공품 잠금 = 그 줄 자기 단계(자재) 문서만 — 공용 분류(재공품_재공품_재공품) 완료로 잠그지 않음(입력폼에서 지운 옛 재공품이 잠긴 채 보내기에 남던 것) */
/* v2.320.0 보내기 옛 줄을 지키는 열쇠 = 입력폼 결과가 진행중·완료(재공품 = 단계 중 하나라도) · 대기 = 새로 셈한 줄 */
function 옛지킴(이름, x){ if(!x || typeof x !== 'object') return false; if(typeof x.상태 === 'string') return x.상태 === '진행중' || x.상태 === '완료';
  return Object.entries(x).some(([k, v]) => !(이름 === '재공품' && k === '분류') && v && typeof v === 'object' && (v.상태 === '진행중' || v.상태 === '완료')); }
function 잠상태(이름, x){ if(이름 !== '재공품' || !x || typeof x !== 'object' || typeof x.상태 === 'string') return 결상태(x); const o = {}; for(const [k, v] of Object.entries(x)) if(k !== '분류') o[k] = v; return 결상태(o); }
function 결상태(x){ if(!x || typeof x !== 'object') return ''; if(typeof x.상태 === 'string') return 등록막힘.has(x.상태) ? x.상태 : '';
  for(const v of Object.values(x)) if(v && typeof v === 'object' && 등록막힘.has(v.상태)) return v.상태; return ''; }   /* 재공품 = 단계 중 하나라도 */
let 등록잠긴 = new Map(), 등록잠금글 = '';
/* v2.169.0 잠금을 메뉴(보내기)마다 따로 셈
   메뉴잠긴[이름] = 그 메뉴에서 대기·진행중·완료인 품번 · 등록잠긴 = 보내기에 나온 모든 메뉴에서 잠긴 품번만(한 메뉴라도 안 잠긴 줄이 있으면 = 풀림 — 그 메뉴는 고쳐 다시 보낼 수 있게, 잠긴 메뉴 보내기 값은 그대로)
   계산 탭 칸 = 그 탭 메뉴로 · 품목등록업로드·공통반자재·폐기 품번 = 등록잠긴 */
let 메뉴잠긴 = {}, 메뉴칩 = {}, 메뉴못수 = {};
/* v2.181.0 입력폼 받기 상자 「못 넘길」 까닭 = 입력폼 v376 이 보내기 문서에 쓰는 `못넘김.{열쇠}`(결과와 같은 자리) · 결과 없는 줄만 셈 */
function 못모음(S){ const o = Object.assign({}, (S.머 && S.머.못넘김) || {}); if(S.조) for(const v of S.조.values()) Object.assign(o, (v && v.못넘김) || {}); return o; }
function 결들(x){ if(!x || typeof x !== 'object') return []; if(typeof x.상태 === 'string') return [x.상태]; return Object.values(x).filter(v => v && typeof v === 'object' && typeof v.상태 === 'string').map(v => v.상태); }
/* v2.179.0 흐름 탭 줄마다 등록 상태 칩(줄 첫 칸 앞, 글 = 입력폼 상태 · 까닭·내역 = 마우스)
   그 줄 품번의 그 메뉴 결과(잠금과 같은 결과): 진행중 · 대기 · 완료(잠금과 같음 — 하나라도 있으면 회색) / 오류만 = 오류 / 결과 없음 = 넘길 · 빨강 칸 있으면 못 넘김 */
const 칩탭 = { '품목등록업로드':'품목', '자재등록(재공품)':'재공품', 'BOM등록업로드':'BOM', '품목별공정흐름유형등록':'공정흐름', '제품별공정별소요자재등록':'소요자재', '제품별공정별워크센터등록':'워크센터', '외주계약등록':'외주계약' };
function 줄칩(메, p, 빨){ const mm = 메뉴칩[메]; if(!mm) return null; const c = mm.get(p) || mm.get(바꾼원(p));
  if(!c || !['진행중', '대기', '완료', '오류'].some(t => c[t])) return null;   /* v2.184.0 입력폼 문서 없는 줄 = 보통 줄(칩·색 없음 — 넘길·못 넘김 칩 걷음) */
  const 내 = ['진행중', '대기', '완료', '오류'].filter(t => c[t]).map(t => t + ' ' + c[t]).join(' · '), 말 = '입력폼 ' + 메 + ' — ' + 내;   /* v2.181.1 */
  for(const t of ['진행중', '대기', '완료']) if(c[t]) return [t, 말];
  return c.오류 ? ['오류', 말] : null; }
function 등록잠금셈(){
  const 잠 = {}, 있 = new Map(), 왜들 = new Map(), 칩 = {}, 못수 = {};
  for(const [이름, b] of Object.entries(보내기들)){ if(이름 === '창고' || 이름 === '워크센터등록') continue;
    const 결 = 결과모음(b.S), 목 = b.모음() || [], mm = 잠[이름] = new Map(), cm = 칩[이름] = new Map(), 못 = 못모음(b.S); 못수[이름] = 0;
    for(const z of 목){ const st0 = 잠상태(이름, 결[z.열쇠]), 왜0 = st0 ? '입력폼 ' + 이름 + ' ' + st0 : '', 들0 = 결들(결[z.열쇠]), 못왜 = !들0.length && 못[z.열쇠] ? String(못[z.열쇠]) : '';   /* v2.181.0 입력폼 받기 못 넘길 */
      if(못왜) 못수[이름]++;
      const 넣 = (p, st = st0, 왜 = 왜0, 들 = 들0) => { p = String(p ?? '').trim(); if(!p || p.startsWith('#')) return; if(!있.has(p)) 있.set(p, new Map()); const a = 있.get(p);
        const c = cm.get(p) || {}; 들.forEach(t => { c[t] = (c[t] || 0) + 1; }); c.줄 = (c.줄 || 0) + 1; if(못왜){ c.못넘김 = (c.못넘김 || 0) + 1; if(!c.못말) c.못말 = 못왜; } cm.set(p, c);   /* v2.179.0 줄 상태 칩 */
        if(st){ if(a.get(이름) !== false) a.set(이름, true); if(!mm.has(p)) mm.set(p, 왜); if(!왜들.has(p)) 왜들.set(p, 왜); } else a.set(이름, false); };
      if(이름 === '워크센터') 넣(String(z.열쇠).split('\t')[0]);
      else if(이름 === '재공품'){ 넣(z.열쇠); 넣((z.반제품 || {}).품번); }
      else if(이름 === '외주계약'){ const 행 = 외계약행(z.열쇠);   /* v2.204.0 잠금·칩 = 입력폼 계약 줄(제품번호+공정)마다 그 문서 상태 · 저장된 보내기에만 있는 줄 = 없음 · 못 읽으면 거래처 통째(전처럼) */
        if(!행) ((z.외주계약등록 || {}).공정별계약 || []).forEach(x => 넣(x.제품번호));
        else { 행.forEach(({ r, 상태 }) => { const s2 = 잠상태('외주계약', { 상태 }); 넣(r.pcode, s2, s2 ? '입력폼 외주계약 ' + s2 : '', [상태]); });
          const 폼 = new Set(행.map(x => 외행키(x.r))); ((z.외주계약등록 || {}).공정별계약 || []).forEach(x => { if(!폼.has(외계약키(x))) 넣(x.제품번호, '', '', []); }); } }
      else 넣(z.열쇠); }
    /* v2.204.0 「폼이 원본」 — 입력폼 문서(결과)는 있는데 저장된 보내기에 없는 열쇠도 잠금·칩 */
    if(이름 !== '외주계약'){ const 본 = new Set(목.map(z => z.열쇠));
      for(const k of Object.keys(결)){ if(본.has(k)) continue; const st = 잠상태(이름, 결[k]), 들 = 폼들(이름, 결[k]); if(!들.length) continue; const 넣2 = p => { p = String(p ?? '').trim(); if(!p || p.startsWith('#')) return;
          if(!있.has(p)) 있.set(p, new Map()); const a = 있.get(p), c = cm.get(p) || {}; 들.forEach(t => { c[t] = (c[t] || 0) + 1; }); c.줄 = (c.줄 || 0) + 1; cm.set(p, c);
          if(st){ if(a.get(이름) !== false) a.set(이름, true); if(!mm.has(p)) mm.set(p, '입력폼 ' + 이름 + ' ' + st); if(!왜들.has(p)) 왜들.set(p, '입력폼 ' + 이름 + ' ' + st); } else a.set(이름, false); };
        넣2(이름 === '워크센터' ? String(k).split('\t')[0] : k); } } }
  try{ 어긋셈(); }catch(e){ console.warn('어긋셈', e); }
  /* v2.175.0 등록잠긴(품목등록업로드·공통반자재·폐기 품번) = 그 품번의 품목 메뉴(입력폼 6 품목등록)가 대기·진행중·완료면 잠금 · 재공품 번호 = 7 자재등록(재공품) 메뉴 · 다른 메뉴(BOM·외주계약 …)가 풀려도 안 열림(v2.169.0 「모든 메뉴에서 잠긴 품번만」 걷음) */
  const m = new Map(); for(const [p, w] of (잠.품목 || new Map())) m.set(p, w);
  { const b = 보내기들.재공품, 결 = 결과모음(b.S); for(const z of (b.모음() || [])){ const st = 잠상태('재공품', 결[z.열쇠]); if(st && !m.has(z.열쇠)) m.set(z.열쇠, '입력폼 재공품 ' + st); } }
  const 글 = JSON.stringify([[...m], Object.entries(잠).map(([k, v]) => [k, [...v.keys()]]), Object.entries(칩).map(([k, v]) => [k, [...v]]), 못수]); if(글 === 등록잠금글) return false;
  등록잠긴 = m; 메뉴잠긴 = 잠; 메뉴칩 = 칩; 메뉴못수 = 못수; 등록잠금글 = 글; 흐름상태예약(); return true;
}
const 탭메뉴 = { '자재등록(재공품)':'재공품', 'BOM등록업로드':'BOM', '품목별공정흐름유형등록':'공정흐름', '제품별공정별소요자재등록':'소요자재', '제품별공정별워크센터등록':'워크센터', '외주계약등록':'외주계약', '공정별/품목별 워크센터 기본값':'워크센터' };
const 메뉴잠긴번 = (이름, p) => { p = String(p ?? ''); if(!p || p.startsWith('#')) return ''; const mm = 메뉴잠긴[이름]; if(!mm) return ''; return mm.get(p) || mm.get(바꾼원(p)) || ''; };
const 등록잠긴번 = p => { p = String(p ?? ''); if(!p || p.startsWith('#')) return ''; return 등록잠긴.get(p) || 등록잠긴.get(바꾼원(p)) || ''; };
/* v2.168.0 잠긴 품번을 바꾸는 # 자리 쓰기·단추도 막음
   공통 묶음(묶인 줄·공통 번호 중 하나라도 잠김) = 풀기 · 빼기 · 더하기(옮기기) · 묶기 · 품목명/품번 · 품목별 기본값(그 묶음) / 품목별 기본값(#품목기본번@품번) · 제품별 기본값(#제품기본@제품) · 폐기 품번 바꾸기(#품번바꿈 번@원래) = 그 품번이 잠기면 막음 */
/* v2.201.0 — 막음 = 묶인 줄·공통 품번 중 입력폼 문서(대기·진행중·완료·오류)가 어느 메뉴에든 있음 */
function 해제막힘(g){ if(!g) return ''; for(const q of [...(g.줄 || []), g.번 || '']){ if(!q) continue; for(const [m, mm] of Object.entries(메뉴칩 || {})){ const c = mm && mm.get && (mm.get(q) || mm.get(바꾼원(q))); const t = c && ['대기', '진행중', '완료', '오류'].find(x => c[x]); if(t) return '입력폼 ' + m + ' ' + t + ' — ' + q; } } return ''; }
function 묶음잠김왜(g){ if(!g) return ''; for(const q of [...(g.줄 || []), g.번 || '']){ const w = 등록잠긴번(q); if(w) return w + ' — 공통 묶음 「' + (g.명 || g.id) + '」'; } return ''; }
const 묶id잠김왜 = id => 묶음잠김왜(공통묶음들().find(o => o.id === id));
/* v2.184.0
   품목등록업로드 칸: 품목설명·기본구매처·품번(# 칸) = 품목 메뉴(그대로) · 그 밖 칸(합판·필름·투입수량·공정흐름·보드두께·엣지·결보호·보링 … = BOM 이 쓰는 칸) = 그 품번 BOM 이 입력폼에 문서가 없으면(풀림) 열림.
   잠긴 다른 메뉴(재공품·소요자재·워크센터 …)는 보내기 그대로(v2.167 열쇠마다)라 고쳐도 옛 값으로 감. */
const 품목키 = new Set(['품목설명', '기본구매처', '품목대분류', '품목중분류', '품목소분류']);   /* v2.220.0 품목 분류 손 값 = 품목 메뉴 잠금 */
function BOM풀림(p){ const c = (메뉴칩.BOM || new Map()).get(p) || (메뉴칩.BOM || new Map()).get(바꾼원(p)); return !!c && !['진행중', '대기', '완료'].some(t => c[t]); }
function 자리잠김왜(p, k, 메){ p = String(p ?? ''); k = String(k ?? '');
  if(!p.startsWith('#')){ if(메) return 메뉴잠긴번(메, p);   /* v2.169.0 계산 탭 = 그 메뉴 */
    const w = 등록잠긴번(p); if(!w || 품목키.has(k) || k.startsWith('#')) return w; return BOM풀림(p) ? '' : w; }
  if(p === 공통자리){ if(/@(?:진아|다성|수성)@/.test(k) && !/^(중|소)@/.test(k)) return (/@다성@/.test(k) ? '다성씨엔씨산업' : /@수성@/.test(k) ? '수성래핑' : '진아산업') + ' 단가표 줄 — 보드매입현황 단가표에서 고침';   /* v2.233.0 */
    const m = /^(줄|명|번|대|중|소)@(.+)$/.exec(k); if(m) return 묶id잠김왜(m[2]);
    if(k.startsWith('#더@') || k.startsWith('#빼@') || k.startsWith('#후@')){ const 나 = k.slice(3).split('@'); return 묶id잠김왜(나[0]) || 등록잠긴번(나.slice(1).join('@')); } return ''; }
  if(p.startsWith(품목기본)) return 묶id잠김왜(p.slice(품목기본.length));
  if(p.startsWith(품목번앞)) return 메뉴잠긴번('워크센터', p.slice(품목번앞.length));   /* v2.169.0 워크센터 기본값 = 워크센터 메뉴 */
  if(p.startsWith(제품기본앞)) return 메뉴잠긴번('워크센터', p.slice(제품기본앞.length));
  if(p === 바꿈자리 && k.startsWith('번@')) return 등록잠긴번(k.slice(2));
  return ''; }
function 후보잠김왜(id){ const c = 후보들().get(id);   /* v2.199.0 한 차례 한 번 셈(묶기 칸마다 공통후보를 새로 셈하던 것) */ if(!c) return ''; for(const q of c.줄 || []){ const w = 등록잠긴번(q); if(w) return w; } return c.기존 ? 묶음잠김왜(c.기존) : ''; }
let 등록잠금틀 = 0, 저장중보류 = { 잠금:false, 흐름:false };
/* v2.373.0 실제 기록(12-23 22:08): 153.6초 중 127초가 7단계 저장, 단계마다 문서 수와 관계없이 8~21초.
   까닭: 단계마다 입력폼 문서·보내기 결과가 바뀔 때마다 이 화면이 표 전체 잠금 칠·흐름 단추 셈·조각 다시 받기를 되풀이(화면이 바쁜 동안 등록저장도 멈춤).
   고침: 등록저장이 도는 동안(window.등록저장도는) 이 화면 다시 셈을 미뤄 두고 끝나면 한 번만(저장중풀기). 셈·검사·보내는 자료 그대로. */
const 저장도는 = () => !!(window.등록저장도는 && window.등록저장도는());
window.저장중풀기 = () => { const z = 저장중보류; if(z.잠금){ z.잠금 = false; 등록잠금갱신(); } if(z.흐름){ z.흐름 = false; 흐름상태예약(); } };
let 잠긴차례글 = '';   /* v2.253.0 품목등록업로드를 그린 때의 잠긴 제품 — 바뀌면 다시 그림(잠긴 제품 아래로) */
const 잠긴차례 = 번들 => JSON.stringify(번들.filter(p => p && 등록잠긴번(p)));
function 잠긴차례확인(){ const t = 받은[품목시트] && 받은[품목시트].querySelector && 받은[품목시트].querySelector('table'); if(!t) return;
  if(t.querySelector('td.편집중, td[contenteditable="true"]')) return;
  const 번 = 원줄(t).filter(tr => tr.classList.contains('제품줄')).map(tr => tr.dataset.p || '');   /* v2.327.0 정렬돼도 원래 차례로 견줌 */ if(잠긴차례(번) !== 잠긴차례글 || (단품고 && 단품잠글 !== 단품잠셈())) try{ 품목표다시(); }catch(e){ console.warn('잠긴차례', e); } }
function 등록잠금갱신(){ if(저장도는()){ 저장중보류.잠금 = true; return; } if(등록잠금틀) return; 등록잠금틀 = setTimeout(() => { 등록잠금틀 = 0; for(const b of Object.values(보내기들)) try{ b.조각받기(); }catch(e){ console.warn('조각받기', e); } try{ 완료풀림확인(); }catch(e){ console.warn('완료풀림', e); } if(!등록잠금셈()) return; new Set([...document.querySelectorAll('#속 table'), ...Object.values(받은).map(x => x && x.querySelector && x.querySelector('table')).filter(Boolean)]).forEach(t => { try{ 잠김칠(t); }catch(e){} });   /* v2.176.0 안 보이는 탭 표도 */ 잠긴차례확인(); 흐름상태예약(); }, 200); }
/* v2.172.0 「입력폼 소요자재 대기 28건이 이 원장들을 「조달구분 제작」으로 적고 있음 — 원자재면 「구매」여야 함」(구매+가공품 = 원장 v2.171) —
   잠긴(대기·진행중·완료) 소요자재 줄은 옛 값 그대로지만, 그 안 소요자재 줄 「조달구분」 만: 옛 값 제작 · 지금 셈 구매(손 값 없음 = 자재 자산분류 따라) · 입력폼 자재 자산분류 원자재 → 구매로 고쳐 보냄(지문 다시) — 입력폼 대기 문서는 받기 상자 「넘길」(고쳐 다시 대기)로 반영. */
function BOM풀린품번(){   /* v2.173.0 BOM 보내기 줄 중 입력폼 결과 없는(풀린) 줄의 반제품 품번(모품목 = 품번 또는 품번_재공품 꼬리) */
  const b = 보내기들.BOM, 결 = 결과모음(b.S), 목 = b.모음() || [], 품 = (보일품목() || []).filter(o => o.반).map(o => o.p), u = new Set();
  for(const x of 목){ if(결상태(결[x.열쇠])) continue; const k = String(x.열쇠); for(const p of 품) if(k === p || k.startsWith(p + '_')) u.add(p); }
  return u; }
function BOM폼같음(n, d){   /* v2.185.0 새 BOM 보내기 줄 ↔ 입력폼 BOM 문서(pcode·rows ccode·qn·qd·order) */
  if(!n || !d || !Array.isArray(d.rows)) return false; const b = n.BOM등록업로드 || {}, 하 = b.하위 || [], 트 = v => String(v ?? '').trim();
  if(트(b.모품목번호) !== 트(d.pcode) || 하.length !== d.rows.length) return false;
  const 정 = a => [...a].sort((x, y) => (Number(트(x.o)) || 0) - (Number(트(y.o)) || 0)).map(x => [x.c, x.a, x.b].join('\t')).join('\n');
  return 정(하.map(h => ({ o:h.표시순서, c:트(h.하위품번), a:트(h['소요량(분자)']), b:트(h['소요량(분모)']) }))) === 정(d.rows.map(r => ({ o:r.order, c:트(r.ccode), a:트(r.qn), b:트(r.qd) }))); }
function 조달만고침(x, n){
  if(!x || !n || !폼자재원) return x; const 원자재 = c => 폼자재원.some(m => String(m.code || '').trim() === String(c || '').trim() && m.asset === '원자재');
  const 옛소 = ((x.제품별공정별소요자재등록 || {}).소요자재) || [], 새소 = ((n.제품별공정별소요자재등록 || {}).소요자재) || []; let 바뀜 = false;
  const 고친 = 옛소.map(a => { if(!a || a.조달구분 !== '제작') return a; const b = 새소.find(y => y && y.자재번호 === a.자재번호 && y.투입공정 === a.투입공정);
    if(b && b.조달구분 === '구매' && 원자재(a.자재번호)){ 바뀜 = true; return Object.assign({}, a, { 조달구분:'구매' }); } return a; });
  if(!바뀜) return x; const y = JSON.parse(JSON.stringify(x)); y.제품별공정별소요자재등록.소요자재 = 고친; delete y.지문; y.지문 = JSON.stringify(y); return y; }
/* v2.204.0 — 외주계약 잠긴 거래처(입력폼 결과 대기·진행중·완료) 줄 = 입력폼 erp_contracts 그 거래처 계약 줄(오류 뺌, 조각 포함 = 폼결과.계약행) 그대로·그 차례.
   줄 값 = 옛 보내기 같은 줄(제품번호+공정 · 값이 계약 줄과 같을 때) → 지금 셈 같은 줄(같을 때) → 계약 줄을 보내기 꼴로 옮김. 계약에 없고 지금 셈에도 없는 줄(옛 RL) = 안 보냄 · v2.204.2 지금 셈에만 있는 줄 = 끝에 추가:true(거래처 줄 추가:n).
   계약 줄을 못 읽으면 거래처 통째 옛 그대로(전처럼). (v2.203.0 「추가」 줄 = 입력폼 받기 취소로 걷음.) */
const 외계약키 = x => String(x.제품번호 ?? '').trim() + '\t' + String(x.공정 ?? '').trim();
const 외행키 = r => String(r.pcode ?? '').trim() + '\t' + String(r.proc ?? '').trim();
const 외계약줄 = v => window.폼결과 && 폼결과.계약줄 ? 폼결과.계약줄(v) : null;
const 외계약행 = v => window.폼결과 && 폼결과.계약행 ? 폼결과.계약행(v) : null;
const 외행꼴 = r => ({ 제품명:String(r.prod ?? ''), 제품번호:String(r.pcode ?? ''), 공정차수:String(r.seq ?? ''), 공정:String(r.proc ?? ''), 외주품명:String(r.oname ?? ''), 외주품번:String(r.ocode ?? ''), 단위:String(r.unit ?? ''), 통화:String(r.cur ?? ''), 정산기준:String(r.basis ?? ''), 부가세포함여부:r.vat ? '✓' : '', 외주단가:String(r.price ?? ''), 적용시작일:String(r.from ?? '') });
const 외행같음 = (z, r) => { const a = 외행꼴(r), 수 = v => Number(String(v ?? '').replace(/,/g, '')); return ['제품번호','공정차수','공정','외주품번','통화','정산기준','적용시작일'].every(k => String(z[k] ?? '').trim() === String(a[k]).trim()) && 수(z.외주단가) === 수(a.외주단가) && !String(z.부가세포함여부 ?? '').trim() === !a.부가세포함여부; };
/* v2.371.4 외주계약등록 줄(제품번호+공정)에 입력폼 계약 줄이 있으면:
   진행중·완료 = 모든 칸 입력폼 값 그대로 · 대기인데 품목은 진행중·완료 = 자동 규칙(보드두께·워크센터 …)이 멈춰 못 셈 → 단가·외주거래처만 대기 문서 값(손 값 · 조립·AMT통합가공처럼 그대로 셈하는 단가는 둠) */
function 계약폼맞춤(줄){ const 폼 = new Map(), 결 = (window.폼결과 && 폼결과.결과('외주계약')) || {};
  for(const v of Object.keys(결)) for(const y of (외계약행(v) || [])){ const k = 외행키(y.r), a = 폼.get(k); if(!a || a.상태 === '대기') 폼.set(k, { v, r:y.r, 상태:y.상태 }); }
  if(!폼.size) return;
  const 이 = ['제품명','제품번호','','','공정차수','공정','외주품명','외주품번','통화','정산기준','부가세포함여부','외주단가','적용시작일'], 손 = c => !!(c && c.편 && String(저값(c.편.p, c.편.k, '')).trim());
  for(const r of 줄){ const p = 칸글(r[1]), 공 = 칸글(r[5]), y = 폼.get(p + '\t' + 공); if(!y) continue;
    const f = 외행꼴(y.r), 넣 = (i, v) => { v = String(v).trim(); if(칸글(r[i]) === v) return; const c = r[i] && typeof r[i] === 'object' ? Object.assign({}, r[i]) : {}; for(const k of ['꼭','모','기','못','신']) delete c[k]; r[i] = Object.assign(c, { v, t:'입력폼 외주계약 ' + y.상태 + ' 값' }); };
    if(y.상태 !== '대기'){ 이.forEach((n, i) => { if(n) 넣(i, f[n]); }); 넣(3, y.v); }
    else if(완료잠긴번(p)){
      if(f.외주단가.trim() && !손(r[외단열]) && !(칸글(r[외단열]) && /^조립$|통합/.test(공))) 넣(외단열, f.외주단가);
      if(저값(p, '부가세@' + 공, null) === null) 넣(10, f.부가세포함여부);   /* v2.390.0 이미 등록된 품목의 대기 계약 = 그 문서 표시 그대로 */
      const 일 = 일순위(p, 공); if(!손(r[3]) && !(일 && (일.손 || 일.바꿈 || 일.품기본))) 넣(3, y.v); } } }
/* v2.320.0 ③ — 워크센터 보내기 열쇠 = 제품번호⇥공정⇥워크센터. 대기 문서의 옛 열쇠(옛 1순위 워크센터)가 새 셈에 없고 같은 제품번호⇥공정의 새 줄(옛 보내기에 없는 열쇠)이 있으면
   새 줄을 그 옛 열쇠로 보냄 → 입력폼이 그 대기 문서를 새 값으로 고침(옛 1순위 문서가 남아 새 1순위와 「중복된 우선순위」로 멈추지 않음). 진행중·완료 열쇠는 그대로(막키) · 그 제품·공정의 다른 열쇠 새 줄은 뺌. */
function 대기열쇠넘김(줄, 옛, 결){ const 지 = 지킴표(), 지킴인 = k => 옛지킴('워크센터', 결[k]) || !!(지 && 지.지킴(k, 결[k]));   /* v2.398.0 */
  const 새열쇠 = new Set(줄.map(x => x.열쇠)), 옛열쇠 = new Set(옛.map(x => x.열쇠)), 앞 = k => String(k).split('\t').slice(0, 2).join('\t'), 쓴 = new Set();
  const 바꿈 = new Map();
  for(const o of 옛){ if(새열쇠.has(o.열쇠) || 잠상태('워크센터', 결[o.열쇠]) !== '대기' || 지킴인(o.열쇠)) continue;
    const n = 줄.find(x => !쓴.has(x.열쇠) && !옛열쇠.has(x.열쇠) && 앞(x.열쇠) === 앞(o.열쇠)); if(!n) continue; 쓴.add(n.열쇠); 바꿈.set(n.열쇠, o.열쇠); }
  /* 진행중·완료 제품·공정 = 보낸 줄만(옛지킴 열쇠는 막키가 옛 줄로 둠) — 새 셈이 다른 워크센터(다른 열쇠)를 내면 그 새 줄은 안 보냄(입력폼에 같은 순위 둘 = 「중복된 우선순위」로 멈춤) */
  const 지킨 = new Set(옛.filter(o => 지킴인(o.열쇠)).map(o => 앞(o.열쇠)));
  if(지킨.size) 줄 = 줄.filter(x => 옛열쇠.has(x.열쇠) || !지킨.has(앞(x.열쇠)));
  if(!바꿈.size) return 줄;
  return 줄.map(x => { const k = 바꿈.get(x.열쇠); if(!k) return x; const y = Object.assign({}, x, { 열쇠:k }); delete y.지문; y.지문 = JSON.stringify(Object.assign({}, y, { 지문:undefined })); return y; });
}
function 외계약합침(줄, 옛, 결){ const 지킴인 = v => 옛지킴('외주계약', 결[v]) || !!(window.등록지킴 && (외계약행(v) || []).length);   /* v2.398.0 입력 중 묶음이 있으면 계약이 있는 거래처는 모두 입력폼 줄 + 새 줄 */
  const 옛맵 = new Map(옛.map(x => [x.열쇠, x])), 새열쇠 = new Set(줄.map(x => x.열쇠));
  const 맞춤 = (x, o) => { const 행 = 외계약행(o.열쇠); if(!행) return o;
    const 옛줄 = (o.외주계약등록 || {}).공정별계약 || [], 새줄 = x ? ((x.외주계약등록 || {}).공정별계약 || []) : [], 옛m = new Map(옛줄.map(z => [외계약키(z), z])), 새m = new Map(새줄.map(z => [외계약키(z), z]));
    const 합 = 행.map(({ r }) => { const k = 외행키(r), a = 옛m.get(k), b = 새m.get(k); return a && 외행같음(a, r) ? a : b && 외행같음(b, r) ? b : 외행꼴(r); });
    const 폼 = new Set(행.map(x => 외행키(x.r))), 추 = 새줄.filter(z => !폼.has(외계약키(z))).map(z => Object.assign({}, z, { 추가:true }));   /* v2.204.2 지금 셈에 있고 입력폼 계약에 없는 줄 = 끝에 「추가」(입력폼 v394 추가 받기) */
    합.push(...추);
    if(!추.length && JSON.stringify(합) === JSON.stringify(옛줄)) return o;
    const 새 = Object.assign({}, o, { 외주계약등록:Object.assign({}, o.외주계약등록, { 공정별계약:합 }) }); delete 새.지문; delete 새.추가; if(추.length) 새.추가 = 추.length; 새.지문 = 짧은지문(같은꼴(Object.assign({}, 새, { 지문:undefined }))); return 새; };   /* v2.319.0 */
  const 밖 = 줄.map(x => { const o = 옛맵.get(x.열쇠); return o && 지킴인(x.열쇠) ? 맞춤(x, o) : x; });   /* v2.320.0 진행중·완료 거래처만 입력폼 계약 줄 그대로(대기 = 새 셈) */
  for(const x of 옛) if(!새열쇠.has(x.열쇠) && 지킴인(x.열쇠)) 밖.push(맞춤(null, x));
  return 밖;
}
/* v2.204.0 보내기 ↔ 입력폼 어긋남(열 때·새로고침 — 흐름 단추 주황 · 마우스 = 줄 수·예) = 입력폼 문서 열쇠가 저장된 보내기에 없음 · 외주계약 = 거래처 계약 줄(제품번호+공정)과 저장된 보내기 줄이 다름 */
let 어긋 = {};
const 폼들 = (이름, x) => 이름 === '재공품' && x && typeof x === 'object' && typeof x.상태 !== 'string' ? 결들(Object.fromEntries(Object.entries(x).filter(([k]) => k !== '분류'))) : 결들(x);   /* 재공품 = 공용 분류 단계 뺌(v2.191 잠상태와 같음) */
function 어긋셈(){ const o = {};
  for(const [이름, b] of Object.entries(보내기들)){ if(이름 === '창고' || 이름 === '워크센터등록') continue; const 목 = b.모음(), 결 = 결과모음(b.S); if(!목 || !window.폼결과 || !폼결과.결과('품목')) continue; const 예 = [];
    if(이름 === '외주계약'){ for(const z of 목){ const 행 = 외계약행(z.열쇠); if(!행) continue; const 보 = new Set(((z.외주계약등록 || {}).공정별계약 || []).map(외계약키)), 폼 = new Set(행.map(x => 외행키(x.r)));
        for(const k of 폼) if(!보.has(k)) 예.push([k.split('\t')[0], z.열쇠 + ' ' + k.replace('\t', ' ') + ' — 보내기에 없음']); for(const k of 보) if(!폼.has(k)) 예.push([k.split('\t')[0], z.열쇠 + ' ' + k.replace('\t', ' ') + ' — 입력폼에 없음']); } }
    else { const 보 = new Set(목.map(z => z.열쇠)); for(const k of Object.keys(결)) if(!보.has(k) && 폼들(이름, 결[k]).length) 예.push([k.split('\t')[0], k.replace(/\t/g, ' ') + ' — 보내기에 없음']); }
    o[이름] = 예; }
  어긋 = o; }
/* v2.224.0 흐름 보내기 — 줄(전체 셈)에서 그 흐름 것만 새 값 · 다른 흐름 것 = 저장 값 그대로(없으면 안 보냄 · 있으면 안 뺌). 공용 품번 = 두 흐름 모두. 외주계약 = 거래처 안 계약 줄(제품번호+공정)마다.
   창고·워크센터등록 = 공통 설정(나누지 않음). 두 흐름을 다 누른 합 = 전체 한 번과 같음 */
const 같은꼴 = v => JSON.stringify(v, (k, x) => x && typeof x === 'object' && !Array.isArray(x) ? Object.fromEntries(Object.keys(x).sort().map(n => [n, x[n]])) : x);
const 계약차례 = z => { const o = {}; for(const k of Object.keys(외행꼴({})).concat('추가')) if(k in z) o[k] = z[k]; for(const k in z) if(!(k in o)) o[k] = z[k]; return o; };
function 흐름합침(이름, 줄, 옛, 흐, 번, 옛조, 옛자리, 결){
  const 내 = c => 흐름속(번, 흐, c), 옛목 = 옛 || [], 대상인 = c => !번.대상 || 번.대상.has(String(c ?? '').trim());   /* v2.294.0 대상 밖 = 입력폼 문서 있는 옛 줄만 남김 */
  const 완새 = c => !!(번.완대상 && 번.완대상.has(String(c ?? '').trim())) && 흐름속(Object.assign({}, 번, { 대상:null }), 흐, c);   /* v2.323.0 품목만 완료 제품 — 빈 자리만 */
  /* v2.327.0 안전장치 — 빈 자리 줄 = 입력폼에 품목 문서(재공품 번호 = 재공품 문서)가 있는 품번만(오류 문서 뺌 · 못 읽음 = 안 보냄). 12-14 공통 묶음에 안 붙은 원래 품번(A1-aw12a_wt-mr_wt)이 외주계약 빈 자리로 나간 일 */
  const 품있음 = c => { c = String(c ?? '').trim(); if(!c || !window.폼결과 || !폼결과.결과) return false; return [['품목', 폼결과.결과('품목')], ['재공품', 폼결과.결과('재공품')]].some(([n, 결]) => 결 && 폼들(n, 결[c]).some(t => t !== '오류')); };
  if(이름 !== '외주계약'){
    const 앞둘 = k => String(k).split('\t').slice(0, 2).join('\t'), 폼앞 = 이름 === '워크센터' ? new Set(Object.keys(결 || {}).filter(k => 결들(결[k]).length).map(앞둘)) : null;
    const 빈자리 = x => !(결 && 결들(결[x.열쇠]).length) && !(폼앞 && 폼앞.has(앞둘(x.열쇠)));   /* 워크센터 = 같은 제품·공정 문서도 없을 때(다른 워크센터 문서가 있으면 규칙 바뀜 — 안 보냄) */
    const 번of = x => 이름 === '워크센터' ? String(x.열쇠).split('\t')[0] : x.열쇠, 내줄 = x => 내(번of(x)) || (완새(번of(x)) && 빈자리(x) && 품있음(이름 === '재공품' ? (x.반제품 || {}).품번 : 번of(x))), 옛맵 = new Map(옛목.map(x => [x.열쇠, x])), 본 = new Set(), 밖 = [];
    const 옛것 = o => { if(!대상인(번of(o)) && !(결 && 결들(결[o.열쇠]).length)) return; if(옛조.has(o.열쇠)) 옛자리.set(o, 옛조.get(o.열쇠)); 밖.push(o); };
    for(const x of 줄){ 본.add(x.열쇠); if(내줄(x)) 밖.push(x); else if(옛맵.has(x.열쇠)) 옛것(옛맵.get(x.열쇠)); }
    for(const o of 옛목) if(!본.has(o.열쇠) && !내줄(o)) 옛것(o);
    return 밖; }
  const 새맵 = new Map(줄.map(x => [x.열쇠, x])), 옛맵 = new Map(옛목.map(x => [x.열쇠, x])), 밖 = [];
  const 폼선 = new Set(); if(번.완대상 && 번.완대상.size) for(const v of new Set([...Object.keys(결 || {}), ...새맵.keys(), ...옛맵.keys()])) for(const x of (외계약행(v) || [])) 폼선.add(외행키(x.r));   /* v2.323.0 어느 거래처에든 있는 계약 줄(제품번호+공정) */
  for(const v of new Set([...새맵.keys(), ...옛맵.keys()])){ const n = 새맵.get(v), o = 옛맵.get(v), 새줄 = n ? n.외주계약등록.공정별계약 : [], 옛줄 = o ? o.외주계약등록.공정별계약 : [];
    const om = new Map(옛줄.map(z => [외계약키(z), z])), 새키 = new Set(새줄.map(외계약키)), 합 = [], 폼행 = 외계약행(v), 폼키 = 폼행 ? new Set(폼행.map(x => 외행키(x.r))) : null, 남 = z => 대상인(z.제품번호) || !폼키 || 폼키.has(외계약키(z));   /* v2.294.0 */
    for(const z of 새줄){ if(내(z.제품번호) || (완새(z.제품번호) && 품있음(z.제품번호) && !폼선.has(외계약키(z)))) 합.push(z); else { const a = om.get(외계약키(z)); if(a && 남(a)) 합.push(같은꼴(a) === 같은꼴(z) ? z : 계약차례(a)); } }
    for(const z of 옛줄) if(!내(z.제품번호) && !새키.has(외계약키(z)) && 남(z)) 합.push(계약차례(z));
    if(!합.length) continue;
    if(n && 같은꼴(합) === 같은꼴(새줄)){ 밖.push(n); continue; }
    if(o && 같은꼴(합) === 같은꼴(옛줄)){ 밖.push(o); continue; }
    const 새 = { 열쇠:v, 상태:'보냄', 외주계약등록:{ 사업단위:(n || o).외주계약등록.사업단위, 외주거래처:v, 공정별계약:합 },
      임시:[...new Set([].concat(...합.map(x => 임시들(x, ['제품번호','공정차수','공정','통화','정산기준','외주단가','적용시작일']))))] };
    const 추 = 합.filter(z => z.추가).length; if(추) 새.추가 = 추; 새.지문 = 짧은지문(같은꼴(Object.assign({}, 새, { 지문:undefined }))); 밖.push(새); }   /* v2.319.0 */
  return 밖;
}
async function 흐름표지쓰기(){   /* 줄보다 먼저 — 입력폼 받기 상자가 이 목록으로 두 흐름을 나눔 */
  const 번 = 전체로(흐름번셈), 새 = { 조혼:[...번.조혼].sort(), 공용:[...번.공용].sort() }, 옛 = 흐름표지 || {};
  if(JSON.stringify([새.조혼, 새.공용]) === JSON.stringify([옛.조혼 || [], 옛.공용 || []])) return;
  const { doc, setDoc } = window.fbRead;
  await setDoc(doc(window.db, ...보내기자리, '_흐름'), Object.assign({ 고친때:new Date().toISOString() }, 새)); 흐름표지 = 새; }
const 조각나눔메뉴 = ['품목', '재공품', 'BOM', '품목별공정흐름', '소요자재', '워크센터'];
let 판잰 = null;
function 조각판정(){   /* v2.318.0 열 때 안 받을 끝난 제품 = 제품 6메뉴 입력폼 결과가 그 제품에 하나 이상 있고 모두 완료 + 외주계약 그 제품 줄 모두 완료(작업완료와 같은 셈, 조각 대신 입력폼 결과) · null = 아직 못 셈 · false = 로그인 없음(통째로 받음) */
  if(window.폼로그인 === false) return false;
  if(!(window.폼로그인 && window.폼결과 && 폼결과.다() && 품목칸 && 품목조각.length && 품목조각.every(Boolean))) return null;
  const 외 = 보내기들.외주계약 && 보내기들.외주계약.S; if(!외 || 외.조 === null) return null;
  if(판잰 && Date.now() - 판잰.t < 500) return 판잰.f;
  const 지 = 전체로(제품지도), 색 = {};
  for(const m of 제품메뉴){ const 결 = 폼결과.결과(m) || {}, g = new Map(); for(const k of Object.keys(결)){ const p = 지.get(m === '워크센터' ? String(k).split('\t')[0] : k); if(!p) continue; const id = 조각이름(p); let a = g.get(id); if(!a) g.set(id, a = { 끝:true }); if(!폼완(결[k])) a.끝 = false; } 색[m] = g; }
  const 외완 = 외줄완판(), f = id => 제품메뉴.every(m => { const a = 색[m].get(id); return !!a && a.끝; }) && (((외.조.get(id) || {}).선) || []).every(외완);   /* v2.326.0 외주계약 = 줄 단위(작업완료와 같은 외줄완판) */
  판잰 = { t:Date.now(), f }; return f; }
/* v2.399.0 저장된 차례 번호를 가장 많이 그대로 두고(늘어나는 가장 긴 줄기) 새·옮긴 줄만 그 사이 번호로 — 번호만 밀려 지난 제품 조각까지 다시 쓰지 않게. 옛 = 줄마다 저장된 번호(없으면 undefined) */
function 차례잇기(옛){
  const 끝 = [], 앞 = [];   /* 끝[n] = 길이 n+1 줄기의 마지막 자리 */
  옛.forEach((v, i) => { if(typeof v !== 'number') return; let a = 0, b = 끝.length; while(a < b){ const m = (a + b) >> 1; if(옛[끝[m]] < v) a = m + 1; else b = m; } 앞[i] = a ? 끝[a - 1] : -1; 끝[a] = i; });
  if(!끝.length) return 옛.map((_, i) => i);
  const 새 = new Array(옛.length); for(let i = 끝[끝.length - 1]; i >= 0; i = 앞[i]) 새[i] = 옛[i];
  for(let i = 0; i < 새.length; i++){ if(새[i] !== undefined) continue; let j = i; while(j < 새.length && 새[j] === undefined) j++;
    const L = i ? 새[i - 1] : null, R = j < 새.length ? 새[j] : null, 칸 = j - i + 1; for(let k = i; k < j; k++) 새[k] = L === null ? R - (j - k) : R === null ? L + (k - i + 1) : L + (R - L) * (k - i + 1) / 칸; i = j; }
  return 새.every((v, i) => !i || v > 새[i - 1]) ? 새 : 옛.map((_, i) => i);   /* 사이가 다 차면 처음부터 다시 */
}
function 보내기틀(이름, 짜기){
  const S = { 머:undefined, 조:null, 쓰는중:false, 쓴:null, 옛판:undefined, 이름, F:null, 받:new Map(), 실:new Map(), 남:0, 첫:false, 전체:false, 기다림:0 };   /* v2.179.0 폼결과 열쇠 · v2.318.0 F = 안 받은 끝난 제품 조각 */
  const 지문들 = 목 => (목||[]).map(z => z.지문).join('\n'), 부분 = 조각나눔메뉴.includes(이름), 결이름 = 이름 === '품목별공정흐름' ? '공정흐름' : 이름;
  return { S, 구독(){ const { doc, getDoc, collection, onSnapshot } = window.fbRead;
      getDoc(doc(window.db, 'artifacts','vivivic-4b7ef','public','data','발주역입력_영림원폼','_' + 이름 + '_영림원품목등록')).then(d => { S.옛판 = (d.exists() && d.data().보내기 && d.data().보내기.판) || 0; this.쓰기(); }, () => { S.옛판 = 0; this.쓰기(); });
      onSnapshot(doc(window.db, ...보내기자리, 이름), d => { S.머 = d.exists() ? d.data() : null; if(저장도는()){ 등록잠금갱신(); return; } this.조각받기(); this.쓰기(); 등록잠금갱신(); }, () => {});   /* v2.371.0 등록저장 중 = 끝난 뒤 등록잠금갱신(조각받기 포함) 한 번 */
      if(!부분) this.통째받기(); else this.조각받기(); },
    통째받기(){ if(S.전체) return; S.전체 = true; const { collection, onSnapshot } = window.fbRead;
      onSnapshot(collection(window.db, ...보내기자리, 이름, '제품'), q => { S.조 = new Map(q.docs.map(d => [d.id, d.data()])); if(!저장도는()) this.쓰기(); 등록잠금갱신(); }, () => {}); },
    /* v2.318.0 「화면을 열 때 … 지금 화면에 나온 제품 조각만 받게 · 등록이 끝난 제품 조각은 받지도 다시 쓰지도」 — 제품 6메뉴 = 조각 문서 하나씩 듣기 · 열 때 끝난 제품(입력폼 결과로 셈 = 조각판정) = 안 받음(S.F) · 끝남이 풀리면 그때 받음 */
    조각받기(){ if(!부분 || S.전체) return; const 판 = 조각판정();
      if(판 === null){ if(!S.기다림) S.기다림 = setTimeout(() => { S.기다림 = 0; this.조각받기(); }, 300); return; }
      if(판 === false){ if(!S.F || !S.F.size){ S.F = null; this.통째받기(); } return; }
      if(S.머 === undefined) return;
      if(!S.F) S.F = new Set(); for(const id of [...S.F]) if(!판(id)) S.F.delete(id);
      const { doc, onSnapshot } = window.fbRead;
      for(const id of new Set(((S.머 && S.머.보내기 && S.머.보내기.제품들) || []).map(String))){ if(S.받.has(id) || S.F.has(id)) continue; if(!S.첫 && 판(id)){ S.F.add(id); continue; }
        S.남++; let 첫 = true; const 끝 = () => { if(첫){ 첫 = false; S.남--; } this.조합(); };
        S.받.set(id, onSnapshot(doc(window.db, ...보내기자리, 이름, '제품', id), d => { if(d.exists()) S.실.set(id, d.data()); else S.실.delete(id); 끝(); }, 끝)); }
      S.첫 = true; this.조합(); },
    조합(){ if(S.남 > 0) return; const 새 = new Map(S.실); if(S.조 && S.조.size === 새.size && [...새].every(([k, v]) => S.조.get(k) === v)) return; S.조 = 새; S.유 = null; if(!저장도는()) this.쓰기(); 등록잠금갱신(); },
    유령키(){ if(!S.F || !S.F.size || !S.조 || !window.폼결과) return new Set(); const t = Date.now(); if(S.유 && S.유.조 === S.조 && t - S.유.t < 1000) return S.유.v;   /* 안 받은 조각에 들었을 줄 열쇠(입력폼 결과로 셈) */
      const 결 = 폼결과.결과(결이름) || {}, 있 = new Set(), v = new Set(); for(const z of S.조.values()) for(const x of ((z && z.줄) || [])) 있.add(x.열쇠);
      for(const k of Object.keys(결)) if(!있.has(k) && 폼들(이름, 결[k]).length) v.add(k);   /* 입력폼 문서가 있는데 받은 조각에 없는 열쇠 = 안 받은 조각 줄 */
      S.유 = { 조:S.조, t, v }; return v; },
    모음(){ if(S.머 === undefined || S.조 === null) return undefined; const 목 = 보내기모음(이름, S.머, S.조); if(!목 || !S.F || !S.F.size) return 목;
      return 목.concat([...this.유령키()].map(k => 이름 === '재공품' ? { 열쇠:k, 반제품:{ 품번:String(k).replace(/_[^_]*$/, '') } } : { 열쇠:k })); },   /* 안 받은 끝난 줄 = 열쇠만(잠금·칩·어긋 셈) */
    준비(){ return !!(window.폼로그인 && S.머!==undefined && S.조!==null && !S.남 && S.옛판!==undefined); },   /* v2.199.0 셈할 자료 다 받음 */
    셈(){ return 전체로(() => this.셈속()); },   /* v2.224.0 셈 = 늘 전체(화면 흐름과 상관없음) */
    셈속(){ if(!this.준비()) return null;   /* v2.199.0 보낼 줄(잠긴 줄 = 옛 그대로까지) — 쓰기와 같은 셈 · 쓰지 않음 */
      let 줄; try{ 줄 = 짜기(); }catch(e){ console.warn('보내기 셈 못 함', 이름, e); return null; } if(!줄) return null; const 지킴 = 지킴표();   /* v2.398.0 */
      if(지킴 && 이름 === '외주계약') 줄 = 줄.map(r => Object.assign({}, r, { 외주계약등록:Object.assign({}, r.외주계약등록, { 공정별계약:r.외주계약등록.공정별계약.filter(z => !지킴.계약뺌(z.제품번호)) }) })).filter(r => r.외주계약등록.공정별계약.length);
      줄.forEach(r => { r.지문 = JSON.stringify(Object.assign({}, r, { 지문:undefined })); if(이름==='외주계약') r.지문 = 짧은지문(같은꼴(Object.assign({}, r, { 지문:undefined }))); });   /* v2.319.0 외주계약 지문 = 칸 이름 차례(같은꼴) — 창고가 돌려주는 칸 차례가 열 때마다 달라 같은 내용도 지문이 달랐음 */   /* 외주계약 = 거래처 한 줄에 모든 제품 계약이 들어 지문(줄 JSON)이 머리 문서를 키움 → 짧게 */
      const 옛 = 보내기모음(이름, S.머, S.조);
      const 옛자리 = new Map();
      if(옛){ const 결 = 결과모음(S), 지0 = 제품지도(), 옛조 = new Map();   /* v2.167.0 입력폼 대기·진행중·완료 줄 = 옛 그대로 · v2.167.2 묶음 = 조각(제품 — 저장 조각과 같은 셈, 외주계약 = 거래처): 그 조각에 대기·진행중·완료 줄이 하나라도 있으면 그 조각 줄 모두 옛 그대로(새 열쇠 줄도 안 더함) */
        if(S.조) for(const [id, v] of S.조) for(const x of ((v && v.줄) || [])) 옛조.set(x.열쇠, id);
        const 새키 = x => 이름==='외주계약' ? x.열쇠 : 조각이름(나눔키[이름](x, 지0)), 옛키 = x => 이름==='외주계약' ? x.열쇠 : (옛조.get(x.열쇠) ?? 새키(x));
        const 풀B = (이름 === '소요자재' || 이름 === '워크센터') ? BOM풀린품번() : null, 품키 = k => 이름 === '워크센터' ? String(k).split('\t')[0] : String(k);
        const 풀림 = (k, st) => st === '대기' && 풀B && [...풀B].some(p => 품키(k) === p || 품키(k).startsWith(p + '_'));   /* v2.173.0 BOM 이 입력폼에 없는(풀린) 품번의 대기 소요자재·워크센터 줄 = 다시 셈(영림원은 BOM 없이 소요자재를 못 받음) */
        const 새맵0 = new Map(줄.map(x => [x.열쇠, x])), 폼같음 = k => 이름 === 'BOM' && BOM폼같음(새맵0.get(k), window.폼결과 && 폼결과.문서 ? 폼결과.문서('BOM', k) : null);   /* v2.185.0 BOM 잠긴 줄 중 새로 셈한 줄 = 입력폼 문서(하위 품번·소요량 차례 그대로)면 새 줄(입력자가 영림원·입력폼을 고친 뒤 — 이동선반 _hc → _c) */
        const 분만 = x => { if(이름 !== '품목') return false; const n = 새맵0.get(x.열쇠), 폼 = 폼품분류(x.열쇠); if(!n || !폼 || !n.품목등록 || !x.품목등록) return false;   /* v2.194.0 잠긴 품목 줄 = 분류만 다르고 새 분류 = 입력폼 문서면 새 줄 */
          const a = n.품목등록, b = x.품목등록, 분 = c => /^품목(대|중|소)분류$/.test(c); if([a.품목대분류, a.품목중분류, a.품목소분류].join('>') !== 폼.join('>')) return false;
          return Object.keys(a).every(c => 분(c) || a[c] === b[c]) && Object.keys(b).every(c => c in a) && JSON.stringify(n.임시 || []) === JSON.stringify(x.임시 || []); };
        if(지킴 && 나눔키[이름] && 이름 !== '외주계약' && 이름 !== '창고' && 이름 !== '워크센터등록') 줄 = 줄.filter(x => 결들(결[x.열쇠]).length || !지킴.막새(품키(x.열쇠)));
        if(이름 === '외주계약') 줄 = 외계약합침(줄, 옛, 결);   /* v2.204.0 잠긴 거래처 = 입력폼 계약 줄 그대로 */
        if(이름 === '워크센터') 줄 = 대기열쇠넘김(줄, 옛, 결);   /* v2.320.0 열쇠에 워크센터가 든 메뉴 — 대기 옛 줄 자리 = 새 1순위 줄 */
        const 셈열쇠 = new Set(줄.map(x => x.열쇠));
        const 막키 = new Set(이름 === '외주계약' ? [] : 옛.filter(x => { if(지킴 && 지킴.지킴(x.열쇠, 결[x.열쇠])) return true; const st = 잠상태(이름, 결[x.열쇠]); return st && (옛지킴(이름, 결[x.열쇠]) || !셈열쇠.has(x.열쇠)) && !풀림(x.열쇠, st) && !폼같음(x.열쇠) && !분만(x); }).map(x => x.열쇠));   /* v2.320.0 대기 = 새로 셈한 줄(새 셈에 없는 대기 줄 = 전처럼 옛 줄 남김 — 대상 밖 제품 등) */   /* v2.169.0 열쇠마다(메뉴마다 — 같은 조각의 풀린 줄은 고쳐 보냄) */
        if(막키.size){ const 옛맵 = new Map(옛.filter(x => 막키.has(x.열쇠)).map(x => [x.열쇠, x])), 새열쇠 = new Set(줄.map(x => x.열쇠)), 새맵 = new Map(줄.map(x => [x.열쇠, x]));
          줄 = 줄.map(x => 막키.has(x.열쇠) ? 옛맵.get(x.열쇠) : x); for(const x of 옛) if(막키.has(x.열쇠) && !새열쇠.has(x.열쇠)) 줄.push(x);
          for(const x of 옛맵.values()) 옛자리.set(x, 옛키(x));
          if(이름 === '소요자재') 줄 = 줄.map(x => { if(!막키.has(x.열쇠) || (지킴 && 지킴.지킴(x.열쇠, 결[x.열쇠]))) return x; const y = 조달만고침(x, 새맵.get(x.열쇠)); if(y !== x) 옛자리.set(y, 옛자리.get(x)); return y; }); } }
      if(보내기흐름 && 이름 !== '창고' && 이름 !== '워크센터등록'){ const 옛조 = new Map(); if(S.조) for(const [id, v] of S.조) for(const x of ((v && v.줄) || [])) 옛조.set(x.열쇠, id);
        줄 = 흐름합침(이름, 줄, 옛, 보내기흐름, 흐름번셈(), 옛조, 옛자리, 결과모음(S)); }   /* v2.224.0 */
      return { 줄, 옛, 옛자리 }; },
    쓰기(){ if(!보내기허락) return Promise.resolve('막음');   /* v2.199.0 — 쓰기 = 등록저장(보내기다쓰기)만 · 두 쪽 같은 코드(기존 쪽이 따로 써서 겹치지 않게) */
      if(S.쓰는중 || !window.fbRead || !window.fbRead.setDoc) return Promise.resolve('안됨');
      const 셈 = this.셈(); if(!셈) return Promise.resolve('안됨'); let { 줄, 옛, 옛자리 } = 셈;
      const 지 = 전체로(제품지도), 곳 = r => 옛자리.get(r) ?? 조각이름(나눔키[이름](r, 지)), 뺌 = 이름 !== '외주계약' && S.F && S.F.size ? S.F : null;
      if(뺌){ const 유 = this.유령키(); 줄 = 줄.filter(r => !뺌.has(곳(r)) && !유.has(r.열쇠)); }   /* v2.318.0 안 받은 끝난 조각(과 그 줄)은 안 씀 */
      if(옛 && 지문들(옛)===지문들(줄)) return Promise.resolve('같음');
      if(옛 && 이름==='외주계약' && 외계약내용(옛)===외계약내용(줄)) return Promise.resolve('같음');   /* v2.319.0 외주계약 = 쓰는 내용(머리 열쇠·상태·사업단위·임시 · 계약 줄과 차례)이 같으면 안 씀 — 옛 지문(칸 차례 따라 달랐음)이 달라도 */ if(!옛 && !줄.length) return Promise.resolve('같음'); if(지문들(줄)===S.쓴) return Promise.resolve('같음');
      const 조각 = new Map(), 차례 = [], 넣 = k => { if(!조각.has(k)){ 조각.set(k, 이름==='외주계약' ? { 선:[] } : { 줄:[], 차례:[] }); 차례.push(k); } return 조각.get(k); };
      let 머리 = null;
      if(이름==='외주계약'){ 머리 = 줄.map((r, i) => ({ 열쇠:r.열쇠, 상태:r.상태, 사업단위:r.외주계약등록.사업단위, 임시:r.임시, 지문:r.지문, 차례:i }));
        /* v2.375.0 저장된 i 를 이음 → v2.399.0 거래처마다 따로(차례잇기) — i 는 한 거래처 안 줄 차례에만 쓰임(보내기모음·입력폼 nwAssemble 둘 다 거래처로 거른 뒤). 전: 거래처 차례만 바뀌어도 모든 조각을 다시 씀(12-27 제품 2개에 531조각) */
        const 옛i = new Map(); if(S.조) for(const [id, v] of S.조) ((v && v.선) || []).forEach(y => { if(typeof y.i !== 'number') return; const k = id + '\n' + y.열쇠 + '\n' + 같은꼴(y.줄 ?? null), a = 옛i.get(k); if(a) a.push(y.i); else 옛i.set(k, [y.i]); });
        for(const a of 옛i.values()) a.sort((p, q) => p - q);
        줄.forEach(r => { const 계 = r.외주계약등록.공정별계약, id들 = 계.map(x => 조각이름(지.get(x.제품번호) || x.제품번호)), 번 = 차례잇기(계.map((x, j) => (옛i.get(id들[j] + '\n' + r.열쇠 + '\n' + 같은꼴(x ?? null)) || []).shift()));
          계.forEach((x, j) => 넣(id들[j]).선.push({ 열쇠:r.열쇠, 줄:x, i:번[j] })); }); }
      else { const 옛차 = new Map(); if(S.조) for(const [id, v] of S.조) ((v && v.줄) || []).forEach((x, j) => 옛차.set(id + '\n' + x.열쇠, (v.차례 || [])[j]));   /* v2.318.0 안 받은 조각 줄 수를 모름 → 저장된 차례를 이음 · v2.399.0 차례잇기 */
        const 번 = 차례잇기(줄.map(r => 옛차.get(곳(r) + '\n' + r.열쇠))); 줄.forEach((r, i) => { const z = 넣(곳(r)); z.줄.push(r); z.차례.push(번[i]); }); }
      const 판옛 = S.머 && S.머.보내기 ? (S.머.보내기.판 || 0) : S.옛판;
      let 들 = 차례; if(뺌){ const 옛들 = (S.머 && S.머.보내기 && S.머.보내기.제품들) || [], 남 = 차례.filter(k => !뺌.has(k)); let j = 0; 들 = [];   /* v2.318.0 안 받은 조각 = 제품들 자리 그대로 */
        for(const id of 옛들){ if(뺌.has(id)) 들.push(id); else if(j < 남.length) 들.push(남[j++]); } while(j < 남.length) 들.push(남[j++]); }
      const 지금 = new Date().toISOString(), 새 = { 판:판옛 + 1, 고친때:지금, 나눔:true, 제품들:들 }; if(머리) 새.머리 = 머리;
      S.쓰는중 = true; S.쓴 = 지문들(줄);
      const { doc, setDoc, writeBatch } = window.fbRead, 칸들 = 이름==='외주계약' ? ['선'] : ['줄','차례'];
      /* v2.419.0 줄 내용이 같으면 차례 번호·놓인 순서만 바뀐 조각은 안 씀(저장된 번호 그대로 = 줄 세우는 데만 쓰임). 전: 마틴 6제품 저장에 끝난 제품 80개 조각까지 다시 올려 41초 */
      const 줄꼴 = v => (v.선 ? v.선.map(({ i, ...y }) => 같은꼴([y, typeof i])) : (v.줄 || []).map((r, j) => 같은꼴([r, typeof (v.차례 || [])[j]]))).sort().join('\n');
      const 쓸 = [...조각].filter(([k, v]) => { const o = S.조.get(k); return !(뺌 && 뺌.has(k)) && (!o || 줄꼴(o) !== 줄꼴(v)); })
        .map(([k, v]) => [doc(window.db, ...보내기자리, 이름, '제품', k), Object.assign({}, v, { 고친때:지금 }), { mergeFields:칸들.concat(['고친때']) }]);   /* 결과(입력폼이 씀) 칸은 안 건드림 */
      const 머리쓸 = [doc(window.db, ...보내기자리, 이름), { 보내기:새, 고친때:지금, 출처:'발주역입력 영림원품목등록' }, { mergeFields:['보내기','고친때','출처'] }];
      /* v2.417.0 조각마다 따로 쓰면 저장소가 한 줄로 세워 하나씩 처리(22제품 7.7초) → 묶어서 한 번에. 머리는 늘 조각 뒤(한 묶음이면 같이 = 다 되거나 다 안 됨) · 묶음이 거절되면(아무것도 안 써짐) 전처럼 하나씩 */
      const 하나씩 = 목 => Promise.all(목.map(x => setDoc(...x))), 묶어 = async 목 => { const b = writeBatch(window.db); for(const x of 목) b.set(...x); await b.commit(); };
      const 짐 = []; let 글 = 0; for(const x of 쓸){ const n = JSON.stringify(x[1]).length; if(!짐.length || 짐.at(-1).length >= 100 || 글 + n > 1000000){ 짐.push([]); 글 = 0; } 짐.at(-1).push(x); 글 += n; }
      const 쓴다 = 짐.length === 1 ? 묶어(쓸.concat([머리쓸])).catch(() => 하나씩(쓸).then(() => setDoc(...머리쓸))) : Promise.all(짐.map(목 => 묶어(목).catch(() => 하나씩(목)))).then(() => setDoc(...머리쓸));
      return 쓴다
        .then(() => '씀', e => { console.warn('보내기 못 씀', 이름, e); S.쓴 = null; return '못씀'; }).finally(() => { S.쓰는중 = false; }); } };
}
const 임시들 = (o, 필) => 필.filter(k => !String(o[k] ?? '').trim());
const 확정 = () => { const 품 = 보일품목(); return 품 && 공정읽음 && !품.some(o => !o.확) ? 품 : null; };
/* v2.398.0 등록저장 때 입력 중인 앞 묶음(window.등록지킴 — 등록저장.js 지킴셈) 안 건드리기
   지킴(k, 결) = 입력폼 문서가 있는 줄 → 보낸 줄 그대로 · 막새(c) = 그 품번을 쓰는 제품이 모두 입력 중 → 문서 없는 줄도 안 보냄(새 제품이 같이 쓰는 부속은 보냄) */
function 소유제품(){ const 모 = new Map(), 더 = (c, m) => { if(!모.has(c)) 모.set(c, new Set()); 모.get(c).add(m); }, I = k => 품목칸.indexOf(k), pi = I('품번'), ai = I('품목자산분류'), mi = I('모품목(상위 품번)'), 보 = 한제품번호() || new Set(), 글 = (r, i) => i < 0 ? '' : String(r.v[i] ?? '').trim();
  for(const r of [].concat(...품목조각)){ const p = 글(r, pi), m = 글(r, ai) === '반제품' ? 글(r, mi) : p; if(p && 보.has(m)) 더(p, m); }
  for(const z of (재공품들() || [])) if(z.번) for(const m of (모.get(z.p) || [z.p])) 더(z.번, m);
  return 모; }
function 지킴표(){ const g = window.등록지킴; if(!g) return null; if(g.표) return g.표;
  const 모 = 전체로(소유제품), 제 = new Set(); for(const c of g.품){ const a = 모.get(c); if(a && a.size === 1) 제.add([...a][0]); }
  const 막새 = c => { const a = 모.get(c); return !!a && [...a].every(m => 제.has(m)); };
  return g.표 = { 막새, 지킴:(k, 결) => { const c = String(k).split('\t')[0]; return 결들(결).length > 0 && (g.번.has(c) || 막새(c)); }, 계약뺌:c => g.번.has(c) || 막새(c), 제 }; }
/* 입력 중인 묶음 말고 등록저장할 품목 수 */
window.등록새제품 = g => { const 결 = window.폼결과 && 폼결과.결과('품목'), 품 = 보일품목(); if(!결 || !품) return 0; const 모 = 소유제품(), 제 = new Set(); for(const c of g.품){ const a = 모.get(c); if(a && a.size === 1) 제.add([...a][0]); }
  return 품.filter(o => !결들(결[o.p]).length && ![...(모.get(o.p) || [])].every(m => 제.has(m))).length; };
const 보내기들 = {
  재공품:보내기틀('재공품', () => 재공품줄들()),   /* v2.105.0 나눔 문서로 */
  워크센터:보내기틀('워크센터', () => 워크센터줄들()),
  /* v2.69.0 2 창고등록 — 한 건 = 본사창고관리 줄 하나(창고명) · 칸 이름 = 입력폼 v331 창고등록 칸 글자 · 빨강(창고명·창고구분 빈칸) 줄은 안 넣음 · 입력폼 로그인 기기만 */
  창고:보내기틀('창고', () => { if(!창고읽음) return null;
    return 창고줄들().map(n => { const 값들 = {}; 창고칸.forEach(([k, 이름]) => { 값들[이름] = String(저값(본사창고, k + '@' + n, '') ?? '').trim(); });
      return 값들; }).filter(v => v.창고명 && v.창고구분 && !(v.창고구분==='현장창고' && !v.현장부서)).map(v => ({ 열쇠:v.창고명, 상태:'보냄', 창고등록:v, 임시:[] })); }),
  워크센터등록:보내기틀('워크센터등록', () => 센터줄들()),   /* v2.148.0 4 워크센터등록 — 본사창고관리 워크센터 지정 줄 중 입력폼 완료에 없는 워크센터 */
  /* 5 품목등록 — 한 건 = 품목 하나(품목등록업로드 화면 줄) */
  품목:보내기틀('품목', () => { const 품 = 확정(); if(!품) return null; const I = k => 품목칸.indexOf(k), 보 = new Set(품.map(o => o.p)), 본 = new Set(), 줄 = [];
    for(const r of [].concat(...품목조각)){ const g = k => { const i = I(k); return i<0 ? '' : String(r.v[i] ?? '').trim(); }, p = g('품번');
      if(!보.has(p) || 본.has(p)) continue; 본.add(p);
      const o = 품.find(x => x.p===p), 공 = o && o.반 ? o.공들.find(x => x==='재단' || x==='재공품재단') : null;
      if(공 && !값(p,'합판코드').trim()) continue;   /* 빨강(합판칠) 남은 줄 */
      if(g('품목대분류') === 공통대 && (!g('품목중분류') || !g('품목소분류'))) continue;   /* v2.193.1 공통부속 중·소분류 빈칸(빨강) = 안 보냄 */
      const 값들 = { 품명:g('품명'), 품번:p, 규격:g('규격'), 영문명:g('영문명'), 품목자산분류:g('품목자산분류'), 품목상태:g('품목상태'), 내외자구분:g('내외자구분'), 중요도:g('중요도'), 기준단위:g('기준단위'), 품목대분류:g('품목대분류'), 품목중분류:g('품목중분류'), 품목소분류:g('품목소분류'), 대표품목:'' };
      /* v2.128.0 500259 45칸(영림원열, 11-19 화면) 모두 보냄 · 손으로 고치는 칸 = 화면 값 */
      for(const k of 영림원열) if(!(k in 값들)) 값들[k] = k==='기본구매처' ? (o && o.반 ? 값(p, k) : 제품구매처(p)) : 편칸.includes(k) ? 값(p, k) : g(k);
      줄.push({ 열쇠:p, 상태:'보냄', 품목등록:값들, 임시:임시들(값들, ['품명','품번','품목자산분류','품목상태','기준단위','품목소분류']) }); }
    return 줄; }),
  /* 8 BOM — 한 건 = 모품목 머리(공정 하나) + 하위 줄 여러 개 */
  BOM:보내기틀('BOM', () => { const 품 = 확정(), t = 시트들.find(x => x.이름===BOM시트); if(!품 || !t) return null;
    const 칸 = t.칸||[], 짠 = BOM줄짜기(칸); if(!짠) return null; const J = k => 칸.indexOf(k), g = (r, k) => { const i = J(k); return i<0 ? '' : String(r.v[i] ?? '').trim(); };
    const 보 = new Set(품.map(o => o.p)), 묶 = new Map();
    for(const r of 짠){ const m = g(r,'모품목번호') || '#' + g(r,'모품목명'); if(!보.has(r.m || g(r,'모품목번호'))) continue; if(!묶.has(m)) 묶.set(m, []); 묶.get(m).push(r); }
    const 줄 = [];
    for(const [m, rs] of 묶){ if(rs.some(r => r.꼭 && r.꼭.size)) continue;   /* 빨강(품번 빈 재공품) */
      const 머 = { 모품목명:g(rs[0],'모품목명'), 모품목번호:g(rs[0],'모품목번호'), 모품목규격:g(rs[0],'모품목규격'), 모품목BOM차수:g(rs[0],'모품목BOM차수'), 모품목단위:g(rs[0],'모품목단위'), 공정:g(rs[0],'공정') };   /* v2.128.0 모품목단위 */
      const 하 = rs.map(r => ({ 표시순서:g(r,'표시순서'), 하위품명:g(r,'하위품명'), 하위품번:g(r,'하위품번'), 하위규격:g(r,'하위규격'), 하위BOM차수:g(r,'하위BOM차수'), 투입단위:g(r,'투입단위'), '소요량(분자)':g(r,'소요량(분자)'), '소요량(분모)':g(r,'소요량(분모)'), 하위유무:g(r,'하위유무'),
        ...Object.fromEntries(['BOM조회용','하위공정소요자재포함','사내Loss율','사외Loss율','적용시작일','적용종료일','조립위치','비고','비고1','비고2','비고3','비고4','비고5','기준단위','품목자산분류'].map(k => [k, g(r, k)])) }));   /* v2.128.0 500302 30칸 모두 */   /* v2.68.0 하위유무 1/0 → 입력폼 hasSub(check) */
      줄.push({ 열쇠:m, 상태:'보냄', BOM등록업로드:Object.assign(머, { 하위:하 }), 임시:[...new Set([].concat(임시들(머, ['모품목명','모품목번호','모품목BOM차수']), ...하.map(h => 임시들(h, ['하위품명','하위품번','투입단위','소요량(분자)','소요량(분모)']))))] }); }
    return 줄; }),
  /* 9 품목별공정흐름유형등록 — 한 건 = 품목 하나 */
  공정흐름:보내기틀('품목별공정흐름', () => { if(!확정()) return null; const 짠 = 계산시트['품목별공정흐름유형등록'].짜(); if(!짠) return null;
    return 짠[''].filter(r => !꼭있음(r)).map(r => { const 값들 = { 품명:칸글(r[0]), 품번:칸글(r[1]), 규격:칸글(r[2]), 공정흐름유형:칸글(r[3]) };
      return { 열쇠:값들.품번, 상태:'보냄', 품목별공정흐름유형등록:값들, 임시:임시들(값들, ['품명','품번','공정흐름유형']) }; }); }),
  /* 10 제품별공정별소요자재 — 한 건 = 제품 하나(머리 + 공정 표 + 소요자재 표, 입력폼 v330 「저장 한 번 = 제품」) */
  소요자재:보내기틀('소요자재', () => { if(!확정()) return null; const d = 계산시트[공소시트], 짠 = d.짜(); if(!짠) return null;
    const 머칸 = d.머리, 공칸 = d.탭.공정.칸, 소칸 = d.탭.소요자재.칸, 이름 = k => k==='표준 작업시간' ? '표준작업시간' : k, 묶 = new Map();
    const 넣 = (r, 탭, 칸) => { const p = 칸글(r[1]); if(!묶.has(p)) 묶.set(p, { 머:r, 공정:[], 소요자재:[], 빨:false }); const z = 묶.get(p); if(꼭있음(r)) z.빨 = true;
      const o = {}; 칸.forEach((k, i) => { o[이름(k)] = 칸글(r[머칸.length + i]); }); z[탭].push(o); };
    짠.공정.forEach(r => 넣(r, '공정', 공칸)); 짠.소요자재.forEach(r => 넣(r, '소요자재', 소칸));
    const 줄 = [];
    for(const [p, z] of 묶){ if(z.빨) continue;
      const 머 = {}; 머칸.forEach((k, i) => { 머[k] = 칸글(z.머[i]); });
      const 값들 = { 제품명:머.제품명, 제품번호:머.제품번호, 공정차수:머.공정차수, 규격:머.규격, BOM차수:머.BOM차수, 공정흐름유형:머.공정흐름유형, 사업단위:머.사업단위, 공정:z.공정, 소요자재:z.소요자재 };
      줄.push({ 열쇠:p, 상태:'보냄', 제품별공정별소요자재등록:값들, 임시:임시들(값들, ['제품명','제품번호','공정차수','BOM차수','공정흐름유형']) }); }
    return 줄; }),
  /* 12 외주계약등록 — 한 건 = 외주거래처 하나(머리 사업단위·외주거래처 + 공정별 계약 줄) · 외주거래처가 빈 줄은 안 넣음 */
  외주계약:보내기틀('외주계약', () => { if(!확정()) return null; const 짠 = 계산시트['외주계약등록'].짜(); if(!짠) return null; const 묶 = new Map();
    for(const r of 짠['']){ const v = 칸글(r[3]); if(!v || 꼭있음(r) || (r[외단열] && r[외단열].못)) continue; if(!묶.has(v)) 묶.set(v, { 사업단위:칸글(r[2]), 줄:[] });
      묶.get(v).줄.push({ 제품명:칸글(r[0]), 제품번호:칸글(r[1]), 공정차수:칸글(r[4]), 공정:칸글(r[5]), 외주품명:칸글(r[6]), 외주품번:칸글(r[7]), 단위:'', 통화:칸글(r[8]), 정산기준:칸글(r[9]), 부가세포함여부:칸글(r[10]), 외주단가:칸글(r[11]), 적용시작일:칸글(r[12]) }); }
    return [...묶].map(([v, z]) => ({ 열쇠:v, 상태:'보냄', 외주계약등록:{ 사업단위:z.사업단위, 외주거래처:v, 공정별계약:z.줄 },
      임시:[...new Set([].concat(...z.줄.map(x => 임시들(x, ['제품번호','공정차수','공정','통화','정산기준','외주단가','적용시작일']))))] })); })
};
function 모두보내기(){ for(const k in 보내기들) 보내기들[k].쓰기(); }   /* v2.199.0 보내기허락 없으면 아무것도 안 함 */
let 보내기허락 = false;
async function 보내기다쓰기(흐){   /* v2.224.0 흐 = 그 흐름 줄만 · v2.199.0 등록저장 — 보내기 메뉴 모두 셈해 쓰고 끝날 때까지 기다림 · 하나라도 셈 못 함·못 씀 = 그 이름들 */
  if(!입력쓸만()) return ['손으로 고친 값 못 읽음'];   /* v2.381.0 자동 값만 넘어가지 않게 */
  if(!폼상태쓸만()) return ['입력폼 상태 못 읽음'];   /* v2.426.0 */
  if(!공정쓸만()) return ['입력폼 공정흐름 못 읽음'];   /* v2.276.0 */
  if(!조립단가읽음) return ['조립비·철물비 못 읽음(입력폼 승인된 로그인 필요)'];   /* 빈 외주단가가 넘어가지 않게 */
  if(!본사재단자재) return ['현진 구매+가공품목 못 읽음'];   /* v2.377.0 재단 자재를 모른 채 외주계약이 넘어가지 않게 */
  const 못 = []; 보내기허락 = true; 보내기흐름 = 흐 === '조혼' ? '조혼' : '기존';
  const 잰 = window.보내기잰 = {}; let t = Date.now(); const 재 = n => { const u = Date.now(); 잰[n] = Math.round((u - t) / 100) / 10; t = u; };   /* v2.374.0 보내기 안 걸린 초(등록저장 「걸린」 에 붙음) */
  try{ await 흐름표지쓰기(); 재('보내기 흐름표지'); 흐름번메모 = 전체로(흐름번셈속); 재('보내기 흐름셈');   /* 흐름표지(옛 조혼) 쓴 뒤 셈 — 각 보내기가 부르던 흐름번셈과 같은 값 */
    const 키 = Object.keys(보내기들), 일 = 키.map(k => { const u = Date.now(), p = 보내기들[k].쓰기(); 잰['보내기 셈 ' + k] = Math.round((Date.now() - u) / 100) / 10; return p; }); t = Date.now();   /* v2.370.0 9가지를 차례로 → 한꺼번에(셈은 그대로 차례, 쓰기 기다림만 겹침) */
    흐름번메모 = null; const 결 = await Promise.all(일); 재('보내기 쓰기');
    키.forEach((k, i) => { const r = 결[i]; if(r === '안됨' || r === '못씀' || r === '막음') 못.push(k + ' ' + r); }); }
  finally{ 보내기허락 = false; 보내기흐름 = null; 흐름번메모 = null; }
  return 못; }
function 보내기준비(){ return 흐름표지 !== undefined && Object.values(보내기들).every(b => b.준비()); }
function 공개자재구독(){}   /* v2.186.0 공개 사본 안 읽음(로그인 전 = 빈 값) */
/* ── v2.5.0 기본구매처 ──
   거래처 = 입력폼 거래처등록 erp_vendors status 완료(로그인 공유, ylwGone 뺌) · 못 읽으면 공개 사본 발주역입력_영림원폼/_영림원거래처(폐업 뺌).
   외주목록 = 그중 거래처종류에 외주가공거래처 → 반제품 기본구매처 드롭. 제품 줄 값 = 업체별 단품명 업체 → 같은 거래처명(없으면 업체 이름 그대로 — 임시). */
let 폼거래처 = null, 공개거래처 = [], 외주목록 = [], 거래처이름 = new Set(), 단품업체 = null, 품목열쇠 = '', 단품업체들 = new Map(), 제품번호들 = new Set();
function 거래처정리(){
  const 목 = 폼거래처 || 공개거래처, 본 = new Set(); 외주목록 = []; 거래처이름 = new Set();
  for(const r of 목){ if(!r.name) continue; 거래처이름.add(r.name);
    if(r.kinds.includes('외주가공거래처') && !/^T/.test(r.name) && !본.has(r.name)){   /* v2.5.1 T 시험 거래처 뺌 */ 본.add(r.name); 외주목록.push({ code:r.name, name:r.sangho && r.sangho!==r.name ? r.sangho : '', spec:'' }); } }
  외주목록.sort((a,b) => a.code.localeCompare(b.code));
  품목다시();
  try{ if(고른==='본사창고관리') 계산그리기(고른); }catch(e){}   /* v2.79.0 위탁거래처 목록 */
}
window.폼거래처받음 = (줄) => {
  const 트 = v => String(v ?? '').trim();
  폼거래처 = 줄 ? 줄.filter(r => !r.ylwGone).map(r => ({ name:트(r.name), sangho:트(r.sangho), kinds:Array.isArray(r.kinds) ? r.kinds : [] })) : null;
  거래처정리();
};
function 공개거래처구독(){}   /* v2.186.0 공개 사본 안 읽음(로그인 전 = 빈 값) */
const 업체거래처 = u => 별명(u);
/* v2.215.0 — 제품 줄 기본구매처 = 업체별 단품명 업체가 「본사」·「본사-…」 이면 빈칸(화면·보내기) · 그 밖 = 업체 → 거래처명 그대로 · 본사 조립 판단(o.구)은 그대로 */
const 본사업체 = u => /^본사(-|$)/.test(String(u ?? '').trim());
const 제품구매처 = p => { const u = 단품업체 && 단품업체.get(원번(p)); return !u || 본사업체(u) ? '' : 업체거래처(u); };
const 구매처없음 = v => { v = String(v ?? '').trim(); return !!v && 거래처이름.size > 0 && !거래처이름.has(v); };   /* v2.215.0 영림원 거래처(입력폼 거래처등록 완료)에 없는 기본구매처 = 빨강 */   /* 업체 이름 = 거래처명 글자 그대로 맞춤(찾았는지는 거래처이름 Set 으로 봄) · v2.5.2 유한가구 → 진아산업 */
/* 업체별 단품명 또는 거래처가 바뀌면 품목등록업로드 표를 다시 만든다(줄 차례·제품 기본구매처가 바뀔 수 있음) */
function 품목다시(){
  const 열 = JSON.stringify([단품업체 ? [...단품업체] : null, [...거래처이름].sort()]);
  if(열===품목열쇠) return; 품목열쇠 = 열;
  if(!받은[품목시트] || !품목칸 || 품목조각.some(x => !x) || !품목조각.length) return;
  품목표다시();   /* v2.119.1 */
}
const 자재찾기 = c => 자재목록.합판.find(m => m.code===c) || 자재목록.필름.find(m => m.code===c) || null;

function 입력구독(){
  const { doc, onSnapshot } = window.fbRead;
  onSnapshot(doc(window.db, ...창고자리, '_동일속성'), d => { const 새 = (d.exists() && d.data().묶음) || {};   /* v2.96.0 */
    if(JSON.stringify(새) === JSON.stringify(동일묶음)) return; 동일묶음 = 새; 동일짝셈(); 고른제품바뀜(); 칸칠(); }, () => {});
  onSnapshot(doc(window.db, 'artifacts','vivivic-4b7ef','public','data','발주역입력_조혼생산제품정보', '_보내기'), d => {   /* v2.159.0 조혼생산제품정보 메뉴 체크 줄 */
    const 줄 = (d.exists() && d.data().줄) || [], 글자 = JSON.stringify(줄); if(글자 === 조혼판) return; 조혼판 = 글자;
    조혼원 = 줄; 조혼줄 = 줄.map(r => ({ v:r.v || [], 행:r.행, 조혼:true })); 조혼값 = new Map(줄.map(r => [r.열쇠, r.값 || {}])); 셈기억.clear(); 조혼맞춤예약();
    if(!품목원.length || 품목원.some(x => !x)) return;
    캐시비움(); 품목조각 = 공통적용(); 셈기억.clear(); 캐시비움(); try{ if(받은[품목시트]) 품목표다시(); }catch(e){}
    try{ 고른제품바뀜(); }catch(e){} }, () => {});
  onSnapshot(doc(window.db, 'artifacts','vivivic-4b7ef','public','data','발주역입력_조혼생산제품정보', '_가공단가'), d => { 조혼단가줄 = (d.exists() && d.data().줄) || []; }, () => {});   /* v2.249.0 조혼단가 */
  onSnapshot(doc(window.db, 'artifacts','vivivic-4b7ef','public','data','발주역입력_조혼생산제품정보', '_입력'), d => { const 옛 = JSON.stringify((조혼입력 || {}).단품 || {}); 조혼입력 = d.exists() ? d.data() : {}; if(JSON.stringify(조혼입력.단품 || {}) !== 옛) 고른제품바뀜(); 조혼맞춤예약(); }, () => {});   /* v2.237.0 */
  onSnapshot(doc(window.db, ...창고자리, '_고른제품'), d => { const 새 = d.exists() && Array.isArray(d.data().제품) ? d.data().제품.map(String) : null, 글자 = JSON.stringify(새);   /* v2.94.0 */
    if(글자 === 고른제품글) return; 고른제품글 = 글자; 고른제품 = 새 ? new Set(새) : null; 정렬모두풀기(); 고른제품바뀜(); }, () => {});
  입력나눔구독();   /* v2.105.0 _입력 → 발주역입력_영림원품목등록_입력/{조각} */
  공개자재구독(); 재공품구독(); 워크센터구독();   /* v2.43.0 · v2.53.0 */
  for(const k in 보내기들) 보내기들[k].구독();   /* v2.56.0 */
  onSnapshot(doc(window.db, ...보내기자리, '_흐름'), d => { 흐름표지 = d.exists() ? d.data() : null; 흐름상태예약(); }, () => {});   /* v2.224.0 */
  if(window.폼자재대기) window.폼자재받음(...window.폼자재대기);
  if(window.폼품목대기) window.폼품목받음(...window.폼품목대기);   /* v2.122.0 */
  공개거래처구독();
  공정목록구독();
  if(window.폼공정대기) window.폼공정받음(...window.폼공정대기);   /* v2.22.0 */
  원장구독();   /* v2.9.0 */
  로앤구독();   /* v2.90.0 */
  AMT명세구독(); AMT연결구독();   /* v2.361.0 · v2.366.0 */
  if(window.자재매입순위) window.자재매입순위.구독(window.db, window.fbRead, () => {});   /* v2.29.0 드롭을 열 때 정렬 */
  if(window.폼거래처대기) window.폼거래처받음(...window.폼거래처대기);
}

/* 품목등록업로드 표의 입력 칸을 지금 값으로 */
/* ── v2.8.0 공정흐름 자동
   · 부속명 = 반제품 품명의 마지막 「_」 뒤(예 _상판 · _도어L · _백판넬(2.7t)). 바탕 = 부속명 끝 영문 대문자 뺀 것(도어L·도어R·도어 → 도어, 이동선반L/S → 이동선반).
   · 규칙은 늘 지금 사람이 넣은 값(_입력 · 저장 중 값 포함)에서 셈 — 고정표 없음. 같은 부속명 값이 하나로 모이면 그 값,
     그 부속명 값이 없으면 같은 바탕 값이 하나로 모일 때 그 값. 값이 갈리면(둘 이상) 안 채움. 목록 밖 값은 규칙에 안 씀.
   · 빈 칸에만 보임(옅은 글자, 마우스 = 근거) · 저장 안 함 → 사람 값이 바뀌면 바로 따라 바뀜. 드롭에서 고르거나 붙여넣으면 사람 값(파랑)이 됨. 복사 = 보이는 값. */
let 공꼬리 = new Map();   /* 반제품 품번 → 부속명 */
const 바탕 = t => t.replace(/[A-Z]+$/, '') || t;
let 공규칙 = null;
function 공규칙셈(){
  const 꼬 = new Map(), 바 = new Map(), 넣 = (m,k,v,p) => { if(!m.has(k)) m.set(k, new Map()); const x = m.get(k); x.set(v, (x.get(v)||new Set()).add(p)); };
  for(const [p,t] of 공꼬리){ const v = 원값(p,'공정흐름').trim();   /* v2.96.0 손 값만 */ if(!v || !공정목록.includes(v) || AMT통합인(v)) continue;   /* v2.371.1 AMT통합가공 = 그 제품만 고른 흐름 — 배우면 다른 제품 같은 부속명으로 번지고, 값이 갈려 원래 자동값도 사라짐 */ 넣(꼬,t,v,p); 넣(바,바탕(t),v,p); }
  공규칙 = { 꼬, 바 }; 셈기억.clear();
}
function 공자동(p){   /* → {v, 근거} 또는 null */
  if(값(p,'공정흐름').trim()) return null;
  const t = 공꼬리.get(p); if(!t) return null;
  if(!공규칙) 공규칙셈();
  const 하나 = (x, 이름) => x && x.size===1 ? (([v,ps]) => ({ v, 근거:`자동 — _${이름} ${ps.size}줄` }))([...x][0]) : null;
  const 꼬 = 공규칙.꼬.get(t);
  const 배 = 꼬 ? 하나(꼬, t) : 하나(공규칙.바.get(바탕(t)), 바탕(t)); if(배) return 배;
  if(본재중 || !공정목록.includes('재단')) return null;   /* v2.377.0 합판코드 값이 다시 공정흐름을 물음(NC빈칸) → 한 번만 */
  본재중 = true; try{ return 본사재단(p, '재단') ? { v:'재단', 근거:'자동 — 현진 구매+가공 재단 자재' } : null; }finally{ 본재중 = false; }
}
/* v2.7.0 목록에 없는 공정흐름 값 = 빨강 + title (값은 그대로) */
const 공밖 = p => { const v = 값(p,'공정흐름').trim(); return 공정읽음 && !!v && !공정목록.includes(v); };
function 공정칠(){
  const 통 = 받은[품목시트]; if(!통 || !통.querySelector) return;
  공규칙셈();
  통.querySelectorAll('td.편[data-k="공정흐름"]').forEach(td => {
    const 밖 = 공밖(td.parentNode.dataset.p) && !td.classList.contains('편집중');
    const 자 = !td.classList.contains('편집중') && 공자동(td.parentNode.dataset.p);   /* v2.8.0 */
    if(!td.classList.contains('편집중')) 글넣기(td, 자 ? 자.v : 값(td.parentNode.dataset.p, '공정흐름'));
    td.classList.toggle('공자동', !!자);
    td.classList.toggle('목록밖', 밖); if(밖) td.title = '입력폼 공정흐름에 없음'; else if(자) td.title = 자.근거; else td.removeAttribute('title');
  });
  통.querySelectorAll('td.편[data-k="공정흐름"]').forEach(td => { if(td.classList.contains('편집중')) return; const p = td.parentNode.dataset.p, 모 = [...(색모.get(p) || [])].filter(제켬); if(!모.length) return;   /* v2.364.0 */
    if(제통합줄(p)){ const 손 = !!원값(p, 부흐름칸).trim(); if(제통합흐름(p) && !손){ td.classList.add('공자동'); td.title = '제품 공정흐름 「' + AMT조립 + '」 — 원래 흐름 「' + (본흐름(p) || '빈칸') + '」'; } }
    else if(!조혼값.has(p)) td.title = '다른 제품도 함께 쓰는 부속 — 그대로 둠'; });
  통.querySelectorAll('td[data-k="' + 제흐름칸 + '"]').forEach(td => { if(td.classList.contains('편집중')) return; const p = td.parentNode.dataset.p, 왜 = 제흐름왜(p);
    글넣기(td, 값(p, 제흐름칸)); td.classList.toggle('편', !왜); td.classList.toggle('드롭칸', !왜); td.classList.toggle('막음', !!왜); td.dataset.알림 = 왜; td.title = 왜 || (제켬(p) ? '화면 표시 — 영림원·입력폼 제품 흐름은 「조립」' : ''); });
  엣지칠(); 필름칠(); 합판칠(); 보링칠(); 동일칠(); 투입칠(); 기본꼭칠(); 고정칠(); if(window.추천칠) 추천칠(통);   /* v2.241.0 고정칠 · v2.40.0 · v2.41.0 · v2.51.0 · v2.90.0 · v2.96.0 · v2.99.0 */
  const 머 = 통.querySelector('th.단서:not(.소요):not(.두께):not(.엣지):not(.보링)');   /* v2.22.0 입력폼 공정흐름을 못 읽음 = 주황 머리 */
  if(머){ 머.title = 공정못 ? '입력폼 공정흐름을 읽지 못함 — ' + 공정못 : '영림원 칸 아님 — BOM 연동용 · 목록 = 입력폼 공정흐름 완료'; }
  BOM공정칠();
}
/* v2.22.0 목록 = 입력폼 공정흐름 완료 — 로그인 있으면 erp_flows(폼공정), 없거나 못 읽으면 공개 사본 발주역입력_영림원폼/_공정흐름(공개공정, 입력폼·결과맞추기.py 가 씀) */
let 폼공정 = null, 공개공정 = null, 폼공정왜 = '', 공개공정왜 = '', 공정못 = '';
function 공정목록받기(){
  const 목 = 폼공정 || 공개공정;
  공정읽음 = !!목; 공정목록 = 목 ? [...new Set(목)] : []; 셈기억.clear();
  공정못 = !목 && 폼공정왜 && 공개공정왜 ? 폼공정왜 + ' · ' + 공개공정왜 : '';   /* 둘 다 못 읽었을 때만 */
  공정칠();
}
/* v2.276.0 로그인 풀림·읽기 오류·빈 목록이 오면 목록이 [] 로 비어 자동 공정흐름이 모두 빈칸이 되던 것(빈 목록은 「읽음」 으로 쳐서 등록저장도 열려 있었음).
   고침 = 좋은 목록(1개 이상)만 받아들임 · 한 번 받은 목록·흐름상세는 안 비움 · 공정끊김(마지막 받기가 좋지 않음) 동안 등록저장·보내기 막음(공정쓸만) · 한 번도 못 받음 = 공정읽음 false(표 안 보임 — 받음보기) */
let 공정끊김 = '';
const 공정쓸만 = () => 공정읽음 && !공정끊김;
window.폼공정받음 = (줄, 왜) => {
  const 트 = v => String(v ?? '').trim();
  if(!줄 || !줄.some(r => !r.ylwGone && 트(r.name))){ 공정끊김 = 왜 || (줄 ? '빈 목록' : '입력폼 못 읽음'); if(!폼공정){ 폼공정왜 = 공정끊김; 공정목록받기(); } try{ if(window.등록저장칠) 등록저장칠(); }catch(e){} return; }
  공정끊김 = '';
  폼공정 = 줄 ? 줄.filter(r => !r.ylwGone && 트(r.name)).sort((a,b) => String(a.createdAt||'').localeCompare(String(b.createdAt||'')) || 트(a.name).localeCompare(트(b.name))).map(r => 트(r.name)) : null;
  폼공정왜 = 줄 ? '' : (왜 || '입력폼 못 읽음');
  흐름상세 = new Map();   /* v2.26.0 흐름 이름 → 공정(rows 공정순서 차례) — 계산 시트 · BOM 공정 칸 */
  if(줄) for(const r of 줄){ const n = 트(r.name); if(!n || r.ylwGone || 흐름상세.has(n)) continue;
    const a = (Array.isArray(r.rows) ? r.rows : []).filter(x => x && 트(x.proc)).map((x, i) => [Number(x.seq) || i+1, 트(x.proc)]).sort((a, b) => a[0]-b[0]).map(x => x[1]);
    if(a.length) 흐름상세.set(n, a); }
  공정목록받기();
};
function 공정목록구독(){}   /* v2.186.0 공개 사본 안 읽음(로그인 전 = 빈 값) */

/* v2.399.0 같은 글이면 안 씀 — 칸 3,200개를 다시 쓰면 값이 같아도 브라우저가 표 전체를 다시 놓음(한 번 약 1초) */
function 글넣기(td, v){ v = String(v ?? ''); if(td.textContent !== v) td.textContent = v; }
function 칸칠(){ return 잠김모아(칸칠속); }   /* v2.402.0 */
function 칸칠속(){
  const 통 = 받은[품목시트]; if(!통 || !통.querySelector) return;
  통.querySelectorAll('td.편').forEach(td => {
    if(td.classList.contains('편집중')) return;
    const p = td.parentNode.dataset.p, k = td.dataset.k;
    if(k !== '공정흐름' && !(수량칸(k) && td.dataset.반 === '1')) 글넣기(td, 값(p,k));   /* 이 두 칸 글 = 바로 아래 공정칠·보링칠 */
  });
  공정칠();
}
let BOM거름 = '', BOM원 = null;   /* v2.20.0 BOM거름 = 지금 BOM 표를 짠 줄 값(JSON) — 다르면 BOM다시 가 다시 만듦 */
/* v2.14.0 조립 줄 = 품목등록업로드 반제품 줄(모품목(상위 품번) · 투입수량)로 짬. 다 받기 전엔 null.
   1116-2 236줄 · 1119 386줄 모두 원본 BOM 조립 줄과 30칸이 같음(소수 투입수량 0.111… = 분자 1 / 분모 9 꼴로 바꿔 같게 함). */
function 분수(q){
  const n = Number(q); if(q==null || String(q).trim()==='' || !isFinite(n)) return [q, 1];
  if(Number.isInteger(n)) return [n, 1];
  for(let d=2; d<=1000; d++){ const a = Math.round(n*d); if(Math.abs(n*d - a) < 1e-6) return [a, d]; }
  return [n, 1];
}
function 조립짜기(칸){
  if(!품목칸 || !품목조각.length || 품목조각.some(x => !x)) return null;
  const I = k => 품목칸.indexOf(k), J = k => 칸.indexOf(k);
  const ni = I('품명'), pi = I('품번'), ai = I('품목자산분류'), gi = I('규격'), ui = I('기준단위'), mi = I('모품목(상위 품번)'), qi = I('투입수량');
  if([ni,pi,ai,mi,qi].some(i => i<0)) return null;
  const 줄 = [].concat(...품목조각), 제 = new Map(), 순 = new Map(), out = [];
  for(const r of 줄){ const p = String(r.v[pi]??'').trim(); if(p && !제.has(p) && String(r.v[ai]??'').trim()==='제품') 제.set(p, r.v); }
  const 진합 = new Map();   /* v2.233.0 한 제품에 같은 진아 공통반자재로 묶인 부속이 여럿(도어L·R) = 조립 한 줄 · 투입수량 = 부속 줄 합(하나라도 빈칸이면 빈칸) */
  const 줄수 = r => { const q = String(r.v[pi]??'').trim(), m = String(r.v[mi]??'').trim(), k = '투입수량@' + m; return (원값(q, k).trim() || (r.공원 ? 원값(r.공원, k).trim() || String(r.v[qi]??'').trim() : '') || 값(q, k)).trim(); };
  for(const r of 줄){ const g = r.공묶 && 공통묶음들().find(x => x.id === r.공묶); if(!g || !g.진아) continue;
    const 열 = String(r.v[mi]??'').trim() + '\t' + String(r.v[pi]??'').trim(); if(!진합.has(열)) 진합.set(열, []); 진합.get(열).push(r); }
  const 합수 = rs => { const a = rs.map(줄수); return a.every(x => x !== '' && isFinite(Number(x))) ? String(Math.round(a.reduce((t, x) => t + Number(x), 0) * 1e6) / 1e6) : ''; };
  const 놓은 = new Set();
  for(const r of 줄){
    if(r.판 || String(r.v[ai]??'').trim()!=='반제품') continue;   /* v2.393.0 판 = 도어 밑 */
    const m = String(r.v[mi]??'').trim(), p = 제.get(m); if(!p) continue;
    const 열 = m + '\t' + String(r.v[pi]??'').trim(), 여럿 = (진합.get(열) || []).length > 1;
    if(여럿){ if(놓은.has(열)) continue; 놓은.add(열); }
    순.set(m, (순.get(m)||0) + 1);
    const 투 = 여럿 ? 합수(진합.get(열)) : 값(String(r.v[pi]??'').trim(), '투입수량@' + m).trim();   /* v2.18.0 화면에 보이는 투입수량(사람 값)만 — 원본 시트 값 안 씀 */
    const v = Array(칸.length).fill(null), 둠 = (k, x) => { const i = J(k); if(i>=0) v[i] = x; }, [자, 모] = 투 ? 분수(투) : [null, null];
    둠('모품목명', p[ni]); 둠('모품목번호', m); 둠('모품목규격', gi>=0 ? p[gi] : null); 둠('모품목BOM차수', '00'); 둠('모품목단위', ui>=0 ? p[ui] : null);
    둠('공정', '조립'); 둠('표시순서', 순.get(m)); 둠('하위품명', r.v[ni]); 둠('하위품번', r.v[pi]); 둠('하위규격', gi>=0 ? r.v[gi] : null);
    둠('하위BOM차수', '00'); 둠('투입단위', ui>=0 ? r.v[ui] : null); 둠('소요량(분자)', 자); 둠('소요량(분모)', 모);
    둠('사내Loss율', 0); 둠('사외Loss율', 0); 둠('비고', '반제품 투입');
    out.push({ 행:'조립', v, 자동:true, 합:여럿 });
  }
  return { 줄:out, 제 };
}
/* ── v2.20.0
   BOM 표 = 품목등록업로드 화면에 보이는 값만으로 짬. 원본 BOM 시트 줄·원부자재 탭·숨은 원래 합판/필름 코드는 안 씀(창고에는 그대로).
   · 조립 줄 = 조립짜기()(v2.14 · v2.18 그대로 — 품명·품번·규격·기준단위·모품목·소요량(투입수량) 입력).
   · 가공 줄 = 반제품 품번마다(처음 줄) 합판코드 입력이 있으면 「재단」 줄 1 · 필름코드 입력이 있으면 「엣지」 줄 1. 코드 없으면 그 줄 없음.
     모품목명·번호·규격·단위 = 그 반제품 줄 · BOM차수 00 · 표시순서 = 그 반제품 안 차례(재단 1 · 엣지 2, 재단 없으면 엣지 1) · 하위BOM차수 00 · Loss 0 0 ·
     하위품번 = 코드 · 하위품명·하위규격 = 입력폼 자재 완료(드롭 목록 자재찾기) 이름·규격, 못 찾으면 빈칸 ·
     재단: 투입단위 EA · 분자 1 · 분모 = 화면 재단률 칸 값(에이엠티 셈, 못 셈이면 화면이 보이는 엑셀 값) · 비고 「원장 1매에서 N개」 · 재단률 없으면 분자·분모·비고 빈칸.
     엣지: 투입단위 M · 분자 = 화면 「필름 소요량(M)」 · 분모 1 · 소요량 없으면 분자·분모 빈칸 · 비고 빈칸.
     공정 칸은 BOM공정칠 이 공정흐름으로 채움(v2.11 규칙, 재단/엣지 가름 = 이 줄이 합판 줄인지 필름 줄인지). */
function 가공만들기(칸){   /* → Map 반제품 품번 → [줄] (품목을 다 받기 전엔 null) */
  if(!품목칸 || !품목조각.length || 품목조각.some(x => !x)) return null;
  공규칙셈();
  const I = k => 품목칸.indexOf(k), J = k => 칸.indexOf(k), 글 = (v, i) => i<0 ? '' : String(v[i]??'').trim(), out = new Map();
  const ni = I('품명'), pi = I('품번'), ai = I('품목자산분류'), gi = I('규격'), ui = I('기준단위'), mi = I('모품목(상위 품번)'), ri = I('재단률'), li = I('필름 소요량(M)');
  for(const r of [].concat(...품목조각)){
    const p = 글(r.v, pi); if(!p || out.has(p) || 글(r.v, ai)!=='반제품') continue;
    const 줄 = [], 합 = 값(p,'합판코드').trim(), 필 = 값(p,'필름코드').trim();
    const f = BOM흐름(p), 공들 = 흐름공정(f.v).공들;   /* v2.21.0 화면 공정흐름(사람·자동) · v2.26.0 공정 이름 = 입력폼 흐름 상세(없으면 이름을 나눔) */
    /* v2.50.0 공정 단계별 구조(11-23 시험: 재공품 BOM 모품목 저장됨, b3fd630).
       모품목 = 그 공정에서 나오는 물건(마지막 공정 앞 = 재공품 「품명_가공명」·품번 접미사 — 자재등록(재공품) 탭과 같은 값, 마지막 = 반제품 자신) · 공정 = 그 공정 하나 ·
       하위 = 그 공정에 들어가는 것: 앞 공정 재공품(1/1 임시) + 재단이면 원장 합판(재단률) · 엣지면 필름(필름 소요량 계산). 하위 없는 단계는 줄 없음. 품번 빈 재공품 = 빨강(td.꼭). */
    const 명 = 글(r.v, ni), 규 = gi>=0 ? r.v[gi] : null, 단 = ui>=0 ? r.v[ui] : null, 끝 = 공들.length - 1;
    const 재규 = i => 저값(재공번(p, 공들[i]) || '#' + `${명}_${공들[i]}`, '재규격', String(규 ?? '').trim()) || null;   /* v2.67.0 재공품 규격(자재등록(재공품) 탭 값) */
    const 단계모 = i => i < 끝 ? { 명:`${명}_${공들[i]}`, 번:재공번(p, 공들[i]), 규:재규(i), 단:'EA', 재:true, 공:공들[i] } : { 명, 번:p, 규, 단, 재:false, 공:공들[i] };
    공들.forEach((공, i) => {
      const 모 = 단계모(i); let 순 = 0;
      const 새 = (행, 하) => { const v = Array(칸.length).fill(null), 둠 = (k, x) => { const q = J(k); if(q>=0) v[q] = x; }, 꼭 = new Set(), 말 = {};
        둠('모품목명', 모.명); 둠('모품목번호', 모.번 || null); 둠('모품목규격', 모.규); 둠('모품목BOM차수', '00'); 둠('모품목단위', 모.단);
        둠('공정', 공); 둠('표시순서', ++순); 둠('하위BOM차수', '00'); 둠('사내Loss율', 0); 둠('사외Loss율', 0);
        둠('하위품명', 하.명 || null); 둠('하위품번', 하.번 || null); 둠('하위규격', 하.규 || null); 둠('투입단위', 하.단);
        if(하.자 != null && 하.자 !== ''){ 둠('소요량(분자)', 하.자); 둠('소요량(분모)', 하.모); }
        if(하.비) 둠('비고', 하.비);
        if(하.임){ 꼭.add(J('하위품번')); 말[J('하위품번')] = '임시 — 단가표 가공품 품번 정하기 전'; }   /* v2.314.0 */
        if(모.재 && !모.번){ 꼭.add(J('모품목번호')); 말[J('모품목번호')] = 재공번없말(모.공); }
        if(하.재 && !하.번){ 꼭.add(J('하위품번')); 말[J('하위품번')] = 재공번없말(하.공); }
        if(하.재){ const 왜 = '임시 — 재공품 1개 → 다음 공정 1개(기록 11-21 「백판넬 1개 몫」)'; 말[J('소요량(분자)')] = 왜; 말[J('소요량(분모)')] = 왜; }
        줄.push({ 행, v, 가공:true, 필:행==='엣지', 빈:행==='재공', 공, 투:공, m:p, 꼭, 말, 재모:모.재 }); };
      if(i > 0){ const 앞 = 단계모(i-1); 새('재공', { 명:앞.명, 번:앞.번, 규:앞.규, 단:'EA', 자:1, 모:1, 재:true, 공:앞.공 }); }
      if(공==='재단' || 공==='재공품재단'){ const 짝 = 합 ? 가공쌍.get(합) : null, 원번 = 짝 || 합, 자 = 원번 ? 자재찾기(원번) : null,   /* v2.51.0 재공품재단 = 합판코드 칸의 구매+가공 재공품(백판넬 ← 백색코 합판)이 들어감 */ 재 = 재단셈(p, 글(r.v, mi), 글(r.v, gi)), n = 재.n || '';   /* v2.109.0 시트 재단률 대체 없앰 */   /* 화면 재단률 칸과 같은 값(재단칠) */
        새('재단', { 명:자 && 자.name, 번:원번, 규:자 && 자.spec, 단:'EA', 자:n ? 1 : null, 모:n || null, 비:n ? `원장 1매에서 ${n}개` : null });
        if(짝){ const 가 = 자재찾기(합);   /* v2.173.0 구매+가공 = 원장 한 장 + 가공 한 장 */
          새('재단', { 명:가 && 가.name, 번:합, 규:가 && 가.spec, 단:'EA', 자:n ? 1 : null, 모:n || null, 비:n ? `가공 — 원장 1매에 1장 · 원장 1매에서 ${n}개` : null }); } }
      if(공==='엣지'){ const 자 = 필 ? 자재찾기(필) : null, 량 = 필름값(p, 규 || '');   /* v2.42.0 화면 필름 소요량 계산값 */
        새('엣지', { 명:자 && 자.name, 번:필, 규:자 && 자.spec, 단:'M', 자:량 || null, 모:량 ? 엣지분모(필, 자 && 자.spec) : null }); }
      { const 판 = 판지도.get(p); if(판) for(const w of 판.자재){ const 자 = 자재찾기(w.번), 량 = Number(w.량) > 0 ? Number(w.량) : null;   /* v2.393.0 */
        새('NC', { 명:자 && 자.name, 번:w.번, 규:자 && 자.spec, 단:'EA', 자:량 && 1, 모:량, 비:량 ? `원장 1매에서 ${량}개` : null }); } }
      if(접미열쇠(공) === 'nc멤브레인'){ const g = 공통번묶(p); if(g && g.진아){   /* v2.233.0 진아 공통반자재 자신의 NC멤브레인 = 원장 + 필름(제품 BOM 에는 완성 반자재만) */
        const 적힌 = new Set(진아원장줄(g).map(x => x.번));   /* v2.418.0 짝 원장이 단가표에 따로 적혀 있으면 그 줄만(두 번 소진 막음) */
        for(const w of 진아원장줄(g)){ 새('NC', { 명:w.명, 번:w.번, 규:w.규, 단:'EA', 자:w.량 ? 1 : null, 모:w.량 || null, 비:w.량 ? `원장 1매에서 ${w.량}개` : null, 임:w.임 });
          const 짝 = 가공쌍.get(w.번), 원 = 짝 ? 자재찾기(짝) : null;   /* v2.321.0 구매+가공 가공품 밑 = 짝 원장 한 장(같은 1/n — 현진 재단 줄과 같음) · 짝 = 보드매입현황 _가공품목_ 저장값 */
          if(짝 && !적힌.has(짝)) 새('NC', { 명:원 && 원.name, 번:짝, 규:원 && 원.spec, 단:'EA', 자:w.량 ? 1 : null, 모:w.량 || null, 비:w.량 ? `원장 — 가공 1매에 1장 · 원장 1매에서 ${w.량}개` : null }); }
        for(const f of 진아필름줄(g)) 새('NC', { 명:f.명, 번:f.번, 규:f.규, 단:'M', 자:1, 모:f.량, 비:`필름 1M에서 ${f.량}개` }); } }   /* v2.229.0 */
      if(통합흐름(f.v)){   /* v2.160.0 공정흐름 조혼가공통합 = 그 한 공정 소요자재 = 원장(합판코드·재단률) + 엣지필름(필름코드·필름 소요량, 엣지 있을 때) — 1119 「가공」 한 공정 밑 합판·필름 꼴 */
        const 자 = 합 ? 자재찾기(합) : null, 재 = 재단셈(p, 글(r.v, mi), 글(r.v, gi)), n = 재.n || '';
        새('재단', { 명:자 && 자.name, 번:합, 규:자 && 자.spec, 단:'EA', 자:n ? 1 : null, 모:n || null, 비:n ? `원장 1매에서 ${n}개` : null });
        const 엣0 = AMT통합인(f.v) && (엣지없부속(p) || (값(p,'엣지W').trim() === '0' && 값(p,'엣지D').trim() === '0'));   /* v2.361.0 엣지 없는 부속 = 필름 줄 없음 */
        if(엣지있음(p) && !엣0){ const 자2 = 필 ? 자재찾기(필) : null, 량 = 필름값(p, 규 || ''); 새('엣지', { 명:자2 && 자2.name, 번:필, 규:자2 && 자2.spec, 단:'M', 자:량 || null, 모:량 ? 엣지분모(필, 자2 && 자2.spec) : null }); } }
    });
    out.set(p, 줄);
  }
  return out;
}
function BOM줄짜기(칸){   /* 조립 줄(제품마다) 뒤에 그 반제품들의 가공 줄 · 제품 없는 반제품 가공 줄은 끝 */
  const 조 = 조립짜기(칸), 가 = 조 && 가공만들기(칸); if(!조 || !가) return null;
  const mi = 칸.indexOf('모품목번호'), bi = 칸.indexOf('하위품번'), 묶 = new Map(), 놓음 = new Set(), 줄 = [];
  for(const r of 조.줄){ const m = String(r.v[mi]??''); if(!묶.has(m)) 묶.set(m, []); 묶.get(m).push(r); }
  for(const rs of 묶.values()){ 줄.push(...rs);
    for(const r of rs){ const s = String(r.v[bi]??'').trim(); if(!놓음.has(s) && 가.has(s)){ 놓음.add(s); 줄.push(...가.get(s)); } } }
  for(const [s, rs] of 가) if(!놓음.has(s)) 줄.push(...rs);
  /* v2.68.0 하위유무 = 하위품번이 이 BOM 에 모품목으로 있으면 1(반제품·재공품), 없으면 0(원장·필름 등 자재). 하위품번 빈 줄 = 빈칸 */
  const hi = 칸.indexOf('하위유무');
  if(hi>=0){ const 모들 = new Set(줄.map(r => String(r.v[mi]??'').trim()).filter(Boolean));
    for(const r of 줄){ const s = String(r.v[bi]??'').trim(); r.v = r.v.slice(); r.v[hi] = s ? (모들.has(s) ? '1' : '0') : ''; } }
  return 줄;
}
/* v2.396.0 등록 완료(입력폼 「완료」) 품번 = BOM·소요자재 화면만 입력폼 문서 값 그대로 — 자동 규칙은 완료 품번에서 멈춰(완료잠긴번) 셈 값이 비거나 다름 · 보내기(BOM줄짜기·짜)는 안 바꿈 */
const 폼완문 = (n, p) => { const d = window.폼로그인 && window.폼결과 ? 폼결과.문서(n, p) : null; return d && d.status === '완료' && !d.ylwGone ? d : null; };
function 소요폼줄(짠){ if(!짠) return 짠;
  const 묶 = new Map(), 머리 = new Map(), 줄 = [];
  for(const r of 짠.소요자재){ const p = 칸글(r[1]); if(!묶.has(p)) 묶.set(p, []); 묶.get(p).push(r); }
  for(const r of 짠.공정){ const p = 칸글(r[1]); if(!머리.has(p)) 머리.set(p, r.slice(0, 8)); }
  for(const [p, 머] of 머리){ const d = 폼완문('소요자재', p); if(!d || !(d.mats || []).length){ 줄.push(...(묶.get(p) || [])); continue; }
    for(const m of d.mats){ const 뒤 = '@' + m.proc + '@' + m.ccode, 편 = (k, v) => ({ v:v ?? '', 편:{ p, k:k + 뒤 } });   /* 편 = 이 줄이 잠긴 품번 줄임을 잠김칠이 아는 자리(완료라 못 고침) */
      줄.push(머.slice(0, 7).concat([d.flow, m.order, m.proc, m.cname, m.ccode, m.cspec, m.inunit, m.qn, m.qd, 편('조달', m.supply), m.asset, m.srev, m.inLoss, m.outLoss, 편('위치', m.pos), 편('특이', m.note)])); } }
  return Object.assign({}, 짠, { 소요자재:줄 }); }
const BOM폼칸 = { 표시순서:'order', 공정:'proc', 하위품명:'cname', 하위품번:'ccode', 하위규격:'cspec', 하위BOM차수:'cver', 투입단위:'inunit', '소요량(분자)':'qn', '소요량(분모)':'qd', 사내Loss율:'inLoss', 사외Loss율:'outLoss', 적용시작일:'from', 적용종료일:'to', 조립위치:'pos', 비고:'note', 비고1:'note1', 비고2:'note2', 비고3:'note3', 비고4:'note4', 비고5:'note5', 기준단위:'baseUnit', 품목자산분류:'asset' };
function BOM화면줄(칸){ const 짠 = BOM줄짜기(칸); if(!짠) return 짠;
  const mi = 칸.indexOf('모품목번호'), 묶 = new Map(), 글 = r => String(r.v[mi] ?? '').trim();
  for(const r of 짠){ const p = r.m || 글(r); if(!묶.has(p)) 묶.set(p, []); 묶.get(p).push(r); }
  for(const o of 보일품목() || []) if(!묶.has(o.p)) 묶.set(o.p, []);
  const 밖 = [], 놓음 = new Set();
  const 놓기 = p => { if(놓음.has(p)) return; 놓음.add(p); const rs = 묶.get(p), 제 = 폼완문('BOM', p); if(!제){ 밖.push(...rs); return; }
    const 번들 = new Set(((폼완문('소요자재', p) || {}).procs || []).map(x => String(x.pcode || '').trim()).filter(Boolean)); for(const r of rs) if(글(r)) 번들.add(글(r)); 번들.delete(p); 번들.add(p);   /* 앞 공정 재공품 → 자신 */
    for(const q of 번들){ const d = 폼완문('BOM', q); if(!d){ 밖.push(...rs.filter(r => 글(r) === q)); continue; }
      const 겉 = { 모품목명:d.pname, 모품목번호:d.pcode, 모품목규격:d.pspec, 모품목BOM차수:d.pver, 모품목단위:d.punit };
      for(const y of d.rows || []) 밖.push({ v:칸.map(k => k in 겉 ? 겉[k] : k === '하위유무' ? (y.hasSub ? '1' : '0') : k in BOM폼칸 ? y[BOM폼칸[k]] ?? '' : ''), m:p, 폼:true, 재모:q !== p }); }
    for(const y of 제.rows || []) if(묶.has(y.ccode)) 놓기(y.ccode); };   /* 제품 바로 아래 그 반제품 */
  for(const p of 묶.keys()) 놓기(p);
  return 밖; }
function BOM다시(){
  if(!BOM원 || !받은[BOM시트]) return;
  const 짠 = BOM화면줄(BOM원.칸); if(!짠) return;
  if(JSON.stringify(짠.map(r => r.v))===BOM거름) return;   /* 같으면 안 만듦 */
  const 옛 = 받은[BOM시트], 자리 = [옛.scrollLeft, 옛.scrollTop];
  받은[BOM시트] = 표만들기(BOM원.칸, [], BOM시트);
  if(고른===BOM시트){ document.getElementById('속').replaceChildren(받은[BOM시트]); 받은[BOM시트].scrollLeft = 자리[0]; 받은[BOM시트].scrollTop = 자리[1]; }
}
/* ── v2.11.0 BOM 가공 줄 = 공정흐름대로 다시 놓기
   · 표만들기: 「가공」 줄 중 모품목이 품목등록업로드 반제품이 아닌 줄은 표에서 뺌(창고 시트·원본 엑셀은 그대로).
   · 남은 가공 줄(반제품 → 합판·필름)의 「공정」 칸 = 그 반제품 공정흐름(보이는 값: 사람 값, 없으면 v2.8 자동 값)을 「-」로 나눈 공정 중
     합판 줄 = 「재단」 든 첫 공정(없으면 첫 공정) · 필름 줄 = 「엣지」 공정(없으면 엣지 든 공정 · 그것도 없으면 첫 공정 + 주황 td.엣지없음).
     합판/필름 가름 = v2.20.0 부터 그 줄을 만든 코드 칸(합판코드 → 재단 쪽 · 필름코드 → 엣지 쪽). 흐름 없음 = 빈칸 + 빨강 바탕 td.흐름없음.
   · 사람 값 = 파랑 · 자동 값 = 옅은 글자 · 마우스 = 근거. 저장 안 함(흐름이 바뀌면 바로 따라 바뀜). 제품 → 반제품 「조립」 줄은 그대로. */
/* v2.211.0 보링수량 사람 값(검색 확인 포함)이 0 이면 흐름에서 공정 「보링」 하나만 뺌(경첩보링 등은 그대로) ·
   흐름 이름 = 입력폼 공정흐름 완료(공정목록) 중 공정 차례가 남은 공정과 똑같은 것 · 없으면 흐름 없음(밖) + 품목등록업로드 공정흐름 칸 빨강(까닭 마우스) · 빈칸 = 0 아님(전처럼) ·
   원흐름 = 칸 값 그대로(보링수량 칸 켜기·보링수량 필수 판단은 이것 — 0 을 지우거나 바꾸면 원래대로) */
const 보링0 = p => { const v = String(값(p,'보링수량') ?? '').trim(); return v !== '' && Number(v.replace(/,/g, '')) === 0; };
const BOM흐름기억 = 기억셈('B', p => BOM흐름셈(p)), 원흐름기억 = 기억셈('원', p => 원흐름셈(p));   /* v2.400.0 */
function BOM흐름(p){ return BOM흐름기억(p, ''); }
function 원흐름(p){ return 원흐름기억(p, ''); }
function BOM흐름셈(p){ const f = 원흐름(p); if(!f.v || !보링0(p)) return f;
  const 공들 = 흐름공정(f.v).공들; if(!공들.includes('보링')) return f;
  const 남 = 공들.filter(x => x !== '보링'), 이름 = 남.length ? (공정목록 || []).find(n => { const g = 흐름공정(n).공들; return g.length === 남.length && g.every((x, i) => x === 남[i]); }) : '';
  return 이름 ? Object.assign({}, f, { v:이름, 보0:f.v }) : { v:'', 자:false, 밖:true, 보0:f.v, 보0못:남.join('-') }; }
function 원흐름셈(p){ const v = 값(p,'공정흐름').trim(); if(v) return 공정목록.includes(v) ? { v, 자:false } : { v:'', 자:false, 밖:true };   /* v2.22.0 입력폼 공정흐름에 없는 값 = 안 씀 */
  const a = 공자동(p); return a ? { v:a.v, 자:true } : { v:'', 자:false }; }
function BOM공정칠(뺌){   /* v2.279.0 뺌 = 바로 앞에서 BOM다시·계산그리기를 막 한 때(연동칠) · 칠묶 = 바로 뒤 연동칠이 함(다시칠예약) — 같은 자료로 또 셈하지 않음 */
  if(!뺌 && !칠묶){ BOM다시();   /* v2.21.0 공정흐름이 바뀌면 가공 줄 수도 바뀜 */
  if(계산시트[고른]) 계산그리기(고른); }   /* v2.24.0 · v2.26.0 공정흐름·입력이 바뀌면 따라 그림 */
  모두보내기();   /* v2.56.0 */
  if(!연동줄.length) return;
  공규칙셈();
  for(const z of 연동줄){
    if(z.gi<0) continue;
    const td = z.tr.cells[z.gi], 필 = z.필;   /* v2.20.0 합판/필름 = 이 줄을 만든 코드 칸(원래 코드 안 봄) */
    const f = BOM흐름(z.m), 조 = f.v.split('-').map(x => x.trim()).filter(Boolean);
    const 공 = 조.length ? z.공 : '', 엣없 = false;   /* v2.23.0 공정 = 줄을 만들 때 정한 공정(가공만들기) */
    td.textContent = 공;
    td.classList.toggle('흐름없음', !조.length); td.classList.toggle('엣지없음', 엣없);
    td.classList.toggle('저장값', !!조.length && !f.자 && 파랑(z.m,'공정흐름')); td.classList.toggle('공자동', !!조.length && f.자);
    td.title = !조.length ? `${품목시트} ${z.m} 공정흐름 ${f.밖?'입력폼 공정흐름에 없음':'없음'}`
      : `${품목시트} ${z.m} 공정흐름 ${f.v}${f.자?' (자동)':''}${z.빈?'':` — ${필?'필름':'합판'}`}${엣없?' · 흐름에 엣지 없음':''}`;
  }
}
/* v2.12.0 BOM 모품목명이 품목등록업로드 품명에 없으면 빨강 — 품목 시트를 다 받기 전엔 안 따짐 */
function BOM모칠(){
  if(!모줄.length || !품목칸 || !품목조각.length || 품목조각.some(x => !x)) return;
  const ni = 품목칸.indexOf('품명'); if(ni<0) return;
  const s = new Set(); for(const r of [].concat(...품목조각)) s.add(String(r.v[ni]??'').trim());
  for(const z of 모줄){ const 없 = !s.has(z.명); z.td.classList.toggle('모없음', 없); z.td.title = 없 ? '품목등록업로드에 없음' : z.원; }
}
var 연동중 = false;   /* v2.287.0 연동칠 안에서 BOM 표를 새로 그리면 그 뒤 setTimeout 연동칠 안 함(이 연동칠이 이어서 칠함) */
function 연동칠(){ 연동중 = true; try{ 연동칠속(); } finally{ 연동중 = false; } }
function 연동칠속(){
  const 다시함 = 공통확인();   /* v2.115.0 · v2.287.0 다시 셈했으면 고른제품바뀜이 BOM다시·계산그리기를 방금 함 → 또 안 함 */
  if(!다시함){ BOM다시();   /* v2.18.0 BOM 자동 값 = 사람 입력값·재단률 셈을 따름 — 바뀌었을 때만 다시 만듦 */
    if(계산시트[고른]) 계산그리기(고른); }   /* v2.24.0 · v2.26.0 */
  BOM모칠();   /* v2.12.0 */
  for(const z of 조립줄){   /* v2.3.0 투입수량 → BOM 조립 줄(모품목 z.m → 반제품 z.번) 소요량 */
    if(z.합) continue;   /* v2.234.2 진아 공통부속에 부속 여럿 = 조립짜기 합 그대로(부속 하나 값으로 덮지 않음) */
    const v = 값(z.번, '투입수량@' + z.m).trim(), c = z.tr.cells, 파 = 파랑(z.번, '투입수량@' + z.m);
    if(!v){ for(const [i,w] of [[z.i자, z.자],[z.i모, z.모]]){ if(i<0) continue; c[i].textContent = w; c[i].classList.remove('저장값'); c[i].removeAttribute('title'); } continue; }
    if(z.i자>=0){ c[z.i자].textContent = v; c[z.i자].classList.toggle('저장값', 파); c[z.i자].title = `${품목시트} ${z.번} 투입수량`; }
    if(z.i모>=0){ c[z.i모].textContent = '1'; c[z.i모].classList.toggle('저장값', 파); c[z.i모].title = `${품목시트} ${z.번} 투입수량`; }
  }
  if(연동줄.length) BOM공정칠(true);   /* v2.279.0 바로 위에서 BOM다시·계산그리기 함 · v2.11.0 · v2.20.0 가공 줄 하위품번·품명·규격은 BOM줄짜기 가 입력 코드로 이미 만듦(덧씀 없음) */
  BOM빈칠();   /* v2.26.0 필수 칸 빈 곳 = 주황 + 까닭 */
  try{ 잠김칠(받은[BOM시트]); }catch(e){}   /* v2.176.0 잠긴 줄 회색 덮개 */
  흐름상태예약();   /* v2.81.0 */
  못칠();   /* v2.288.0 */
}

/* ── v2.9.0 재단률 = 에이엠티 재단 편집 기본규칙
   · 계산 = shared/원장재단수량.js 원장당(w,d,결보호) 한 벌(에이엠티 재단 편집·자동계획·부속카드 「원장당 N개」와 같은 함수 — 여기 베끼지 않는다).
     4X8 원장 2440×1220 · 전단컷 5 · 톱날 4.5 · 결보호 'X' 면 더 많이 앉는 쪽으로 돌림. 부속 크기 = 이 줄 규격(W*D).
   · 결보호 = 원장 엑셀(excel_metadata 가장 늦은 것 — 조혼가구·에이엠티와 같은 원장, shared/발주상품검색.js 로 읽기만).
     찾는 차례: ① 부속코드2 = 품번 ② 품번 부속 끝 L·R 뺀 것(…-doL_wt → …-do_wt) = 부속코드2 ③ ing단품코드 = 모품목 · 재단W×D = 규격.
     찾은 줄들의 결보호가 하나일 때만 셈. 반제품 줄만. 저장 안 함(늘 셈) — 창고 시트 값은 그대로.
   · 못 셈(원장에 없음·결보호 섞임·규격 없음·원장보다 큼·원장 못 읽음) = 엑셀 원래 값 그대로 + 칸 색(td.재단못), 이유는 마우스. */
let 원장 = null, 원장글 = '원장 엑셀 읽는 중', 원장주소 = '';
const 재단기본 = '에이엠티 재단 편집 기본규칙(4X8 2440×1220 · 전단컷 5 · 톱날 4.5)';
function 원장구독(){
  const P = window.발주상품검색, { collection, doc, onSnapshot } = window.fbRead;
  /* v2.30.0 에이엠티 재단편집에서 이 페이지가 연 「크기만 준 새 재단도」 의 결과 — 품번별(에이엠티 cutting_plans 와 따로) */
  onSnapshot(doc(window.db, ...창고자리, '_재단도'), d => { 재단편집 = (d.exists() && d.data().값) || {}; 재단칠(); }, () => {});
  /* v2.109.0 원장 엑셀(결보호) 읽기 없앰 — 재단률 = 에이엠티 재단편집 값만 */
}
let 재단편집 = {};
let 엑셀P = null;
function 엑셀부품(){
  if(window.XLSX) return Promise.resolve(window.XLSX);
  return 엑셀P ||= new Promise((ok,no) => { const s = document.createElement('script');
    s.src = 'https://cdn.sheetjs.com/xlsx-0.20.3/package/dist/xlsx.full.min.js';   /* 영림원외주입력 XLSX_URL 과 같은 판 */
    s.onload = () => ok(window.XLSX); s.onerror = () => { 엑셀P = null; s.remove(); no(new Error('엑셀 부품')); }; document.head.appendChild(s); });
}
/* v2.30.0
   v2.28.0 의 저장 재단도(cutting_plans)·발주확정 읽기는 뺌. 여기서 새로 셈:
   · 부속 = 이 줄 규격(BOM 조립 줄 하위규격과 같은 값) · 원장 = BOM 재단 줄 하위규격(입력 합판코드의 입력폼 자재 규격), 못 읽으면 4X8 2440×1220(재단편집 기본)
   · 결보호 = 원장 엑셀(v2.9 찾는 차례 그대로) · 셈 = shared/원장재단수량.js 소요량(에이엠티 재단편집·자동계획과 같은 한 벌, 전단컷 5 · 톱날 4.5)
   · 에이엠티 재단편집에서 이 크기로 편집·확정한 값(_재단도[품번].원장당, 부속 크기가 지금 규격과 같을 때)이 있으면 그것. */
function 재단셈(번, 모, 규){   /* v2.112.0 → {n, 근거} 또는 {왜} — ① 에이엠티 재단편집 「재단확정」(_재단도, 부속 크기 = 규격) ② 에이엠티 재단편집과 같은 셈(shared/원장재단수량.js 소요량 — 원장당·자동계획과 같은 함수) · 엑셀·원장 엑셀 대체 없음 */
  const R = window.원장재단수량;
  if(!R) return { 왜:'계산 부품을 불러오지 못함 — 새로 고침' };
  const p = R.크기읽기(규), 결 = String(값(번, '결보호') ?? '').trim().toUpperCase();
  const 판 = R.원장크기('4X8'), 판글 = `원장 ${판.w}×${판.d}(재단편집 4X8)`;   /* v2.166.1 자재 규격에서 안 읽음 */
  const 기본 = { p, 판, 결, 행:[], 찾:'' }, 편 = 재단편집[번] || 재단편집[바꾼원(번)];   /* v2.126.0 */
  if(!p) return { ...기본, 왜:'규격에 W*D 없음' };
  if(편 && +편.원장당 > 0 && 편.부속 && +편.부속.w===p.w && +편.부속.d===p.d)
    return { ...기본, n:+편.원장당, 편, 근거:`에이엠티 재단편집 재단확정 ${편.고친때 ? new Date(편.고친때).toLocaleString('ko-KR',{month:'numeric',day:'numeric',hour:'2-digit',minute:'2-digit'}) : ''} 원장당 ${편.원장당} · 부속 ${p.w}×${p.d} · 원장 ${편.원장 ? 편.원장.w+'×'+편.원장.d : ''}` };
  if(!결보호값.includes(결)) return { ...기본, 왜:'결보호 빈칸' };
  const 셈 = R.소요량({ 부속:p, 원장:판, 결보호:결 });
  if(!셈.n) return { ...기본, 왜:셈.이유 || '원장에 안 앉음' };
  return { ...기본, n:셈.n, 근거:`에이엠티 재단편집 셈 · ${판글} · 전단컷 ${R.기본.전단컷} · 톱날 ${R.기본.톱날} · 부속 ${p.w}×${p.d} · 결보호 ${결}${셈.돌림?'(돌려 앉힘)':''} → 원장당 ${셈.n}` };
}
/* ── v2.30.0 재단률 칸 누름 = 에이엠티 재단편집 — 이 크기로 새 재단도(저장 재단도를 찾지 않음). 주소 ../에이엠티/에이엠티.html?재단크기=<JSON>(에이엠티 v1.67.0 _주소새재단열기).
   거기서 「재단확정」 = 원장당 → 창고 발주역입력_영림원품목등록/_재단도 {값:{품번:{원장당, 부속, 원장, 결보호, 전단컷, 톱날, boardParts, 고친때}}} → 이 칸이 onSnapshot 으로 따라 바뀜. */
document.addEventListener('click', e => {
  const td = e.target.closest && e.target.closest('td[data-k="재단률"]'); if(!td) return;
  const r = 재단셈(td.dataset.번, td.dataset.모, td.dataset.규); if(!r.p) return;
  const z = (원장 && r.행 && r.행.length) ? 원장.줄.get(r.행[0]) || {} : {};
  const 이름 = (td.parentNode.querySelector('td.dpr-k') || {}).textContent || '';
  const q = { 번:td.dataset.번, 이름:z.부속명 || 이름.slice(이름.lastIndexOf('_')+1) || td.dataset.번, w:r.p.w, d:r.p.d, 결보호:r.결 || '', 원장:r.판,
    행:r.행 && r.행.length ? r.행[0] : '', 수:r.n || '', 원장명:z.원장명 || '', 마감:z.마감 || '', 색:z.색 || '' };
  if(r.편 && Array.isArray(r.편.boardParts)) q.boardParts = r.편.boardParts;
  window.open('../에이엠티/에이엠티.html?재단크기=' + encodeURIComponent(JSON.stringify(q)), 'amt재단');
});
const 재단필요 = p => 흐름공정(BOM흐름(p).v).공들.some(x => x==='재단' || x==='재공품재단' || AMT통합인(x));   /* v2.361.1 */
function 재단률칠(td){   /* v2.109.0 재단편집 값만 · 없으면 빈칸 — 흐름에 재단이 있으면 빨강(꼭) */
  if(!td || td.classList.contains('편집중')) return;
  const 번 = td.dataset.번, r = 재단셈(번, td.dataset.모, td.dataset.규);
  td.classList.remove('재단못');
  if(r.n){ 글넣기(td, r.n); td.classList.remove('꼭'); td.title = r.근거; return; }
  글넣기(td, '');
  if(재단필요(번)){ td.classList.add('꼭'); td.title = '꼭 채울 칸 — ' + r.왜; }
  else { td.classList.remove('꼭'); td.title = r.왜; }
}
let 재단칠틀 = 0; function 재단칠예약(){ if(!재단칠틀) 재단칠틀 = setTimeout(() => { 재단칠틀 = 0; 재단칠(); }); }
function 재단칠(){
  BOM다시();   /* v2.18.0 */
  const 통 = 받은[품목시트]; if(!통 || !통.querySelector) return;
  통.querySelectorAll('td[data-k="재단률"]').forEach(재단률칠);
  잠김칠(통);   /* v2.108.1 */
}

/* 저장 — 바뀐 칸만 merge */
/* v2.255.0 끝말만 넣으면 저장 때 앞 분류 + 「_」 붙임
   (이미 「앞_」 로 시작 · 앞 빈칸 · 입력폼 완료 분류에 그 이름 그대로 있음 = 그대로) */
const 꼴붙임 = (앞, v, 완, j) => { v = String(v ?? '').trim(); 앞 = String(앞 ?? '').trim(); if(!v || !앞 || v.startsWith(앞 + '_')) return v; if(완 && 완.some(y => y[j] === v)) return v; return 앞 + '_' + v; };
function 품분류앞(p, j, 목){ const k = 품분류칸[j - 1], x = 목.find(y => y.p === p && y.k === k); if(x) return String(x.v ?? '').trim();
  const 통 = 받은[품목시트], td = 통 && 통.querySelector ? [...통.querySelectorAll(`td[data-k="${k}"]`)].find(t => t.parentNode.dataset.p === p) : null;
  return td ? td.textContent.trim() : String(값(p, k) ?? '').trim(); }
let 저장틀 = null;
function 바꿈(목){
  목 = 목.concat(목.filter(x => x.k === '보링수량' && String(원값(x.p, '보링팝') ?? '').trim()).map(x => ({ p:x.p, k:'보링팝', v:'' })));   /* v2.411.0 나중에 직접 넣은 값이 먼저 — 전에 팝업에서 고른 값은 지움 */
  목 = 목.filter(x => !자리잠김왜(x.p, x.k) && !(/^(wc|wcr|wct|wctm|wcb)@/.test(String(x.k)) && 메뉴잠긴번('워크센터', x.p)));
  { const 고 = 목.filter(x => { const f = 고정값(x.p, x.k), v = String(x.v ?? '').trim(); return f && v && v !== f.v && v !== 값(x.p, x.k); });   /* v2.241.0 서랍재·속고 고정값을 다른 값으로 = 확인창 · 아니오 = 안 씀 */
    if(고.length && !confirm(고정경고())){ 목 = 목.filter(x => !고.includes(x)); setTimeout(() => { try{ 칸칠(); }catch(e){} }); }
    else 목 = 목.concat(고.map(x => ({ p:고정바꿈자리, k:x.k + '@' + x.p, v:'1' })));   /* v2.244.0 확인창 예 = 그 칸만 손 값이 이김 */
    목 = 목.concat(목.filter(x => x.p !== 고정바꿈자리 && 고정값(x.p, x.k) && 고정바꿈(x.p, x.k) && !고.includes(x) && (!String(x.v ?? '').trim() || String(x.v).trim() === 고정값(x.p, x.k).v)).map(x => ({ p:고정바꿈자리, k:x.k + '@' + x.p, v:'' }))); }   /* 지움·고정값으로 되돌림 = 표시 지움 */
  목 = 목.filter(x => { if(x.k !== 제흐름칸) return true; const v = String(x.v ?? '').trim(), 왜 = 제흐름왜(x.p) || (v && v !== '조립' && v !== AMT조립 ? '조립 · ' + AMT조립 + ' 중에서 고르세요' : ''); if(왜){ 막음알림(null, 왜); return false; } x.v = v === AMT조립 ? v : ''; return true; })   /* v2.364.0 */
    .map(x => { if(x.k !== '공정흐름' || !제통합줄(x.p)) return x; const v = String(x.v ?? '').trim(); return Object.assign({}, x, { k:부흐름칸, v:v === AMT통합 && 제통합대상(x.p) ? '' : v }); });
  if(!목.length) return;   /* v2.184.0 칸 잠금과 같은 판단 */   /* v2.167.0 입력폼 대기·진행중·완료 품번 = 안 씀 · v2.169.0 워크센터 칸 = 워크센터 메뉴 */ if(!목.length) return;
  { const 조 = 목.filter(x => 조혼엣지칸(x.p, x.k)); if(조.length){ 목 = 목.filter(x => !조혼엣지칸(x.p, x.k));   /* v2.234.0 조혼 반제품 엣지W·D = 조혼생산제품정보에 저장 */
      const 맞 = 조.map(x => Object.assign({}, x, { v:String(x.v ?? '').trim() })).filter(x => !x.v || 엣지수.includes(x.v));
      if(맞.length < 조.length) 막음알림(null, '0 · 1 · 2 중에서 고르세요');
      if(맞.length) 조혼쓰기(맞.filter(x => x.v !== 값(x.p, x.k) || 못저장.has(열쇠(x.p, x.k)) || (!x.v && 파랑(x.p, x.k))));
      if(!목.length) return; } }
  if(목.some(x => x.k === '#품번')){ const d = new Date(), 때 = new Date(d - d.getTimezoneOffset() * 6e4).toISOString().slice(0, 16).replace('T', ' ');   /* v2.165.0 품목등록업로드 품번 칸(폐기·겹침 줄) = 폐기 상세와 같은 #품번바꿈 */
    목 = [].concat(...목.map(x => { if(x.k !== '#품번') return [x]; const 원 = 원번(x.p), v = String(x.v ?? '').trim(), 지금 = 품번바꿈들().get(원) || 원; if(v === 지금) return [];
      return [{ p:바꿈자리, k:'번@' + 원, v: v === 원 ? '' : v }].concat(v && v !== 원 ? [{ p:바꿈자리, k:'기록@' + 원 + '→' + v, v:때 }] : []); })); if(!목.length) return; }
  if(목.some(x => 품분류칸.includes(x.k) && String(x.v ?? '').trim() === 분류신규)){   /* v2.221.0 이름 물음 → 손 값(꼴은 품목분류칠: 대_중_소 아니면 빨강 · 맞으면 신규 노랑) */
    목 = 목.flatMap(x => { if(!(품분류칸.includes(x.k) && String(x.v ?? '').trim() === 분류신규)) return [x]; const 명 = String(prompt(x.k) || '').trim(); return 명 ? [Object.assign({}, x, { v:명, 신규분류:true })] : []; });
    if(!목.length) return; }
  목.filter(x => 품분류칸.indexOf(x.k) > 0 && String(x.v ?? '').trim() !== 분류신규).sort((a, b) => 품분류칸.indexOf(a.k) - 품분류칸.indexOf(b.k))   /* v2.255.0 중 먼저(소 = 새 중 뒤에) */
    .forEach(x => { const j = 품분류칸.indexOf(x.k); x.v = 꼴붙임(품분류앞(x.p, j, 목), x.v, 폼품목분류, j); });
  if(목.some(x => x.k === '색상' && x.v === '신규색상입력')){   /* v2.218.0 「신규색상입력」 = 이름 묻고 구매자재설정 색상목록에 더한 뒤 그 색상 */
    const x = 목.find(y => y.k === '색상' && y.v === '신규색상입력'), 명 = String(prompt('색상 이름') || '').trim(); 목 = 목.filter(y => !(y.k === '색상' && y.v === '신규색상입력'));
    if(명 && !제품완료(x.p) && window.색상두께자재) 색상두께자재.색더하기(window.db, window.fbRead, 명).then(id => { const 넣 = n => { if(!id) return; if((색설정.목록 || []).some(o => o.id === id)) 바꿈([{ p:x.p, k:'색상', v:id }]); else if(n < 50) setTimeout(() => 넣(n + 1), 200); }; 넣(0); }, e => 폼상태('색상 저장하지 못했습니다 ' + ((e && (e.code || e.message)) || '')));
    if(!목.length) return; }
  캐시비움();   /* v2.119.0 */
  let n = 0, 틀림 = null;
  { const 앞줄 = [], 본 = new Set();   /* v2.60.0 품목이 기본값을 쓰던 공정을 고치면 → 기본값 줄을 먼저 그 품목 값으로 옮기고 고침을 얹음 */
    for(const x of 목){ const m = /^(wc|wcr|wct|wctm)@(.+)@(\d+)$/.exec(String(x.k)); if(!m || x.p===공정기본 || 본.has(x.p + '\t' + m[2])) continue; 본.add(x.p + '\t' + m[2]);
      if(!제품번호들.has(x.p) || 워크센터원(x.p, m[2]).length || !워크센터들(x.p, m[2]).some(z => z.업체)) continue;   /* v2.72.0 업체 줄을 쓸 때만 옮김 */   /* v2.70.0 반제품·재공품은 기본값 줄을 옮기지 않음(늘 기본값 먼저) */
      for(const z of 워크센터들(x.p, m[2])) 앞줄.push({ p:x.p, k:'wc@' + m[2] + '@' + z.n, v:z.wc }, { p:x.p, k:'wcr@' + m[2] + '@' + z.n, v:String(z.r) }, { p:x.p, k:'wct@' + m[2] + '@' + z.n, v:z.t }, { p:x.p, k:'wctm@' + m[2] + '@' + z.n, v:z.tm }); }
    if(앞줄.length) 목 = 앞줄.concat(목); }
  목 = 목.flatMap(x => { if(x.p===가공단가 && String(x.k).startsWith('#새두께@')){ const v = String(x.v ?? '').trim(), 공 = String(x.k).slice(5); return v ? [{ p:가공단가, k:'두께@' + 공 + '@' + v, v }] : []; }   /* v2.106.0 */
    if(x.p!==가공단가 || x.k!=='#새공정') return [x]; const v = String(x.v ?? '').trim(); return v ? [{ p:가공단가, k:'공정@' + v, v }] : []; });   /* v2.101.0 가공단가관리 공정 추가 */
  목 = 목.flatMap(x => { if(x.p!==공통자리) return [x]; const k = String(x.k); if(자리잠김왜(x.p, k)) return [];
    { const m = /^(중|소)@(.+)$/.exec(k); if(m && String(x.v ?? '').trim() !== 분류신규){ const g = 공통묶음들().find(o => o.id === m[2]);   /* v2.255.0 공통반자재 중·소 끝말 = 앞 분류 붙임 */
        if(g){ const 중새 = 목.find(y => y.p === 공통자리 && y.k === '중@' + m[2]), 앞 = m[1] === '중' ? g.대 : (중새 ? 꼴붙임(g.대, 중새.v, 폼품목분류, 1) : g.중); x = Object.assign({}, x, { v:꼴붙임(앞, x.v, 폼품목분류, m[1] === '중' ? 1 : 2) }); } } }   /* v2.133.0 공통반자재 탭 더하기·빼기 · v2.168.0 잠긴 묶음 = 묻기 전에 거절 */
    { const m = /^(중|소)@((?:진아|다성|수성)@.+)$/.exec(k); if(m){ const g = 공통묶음들().find(o => o.id === m[2]); if(g && g.진아 && String(x.v ?? '').trim() !== String(g[m[1]] ?? '').trim()) 진아분류쓰기(g, m[1], x.v); return []; } }   /* v2.236.0 진아 공통부속 중·소 = 단가표 묶음에 씀(_입력 아님) */
    if(k.startsWith('#더@')){ const id = k.slice(3), q = String(x.v ?? '').trim(), g = 공통묶음들().find(o => o.id===id); if(!q || !g) return [];
      const c = 공통더후보(id).find(o => o.v===q); if(!c){ 막음알림(null, '이 묶음에 더할 후보 아님'); return []; }
      if(c.완){ if(!confirm('입력폼 품목 완료 공통 「' + c.명 + '」(' + q + ')' + (c.mm ? '\n규격이 똑같지 않습니다 — ' + c.규 + ' (' + c.mm + 'mm 다름)' : '') + '\n「' + (g.명 || g.id) + '」 묶음 품목명·품번을 그 품목으로 하겠습니까?')) return [];   /* v2.200.0 ② = v2.198 드롭과 같은 쓰기 */
        return [{ p:공통자리, k:'명@' + id, v:c.명 }, { p:공통자리, k:'번@' + id, v:q }]; }
      const 묻 = [c.mm ? '규격이 똑같지 않습니다 — ' + q + ' ' + c.규 + ' (' + c.mm + 'mm 다름)' : '', c.h ? '다른 묶음 ' + (c.h.명 ? '「' + c.h.명 + '」' : '(이름 없음)') + '에서 옮깁니다' : ''].filter(Boolean);
      if(묻.length && !confirm(묻.join('\n') + '\n「' + (g.명 || g.id) + '」 묶음에 더하겠습니까?')) return [];
      const out = [{ p:공통자리, k:'줄@' + id, v:[...g.줄, q].join('|') }];
      if(c.h){ const 남 = c.h.줄.filter(y => y!==q); out.push({ p:공통자리, k:'줄@' + c.h.id, v:남.length >= 2 ? 남.join('|') : '' }); }
      return out; }
    if(k.startsWith('#해@')){ const id = k.slice(3), g = 공통묶음들().find(o => o.id===id); if(!g) return [];   /* v2.201.0 묶음 통째로 해제 — 줄·품목명·품번·대·중·소 지움 */
      const 막 = 해제막힘(g) || 묶음잠김왜(g); if(막){ 막음알림(null, 막); return []; }
      if(!confirm('「' + (g.명 || g.id) + '」 묶음을 해제하겠습니까?\n묶인 ' + g.줄.length + '줄 = 원래 품명·품번')) return [];
      return ['줄', '명', '번', '대', '중', '소'].filter(c => c === '줄' || 원값(공통자리, c + '@' + id)).map(c => ({ p:공통자리, k:c + '@' + id, v:'' })); }
    if(k.startsWith('#빼@')){ const 나 = k.slice(3).split('@'), id = 나[0], q = 나.slice(1).join('@'); if(String(x.v ?? '').trim()===q) return [];
      const g = 공통묶음들().find(o => o.id===id); if(!g) return [];
      if((g.자동 || []).includes(q)) return confirm('「' + (g.명 || g.id) + '」 묶음에서 ' + q + ' 을(를) 빼겠습니까?') ? [{ p:공통자리, k:'자동뺌@' + q, v:'1' }] : [];   /* v2.286.0 저절로 묶인 줄 */
      const 남 = g.줄.filter(y => y!==q);
      if(!confirm('「' + (g.명 || g.id) + '」 묶음에서 ' + q + ' 을(를) 빼겠습니까?' + (남.length < 2 ? '\n남는 줄이 1개라 묶음이 없어집니다.' : ''))) return [];
      return [{ p:공통자리, k:'줄@' + id, v:남.length >= 2 ? 남.join('|') : '' }]; }
    return [x]; });
  목 = 목.map(x => { if(x.p !== 공통자리 || !/^줄@/.test(String(x.k))) return x; const 자 = 자동줄(String(x.k).slice(2)); if(!자.size) return x;   /* v2.286.0 손 묶음 줄@ = 저절로 붙은 줄 안 넣음 */
    const 남 = String(x.v ?? '').split('|').map(q => q.trim()).filter(q => q && !자.has(q)); return Object.assign({}, x, { v:남.length >= 2 ? 남.join('|') : (String(x.v ?? '').trim() ? 남.join('|') : '') }); });
  목 = 목.filter(x => { if(x.p !== 공통자리 || !/^줄@/.test(String(x.k))) return true;   /* v2.189.0 도어L·도어R 섞는 묶기 = 막음(이미 섞인 묶음에서 빼기는 됨) */
    const 새 = String(x.v ?? '').split('|').map(q => q.trim()).filter(Boolean), 옛 = String(원값(공통자리, x.k) || '').split('|').map(q => q.trim()).filter(Boolean);
    if(줄쪽들(새).size > 1 && 새.some(q => !옛.includes(q))){ 막음알림(null, '도어L·도어R 은 한 묶음에 못 묶음'); return false; } return true; });
  목 = 목.filter(x => !자리잠김왜(x.p, x.k) && !(x.p === 공통자리 && /^줄@/.test(String(x.k)) && String(x.v ?? '').split('|').some(q => 등록잠긴번(q.trim()))));   /* v2.168.0 잠긴 품번을 바꾸는 # 자리 쓰기 거절(묶기로 새로 넣는 줄 포함) */
  if(!목.length) return;
  목 = 목.filter(x => {   /* v2.6.0 공정흐름 = 목록 안 값(또는 빈칸)만 · v2.22.0 목록 = 입력폼 공정흐름 */
    if(String(x.k).startsWith('wcr@')){ x.v = String(x.v ?? '').trim(); if(x.v && !/^[1-9][0-9]*$/.test(x.v)){ 막음알림(null, '우선순위 = 1 · 2 · 3 …'); return false; } return true; }   /* v2.52.0 */
    if(x.k==='경첩보링수량'){ x.v = String(x.v ?? '').replace(/,/g, '').trim(); if(x.v && !경첩있음(x.p)){ 막음알림(null, 경첩막글); return false; } if(x.v && !(보링숫자(x.v) && +x.v > 0)){ 막음알림(null, '경첩보링수량 = 0 보다 큰 숫자'); return false; } return true; }   /* v2.407.0 */
    if(x.k==='보링수량' && !보링있음(x.p)){ const 통 = 받은[품목시트], td = 통 && 통.querySelector ? [...통.querySelectorAll('td[data-k="보링수량"]')].find(t => t.parentNode.dataset.p===x.p) : null; 막음알림(td, 보링막글); return false; }   /* v2.92.0 */
    if(x.k==='색상'){ if(제품완료(x.p)){ 막음알림(null, '영림원 등록 완료 제품 — 색상 못 고름'); return false; } x.v = String(x.v ?? '').trim(); const c = (색설정.목록 || []).find(o => o.이름 === x.v || o.id === x.v); if(x.v && !c){ 막음알림(null, '구매자재설정 색상 목록에 없음'); return false; } if(c) x.v = c.id; return true; }   /* 화면 = 이름 · 저장 = id */   /* v2.218.0 */
    if(엣지관련칸.includes(x.k) && (엣지없부속(x.p) || !엣지있음(x.p))){ const 통 = 받은[품목시트], td = 통 && 통.querySelector ? [...통.querySelectorAll(`td[data-k="${x.k}"]`)].find(t => t.parentNode.dataset.p===x.p) : null; if(td && td.dataset.반==='1'){ 막음알림(td, 엣지막글(true)); return false; } }   /* v2.157.0 엣지 관련 칸 한 규칙 */   /* v2.155.0 */
    if(x.k==='결보호' && NC흐름(x.p)){ const 통 = 받은[품목시트], td = 통 && 통.querySelector ? [...통.querySelectorAll('td[data-k="결보호"]')].find(t => t.parentNode.dataset.p===x.p) : null; if(td && td.dataset.반==='1'){ 막음알림(td, NC막글); return false; } }   /* v2.156.0 */
    if(NC자재막(x.p, x.k)){ const 통 = 받은[품목시트], td = 통 && 통.querySelector ? [...통.querySelectorAll(`td[data-k="${x.k}"]`)].find(t => t.parentNode.dataset.p===x.p) : null; if(td && td.dataset.반==='1'){ 막음알림(td, NC막말(x.k)); return false; } }   /* v2.268.0 */
    if(String(x.v ?? '').trim() !== '' && !String(x.p).startsWith('#') && NC빈칸(x.p, x.k)){ 막음알림(null, NC막말(x.k)); return false; }   /* v2.303.0 NC멤브레인 자재·엣지 칸 = 빈칸 말고 안 받음 */
    if(x.p===품목고른 && /^품목@/.test(String(x.k))){ const c = 품목별번(x.v); if(c == null){ setTimeout(() => { try{ 계산그리기(고른); }catch(e){} }); return false; } x.v = c; return true; }   /* v2.282.0 품목별 품목 = 품목등록업로드 목록만 · 품목명 → 품번 */
    if(x.k==='결보호'){ x.v = String(x.v ?? '').trim().toUpperCase(); return !x.v || 결보호값.includes(x.v); }
    if(품분류칸.includes(x.k)){ x.v = String(x.v ?? '').trim(); const j = 품분류칸.indexOf(x.k); return true; }   /* v2.256.0 완료 분류에 없어도 받음(꼴 = 위 꼴붙임 · 없으면 품목분류칠 노랑 신규) · v2.220.0 거절 걷음 */   /* v2.110.0 O · X(또는 빈칸)만 */
    if(엣지칸.includes(x.k)){ x.v = String(x.v ?? '').trim();   /* v2.40.0 엣지W·D = 켜진 줄 · 0·1·2(또는 빈칸)만 */
      const 통 = 받은[품목시트], td = 통 && 통.querySelector ? [...통.querySelectorAll(`td[data-k="${x.k}"]`)].find(t => t.parentNode.dataset.p===x.p) : null;
      if(!td || td.dataset.반!=='1'){ if(td) 막음알림(td); return false; }   /* 제품 줄 · 엣지 없음은 위 한 규칙 */
      if(x.v && !엣지수.includes(x.v)){ 막음알림(td, '0 · 1 · 2 중에서 고르세요'); return false; }
      return true; }
    if(x.k!=='공정흐름' && x.k!==부흐름칸) return true;
    x.v = String(x.v ?? '').trim();
    if(x.v && !백받음(x.p, x.v)){ 막음알림(null, 백막글); return false; }   /* v2.398.0 */
    if(!x.v || (x.v !== AMT조립 && 공정목록.includes(x.v))) return true;
    if(!틀림) 틀림 = x; return false;
  });
  if(틀림){ const 통 = 받은[품목시트], td = 통 && 통.querySelector ? [...통.querySelectorAll('td[data-k="공정흐름"]')].find(t => t.parentNode.dataset.p===틀림.p) : null;
    막음알림(td, '공정흐름 목록에 없음 — 드롭에서 고르세요'); }
  { const 조 = 목.filter(x => 조혼칸(x.p, x.k)); if(조.length){ 목 = 목.filter(x => !조혼칸(x.p, x.k));   /* v2.237.0 조혼칸 = 조혼생산제품정보에 저장(같은 줄키 모든 벌) */
      const 바 = 조.map(x => Object.assign({}, x, { v:String(x.v ?? '').trim() })).filter(x => x.v !== 값(x.p, x.k) || 못저장.has(열쇠(x.p, x.k)) || (!x.v && 파랑(x.p, x.k)));
      if(바.length) 조혼쓰기(바); if(!목.length) return; } }
  for(const x of 목){ if(원값(x.p,x.k)===x.v && !못저장.has(열쇠(x.p,x.k)) && !(/^부가세@/.test(x.k) && 저값(x.p, x.k, null) === null)) continue;   /* v2.390.0 부가세 ✓ 가 처음 값이라 빈칸으로 끈 것도 저장 */   /* v2.96.0 손 값과 견줌 · v2.288.0 저장 못 한 칸 = 같은 값도 다시 저장 */ 더럽.set(열쇠(x.p,x.k), x.v); n++; } 캐시비움();
  if(목.some(x => x.k === '색상')) 조혼맞춤예약();   /* v2.237.0 */
  if(!n) return;
  if(작업쪽){ 바로칸(목); 폼상태('저장 중…'); 다시칠예약(); clearTimeout(저장틀); 저장틀 = setTimeout(저장, 700); return; }   /* v2.199.0 등록중 쪽 = 고친 칸만 바로 · 다시 칠 = 멈춘 뒤 한 번 · 저장 = 멈추고 0.7초 뒤 한 번 */
  바로칸(목); 폼상태('저장 중…');   /* v2.279.0 고친 칸 글만 바로 · 다시 칠은 저장 뒤 한 번(전 = 여기 · 저장 뒤 · 내 저장 메아리 세 번) */
  clearTimeout(저장틀); 저장틀 = setTimeout(저장, 300);
}
/* v2.105.0 손 값 나눔 — 발주역입력_영림원품목등록_입력/{조각} {값:{품번:{칸:값}}} · 조각 = 품목등록업로드 시트(엑셀 전체)로 정함: 제품 = 그 품번 · 반제품 = 모품목 · 재공품(반제품 품번_…) = 그 반제품의 모품목 · # 로 시작·모름 = _공통.
   처음 한 번: 새 컬렉션이 비었고 옛 _입력 이 있으면 옛 값을 나눠 옮김(지우지 않음). 옮긴 뒤엔 옛 _입력 은 안 읽음. */
const 입력자리 = ['artifacts','vivivic-4b7ef','public','data','발주역입력_영림원품목등록_입력'];
let 입력못 = '', 입력쉼 = 3000, 입력끊기 = null, 입력틀 = 0;   /* v2.381.0 손 값 읽기가 끊긴 까닭 */
const 입력쓸만 = () => 입력새 !== null && !입력못;
let 입력지도판 = null, 입력지도값 = new Map(), 입력새 = null, 입력옛 = undefined, 입력옮기는중 = false;
function 입력지도(){
  if(입력지도판 === 품목조각) return 입력지도값; const m = new Map();
  if(품목칸 && 품목조각.length && 품목조각.every(x => x)){ const I = k => 품목칸.indexOf(k), pi = I('품번'), ai = I('품목자산분류'), mi = I('모품목(상위 품번)'), 트 = (v, i) => i < 0 ? '' : String(v[i] ?? '').trim();
    for(const r of [].concat(...품목조각)){ const p = 트(r.v, pi); if(!p || m.has(p)) continue; m.set(p, 트(r.v, ai)==='반제품' ? (트(r.v, mi) || p) : p); }
    입력지도판 = 품목조각; 입력지도값 = m; }
  return m; }
function 입력조각(p){ p = String(p); if(p.startsWith('#')) return '_공통'; const m = 입력지도(); if(m.has(p)) return 조각이름(m.get(p));
  let 큰 = ''; for(const q of m.keys()) if(q.length > 큰.length && p.startsWith(q + '_')) 큰 = q; return 큰 ? 조각이름(m.get(큰)) : '_공통'; }
function 입력모음(){ 캐시비움(); if(입력새 === null) return; if(!입력새.size && 입력옛) { 입력 = JSON.parse(JSON.stringify(입력옛)); 셈기억.clear(); 입력옮기기(); }
  else { const 모 = {}; for(const v of 입력새.values()) for(const [p, o] of Object.entries((v && v.값) || {})) 모[p] = Object.assign(모[p] || {}, o); 입력 = 모; 셈기억.clear(); }
  칸칠(); 연동칠(); 조혼맞춤예약(); }
function 입력나눔구독(){
  const { doc, getDoc, collection, onSnapshot } = window.fbRead;
  입력옛 = null;   /* v2.109.0 옛 _입력 대체 읽기 없앰(11-25 옮김 끝 — 새 컬렉션만) */
  if(입력끊기) 입력끊기(); clearTimeout(입력틀);
  입력끊기 = onSnapshot(collection(window.db, ...입력자리), q => { const 내것 = 입력새 !== null && q.docChanges().length > 0 && q.docChanges().every(c => c.doc.metadata.hasPendingWrites);   /* v2.199.0 등록중 쪽 = 내 저장이 되돌아온 알림은 다시 안 셈(다른 컴퓨터 입력은 셈) · v2.279.0 기존 쪽도 */
    if(입력못){ 입력못 = ''; 폼상태(''); } 입력쉼 = 3000; 입력새 = new Map(q.docs.map(d => [d.id, d.data()])); if(내것) return; if(입력옛 !== undefined) 입력모음(); },
    e => { 입력못 = (e && (e.code || e.message)) || '못 읽음'; 폼상태('손으로 고친 값을 읽지 못했습니다 — 다시 읽는 중 ' + 입력못, true); try{ if(window.등록저장칠) 등록저장칠(); }catch(x){}   /* v2.381.0 못 읽으면 등록저장 막고 3초부터 늘려(최대 1분) 다시 이음 */
      clearTimeout(입력틀); 입력틀 = setTimeout(입력나눔구독, 입력쉼); 입력쉼 = Math.min(입력쉼 * 2, 60000); });
}
function 입력옮기기(){
  if(입력옮기는중 || !입력옛 || (입력새 && 입력새.size) || !window.fbRead.setDoc) return;
  if(!(품목칸 && 품목조각.length && 품목조각.every(x => x))){ setTimeout(입력옮기기, 2000); return; }   /* 시트(조각 기준)를 받은 뒤 */
  입력옮기는중 = true; const 묶 = new Map();
  for(const [p, o] of Object.entries(입력옛)){ const k = 입력조각(p); if(!묶.has(k)) 묶.set(k, {}); 묶.get(k)[p] = o; }
  const { doc, setDoc } = window.fbRead, 지금 = new Date().toISOString();
  Promise.all([...묶].map(([k, 값]) => setDoc(doc(window.db, ...입력자리, k), { 값, 고친때:지금, 출처:'옛 _입력 옮김' }, { merge:true })))
    .then(() => {}, e => console.warn('_입력 옮기기 못 함', e)).finally(() => { 입력옮기는중 = false; });
}
async function 저장(){
  if(!더럽.size) return;
  const 보낼 = new Map(더럽), 묶음 = {};
  for(const [x,v] of 보낼){ const [p,k] = x.split('\t'); (묶음[p] ||= {})[k] = v; }
  try{
    const { doc, setDoc } = window.fbRead;
    { const 조 = new Map(), 지금 = new Date().toISOString(); for(const [p, o] of Object.entries(묶음)){ const k = 입력조각(p); if(!조.has(k)) 조.set(k, {}); 조.get(k)[p] = o; }   /* v2.105.0 조각마다 */
      for(const [p, o] of Object.entries(묶음)) for(const 칸 of Object.keys(o)){   /* v2.426.2 손 칸 모두(v2.426.1 = 공정흐름만) = 같은 품번 값이 든 다른 문서도 함께 고침(전: 한 곳만 고쳐 다시 읽을 때 옛 값이 다시 보임 — 테스트서버용 v1.39.0 과 같음) */
        for(const [id, d] of 입력새 || []){ const 든 = ((d && d.값) || {})[p]; if(!든 || !(칸 in 든)) continue; if(!조.has(id)) 조.set(id, {}); const 값들 = 조.get(id); 값들[p] = Object.assign({}, 값들[p], { [칸]:o[칸] }); } }
      await Promise.all([...조].map(([k, 값]) => setDoc(doc(window.db, ...입력자리, k), { 값, 고친때:지금 }, { merge:true }))); }
    for(const [x,v] of 보낼){ const [p,k] = x.split('\t'); (입력[p] ||= {})[k] = v; if(더럽.get(x)===v) 더럽.delete(x); 못저장.delete(x); } 캐시비움(); 못칠();
    if(!못저장.size) 큰알림(null); 폼상태('저장됨 ' + new Date().toLocaleTimeString('ko-KR',{hour:'2-digit',minute:'2-digit'}));
    if([...보낼.keys()].every(x => 품분류칸.includes(x.split('\t')[1]))) 분류만고침(); else if(!작업쪽) 다시칠예약();   /* v2.399.0 분류 칸만 = 그 칸들만 · v2.199.0 등록중 쪽 = 값은 이미 화면에 있음(저장 뒤 다시 셈 안 함) · v2.279.0 기존 쪽 = 다시 칠 한 번(늦춤) */
  }catch(e){ if(!작업쪽) 다시칠예약();
    const 왜 = (e&&(e.code||e.message))||''; for(const x of 보낼.keys()) 못저장.set(x, '저장 못 함 — ' + 왜); 못칠();   /* v2.288.0 못 쓴 칸 = 빨강 · 친 값은 더럽에 남아 그 칸에 그대로 */ 폼상태('저장하지 못했습니다 ' + 왜, true);
    큰알림('⚠ 저장하지 못했습니다 — 새로고침하지 마십시오. 인터넷을 확인하고 칸을 다시 고치면 다시 저장합니다. ' + 왜);
  }
}
/* v2.288.0 저장 실패(옛 판 창 쓰기지킴 거절 · 인터넷 · 권한) 칸 = 빨강 · 마우스 = 까닭 · 다시 저장되면 풀림 */
var 못저장 = new Map();   /* var = 연동칠이 먼저 불려도 됨 */
function 못칠(){ const 옛 = document.querySelectorAll('#속 td.저장못'); if(!못저장.size && !옛.length) return;
  옛.forEach(td => { td.classList.remove('저장못'); if(td.dataset.못title !== undefined){ td.title = td.dataset.못title; delete td.dataset.못title; } });
  if(!못저장.size) return;
  document.querySelectorAll('#속 td[data-k]').forEach(td => { const p = td.dataset.p || (td.parentNode && td.parentNode.dataset.p) || '', 왜 = 못저장.get(열쇠(p, td.dataset.k)); if(!왜) return;
    td.classList.add('저장못'); td.dataset.못title = td.title || ''; td.title = 왜; }); }
function 큰알림(t){
  let el = document.getElementById('저장실패');
  if(!t){ if(el) el.remove(); return; }
  if(!el){ el = document.createElement('div'); el.id = '저장실패';
    el.style.cssText = 'position:fixed;left:0;right:0;top:0;z-index:9999;background:#c62828;color:#fff;font-size:16px;font-weight:700;padding:12px 16px;text-align:center;line-height:1.4';
    document.body.append(el); }
  el.textContent = t;
}
window.addEventListener('beforeunload', e => { if(작업쪽) 바로저장(); if(더럽.size || 못저장.size || 조혼도는 || document.querySelector('td.편집중')){ e.preventDefault(); e.returnValue = ''; } });
/* v2.199.0 등록중 쪽 — 창 닫기·새로고침·숨김 전 = 바로 저장 */
function 바로저장(){ if(더럽.size){ clearTimeout(저장틀); 저장(); } }
if(작업쪽){ window.addEventListener('pagehide', 바로저장); document.addEventListener('visibilitychange', () => { if(document.visibilityState === 'hidden') 바로저장(); }); }
let 다시칠틀 = 0; var 칠묶 = false;   /* var = 위 BOM공정칠 이 먼저 불려도 됨 */
function 다시칠예약(){ clearTimeout(다시칠틀); 다시칠틀 = setTimeout(() => { 다시칠틀 = 0; 캐시비움(); 칠묶 = true; try{ 칸칠(); } finally{ 칠묶 = false; } 연동칠(); }, 250); }
function 바로칸(목){   /* 고친 칸 글만 바로(무거운 다시 칠은 다시칠예약) */
  const 바 = new Set(목.map(x => 열쇠(x.p, x.k)));
  document.querySelectorAll('#속 td.편').forEach(td => { if(td.classList.contains('편집중')) return; const p = td.dataset.p || (td.parentNode && td.parentNode.dataset.p) || '', k = td.dataset.k;
    if(!k || !바.has(열쇠(p, k))) return; td.textContent = 값(p, k); td.classList.toggle('저장값', 파랑(p, k)); }); if(목.some(x => 품분류칸.includes(x.k))) 품목분류칠(받은[품목시트]); if(window.추천칠) 추천칠(받은[품목시트], 목); 못칠(); }

/* ── 엑셀처럼: 누름 = 고름 · 끌기 = 여러 칸 · 두 번 누름/Enter/글 치기 = 고치기 · Ctrl+C/V · Delete ── */
function 편집달기(통){
  const 표 = 통.querySelector('table'); if(!표) return;
  const 몸 = 표.tBodies[0]; 통.tabIndex = 0;
  /* v2.37.0 PC·폰 입력 = 공용 표입력.js 하나(고름·+ 끌기 복사·방향키·바로 치기·⌘C/V·Delete·입력값 기억 드롭·폰 터치범위).
     아래 옛 고르기·끌기·글쇠·복사·붙여넣기·폰 누름은 표입력.js 가 없을 때만 돈다. 저장은 그대로 바꿈() — 막음·공정흐름 목록 거름 그대로. */
  if(window.표입력){
    표입력.표(표, {
      이름:'품목등록업로드',
      열: td => td.dataset.k === 제흐름칸 ? 제흐름칸 : String(td.dataset.k || '').split('@')[0],
      칸: td => td.classList.contains('편'),
      막음: td => td.classList.contains('막음'),
      알림: (td, 글) => 막음알림(td, 글),
      읽기: td => td.dataset.k === '색상' || 품분류칸.includes(td.dataset.k) ? td.textContent.trim() : (td.classList.contains('공자동') && !(수량칸(td.dataset.k) && td.classList.contains('드롭칸'))) || td.dataset.k === '#품번' ? td.textContent.trim() : 값(td.parentNode.dataset.p, td.dataset.k),   /* v2.247.0 보링 드롭 칸 = 손 값(자동 값과 같은 값을 골라도 저장) */
      쓰기: 목 => { const 들 = 목.map(([td, v]) => ({ p:td.parentNode.dataset.p, k:td.dataset.k, v })); 바꿈(window.추천붙임 ? 추천붙임(들) : 들); },   /* v2.404.0 추천 = 선택추천.js */
      목록: td => { if(td.dataset.k === 제흐름칸) return ['조립', AMT조립].map(v => ({ v, 글:'' }));   /* v2.364.0 */
        if(td.dataset.k === '색상') return (색설정.목록 || []).map(c => ({ v:c.이름, 글:'' })).concat([{ v:'신규색상입력', 글:'' }]);   /* v2.218.0 */
        if(품분류칸.includes(td.dataset.k)){ const j = 품분류칸.indexOf(td.dataset.k), 위 = 품분류칸.slice(0, j).map(c => ((td.parentNode.querySelector(`td[data-k="${c}"]`) || {}).textContent || '').trim());   /* v2.220.0 위 칸 아래만 */
          return [...new Set((폼품목분류 || []).filter(x => 위.every((y, i) => x[i] === y)).map(x => x[j]).filter(Boolean))].sort((a, b) => a.localeCompare(b, 'ko')).map(v => ({ v, 글:'' })).concat([{ v:분류신규, 글:'' }]); }   /* v2.221.0 맨 끝 「신규입력」 */
        if(td.dataset.k === '경첩보링수량') return td.classList.contains('드롭칸') ? 경첩목록(td).map(x => ({ v:x.v, 글:x.글, title:x.title })) : [];   /* v2.407.0 */
        if(td.dataset.k === '보링수량') return td.classList.contains('드롭칸') ? 보링목록(td).map(x => ({ v:x.v, 글:x.글, title:x.title })) : [];   /* v2.247.0 */
        const t = 고를칸[td.dataset.k]; if(!t) return [];
        const 두 = 두께짝[t] ? 값(td.parentNode.dataset.p, 두께짝[t]) : '';
        const 원 = t==='결보호' ? 결보호값.map(c => ({ code:c, name:'' })) : t==='엣지수' ? 엣지수.map(c => ({ code:c, name:'' })) : t==='공정' ? 공정목록.filter(c => c !== AMT조립 && 백받음(td.parentNode.dataset.p, c)).map(c => ({ code:c, name:'' })) : t==='외주' ? 외주목록 : 합판거름(자재차례(자재목록[t], 두, t), t, 두);
        const 낼 = 원.map(m => ({ v:m.code, 글:m.name, 덧:m.구처, 맞음:m.맞음, 찾:[m.spec, m.sm], title:[m.spec, m.구처전체].filter(Boolean).join(' · '), ...(t==='합판' || t==='필름' ? { 업:완료업체(m.code) } : {}) })); return window.추천먼저 ? 추천먼저(td, 낼) : 낼; },   /* v2.408.0 추천 값 = 맨 위 */   /* v2.177.0 업 = 입력폼 등록완료 구매단가 업체(드롭 위 업체 체크) */
      업of: (td, v) => { const t = 고를칸[td.dataset.k]; return t==='합판' || t==='필름' ? 완료업체(v) : null; },   /* v2.196.0 기억 줄 = 같은 업체 판단(표입력.js v12) */
      목록머리: td => { { const 추 = window.추천머리 && 추천머리(td); if(추) return 추; } if(!수량칸(td.dataset.k) || !td.classList.contains('드롭칸')) return ''; const p = td.parentNode.dataset.p, 두 = 값(p,'보드두께');
        return '본 품목 · ' + (공꼬리.get(p) || '') + ' · ' + String(td.dataset.규 || '').replace(/\s+/g, '') + (두 ? '*' + 두 : ''); },
      목록만: td => td.dataset.k === 제흐름칸 || td.dataset.k === '색상' || td.dataset.k === '공정흐름' || 엣지칸.includes(td.dataset.k) || td.dataset.k === '결보호',
      기억안씀: td => 수량칸(td.dataset.k) && td.classList.contains('드롭칸')   /* v2.247.0 보링 드롭 = 로앤·파일 값만 */
    });
    return;
  }
  let 고름 = null, 끌기 = false, 편집 = null, 붙임받음 = false;
  const 거친손 = matchMedia('(pointer:coarse)').matches;
  /* v2.6.2 고른 드롭 칸 오른쪽 ▾ 자리를 눌렀나 */
  const 세모 = (td, e) => td.classList.contains('드롭칸') && td.classList.contains('고름머리') && !td.classList.contains('편집중') && e.clientX >= td.getBoundingClientRect().right - 20;
  const 칸 = (r,c) => (몸.rows[r] || {}).cells ? 몸.rows[r].cells[c] : null;
  const 자리 = td => [td.parentNode.sectionRowIndex, td.cellIndex];
  const 범위 = () => 고름 ? [Math.min(고름.r0,고름.r1), Math.min(고름.c0,고름.c1), Math.max(고름.r0,고름.r1), Math.max(고름.c0,고름.c1)] : null;
  function 칠(){
    표.querySelectorAll('td.고름,td.고름머리').forEach(td => td.classList.remove('고름','고름머리'));
    const b = 범위(); if(!b) return;
    for(let r=b[0]; r<=b[2]; r++) for(let c=b[1]; c<=b[3]; c++){ const td = 칸(r,c); if(td) td.classList.add('고름'); }
    const 머 = 칸(고름.r0, 고름.c0); if(머) 머.classList.add('고름머리');
  }
  const 편칸들 = () => { const b = 범위(), 목 = []; if(!b) return 목;
    for(let r=b[0]; r<=b[2]; r++) for(let c=b[1]; c<=b[3]; c++){ const td = 칸(r,c); if(td && td.classList.contains('편')) 목.push(td); } return 목; };
  const 막음칸있음 = () => { const b = 범위(); if(!b) return null;
    for(let r=b[0]; r<=b[2]; r++) for(let c=b[1]; c<=b[3]; c++){ const td = 칸(r,c); if(td && td.classList.contains('막음')) return td; } return null; };
  const 칸됨 = td => td.classList.contains('편') || td.classList.contains('막음');
  const 줄값 = (td, v) => ({ p:td.parentNode.dataset.p, k:td.dataset.k, v });

  /* 자재 드롭목록 — 보드매입현황 v1.20.1 분류고름과 같은 꼴(크롬 datalist 는 값으로 걸러 안 씀) */
  document.querySelectorAll('.자재고름').forEach(x => x.remove());
  const 목록 = document.createElement('div'); 목록.className = '자재고름'; 목록.hidden = true; document.body.appendChild(목록);
  function 펼침(inp, 거름){
    const t = 고를칸[편집 && 편집.td.dataset.k]; if(!t){ 목록.hidden = true; return; }
    const 두 = 두께짝[t] ? 값(편집.td.parentNode.dataset.p, 두께짝[t]) : '';
    let 원 = t==='결보호' ? 결보호값.map(c => ({ code:c, name:'', spec:'' })) : t==='엣지수' ? 엣지수.map(c => ({ code:c, name:'', spec:'' })) : t==='공정' ? 공정목록.filter(c => 백받음(편집.td.parentNode.dataset.p, c)).map(c => ({ code:c, name:'', spec:'' })) : t==='외주' ? 외주목록 : 합판거름(자재차례(자재목록[t], 두, t), t, 두);   /* v2.27.0 두께 맞는 자재 위 · 나머지 전부 아래 */
    const 낱 = String(거름||'').toLowerCase().split(/\s+/).filter(Boolean), 목 = 원.filter(m => { const 통 = [m.code, m.name, m.spec, m.sm, m.구처].map(x => String(x ?? '')).join(' ').toLowerCase(); return 낱.every(w => 통.includes(w)); });   /* v2.312.0 띄어 친 낱말 모두 · 규격·소분류도 */
    if(!목.length){ 목록.hidden = true; return; }
    목록.innerHTML = 목.map(m => `<div class="${m.code===inp.value.trim()?'지금':''}${m.맞음?' 맞음':''}" data-v="${글(m.code)}" title="${글((m.맞음 ? 두께짝[t] + ' ' + 두 + ' 맞음 · ' : '') + (m.sm ? '소분류 ' + m.sm + ' · ' : '') + (m.spec||''))}">${글(m.code)}<span>${글(m.name)}</span>${'구처' in m ? `<span class="구처${m.구처?'':' 모름'}"${m.구처전체?` title="${글(m.구처전체)}"`:''}>${글(m.구처)}</span>` : ''}</div>`).join('');
    /* v2.27.0 목록 = 칸 옆(오른쪽, 자리 없으면 왼쪽, 그것도 없으면 칸 아래 12px) — 칸 아래 끌기 자리를 안 가림 */
    const r = 편집.td.getBoundingClientRect(); 목록.hidden = false; const w = 목록.offsetWidth, hgt = 목록.offsetHeight;
    목록.style.bottom = '';
    if(r.right + 10 + w <= innerWidth){ 목록.style.left = (r.right + 10) + 'px'; 목록.style.top = Math.max(4, Math.min(r.top, innerHeight - hgt - 4)) + 'px'; }
    else if(r.left - 10 - w >= 0){ 목록.style.left = (r.left - 10 - w) + 'px'; 목록.style.top = Math.max(4, Math.min(r.top, innerHeight - hgt - 4)) + 'px'; }
    else { 목록.style.left = Math.max(4, Math.min(r.left, innerWidth - w - 4)) + 'px';
      const 아래 = innerHeight - r.bottom;
      if(아래 < 200 && r.top > 아래){ 목록.style.top = ''; 목록.style.bottom = (innerHeight - r.top + 10) + 'px'; }
      else 목록.style.top = (r.bottom + 10) + 'px'; }
  }
  목록.addEventListener('mousedown', e => e.preventDefault());
  목록.addEventListener('click', e => { const d = e.target.closest('[data-v]'); if(!d || !편집) return; 편집.inp.value = d.dataset.v; 끝내기(true); });

  function 고치기(td, 처음){
    if(편집) 끝내기(true);
    const p = td.parentNode.dataset.p, k = td.dataset.k;
    td.classList.add('편집중');
    const inp = document.createElement('input'); inp.autocomplete = 'off';
    if(k==='공정흐름' && 거친손){ inp.readOnly = true; inp.inputMode = 'none'; }   /* v2.6.0 폰 = 드롭에서만(자판 안 뜸) */
    inp.value = 처음 ?? 값(p,k); td.textContent = ''; td.appendChild(inp);
    편집 = { td, inp }; inp.focus(); if(처음 === undefined) inp.select();
    펼침(inp, 처음 ? inp.value : '');
    inp.addEventListener('input', () => 펼침(inp, inp.value.trim()));
    inp.addEventListener('keydown', e => {
      if(e.isComposing) return;
      if(e.key==='Enter'){ e.preventDefault(); 끝내기(true, 1); }
      else if(e.key==='Escape'){ e.preventDefault(); 끝내기(false); }
      else if(e.key==='Tab'){ e.preventDefault(); 끝내기(true); }
    });
    inp.addEventListener('blur', () => { if(편집 && 편집.inp===inp) 끝내기(true, 0, true); });
  }
  function 끝내기(넣기, 내림, 흐림){
    if(!편집) return;
    const { td, inp } = 편집; 편집 = null; 목록.hidden = true;
    const v = inp.value;
    td.classList.remove('편집중'); td.textContent = 값(td.parentNode.dataset.p, td.dataset.k);
    if(td.dataset.k==='공정흐름') 공정칠();   /* v2.8.0 자동 값 다시 보임 */
    if(수량칸(td.dataset.k)){ 보링칠(); 기본꼭칠(); }   /* v2.90.0 · v2.106.1 */
    if(넣기) 바꿈([줄값(td, v)]);
    if(흐림) return;
    if(내림){ const [r,c] = 자리(td), 다음 = 칸(r+1,c); if(다음){ 고름 = { r0:r+1, c0:c, r1:r+1, c1:c }; 칠(); } }
    통.focus({ preventScroll:true });
  }

  몸.addEventListener('mousedown', e => {
    if(e.button!==0 || 거친손) return;
    const td = e.target.closest('td'); if(!td || td.classList.contains('편집중')) return;
    if(!고름 && !칸됨(td)) return;          /* 입력 칸에서 시작할 때만 고름(그 밖 칸은 예전대로 글 고르기) */
    if(!칸됨(td) && !e.shiftKey){ 고름 = null; 칠(); return; }
    e.preventDefault(); const 글고름 = getSelection(); if(글고름 && !글고름.isCollapsed) 글고름.removeAllRanges();   /* v2.6.2 남은 글 고름이 복사를 가로채지 않게 */
    const [r,c] = 자리(td);
    if(e.shiftKey && 고름){ 고름.r1 = r; 고름.c1 = c; 칠(); 통.focus({ preventScroll:true }); return; }
    if(세모(td, e)){ 고치기(td); return; }   /* v2.6.2 고른 칸 ▾ = 열기. 고른 칸 다시 누름은 안 엶(끌기와 안 겹치게) */
    if(편집) 끝내기(true, 0);
    고름 = { r0:r, c0:c, r1:r, c1:c }; 끌기 = true; 칠(); 통.focus({ preventScroll:true });
    if(td.classList.contains('막음')) 막음알림(td);
  });
  몸.addEventListener('mouseover', e => {
    if(!끌기) return; const td = e.target.closest('td'); if(!td) return;
    const [r,c] = 자리(td); if(고름.r1===r && 고름.c1===c) return; 고름.r1 = r; 고름.c1 = c; 칠();
  });
  window.addEventListener('mouseup', () => { 끌기 = false; });
  몸.addEventListener('dblclick', e => { const td = e.target.closest('td.편'); if(td && !td.classList.contains('편집중')) 고치기(td); });
  /* v2.6.2 폰·터치 = 누름 고르기 · 고른 칸 다시 누름 / ▾ / 길게 누름(0.5초) = 열기 */
  let 길게틀 = null, 길게됨 = false;
  몸.addEventListener('click', e => {
    if(!거친손) return;
    if(길게됨){ 길게됨 = false; return; }
    const 막 = e.target.closest('td.막음'); if(막){ if(편집) 끝내기(true, 0, true); const [r,c] = 자리(막); 고름 = { r0:r, c0:c, r1:r, c1:c }; 칠(); 막음알림(막); return; }
    const td = e.target.closest('td.편'); if(!td || td.classList.contains('편집중')) return;
    const [r,c] = 자리(td), b = 범위();
    if((b && b[0]===r && b[2]===r && b[1]===c && b[3]===c) || 세모(td, e)){ 고치기(td); return; }
    if(편집) 끝내기(true, 0, true);
    고름 = { r0:r, c0:c, r1:r, c1:c }; 칠(); 통.focus({ preventScroll:true });
  });
  몸.addEventListener('touchstart', e => {
    clearTimeout(길게틀); 길게됨 = false;
    const td = e.target.closest('td.편'); if(!td || td.classList.contains('편집중') || e.touches.length!==1) return;
    길게틀 = setTimeout(() => { 길게됨 = true; const [r,c] = 자리(td); 고름 = { r0:r, c0:c, r1:r, c1:c }; 칠(); 고치기(td); }, 500);
  }, { passive:true });
  for(const t of ['touchend','touchmove','touchcancel']) 몸.addEventListener(t, () => clearTimeout(길게틀), { passive:true });
  몸.addEventListener('contextmenu', e => { if(거친손 && e.target.closest('td.편,td.막음')) e.preventDefault(); });
  통.addEventListener('keydown', e => {
    if(편집 || !고름 || e.target!==통) return;
    const 머 = 칸(고름.r0, 고름.c0);
    if(e.key==='Delete' || e.key==='Backspace'){ e.preventDefault(); const 막 = 막음칸있음(); if(막) 막음알림(막); 바꿈(편칸들().map(td => 줄값(td, ''))); return; }
    if(e.key==='Escape'){ 고름 = null; 칠(); return; }
    if((e.key==='Enter' || e.key==='F2') && 머 && 머.classList.contains('편')){ e.preventDefault(); 고치기(머); return; }
    if((e.key==='Enter' || e.key==='F2') && 머 && 머.classList.contains('막음')){ e.preventDefault(); 막음알림(머); return; }
    if((e.ctrlKey || e.metaKey) && (e.key==='v' || e.key==='V')){
      붙임받음 = false;
      setTimeout(() => { if(!붙임받음 && navigator.clipboard && navigator.clipboard.readText) navigator.clipboard.readText().then(붙이기, () => {}); }, 80);
      return;
    }
    if(e.ctrlKey || e.metaKey || e.altKey) return;
    if(머 && 머.classList.contains('막음') && (e.key.length===1 || e.key==='Process')){ e.preventDefault(); 막음알림(머); return; }
    if(머 && 머.classList.contains('편') && (e.key.length===1 || e.key==='Process')){
      if(e.key==='Process'){ 고치기(머, ''); return; }
      e.preventDefault(); 고치기(머, e.key);
    }
  });
  /* v2.6.2 복사·붙여넣기는 문서에서 받는다 — 표 상자에 초점이 있고 고른 칸이 있으면(이벤트 대상은 안 봄: 남은 글 고름·브라우저마다 대상이 달라 새던 것) */
  const 내차례 = () => !편집 && 고름 && document.activeElement===통 && 통.isConnected;
  document.addEventListener('copy', e => {
    if(!내차례()) return;
    const b = 범위(), 줄 = [];
    for(let r=b[0]; r<=b[2]; r++){ const 칸들 = [];
      for(let c=b[1]; c<=b[3]; c++){ const td = 칸(r,c); 칸들.push(td ? (td.classList.contains('편') && !td.classList.contains('공자동') ? 값(td.parentNode.dataset.p, td.dataset.k) : td.textContent).replace(/[\t\r\n]+/g,' ') : ''); }
      줄.push(칸들.join('\t')); }
    e.clipboardData.setData('text/plain', 줄.join('\n')); e.preventDefault();
  });
  document.addEventListener('paste', e => {
    if(!내차례()) return;
    e.preventDefault(); 붙임받음 = true; 붙이기((e.clipboardData || window.clipboardData).getData('text'));
  });
  function 붙이기(글자){
    if(!고름 || 글자==null) return;
    const 줄 = String(글자).replace(/\r\n?/g,'\n').replace(/\n$/,'').split('\n').map(l => l.split('\t').map(v => v.replace(/^"(.*)"$/s,'$1').replace(/""/g,'"')));
    const b = 범위(), 목 = []; let 막 = null;
    if(줄.length===1 && 줄[0].length===1){ for(const td of 편칸들()) 목.push(줄값(td, 줄[0][0])); 막 = 막음칸있음(); }   /* 한 값 = 고른 칸 모두 */
    else for(let i=0; i<줄.length; i++) for(let j=0; j<줄[i].length; j++){ const td = 칸(b[0]+i, b[1]+j); if(!td) continue;
      if(td.classList.contains('편')) 목.push(줄값(td, 줄[i][j])); else if(td.classList.contains('막음') && !막) 막 = td; }   /* 제품 줄은 건너뜀 */
    if(막) 막음알림(막);
    if(!목.length) return;
    고름 = { r0:b[0], c0:b[1], r1:Math.max(b[2], b[0]+줄.length-1), c1:Math.max(b[3], b[1]+Math.max(...줄.map(l => l.length))-1) }; 칠();
    바꿈(목);
  }
  통.addEventListener('scroll', () => { if(편집 && !목록.hidden) 펼침(편집.inp, 편집.inp.value.trim()); }, { passive:true });
  /* v2.34.0 폰(터치) 범위 · 복사 · 붙여넣기 · 채우기 · 지우기 = 공용 터치범위.js — 쓰기는 PC 붙여넣기·지우기와 같은 바꿈() */
  if(window.터치범위) 터치범위.표(표, {
    칸: td => td.classList.contains('편') && !td.classList.contains('편집중'),
    읽기: td => (td.classList.contains('편') && !td.classList.contains('공자동')) ? 값(td.parentNode.dataset.p, td.dataset.k) : td.textContent.trim(),
    쓰기: 목 => 바꿈(목.map(([td, v]) => 줄값(td, v))),
    막음: td => td.classList.contains('막음'),
    알림: td => 막음알림(td)
  });
}

/* v2.16.0
   품목등록업로드·BOM등록업로드 표에 이 제품 + 「모품목(상위 품번)」 이 그 제품인 반제품만 보임. 화면만 거름 —
   창고 시트·_입력·계산(공정흐름 자동 규칙·조립/가공 짜기·재단률·대조)은 전체 줄로 그대로 하고, 표를 그리기 직전에만 거름. 원부자재·추가할 제품은 안 거름. */
const 한제품명 = '(KRW) 알렉스 1200 높은 수납장 올화이트';
/* v2.94.0 보이는 제품 = 「품목등록test서버용」 쪽 체크(창고 _고른제품 {제품:[제품 품번…]}) · 문서가 없으면(null) 위 한제품명 제품 하나(처음 값) */
let 고른제품 = null, 고른제품글 = 'null';
function 고른제품바뀜(){
  캐시비움();   /* v2.119.0 */
  품목열쇠 = ''; 품목다시();
  if(BOM원 && 받은[BOM시트]){ BOM거름 = ''; BOM다시(); }
  try{ if(계산시트[고른]) 계산그리기(고른); }catch(e){} try{ 흐름상태예약(); }catch(e){} try{ 모두보내기(); }catch(e){}
}
/* v2.416.0 테스트서버용 제품 품번이 조혼생산제품정보 단품 코드와 같거나 품명이 똑같으면(등록 전 줄만) 체크돼 있어도 품목등록업로드·보내기에 안 넣음(그 제품은 조혼 구역에서 등록) */
let 조혼코드판 = null, 조혼코드들 = new Set();
const 조이름 = v => '명:' + String(v ?? '').normalize('NFC').replace(/\s+/g, '').toLowerCase();
function 조혼겹(p, 명){ if(조혼코드판 !== 조혼입력){ 조혼코드판 = 조혼입력; 조혼코드들 = new Set(Object.values((조혼입력 || {}).단품 || {}).flat().flatMap(x => x ? [String(x.코드 || '').trim().toLowerCase(), x.이름 ? 조이름(x.이름) : ''] : []).filter(Boolean)); }
  return ([p, 원번(p)].some(q => 조혼코드들.has(String(q).toLowerCase())) || (!!명 && 조혼코드들.has(조이름(명)))) && !등록잠긴번(p) && !제품완료(p); }
function 한제품번호(칸 = 품목칸, 줄0 = null){   /* 품목 줄 → 제품 품번 + 그 반제품 품번 · 줄을 안 주면 품목조각(다 받기 전엔 null) */
  if(!줄0 && (!칸 || !품목조각.length || 품목조각.some(x => !x))) return null;
  const I = k => 칸.indexOf(k), ni = I('품명'), pi = I('품번'), ai = I('품목자산분류'), mi = I('모품목(상위 품번)'), 글 = (v, i) => i<0 ? '' : String(v[i]??'').trim();
  const 줄 = 줄0 || [].concat(...품목조각), s = new Set();
  for(const r of 줄) if(흐름맞(r) && 글(r.v, ai)==='제품' && 글(r.v, pi) && (r.조혼 || (고른제품 ? 고른제품.has(원번(글(r.v, pi))) && !조혼겹(글(r.v, pi), 글(r.v, ni)) : 글(r.v, ni)===한제품명)) && (완료넣기 || (뺌정함 && !뺀제품.has(글(r.v, pi))))) s.add(글(r.v, pi));   /* v2.225.0 */   /* v2.94.0 · v2.159.0 조혼 = 그 메뉴에서 체크한 것 */
  const 제 = new Set(s);
  for(const r of 줄) if(흐름맞(r) && 글(r.v, ai)==='반제품' && 제.has(글(r.v, mi)) && (글(r.v, pi) || r.조혼)) s.add(글(r.v, pi) || '#' + r.행);   /* v2.159.0 조혼 반제품 품번 빈칸 = #행 */
  return s;
}
function 표만들기(칸, 줄, 이름){
  const 통 = document.createElement('div');
  if(이름===BOM시트){   /* v2.20.0 줄 = BOM줄짜기(품목등록업로드 화면 값만) — 받은 BOM 시트 줄은 안 씀 */
    const mi = 칸.indexOf('모품목번호'), 짠 = BOM화면줄(칸);
    BOM원 = { 칸 }; 줄 = 짠 || []; BOM거름 = 짠 ? JSON.stringify(짠.map(r => r.v)) : '';
    const 보일 = 한제품번호() || new Set(); 줄 = 줄.filter(r => 보일.has(r.m || String(r.v[mi]??'').trim()));   /* v2.50.0 재공품 모품목 줄 = 반제품(r.m)으로 거름 */   /* v2.16.0 한 제품만 — 짜기 뒤에 거름 */
  }
  if(!줄.length){ 통.className='state'; 통.innerHTML='<div class="big">줄 없음</div>'; return 통; }
  const 품 = 이름===품목시트, pi = 칸.indexOf('품번'), 편 = 품 ? 편칸.map(k => 칸.indexOf(k)) : [];
  const ai = 칸.indexOf('품목자산분류'), mi0 = 칸.indexOf('모품목(상위 품번)');
  /* v2.134.0 제품(+그 반제품) 차례 = 품목등록test서버용에서 고른 차례(_고른제품.제품 배열) · 묶음 안·안 고른 줄은 엑셀 차례 · 아래 「빠짐」(v2.119.2)은 그대로 뒤에 */
  if(품 && 고른제품 && pi>=0 && ai>=0){ const 순 = new Map([...고른제품].map((c, i) => [c, i])), 열 = r => String(r.v[String(r.v[ai]??'').trim()==='반제품' ? mi0 : pi] ?? '').trim(), 자리 = r => 순.has(원번(열(r))) ? 순.get(원번(열(r))) : Infinity;
    줄 = 줄.map((r, i) => [r, i]).sort((x, y) => 자리(x[0]) - 자리(y[0]) || x[1] - y[1]).map(x => x[0]); }
  /* v2.5.0 업체별 단품명에 없는 제품 + 그 제품의 반제품 줄 = 맨 아래(차례는 그대로), 품명 빨강. 단품업체를 아직 못 받았으면 안 따짐 */
  let 없음 = new Set();
  if(품 && 단품업체 && pi>=0 && ai>=0){
    for(const r of 줄) if(String(r.v[ai]??'').trim()==='제품'){ const c = String(r.v[pi]??'').trim(); if(!단품업체.has(원번(c))) 없음.add(c); }
    if(없음.size){ const 빠짐 = r => { const a = String(r.v[ai]??'').trim();
        return a==='제품' ? 없음.has(String(r.v[pi]??'').trim()) : a==='반제품' && 없음.has(String(r.v[mi0]??'').trim()); };
      줄 = 줄.filter(r => !빠짐(r)).concat(줄.filter(빠짐)); }   /* v2.119.2 되살림 */
  }
  if(품){ const ni = 칸.indexOf('품명'); 공꼬리 = new Map(); 공모꼬리 = new Map(); 셈기억.clear();   /* v2.8.0 · v2.297.0 */
    if(ni>=0 && pi>=0) for(const r of 줄) if(String(r.v[ai]??'').trim()==='반제품'){ const p = String(r.v[pi]??'').trim(), n = String(r.원명 ?? r.v[ni]??'').trim(), j = n.lastIndexOf('_');   /* v2.118.2 공통반자재 = 원래 품명 꼬리 */
      if(p && j>=0 && n.slice(j+1)){ 공꼬리.set(p, n.slice(j+1)); const m = mi0>=0 ? String(r.v[mi0]??'').trim() : ''; if(m) 공모꼬리.set(p + '\t' + m, n.slice(j+1)); } }   /* v2.297.0 공모꼬리 = 그 제품 아래 부속명 */
    색모 = new Map(); if(pi>=0 && mi0>=0) for(const r of 줄) if(String(r.v[ai]??'').trim()==='반제품'){ const p = String(r.v[pi]??'').trim(), m = String(r.v[mi0]??'').trim(); if(p && m){ if(!색모.has(p)) 색모.set(p, new Set()); 색모.get(p).add(m); } }   /* v2.218.0 부속 → 제품 */
    동일짝셈();   /* v2.96.0 */
    공규칙셈();   조혼맞춤예약();   /* v2.237.0 공꼬리·색모 셈 뒤 */
    const 보일 = 한제품번호(칸, 줄); 줄 = 줄.filter(r => 흐름맞(r) && (빈번줄(r, 칸) || 보일.has(String(r.v[pi]??'').trim() || (r.조혼 ? '#' + r.행 : ''))) && (String(r.v[ai]??'').trim()!=='반제품' || 보일.has(String(r.v[mi0]??'').trim()))); }   /* v2.16.0 한 제품만 — 계산(공꼬리·공규칙) 뒤에 거름 */
  let 순 = 칸.map((_, i) => i);   /* v2.219.0 사용자 지시 — 품목등록업로드 화면 열 차례만: 투입수량·재단률·합판코드·필름코드·필름 소요량(M)(지금 차례 그대로) = 영문명 바로 앞 · 자료·셈·저장·보내기 = 칸 차례 그대로 */
  if(품){ const 옮 = ['투입수량','재단률','합판코드','필름코드','필름 소요량(M)'].map(k => 칸.indexOf(k)).filter(i => i >= 0).sort((a, b) => a - b), ei = 칸.indexOf('영문명');
    if(ei >= 0 && 옮.length && !옮.includes(ei)){ const 남 = 순.filter(i => !옮.includes(i)); 남.splice(남.indexOf(ei), 0, ...옮); 순 = 남; } }
  const h = ['<table class="dpr-t' + (품 ? ' 품표' : '') + '"><thead><tr>' +
    순.map(i => { const k = 칸[i]; const 필 = 필수칸[이름]?.has(String(k).trim()), 영 = (품 && 영림원열.has(String(k).trim())) || 이름===BOM시트;   /* v2.39.0 · v2.44.0 BOM = 500302 30칸(11-23 대조 같음) */
      const t = [영?(품?'영림원 품목등록업로드(500259) 열':'영림원 BOM등록업로드(500302) 열'):'', 필?'영림원 필수':''].filter(Boolean).join(' · ');
      return `<th class="${(i===0?'dpr-k':'') + (필?' 필수':'') + (영 && !품?' 영열':'')}"${t?` title="${t}"`:''}>${글(k)}</th>`; }).join('') + '</tr></thead><tbody>'];
  if(품) h[0] = h[0].replace('<thead><tr>', `<thead><tr><th class="단서 두께" title="영림원 칸 아님 — 합판코드 드롭 차례">보드두께</th><th class="단서 두께" title="영림원 칸 아님 — 필름코드 드롭 차례">엣지두께</th><th class="단서 보링" title="영림원 칸 아님 — 로앤 출고내역 보링규격">보링수량</th><th class="단서 보링" title="영림원 칸 아님 — 공정흐름에 경첩보링이 있는 반제품만 · 명세 1장 단가 ÷ 경첩보링 단가">경첩보링수량</th><th class="단서" title="${글(공정못 ? '입력폼 공정흐름을 읽지 못함 — ' + 공정못 : '영림원 칸 아님 — BOM 연동용 · 목록 = 입력폼 공정흐름 완료')}">공정흐름</th><th class="단서 소요" title="영림원 칸 아님 — BOM 연동용">소요량</th>` + 엣지칸.map(e => `<th class="단서 엣지" title="영림원 칸 아님 — 공정흐름에 엣지가 있는 반제품만 · 0 · 1 · 2">${e}</th>`).join('') + '<th class="단서 결보호" title="영림원 칸 아님 — 재단률 셈(에이엠티 재단편집 기본규칙) · O · X">결보호</th><th class="단서" title="공통반자재 — 여러 제품에 같은 반제품(입력설정 공통반자재)">공통</th><th class="단서" title="영림원 칸 아님 — 구매자재설정 색상">색상</th>');   /* v2.110.0 품명 바로 앞 */   /* v2.40.1 엣지W·D = 품명 왼쪽(영림원 45열 한 덩어리) */   /* v2.19.0 소요량 덧칸 */   /* v2.6.0 품명 앞 덧칸 */
  if(품) 줄 = 줄.filter(r => !r.조혼).concat(줄.filter(r => r.조혼));
  if(품 && pi>=0 && ai>=0){   /* v2.253.0 구역마다 잠긴(입력폼 품목 대기·진행중·완료) 제품 + 그 반제품 = 아래(화면 차례만) */
    const 제키 = r => String(r.v[String(r.v[ai]??'').trim()==='반제품' ? mi0 : pi] ?? '').trim(), 잠 = r => !!등록잠긴번(제키(r));
    줄 = [false, true].flatMap(z => [false, true].flatMap(l => 줄.filter(r => !!r.조혼 === z && 잠(r) === l)));
    잠긴차례글 = 잠긴차례(줄.filter(r => String(r.v[ai]??'').trim()==='제품').map(r => String(r.v[pi]??'').trim())); }   /* v2.161.0 출처 구역 — 화면 차례만(자료·셈 그대로) */
  const 열수 = (h[0].match(/<th[ >]/g) || []).length, 빈번들 = []; let 구역 = null;
  for(const r of 줄){
    if(품 && 구역 !== !!r.조혼){ 구역 = !!r.조혼; h.push(`<tr class="출처줄"><td colspan="${열수}"><span>${구역 ? '조혼생산제품정보' : '품목등록test서버용'}</span></td></tr>`);}
    const p = 품 ? (String(r.v[pi]??'').trim() || '#' + r.행) : '';
    const 빈번 = 품 && 빈번줄(r, 칸);   /* v2.262.0 */
    let tr = 품 ? `<tr data-p="${글(p)}" data-줄행="${글(r.행)}"${빈번 ? ` data-빈번="${글(String(r.v[mi0]??'').trim())}"` : ''}${String(r.v[ai]??'').trim()==='제품'?' class="제품줄"':''}>` : '<tr>';   /* v2.107.0 */
    const 반 = 품 && String(r.v[ai]??'').trim()==='반제품';
    const 빨 = 없음.size && (반 ? 없음.has(String(r.v[mi0]??'').trim()) : 없음.has(p));
    if(품) for(const k of 두께칸)   /* v2.27.0 공정흐름 앞 두께 두 칸 — 반제품만 */
      tr += 반 ? `<td class="편 num 살구" data-k="${k}" data-반="1" title="${살말}">${글(값(p,k))}</td>` : `<td class="막음" data-k="${k}"></td>`;   /* v2.64.0 살구 */
    if(품) tr += 반 ? `<td class="편 num 살구" data-k="보링수량" data-반="1" data-모="${글(String(r.v[mi0]??'').trim())}" data-규="${글(String(r.v[칸.indexOf('규격')]??''))}">${글(값(p,'보링수량'))}</td>` : `<td class="막음" data-k="보링수량" data-반="0"></td>`;   /* v2.90.0 보링칠 이 자동 값 · v2.92.0 흐름에 보링 없으면 보링칠 이 막음 */
    if(품) tr += 반 ? `<td class="편 num 살구" data-k="경첩보링수량" data-반="1" data-모="${글(String(r.v[mi0]??'').trim())}" data-규="${글(String(r.v[칸.indexOf('규격')]??''))}">${글(값(p,'경첩보링수량'))}</td>` : `<td class="막음" data-k="경첩보링수량" data-반="0"></td>`;   /* v2.407.0 경첩칠 */
    if(품) tr += 반 || String(r.v[ai]??'').trim()!=='제품'
      ? ((자) => `<td class="편 드롭칸${공밖(p)?' 목록밖" title="입력폼 공정흐름에 없음':자?` 공자동" title="${글(자.근거)}`:''}" data-k="공정흐름">${글(자 ? 자.v : 값(p,'공정흐름'))}</td>`)(반 && 공자동(p))   /* v2.6.0 · v2.8.0 자동 */
      : r.조혼 || 빈번 ? `<td class="막음" data-k="공정흐름" data-알림="제품 — 조립">조립</td>`   /* v2.6.1 제품 = 조립 고정 */
      : `<td class="편 드롭칸" data-k="${제흐름칸}">${글(값(p, 제흐름칸))}</td>`;   /* v2.364.0 조립 · AMT통합가공-조립(공정칠 이 막음·까닭) */
    if(품){ const k = '투입수량@' + String(r.v[mi0]??'').trim();   /* v2.19.0 공정흐름 옆 「소요량」 = 투입수량 칸과 같은 열쇠(같은 값) → BOM 조립 줄 분자 */
      tr += 반 ? `<td class="편 num 살구" data-k="${글(k)}" title="${살말}">${글(값(p,k))}</td>` : `<td class="막음" data-k="${글(k)}"></td>`; }   /* v2.64.0 살구 */
    if(품) for(const k of 엣지칸) tr += 엣지td(p, 반, k);
    if(품) tr += 반 && NC흐름(p) ? `<td class="막음 엣지막" data-k="결보호" data-반="1" data-엣원="편 드롭칸" data-엣막="1" data-알림="${NC막글}" title="${NC막글}">${글(값(p,'결보호'))}</td>`   /* v2.156.0 */
      : 반 ? `<td class="편 드롭칸" data-k="결보호" data-반="1">${글(값(p,'결보호'))}</td>` : `<td class="막음" data-k="결보호" data-알림="제품 — 반제품만 입력됩니다"></td>`;   /* v2.110.0 */   /* v2.40.1 품명 왼쪽 */
    if(품) tr += 공통td(r, p, 반);   /* v2.115.0 */
    if(품) tr += 색td(p, 반, !반 && 제품완료(p));   /* v2.218.0 */
    for(const i of 순){   /* v2.219.0 화면 열 차례 */
      const ei = 편.indexOf(i);
      if(ei>=0){ let k = 편칸[ei];
        if(k==='기본구매처' && !반){   /* v2.5.0 제품 줄 = 업체별 단품명 업체(고칠 수 없음) */
          const u = 단품업체 && 단품업체.get(원번(p)), v = 제품구매처(p), 없 = 구매처없음(v);   /* v2.215.0 본사 = 빈칸 · 거래처에 없음 = 빨강 */
          tr += `<td class="막음${없 ? ' 꼭' : ''}" data-k="${k}" data-알림="${글(본사업체(u) ? '제품 — 업체별 단품명 「' + String(u).trim() + '」 = 자체생산 · 기본구매처 빈칸' : 없 ? '기본구매처 「' + v + '」 — 영림원 거래처(입력폼 거래처등록 완료)에 없음' : '제품 — 업체별 단품명 업체')}"${없 ? ` title="${글('기본구매처 「' + v + '」 — 영림원 거래처(입력폼 거래처등록 완료)에 없음')}"` : ''}>${글(v)}</td>`; continue; }
        if(반제품칸.has(k) && !반){ tr += `<td class="막음" data-k="${k}"></td>`; continue; }   /* v2.3.0 제품 줄 = 입력 안 됨 */
        if(k==='투입수량') k = '투입수량@' + String(r.v[mi0]??'').trim();
        tr += `<td class="편${k.startsWith('투입수량')?' num':''}${고를칸[k]?' 드롭칸':' 살구'}" data-k="${글(k)}"${반 && (엣지관련칸.includes(k) || k==='합판코드')?' data-반="1"':''}${고를칸[k]?'':` title="${살말}"`}>${글(값(p,k))}</td>`; continue; }   /* v2.64.0 목록 없는 칸 = 살구 */
      const v = r.v[i];
      if(빈번 && i===pi){ const o = 단품고.상, 부 = (o.고름[r.행] || {}).부 || (o.원[r.행] || {}).부;
        tr += `<td class="꼭" title="${글('품번 없음 — ' + (부 ? '같은 제품에 같은 부속명 · 이미 있는 품번' : '부속명 고르기'))}"></td>`; continue; }
      if(품 && 품분류칸.includes(칸[i]) && !r.공묶 && String(r.v[pi] ?? '').trim()){ tr += `<td class="편 드롭칸" data-k="${칸[i]}">${글(v)}</td>`; continue; }   /* v2.220.0 품목 분류 = 입력폼 완료 분류 드롭 · 손 값 먼저 */
      if(품 && 칸[i]==='필름 소요량(M)'){ tr += `<td class="num" data-k="필름소요" data-반="${반?1:0}" data-규="${글(String(r.v[칸.indexOf('규격')]??''))}"></td>`; continue; }   /* v2.41.0 필름칠 이 채움 */
      if(반 && 칸[i]==='재단률'){   /* v2.9.0 에이엠티 재단 편집 기본규칙 — 재단칠 이 채움 */
        tr += `<td class="num" data-k="재단률" data-번="${글(p)}" data-모="${글(String(r.v[mi0]??'').trim())}" data-규="${글(String(r.v[칸.indexOf('규격')]??''))}" ></td>`; continue; }   /* v2.109.0 엑셀 원래 값 안 씀 */
      const 빨칸 = 빨 && 칸[i]==='품명';
      const cls = (i===0?'dpr-k':'') + (typeof v==='number'?' num':'') + (품 && 칸[i]==='품명'?' 품명칸':'') + (r.꼭 && r.꼭.has(i) ? ' 꼭' : '');   /* v2.50.0 */
      if(r.말 && r.말[i] != null){ tr += `<td${cls?` class="${cls.trim()}"`:''} title="${글(r.말[i])}">${글(별명(v))}</td>`; continue; }
      tr += `<td${cls?` class="${cls.trim()}"`:''}${빨칸?' title="업체별 단품명에 없음 — 매칭될 때까지 등록 안 됨"':(i===0?` title="${글(별명(v) + (반 && 단품고 && 단품고.원명(r.행) ? ' — 원래 「' + 별명(단품고.원명(r.행)) + '」' : ''))}"`:'')}>${글(별명(v))}${반 && 칸[i]==='품명' ? 단품단추(r, '부') : ''}</td>`;
    }
    h.push(tr + '</tr>');
    if(빈번) 빈번들.push(r);
  }
  h.push('</tbody></table>');
  통.className = '표통'; 통.innerHTML = h.join('');
  if(품) 단품잠글 = 단품잠셈();
  if(빈번들.length){ const m = new Map(빈번들.map(r => ['#' + r.행, r]));   /* v2.262.0 품번 없는 줄 = 품번이 생길 때까지 입력 칸 막음 · 합판코드 칸만 품번용 코드 + ▾ */
    통.querySelectorAll('tr[data-빈번]').forEach(tr => { const r = m.get(tr.dataset.p); tr.querySelectorAll('td[data-k]').forEach(td => { const 합 = td.dataset.k === '합판코드';
      td.className = 합 ? '고칸' : '막음'; for(const k of Object.keys(td.dataset)) delete td.dataset[k]; td.removeAttribute('title'); td.textContent = ''; if(!합){ td.dataset.알림 = '품번 없음'; return; }
      td.innerHTML = 글(String(r.v[칸.indexOf('합판코드')] ?? '').trim()) + 단품단추(r, '합'); }); }); }
  if(품) 통.querySelectorAll([...색칸].map(k => `td[data-k="${k}"]`).join(',')).forEach(td => { if(NC자재막(td.parentNode.dataset.p, td.dataset.k)) return; const c = 색값(td.parentNode.dataset.p, td.dataset.k); if(!c) return;   /* v2.218.0 색상 자동 = 못 고침(보라 · 까닭 마우스) */
    td.classList.remove('편', '살구', '드롭칸'); td.classList.add('막음', '색자동'); td.dataset.알림 = td.title = c.근거; td.textContent = c.v; });
  if(품) 통.querySelectorAll([...색칸].map(k => `td[data-k="${k}"]`).join(',')).forEach(td => { const b = 색빈(td.parentNode.dataset.p, td.dataset.k); if(!b || td.classList.contains('엣지막') || NC자재막(td.parentNode.dataset.p, td.dataset.k)) return;   /* v2.244.0 규칙 빈칸 = 못 고침 · 빈칸(빨강은 고정칠) */
    td.classList.remove('편', '살구', '드롭칸'); td.classList.add('막음', '색자동'); td.dataset.알림 = td.title = b.왜; td.textContent = ''; });
  if(품) 엣지칠(통);   /* v2.157.0 엣지 관련 칸 막음 = 그리자마자 */
  if(품) 재단칠예약();   /* v2.9.0 · v2.287.0 한 차례에 여러 번 그려도 한 번 */
  if(품) setTimeout(() => { 필름칠(); 보링칠(); 동일칠(); 투입칠(); 기본꼭칠(); 고정칠(통); if(window.추천칠) 추천칠(통); 흐름상태예약(); });   /* v2.41.0 · v2.90.0 · v2.96.0 · v2.99.0 */
  if(품) 편집달기(통);
  if(이름===BOM시트){
    const 몫 = k => 칸.indexOf(k), mi = 몫('모품목번호'), gi = 몫('공정'), i번 = 몫('하위품번');
    const trs = 통.querySelectorAll('tbody tr'); 연동줄 = [];
    줄.forEach((r, n) => { if(r.폼) return; if(r.가공) 연동줄.push({ tr:trs[n], m:r.m, gi, 필:r.필, 공:r.공, 빈:r.빈 }); trs[n].dataset.행 = r.가공 ? (r.행 || (r.필 ? '엣지' : '재단')) : '조립'; });   /* v2.50.0 재공 */   /* v2.26.0 행 = BOM빈칠 까닭 */   /* v2.11.0 공정 칸 · v2.20.0 필 = 필름 줄 */
    const i모명 = 몫('모품목명'); 모줄 = [];   /* v2.12.0 */
    if(i모명>=0) 줄.forEach((r, n) => { if(r.재모 || r.폼) return; const td = trs[n].cells[i모명]; 모줄.push({ td, 명:String(r.v[i모명]??'').trim(), 원:td.getAttribute('title')||'' }); });
    const i자 = 몫('소요량(분자)'), i모 = 몫('소요량(분모)'); 조립줄 = [];   /* v2.3.0 투입수량 짝 = 조립 줄 */
    줄.forEach((r, n) => { if(r.폼 || String(r.v[gi]??'').trim()!=='조립') return;
      조립줄.push({ tr:trs[n], m:String(r.v[mi]??'').trim(), 번:String(r.v[i번]??'').trim(), 합:r.합, 자:String(r.v[i자]??''), 모:String(r.v[i모]??''), i자, i모 }); });
    if(!연동중) setTimeout(연동칠);   /* v2.287.0 연동칠 안에서 그린 BOM = 그 연동칠이 이어서 칠함 */
  }
  return 통;
}
/* v2.81.0
   등록 흐름 줄 단추마다: 그 탭의 빨강 칸(이미 있는 표시 — 꼭 · 목록밖) 1개 이상 = 「확인필요」 · 0개 = 「등록가능」 · 아직 못 셈(자료 읽는 중) = 표시 없음. 까닭(빨강 칸 수) = 마우스.
   계산 탭 = 짜() 칸의 꼭·밖 · 품목등록업로드·BOM등록업로드 = 만들어 둔 표(받은[u])의 td.꼭·td.목록밖(BOM 표가 없으면 화면에 안 붙이고 만들어 둠). 입력·자료가 바뀌면(연동칠·폼 자료 받음) 0.3초 뒤 다시 셈. */
let 흐름틀 = 0;
/* v2.113.0 「확인필요」 누름 = 그 탭 빨강 줄로 — 다시 누르면 다음 줄 */
const 확인차례 = {};
/* v2.234.3 가는 줄 = 숫자 셈(흐름칸셈)과 같은 칸 전부(빨강·주황·노랑) · 잠긴 줄(tr.등록줄) 뺌(셈도 뺌) */
const 확인칸고름 = () => [...흐름빨, ...흐름주, ...흐름노].map(k => ':scope > td.' + k + ':not(.분류신규)').join(', ');   /* v2.280.0 분류 신규 노랑 = 셈·가기 뺌(빨강·주황 칸은 분류신규가 안 붙음) */
const 확인줄들 = () => { const 고름 = 확인칸고름(); return [...document.querySelectorAll('#속 .표통 table.dpr-t > tbody > tr')].filter(tr => !tr.hidden && !tr.classList.contains('등록줄') && tr.querySelector(고름)); };
function 확인가기(열쇠, 다음){
  const 들 = 확인줄들(); if(!들.length) return false;
  let i = 다음 ? (확인차례[열쇠] ?? -1) + 1 : 0; if(i >= 들.length) i = 0; 확인차례[열쇠] = i;
  const tr = 들[i]; 칸가기(tr, tr.querySelector(확인칸고름())); return true; }
/* 표 찾기로 가려진 줄로 갈 때 = 찾기를 비우고 감 */
function 찾기풀기(tr){ if(!tr || tr.dataset.찾기밖 == null) return; const 통 = tr.closest('.표통'), 바 = 통 && 통.previousElementSibling, 칸 = 바 && 바.matches('.표찾기') ? 바.querySelector('input') : 통 && [...통.parentElement.querySelectorAll(':scope > .표찾기 input')].pop(); if(칸 && 칸.value){ 칸.value = ''; 칸.dispatchEvent(new Event('input')); } }
function 칸가기(tr, td){ const 통 = tr.closest('.표통'); 찾기풀기(tr);
  document.querySelectorAll('#속 tr.확인지금').forEach(x => x.classList.remove('확인지금')); tr.classList.add('확인지금'); if(tr.closest('.품표') && td.title) setTimeout(() => 막음알림(td, td.title.split('\n')[0]), 60);   /* v2.421.0 색 없음 = 까닭 글(밀린 뒤) */
  const 붙 = tr.querySelector(':scope > td.dpr-k'), 왼 = 붙 ? 붙.offsetWidth : 0, 머 = (통.querySelector('thead') || {}).offsetHeight || 0;
  const t = 통.getBoundingClientRect(), r = tr.getBoundingClientRect(), c = td.getBoundingClientRect();
  통.scrollTop += (r.top - t.top) - 머 - Math.max(0, (통.clientHeight - 머) / 3);
  if(붙 && getComputedStyle(붙).right === '0px' && td.cellIndex < 붙.cellIndex){ if(c.left < t.left || c.right > t.left + 통.clientWidth - 왼) 통.scrollLeft += c.left - t.left - 8; }   /* v2.382.0 폰 = 품명이 오른쪽에 붙어 있는 동안 */
  else if(c.left < t.left + 왼 || c.right > t.left + 통.clientWidth) 통.scrollLeft += (c.left - t.left) - 왼 - 40;
  const 쪽통 = document.querySelector('.wrap'), 위 = 통.getBoundingClientRect().top; if(위 < 0 || 위 > innerHeight * .6) 쪽통.scrollTop += 위 - 8;   /* v2.382.0 밀리는 상자 = .wrap */
}
document.addEventListener('click', e => {
  const 표 = e.target.closest && e.target.closest('#고름 .흐름표.bad'); if(!표) return;
  const b = 표.closest('.chip[data-u]'); if(!b) return;
  e.preventDefault(); e.stopPropagation();
  const u = b.dataset.u; let t = b.dataset.t;
  if(!t && 계산시트[u]){ const 탭 = Object.keys(계산시트[u].탭 || {}); t = 탭.includes(계산탭[u]) && 흐름센(u, 계산탭[u]) ? 계산탭[u] : (탭.find(x => 흐름센(u, x)) || 계산탭[u]); }
  폰접기();   /* v2.382.0 */
  const 열쇠 = u + '\t' + (t || ''), 여기 = 고른 === u && (!t || 계산탭[u] === t) && 확인줄들().length;
  if(여기){ 확인가기(열쇠, true); return; }
  if(t) 계산탭[u] = t;
  Promise.resolve(시트고름(u)).then(() => { let n = 0; const 기다림 = () => { if(확인가기(열쇠, false) || ++n > 30) return; setTimeout(기다림, 100); }; setTimeout(기다림, 50); });
}, true);
function 흐름상태예약(){ if(저장도는()){ 저장중보류.흐름 = true; return; } clearTimeout(흐름틀); 흐름틀 = setTimeout(() => { 흐름틀 = 0; 흐름상태(); }, 300); }
/* v2.180.0 「등록가능」 = 고칠 표시가 하나도 없을 때만. 셈 = 빨강(꼭·목록밖·보링없음·흐름없음) + 주황(모자람·동일다름·보링여럿·재단못·필름못·엣지없음) + 노랑(신규·조립바뀜)
   흐름센 = 합(숫자 — 전과 같은 자리) · 흐름갈래 = {빨, 주, 노} · 단추 색 = 가장 센 것 · 마우스 = 셋 수. 보내기·잠금과 상관없음(표시만). */
const 흐름빨 = ['꼭','목록밖','보링없음','흐름없음'], 흐름주 = ['모자람','동일다름','보링여럿','재단못','필름못','엣지없음'], 흐름노 = ['신규','조립바뀜'];
function 흐름갈래(u, 탭){ const o = 흐름칸셈(u, 탭); if(!o) return null; const 메 = 칩탭[u];   /* v2.181.0 + 입력폼 받기 못 넘길 줄(빨강 쪽) — 소요자재는 바깥 단추·소요자재 갈래에만 */
  o.폼 = 0; return o; }   /* v2.184.0 확인필요 = 보통 줄의 빨강·주황·노랑만(입력폼 받기 「못 넘길」 수 안 더함) */
let 흐름짠 = null;
function 흐름칸셈(u, 탭){
  const d = 계산시트[u], o = { 빨:0, 주:0, 노:0 };
  if(d){ let 짠 = 흐름짠 && 흐름짠.get(u) || null; if(!짠){ try{ 짠 = 필수빨강(u, d.짜()); }catch(e){ return null; } if(!짠) return null; if(흐름짠) 흐름짠.set(u, 짠); }   /* v2.399.0 한 번의 흐름상태 안 = 갈래 단추도 같은 셈 */   /* v2.97.0 */
    const 덧 = (c, 목) => !!c.cls && 목.some(k => (' ' + c.cls + ' ').includes(' ' + k + ' '));
    const 메 = 탭메뉴[u], 값 = c => c && typeof c==='object' ? c.v : c;   /* v2.183.0 잠긴 줄(입력폼 대기·진행중·완료 — 고칠 수 없음) = 셈에서 뺌 · 잠김칠과 같은 판단(입력 칸 품번 · 입력 칸 없는 탭 = 칸 값) */
    const 잠줄 = 줄 => !!메 && (줄.some(c => c && typeof c==='object' && c.편) ? 줄.some(c => c && typeof c==='object' && c.편 && c.편.p && 메뉴잠긴번(메, c.편.p)) : 줄.some(c => { const v = 값(c); return v != null && v !== '' && !!메뉴잠긴번(메, String(v).trim()); }));
    for(const k in 짠) if(탭 == null || k===탭) for(const 줄 of 짠[k] || []){ if(잠줄(줄 || [])) continue; for(const c of 줄 || []){ if(!c || typeof c!=='object') continue;
      if(c.꼭 || c.밖 || 덧(c, 흐름빨)) o.빨++; else if(c.모 || 덧(c, 흐름주)) o.주++; else if((c.신 && !c.분신) || 덧(c, 흐름노)) o.노++; } }   /* v2.280.0 분류 신규(분신) = 셈 안 함 */
    return o; }
  if(u===BOM시트 && !받은[u] && 받은[품목시트] && 품목조각.length && 품목조각.every(x => x)){ const t = 시트들.find(x => x.이름===u); if(t){ try{ 받은[u] = 표만들기(t.칸||[], [], u); BOM빈칠(); }catch(e){} return null; } }
  const 통 = 받은[u]; if(!통 || !통.querySelectorAll) return null;
  const 고 = 목 => [...통.querySelectorAll(목.map(k => 'td.' + k).join(', '))].filter(td => !td.parentNode.classList.contains('등록줄'));   /* v2.183.0 잠긴 줄(회색) 뺌 */
  o.빨 = 고(흐름빨).length;
  o.주 = 고(흐름주).filter(td => !흐름빨.some(k => td.classList.contains(k))).length;
  o.노 = 고(흐름노).filter(td => !td.classList.contains('분류신규') && ![...흐름빨, ...흐름주].some(k => td.classList.contains(k))).length;   /* v2.280.0 분류 신규 뺌 */
  return o;
}
/* v2.421.0 품목등록업로드에 색 표시가 없으므로 등록저장이 막힐 때 제품 · 부속 · 칸 이름을 글로(흐름칸셈 의 빨강과 같은 칸) */
function 품목막힌글(최대 = 15){
  const 표 = 받은[품목시트] && 받은[품목시트].querySelector && 받은[품목시트].querySelector('table'); if(!표) return '';
  const 머 = [...표.tHead.rows[표.tHead.rows.length - 1].cells].map(머글), ni = 머.indexOf('품명'), 줄 = [];
  for(const tr of 원줄(표)){ if(!tr.dataset.p || tr.classList.contains('등록줄')) continue;
    const 칸 = [...tr.cells].flatMap((td, i) => 흐름빨.some(k => td.classList.contains(k)) ? [머[i]] : []); if(칸.length) 줄.push((tr.cells[ni] ? tr.cells[ni].textContent.trim() : '') + ' — ' + [...new Set(칸)].join(', ')); }
  return 줄.length ? '품목등록업로드에 채울 칸이 있어 등록저장을 멈췄습니다.\n\n' + 줄.slice(0, 최대).join('\n') + (줄.length > 최대 ? '\n… 외 ' + (줄.length - 최대) + '줄' : '') : ''; }
window.품목막힌글 = 품목막힌글;
function 흐름센(u, 탭){ const o = 흐름갈래(u, 탭); return o ? o.빨 + o.주 + o.노 + o.폼 : null; }
let 자료모양본 = '';
/* v2.145.0 원인 = 연 뒤 약 1.4초에 업체별 단품 자료가 오기 전 표를 먼저 그려 확인필요 185줄·묶기 0 이 보였다가 0.3초 뒤 14줄·묶기 107 로 바뀜.
   고침 = 손 값·품목등록업로드·입력폼 대조 자료 10가지를 모두 받을 때까지 표·확인필요 표시를 감춤(「읽는 중입니다…」) → 다 받으면 한 번 다시 그린 뒤 보임 · 로그인 없는 기기처럼 끝내 못 받는 자료가 있으면 연 뒤 10초에 그대로 보임(못 읽은 칸은 원래대로 빨강) */
let 받음끝 = false, 공정읽은때 = 0;
function 받음보기(){ if(받음끝) return;
  /* v2.276.0 공정흐름 목록을 한 번도 못 받음 = 표를 안 보임 · 로그인되면 저절로 이어짐 · 10초는 목록을 받은 때부터 */
  const 속 = document.getElementById('속');
  if(!공정읽음){ if(window.폼로그인 === false) 속.dataset.못 = '입력폼 로그인 필요'; else delete 속.dataset.못; return; }
  if(!공정읽은때){ 공정읽은때 = performance.now(); delete 속.dataset.못; }
  let 정 = false; try{ 정 = 완료판정(); }catch(e){ console.warn('완료판정', e); }
  const 다 = 정 && 입력새 !== null && 품목조각.length && 품목조각.every(Boolean) && Object.values(자료읽음).every(f => f());
  if(!다 && performance.now() - 공정읽은때 < 10000) return;
  if(!뺌정함){ 뺌정함 = true; try{ 다시셈(); }catch(e){} }   /* v2.225.0 10초에도 못 정함 = 뺄 것 없이 전처럼 */
  받음끝 = true; 캐시비움();
  try{ if(받은[품목시트]) 품목표다시(); }catch(e){} try{ 기본꼭칠(); }catch(e){} try{ if(계산시트[고른]) 계산그리기(고른); }catch(e){}
  requestAnimationFrame(() => { document.body.classList.remove('받는중'); 흐름상태예약(); }); }
setInterval(() => { if(!받음끝) 받음보기(); }, 200);
function 흐름단추칠(b){
    const g = 흐름갈래(b.dataset.u, b.dataset.t), n = g ? g.빨 + g.주 + g.노 + g.폼 : null; let 표 = b.querySelector('.흐름표');   /* v2.103.0 갈래 단추도 · v2.180.0 빨·주·노 */
    if(n == null){ if(표) 표.remove(); return; }
    if(!표){ 표 = document.createElement('span'); b.appendChild(표); }
    표.className = '흐름표 ' + (n ? 'bad' + (g.빨 || g.폼 ? '' : g.주 ? ' 주황' : ' 노랑') : 'ok'); 표.textContent = n ? '확인필요 ' + n : '등록가능';     표.title = n ? '고칠 칸 ' + n + ' — 빨강 ' + g.빨 + ' · 주황 ' + g.주 + ' · 노랑 ' + g.노 + (g.폼 ? ' · 입력폼 못 넘길 ' + g.폼 + '줄' : '') + (g.빨 ? ' — 누르면 다음 빨강 줄' : '') : '고칠 칸 0(빨강·주황·노랑 없음)';   /* v2.180.0 */
}
function 흐름상태(){
  받음보기();
  const 모양 = 자료모양();   /* v2.114.0 자료가 오면(또는 끊기면) 다시 칠함 */
  if(모양 !== 자료모양본){ 자료모양본 = 모양; try{ 기본꼭칠(); }catch(e){} try{ if(계산시트[고른]) 계산그리기(고른); }catch(e){} }
  const 단추들 = [...document.querySelectorAll('#고름 .흐름줄 .chip[data-u]')];
  const 번 = Object.values(어긋).some(x => x.length) ? 흐름번셈() : null;
  단추들.forEach(b => { if(b.dataset.t) return; const 예 = (어긋[칩탭[b.dataset.u]] || []).filter(x => 흐름속(번, 보기흐름, x[0])).map(x => x[1]);   /* v2.204.0 보내기 ↔ 입력폼 어긋남 = 단추 주황 · 마우스 = 줄 수·예 */
    b.classList.toggle('어긋', 예.length > 0); if(예.length) b.title = '입력폼과 어긋남 ' + 예.length + '줄 — ' + 예.slice(0, 5).join(' · ') + (예.length > 5 ? ' …' : ''); else if((b.title || '').startsWith('입력폼과 어긋남')) b.removeAttribute('title'); });
  흐름짠 = new Map(); try{ 단추들.forEach(흐름단추칠); } finally{ 흐름짠 = null; }   /* 한 차례에 모두(캐시를 같이 씀 — 나눠 돌리면 단추마다 다시 셈해 더 느림) */
  try{ if(window.등록저장칠) 등록저장칠(); }catch(e){}   /* v2.199.0 계산 끝 = 등록저장 풀림 */
  try{ 새로고침칠(); }catch(e){}
  try{ 폼남은칠(); }catch(e){ console.warn('폼남은', e); }
}
/* v2.208.0 등록저장 옆 #폼남은 = 입력폼에 있는 줄 중 지금 목록(체크된 제품 = 제품지도)과 관계없는 것만 셈 · 읽기만
   ① 대기 저장 = 입력폼 문서(window.폼열린 — 13 컬렉션, 모든 출처) 상태 대기·진행중·수정대기·오류 · 관계 = bd.출처 영림원품목등록 + bd.열쇠가 지금 목록(품목·BOM·공정흐름·소요자재·재공품 = 제품지도 · 워크센터 = 열쇠 첫 칸 · 외주계약 = 거래처 줄 제품번호 중 하나 · 창고·워크센터등록 = 지금 셈 열쇠)
   ② 저장 전 = 저장된 보내기(모음 — 제품들 차례 조각) 줄 중 입력폼 결과도 열린 문서도 없는 줄(받기 상자 넘길·못 넘길 후보 · 외주계약 = 거래처 줄)
   관계없는 줄 있음 = 주황(오류 문서 있으면 빨강) + 건수 · 없음 = 연두 「없음」 · 못 셈(로그인 없음·자료 덜 받음) = 회색 · 마우스 = 메뉴별 수 · 예(품번) · 관계있는 줄 수는 따로 */
const 폼남은표 = { erp_items:'품목', erp_materials:'자재', erp_boms:'BOM', erp_itemflows:'품목별공정흐름', erp_itemmats:'소요자재', erp_itemwcs:'워크센터', erp_contracts:'외주계약', erp_warehouses:'창고', erp_workcenters:'워크센터등록', erp_classes:'분류', erp_depts:'부서', erp_processes:'공정', erp_flows:'공정흐름유형' };
window.폼열린받음 = () => 흐름상태예약();
function 폼남은셈(){ return 전체로(폼남은속); }   /* v2.224.0 「지금 목록」 = 두 흐름 모두 */
function 폼남은속(흐){   /* v2.248.0 흐 = 그 흐름 줄만(제품지도 = 거름 · 만든 = 그 흐름 등록저장 기록) — 마우스 「지금 목록 줄」 을 기존·조혼 따로 셈 */
  if(!window.폼로그인) return { 못:'입력폼 로그인 없음' };
  const 열 = window.폼열린; if(!열) return { 못:window.폼열린못 || '입력폼 읽는 중' };
  const 지 = 제품지도(); if(!보일품목()) return { 못:'읽는 중' };
  const 지금 = {}; for(const 이름 of ['창고','워크센터등록']){ const b = 보내기들[이름], s = b && b.셈(); if(!s) return { 못:'읽는 중' }; 지금[이름] = new Set(s.줄.map(x => x.열쇠)); }
  const 외모 = (보내기들.외주계약 && 보내기들.외주계약.모음()) || [];
  const 관계 = (이름, k) => { k = String(k ?? ''); if(이름 === '창고' || 이름 === '워크센터등록') return 지금[이름].has(k); if(이름 === '워크센터') return 지.has(k.split('\t')[0]);
    if(이름 === '외주계약'){ const z = 외모.find(x => x.열쇠 === k); return !!z && ((z.외주계약등록 || {}).공정별계약 || []).some(r => 지.has(String(r.제품번호 ?? '').trim())); }
    return 지.has(k); };
  const 대 = {}, 대관 = {}, 전 = {}, 전관 = {}, 예 = {}, 열쇠들 = {}; let 오류 = 0;
  const 더 = (o, n, x) => { o[n] = (o[n] || 0) + 1; if(x != null){ (예[n] ||= []); if(예[n].length < 3) 예[n].push(x); } };
  const 품경 = new Set(); for(const z of ((보내기들.품목 && 보내기들.품목.모음()) || [])){ const r = z.품목등록 || {}; const 경 = [r.품목대분류, r.품목중분류, r.품목소분류].map(v => String(v ?? '').trim()); if(경[2]) 품경.add(경.join('>')); }   /* v2.212.2 분류 = 지금 목록 품목(저장된 품목 보내기) 대·중·소 경로와 같으면 관계있음 */
  const 만든 = new Set([].concat(...Object.values((window.__등록저장 && (흐 ? __등록저장.내만든 : __등록저장.만든모두)) || {})));   /* v2.212.1 지금 등록저장 기록이 만든 문서(같이 넘긴 분류·부서 포함) = 관계있음 */
  const 남 = new Set(흐 ? [].concat(...Object.values((window.__등록저장 && __등록저장.만든모두) || {})).filter(id => !만든.has(id)) : []);   /* v2.248.1 흐름별 셈 = 다른 흐름 등록저장 기록이 만든 문서는 안 셈 */
  for(const [c, 목] of Object.entries(열)){ const n = 폼남은표[c] || c;
    for(const d of 목){ if(남.has(d.id)) continue; const bd = d.bd || {}, 우리 = bd.출처 === '영림원품목등록' && bd.열쇠 != null;
      if(우리) (열쇠들[n] ||= new Set()).add(String(bd.열쇠));
      if((우리 && 관계(n, bd.열쇠)) || 만든.has(d.id) || (c === 'erp_classes' && d.경 && 품경.has(d.경))) 더(대관, n); else { 더(대, n, String(bd.열쇠 ?? d.번 ?? d.id).replace(/\t/g, ' ')); if(d.st === '오류') 오류++; } } }
  for(const [이름, b] of Object.entries(보내기들)){ const 목 = b.모음(); if(목 === undefined) return { 못:'읽는 중' }; if(!목) continue; const 결 = 결과모음(b.S), n = ({ 공정흐름:'품목별공정흐름', 재공품:'자재' })[이름] || 이름, 이미 = 열쇠들[n] || new Set();
    for(const z of 목){ const k = String(z.열쇠); if(결들(결[k]).length || 이미.has(k)) continue; if(관계(n, k)) 더(전관, n); else 더(전, n, k.replace(/\t/g, ' ')); } }
  const 합 = o => Object.values(o).reduce((a, v) => a + v, 0);
  return { 대, 대관, 전, 전관, 예, 오류, 대수:합(대), 전수:합(전), 대관수:합(대관), 전관수:합(전관) }; }
function 폼남은칠(){ const el = document.getElementById('폼남은'); if(!el) return; const 중 = window.등록중계;   /* v2.212.0 등록저장 중계 먼저 */
  if(중 && (중.흐 || '기존') === 보기흐름){ el.className = '흐름표 폼남은 중계 ' + (중.색 === 'ok' ? 'ok' : 중.색 === 'bad' ? 'bad' : 중.색 === '주황' ? 'bad 주황' : '못'); el.textContent = 중.글; el.title = 중.t || ''; return; }
  const r = 폼남은셈();
  if(r.못){ el.className = '흐름표 폼남은 못'; el.textContent = '…'; el.title = r.못; return; }
  const n = r.대수 + r.전수, 글 = o => Object.entries(o).map(([k, v]) => k + ' ' + v).join(' · ');
  el.className = '흐름표 폼남은 ' + (n ? 'bad' + (r.오류 ? '' : ' 주황') : 'ok'); el.textContent = n ? String(n) : '없음';
  el.title = '입력폼 대기 ' + r.대수 + ' · 저장 전 ' + r.전수 + '(관계없는 줄)' + (r.대수 ? '\n대기: ' + 글(r.대) : '') + (r.전수 ? '\n저장 전: ' + 글(r.전) : '')
    + (n ? '\n예: ' + Object.entries(r.예).map(([k, v]) => k + ' ' + v.join(', ')).join(' · ') : '') + '\n지금 목록 줄(' + 보기흐름 + '): ' + (() => { try{ const q = 완료넣고(() => 거름으로(보기흐름, () => 폼남은속(보기흐름))); return q.못 ? q.못 : '대기 ' + q.대관수 + ' · 저장 전 ' + q.전관수; }catch(e){ return '못 셈'; } })()
    + '\n지금 목록 줄(두 흐름 합): 대기 ' + r.대관수 + ' · 저장 전 ' + r.전관수; }
for(const 이름 of ['폼분류받음','폼워크센터받음','폼부서받음','폼창고받음','폼구매단가받음','폼자재받음','폼거래처받음','폼공정받음']){   /* 입력폼 완료 자료가 바뀌면 다시 셈 */
  const f = window[이름]; if(typeof f==='function') window[이름] = (...a) => { const v = f(...a); 흐름상태예약(); return v; };
}
/* ── v2.199.0 등록중 쪽 새로고침
   입력폼 자료(영림원품목등록_폼.js 원천 · 폼결과.js) = 처음 받은 것 고정 · 변동 = 주황 · 등록저장 직전 새로 받아 다르면 빨강(새로고침 필요) · 손 값(더럽·입력)은 안 건드림 */
let 새로필요 = '', 새로고치는중 = false;
function 폼바뀜(){ return !!((window.폼원천바뀜 && 폼원천바뀜()) || (window.폼결과 && 폼결과.바뀜 && 폼결과.바뀜())); }
function 새로고침칠(){ const b = document.getElementById('새로고침'); if(!b) return; const 바 = 폼바뀜();
  b.classList.toggle('막힘', !!새로필요); b.classList.toggle('변동', 바 && !새로필요); b.disabled = 새로고치는중;
  b.title = 새로필요 ? 새로필요 + ' — 누르면 다시 받음' : 바 ? '입력폼 변동 — 누르면 다시 받음' : '입력폼 자료 고정 — 누르면 다시 받음'; }
window.폼변동알림 = () => { 새로고침칠(); try{ if(window.등록저장칠) 등록저장칠(); }catch(e){} };
function 폼새로받기(){ return Promise.all([window.폼원천새로받기 ? 폼원천새로받기() : null, window.폼결과 && 폼결과.새로받기 ? 폼결과.새로받기() : null]); }
async function 폼새로다름(){ const [가, 나] = await 폼새로받기(); const 다 = (가 && window.폼원천다름 && 폼원천다름(가)) || (나 && 폼결과.다름 && 폼결과.다름(나));
  if(다){ 새로필요 = '입력폼이 바뀜 — 새로고침 필요'; 새로고침칠(); } return !!다; }
async function 새로고침(){ if(새로고치는중) return; 새로고치는중 = true; 새로고침칠();
  try{ const [가, 나] = await 폼새로받기(); if(가 && window.폼원천넣기) 폼원천넣기(가); if(나 && 폼결과.넣기) 폼결과.넣기(나); 새로필요 = '';
    캐시비움(); try{ if(받은[품목시트]) 품목표다시(); }catch(e){} try{ 기본꼭칠(); }catch(e){} try{ if(계산시트[고른]) 계산그리기(고른); }catch(e){} try{ 연동칠(); }catch(e){} 등록잠금갱신(); 흐름상태예약(); }
  catch(e){ console.warn('새로고침', e); 새로필요 = '입력폼 못 읽음 ' + ((e && (e.code || e.message)) || ''); }
  finally{ 새로고치는중 = false; 새로고침칠(); try{ if(window.등록저장칠) 등록저장칠(); }catch(e){} } }
document.addEventListener('click', e => { const b = e.target.closest && e.target.closest('#새로고침'); if(b && !b.disabled) 새로고침(); });
const 폼상태쓸만 = () => !!(window.폼결과 && 폼결과.다());   /* v2.426.0 입력폼 상태를 다 읽었나 — 못 읽으면 폼결과.js 가 다시 이음 */
window.등록계산끝 = () => 받음끝 && 조혼입력 && 공정쓸만() && 입력쓸만() && 폼상태쓸만() && 보내기준비() && !다시칠틀 && !흐름틀;   /* 다시 칠·흐름 단추 셈 끝난 뒤 */
window.등록못읽음 = () => !받음끝 ? '' : !공정쓸만() ? '입력폼 공정흐름 못 읽음' : !입력쓸만() ? '손으로 고친 값 못 읽음' : !조혼입력 ? '조혼생산제품정보 못 읽음' : !폼상태쓸만() ? (window.폼결과 && 폼결과.못() ? '입력폼 상태 못 읽음 — 다시 읽는 중' : '입력폼 상태 읽는 중') : '';   /* v2.276.0 */
window.등록새로막힘 = () => 작업쪽 ? (새로필요 || (폼바뀜() ? '입력폼 변동 — 새로고침 필요' : '')) : '';

/* ── v2.354.0
   주소 끝(#) = 바로가기: 탭=<탭 이름, 빼면 품목등록업로드> · 품번=<줄 품번> 또는 품명=<품명 그대로> 또는 제품=<제품명>&부속=<부속명> · 칸=<열 머리 글자>
   예) …/영림원품목등록.html#제품=보니타 1200 심플 주방수납장 화이트&부속=측판L&칸=엣지두께
   그 탭을 열고 → 그 줄·칸으로 밀고 → 칸을 노랗게 세 번 깜빡인 뒤 굵은 테두리로 남김(아무 데나 누르면 꺼짐). 못 찾으면 위에 한 줄 알림.
   제품 찾기: 품명 「제품명_부속명」 같음 먼저 → 없으면 제품명 낱말 모두 들어 있고 부속명 같거나 들어 있는 줄. 같은 주소로 다시 누르면(hashchange) 다시 감. */
const 링크틀 = { 차: 0 };
function 링크읽기(){ let h = location.hash.slice(1); try{ h = decodeURIComponent(h); }catch(e){}
  if(!h.includes('=')){ const q = new URLSearchParams(location.search), o = {}; ['탭','품번','품명','제품','부속','칸'].forEach(k => { const v = q.get(k); if(v) o[k] = v.trim(); }); return Object.keys(o).length ? o : null; }   /* v2.355.1 ?제품=…&부속=…&칸=… 도 받음(채팅 앱이 # 뒤를 버릴 때) */
  const o = {}; h.split('&').forEach(s => { const i = s.indexOf('='); if(i > 0) o[s.slice(0, i).trim()] = s.slice(i + 1).replace(/\+/g, ' ').trim(); }); return o; }
function 링크알림(m){ let d = document.getElementById('링크알림'); if(!d){ d = document.createElement('div'); d.id = '링크알림'; d.style.cssText = 'position:fixed;top:8px;left:50%;transform:translateX(-50%);z-index:99999;background:#fff3cd;border:1px solid #e0b100;border-radius:8px;padding:6px 12px;font-size:13px;box-shadow:0 2px 8px rgba(0,0,0,.2);cursor:pointer'; d.onclick = () => d.remove(); document.body.appendChild(d); }
  d.textContent = m; clearTimeout(d.__끔); d.__끔 = setTimeout(() => d.remove(), 8000); }
if(!document.getElementById('링크강조꼴')){ const s = document.createElement('style'); s.id = '링크강조꼴';
  s.textContent = '@keyframes 링크깜빡{0%,100%{background:#fff59d;box-shadow:inset 0 0 0 3px #f57f17}50%{background:#ffeb3b;box-shadow:inset 0 0 0 3px #e65100}}'
    + 'td.링크강조,th.링크강조{animation:링크깜빡 .7s ease-in-out 3;box-shadow:inset 0 0 0 3px #f57f17 !important;background:#fff59d !important}'
    + 'tr.링크강조줄>td{background:#fffde7 !important}';
  document.head.appendChild(s); }
const 링크번머리 = ['품번','제품번호','모품목번호','자재번호','외주품번'];
function 링크줄찾기(표, o){ const 머리 = [...표.tHead.rows[0].cells].map(머글), ni = 머리.indexOf('품명');
  const 모든줄 = [...표.tBodies[0].rows], 품줄 = 모든줄.filter(r => r.dataset.p), 줄들 = 품줄.length ? 품줄 : 모든줄, 명 = r => ni >= 0 && r.cells[ni] ? r.cells[ni].textContent.trim() : '';
  if(o.품번){ const r = 줄들.filter(r => r.dataset.p === o.품번); if(r.length) return r;
    if(!품줄.length) for(const k of 링크번머리){ const i = 머리.indexOf(k), z = i < 0 ? [] : 줄들.filter(r => r.cells[i] && r.cells[i].textContent.trim() === o.품번); if(z.length) return z; } }   /* 품목등록업로드 말고는 줄(tr)에 품번이 없음 — 머리 칸 값으로 */
  if(o.품명){ const r = 줄들.filter(r => 명(r) === o.품명); if(r.length) return r; }
  if(o.제품){ const 다 = o.부속 ? o.제품 + '_' + o.부속 : o.제품, 같 = 줄들.filter(r => 명(r) === 다); if(같.length) return 같;
    const 낱 = o.제품.split(/\s+/).filter(Boolean);
    return 줄들.filter(r => { const n = 명(r), j = n.lastIndexOf('_'), 제 = j >= 0 ? n.slice(0, j) : n, 부 = j >= 0 ? n.slice(j + 1) : '';
      if(!낱.every(w => 제.includes(w))) return false; return o.부속 ? (부 === o.부속 || 부.includes(o.부속)) : !부; }); }
  return []; }
function 링크칸찾기(표, tr, 칸){ const 머리 = [...표.tHead.rows[0].cells], 글들 = 머리.map(머글);
  let j = 글들.indexOf(칸); if(j < 0) j = 글들.findIndex(t => t.startsWith(칸)); if(j < 0) j = 글들.findIndex(t => t.includes(칸));
  return j < 0 ? null : (tr ? tr.cells[j] : 머리[j]); }
async function 링크가기(받은o){ const o = 받은o || 링크읽기(); if(!o) return; const 차 = ++링크틀.차;
  const 탭 = o.탭 || 품목시트; if(고른 !== 탭){ if(!시트들.some(t => t.이름 === 탭) && !계산시트[탭] && 탭 !== 구매자재){ 링크알림('바로가기: 「' + 탭 + '」 탭이 없어요'); return; } 시트고름(탭); }
  if(탭 === '원부자재' && window.통일표 && !통일표못 && !(o.품번 || o.품명 || o.제품)){ for(let n = 0; o.칸 && n < 400 && 차 === 링크틀.차 && !(await 통일표.칸으로(o.칸)); n++) await new Promise(r => setTimeout(r, 300)); return; }   /* v2.378.0 */
  if(탭 === '원부자재' && window.통일표 && !통일표못){ const 머 = o.품번 ? '자재번호' : '자재명', 값 = o.품번 || o.품명 || (o.제품 + (o.부속 ? '_' + o.부속 : '')); let td = null, 뜬때 = 0;   /* 원부자재 = Tabulator(줄 자료로 찾음) */
    for(let n = 0; n < 400 && 차 === 링크틀.차 && !td && !(뜬때 && Date.now() > 뜬때 + 10000); n++){ td = await 통일표.줄찾기(머, 값, o.칸); if(!뜬때 && document.querySelector('#속 .통일표통 .tabulator-row')) 뜬때 = Date.now(); if(!td) await new Promise(r => setTimeout(r, 300)); }
    if(차 !== 링크틀.차) return; if(!td){ 링크알림('바로가기: 「' + 값 + '」 줄을 「' + 탭 + '」에서 못 찾았어요'); return; }
    document.querySelectorAll('.링크강조').forEach(x => x.classList.remove('링크강조')); td.classList.add('링크강조');
    setTimeout(() => document.addEventListener('pointerdown', () => td.classList.remove('링크강조'), { capture:true, once:true }), 300); return; }
  let 칸 = null, 줄 = null, 몇 = 0, 끝 = Date.now() + 120000, 표때 = 0;   /* v2.355.3 표가 늦게 오면(창고 읽기 20초 넘음) 못 찾던 것 — 표 기다림 2분 · 줄은 표가 온 뒤 10초 */
  while(Date.now() < 끝){ if(차 !== 링크틀.차) return;
    const 표 = 고른 === 탭 && document.querySelector('#속 .표통 table');
    if(표 && 표.tBodies[0] && 표.tBodies[0].rows.length){ if(!표때) 표때 = Date.now(); const 후 = (o.품번 || o.품명 || o.제품) ? 링크줄찾기(표, o) : []; 몇 = 후.length; 줄 = 후[0] || null;
      if((o.품번 || o.품명 || o.제품) && !줄){ await new Promise(r => setTimeout(r, 500)); if(Date.now() > 표때 + 10000) break; continue; }
      칸 = o.칸 ? 링크칸찾기(표, 줄, o.칸) : (줄 ? 줄.cells[0] : null); break; }
    await new Promise(r => setTimeout(r, 300)); }
  console.info('바로가기', { 줄: !!줄, 칸: !!칸, 몇, 걸림: Date.now() - (끝 - 120000) });
  const 이름 = o.제품 ? o.제품 + (o.부속 ? ' - ' + o.부속 : '') : (o.품명 || o.품번 || '');
  if((o.품번 || o.품명 || o.제품) && !줄){ 링크알림('바로가기: 「' + 이름 + '」 줄을 「' + 탭 + '」에서 못 찾았어요'); return; }
  if(!칸){ 링크알림('바로가기: 「' + (o.칸 || '') + '」 칸을 못 찾았어요'); if(!줄) return; 칸 = 줄.cells[0]; }
  if(줄 && 줄.hidden) 링크알림('바로가기: 이 줄은 완료로 접혀 있어요 — 「완료 보기」를 켜면 보여요');
  else if(몇 > 1) 링크알림('바로가기: 맞는 줄이 ' + 몇 + '개라 첫 줄로 갔어요');
  document.querySelectorAll('.링크강조').forEach(x => x.classList.remove('링크강조')); document.querySelectorAll('.링크강조줄').forEach(x => x.classList.remove('링크강조줄'));
  찾기풀기(줄); if(줄) 줄.classList.add('링크강조줄'); 칸.classList.add('링크강조');
  칸.scrollIntoView({ block: 'center', inline: 'center' }); setTimeout(() => { if(차 === 링크틀.차 && 칸.isConnected) 칸.scrollIntoView({ block: 'center', inline: 'center' }); }, 800);
  let 꺼짐 = false; const 끔 = e => { if(e && 칸.contains(e.target)) return; 꺼짐 = true; document.querySelectorAll('.링크강조').forEach(x => x.classList.remove('링크강조')); document.querySelectorAll('.링크강조줄').forEach(x => x.classList.remove('링크강조줄')); document.removeEventListener('pointerdown', 끔, true); };
  setTimeout(() => document.addEventListener('pointerdown', 끔, true), 300);
  /* v2.355.2 열 때 표를 다시 그리면(입력폼·창고 읽기 뒤) 강조가 지워짐 → 20초 동안 지워지면 다시 찾아 칠하고 밂 */
  const 끝2 = Date.now() + 20000, 지킴 = setInterval(() => { if(꺼짐 || 차 !== 링크틀.차 || Date.now() > 끝2){ clearInterval(지킴); return; }
    if(칸.isConnected && 칸.classList.contains('링크강조')) return; const 표 = 고른 === 탭 && document.querySelector('#속 .표통 table'); if(!표 || !표.tBodies[0]) return;
    const 새줄 = (o.품번 || o.품명 || o.제품) ? 링크줄찾기(표, o)[0] : null; const 새칸 = o.칸 ? 링크칸찾기(표, 새줄, o.칸) : (새줄 ? 새줄.cells[0] : null); if(!새칸) return;
    줄 = 새줄; 칸 = 새칸; if(줄) 줄.classList.add('링크강조줄'); 칸.classList.add('링크강조'); 칸.scrollIntoView({ block: 'center', inline: 'center' }); }, 400); }
window.addEventListener('hashchange', () => { try{ 링크가기(); }catch(e){ console.warn('바로가기', e); } });
window.바로가기주소 = (o) => location.origin + location.pathname + '#' + Object.entries(o).filter(([, v]) => v != null && v !== '').map(([k, v]) => k + '=' + encodeURIComponent(v)).join('&');   /* 작업자용: 바로가기주소({제품, 부속, 칸}) */

/* v2.356.0
   바로가기 주소로 새 탭이 열리면 → 같은 브라우저에 이미 다 읽은 영림원품목등록(또는 등록중) 탭이 있는지 묻고(BroadcastChannel, 0.7초)
   있으면 그 탭이 그 칸으로 가고 제목이 깜빡임 · 새 탭은 창고를 읽지 않고(목록읽기 막음 · 쓰기 멈춤) 안내 한 줄 띄운 뒤 스스로 닫음. 없으면 전처럼 이 탭에서 읽고 감. */
(() => { if(!window.BroadcastChannel) return; const 통 = new BroadcastChannel('영림원품목등록_바로가기'), 나 = Math.random().toString(36).slice(2);
  통.onmessage = e => { const m = e.data || {};
    if(m.묻기 && m.나 !== 나 && 받은[품목시트] && 고른){ 통.postMessage({ 답: m.나, 나 }); }
    else if(m.가라 === 나 && m.o){ 링크가기(m.o); try{ window.focus(); }catch(_){}
      const 원 = document.title; let n = 0; clearInterval(링크틀.제목); 링크틀.제목 = setInterval(() => { document.title = (n++ % 2) ? 원 : '▶ 여기 바로가기'; if(n > 12){ clearInterval(링크틀.제목); document.title = 원; } }, 600); } };
  const o = 링크읽기(); if(!o || new URLSearchParams(location.search).get('여기') === '1') return;
  const 원래읽기 = window.목록읽기; let 넘김 = false, 기다림 = true;
  window.목록읽기 = async function(){ while(기다림) await new Promise(r => setTimeout(r, 100)); if(넘김) return; return 원래읽기.apply(this, arguments); };
  const 받기 = e => { const m = e.data || {}; if(m.답 !== 나 || 넘김) return; 넘김 = true; 통.postMessage({ 가라: m.나, o });
    try{ if(window.쓰기지킴) 쓰기지킴.상태.멈춤 = '바로가기 넘김'; }catch(_){}
    /* v2.356.1 브라우저는 다른 탭을 앞으로 못 가져옴 → 이 탭을 닫지 않고 안내 + 「이 탭에서 열기」 단추 */
    const 보 = () => { document.body.innerHTML = '<div style="font:16px/1.7 sans-serif;padding:40px;text-align:center">이미 열려 있는 영림원품목등록 탭에서 그 칸을 열어 두었어요.<br>탭 제목이 <b>「▶ 여기 바로가기」</b>로 깜빡이는 탭을 눌러 보세요.<br><br><button id="여기열기" style="font-size:16px;padding:8px 18px;border-radius:8px;border:1px solid #e0b100;background:#fff3cd;cursor:pointer">이 탭에서 열기</button></div>';
      document.getElementById('여기열기').onclick = () => { const u = new URL(location.href); u.searchParams.set('여기', '1'); location.replace(u.toString()); }; };
    if(document.body) 보(); else document.addEventListener('DOMContentLoaded', 보); };
  통.addEventListener('message', 받기); 통.postMessage({ 묻기: true, 나 });
  setTimeout(() => { 기다림 = false; }, 700); })();
