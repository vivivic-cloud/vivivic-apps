/* 업체단품고름.js — 새로 올린 업체별단품 줄의 부속명 · 합판코드 고름 → 품번 · 합판코드(한 벌)
   쓰는 쪽 = 품목등록test서버용 · 영림원품목등록 품목등록업로드(기존). 셈·목록·저장을 고칠 땐 이 파일만 고치고 두 쪽 ?v= 를 같이 올린다.
   v1(12-10): 품목등록test서버용 v1.12.0 의 등약 · 고름셈 · 고름쓰기 · 목록을 그대로 옮김 + 다른 부속명이 같은 품번이 되면 둘 다 빈칸 + 품번이 바뀌면 영림원품목등록 손 값을 새 품번으로 옮김
   자료: 발주역입력_영림원품목등록 / 품목등록업로드_n 줄 v[품번] · v[합판코드](품번 만들기용 코드 — 영림원 자재 코드 아님) · _업체별단품고름 { 원:{행}, 고름:{행:{부, 합, 번(빈칸이 되기 전 품번), 손(그때 손 값)}} }
   쓰는 법: const 고 = 업체단품고름.만들기({ 칸:()=>칸, 조각:()=>창고 줄 그대로의 조각들, 잠김:제품=>까닭, 앞:async()=>{}, 바뀜:()=>{}, 알림:글=>{}, 새번:제품=>바뀐 제품 품번 }); 고.구독(); */
