/* v39 (12-27) 틀판 올림 — 다른명세 v1.1.2 */
/* v38 (12-27) 틀판 올림 — 다른명세 v1.1.1 */
/* v37 (12-27) 틀판 올림 — 다른명세 v1.1.0(에이엠티 줄 단품 고르기 · 단가) */
/* v36 (12-27) 사장님 「…로앤이룸명세서 팝업에 에이엠티의 명세도 나타나게 해줘」 · 「그외 조혼 경기등의 가공업체에 관련 사이즈가 있다면 이들도 나타나게 해줘」 — 셋째 틀 다른명세.html(맞는 줄 있을 때만 보임 · 보기만) */
/* 규격찾기.js v8(머리 ⧉ = 외부 창 · 아래 「v8」) · v5 — 품목등록업로드 반제품 「규격」 칸 글 끝 ▾ → 로앤·이룸 출고내역 누계 중 그 사이즈 줄 팝업 (영림원품목등록 v2.325.0 · 12-14)
   사장님(그대로): 「품목등록업로드 규격칸을 버튼으로 만들어 주고 누르면 로앤 이룸 출고내역 누계에 해당 사이즈가 검색된결과들의 제품명칸과 품목명칸 사이즈칸이 작은 팝업으로 나타나게 해줘
     이곳에서 누계와 동일한 단품추가, 품목명 분할,선택 이 동일하게 가능해야해」 · 「가로세로 각각 2mm 오차내, 가로세로 뒤바귐인정」
     · 「팝업 잘 만들어줘 이동도되고 크기조 조절 되고 한번 크기조절하고 이동해 놓으면 그곳에 계속 나타나계 마지막 위치 사이즈 기억 품목등록업로드 입력칸의 내용과 비교해가며 작성해야 하니까」
   · 단추 = 반제품 줄(tr[data-p] 에 td[data-반="1"] 있음, 제품줄 아님) td[data-k="규격"] 글 끝 바로 뒤 ▾(드롭끝.js 와 같은 그림·자리) — ▾ 를 누를 때만 팝업, 글 자리 누름·두 번 누름·글 치기 = 전과 같은 입력.
   · 팝업 안 = 로앤.html · 이룸산업.html 를 ?팝업=1&규격= 로 띄운 두 틀(iframe) — 누계 그 코드(단품 추가·조립처 체크·품목명 분할·부속명 드롭·저장 자리) 그대로, 따로 만든 셈 없음.
     맞는 줄 = 누계 줄 사이즈가 규격과 가로·세로 각각 ±2mm(뒤바뀜 포함) — 셈은 그 쪽(규맞). 칸 = 출처·제품명·품목명·사이즈. 다른 규격 = postMessage 로 그 틀 내용만 바꿈(다시 안 읽음).
   · 창 = 모달 아님(뒤 표 그대로 씀) · 머리 끌어 옮김 · 가장자리·모서리 끌어 크기 · 닫기 × · 자리·크기 = localStorage(영림원품목등록_규격팝업) · 화면 밖이면 보이는 곳으로.
     v2 규격 칸 = 머리 「규격」 열 자리로 표지(칸에 data-k 없음) · v3 틀 주소 판 꼬리 · v4 손잡이 넓힘(가장자리 7px · 모서리 16px) · 기본 높이 = 화면 3/4.
     닫아도 두 틀은 살려 둠(다시 열면 바로). 맞는 줄 없는 쪽 틀 = 접음(둘 다 없으면 둘 다 머리만).
   · v5(12-15) 사장님(그대로) 「…로앤 이룸 경계에서 선택목록 가려짐등의 이유인것 같습니다. 이경계이동이 가능하여 화면에서 기능이 잘리지 않도록 해주세요」
     — 로앤·이룸 경계(.규나눔, 경계 줄 위아래 3px 손잡이 · 꾸밈 없음)를 끌어 옮김 · 한 쪽 최소 120px · 옮긴 비율 = localStorage(영림원품목등록_규격팝업_나눔, 두 틀 다 보일 때만 씀).
       안 옮겼을 땐 전처럼 줄 수 비율이되 한 쪽이 30% 밑으로 안 줄게. 틀 안 「단품 추가」 목록은 로앤 v1.27.0·이룸 v1.25.0 이 아래 모자라면 위로 열어 늘 틀 안(팝후보자리). */
