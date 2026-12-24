/* 통일표.js v1 (12-24) — 표 통일: 외부 표 소스 Tabulator 6.7.1(MIT) 원본(../shared/tabulator/, 고치지 않음)을 부르는 얇은 껍데기
   사장님 「표를 다 통일하게」 · 「확인」(원부자재 표 하나만 먼저). 첫 쓰는 곳 = 영림원품목등록 「원부자재」(보기만).
   하는 일은 Tabulator 기본 기능 그대로: 칸 너비 끌기 · 칸 옮기기 · 머리 누름 정렬(오름 → 내림 → 원래) · 끌어 고르기 + Ctrl/⌘+C.
   너비·칸 차례 = 이 기기 기억(localStorage tabulator-{이름}-columns). 정렬은 기억 안 함.
   여기서 더한 것은 겉모양(지금 표와 같은 색·글자)·처음 너비 재기·빈칸 늘 아래 정렬뿐.
   쓰는 법: await 통일표.그리기(상자, { 이름, 칸:[{ 이름, 필, 영, 말 }], 줄:[[값…]…], 옛너비:이름 => px }) — 다시 부르면 줄만 갈아 끼움(민 자리·정렬 그대로).
     보이는 줄만 그리므로 화면 칸(td)을 세거나 칠하는 코드를 붙이지 말 것 — 줄 자료로 센다. */
