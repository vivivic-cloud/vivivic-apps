/* 공유.js — 「에이엠티출고조사」 공유용 주소(재단 · 이룸산업 · 로앤 · 업체별단품 네 쪽이 함께 씀).
   사장님 11-25(그대로): 「네 공유용 제한된페이지를 다시 만들어주세요- 기존 기능및 연동등에 문제 업겠죠?」
   주소 끝 ?공유=에이엠티 로 열면: 쪽길 = class 「공」 다섯 탭만(나머지 탭 · 「← 외주자료 입력폼」 숨김) · 그 탭 주소에 같은 표시를 붙여 오가도 유지.
   표시 없는 주소(사장님용)는 아무것도 안 바꿈. 화면만 — 창고·저장·연동 그대로. */
(function(){
  let 켬 = false;
  try{ 켬 = new URLSearchParams(location.search).get('공유') === '에이엠티'; }catch(e){}
  if(!켬) return;
  document.documentElement.classList.add('공유에이엠티');
  const st = document.createElement('style');
  st.textContent = 'html.공유에이엠티 .쪽길 a:not(.공){display:none!important}html.공유에이엠티 .쪽길 .묶음{display:flex!important;flex:0 1 auto;order:0}';   /* v2(12-28) 보일 탭 = class 「공」 다섯(재단·이룸·로앤·에이엠티 그외가공·업체별 단품명)뿐 — 조혼·코티·보드는 「명세서 관리」 묶음 안이지만 여기선 숨김 */
  document.head.appendChild(st);
  const 붙임 = () => document.querySelectorAll('.쪽길 a.공[href]').forEach(a => {
    try{ const u = new URL(a.getAttribute('href'), location.href); u.searchParams.set('공유', '에이엠티'); a.href = u.pathname.split('/').pop() + u.search + u.hash; }catch(e){}
  });
  if(document.readyState === 'loading') document.addEventListener('DOMContentLoaded', 붙임); else 붙임();
})();
