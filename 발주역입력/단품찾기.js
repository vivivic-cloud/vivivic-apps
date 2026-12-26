/* 단품찾기.js — 로앤·이룸산업 출고내역 「누계」 표 위 단품 찾기(11-25).
   사장님(그대로): 「로앤 이룸 출고내역 누계에서 선택된 단품을 검색하여 해당칸으로 이동가능하게 하는 검색창을 만들어 주세요. 해당 단품명이 선택된 각 칸으로 이동가능해야 합니다」
   쓰는 법: 누계 표를 그린 뒤 단품찾기.달기(속) — 속 맨 앞에 찾기 줄(검색 칸 · n/전체 · ‹ ›)을 넣고, 지난 검색어가 있으면 다시 찾음.
   찾는 칸 = 표 안 고른 단품 단추(.vk .dn) 중 단품명·단품코드에 검색 낱말이 모두 든 것(띄어쓰기·대소문자 무시).
   v2(11-26 로앤·이룸 — 달기(속, {전체:true})): 사장님 「로앤/이룸 출고내역 검색창 현재 검색조건 + 누계 목록 안에 나타나는 모든 텍스트 검색 가능하게 해줘」 — 위 단품 단추에 더해 누계 표 모든 칸 글자(입력·메모 칸 값 포함)로도 찾음(단품 단추가 든 칸은 단추로 한 번만). 재단도 v2(재단 v1.11.2, 12-14 — 누계·월별 모두 {전체:true}, 로앤·이룸과 같음).
   v3(12-14): 로앤·이룸 표가 보이는 줄만 그릴 때(보이는줄.js — 표통.__보이는줄) 찾기·n/전체·‹ › 는 표 전체 줄(그려지지 않은 줄 = 글자 사본)에서 같은 셈 · 옮길 땐 그 줄을 그려 보임.
     보이는줄이 없는 표(재단·조혼가구부속명·비빅품목등록)는 전과 같음.
   v4(12-23): 드롭 = 단품검색.js(친 낱말이 모두 든 단품만 · 비슷한 순 없앰) — 쓰는 쪽은 단품검색.js 를 먼저 싣는다.
   v5(12-25): 정렬·칸 옮기기 뒤에도 같은 칸 — 칸 번호 = 원래 칸 차례(표기능.원칸) · 줄 차례가 바뀌면 지금 짚은 칸을 따라감.
   v6(12-27, {전체:true} 쪽): 사장님 「…원래 포함 단어들이 무작위 순서여도 검색이 되었던거 같은데 여긴 표안에있는 모든 단어가 아니라 업체별 단품명만 검색되는듯 … 표의 상단에 있는검색은 표안의 전체 단어를 포함하면 검색이 되어야 해」 —
     전엔 낱말이 모두 한 칸에 있어야 했고(v2) 칸 아래 업체별 단품명 목록이 떴음. 이제 벤더피아연동 단품관리 검색과 같이 낱말이 그 줄 어느 칸에든(차례 상관없음) 모두 있으면 찾음.
     한 칸에 다 든 줄 = 그 칸들 · 흩어진 줄 = 낱말이 가장 많이 든 칸 하나를 짚음 · 합친 칸(재단) 글자는 걸친 줄 모두의 글자 · 아래 단품 목록은 안 띄움(단품 추가 칸에서만) · 치면 첫 자리로 바로 감 · 표 글자는 한 번 읽어 두고 씀(칠 때마다 표를 다시 안 만듦).
   Enter = 다음 · Shift+Enter = 이전 · 이동 = 표 상자 안에서 그 칸으로 밀고 굵은 테. 검색 칸 드롭 = 표에 나온 거래처들의 업체별 단품명(업체단품목록.js — 단품검색.js 로 거름, 칸 10px 아래). */
