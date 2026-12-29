/* 명세등록.js v1 (12-27) — 거래명세 표 줄에 커서를 잠깐 머무르면 그 줄에 이어진 제품·부속의 입력폼 등록 상황을 작게 보임. 커서를 떼면 사라짐.
   사장님 「모든 명세서에 입력폼등록완료 관련 상황을 이와같이 간단하게 정리해서 넣어줘 차후 발주역입력시 이를 참고하여 발주 넣을 수 있게」 · 「커서 머무르면 살짝 나타나게 해줘 표가 어지러워지니까」
   값 = 머무른 때 입력폼 문서(erp_items · erp_itemflows · erp_itemwcs)에서 그 제품 것만 읽음(저장 없음 · 쪽을 열 때 읽는 것 없음). 금액 없음. 이름이 비슷하다고 짐작해 잇지 않음 — 연결이 없으면 「연결 안 됨」.
   부속 = 입력폼 반제품 품명 「제품명_부속」 · 「제품명-색_부속」. 담당자자료.js v2(입력폼 로그인 창고)를 먼저 불러야 함.
   쓰는 법: 명세등록.달기(속, { 업체:'로앤디자인'|() => 이름, 행:tr => ({ 제품:[{코드,이름}], 부속:[부속명], 번:[품번], 제품만, 사:사이즈 글(없으면 줄 글자에서) }) | null })   null = 안 보임(합계 줄)
     명세등록.읽기(행, 업체) → 보이는 글(발주역입력에서 같은 셈을 쓸 때) */
