/* 단가막.js v2(틀 안 = 맨 위 창을 따름 · 아래 v2) · v1 (12-16) — 금액 칸 = 벤더피아 로그인 전 흐림. 재단 · 이룸산업 · 로앤 · 보드매입현황이 같이 씀.
   사장님: 「이룸출고내역 부터 에이엠티 출고조사박스에 묶인것들 보드엣지 매입현황등에 금액정보까지 블러처리 되게 해줘」
   칸에 class 「단가막」 을 달면 흐려지고 누름·마우스 글도 막힌다. 로그인되면 뿌리에 「단가열림」 이 붙어 한꺼번에 보인다(표를 다시 안 그림).
   로그인 여부 = 벤더피아연동 확장 답(벤더피아연동/단품다리.js) — true 만 엶 · false 면 다시 막음 · 모름(null)은 그대로. 확장 없는 컴퓨터·폰·공유 주소 = 늘 흐림.
   <script data-머리="#속"> = 그 안 모든 표를 머리 글자로 찾아 저절로 단다(보드매입현황 — 칸이 엑셀 머리 글자라 표마다 다름). 없으면 쪽이 손수 단다.
   ⚠ 화면 가림일 뿐 — 창고 읽기는 그대로 열려 있다. */
(function(){
  const 뿌리 = document.documentElement, 안 = document.currentScript.dataset.머리;
  const st = document.createElement('style');
  st.textContent = 'html:not(.단가열림) .단가막,html:not(.단가열림) .단가막 *{color:transparent!important;-webkit-text-fill-color:transparent!important;text-shadow:0 0 18px rgba(17,17,16,.7),0 0 18px rgba(17,17,16,.7)!important;-webkit-user-select:none!important;user-select:none!important;pointer-events:none!important}';
  document.head.appendChild(st);

  /* v2 (12-18) 틀(iframe) 안 = 벤더피아연동 확장이 안 붙음(맨 위 창만) → 맨 위 창(규격 외부 창이면 그 창을 연 쪽)의 「단가열림」 을 그대로 따름 — 영림원품목등록 규격 팝업 로앤·이룸 틀 */
  const 위 = (() => { if(window === top) return null; try{ const t = top.opener && top.document.body && top.document.body.dataset.규밖 ? top.opener : top; return t.document.documentElement ? t : null; }catch(e){ return null; } })();
  if(위){ const 위뿌리 = 위.document.documentElement, 따 = () => 뿌리.classList.toggle('단가열림', 위뿌리.classList.contains('단가열림')); 따(); new MutationObserver(따).observe(위뿌리, { attributes:true, attributeFilter:['class'] }); }
  else {
  const 묻기 = () => { if(!뿌리.classList.contains('단가열림')) window.postMessage({ __vp:'단품목록', 표:'단가막' }, location.origin); };
  addEventListener('message', e => {
    if(e.source !== window || !e.data || e.data.__vp !== '단품목록답' || !e.data.답) return;
    if(e.data.답.로그인 === true) 뿌리.classList.add('단가열림'); else if(e.data.답.로그인 === false) 뿌리.classList.remove('단가열림');
  });
  addEventListener('focus', 묻기);   /* 벤더피아에 로그인하고 돌아옴 */
  묻기();
  }
  if(!안) return;

  /* 「구매비율(%)」 은 금액 아님. 「차이」 = 명세서 금액 차이 */
  const 돈 = /단가|금액|공급가|부가세|세액|^합계|합계\(원\)|^차이$/;
  /* 합친 칸(rowspan·colspan)까지 열 번호를 맞춰 칸마다 [첫 열, 끝 열) 을 줌 */
  function 열돌기(줄들, f){ const 찬 = [];
    for(const tr of 줄들){ let x = 0;
      for(const td of tr.cells){ while(찬[x] > 0) x++; f(td, x, x + td.colSpan); for(let k = 0; k < td.colSpan; k++) 찬[x++] = td.rowSpan; }
      for(let k = 0; k < 찬.length; k++) if(찬[k] > 0) 찬[k]--; } }
  function 칠(표){
    if(!표.tHead) return;
    const 머 = []; 열돌기(표.tHead.rows, (th, a, b) => { for(let x = a; x < b; x++) 머[x] = th.textContent.trim(); });   /* 맨 아래 머리 = 그 열 이름 */
    const 월돈 = 머.some(t => /합계\(원\)/.test(t)), 열 = 머.map(t => 돈.test(t) || (월돈 && /^\d+월$/.test(t)));   /* 총괄요약 = 달마다 금액 */
    if(!열.includes(true)) return;
    for(const 몸 of 표.tBodies) 열돌기(몸.rows, (td, a, b) => { if(열.slice(a, b).includes(true) && !td.classList.contains('가공수줄')) td.classList.add('단가막'); });
  }
  const 표꼴 = 'table,thead,tbody,tr,td,th';
  function 보기(){
    const 속 = document.querySelector(안); 속.querySelectorAll('table').forEach(칠);
    /* 그려지기 전에(같은 차례) 달아 값이 잠깐 보이지 않음 */
    new MutationObserver(들 => { const 표들 = new Set();
      for(const m of 들) for(const n of m.addedNodes){ if(n.nodeType !== 1) continue;
        if(n.matches(표꼴)){ const t = n.closest('table'); if(t) 표들.add(t); }
        n.querySelectorAll('table').forEach(t => 표들.add(t)); }
      표들.forEach(칠);
    }).observe(속, { childList:true, subtree:true });
  }
  if(document.readyState === 'loading') document.addEventListener('DOMContentLoaded', 보기); else 보기();
})();
