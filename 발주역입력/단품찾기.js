/* 단품찾기.js — 로앤·이룸산업 출고내역 「누계」 표 위 단품 찾기(11-25).
   사장님(그대로): 「로앤 이룸 출고내역 누계에서 선택된 단품을 검색하여 해당칸으로 이동가능하게 하는 검색창을 만들어 주세요. 해당 단품명이 선택된 각 칸으로 이동가능해야 합니다」
   쓰는 법: 누계 표를 그린 뒤 단품찾기.달기(속) — 속 맨 앞에 찾기 줄(검색 칸 · n/전체 · ‹ ›)을 넣고, 지난 검색어가 있으면 다시 찾음.
   찾는 칸 = 표 안 고른 단품 단추(.vk .dn) 중 단품명·단품코드에 검색 낱말이 모두 든 것(띄어쓰기·대소문자 무시).
   v2(11-26 로앤·이룸 — 달기(속, {전체:true})): 사장님 「로앤/이룸 출고내역 검색창 현재 검색조건 + 누계 목록 안에 나타나는 모든 텍스트 검색 가능하게 해줘」 — 위 단품 단추에 더해 누계 표 모든 칸 글자(입력·메모 칸 값 포함)로도 찾음(단품 단추가 든 칸은 단추로 한 번만). 재단도 v2(재단 v1.11.2, 12-14 — 누계·월별 모두 {전체:true}, 로앤·이룸과 같음).
   v3(12-14): 로앤·이룸 표가 보이는 줄만 그릴 때(보이는줄.js — 표통.__보이는줄) 찾기·n/전체·‹ › 는 표 전체 줄(그려지지 않은 줄 = 글자 사본)에서 같은 셈 · 옮길 땐 그 줄을 그려 보임.
     보이는줄이 없는 표(재단·조혼가구부속명·비빅품목등록)는 전과 같음.
   Enter = 다음 · Shift+Enter = 이전 · 이동 = 표 상자 안에서 그 칸으로 밀고 굵은 테. 검색 칸 드롭 = 표에 나온 거래처들의 업체별 단품명(업체단품목록.js — 같은 검색·비슷한 순, 칸 10px 아래). */
