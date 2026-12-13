/* 발주역입력 / 단품자동.js — 로앤·이룸 출고내역 제품명 「단품 추가」 자동 선택(한 벌, 두 쪽 같이)
   v1(12-13, 로앤 v1.12.0 · 이룸산업 v1.10.0): 사장님(그대로) 「업체별단품명과 연결된 테스트서버용의 품명의 부속 사이즈를 확인하여 부속명과 사이즈 일치시 로앤이룸출고명세의 제품명에 선택되게 해주세요」
     · 「유사사이즈 는 선택목록에 최상단에 나타나제품명을 선택할 수 있게 해주세요」 · 「같은 부속명·사이즈가 똑같은 제품이 여럿이면 - 네 모두 선택되게 해주세요」
     · 「사람이 이미 고른 칸은 - 제품명을 추가할 수 있습니다. 사람이 고른것을 유지하고 추가해 주세요」
   셈(제품명 p 하나 = 그 제품명의 9달 모든 줄):
     ① 줄마다 출고업체 → 업체별 단품명 거래처(업체단품.맞춤) · 품목명(첫 사이즈 앞) → 손 확정 부속명(창고 {부속자리}/_전체 부속[품목명], 나뉘면 부속[품목명\t위]·[\t아래])
        — 자동 품목명(부속명통일 자동)은 안 씀(단품에서 나오는 값이라 돌고 돎) · 손 확정 없는 줄은 안 봄. 사이즈 = 품목 글자 첫 숫자*숫자.
     ② 그 거래처 단품마다 테스트서버용 제품(품번 = 단품코드, 대소문자 무시) 아래 품번 있는 반제품 줄의 부속명(품명 마지막 「_」 뒤 — 부속명통일 자동·영림원품목등록 공모꼬리와 같은 자리)·규격.
     ③ (부속명, 사이즈) 짝마다: 부속명 같음 + 규격 두 수가 차례까지 똑같음 = 「같음」 · 부속명 같음 + ±2mm(돌린 것 포함, 같음 아님) = 「비슷」.
     ④ v2(12-13, 로앤 v1.12.1 · 이룸산업 v1.10.1): 자동 = 그 제품명의 그 거래처 확정 짝(부속명·사이즈)이 **모두** 그 단품 부속과 「같음」인 단품(여럿이면 모두). 한 짝이라도 비슷·다름이면 자동 아님.
        — 사장님 「야 이건 사이즈가 다른데 상판사이즈가 다른데 어재 이러니」: v1(맞는 짝이 가장 많은 단품, 같은 수면 모두)은 로앤 「킨포크 하부장/28T(W)」 확정 짝 2개(상판 1200*400 · 800*400) 중 하나만 맞는 단품 16개가 1:1 동점으로 15개 자동이 됨.
     ④(v1, 지난 규칙) 자동 = 맞는 짝(같음 + 비슷)이 가장 많은 단품 중 그 짝이 모두 「같음」인 단품(같은 수면 모두).
        — 줄마다 붙이면 공통 부속(선반·뒷판 등) 하나로 다른 제품이 무더기로 붙음(12-13 로앤 522개) → 제품 단위로 셈.
        — 「같음」 수만 보면 1mm 다른 진짜 제품을 두고 다른 제품이 붙음(예 이룸 토리5단(GIV): tor_5d 비슷 5 · 킨포5단 같음 3) → 비슷도 같이 셈, 그런 줄은 목록 맨 위에만.
        사람이 고른 단품·사람이 뺀 단품(뺀단품들)은 자동에 안 넣음.
     ⑤ 추천(「단품 추가」 목록 맨 위) = 같음이나 비슷 짝이 하나라도 있는 단품 — 맞는 짝 수 · 같음 수 많은 차례.
   저장 = 창고 {연결자리}/{제품명} 문서의 `자동단품들:[{단품코드,단품명}]` · `자동때` — 사람 칸 `단품들`·`단품코드`·`단품명` 은 안 건드림. 뺀 것 = `뺀단품들:[코드]`(쪽이 씀).
     자료가 다 온 뒤(테스트서버용·손 확정·9달·업체별 단품명·연결) 바뀐 문서만 writeBatch 한 번. 영림원품목등록 보링 찾기(로앤)는 단품들 ∪ 자동단품들 을 봄.
   쓰는 법: const 자단 = 단품자동.만들기({ 부속자리, 연결자리, 줄들:()=>null|[[p, 품목명, 사이즈글, 업체문서]], 연결:()=>{p:{단품들,자동들,뺀들}}, 문이름, 다시 })
     자단.듣기(db, fb) · 자단.셈(p) → {자동:[{코드,이름,말}], 추천:[{코드,이름,말}]} | null · 자단.바뀜() (줄들·연결·업체별이 바뀌면) */
