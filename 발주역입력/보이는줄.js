/* 보이는줄.js v1 (12-14) — 큰 표를 화면에 보이는 줄(+ 위아래 여유)만 그려 둔다. 로앤·이룸산업 출고내역(월별·누계)이 씀.
   까닭: 가볍게 하기 4단계 — 누계 표 전체(로앤 865줄 · 이룸 1,128줄, 화면 요소 5~7만 개)를 늘 그려 두어 크롬이 탭 메모리 경고.
   값·셈·저장은 그대로: 표 글(h)은 쪽이 전처럼 통째로 만든다. 이 파일은 그 글을 줄마다 글자로 들고 있다가 보이는 줄만 표에 넣는다.
   쓰는 법: const r = 보이는줄.넣기(속, h, { 본:고른, 고침:다시중, 살림:(trs, 뗀) => … })
     · 처음(또는 머리·줄 수가 바뀜) = 전처럼 속.innerHTML = '<div class="표통">'+h+'</div>' 로 통째 그리고, 그 자리에서 칸 넓이·줄 높이를 잰 뒤
       보이는 줄만 남김(나머지 = 같은 높이의 빈 줄 위·아래 둘). 칸 넓이 = 통째일 때 잰 넓이를 머리 칸에 박음(줄이 빠져도 열이 안 좁아짐). → '새로'
     · 고침:true 이고 같은 표(본·머리·줄 수 같음) = 다른 줄 글자만 바꿈(보이는 줄이면 그 자리 바꿔 끼움) → '고침'
     · 살림(trs, 뗀) = 줄을 다시 넣을 때(그 자리에서 고친 값 — 메모·단품 단추·합판 칸 — 을 지금 값으로). 뗀 = 표 밖 사본(찾기용).
   표통.__보이는줄 = { 수, 판(줄 글자가 바뀔 때마다 +1), 줄(i)=그려진 tr|null, 모든줄()=그려진 tr 또는 사본, 보장(i)=그 줄을 그리고 보이게, 그림후[], 글[] }
   빈 줄 = tr.보이는줄빈(칸 하나, 줄 수 셈·찾기에서 뺌). 포커스·열린 고르기 창이 있는 줄은 밀어도 남김. */