(function(g){
  const 트 = v => String(v ?? '').trim(), 소 = v => 트(v).toLowerCase(), 끝 = n => 트(n).slice(트(n).lastIndexOf('_') + 1);
  const 크기 = s => [...트(s).matchAll(/(\d+(?:\.\d+)?)\s*[*xX×]\s*(\d+(?:\.\d+)?)/g)].map(m => [+m[1], +m[2]].sort((a, b) => a - b));
  const 맞음 = (규, 들) => { const [a] = 크기(규); return !!a && 들.some(b => Math.abs(a[0] - b[0]) <= 2 && Math.abs(a[1] - b[1]) <= 2); };
  const 부속인가 = (제, 명) => 명.startsWith(제) && /^(-[^_]*)?_[^_]+$/.test(명.slice(제.length));

  /* 품 = {품목, 흐름, 워:[…]} → 한 줄 글. 업체의 공정이 있으면 그 공정만(같은 공정을 다른 업체도 하면 함께), 없으면 등록된 업체 모두 + 「(업체 아님)」 */
  function 상황(품, 업체){
    if(!품.품목) return '등록 전';
    const 다 = [품.품목, 품.흐름, ...품.워].filter(Boolean), 상 = 다.every(d => d.status === '완료') ? '등록완료' : 다.some(d => d.status === '오류') ? '등록 오류' : '등록 대기';
    const 내 = new Set(품.워.filter(w => w.wc === 업체).map(w => w.proc)), 볼 = 내.size ? 품.워.filter(w => 내.has(w.proc)) : 품.워, 업 = new Map();
    for(const w of [...볼].sort((a, b) => a.seq - b.seq)) 업.set(w.wc, [...(업.get(w.wc) || []), w.proc]);
    const 공 = [...업].map(([w, p]) => p.join('·') + ' ' + w).join(', ');
    return [상, 품.흐름 && 품.흐름.flow, 공 && 공 + (내.size || !업체 ? '' : ` (${업체} 아님)`)].filter(Boolean).join(' · ');
  }
  function 묶기(들){   /* 들 = [[이름, 상황]] — 같은 상황은 한데 */
    const m = new Map(); for(const [이, 상] of 들){ if(!m.has(상)) m.set(상, new Set()); m.get(상).add(이); }
    return [...m].map(([상, 이]) => { const a = [...이]; return [...a.slice(0, 4), ...(a.length > 4 ? [`외 ${a.length - 4}개`] : []), 상].join('\n'); }).join('\n\n');
  }
  /* 제품마다 {이름, 품목, 부속:[품목…]} + 줄 → 볼 것 [{이름, 품목|null}] */
  function 고르기(행, 제들, 사글){
    if(행.제품만) return 제들.map(z => ({ 이름:z.이름, 품목:z.품목 }));
    const 이름들 = [...new Set((행.부속 || []).map(트).filter(Boolean))], 사 = 크기(사글), 밖 = [];
    if(!이름들.length) return 제들.map(z => ({ 이름:z.이름, 품목:z.품목, 못:true }));
    for(const 부 of 이름들){
      let 든 = 제들.flatMap(z => z.부속.filter(d => 끝(d.name) === 부).map(d => ({ 이름:z.이름 + ' - ' + 부, 품목:d })));
      const 꼭 = 든.filter(x => 맞음(x.품목.spec, 사)); if(꼭.length) 든 = 꼭;
      const 전 = 제들.filter(z => !z.품목 || !든.length).map(z => ({ 이름:z.이름 + ' - ' + 부, 품목:null, 없음:!!z.품목 }));
      밖.push(...든, ...전);
    }
    return 밖;
  }

  const 기억 = new Map(), 오래 = 5 * 60e3;
  const 한번 = (k, f) => { const x = 기억.get(k); if(x && Date.now() - x.때 < 오래) return x.값; const 값 = f(); 기억.set(k, { 때:Date.now(), 값 }); 값.catch(() => 기억.delete(k)); return 값; };
  const 질의 = async (칸, ...조) => { const x = await g.담당자자료.창고(); if(!x) throw new Error('로그인'); const { F, fs } = x; return (await F.getDocs(F.query(F.collection(fs, 칸), ...조.map(c => F.where(...c))))).docs.map(d => d.data()); };
  const 코드들 = c => [...new Set([트(c), 소(c)])].slice(0, 30);
  const 품목 = c => 한번('품\t' + 소(c), async () => (await 질의('erp_items', ['code', 'in', 코드들(c)]))[0] || null);
  const 제품 = z => 한번('제\t' + 소(z.코드), async () => { const d = await 품목(z.코드); if(!d) return { 이름:z.이름 || z.코드, 품목:null, 부속:[] };
    return { 이름:d.name, 품목:d, 부속:(await 질의('erp_items', ['name', '>=', d.name], ['name', '<', d.name + '\uf8ff'])).filter(x => x.asset === '반제품' && 부속인가(d.name, x.name)) }; });
  const 공정 = c => 한번('공\t' + c, async () => { const [흐, 워] = await Promise.all(['erp_itemflows', 'erp_itemwcs'].map(칸 => 질의(칸, ['code', '==', c]))); return { 흐름:흐[0] || null, 워 }; });
  async function 읽기(행, 업체, 사글){
    let 볼 = [];
    if((행.번 || []).length) 볼 = await Promise.all(행.번.map(async c => { const d = await 품목(c), n = d ? d.name : 트(c), i = n.lastIndexOf('_'); return { 이름:i > 0 ? n.slice(0, i) + ' - ' + n.slice(i + 1) : n, 품목:d }; }));
    else { if(!(행.제품 || []).length) return '연결 안 됨'; 볼 = 고르기(행, await Promise.all(행.제품.map(제품)), 사글); }
    return 묶기(await Promise.all(볼.map(async x => [x.이름, x.없음 ? '입력폼 이 제품에 이 부속명 없음' : x.못 ? (x.품목 ? 상황({ 품목:x.품목, 워:[] }) : '등록 전') + ' · 부속 연결 안 됨' : 상황(x.품목 ? { 품목:x.품목, ...(await 공정(x.품목.code)) } : {}, 업체)])));
  }

  function 달기(속, o){
    const 풍 = document.createElement('div'); 풍.className = '명세등록';
    풍.style.cssText = 'position:fixed;z-index:40;max-width:460px;padding:3px 7px;background:#FFFFF0;color:#1A1A19;border:1px solid #A3A39F;border-radius:3px;box-shadow:0 2px 6px rgba(0,0,0,.18);font:12px/1.45 -apple-system,"Apple SD Gothic Neo",sans-serif;white-space:pre-wrap;pointer-events:none;display:none';
    document.body.appendChild(풍);
    let 줄 = null, 틀 = 0, x = 0, 번 = 0;
    const 숨김 = () => { 번++; clearTimeout(틀); 풍.style.display = 'none'; };
    const 막힘 = () => [...document.querySelectorAll('.vpd,.단창,dialog[open]')].some(e => e.offsetWidth) || (document.activeElement && 줄 && 줄.contains(document.activeElement) && document.activeElement.matches('input,select,textarea,[contenteditable]'));
    async function 보임(){
      const tr = 줄, 내 = 번; if(!tr || !tr.isConnected || 막힘()) return; const 행 = o.행(tr); if(!행) return;
      let 글; try{ 글 = await 읽기(행, typeof o.업체 === 'function' ? o.업체() : o.업체, 행.사 ?? tr.textContent); }catch(e){ 글 = e.message === '로그인' ? '입력폼 로그인 필요' : '입력폼을 읽지 못함'; }
      if(내 !== 번 || !tr.isConnected || 막힘()) return;
      풍.textContent = 글; 풍.style.display = 'block';
      const r = tr.getBoundingClientRect(), 머 = tr.closest('table').tHead, 위 = 머 ? Math.max(4, 머.getBoundingClientRect().bottom) : 4, 말 = [...document.querySelectorAll('.칸말')].find(e => e.offsetWidth), h = 풍.offsetHeight;
      let t = r.top - h - 4; if(t < 위) t = Math.max(r.bottom + 4, 말 ? 말.getBoundingClientRect().bottom + 4 : 0);   /* 줄 위 — 표 머리·찾기 칸을 가리면 줄 아래 */
      풍.style.top = Math.max(4, Math.min(t, innerHeight - h - 4)) + 'px'; 풍.style.left = Math.max(4, Math.min(x + 12, innerWidth - 풍.offsetWidth - 4)) + 'px';
    }
    속.addEventListener('mouseover', e => { const tr = e.target.closest('tbody tr'); x = e.clientX; if(tr === 줄) return; 숨김(); 줄 = tr; if(tr) 틀 = setTimeout(보임, 500); });
    속.addEventListener('mousemove', e => { x = e.clientX; });
    속.addEventListener('mouseleave', () => { 숨김(); 줄 = null; });
    for(const n of ['mousedown', 'keydown', 'wheel', 'scroll']) document.addEventListener(n, 숨김, { capture:true, passive:true });
  }
  /* 화면에 보이는 부속명(부속명통일.js 칸) */
  const 부속글 = tr => [...tr.querySelectorAll('.속명:not(.빈):not(.없음),.속손,.속자동')].map(e => 트(e.textContent)).filter(t => t && t !== '▾').flatMap(t => t.split(' · '));
  g.명세등록 = { 달기, 읽기, 부속글, 상황, 묶기, 고르기, 부속인가 };
})(typeof window === 'undefined' ? globalThis : window);