(function(){
  const 테자리 = ['artifacts','vivivic-4b7ef','public','data','발주역입력_영림원품목등록'];
  const 꼬리 = n => { n = String(n || ''); const i = n.lastIndexOf('_'); return i >= 0 ? n.slice(i+1).trim() : ''; };
  const 두수 = s => { const m = String(s ?? '').match(/(\d+(?:\.\d+)?)\s*\*\s*(\d+(?:\.\d+)?)/); return m ? [+m[1], +m[2]] : null; };
  const 사차 = (a, b) => Math.min(Math.max(Math.abs(a[0]-b[0]), Math.abs(a[1]-b[1])), Math.max(Math.abs(a[1]-b[0]), Math.abs(a[0]-b[1])));
  function 만들기(o){
    let 테 = null, 부 = null, db = null, fb = null, 표 = null, 예약 = 0, 쓰는중 = false;
    function 테셈(칸, 줄){
      const I = k => 칸.indexOf(k), 트 = (r, k) => { const i = I(k); return i < 0 ? '' : String(r.v[i] ?? '').trim(); };
      const 아래 = new Map(), 번제 = new Map();
      for(const r of 줄) if(트(r, '품목자산분류') === '제품' && 트(r, '품번')) 번제.set(트(r, '품번').toLowerCase(), 트(r, '품명'));
      for(const r of 줄){ if(트(r, '품목자산분류') !== '반제품' || !트(r, '품번')) continue;
        const b = 꼬리(트(r, '품명')), 규 = 두수(트(r, '규격')); if(!b || !규) continue;
        const m = 트(r, '모품목(상위 품번)').toLowerCase(); (아래.get(m) || 아래.set(m, []).get(m)).push({ 부:b, 규, 규글:트(r, '규격') }); }
      테 = { 아래, 번제 }; 바뀜();
    }
    function 듣기(d, f){ db = d; fb = f; let 끊 = [];
      f.onSnapshot(f.doc(d, ...테자리, '_시트목록'), m => {
        const s = ((m.exists() && m.data().시트들) || []).find(x => x.이름 === '품목등록업로드');
        끊.forEach(g => g()); 끊 = []; if(!s) return;
        const 칸 = s.칸 || [], 조 = new Array(s.조각 || 1).fill(null);
        for(let k = 0; k < 조.length; k++) 끊.push(f.onSnapshot(f.doc(d, ...테자리, `품목등록업로드_${k+1}`), x => { 조[k] = (x.exists() && x.data().줄) || []; if(조.every(Boolean)) 테셈(칸, [].concat(...조)); }, () => {}));
      }, () => {});
      f.onSnapshot(f.doc(d, ...o.부속자리, '_전체'), s => { const x = (s.exists() && s.data()) || {};
        부 = { 분할:(x.분할 && typeof x.분할 === 'object') ? x.분할 : {}, 부속:(x.부속 && typeof x.부속 === 'object') ? x.부속 : {} }; 바뀜(); }, () => {});
    }
    const 부들 = m => { if(!부) return []; if(부.분할[m]){ return [부.부속[m + '\t위'], 부.부속[m + '\t아래']].filter(Boolean); } return 부.부속[m] ? [부.부속[m]] : []; };
    /* 표 = p → {자동, 추천} (자료가 다 왔을 때만) */
    function 만듦(){
      if(표) return 표;
      const 줄 = o.줄들(), 연 = o.연결(); if(!테 || !부 || !줄 || !연) return null;
      const 업들 = [...new Set(줄.map(x => x[3]).filter(Boolean))], 목 = {};
      for(const u of 업들){ const l = window.업체단품 && 업체단품.목록([u]); if(!l) return null; 목[u] = l; }
      const 짝 = new Map();   /* p → Map(열 → {b, 사, u}) */
      for(const [p, 품, 사글, u] of 줄){ if(!p || !u) continue; const 사 = 두수(사글); if(!사) continue;
        let g = 짝.get(p); if(!g) 짝.set(p, g = new Map());
        for(const b of 부들(품)) g.set(b + '\t' + 사[0] + '*' + 사[1] + '\t' + u, { b, 사, u, 품 }); }
      표 = new Map();
      for(const [p, g] of 짝){
        const e = 연[p] || {}, 사람 = new Set((e.단품들 || []).map(d => String(d.코드).toLowerCase())), 뺀 = new Set((e.뺀들 || []).map(c => String(c).toLowerCase()));
        const 후 = [];
        for(const u of new Set([...g.values()].map(x => x.u))) for(const d of 목[u]){
          const 하 = 테.아래.get(String(d.코드).toLowerCase()); if(!하) continue;
          const 같 = [], 비 = [], 다름 = []; let n = 0;
          for(const x of g.values()){ if(x.u !== u) continue; n++;
            const 같은 = 하.find(y => y.부 === x.b && y.규[0] === x.사[0] && y.규[1] === x.사[1]);
            if(같은){ 같.push(x.b + ' ' + x.사.join('*')); continue; }
            const 비슷 = 하.find(y => y.부 === x.b && 사차(y.규, x.사) <= 2);
            if(비슷) 비.push(x.b + ' ' + x.사.join('*') + ' ≈ ' + 비슷.규글); else 다름.push(x.b + ' ' + x.사.join('*')); }
          if(같.length || 비.length) 후.push({ 코드:d.코드, 이름:d.이름, 업체:d.업체, 같, 비, 다름, n, 다맞음: 같.length === n, 테명:테.번제.get(String(d.코드).toLowerCase()) || '' });
        }
        후.sort((a, b) => (b.같.length + b.비.length) - (a.같.length + a.비.length) || b.같.length - a.같.length || String(a.이름).localeCompare(String(b.이름), 'ko'));
        /* v2 자동 = 그 거래처 확정 짝이 모두 「같음」(한 짝이라도 비슷·다름 = 자동 아님, 목록 맨 위만) */
        const 말 = x => '테스트서버용 ' + (x.테명 || x.코드) + ' — 부속명·사이즈 같음 ' + x.같.length + '/' + x.n + (x.같.length ? '\n' + x.같.join('\n') : '') + (x.비.length ? '\n비슷 ' + x.비.length + '\n' + x.비.join('\n') : '') + (x.다름.length ? '\n다름 ' + x.다름.length + '\n' + x.다름.join('\n') : '');
        const 자동 = 후.filter(x => x.다맞음 && !사람.has(String(x.코드).toLowerCase()) && !뺀.has(String(x.코드).toLowerCase())).map(x => ({ 코드:x.코드, 이름:x.이름, 말:말(x) }));
        표.set(p, { 자동, 추천:후.map(x => ({ 코드:x.코드, 이름:x.이름, 업체:x.업체, 말:말(x), 자동:x.다맞음 })) });
      }
      return 표;
    }
    function 셈(p){ const t = 만듦(); return t ? (t.get(p) || { 자동:[], 추천:[] }) : null; }
    function 바뀜(){ 표 = null; clearTimeout(예약); 예약 = setTimeout(맞추기, 1500); if(o.다시) o.다시(); }
    /* 창고 자동단품들 = 셈 — 바뀐 문서만 한 번에 */
    async function 맞추기(){
      if(쓰는중 || !db || !fb || !fb.writeBatch) return;
      const t = 만듦(), 연 = o.연결(); if(!t || !연) return;
      const 쓸 = [];
      for(const p of new Set([...t.keys(), ...Object.keys(연)])){
        const 새 = (t.get(p) || { 자동:[] }).자동, 옛 = (연[p] && 연[p].자동들) || [];
        const 글 = l => l.map(d => String(d.코드)).sort().join('\n');
        if(글(새) === 글(옛)) continue;
        if(!t.has(p) && !옛.length) continue;
        쓸.push([p, 새]);
      }
      if(!쓸.length) return;
      쓰는중 = true;
      try{
        const 때 = new Date().toISOString();
        for(let i = 0; i < 쓸.length; i += 400){
          const b = fb.writeBatch(db);
          for(const [p, 새] of 쓸.slice(i, i + 400)) b.set(fb.doc(db, ...o.연결자리, o.문이름(p)), { 제품명:p, 자동단품들:새.map(d => ({ 단품코드:d.코드, 단품명:d.이름 })), 자동때:때 }, { merge:true });
          await b.commit();
        }
        if(o.띠) o.띠('');
      }catch(e){ if(o.띠) o.띠('자동 단품을 저장하지 못했습니다 ' + ((e && (e.code || e.message)) || '')); }
      쓰는중 = false;
    }
    return { 듣기, 셈, 바뀜, 맞추기, 읽음:() => !!(테 && 부) };
  }
  window.단품자동 = { 만들기 };
})();
