/* v39(01-01): 사용자 「…열기만 해도 저장될 수 있습니다. 고쳐」 — 쪽을 여는 것만으로 자동 단품을 저장하지 않음. 넣을 것이 있으면 제목 밑 「눌러서 저장」(shared/맞춤단추.js) — 누르거나 사람이 단품을 고른 뒤(손댐)는 전과 같음. 셈·고르는 규칙 그대로.
   v38(12-27): 합판코드 고르기 = 자재매칭 짝(전 목록·전 차례) + 나머지 등록완료 보드자재 모두(보드자재) — 사장님 「합판코드선택에 등록완료된 보드자재가 모두 안나타 나는거 같은데 … 이조건+ 품목명에 pb,md 등이 들어있으면 모두 나타나게 해줘」. 전엔 테스트서버용 합판코드와 자재매칭으로 이어진 자재만 나왔음.
   v37(12-27): 섞임 = 고른 단품들을 합쳐도 못 덮는 사이즈가 있을 때만(전: 단품 하나가 모두 가져야 함) — 사장님 「두가지 제품의 두가지 부속을 한명세에 넣은거 같아」: 사이즈마다 제 단품 부속명을 회색으로.
   v36(12-27): 판칸·색칸(p, 품, 사들, 묶) — 묶 = 참이면 누계에서 합친 줄(누계묶음.js) → 만들기({…, 묶원:(p, 품) => Map(사이즈 → [[제품명, 품목명]…])}) 의 원래 줄 값을 모두 보고, 고르면 모두에 씀.
   v35(12-27): 만들기({…, 줄셈:(p, 품, 사) => 부통.줄셈}) 를 주면 합판 따름이 보는 부속명 = 화면에 보이는 부속명(부속따름.js 로 따른 것까지). 안 주면 전과 같음.
   v34(12-23): 섞임(제품명, 품목명) — 사장님 「이게 왜 자동들옥되는건데 자동등록 오류를 풀어」 · 「여기는 테스트 서버용 부속명만 온다니까」: 한 제품명·품목명 줄에 사이즈가 여럿인데 고른 단품 하나가 그 사이즈를 모두(±2mm·돌림) 갖고 있지 않으면(다른 제품이 섞인 줄) 부속명을 저절로 붙이지 않음(부속명통일 v17 `자동끔` · 합판 따름이 보는 이름도 같음). 9달 줄을 다 읽기 전 = 거짓.
   v33(12-23): 부속이름들() = 테스트서버용 반제품(품번 있는 줄) 부속명 — 부속명통일 v15 목록이 씀. 셈 그대로.
   v32(12-23): 사장님 「이룸 명세서 합판코드가 같은 속성에 전염이 안되는데?」 · 「로앤/이룸/에이엠티 다그래」 — 빈 합판코드 = 같은 제품·같은 부속 줄에서 사람이 고른 값을 회색으로 따름(판따름 · 화면만, 창고 안 씀 · 이 쪽 값만).
   v31(12-23): 모두(p, 사들) = 목록 + 나머지 업체별 단품명 단품 — 「단품 추가」 칸에 글을 쳤을 때만(목록 셈은 그대로).
   v30(12-18): 짝줄들() 내보냄(부속명통일 v14 짝 줄 찾기) — 셈 그대로.
   발주역입력 / 단품자동.js v29 (12-16) — 로앤·이룸 출고내역의 단품 자동·선택목록·합판코드 칸(두 쪽 같은 코드). 지난 규칙(v1~v28) = 깃 기록.
   사장님 12-15 「다시 처음부터 모든 논리를 정한다는 생각으로」 — 방향은 명세 줄 → 단품 → 부속명 하나. 여기서는 부속명·분할·합판을 보지 않는다(보면 단품 ↔ 부속명이 서로를 바꾸며 돈다).
   · 사람 단품(단품들) = 이 파일이 절대 안 건드림(빼거나 옮기는 검사 없음).
   · 자동 단품 = 사람 단품도 자동 단품도 없는 제품명만: 한 쪽(로앤 또는 이룸) 그 제품명 줄의 사이즈가 모두 똑같이(차례까지) 있는, 같은 거래처 단품이 딱 하나일 때. 두 쪽 답이 다르면 안 넣음.
     저장 = 두 쪽 {제품명} 문서 `자동단품:{단품코드,단품명}` · 한 번 넣으면 고정(자료가 바뀌어도 안 바꿈 — 안 맞게 되면 쪽이 주황) · 사람이 뺀 것(뺀단품들)은 다시 안 넣음.
   · 선택목록 = 업체별 단품명 중 품목등록test서버용에 품번·부속 사이즈가 있는 단품 − 조혼생산제품정보 제품 · 그 줄 사이즈 ±2mm(돌림) 부속이 있는 것만 · 그 제품명 사이즈가 많이 맞는 차례.
     조혼생산제품 = `_입력.단품` 에 고른 코드 + 그 시트 이름 앞 낱말(그로잉핏·카비·뮤트·비르케 …)이 단품명에 든 것.
   · 합판코드 = 사람 값(열쇠 = 제품명⇥품목명⇥사이즈 · 출고합판 · 빈 글자 = 사람이 비움) → 없으면 따름(판따름, 저장 안 함) · 다른 쪽으로 안 감. 고르기 창 차례만 고른 단품 색을 봄.
     따름은 단품·부속명을 읽기만 한다 — 합판을 단품·부속명 셈에 넣지 마라(돌고 돎).
   쓰는 법: 자단 = 단품자동.만들기({ 짝달자리, 연결자리, 짝연결자리, 합판자리, 문이름, 연결:() => 제품명→{단품들,자동들,뺀들}|null, 줄들:() => [[제품명, 품목명, 사이즈 글, 거래처 이름]]|null, 띠, 다시, 다시그림, 단:제품명→보이는 단품들, 부속값:() => 부통.값() })
     자단.듣기(db, fb) · 자단.바뀜() · 자단.부속들([단품…]) → [{부,규,규글,판}] · 자단.목록(p, 사들) → [{코드,이름,업체,말}]|null · 자단.안맞음(p, 코드) · 자단.판칸(p, 품, 사들) · 자단.색칸(p, 품, 사들) */
