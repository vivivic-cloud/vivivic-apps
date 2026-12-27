/* 다른명세줄.js v3 (12-27) — v3: 그외가공 「작업 종류」 가 사이즈가 아니면(「가공」 …) 사이즈 칸이 아니라 품목 뒤에.
   다른명세줄.js v2 (12-27) — v2: 에이엠티 그외가공 줄(단가가 있는 에이엠티 명세 · 완제품이라 규격이 아니라 제품으로 맞춤 — 찾기 의 든).
   다른명세줄.js v1 (12-27) — 로앤·이룸 말고 다른 가공업체 명세(에이엠티 재단 · 조혼 · 코티 · 경기 · 진아 · 다성 · 현진)를 같은 꼴 줄로 폄. 규격 팝업(다른명세.html)만 씀 · 읽기만.
   줄 = { 업체, 제, 품, 사들:[[가로,세로]…], 사글, 수, 단, 날 }. 사이즈 글이 없는 줄은 뺌. 명세에 적힌 글자만 씀(없는 제품명은 빈칸). */
(function(){
  'use strict';
  const 트 = v => String(v ?? '').trim(), 수 = v => { const t = 트(v).replace(/[,\s]/g, '').replace(/[개장매]$/, ''); return /^-?\d+(\.\d+)?$/.test(t) ? +t : null; };
  const 사식 = /(\d+(?:\.\d+)?)\s*[*xX×]\s*(\d+(?:\.\d+)?)/g, 사들 = s => [...String(s ?? '').matchAll(사식)].map(m => [+m[1], +m[2]]);
  const 맞 = ([a, b], [c, d]) => { const 안 = (x, y) => Math.abs(x - y) <= 2 + 1e-9; return (안(a, c) && 안(b, d)) || (안(a, d) && 안(b, c)); };   /* 로앤·이룸 규맞 과 같은 기준 */
  const 넣 = (o, z) => { if(z.사들.length) o.push(z); };
  function 재단(d){   /* 합친 칸(g 가 윗줄과 같음) = 윗줄 값 */
    const I = k => (d.칸 || []).indexOf(k), o = [], 칸 = { 제:I('제품명'), 품:I('품목'), 사:I('사이즈'), 수:I('재단수량'), 날:I('재단일') }; let 앞 = null, 앞값 = {};
    for(const r of d.줄 || []){ const v = {}; for(const k in 칸){ const i = 칸[k]; v[k] = i < 0 ? '' : 앞 && k !== '수' && r.g && 앞.g && r.g[i] != null && r.g[i] === 앞.g[i] ? 앞값[k] : 트(r.v[i]); }
      앞 = r; 앞값 = v; 넣(o, { 업체:'에이엠티', 쪽:'재단', 제:v.제, 품:v.품, 사들:사들(v.사), 사글:v.사, 수:수(v.수), 단:null, 날:트(d.달) }); }
    return o; }
  function 가공(d){   /* 그외가공 = 완제품 한 줄(부속 사이즈 없음) */
    const I = k => (d.칸 || []).indexOf(k), 종 = r => 트(r.v[I('작업 종류')]).replace(/^-$/, '');
    return (d.줄 || []).map(r => ({ 업체:'에이엠티', 쪽:'에이엠티', 제:트(r.v[I('제품명')]), 품:사들(종(r)).length ? '그외가공' : ('그외가공 ' + 종(r)).trim(), 사들:[], 사글:사들(종(r)).length ? 종(r) : '', 수:수(r.v[I('수량')]), 단:수(r.v[I('단가')]), 날:트(d.달) })); }
  function 출고(d, 업체){   /* 조혼(사이즈가 제품명 안) · 코티(규격 칸) */
    const I = k => (d.칸 || []).indexOf(k), n = I('제품명'), o = [];
    for(const r of d.줄 || []){ const v = r.v || r, 글 = 트(v[n]), 규 = 트(v[I('규격')]), 사 = 사들(글 + ' ' + 규), 표 = 글.match(/^-\s*([^-]+?)\s*-\s*/); 넣(o, { 업체, 제:표 ? 글.slice(표[0].length) : 글, 품:표 ? 표[1] : '', 사들:사, 사글:규, 수:수(v[I('수량')]), 단:수(v[I('단가')]), 날:트(d.달) }); }
    return o; }
  /* 명세서 문서(서류 → 줄 {품목, 규격, 수량, 단가}) */
  function 명세서(d, 업체){
    const o = [], 경기 = 업체 === '경기산업';
    for(const s of d.서류 || []){ let 제 = '', 뒤 = '';
      for(const z of s.줄 || []){ let 품 = 트(z.품목); const 규 = 트(z.규격), 날 = 트(s.날짜) || 트(d.월);
        if(경기){   /* 손 명세: 제품명 줄 아래 사이즈 줄 · 「371×〃」 = 윗줄 세로와 같음 · 수량 = 규격의 「N개」(수량 칸은 재단 셈이라 안 씀) */
          if(뒤) 품 = 품.replace(/([*xX×]\s*)〃/, '$1' + 뒤); const 사 = 사들(품 + ' ' + 규);
          if(!사.length){ if(품 && !/〃|재단|^엣지/.test(품)) 제 = 품; continue; }
          뒤 = String(사[사.length - 1][1]); const 개 = [...규.matchAll(/(\d[\d,]*)\s*개/g)].map(m => 수(m[1]));
          넣(o, { 업체, 제, 품:[품.replace(사식, '').replace(/〃/g, '').trim(), 규.split('·')[0].replace(사식, '').trim()].filter(Boolean).join(' '), 사들:사, 사글:사.map(x => x.join('*')).join(' · '), 수:개.length ? 개.reduce((a, b) => a + b, 0) : null, 단:null, 날 }); continue; }
        const 사 = 사들(품 + ' ' + 규); 넣(o, { 업체, 제:품.replace(사식, '').replace(/\(\s*\)/g, '').trim(), 품:'', 사들:사, 사글:사.map(x => x.join('*')).join(' · '), 수:수(z.수량), 단:수(z.단가), 날 }); } }
    return o; }
  const 거래명세 = (d, 업체) => { const o = []; for(const r of d.줄 || []) 넣(o, { 업체, 제:트(r.품목), 품:'', 사들:사들(r.사이즈), 사글:트(r.사이즈), 수:수(r.수량), 단:수(r.단가), 날:트(r.일자) }); return o; };
  /* 규격에 맞는 줄 → 업체·제품명·품목·사이즈가 같으면 한 줄(수량 합 · 단가 = 가장 많은 값) · 그외가공 줄 = 든(제품명) 이 참일 때 */
  function 찾기(줄들, 규격, 든){
    const 규 = 사들(규격)[0], m = new Map(); if(!규) return [];
    for(const z of 줄들){ const 완 = z.쪽 === '에이엠티', 사 = 완 ? null : z.사들.find(x => 맞(x, 규)); if(완 ? !든 || !든(z.제) : !사) continue; const 글 = 완 ? z.사글 : 사.join('*'), k = [z.업체, z.제, z.품, 글].join('\t');
      const g = m.get(k) || m.set(k, { 업체:z.업체, 쪽:z.쪽, 제:z.제, 품:z.품, 사:글, 수:null, 단들:new Map(), 날들:new Set(), n:0 }).get(k); g.n++; if(z.수 != null) g.수 = (g.수 || 0) + z.수; if(z.단 != null) g.단들.set(z.단, (g.단들.get(z.단) || 0) + 1); if(z.날) g.날들.add(z.날); }
    return [...m.values()]; }
  globalThis.다른명세줄 = { 재단, 가공, 출고, 명세서, 거래명세, 찾기, 사들 };
})();