(function(){
  const 자리 = ['artifacts','vivivic-4b7ef','public','data','발주역입력_영림원품목등록'], 손자리 = ['artifacts','vivivic-4b7ef','public','data','발주역입력_영림원품목등록_입력'];
  const 시트 = '품목등록업로드', 이름꼴 = s => String(s).replace(/\//g, '／'), 글 = v => String(v ?? '').trim();
  const 끝색 = c => { const t = String(c || '').split('_').pop(); return c ? (t === 'wta' ? 'wt' : t) : ''; };
  function 만들기(쪽){
    const 상 = { 원:{}, 고름:{}, 원부:[] }; let 줄서기 = Promise.resolve();
    const I = k => 쪽.칸().indexOf(k), 트 = (r, k) => { const i = I(k); return i < 0 ? '' : 글(r.v[i]); }, 줄들 = () => [].concat(...쪽.조각().filter(Boolean)), 모 = r => 트(r, '모품목(상위 품번)');
    function 구독(){ const { doc, onSnapshot } = window.fbRead; let 끊기 = [];
      onSnapshot(doc(window.db, ...자리, '_시트목록'), m => { 끊기.forEach(f => f()); 끊기 = [];
        const s = ((m.exists() && m.data().시트들) || []).find(x => x.이름 === '원부자재'), 조 = new Array((s && s.조각) || 0).fill(null);
        for(let k = 0; k < 조.length; k++) 끊기.push(onSnapshot(doc(window.db, ...자리, `원부자재_${k+1}`), d => { 조[k] = (d.exists() && d.data().줄) || []; if(조.every(Boolean)) 상.원부 = [].concat(...조).map(r => ({ 번:글(r.v[1]), 명:글(r.v[0]) })).filter(x => /^(pb|md)_/.test(x.번)); }, () => {})); }, () => {});
      onSnapshot(doc(window.db, ...자리, '_업체별단품고름'), d => { const x = d.exists() ? d.data() : {}; 상.원 = x.원 || {}; 상.고름 = x.고름 || {}; 쪽.바뀜(); }, () => {}); }
    function 등약(){ const 셈 = new Map();
      for(const r of 줄들()){ if(상.원[r.행] || 트(r, '품목자산분류') !== '반제품') continue; const 번 = 트(r, '품번'), n = 글(r.v[0]), g = 번.match(/-([A-Za-z0-9]+)_[A-Za-z0-9]+$/), j = n.lastIndexOf('_'); if(!g || j < 0) continue;
        const 명 = n.slice(j + 1), m = 셈.get(명) || 셈.set(명, new Map()).get(명); m.set(g[1], (m.get(g[1]) || 0) + 1); }
      const o = new Map(); for(const [명, m] of 셈) o.set(명, [...m].sort((a, c) => c[1] - a[1])[0][0]); return o; }
    function 고름셈(m, 고새, 합들){ const 모든 = 줄들(), 제 = 모든.find(r => 트(r, '품목자산분류') === '제품' && 트(r, '품번') === m), 줄 = 모든.filter(r => 상.원[r.행] && 트(r, '품목자산분류') !== '제품' && 모(r) === m), 약표 = 등약();
      const x = 줄.map(r => { const o = 상.원[r.행], g = 고새[r.행] || {}; return { r, 합:g.합 || (합들 && 합들.has(r.행) ? 합들.get(r.행) : 트(r, '합판코드')), 부:g.부 || o.부, 약:g.부 ? (약표.get(g.부) || '') : o.약 }; });
      const 수 = {}; x.forEach(y => { if(y.부) 수[y.부] = (수[y.부] || 0) + 1; });
      const 명 = 제 ? 트(제, '품명').replace(/\([^)]*\)/g, '') : ''; let pc = ([['내추럴오크','no'],['발리오크','bo'],['화이트','wt']].find(([w]) => 명.includes(w)) || [])[1] || '';
      if(!pc){ const t = new Map(); let 합수 = 0; x.forEach(y => { if(y.합){ 합수++; const c = 끝색(y.합); t.set(c, (t.get(c) || 0) + 1); } }); if(합수 && 합수 * 2 >= x.length){ let 큰 = 0; for(const [c, n] of t) if(n > 큰){ 큰 = n; pc = c; } } }
      const o = {}; x.forEach(y => { const 꼬 = 끝색(y.합); o[y.r.행] = { 번:pc && y.부 && y.약 && 꼬 && 수[y.부] === 1 ? `${m}_${pc}-${y.약}_${꼬}` : '', 합:y.합, 부:y.부 }; });
      const 번수 = {}; Object.values(o).forEach(y => { if(y.번) 번수[y.번] = (번수[y.번] || 0) + 1; }); Object.values(o).forEach(y => { if(번수[y.번] > 1) y.번 = ''; });   /* 다른 부속명이 같은 약이면 같은 품번 — 한 줄이 사라지지 않게 둘 다 빈칸 */
      return o; }
    const 드롭 = (r, k) => { const o = 상.원[r.행]; return !!o && !쪽.잠김(모(r)) && (k === '부' ? !o.부 || !!o.겹 : !!o.합없음); };
    const 지금 = (행, k) => (상.고름[행] || {})[k] || '';
    function 목록(행, k){ if(k === '부') return [...등약().keys()].sort((a, c) => a.localeCompare(c, 'ko')).map(v => [v, v]);
      const o = 상.원[행] || {}, 같 = o.판 ? 상.원부.filter(x => x.번.startsWith(o.판 + '_')) : []; return (같.length ? 같 : 상.원부).map(x => [x.번, x.명 + ' · ' + x.번]); }
    /* 품번이 바뀐 줄 [{전, 후}] 의 영림원품목등록 손 값(_입력/{제품} · _공통)을 새 품번으로 — 옛 품번 값은 안 지움 · 남의 값은 안 따라옴 */
    async function 손값옮김(m, 목, 쓸고){ if(!목.length) return; const { doc, getDoc, setDoc } = window.fbRead, 짝 = new Map(목.filter(x => x.전 && x.후 && x.전 !== x.후).map(x => [x.전, x.후]));
      const 공자 = doc(window.db, ...손자리, '_공통'), 제자 = doc(window.db, ...손자리, 이름꼴((쪽.새번 && 쪽.새번(m)) || m)), [a, b] = await Promise.all([getDoc(공자), getDoc(제자)]);
      const 공 = (a.exists() && a.data().값) || {}, 제 = (b.exists() && b.data().값) || {}, 새제 = {}, 새공 = {};
      for(const { 행, 전, 후, 빔 } of 목){ const 값 = 빔 ? (상.고름[행] || {}).손 || {} : Object.assign({}, 공[전], 제[전]);
        if(!후){ 쓸고[행] = Object.assign({}, 쓸고[행], { 번:전, 손:값 }); continue; }   /* 품번이 빈칸이 됨 = 손 값을 고름에 맡겨 둠(다른 줄이 그 품번을 써도 안 잃음) */
        const 줄 = {}; for(const k of Object.keys(제[후] || {})) 줄[k] = '';   /* 그 품번에 남은 다른 줄 값은 안 따라옴 */
        Object.assign(줄, 값); if(Object.keys(줄).length) 새제[후] = 줄; }
      for(const [전, 후] of 짝){ const g = 공['#품목기본번@' + 전]; if(g) 새공['#품목기본번@' + 후] = g;
        for(const [k, v] of Object.entries(공['#고정바꿈'] || {})) if(v && k.endsWith('@' + 전)) (새공['#고정바꿈'] ||= {})[k.slice(0, -전.length) + 후] = v; }
      for(const [k, v] of Object.entries(공['#공통'] || {})){ if(!k.startsWith('줄@')) continue; const 새 = String(v || '').split('|').map(q => 짝.get(q.trim()) || q).join('|'); if(새 !== String(v || '')) (새공['#공통'] ||= {})[k] = 새; }
      const 때 = new Date().toISOString();
      if(Object.keys(새제).length) await setDoc(제자, { 값:새제, 고친때:때 }, { merge:true });
      if(Object.keys(새공).length) await setDoc(공자, { 값:새공, 고친때:때 }, { merge:true }); }
    async function 쓴다(목){ const { doc, getDoc, setDoc } = window.fbRead; if(쪽.앞) await 쪽.앞();
      const 할 = new Map(), 고새 = Object.assign({}, 상.고름), 바뀐 = new Set();
      for(const { 행, k, v } of 목){ const r = 줄들().find(x => x.행 === +행); if(!r || !v || !드롭(r, k)) continue; const m = 모(r); 할.set(m, true); 고새[행] = Object.assign({}, 고새[행], { [k]:v }); 바뀐.add(String(행)); }
      if(!할.size) return;
      const n = 쪽.조각().length, 문 = []; for(let i = 0; i < n; i++){ const 곳 = doc(window.db, ...자리, `${시트}_${i+1}`), d = await getDoc(곳); 문.push({ 곳, 들:(d.exists() && d.data().줄) || [], 바:false }); }   /* 창고 지금 값에서 셈 */
      const pi = I('품번'), hi = I('합판코드'), 합들 = new Map(); for(const z of 문) for(const r of z.들) 합들.set(r.행, 글(r.v[hi]));
      const 쓸고 = {}; 바뀐.forEach(h => { 쓸고[h] = 고새[h]; });
      for(const m of 할.keys()){ const 결 = 고름셈(m, 고새, 합들), 옮 = [];
        for(const z of 문) for(const r of z.들){ const o = 결[r.행]; if(!o) continue; const 번 = o.번 || null, 합 = o.합 || null, 옛 = 글(r.v[pi]), 기억 = (상.고름[r.행] || {}).번 || '';
          if((r.v[pi] ?? null) === 번 && (r.v[hi] ?? null) === 합) continue;
          if(옛 !== o.번) 옮.push({ 행:r.행, 전:옛 || 기억, 후:o.번, 빔:!옛 });
          r.v[pi] = 번; r.v[hi] = 합; z.바 = true; }
        await 손값옮김(m, 옮, 쓸고); }
      for(const z of 문) if(z.바) await setDoc(z.곳, { 줄:z.들 }, { merge:true });
      await setDoc(doc(window.db, ...자리, '_업체별단품고름'), { 고름:쓸고, 고친때:new Date().toISOString() }, { merge:true }); }
    const 쓰기 = 목 => (줄서기 = 줄서기.then(() => 쓴다(목)).then(() => 쪽.알림(''), er => 쪽.알림('저장하지 못했습니다 — 새로고침 뒤 다시 해 보십시오 ' + ((er && (er.code || er.message)) || ''))));   /* 앞 고름이 끝난 뒤 다음 */
    return { 상, 구독, 등약, 고름셈, 드롭, 지금, 목록, 쓰기 };
  }
  window.업체단품고름 = { 만들기 };
})();