(function(){
  const 자료 = ['artifacts','vivivic-4b7ef','public','data'], 테자리 = [...자료, '발주역입력_영림원품목등록'], 입자리 = [...자료, '발주역입력_영림원품목등록_입력'], 조자리 = [...자료, '발주역입력_조혼생산제품정보'];
  const 꼬리 = n => { n = String(n || ''); const i = n.lastIndexOf('_'); return i >= 0 ? n.slice(i+1).trim() : ''; };
  const 두수 = s => 출고줄.두수(s), 소 = c => String(c).toLowerCase();
  const 두께 = c => { const m = String(c || '').match(/^(?:pb|md)_(\d+)_/i); return m ? (m[1] === '27' ? '2.7' : m[1]) : ''; };
  const 글 = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;' })[c]);
  if(!document.getElementById('단품자동합판')){ const st = document.createElement('style'); st.id = '단품자동합판';
    st.textContent = 'span.합판{display:block;box-sizing:border-box;min-width:90px;height:18px;margin:2px 0 1px;padding:0 5px;font:inherit;font-size:11px;line-height:16px;border:1px dashed #C7C7C3;border-radius:4px;background-color:var(--vg-bg);color:var(--vg-muted);cursor:pointer;white-space:nowrap}span.합판.on{border-style:solid;color:#1565c0;font-weight:700}span.합판.없음{background-color:#FFF1E0}td.합판색.따름{color:var(--vg-muted)}span.합판 i{font-style:normal;font-weight:400;font-size:9px;margin-left:3px;color:var(--vg-muted)}';
    document.head.appendChild(st); }
  /* 영림원품목등록.js 시트짝표.합판코드 사본(v2.263.0) — 자재매칭 저장 짝이 없을 때의 기본 */
  const 기본짝 = { pb_18_ld_wt:'PB18T_201', pb_18_od_wta:'pb-18-or-wto', pb_18_ld_bo:'PB18T_BO', pb_18_rd_bo:'pb-18-ra-boc', pb_18_ld_iv:'pb-18LPM-giv', pb_18_ld_no:'PB18T_NO',
    pb_12_mo_be:'pb-12-oc-beoc', pb_28_ld_wt:'PB28T_201', pb_28_ld_no:'PB28T_NO', md_27_rd_wt:'md-2.7-ra-wtc', md_27_rd_bo:'md-2.7-ra-boc', md_27_rd_iv:'md-2.7-ra-ivc', md_27_rd_be:'md-2.7-ra-bec' };
  const 같음 = (a, b) => a[0] === b[0] && a[1] === b[1];
  const 비슷 = (a, b) => Math.min(Math.max(Math.abs(a[0]-b[0]), Math.abs(a[1]-b[1])), Math.max(Math.abs(a[1]-b[0]), Math.abs(a[0]-b[1]))) <= 2;
  /* v38 보드자재 = 재공품이 아니고(품번 PbW82-… 같은 우연 막음) 품번이 pb·md 로 시작하거나, 엣지·시트가 아니면서 분류가 pb·md·현진가공이거나 품명에 보드 글자(PB·MD·MDF·LPB·LMD·LPM·합판·보드, 「(M2.7(E0))」·「(P15(E0))」 꼴) */
  const 보드글 = /(^|[^a-z])(pb|md|mdf|lpb|lmd|lpm)(?![a-z])|(^|[^a-z0-9])[pm]\s*\d+(\.\d+)?\s*\(?e0|합판|보드|파티클/i;
  const 보드자재 = m => { const 큰 = String(m.big || '').toLowerCase(), 명 = String(m.name || '');
    if(큰 === '재공품') return false; if(/^(pb|md)/i.test(m.code)) return true;
    if(큰 === 'ed' || 큰 === '시트지' || /^(ed|tr|sh)[-_]/i.test(m.code) || /엣지/.test(명 + (m.sm || ''))) return false;
    return 큰 === 'pb' || 큰 === 'md' || 큰 === '현진가공' || 보드글.test(명); };
  /* v32 합판코드 따름 — 합 = {열쇠:값}, 정(p, 품, 사) → {단:[코드], 이름:[보이는 부속명], 빈:부속명 없음} → 열쇠마다 { v, 손 } | { v, 근:[따른 열쇠] } | { 갈:[[값, 열쇠]] } | {}
     같은 제품 = 제품명 글자 같음 또는 단품 겹침 · 같은 부속 = 보이는 부속명 겹침(한쪽이라도 부속명이 없으면 품목명 같음도). 사람이 고른 줄만 따르고(따른 줄을 또 따르지 않음), 값이 갈리면 비워 둠. */
  function 판따름(합, 정){
    const 봄 = k => { const [p, 품, 사] = k.split('\t'); return { p, 품, ...정(p, 품, 사) }; }, 기 = new Map();
    const 원 = Object.keys(합).filter(k => 합[k]).map(k => ({ k, ...봄(k) }));
    return k => { if(합[k] != null) return { v:합[k], 손:true }; if(!원.length) return {}; if(기.has(k)) return 기.get(k);
      const x = 봄(k), 맞 = 원.filter(y => (y.p === x.p || y.단.some(c => x.단.includes(c))) && (y.이름.some(n => x.이름.includes(n)) || ((x.빈 || y.빈) && y.품 === x.품))), 값 = new Set(맞.map(y => 합[y.k]));
      const r = !값.size ? {} : 값.size > 1 ? { 갈:맞.map(y => [합[y.k], y.k]) } : { v:합[맞[0].k], 근:맞.map(y => y.k) }; 기.set(k, r); return r; };
  }
  function 만들기(o){
    let 짝줄 = null, 테 = null, 매 = null, 합 = null, 조시 = null, 조입 = null, 기억 = {}, db = null, fb = null, 예약 = 0, 쓰는중 = false, 칸예약 = 0;
    function 바뀜(){ 기억 = {}; clearTimeout(예약); 예약 = setTimeout(맞추기, 1500); if(o.다시) o.다시(); 칸다시(); }
    function 테셈(칸, 줄){
      const I = k => 칸.indexOf(k), 트 = (r, k) => { const i = I(k); return i < 0 ? '' : String(r.v[i] ?? '').trim(); };
      const 아래 = new Map(), 번제 = new Map(), 판수 = new Map(), 이름 = new Set();
      for(const r of 줄) if(트(r, '품목자산분류') === '제품' && 트(r, '품번')) 번제.set(소(트(r, '품번')), 트(r, '품명'));
      for(const r of 줄){ if(트(r, '품목자산분류') !== '반제품') continue;
        const 판 = 트(r, '합판코드'); if(판 && !r.조혼) 판수.set(판, (판수.get(판) || 0) + 1);   /* 자재매칭 목록과 같은 줄 */
        if(!트(r, '품번')) continue;
        const b = 꼬리(트(r, '품명')), 규 = 두수(트(r, '규격')); if(b) 이름.add(b); if(!b || !규) continue;
        const m = 소(트(r, '모품목(상위 품번)')); (아래.get(m) || 아래.set(m, []).get(m)).push({ 부:b, 규, 규글:트(r, '규격'), 판 }); }
      테 = { 아래, 번제, 이름들:[...이름].sort((a, b) => a.localeCompare(b, 'ko')), 판들:[...판수].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0])).map(x => x[0]) }; 바뀜(); if(o.다시그림) o.다시그림();
    }
    function 듣기(d, f){ db = d; fb = f; let 끊 = [];
      f.onSnapshot(f.collection(d, ...o.짝달자리), q => {   /* 다른 쪽(로앤↔이룸) 9달 줄 — 단품은 두 쪽이 같이 씀 */
        const 새 = [];
        q.docs.forEach(x => { if(x.id.startsWith('_')) return; const v = x.data() || {}, 칸 = v.칸 || [], pi = 칸.indexOf('제품명'), qi = 칸.indexOf('품목'), ui = 칸.indexOf('출고업체명'); if(pi < 0 || qi < 0) return;
          for(const r of v.줄 || []){ const 업 = ui >= 0 ? 업체단품.맞춤(r.v[ui]) : null; 새.push([String(r.v[pi] ?? '').trim(), '', String(r.v[qi] ?? ''), 업 ? 업.이름 : '']); } });
        짝줄 = 새; 바뀜(); }, () => {});
      f.onSnapshot(f.doc(d, ...테자리, '_시트목록'), m => {
        const s = ((m.exists() && m.data().시트들) || []).find(x => x.이름 === '품목등록업로드');
        끊.forEach(g => g()); 끊 = []; if(!s) return;
        const 칸 = s.칸 || [], 조 = new Array(s.조각 || 1).fill(null);
        for(let k = 0; k < 조.length; k++) 끊.push(f.onSnapshot(f.doc(d, ...테자리, `품목등록업로드_${k+1}`), x => { 조[k] = (x.exists() && x.data().줄) || []; if(조.every(Boolean)) 테셈(칸, [].concat(...조)); }, () => {}));
      }, () => {});
      f.onSnapshot(f.doc(d, ...조자리, '_시트목록'), s => { 조시 = ((s.exists() && s.data().시트들) || []).flatMap(t => String(t).split(',')).map(t => t.trim().split(/\s+/)[0]).filter(Boolean); 바뀜(); }, () => {});
      f.onSnapshot(f.doc(d, ...조자리, '_입력'), s => { 조입 = new Set(Object.values((s.exists() && s.data().단품) || {}).flat().map(x => 소((x && x.코드) || ''))); 바뀜(); }, () => {});
      f.onSnapshot(f.doc(d, ...입자리, '_공통'), s => { const v = (s.exists() && s.data().값) || {}; 매 = (v['#자재매칭'] && typeof v['#자재매칭'] === 'object') ? v['#자재매칭'] : {}; 칸다시(); }, () => {});
      f.onSnapshot(f.doc(d, ...o.합판자리, '_전체'), s => { 합 = (s.exists() && s.data().출고합판) || {}; 따 = null; 칸다시(); }, () => {});
    }
    /* ── 단품 ── */
    const 부속들 = 단품들 => 테 ? 단품들.flatMap(d => 테.아래.get(소(d.코드)) || []) : [];
    function 고를것(){   /* 고를 수 있는 단품 전체 | null(아직 못 읽음) */
      if(기억.고를) return 기억.고를; if(!테 || !조시 || !조입) return null;
      const 목 = 업체단품.목록(업체단품.문서들()); if(!목) return null;
      return 기억.고를 = 목.filter(d => 테.번제.has(소(d.코드)) && 테.아래.has(소(d.코드)) && !조입.has(소(d.코드)) && !조시.some(w => d.이름.includes(w)));
    }
    function 제품줄(){   /* → [이 쪽, 다른 쪽] Map(제품명 → {사:[[w,d]…], 업:Set}) | null */
      if(기억.제) return 기억.제; const 나 = o.줄들(); if(!나 || !짝줄) return null;
      return 기억.제 = [나, 짝줄].map(줄 => { const 표 = new Map(), 본 = new Set();
        for(const [p, , 사글, 업] of 줄){ if(!p) continue; let g = 표.get(p); if(!g) 표.set(p, g = { 사:[], 업:new Set() }); if(업) g.업.add(업);
          const 사 = 두수(사글), k = p + '\t' + (사 || ''); if(사 && !본.has(k)){ 본.add(k); g.사.push(사); } }
        return 표; }); }
    const 다같음 = (g, 코드) => { const 하 = 테.아래.get(소(코드)) || []; return g.사.length > 0 && g.사.every(s => 하.some(y => 같음(y.규, s))); };
    function 하나(g){ if(!g || !g.사.length) return null; const 맞 = 고를것().filter(d => g.업.has(d.업체) && 다같음(g, d.코드)); return 맞.length === 1 ? 맞[0] : null; }
    function 정하기(p){ const [a, b] = 제품줄().map(t => 하나(t.get(p))); return a && b && 소(a.코드) !== 소(b.코드) ? null : a || b; }
    function 안맞음(p, 코드){ const 제 = 테 && 제품줄(); return !!제 && !제.some(t => t.has(p) && 다같음(t.get(p), 코드)); }
    function 목록(p, 사들){
      const 전 = 고를것(), 제 = 제품줄(); if(!전 || !제) return null;
      const 줄사 = (사들 || []).map(두수).filter(Boolean), 모사 = new Map(제.flatMap(t => (t.get(p) || { 사:[] }).사).map(s => [s.join('*'), s]));
      return 전.map(d => { const 하 = 테.아래.get(소(d.코드)); if(줄사.length && !하.some(y => 줄사.some(s => 비슷(y.규, s)))) return null;
        let 같 = 0, 비 = 0; for(const s of 모사.values()) if(하.some(y => 같음(y.규, s))) 같++; else if(하.some(y => 비슷(y.규, s))) 비++;
        return { ...d, 같, 비, 말:`사이즈 같음 ${같} · 2mm 안 ${비} / ${모사.size}` }; }).filter(Boolean)
        .sort((a, b) => (b.같 + b.비) - (a.같 + a.비) || b.같 - a.같 || a.이름.localeCompare(b.이름, 'ko'));
    }
    function 모두(p, 사들){   /* v31 검색 글을 쳤을 때 = 목록 + 나머지 업체별 단품명 단품 모두(까닭을 덧에) | null */
      const 목 = 목록(p, 사들); if(!목) return null;
      const 본 = new Set(목.map(d => 소(d.코드))), 줄사 = (사들 || []).map(두수).filter(Boolean);
      return 목.concat(업체단품.목록(업체단품.문서들()).filter(d => !본.has(소(d.코드))).map(d => { const 하 = 부속들([d]);
        return { ...d, 덧: !하.length ? '부속 사이즈 없음' : 줄사.length && !하.some(y => 줄사.some(s => 비슷(y.규, s))) ? '이 줄 사이즈와 다름' : '' }; }));
    }
    function 섞임(p, 품){   /* v34 이 쪽 9달 그 줄의 사이즈를 단품 하나가 모두 갖고 있지 않음 */
      if(!테) return false;
      if(!기억.품사){ const 줄 = o.줄들(); if(!줄) return false; const 표 = 기억.품사 = new Map();
        for(const [제, 명, 사글] of 줄){ const 사 = 두수(사글); if(!제 || !사) continue; const k = 제 + '\t' + 명, m = 표.get(k) || 표.set(k, new Map()).get(k); m.set(사.join('*'), 사); } }
      const 사들 = [...(기억.품사.get(p + '\t' + 품) || new Map()).values()]; if(사들.length < 2) return false;
      const 하 = 부속들(o.단(p)); return !사들.every(s => 하.some(y => 비슷(y.규, s)));   /* v37 */
    }
    async function 맞추기(){   /* 비어 있는 제품명만 한 번 채움 — 있는 값은 고치지도 지우지도 않음 */
      const 연 = o.연결(); if(쓰는중 || !db || !fb || !fb.writeBatch || !연 || !고를것() || !제품줄()) return;
      const 쓸 = [];
      for(const p of new Set(제품줄().flatMap(t => [...t.keys()]))){ const e = 연[p] || {}; if((e.단품들 || []).length || (e.자동들 || []).length) continue;
        const d = 정하기(p); if(d && !(e.뺀들 || []).some(c => 소(c) === 소(d.코드))) 쓸.push([p, d]); }
      const 단추 = window.맞춤단추; if(!쓸.length){ if(단추) 단추.빼기('자동단품'); return; }
      if(단추 && !단추.됨()){ 단추.두기('자동단품', '자동 단품 ' + 쓸.length + '개', 맞추기); return; } 쓰는중 = true;
      try{ const 자동때 = new Date().toISOString();
        for(let i = 0; i < 쓸.length; i += 200){ const b = fb.writeBatch(db);
          for(const [p, d] of 쓸.slice(i, i + 200)) for(const 자 of [o.연결자리, o.짝연결자리]) b.set(fb.doc(db, ...자, o.문이름(p)), { 제품명:p, 자동단품:{ 단품코드:d.코드, 단품명:d.이름 }, 자동때 }, { merge:true });
          await b.commit(); }
        if(단추) 단추.빼기('자동단품'); if(o.띠) o.띠('');
      }catch(e){ if(o.띠) o.띠('자동 단품을 저장하지 못했습니다 ' + ((e && (e.code || e.message)) || '')); }
      쓰는중 = false;
    }
    /* ── 합판코드 ── */
    const 색 = c => c && 매 ? String(매['색상구분@' + c] ?? '').trim() : '';
    const 짝 = c => { if(!c) return ''; if(매 && ('합판코드@' + c) in 매) return String(매['합판코드@' + c] ?? '').trim(); return 기본짝[c] || ''; };   /* 테스트서버용 코드 → 자재번호 */
    const 시코들 = n => 테 ? 테.판들.filter(c => 짝(c) === n) : [];
    let 따 = null;   /* 한 번 그리는 동안만 기억 — 단품·부속명이 바뀌면 다음 그림에서 새로 셈 */
    const 판정 = (p, 품, 사) => { const 단 = o.단(p), 셈 = o.줄셈 ? null : 출고줄.셈(o.부속값(), p, 품, 사, 부속들(단)), x = o.줄셈 ? o.줄셈(p, 품, 사) : 섞임(p, 품) ? 부속통일.자동비움(셈) : 셈, 나눈 = x.나 ? 부속통일.나눈이름(품) : [품];
      return { 단:단.map(d => 소(d.코드)), 이름:x.들.map((y, i) => String(y.v || 나눈[i]).trim()), 빈:x.들.every(y => !y.v) }; };
    const 원줄 = (p, 품, s, 묶) => { const 원 = 묶 && o.묶원 && o.묶원(p, 품); return (원 && 원.get(s)) || [[p, 품]]; };   /* v36 */
    const 줄판들 = (p, 품, 사들, 묶) => { if(!따){ 따 = 판따름(합 || {}, 판정); setTimeout(() => { 따 = null; }, 0); }
      return (사들 && 사들.length ? 사들 : ['']).flatMap(s => { const 들 = 원줄(p, 품, s, 묶).map(([q, m]) => 따(출고줄.열(q, m, s))), 손 = 들.filter(x => x.손 && x.v); return 손.length ? 손 : 들; }); };   /* 누계 한 줄에 사이즈가 여럿이면 값도 여럿일 수 있음 */
    const 값들 = 들 => [...new Set(들.map(x => x.v))].filter(Boolean), 따른 = 들 => !들.some(x => x.손 && x.v) && 들.some(x => x.근);
    const 줄말 = k => k.split('\t').filter(Boolean).join(' · '), 몇줄 = 말 => [...new Set(말)].slice(0, 5).concat(new Set(말).size > 5 ? ['외 ' + (new Set(말).size - 5) + '줄'] : []);
    const 따말 = 들 => { const 근 = 들.flatMap(x => x.근 || []), 갈 = 들.flatMap(x => x.갈 || []);
      return [...(근.length ? ['같은 제품·부속 줄을 따름(저장 안 함)', ...몇줄(근.map(줄말))] : []), ...(갈.length ? ['따를 값이 서로 달라 비워 둠', ...몇줄(갈.map(([v, k]) => v + ' ← ' + 줄말(k)))] : [])]; };
    const 색글 = 들 => [...new Set(들.flatMap(v => { const l = 시코들(v); return (l.length ? l : [v]).map(색); }).filter(Boolean))].join(' · ');
    const 판말 = v => { const 시 = 시코들(v); return v + (시.length ? '\n테스트서버용 ' + 시.join(', ') : '\n자재매칭 짝 없음') + '\n색상구분 ' + (색글([v]) || '빈칸') + ' · 자재두께 ' + (두께(시[0] || v) || '빈칸'); };
    const 속성 = (p, 품, 사들, 묶) => `${묶 ? 'data-묶="1" ' : ''}data-p="${글(p)}" data-q="${글(품)}" data-s="${글((사들 || []).join('|'))}"`;
    function 판칸(p, 품, 사들, 묶){
      const 셈 = 줄판들(p, 품, 사들, 묶), 들 = 값들(셈), 왜 = window.구매처 ? 들.map(v => 구매처.왜(v)).filter(Boolean) : [];   /* 완료 자재 아님 = 빨강 */
      return `<span class="합판${들.length ? (따른(셈) ? ' 따름' : ' on') : ''}${테 && 들.some(v => !시코들(v).length) ? ' 없음' : ''}${왜.length ? ' 등록아님' : ''}" tabindex="0" ${속성(p, 품, 사들, 묶)} title="${글([...왜, ...들.map(판말), ...따말(셈)].join('\n'))}">${글(들.join(' · '))}<i>▾</i></span>`; }
    const 색칸 = (p, 품, 사들, 묶) => { const 셈 = 줄판들(p, 품, 사들, 묶); return `<td class="합판색${따른(셈) ? ' 따름' : ''}" ${속성(p, 품, 사들, 묶)}>${글(색글(값들(셈)))}</td>`; };
    const 칸값 = el => [el.dataset.p, el.dataset.q, el.dataset.s.split('|'), !!el.dataset.묶];
    const 빈표 = '\u0000빈';
    function 판줄들(p, 사들){   /* 차례 = 고른 단품의 같은 사이즈 부속 합판 → 같은 색 18 → 같은 색 → 화이트 → 나머지 짝 → v38 짝 없는 보드자재(품번 차례) · 입력폼 자재등록 완료만(구매처) */
      if(!테) return []; const e = (o.연결() || {})[p] || {}, 부 = 부속들([...(e.단품들 || []), ...(e.자동들 || [])]).filter(y => 색(y.판)), 사 = 사들.map(두수).filter(Boolean);
      const 기 = 부.find(y => 사.some(s => 같음(y.규, s))) || 부[0], 점 = c => { const t = 두께(c) === '18' ? 0 : 1; return 기 && 색(c) === 색(기.판) ? (c === 기.판 ? 0 : 1 + t) : /wt/i.test(c) ? 3 + t : 5 + t; };
      const 번들 = [...new Set(테.판들.map((c, i) => [c, 점(c), i]).sort((a, b) => a[1] - b[1] || a[2] - b[2]).map(x => 짝(x[0])).filter(Boolean))], 구 = window.구매처;
      const 앞 = 구 ? 구.거름(번들) : [], 있 = new Set(앞.map(소)), 뒤 = ((구 && 구.자재들()) || []).filter(m => 보드자재(m) && !있.has(소(m.code))).map(m => m.code).sort((a, b) => 소(b).slice(0, 2).localeCompare(소(a).slice(0, 2)) || a.localeCompare(b, 'ko', { numeric:true }));
      return [{ v:빈표, 표:' ' }].concat([...앞, ...뒤].map(c => { const m = 구.자재(c); return 구.줄(c, { 글:m ? m.name : '', 찾:m ? [m.spec, m.sm] : [] }); })); }
    function 판열기(el){ if(!window.표입력 || !표입력.창) return; el.classList.add('열림'); const [p, 품, 사들, 묶] = 칸값(el);
      표입력.창(el, 판줄들(p, 사들), '로앤이룸:합판', v => { el.classList.remove('열림'); 판고름(p, 품, 사들, v === 빈표 ? '' : v, 묶); }); }
    async function 판고름(p, 품, 사들, c, 묶){
      if(!db || !fb) return; const 값 = Object.fromEntries(사들.flatMap(s => 원줄(p, 품, s, 묶).map(([q, m]) => [출고줄.열(q, m, s), c]))); 합 = { ...합, ...값 }; 따 = null; 칸다시();
      try{ await fb.setDoc(fb.doc(db, ...o.합판자리, '_전체'), { 출고합판:값, 고친때:new Date().toISOString() }, { merge:true }); if(o.띠) o.띠(''); }
      catch(e){ if(o.띠) o.띠('합판코드를 저장하지 못했습니다 ' + ((e && (e.code || e.message)) || '')); } }
    function 칸다시(){ cancelAnimationFrame(칸예약); 칸예약 = requestAnimationFrame(() => {
      const 창 = document.querySelector('.표입력창'), 열 = !!창 && 창.style.display === 'block';
      document.querySelectorAll('span.합판').forEach(el => { if(el.classList.contains('열림')){ if(열) return; el.classList.remove('열림'); } const t = document.createElement('div'); t.innerHTML = 판칸(...칸값(el)); if(!el.isEqualNode(t.firstChild)) el.replaceWith(t.firstChild); });
      document.querySelectorAll('td.합판색').forEach(td => { const 셈 = 줄판들(...칸값(td)); td.textContent = 색글(값들(셈)); td.classList.toggle('따름', 따른(셈)); }); }); }
    document.addEventListener('click', e => { const el = e.target.closest && e.target.closest('span.합판'); if(el) 판열기(el); });
    document.addEventListener('keydown', e => { const el = e.target.closest && e.target.closest('span.합판'); if(!el || !(e.key === 'Enter' || e.key === ' ' || (e.altKey && e.key === 'ArrowDown'))) return; e.preventDefault(); 판열기(el); });
    if(window.구매처) 구매처.듣기(칸다시);
    return { 듣기, 바뀜, 부속들, 섞임, 부속이름들: () => 테 ? 테.이름들 : [], 목록, 모두, 정하기, 안맞음, 맞추기, 판칸, 색칸, 칸다시, 짝줄들: () => 짝줄 };   /* v30 짝줄들 = 부속명통일 v14 따름 */
  }
  window.단품자동 = { 만들기, 판따름, 보드자재 };
})();