(function(){
  if(window.단품찾기) return;
  const 글 = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;' }[c]));
  const 찾글 = s => String(s ?? '').toLowerCase().replace(/\s+/g, '');
  let 말 = '', 지금 = -1, 맞은 = [], 줄 = null, 드 = null, 드목 = [], 전체 = false, 붙은통 = null, 제판 = -1;
  /* v3 보이는줄 — 맞은 = {i 줄, c 칸, b 그 칸 단품 단추 차례(-1 = 칸)} */
  const 제얻기 = () => (전체 && 붙은통 && 붙은통.isConnected && 붙은통.__보이는줄) || null;
  function 요소(m){ const 제 = 제얻기(), tr = 제 && m && 제.줄(m.i), td = tr && tr.cells[m.c]; if(!td) return null; return m.b < 0 ? td : (td.querySelectorAll('.vk .dn')[m.b] || null); }
  function 제찾기(제, 맞){ const o = [];
    제.모든줄().forEach((tr, i) => { if(!tr) return; [...tr.cells].forEach((td, c) => {
      const 맞단 = []; td.querySelectorAll('.vk .dn').forEach((b, k) => { if(맞(찾글(b.textContent + ' ' + (b.dataset.c || '')))) 맞단.push(k); });
      if(맞단.length) 맞단.forEach(k => o.push({ i, c, b:k }));
      else if(맞(찾글(td.textContent + ' ' + [...td.querySelectorAll('input,textarea')].map(x => x.value).join(' ')))) o.push({ i, c, b:-1 }); }); });
    return o; }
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
    const 낱 = 말.toLowerCase().split(/\s+/).filter(Boolean);
    const 맞 = g => 낱.every(w => g.includes(w));
    const 제 = 제얻기();
    if(제){ 맞은 = 낱.length ? 제찾기(제, 맞) : []; 제판 = 제.판; if(지금 >= 맞은.length) 지금 = 맞은.length ? 0 : -1; 표칠(); 표시(); return; }
    맞은 = 낱.length ? [...document.querySelectorAll('#속 .vk .dn')].filter(b => 맞(찾글(b.textContent + ' ' + (b.dataset.c || '')))) : [];
    if(전체 && 낱.length){ const 단추칸 = new Set(맞은.map(b => b.closest('td')));   /* v2 누계 표 모든 칸 글자 */
      const 칸들 = [...document.querySelectorAll('#속 .표통 tbody td')].filter(td => !단추칸.has(td) && 맞(찾글(td.textContent + ' ' + [...td.querySelectorAll('input,textarea')].map(x => x.value).join(' '))));
      const 모 = new Set([...맞은, ...칸들]); 맞은 = [...document.querySelectorAll('#속 .vk .dn, #속 .표통 tbody td')].filter(x => 모.has(x)); }
    맞은.forEach(b => b.classList.add('찾은'));
    if(지금 >= 맞은.length) 지금 = 맞은.length ? 0 : -1;
    표시();
  }
  function 표시(){ if(!줄) return; const n = 줄.querySelector('.n'); n.textContent = (맞은.length ? (지금 + 1) : 0) + '/' + 맞은.length;
    document.querySelectorAll('.vk .dn.찾음').forEach(b => b.classList.remove('찾음')); const b = 제얻기() ? 요소(맞은[지금]) : 맞은[지금]; if(b) b.classList.add('찾음'); }
  function 가기(d){ const 제 = 제얻기(); if(제 ? 제판 !== 제.판 : 맞은.some(b => !b.isConnected)) 찾기(); if(!맞은.length) return; 지금 = 지금 < 0 ? (d < 0 ? 맞은.length - 1 : 0) : (지금 + d + 맞은.length) % 맞은.length;
    if(제){ 제.보장(맞은[지금].i); 표칠(); } 표시();
    const b = 제 ? 요소(맞은[지금]) : 맞은[지금], 통 = b && b.closest('.표통'); if(!통) return;
    const r = b.getBoundingClientRect(), t = 통.getBoundingClientRect(), 왼고정 = (통.querySelector('th.dpr-k') || {}).offsetWidth || 0;
    if(b.closest('td.dpr-k')) 통.scrollTop += (r.top + r.height / 2) - (t.top + t.height / 2);
    else 통.scrollBy({ left:(r.left + r.width / 2) - (t.left + 왼고정 + (t.width - 왼고정) / 2), top:(r.top + r.height / 2) - (t.top + t.height / 2) }); }
  /* 드롭 */
  function 드닫(){ if(드){ 드.remove(); 드 = null; } }
  function 드그림(input){
    const 제 = 제얻기(), 업원 = 제 ? 제.글.flatMap(t => [...t.matchAll(/<div class="vk"[^>]*?\sdata-u="([^"]*)"/g)].map(m => 풀(m[1]))) : [...document.querySelectorAll('#속 .vk')].map(v => v.dataset.u || '');
    const 업들 = [...new Set(업원.flatMap(u => u.split('|').filter(Boolean)))];
    const 목 = window.업체단품 && 업들.length ? window.업체단품.목록(업들) : null;
    if(!드){ 드 = document.createElement('div'); 드.className = 'vpd'; document.body.appendChild(드);
      드.addEventListener('pointerdown', e => e.preventDefault());
      드.addEventListener('click', e => { const d = e.target.closest('div[data-i]'); if(!d) return; const x = 드목[+d.dataset.i]; if(!x) return; input.value = x.코드; 말 = x.코드; 지금 = -1; 찾기(); 드닫(); 가기(1); }); }
    const r = input.getBoundingClientRect(), 폭 = Math.min(380, innerWidth - 16);
    Object.assign(드.style, { left:Math.max(8, Math.min(r.left, innerWidth - 폭 - 8)) + 'px', top:(r.bottom + 10) + 'px', width:폭 + 'px', maxHeight:Math.max(60, Math.min(280, innerHeight - r.bottom - 18)) + 'px' });
    if(!목){ 드목 = []; 드.innerHTML = '<div class="msg">업체별 단품명을 읽는 중…</div>'; return; }
    const 낱 = input.value.toLowerCase().split(/\s+/).filter(Boolean), 찾 = d => 찾글(d.이름 + ' ' + d.코드);
    let 비슷 = false; 드목 = 낱.length ? 목.filter(d => 낱.every(w => 찾(d).includes(w))) : 목.slice();
    if(낱.length && !드목.length){ const 조 = [...new Set(input.value.toLowerCase().match(/[가-힣]+|[0-9]+|[a-z]+/g) || [])].filter(w => w.length >= 2), 점 = [];
      목.forEach((d, j) => { const g = 찾(d); let n = 0, k = ''; for(const w of 조){ const y = g.includes(w); if(y) n++; k += y ? '1' : '0'; } if(n) 점.push({ d, n, k, j }); });
      점.sort((a, b) => b.n - a.n || (a.k < b.k ? 1 : a.k > b.k ? -1 : 0) || a.j - b.j); 드목 = 점.map(x => x.d); 비슷 = 드목.length > 0; }
    드.innerHTML = (비슷 ? '<div class="msg">다 맞는 단품 없음 — 비슷한 순</div>' : '') + (드목.length ? '' : '<div class="msg">맞는 단품 없음</div>')
      + 드목.slice(0, 200).map((d, i) => `<div data-i="${i}">${글(d.이름)}<span class="cd">${글(d.코드)}${업들.length > 1 ? ' · ' + 글(d.업체 || '') : ''}</span></div>`).join('');
  }
  function 달기(속, 옵){ 전체 = !!(옵 && 옵.전체);
    if(!속) return; const 통 = 속.querySelector('.표통'); if(!통) return;
    줄 = document.createElement('div'); 줄.className = '단찾';
    줄.innerHTML = '<input type="search" placeholder="단품 찾기" autocomplete="off" enterkeyhint="search"><span class="n">0/0</span><button type="button" data-d="-1" title="이전">‹</button><button type="button" data-d="1" title="다음">›</button>';
    속.insertBefore(줄, 통);
    const input = 줄.querySelector('input'); input.value = 말;
    input.addEventListener('input', () => { 말 = input.value; 지금 = -1; 찾기(); 드그림(input); });
    input.addEventListener('focus', () => 드그림(input));
    input.addEventListener('blur', () => setTimeout(드닫, 0));
    input.addEventListener('keydown', e => { if(e.key==='Enter'){ e.preventDefault(); 드닫(); 가기(e.shiftKey ? -1 : 1); } else if(e.key==='Escape'){ 드닫(); input.blur(); } });
    줄.querySelectorAll('button[data-d]').forEach(b => b.addEventListener('click', () => 가기(+b.dataset.d)));
    통.addEventListener('scroll', 드닫);
    붙은통 = 통; 제판 = -1; if(전체 && 통.__보이는줄) 통.__보이는줄.그림후.push(() => { if(붙은통 === 통) 표칠(); });   /* v3 새로 그린 줄에 찾은 표 */
    찾기();
  }
  window.단품찾기 = { 달기, 다시:() => { if(줄 && 줄.isConnected) 찾기(); } };
})();