(function(){
  if(window.단품찾기) return;
  const 글 = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;' }[c]));
  const 찾글 = s => String(s ?? '').normalize('NFC').toLowerCase().replace(/\s+/g, '');
  let 말 = '', 지금 = -1, 맞은 = [], 줄 = null, 드 = null, 드목 = [], 전체 = false, 붙은통 = null, 제판 = -1;
  /* v3 보이는줄 — 맞은 = {i 줄, c 칸, b 그 칸 단품 단추 차례(-1 = 칸)} */
  const 제얻기 = () => (전체 && 붙은통 && 붙은통.isConnected && 붙은통.__보이는줄) || null;
  const 칸들 = tr => window.표기능 ? window.표기능.원칸(tr) : [...tr.cells];   /* v5 */
  function 요소(m){ const 제 = 제얻기(), tr = 제 && m && 제.줄(m.i), td = tr && 칸들(tr)[m.c]; if(!td) return null; return m.b < 0 ? td : (td.querySelectorAll('.vk .dn')[m.b] || null); }
  /* v6 줄마다 칸 글자 — 줄들 = [{칸:[{c, td, 글, 단:[단품 단추 글]}], 온:줄 전체 글}] · 합친 칸은 걸친 줄에도 글자를 더함(짚는 칸은 원래 칸) */
  const 칸글 = td => { const 단 = [...td.querySelectorAll('.vk .dn')].map(b => 찾글(b.textContent + ' ' + (b.dataset.c || ''))); return { td, 단, 글:찾글(td.textContent + ' ' + [...td.querySelectorAll('input,textarea')].map(x => x.value).join(' ') + ' ' + [...td.querySelectorAll('.vk .dn')].map(b => b.dataset.c || '').join(' ')) }; };
  function 줄글(trs){ let 걸 = []; return trs.map(tr => { if(!tr) return null; const 칸 = 칸들(tr).map((td, c) => ({ c, ...칸글(td) })), 온 = [...칸, ...걸.map(x => x.칸)].map(x => x.글).join('\u0001');
    걸 = 걸.map(x => ({ 칸:x.칸, 남:x.남 - 1 })).filter(x => x.남 > 0).concat(칸.filter(x => x.td.rowSpan > 1).map(x => ({ 칸:x, 남:x.td.rowSpan - 1 }))); return { 칸, 온 }; }); }
  /* 그 줄에서 짚을 자리 [{c, b}] */
  function 줄맞(x, 낱){ if(!x || !낱.every(w => x.온.includes(w))) return []; const 다 = g => 낱.every(w => g.includes(w)), o = [];
    for(const k of x.칸){ const 단 = k.단.map((g, b) => 다(g) ? b : -1).filter(b => b >= 0); if(단.length) 단.forEach(b => o.push({ c:k.c, b })); else if(다(k.글)) o.push({ c:k.c, b:-1 }); }
    if(o.length) return o; let 좋 = null, 수 = 0; for(const k of x.칸){ const n = 낱.filter(w => k.글.includes(w)).length; if(n > 수){ 수 = n; 좋 = k; } }
    if(!좋) return []; const b = 좋.단.findIndex(g => 낱.filter(w => g.includes(w)).length === 수); return [{ c:좋.c, b }]; }
  let 글모 = null;   /* {제|표, 판, 줄들} — 표가 바뀌거나 검색 칸을 새로 누를 때만 다시 읽음 */
  function 제찾기(제, 낱){ if(!글모 || 글모.제 !== 제 || 글모.판 !== 제.판) 글모 = { 제, 판:제.판, 줄들:줄글(제.모든줄()) };
    return 글모.줄들.flatMap((x, i) => 줄맞(x, 낱).map(m => ({ i, ...m, 원:제.차 ? 제.차[i] : i }))); }
  function 표칠(){ if(!제얻기()) return; 맞은.forEach(m => { const el = 요소(m); if(el) el.classList.add('찾은'); }); const el = 요소(맞은[지금]); if(el) el.classList.add('찾음'); }
  const 풀틀 = document.createElement('textarea'), 풀 = t => { 풀틀.innerHTML = t; return 풀틀.value; };
  const st = document.createElement('style');
  st.textContent = '.단찾{display:flex;align-items:center;gap:6px;margin:0 0 8px}.단찾 input{width:240px;max-width:60vw;height:24px;padding:1px 6px;font:inherit;font-size:12px;border:1px solid #C7C7C3;border-radius:4px}'
    + '.단찾 .n{font-size:12px;color:var(--vg-muted);min-width:44px;text-align:center}.단찾 button{height:24px;min-width:26px;padding:0 6px;font:inherit;font-size:13px;border:1px solid #C7C7C3;border-radius:4px;background:var(--vg-bg);cursor:pointer}'
    + '.vk .dn.찾은,#속 td.찾은{box-shadow:inset 0 0 0 2px #E5B800}.vk .dn.찾음,#속 td.찾음{box-shadow:inset 0 0 0 2px var(--vg-ink);background:#FFF59D}'
    + '@media (max-width:600px){.단찾 input{font-size:16px;height:28px}}';
  document.head.appendChild(st);
  function 찾기(){
    document.querySelectorAll('.vk .dn.찾은, .vk .dn.찾음, #속 td.찾은, #속 td.찾음').forEach(b => b.classList.remove('찾은', '찾음'));
    const 낱 = 말.normalize('NFC').toLowerCase().split(/\s+/).filter(Boolean);
    const 맞 = g => 낱.every(w => g.includes(w));
    const 제 = 제얻기();
    if(제){ const 전 = 지금 >= 0 ? 맞은[지금] : null; 맞은 = 낱.length ? 제찾기(제, 낱) : []; 제판 = 제.판; if(전){ const j = 맞은.findIndex(m => m.원 === 전.원 && m.c === 전.c && m.b === 전.b); if(j >= 0) 지금 = j; } if(지금 >= 맞은.length) 지금 = 맞은.length ? 0 : -1; 표칠(); 표시(); return; }
    if(전체){ const 표 = document.querySelector('#속 .표통>table'), 줄들 = !표 || !낱.length ? [] : 글모 && 글모.표 === 표 ? 글모.줄들 : (글모 = { 표, 줄들:줄글([...표.tBodies].flatMap(b => [...b.rows])) }).줄들;
      맞은 = 줄들.flatMap(x => 줄맞(x, 낱).map(m => { const td = x.칸[m.c].td; return m.b < 0 ? td : td.querySelectorAll('.vk .dn')[m.b] || td; })); }
    else 맞은 = 낱.length ? [...document.querySelectorAll('#속 .vk .dn')].filter(b => 맞(찾글(b.textContent + ' ' + (b.dataset.c || '')))) : [];
    맞은.forEach(b => b.classList.add('찾은'));
    if(지금 >= 맞은.length) 지금 = 맞은.length ? 0 : -1;
    표시();
  }
  function 표시(){ if(!줄) return; const n = 줄.querySelector('.n'); n.textContent = (맞은.length ? (지금 + 1) : 0) + '/' + 맞은.length;
    document.querySelectorAll('.vk .dn.찾음, #속 td.찾음').forEach(b => b.classList.remove('찾음')); const b = 제얻기() ? 요소(맞은[지금]) : 맞은[지금]; if(b) b.classList.add('찾음'); }
  function 가기(d){ const 제 = 제얻기(); if(제 ? 제판 !== 제.판 : 맞은.some(b => !b.isConnected)) 찾기(); if(!맞은.length) return; 지금 = 지금 < 0 ? (d < 0 ? 맞은.length - 1 : 0) : (지금 + d + 맞은.length) % 맞은.length;
    if(제){ 제.보장(맞은[지금].i); 표칠(); } 표시();
    const b = 제 ? 요소(맞은[지금]) : 맞은[지금], 통 = b && b.closest('.표통'); if(!통) return;
    const r = b.getBoundingClientRect(), t = 통.getBoundingClientRect(), 왼고정 = (통.querySelector('th.dpr-k') || {}).offsetWidth || 0;
    if(b.closest('td.dpr-k')) 통.scrollTop += (r.top + r.height / 2) - (t.top + t.height / 2);
    else 통.scrollBy({ left:(r.left + r.width / 2) - (t.left + 왼고정 + (t.width - 왼고정) / 2), top:(r.top + r.height / 2) - (t.top + t.height / 2) }); }
  /* 드롭 */
  function 드닫(){ if(드){ 드.remove(); 드 = null; } }
  function 드그림(input){ if(전체) return;   /* v6 표 전체를 찾는 쪽 = 단품 목록 안 띄움 */
    const 제 = 제얻기(), 업원 = 제 ? 제.글.flatMap(t => [...t.matchAll(/<div class="vk"[^>]*?\sdata-u="([^"]*)"/g)].map(m => 풀(m[1]))) : [...document.querySelectorAll('#속 .vk')].map(v => v.dataset.u || '');
    const 업들 = [...new Set(업원.flatMap(u => u.split('|').filter(Boolean)))];
    const 목 = window.업체단품 && 업들.length ? window.업체단품.목록(업들) : null;
    if(!드){ 드 = document.createElement('div'); 드.className = 'vpd'; document.body.appendChild(드);
      드.addEventListener('pointerdown', e => e.preventDefault());
      드.addEventListener('click', e => { const d = e.target.closest('div[data-i]'); if(!d) return; const x = 드목[+d.dataset.i]; if(!x) return; input.value = x.코드; 말 = x.코드; 지금 = -1; 찾기(); 드닫(); 가기(1); }); }
    const r = input.getBoundingClientRect(), 폭 = Math.min(380, innerWidth - 16);
    Object.assign(드.style, { left:Math.max(8, Math.min(r.left, innerWidth - 폭 - 8)) + 'px', top:(r.bottom + 10) + 'px', width:폭 + 'px', maxHeight:Math.max(60, Math.min(280, innerHeight - r.bottom - 18)) + 'px' });
    if(!목){ 드목 = []; 드.innerHTML = '<div class="msg">업체별 단품명을 읽는 중…</div>'; return; }
    드목 = 단품검색.찾기(목, input.value);   /* v4 */
    드.innerHTML = (드목.length ? '' : '<div class="msg">맞는 단품 없음</div>')
      + 드목.slice(0, 200).map((d, i) => `<div data-i="${i}">${글(d.이름)}<span class="cd">${글(d.코드)}${업들.length > 1 ? ' · ' + 글(d.업체 || '') : ''}</span></div>`).join('');
  }
  function 달기(속, 옵){ 전체 = !!(옵 && 옵.전체); 글모 = null;
    if(!속) return; const 통 = 속.querySelector('.표통'); if(!통) return;
    줄 = document.createElement('div'); 줄.className = '단찾';
    줄.innerHTML = '<input type="search" placeholder="' + (전체 ? '표 안 내용 찾기' : '단품 찾기') + '" autocomplete="off" enterkeyhint="search"><span class="n">0/0</span><button type="button" data-d="-1" title="이전">‹</button><button type="button" data-d="1" title="다음">›</button>';
    속.insertBefore(줄, 통);
    const input = 줄.querySelector('input'); input.value = 말;
    let 칠때 = 0;
    input.addEventListener('input', () => { 말 = input.value; if(!전체){ 지금 = -1; 찾기(); 드그림(input); return; } clearTimeout(칠때); 칠때 = setTimeout(() => { 칠때 = 0; 지금 = -1; 찾기(); if(맞은.length) 가기(1); }, 120); });
    input.addEventListener('focus', () => { 글모 = null; 드그림(input); });
    input.addEventListener('blur', () => setTimeout(드닫, 0));
    input.addEventListener('keydown', e => { if(e.key==='Enter'){ e.preventDefault(); 드닫(); if(칠때){ clearTimeout(칠때); 칠때 = 0; 지금 = -1; 찾기(); } 가기(e.shiftKey ? -1 : 1); } else if(e.key==='Escape'){ 드닫(); input.blur(); } });
    줄.querySelectorAll('button[data-d]').forEach(b => b.addEventListener('click', () => 가기(+b.dataset.d)));
    통.addEventListener('scroll', 드닫);
    붙은통 = 통; 제판 = -1; if(전체 && 통.__보이는줄) 통.__보이는줄.그림후.push(() => { if(붙은통 === 통) 표칠(); });   /* v3 새로 그린 줄에 찾은 표 */
    찾기();
  }
  window.단품찾기 = { 달기, 다시:() => { 글모 = null; if(줄 && 줄.isConnected) 찾기(); } };
})();
