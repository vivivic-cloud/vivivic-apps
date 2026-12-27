/* 계산확인.js v2 (12-27 달 이름 셈을 넘겨받을 수 있음) — 수량×단가 ≠ 적힌 금액인 줄을 붉게 알림. 로앤 · 이룸산업 · 에이엠티가공이 같이 씀.
   사장님: 「계산이 틀린 줄은 틀린 금액에 붉게 표기해주고 , 틀린 명세원에도 잘못된 계산이 있음을 알게 해줘」
   창고 값은 안 바꿈 — 화면에서 셈(새 달도 저절로). 수량·단가·금액 중 빈 것·「-」 가 있으면 안 봄. 1원 차이(반올림)까지는 맞음.
   표시 글(⚠ · 계산 금액 · 단추 줄 수)은 모두 CSS 가상 글 — 칸 글자를 읽는 찾기·자리주소가 전과 같음.
   ⚠ 단가막(로그인 전 흐림) = 붉은 바탕과 ⚠ 만 보이고 계산 금액·차이는 금액과 같이 흐려짐. */
window.계산확인 = (() => {
  const st = document.createElement('style');
  st.textContent = `.dpr-t td.틀림{background:#FFE3E0;color:#C81E14;font-weight:800}
.dpr-t td.틀림::before{content:"⚠ ";color:#C81E14!important;-webkit-text-fill-color:#C81E14!important;text-shadow:none!important}
.dpr-t td.틀림::after{content:attr(data-계산);display:block;font-size:10px;font-weight:600}
#고름 .chip[data-틀]{border-color:#C81E14}
#고름 .chip[data-틀]::before{content:"⚠" attr(data-틀);position:absolute;top:-8px;right:-5px;z-index:1;padding:0 4px;border-radius:999px;background:#C81E14;color:#fff;font-size:9.5px;font-weight:800;line-height:14px}
#틀알림{display:flex;flex-wrap:wrap;align-items:center;gap:6px;margin-top:10px;padding:6px 10px;border:1px solid #C81E14;border-radius:6px;background:#FFF1F0;color:#C81E14;font-size:12.5px;font-weight:700}
#틀알림[hidden]{display:none}
#틀알림 button{font:inherit;font-size:12px;color:#C81E14;background:#fff;border:1px solid #C81E14;border-radius:999px;padding:3px 10px;cursor:pointer}
@media (max-width:600px){#틀알림 button{min-height:36px}}`;
  document.head.appendChild(st);
  const 수 = v => { const t = String(v ?? '').replace(/[,\s]/g, ''); return /^-?\d+(\.\d+)?$/.test(t) ? +t : null; };
  const 글 = x => (Math.round(x * 100) / 100).toLocaleString('ko-KR');
  /* 맞거나 볼 수 없으면 null, 틀리면 칸에 달 글 */
  const 틀림 = (수량, 단가, 금액) => { const q = 수(수량), p = 수(단가), m = 수(금액);
    if(q === null || p === null || m === null || Math.abs(q * p - m) <= 1) return null;
    return `계산 ${글(q * p)} (차이 ${m > q * p ? '+' : ''}${글(m - q * p)})`; };
  /* 달수 = { '2026-03': 3, … } · 묶음 단추(전체·누계) = 모두 더한 수 */
  const 단추 = 달수 => { const 모두 = Object.values(달수).reduce((a, n) => a + n, 0);
    document.querySelectorAll('#고름 .chip').forEach(b => { const n = b.dataset.m in 달수 ? 달수[b.dataset.m] : 모두;
      if(n && /^\d|전체|누계/.test(b.dataset.m)){ b.dataset.틀 = n; b.setAttribute('aria-label', b.textContent + ' — 계산이 맞지 않는 줄 ' + n + '개'); }
      else { delete b.dataset.틀; b.removeAttribute('aria-label'); } }); };
  /* 달수 = 지금 보는 달들 · 한 달이면 「이 줄만 보기」, 여럿이면 달마다 단추 · 감(달, 만) = 그 달로(만 = 틀린 줄만) */
  const 알림 = (달수, 만, 감, 달글 = m => +m.slice(5) + '월') => { let el = document.getElementById('틀알림');
    if(!el){ el = document.createElement('div'); el.id = '틀알림'; document.getElementById('속').before(el); }
    const 들 = Object.entries(달수).filter(([, n]) => n), n = 들.reduce((a, [, x]) => a + x, 0), 한 = Object.keys(달수).length === 1;
    el.hidden = !n; if(!n) return;
    el.innerHTML = `<span>⚠ 계산이 맞지 않는 줄 ${n}개</span>` + (한 ? `<button type="button" data-m="${들[0][0]}" data-만="${만 ? '' : 1}">${만 ? '모두 보기' : '이 줄만 보기'}</button>`
      : 들.map(([m, x]) => `<button type="button" data-m="${m}" data-만="1">${달글(m)} ${x}개</button>`).join(''));
    el.onclick = e => { const b = e.target.closest('button'); if(b) 감(b.dataset.m, !!b.dataset.만); }; };
  return { 틀림, 단추, 알림 };
})();
