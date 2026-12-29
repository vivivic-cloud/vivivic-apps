/* 확인필요.js v1 (12-29) — 로앤 · 이룸산업 · 재단 · 에이엠티 그외가공의 「확인필요」 버튼 = 단품과 연결되지 않은 명세 줄만 보기.
   사장님(그대로): 「로앤이룸 에이엠티 출고 내역 확인필요 버튼 만들어서. 벤더피아단품과 연결되지 않은 명세 보여지게 해줘」
   연결 안 됨 = 제품명에 보이는 단품(사람 · 자동 · 다른 명세 따름)이 하나도 없음. 회색 「추천」 은 아직 안 고른 것 = 연결 안 됨. 거르기는 쪽이 함.
   쓰는 법: 달기(다시) = 달 단추 줄(.months) 끝에 버튼 · 쪽은 그릴 때마다 칠(지금 보는 달·누계의 연결 안 된 줄 수 | null = 연결을 못 읽음 → 버튼 숨김) · 켬 · 끔() · 빠진(누계 줄, 제품명 → 연결 안 됨?).
   계산이 틀린 줄(계산확인.js ⚠ 빨강)과는 하나만 켜짐. 달을 바꿔도 켠 채로. */
window.확인필요 = (() => {
  const st = document.createElement('style');
  st.textContent = `.chip.확인{border-color:#B25E00;color:#B25E00}
.chip.확인.on{background:#B25E00;border-color:#B25E00;color:#fff}
.chip.확인[hidden],#확인알림[hidden]{display:none}
#확인알림{display:flex;flex-wrap:wrap;align-items:center;gap:6px;margin-top:10px;padding:6px 10px;border:1px solid #B25E00;border-radius:6px;background:#FFF1E0;color:#B25E00;font-size:12.5px;font-weight:700}
#확인알림 button{font:inherit;font-size:12px;color:#B25E00;background:#fff;border:1px solid #B25E00;border-radius:999px;padding:3px 10px;cursor:pointer}
.dpr-t .빠진{color:#B25E00;font-size:10.5px;font-weight:700;margin-top:3px}
@media (max-width:600px){#확인알림 button{min-height:36px}}`;
  document.head.appendChild(st);
  let 단추, 알림, 다시;
  const 나 = { 켬:false, 끔(){ 나.켬 = false; },
    달기(f){ 다시 = f; const 바꿈 = () => { 나.켬 = !나.켬; 다시(); };
      단추 = document.createElement('button'); 단추.type = 'button'; 단추.className = 'chip 확인'; 단추.hidden = true; 단추.onclick = 바꿈; document.querySelector('.months').append(단추);
      알림 = document.createElement('div'); 알림.id = '확인알림'; 알림.hidden = true; 알림.innerHTML = '<span></span><button type="button">모두 보기</button>'; 알림.lastChild.onclick = 바꿈; document.getElementById('속').before(알림); },
    칠(n){ 단추.hidden = n === null; 단추.textContent = '확인필요 ' + (n || 0).toLocaleString('ko-KR'); 단추.classList.toggle('on', 나.켬); 단추.setAttribute('aria-pressed', 나.켬);
      알림.hidden = !나.켬; 알림.firstChild.textContent = n ? `단품 연결 안 된 명세 ${n.toLocaleString('ko-KR')}줄만 보는 중` : '단품 연결 안 된 명세 없음'; } };
  /* 누계 = 띄어쓰기만 다른 제품명을 합친 줄 — 일부만 연결 안 됐으면 어느 제품명인지(거르는 중에만) */
  나.빠진 = (g, 없나) => { const 들 = [...new Set((g.원들 || [g]).map(x => x.p))], 빠 = 들.filter(없나);
    return 나.켬 && 빠.length && 빠.length < 들.length ? `<div class="빠진">연결 안 됨 ${빠.map(p => '「' + p.replace(/&/g, '&amp;').replace(/</g, '&lt;') + '」').join(' ')}</div>` : ''; };
  return 나;
})();