(function(){
  if(window.통일표) return;
  const 여기 = document.currentScript.src, 판 = '?v=6.7.1', 자리 = new URL('../shared/tabulator/', 여기).href;
  const 꼴 = `
.통일표통{position:relative;overflow:hidden!important}
.통일표통>.tabulator{position:absolute;inset:0;border:1px solid #C7C7C3;background:#fff;font-size:11.5px;font-variant-numeric:tabular-nums}
.통일표통 .tabulator-header{border-bottom:1px solid #C7C7C3;background:#F4F4F2;color:#111110;font-weight:800}
.통일표통 .tabulator-header .tabulator-col{background:#F4F4F2;border-right:1px solid #D6D6D3}
.통일표통 .tabulator-header .tabulator-col.통영{background:#CDEB8B}
.통일표통 .tabulator-header .tabulator-col.통필{color:#e53935}
.통일표통 .tabulator-header .tabulator-col .tabulator-col-content{padding:3px 5px}
.통일표통 .tabulator-row,.통일표통 .tabulator-row.tabulator-row-even{background:#fff;color:#1A1A19;min-height:20px;border:0}
.통일표통 .tabulator-row .tabulator-cell{height:20px;padding:2px 5px;line-height:15px;border-right:1px solid #D6D6D3;border-bottom:1px solid #D6D6D3}
.통일표통 .tabulator-row .tabulator-cell.tabulator-frozen{background:#fff;font-weight:700;color:#111110}
.통일표통 .tabulator-row .tabulator-cell.tabulator-range-selected:not(.tabulator-range-only-cell-selected){background:#E8F1FD}
@media (max-width:600px){.통일표통 .tabulator-frozen{max-width:42vw}}
@media (max-width:600px),(max-height:600px){#속>.통일표통{flex:0 0 auto;height:calc(100vh - 16px);height:calc(100dvh - 16px)}}`;
  let 부름 = null;
  const 붙임 = (태, 속) => new Promise((됨, 못) => { const e = document.createElement(태); Object.assign(e, 속); e.onload = 됨; e.onerror = () => { e.remove(); 못(new Error('표 파일을 읽지 못함')); }; document.head.appendChild(e); });
  const 부르기 = () => 부름 || (부름 = Promise.all([붙임('link', { rel:'stylesheet', href:자리 + 'tabulator.min.css' + 판 }), window.Tabulator || 붙임('script', { src:자리 + 'tabulator.min.js' + 판 })])
    .then(() => { const s = document.createElement('style'); s.textContent = 꼴; document.head.appendChild(s); }).catch(e => { 부름 = null; throw e; }));
  const 글 = v => String(v ?? '').trim();
  const 견줌 = (a, b, _가, _나, _칸, 쪽) => { a = 글(a); b = 글(b); if(!a || !b) return a === b ? 0 : (!a ? 1 : -1) * (쪽 === 'desc' ? -1 : 1); return a.localeCompare(b, 'ko', { numeric:true }); };   /* 빈칸 = 늘 아래 */
  const 줄로 = 줄들 => 줄들.map((r, n) => { const o = { id:n }; r.forEach((v, i) => { o['c' + i] = v; }); return o; });
  function 너비재기(칸, 줄들, 글꼴){ const g = document.createElement('canvas').getContext('2d');
    return 칸.map((k, i) => { g.font = '800 11.5px ' + 글꼴; let w = g.measureText(k.이름).width + 44; g.font = (i ? '400' : '700') + ' 11.5px ' + 글꼴; for(const r of 줄들) w = Math.max(w, g.measureText(글(r[i])).width + 14); return Math.ceil(w); }); }
  let 지금 = null;   /* {상자, 이름, 표, 됨, 지문} */
  async function 그리기(상자, o){
    await 부르기();
    if(!상자.isConnected) return null;
    const 지문 = JSON.stringify(o.줄);
    if(지금 && 지금.상자 === 상자 && 지금.이름 === o.이름){ const 나 = 지금; await 나.됨; if(나.지문 !== 지문 && 지금 === 나){ 나.지문 = 지문; await 나.표.replaceData(줄로(o.줄)); } return 나.표; }
    if(지금){ const 옛 = 지금; 옛.됨.then(() => { try{ 옛.표.destroy(); }catch(e){} }); }
    const 담 = document.createElement('div'); 상자.replaceChildren(담);
    const 폭 = 너비재기(o.칸, o.줄, getComputedStyle(document.body).fontFamily), 폰 = matchMedia('(max-width:600px)').matches;
    const 표 = new window.Tabulator(담, { data:줄로(o.줄), height:'100%', rowHeight:20, placeholder:'줄 없음', layout:'fitData',
      movableColumns:true, headerSortTristate:true, selectableRange:1, clipboard:'copy', clipboardCopyStyled:false, clipboardCopyRowRange:'range', clipboardCopyConfig:{ columnHeaders:false, rowHeaders:false },
      persistence:{ columns:['width'] }, persistenceID:o.이름,
      columnDefaults:{ resizable:'header', minWidth:24, sorter:견줌 },
      columns:o.칸.map((k, i) => ({ title:k.이름, field:'c' + i, frozen:i === 0, width:(o.옛너비 && o.옛너비(k.이름)) || (i === 0 && 폰 ? Math.min(폭[i], Math.floor(innerWidth * .42)) : 폭[i]), cssClass:[k.영 ? '통영' : '', k.필 ? '통필' : ''].filter(Boolean).join(' '), headerTooltip:k.말 || false })) });
    const 나 = 지금 = { 상자, 이름:o.이름, 표, 지문, 됨:new Promise(r => 표.on('tableBuilt', r)) };
    await 나.됨; return 표; }
  /* 주소 바로가기 — 그 머리 칸이 보이게 민다 */
  async function 칸으로(이름){ if(!지금) return false; const 나 = 지금; await 나.됨; const c = 나.표.getColumns().find(x => x.getDefinition().title === 이름); if(!c) return false; await 나.표.scrollToColumn(c, 'middle', false).catch(() => {}); return true; }
  /* 주소 바로가기 — 머리 칸 값이 똑같은 첫 줄이 보이게 민다 → 그 줄 화면 칸(칸 이름이 없거나 못 찾으면 첫 칸) */
  async function 줄찾기(머리, 값, 칸이름){ if(!지금) return null; const 나 = 지금; await 나.됨; const 칸들 = 나.표.getColumns(), c = 칸들.find(x => x.getDefinition().title === 머리); if(!c) return null;
    const r = 나.표.getRows().find(x => 글(x.getData()[c.getField()]) === 값); if(!r) return null; 나.표.scrollToRow(r, 'center', false).catch(() => {});   /* 이미 보이면 이 약속은 끝나지 않음 → 안 기다림 */
    const k = 칸들.find(x => x.getDefinition().title === 칸이름) || 칸들[0]; if(k !== 칸들[0]) 나.표.scrollToColumn(k, 'middle', false).catch(() => {}); return r.getCell(k).getElement(); }
  window.통일표 = { 그리기, 칸으로, 줄찾기 };
})();