(function(){
'use strict';
if(window.규격찾기) return;
const 열쇠 = '영림원품목등록_규격팝업', 최소 = [260, 160];
const 그림 = "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='8' height='5'%3E%3Cpath d='M0 0h8L4 5z' fill='%23767672'/%3E%3C/svg%3E\")";
/* 규격 칸 = 품목등록업로드 표(tr[data-p]) 머리 「규격」 열의 반제품 줄 칸 — 칸에 data-k 가 없어 머리 자리로 찾아 .규단추칸 표지(다시 그릴 때마다) */
const 칸고름 = '#속 td.규단추칸';
function 표지(){
  document.querySelectorAll('#속 table').forEach(t => {
    if(!t.tHead || !t.tBodies[0] || !t.querySelector('tbody tr[data-p]')) return;
    const 머 = t.tHead.rows[t.tHead.rows.length - 1]; let ci = -1, 자 = 0;
    for(const c of 머.cells){ if(c.textContent.trim() === '규격'){ ci = 자; break; } 자 += c.colSpan || 1; }
    if(ci < 0) return;
    for(const tr of t.tBodies[0].rows){
      if(!tr.dataset.p || tr.classList.contains('제품줄') || !tr.querySelector('td[data-반="1"]')) continue;
      let 자2 = 0; for(const td of tr.cells){ if(자2 === ci){ if(!td.classList.contains('규단추칸')) td.classList.add('규단추칸'); break; } 자2 += td.colSpan || 1; if(자2 > ci) break; }
    }
  });
}
let 표지예약 = 0;
new MutationObserver(() => { if(표지예약) return; 표지예약 = requestAnimationFrame(() => { 표지예약 = 0; 표지(); }); }).observe(document.documentElement, { childList: true, subtree: true });
const st = document.createElement('style');
st.textContent =
  칸고름 + ':not(.편집중):not(:empty)::after{content:"";display:inline-block;width:8px;height:5px;margin-left:3px;vertical-align:middle;background:' + 그림 + ' no-repeat center/8px 5px}' +
  칸고름 + '.규단추위{cursor:pointer}' +
  '.규팝{position:fixed;z-index:55;display:flex;flex-direction:column;background:var(--vg-bg,#fff);border:1px solid #C7C7C3;border-radius:6px;box-shadow:0 4px 14px rgba(0,0,0,.12);overflow:hidden}' +
  '.규팝[hidden]{display:none}' +
  '.규팝 .규머{flex:0 0 auto;display:flex;align-items:center;gap:8px;height:28px;padding:0 4px 0 10px;background:var(--vg-fill,#F4F4F2);border-bottom:1px solid #D6D6D3;cursor:move;user-select:none;-webkit-user-select:none;touch-action:none}' +
  '.규팝 .규머 b{flex:1 1 auto;font-size:12px;font-weight:800;color:var(--vg-ink,#111110);font-variant-numeric:tabular-nums;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}' +
  '.규팝 .규닫{flex:0 0 22px;height:22px;padding:0;font:inherit;font-size:14px;line-height:20px;color:var(--vg-muted,#9C9C98);background:none;border:0;border-radius:4px;cursor:pointer}' +
  '.규팝 .규닫:hover{color:var(--vg-red,#FF3B30)}' +
  '.규팝 .규몸{flex:1 1 auto;min-height:0;display:flex;flex-direction:column}' +
  '.규팝 iframe{display:block;width:100%;min-height:0;border:0;flex:1 1 0}' +
  '.규팝 .규나눔+iframe{border-top:1px solid #D6D6D3}' +
  '.규팝 .규나눔{flex:0 0 7px;margin:-3px 0 -4px;position:relative;z-index:1;cursor:row-resize;touch-action:none}' +
  '.규팝 .규나눔[hidden]{display:none}' +
  '.규팝 iframe[hidden]{display:none}' +
  '.규팝.끄는중 iframe{pointer-events:none}' +
  '.규팝 .규끈{position:absolute;z-index:1;touch-action:none}' +
  '.규팝 .규끈[data-d="n"],.규팝 .규끈[data-d="s"]{left:14px;right:14px;height:7px;cursor:ns-resize}.규팝 .규끈[data-d="n"]{top:0}.규팝 .규끈[data-d="s"]{bottom:0}' +
  '.규팝 .규끈[data-d="e"],.규팝 .규끈[data-d="w"]{top:14px;bottom:14px;width:7px;cursor:ew-resize}.규팝 .규끈[data-d="e"]{right:0}.규팝 .규끈[data-d="w"]{left:0}' +
  '.규팝 .규끈[data-d="ne"],.규팝 .규끈[data-d="nw"],.규팝 .규끈[data-d="se"],.규팝 .규끈[data-d="sw"]{width:16px;height:16px}' +
  '.규팝 .규끈[data-d="nw"]{left:0;top:0;cursor:nwse-resize}.규팝 .규끈[data-d="se"]{right:0;bottom:0;cursor:nwse-resize}' +
  '.규팝 .규끈[data-d="ne"]{right:0;top:0;cursor:nesw-resize}.규팝 .규끈[data-d="sw"]{left:0;bottom:0;cursor:nesw-resize}';
document.head.appendChild(st);

/* ── ▾ 자리 = 칸 글 끝 바로 뒤(::after 8px + 3px) ── */
function 글끝(td){
  const r = document.createRange(); r.selectNodeContents(td);
  const 들 = [...r.getClientRects()].filter(x => x.width > 0); if(!들.length) return null;
  return 들[들.length - 1].right;
}
function 단추위(td, x, y){
  if(!td || td.classList.contains('편집중') || !td.textContent.trim()) return false;
  const 끝 = 글끝(td), b = td.getBoundingClientRect(); if(끝 == null) return false;
  return x >= 끝 - 1 && x <= 끝 + 15 && y >= b.top && y <= b.bottom;
}
const 칸찾기 = t => { const td = t && t.closest && t.closest('td.규단추칸'); return td && td.closest('#속') ? td : null; };
let 삼킴 = 0;
function 막기(e){ e.stopImmediatePropagation(); e.stopPropagation(); if(e.cancelable && e.type !== 'touchstart') e.preventDefault(); }
window.addEventListener('pointerdown', e => {
  const td = 칸찾기(e.target); if(!td || !단추위(td, e.clientX, e.clientY)) return;
  삼킴 = Date.now(); 막기(e); 지금줄 = td.closest('tr') ? td.closest('tr').dataset.p || '' : ''; 지금짝 = window.규격줄짝 ? window.규격줄짝(td.closest('tr')) : null; 열기(td.textContent.trim());
}, true);
for(const ev of ['mousedown', 'mouseup', 'click', 'dblclick', 'touchstart', 'touchend', 'pointerup']) window.addEventListener(ev, e => {
  if(Date.now() - 삼킴 > 700) return; const td = 칸찾기(e.target); if(!td) return; 막기(e);
}, true);
document.addEventListener('mousemove', e => {
  const td = 칸찾기(e.target); document.querySelectorAll('td.규단추위').forEach(x => { if(x !== td) x.classList.remove('규단추위'); });
  if(td) td.classList.toggle('규단추위', 단추위(td, e.clientX, e.clientY));
}, { passive: true });

/* ── 팝업 창 ── */
let 창 = null, 지금규격 = '', 지금줄 = '', 지금짝 = null;   /* v9 (12-22) 지금짝 = 그 줄 { 모들, 부속 } — 틀이 제품명·부속명 맞는 명세를 맨 위로 */   /* v6 지금줄 = 팝업을 연 줄 품번(로앤 틀 보링규격 누름 → 그 줄 보링수량) */
let 틀들 = {};   /* 출처 → iframe(지금 쓰는 쪽 — 화면 안 또는 외부 창) */
let 안틀 = 틀들, 밖 = null;   /* v8 외부 창 */
const 틀판 = 'l1.64.3-i1.62.3-g1.1.2';
const 출처들 = [['로앤', '로앤.html'], ['이룸', '이룸산업.html'], ['그외', '다른명세.html']], 줄수 = {};   /* v36 그외 = 에이엠티 재단·조혼·경기·진아·다성·현진(보기만) */
const 나눔열쇠 = 열쇠 + '_나눔', 틀최소 = 120;   /* v5 경계 = 로앤 : 이룸 에서 로앤 몫(0~1) · v36 그외 = 팝업 전체에서 그외 틀 몫 */
const 그외열쇠 = 열쇠 + '_나눔그외', 몫읽기 = k => { try{ const v = +localStorage.getItem(k); return v > 0 && v < 1 ? v : null; }catch(e){ return null; } };
let 나눔 = 몫읽기(나눔열쇠), 그외몫 = 몫읽기(그외열쇠), 끈들 = [];   /* 끈 i = 틀 i+1 위 경계 */
function 기억(){ try{ const v = JSON.parse(localStorage.getItem(열쇠) || 'null'); if(v && [v.x, v.y, v.w, v.h].every(n => typeof n === 'number' && isFinite(n))) return v; }catch(e){} return null; }
function 기억함(){ if(!창) return; const r = 창.getBoundingClientRect(); try{ localStorage.setItem(열쇠, JSON.stringify({ x: Math.round(r.left), y: Math.round(r.top), w: Math.round(r.width), h: Math.round(r.height) })); }catch(e){} }
function 놓기(v){
  const W = innerWidth, H = innerHeight, 여 = 8;
  let w = Math.max(최소[0], Math.min(v.w, W - 여 * 2)), h = Math.max(최소[1], Math.min(v.h, H - 여 * 2));
  let x = Math.min(Math.max(v.x, 여), Math.max(여, W - w - 여)), y = Math.min(Math.max(v.y, 여), Math.max(여, H - h - 여));
  Object.assign(창.style, { left: x + 'px', top: y + 'px', width: w + 'px', height: h + 'px' });
}
function 기본자리(){ const w = Math.min(640, innerWidth - 16), h = Math.min(Math.max(480, Math.round(innerHeight * 0.75)), innerHeight - 16); return { x: innerWidth - w - 16, y: Math.max(8, innerHeight - h - 16), w, h }; }
function 만들기(){
  창 = document.createElement('div'); 창.className = '규팝'; 창.hidden = true;
  창.innerHTML = '<div class="규머"><b></b><button type="button" class="규닫 규밖" title="외부 창">⧉</button><button type="button" class="규닫" title="닫기">×</button></div><div class="규몸"></div>' +
    ['n', 's', 'e', 'w', 'ne', 'nw', 'se', 'sw'].map(d => `<div class="규끈" data-d="${d}"></div>`).join('');
  document.body.appendChild(창);
  창.querySelector('.규닫:not(.규밖)').addEventListener('click', 닫기);
  창.querySelector('.규밖').addEventListener('click', 밖열기);
  창.querySelectorAll('.규닫').forEach(b => b.addEventListener('pointerdown', e => e.stopPropagation()));
  /* 옮김 */
  const 머 = 창.querySelector('.규머');
  머.addEventListener('pointerdown', e => { if(e.button !== 0 || e.target.closest('.규닫')) return; e.preventDefault();
    const r = 창.getBoundingClientRect(), 시 = [e.clientX, e.clientY];
    끌기(e, 머, ev => 놓기({ x: r.left + ev.clientX - 시[0], y: r.top + ev.clientY - 시[1], w: r.width, h: r.height })); });
  /* 크기 */
  창.querySelectorAll('.규끈').forEach(끈 => 끈.addEventListener('pointerdown', e => { if(e.button !== 0) return; e.preventDefault(); e.stopPropagation();
    const r = 창.getBoundingClientRect(), 시 = [e.clientX, e.clientY], d = 끈.dataset.d;
    끌기(e, 끈, ev => { const dx = ev.clientX - 시[0], dy = ev.clientY - 시[1]; let { left: x, top: y, width: w, height: h } = r;
      if(d.includes('e')) w = r.width + dx;
      if(d.includes('s')) h = r.height + dy;
      if(d.includes('w')){ w = Math.max(최소[0], r.width - dx); x = r.right - w; }
      if(d.includes('n')){ h = Math.max(최소[1], r.height - dy); y = r.bottom - h; }
      놓기({ x, y, w, h }); }); }));
  for(const [출, 길] of 출처들){
    if(출 !== 출처들[0][0]){ const 끈 = document.createElement('div'); 끈.className = '규나눔'; 창.querySelector('.규몸').appendChild(끈); 끈들.push(끈); 끈.addEventListener('pointerdown', e => 나눔끌기(e, 끈)); }
    const f = document.createElement('iframe'); f.title = 출; f.dataset.출 = 출;
    f.src = 길 + '?팝업=1&규격=' + encodeURIComponent(지금규격) + '&판=' + 틀판;   /* 틀판 = 로앤·이룸 쪽을 고칠 때 같이 올림(옛 사본 안 씀) */
    창.querySelector('.규몸').appendChild(f); 틀들[출] = f;
  }
}
function 끌기(e, 잡, 움직임){
  창.classList.add('끄는중'); try{ 잡.setPointerCapture(e.pointerId); }catch(x){}
  const 이동 = ev => 움직임(ev);
  const 끝 = () => { 창.classList.remove('끄는중'); 잡.removeEventListener('pointermove', 이동); 잡.removeEventListener('pointerup', 끝); 잡.removeEventListener('pointercancel', 끝); 기억함(); };
  잡.addEventListener('pointermove', 이동); 잡.addEventListener('pointerup', 끝); 잡.addEventListener('pointercancel', 끝);
}
function 틀높이(){
  if(!창) return;
  const 있 = 출처들.filter(([출]) => 줄수[출] > 0).map(([출]) => 출), 모름 = 줄수.로앤 == null || 줄수.이룸 == null;
  for(const [출] of 출처들){ const f = 틀들[출];
    f.hidden = 출 === '그외' ? !(줄수[출] > 0) : !모름 && 있.length > 0 && !(줄수[출] > 0);   /* 그외 = 줄이 있을 때만(읽는 동안 로앤·이룸 안 기다림) */
    f.style.flexGrow = String(줄수[출] > 0 ? 줄수[출] + 2 : 1); }
  const [a, b, c] = 출처들.map(([출]) => 틀들[출]), 둘 = !a.hidden && !b.hidden, 셋째 = !c.hidden && !(a.hidden && b.hidden), g = f => +f.style.flexGrow, 넣 = (f, x) => { f.style.flexGrow = String(Math.max(1, Math.round(x * 1000))); };
  if(끈들.length){ 끈들[0].hidden = !둘; 끈들[1].hidden = !셋째; }
  const 앞줄 = (a.hidden ? 0 : g(a)) + (b.hidden ? 0 : g(b)), 그외 = 셋째 ? (그외몫 != null ? 그외몫 : Math.min(0.5, Math.max(0.3, g(c) / (앞줄 + g(c))))) : 0, 남 = 1 - 그외;
  if(둘){   /* v5 옮긴 경계 = 그 비율 · 아니면 줄 수 비율(한 쪽 30% 아래로 안 줄임) */
    const 몫 = 나눔 != null ? 나눔 : Math.min(0.7, Math.max(0.3, g(a) / (g(a) + g(b)))); 넣(a, 남 * 몫); 넣(b, 남 * (1 - 몫)); }
  else if(셋째) 넣(a.hidden ? b : a, 남);
  if(셋째) 넣(c, 그외);
}
function 나눔끌기(e, 끈){
  if(e.button !== 0) return; e.preventDefault(); e.stopPropagation();
  const [a, b, c] = 출처들.map(([출]) => 틀들[출]), 높 = f => f.hidden ? 0 : f.getBoundingClientRect().height, 시 = e.clientY, 끝쪽 = 끈 === 끈들[1];
  const ha = 끝쪽 ? 높(a) + 높(b) : 높(a), 합 = ha + (끝쪽 ? 높(c) : 높(b)), 최소앞 = Math.min(끝쪽 && !a.hidden && !b.hidden ? 틀최소 * 2 : 틀최소, 합 / 2), 최소뒤 = Math.min(틀최소, 합 / 2);
  끌기(e, 끈, ev => {
    const h = Math.min(합 - 최소뒤, Math.max(최소앞, ha + ev.clientY - 시)), 몫 = Math.round((끝쪽 ? 1 - h / 합 : h / 합) * 1000) / 1000;
    if(끝쪽) 그외몫 = 몫; else 나눔 = 몫; 틀높이();
    try{ localStorage.setItem(끝쪽 ? 그외열쇠 : 나눔열쇠, String(몫)); }catch(x){}
  });
}
function 보냄(출){ const f = 틀들[출]; if(f && f.contentWindow) try{ f.contentWindow.postMessage({ 규격팝업규격: 지금규격, 줄: 지금짝 }, location.origin); }catch(e){} }
function 받기(e){
  if(e.origin !== location.origin || !e.data) return;
  if(e.data.규격팝업준비 && 틀들[e.data.규격팝업준비]) 보냄(e.data.규격팝업준비);
  else if(e.data.엣지팝고름 != null && e.data.규격 === 지금규격){ if(지금줄 && window.엣지팝고름) window.엣지팝고름(지금줄, e.data.엣지팝고름); }   /* v7 (12-17) 영림원품목등록 v2.344.0 이룸 엣지규격 */
  else if(e.data.경첩팝고름 != null && e.data.규격 === 지금규격){ if(지금줄 && window.경첩팝고름) window.경첩팝고름(지금줄, e.data.경첩팝고름); }   /* v35 (12-27) */
  else if(e.data.보링팝고름 != null && e.data.규격 === 지금규격){ if(지금줄 && window.보링팝고름) window.보링팝고름(지금줄, e.data.보링팝고름); }   /* v6 (12-17) 영림원품목등록 v2.341.0 */
  else if(e.data.규격팝업 && 틀들[e.data.규격팝업] && e.data.규격 === 지금규격){ 줄수[e.data.규격팝업] = e.data.줄수; 틀높이(); }
}
window.addEventListener('message', 받기);
/* v8 (12-18) 사장님 「로앤이룸 팝업 외부팝업 되냐」 → 「되게 해줘」 — 머리 ⧉ = 같은 두 틀(로앤·이룸)을 브라우저 밖 창 하나에(이름 고정 = 다시 열면 같은 창)
   · 틀 메시지는 그 창으로 옴 → 이 창이 그 창에 같은 받기를 붙임(보링·엣지규격 누름 → 지금줄 · 같은 막음) · 열려 있는 동안 ▾ = 그 창 내용만 바꿈
   · 그 창을 닫으면 화면 안 팝업으로 돌아감 · 자리·크기 = localStorage(영림원품목등록_규격팝업_밖) · 이 쪽을 떠나면 그 창도 닫음 */
const 밖열쇠 = 열쇠 + '_밖';
function 밖기억함(){ if(!밖 || 밖.closed) return; try{ localStorage.setItem(밖열쇠, JSON.stringify({ x: 밖.screenX, y: 밖.screenY, w: 밖.innerWidth, h: 밖.innerHeight })); }catch(e){} }
function 밖열기(){
  let v = null; try{ v = JSON.parse(localStorage.getItem(밖열쇠) || 'null'); }catch(e){}
  if(!v || ![v.x, v.y, v.w, v.h].every(n => typeof n === 'number' && isFinite(n))) v = { x: screenX + 40, y: screenY + 40, w: 640, h: 720 };
  const w = window.open('', '영림원품목등록_규격밖', `popup=1,left=${v.x},top=${v.y},width=${Math.max(최소[0], v.w)},height=${Math.max(최소[1], v.h)}`); if(!w) return;
  if(밖 !== w || !w.document.body || !w.document.body.dataset.규밖){   /* 새 창 또는 이 쪽을 다시 읽기 전에 쓴 창 = 다시 채움 */
    const d = w.document; d.open(); d.write('<!DOCTYPE html><html lang="ko"><head><meta charset="utf-8"><title></title><style>html,body{margin:0;height:100%}body{display:flex;flex-direction:column}iframe{display:block;width:100%;min-height:0;border:0;flex:1 1 0}iframe+iframe{border-top:1px solid #D6D6D3}iframe[hidden]{display:none}</style></head><body data-규밖="1"></body></html>'); d.close();
    const 새 = {};
    for(const [출, 길] of 출처들){ const f = d.createElement('iframe'); f.title = 출; f.src = new URL(길 + '?팝업=1&규격=' + encodeURIComponent(지금규격) + '&판=' + 틀판, location.href).href; d.body.appendChild(f); 새[출] = f; }
    밖 = w; 틀들 = 새; for(const [출] of 출처들) delete 줄수[출];
    w.addEventListener('message', 받기); w.addEventListener('resize', 밖기억함);
    w.addEventListener('pagehide', () => { if(밖 !== w) return; 밖기억함(); 밖 = null; 틀들 = 안틀; for(const [출] of 출처들) delete 줄수[출]; });
  } else { for(const [출] of 출처들){ delete 줄수[출]; 보냄(출); } }
  w.document.title = 지금규격; 틀높이(); if(창) 창.hidden = true; try{ w.focus(); }catch(e){}
}
window.addEventListener('pagehide', () => { if(밖 && !밖.closed){ 밖기억함(); try{ 밖.close(); }catch(e){} } });
function 열기(규){
  지금규격 = 규;
  if(밖 && 밖.closed){ 밖 = null; 틀들 = 안틀; }
  if(밖){ 밖.document.title = 규; for(const [출] of 출처들){ delete 줄수[출]; 보냄(출); } 틀높이(); try{ 밖.focus(); }catch(e){} return; }   /* v8 외부 창이 열려 있으면 그 창만 */
  const 새 = !창; if(새){ 만들기(); 안틀 = 틀들; }
  창.querySelector('.규머 b').textContent = 규;
  if(창.hidden){ 창.hidden = false; 놓기(기억() || 기본자리()); }
  if(!새){ for(const [출] of 출처들){ delete 줄수[출]; 보냄(출); } }
  틀높이();
}
function 닫기(){ if(창) 창.hidden = true; }
window.addEventListener('resize', () => { if(창 && !창.hidden){ const v = 기억(); 놓기(v || 기본자리()); } });
window.규격찾기 = { 열기, 닫기 };
})();