(function(){
  if(window.보이는줄) return;
  const 여유 = 900;   /* 화면 위·아래로 더 그려 둘 px */
  const 지금들 = new Set();
  function 칸만들기(글들){ const t = document.createElement('template'); t.innerHTML = '<table><tbody>' + 글들.join('') + '</tbody></table>'; return [...t.content.firstElementChild.tBodies[0].rows]; }
  function 빈줄(n){ const tr = document.createElement('tr'); tr.className = '보이는줄빈'; tr.setAttribute('aria-hidden', 'true');
    const td = document.createElement('td'); td.colSpan = Math.max(1, n); td.style.cssText = 'padding:0;border:0;height:0;line-height:0;font-size:0;background:transparent'; tr.appendChild(td); return tr; }
  function 높이줌(tr, h){ tr.firstChild.style.height = Math.max(0, h) + 'px'; }   /* 숨기지 않음(display:none 이면 자리를 못 잼) */

  function 만들기(통){
    const 표 = 통.querySelector(':scope>table'), 몸 = 표 && 표.tBodies[0];
    if(!표 || !몸 || !표.tHead) return null;
    const 줄들 = [...몸.rows], n = 줄들.length;
    const 제 = { 통, 표, 몸, 글:줄들.map(r => r.outerHTML), 머리글:표.tHead.outerHTML, 높:new Array(n).fill(0), 그림:new Map(), a:0, b:n, 판:0, 그림후:[], 살림:null };
    /* 칸 넓이 = 통째 그린 지금 넓이(칸넓이.js 가 넓이를 입히기 전 — 같은 틱) · 줄 높이 */
    const 머 = 표.tHead.rows[표.tHead.rows.length - 1], 넓 = 머 ? [...머.cells].map(th => th.getBoundingClientRect().width) : [];
    줄들.forEach((r, i) => { 제.높[i] = r.getBoundingClientRect().height; 제.그림.set(i, r); });
    if(머) [...머.cells].forEach((th, i) => { if((th.colSpan || 1) === 1 && 넓[i] > 0){ th.style.boxSizing = 'border-box'; th.style.width = 넓[i] + 'px'; } });
    const 칸수 = 머 ? [...머.cells].reduce((s, th) => s + (th.colSpan || 1), 0) : 1;
    제.위 = 빈줄(칸수); 제.아래 = 빈줄(칸수); 몸.insertBefore(제.위, 몸.firstChild); 몸.appendChild(제.아래); 높이줌(제.위, 0); 높이줌(제.아래, 0);
    Object.defineProperty(제, '수', { get:() => 제.글.length });
    제.줄 = i => 제.그림.get(i) || null;
    제.모든줄 = () => { const 없 = []; for(let i = 0; i < 제.글.length; i++) if(!제.그림.has(i)) 없.push(i);
      const 사 = 없.length ? 칸만들기(없.map(i => 제.글[i])) : []; if(사.length && 제.살림) 제.살림(사, true);
      const o = new Array(제.글.length); 없.forEach((i, j) => { o[i] = 사[j]; }); 제.그림.forEach((tr, i) => { o[i] = tr; }); return o; };
    제.창 = () => 창(제);
    제.보장 = i => { if(i < 0 || i >= 제.글.length) return null; let tr = 제.그림.get(i);
      if(!tr){ const 앞 = 앞합(제), 몸위 = 제.위.getBoundingClientRect().top, r = 통.getBoundingClientRect();
        통.scrollTop += (몸위 + 앞[i]) - (r.top + 통.clientHeight / 2); 창(제); tr = 제.그림.get(i); }
      return tr || null; };
    제.고침 = h => 고침(제, h);
    통.style.overflowAnchor = 'none';   /* 빈 줄 높이로 자리를 맞추므로 브라우저 스크롤 자리 맞춤은 끔(줄을 빼고 넣을 때 튐) */
    통.__보이는줄 = 제; 지금들.add(제);
    통.addEventListener('scroll', () => 창(제), { passive:true });
    창(제);
    return 제;
  }
  function 앞합(제){ const n = 제.글.length, 앞 = new Array(n + 1); 앞[0] = 0; for(let i = 0; i < n; i++) 앞[i + 1] = 앞[i] + (제.높[i] || 0); return 앞; }
  function 남길줄(제){   /* 포커스 · 열린 고르기 칸(.열림) 이 든 그려진 줄 */
    const 남 = []; const ae = document.activeElement;
    제.그림.forEach((tr, i) => { if((ae && ae !== document.body && tr.contains(ae)) || tr.querySelector('.열림')) 남.push(i); });
    return 남;
  }
  function 창(제){
    const { 통, 몸 } = 제; if(!통.isConnected){ 지금들.delete(제); return; }
    제.그림.forEach((tr, i) => { const h = tr.getBoundingClientRect().height; if(h > 0) 제.높[i] = h; });
    const n = 제.글.length, 앞 = 앞합(제);
    const r = 통.getBoundingClientRect(), 몸위 = 제.위.getBoundingClientRect().top;
    const 보위 = Math.max(r.top, 0), 보아래 = Math.min(r.bottom, window.innerHeight || r.bottom);
    let a, b;
    if(r.height <= 0 || 앞[n] <= 0){ a = 0; b = n; }   /* 안 보이는 표(잴 수 없음) = 다 그림 */
    else { const y0 = 보위 - 몸위 - 여유, y1 = Math.max(보위, 보아래) - 몸위 + 여유;
      a = 0; while(a < n && 앞[a + 1] <= y0) a++;
      b = a; while(b < n && 앞[b] < y1) b++; if(b === a && a < n) b = a + 1; }
    for(const i of 남길줄(제)){ if(i < a) a = i; if(i >= b) b = i + 1; }
    if(a === 제.a && b === 제.b){ 높이줌(제.위, 앞[a]); 높이줌(제.아래, 앞[n] - 앞[b]); return; }
    /* 밖 줄 빼기 */
    제.그림.forEach((tr, i) => { if(i < a || i >= b){ tr.remove(); 제.그림.delete(i); } });
    /* 새 줄 넣기 — 위쪽(a..옛 첫 줄) · 아래쪽 */
    const 없 = []; for(let i = a; i < b; i++) if(!제.그림.has(i)) 없.push(i);
    const 새 = 없.length ? 칸만들기(없.map(i => 제.글[i])) : [];
    없.forEach((i, j) => { const tr = 새[j]; let 뒤 = null; for(let k = i + 1; k < b; k++){ const x = 제.그림.get(k); if(x){ 뒤 = x; break; } }
      몸.insertBefore(tr, 뒤 || 제.아래); 제.그림.set(i, tr); });
    제.a = a; 제.b = b;
    if(새.length && 제.살림) 제.살림(새, false);
    새.forEach((tr, j) => { const h = tr.getBoundingClientRect().height; if(h > 0) 제.높[없[j]] = h; });
    const 앞2 = 앞합(제); 높이줌(제.위, 앞2[a]); 높이줌(제.아래, 앞2[n] - 앞2[b]);
    if(새.length) 제.그림후.forEach(f => { try{ f(); }catch(e){} });
  }
  function 고침(제, h){
    const t = document.createElement('template'); t.innerHTML = h; const 새표 = t.content.firstElementChild;
    if(!새표 || 새표.tagName !== 'TABLE' || !새표.tHead || !새표.tBodies[0]) return false;
    const 새줄 = [...새표.tBodies[0].rows];
    if(새표.tHead.outerHTML !== 제.머리글 || 새줄.length !== 제.글.length) return false;
    const 바뀐 = []; let 수 = 0;
    새줄.forEach((tr, i) => { const s = tr.outerHTML; if(s === 제.글[i]) return; 수++; 제.글[i] = s; const 옛 = 제.그림.get(i); if(옛){ 옛.replaceWith(tr); 제.그림.set(i, tr); 바뀐.push(tr); } });
    if(바뀐.length && 제.살림) 제.살림(바뀐, false);
    return { 바뀐, 수 };
  }
  /* 넣기 — 쪽의 「속.innerHTML = '<div class=표통>'+h+'</div>'」 + 줄만고침 자리 */
  function 넣기(속, h, 옵){ 옵 = 옵 || {};
    const 옛통 = 속.querySelector(':scope>.표통'), 옛 = 옛통 && 옛통.__보이는줄;
    if(옵.고침 && 옛 && 옛통.dataset.본 === String(옵.본)){
      const 결 = 고침(옛, h);
      if(결){ if(결.수){ 옛.판++; 창(옛); 옛.그림후.forEach(f => { try{ f(); }catch(e){} }); } return 결.수 ? '고침' : '같음'; }
    }
    if(옛) 지금들.delete(옛);
    속.innerHTML = '<div class="표통">' + h + '</div>';
    const 통 = 속.querySelector(':scope>.표통'); 통.dataset.본 = 옵.본 == null ? '' : String(옵.본);
    const 제 = 만들기(통); if(제) 제.살림 = 옵.살림 || null;
    return '새로';
  }
  let 틀 = 0;
  const 모두창 = () => { if(틀) return; 틀 = requestAnimationFrame(() => { 틀 = 0; 지금들.forEach(제 => 창(제)); }); };
  window.addEventListener('resize', 모두창);
  document.addEventListener('scroll', e => { if(e.target && e.target.classList && e.target.classList.contains('표통')) return; 지금들.forEach(제 => 창(제)); }, { capture:true, passive:true });   /* .wrap(폰) 밀기 */
  window.보이는줄 = { 넣기, 판:1 };
})();
