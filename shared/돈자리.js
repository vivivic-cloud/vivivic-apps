/* 돈자리.js v1 (12-23) — 사장님 「벤더피아 로그인되고 입력폼에 승인된사람ㅁ만」 · 「다 닫아요」.
   금액이 든 창고 자료 = 담당자 전용 칸 erp_prices(저장소 규칙이 입력폼 승인된 로그인만 읽게 함). 쪽 코드는 옛 자리 이름을 그대로 쓰고, 여기서 자리만 바꿔 준다.
   ① 통째로 옮긴 문서 = 문서길(): 보드매입 · 명세서 · 영림원폼(거래처 · _가공품목_ · 거래명세) · 외주계약 조각 · 조혼 _가공단가 → erp_prices/{앞말}{문서 이름}
   ② 금액 칸만 나눈 문서 = 나눔길(): 영림원품목등록_입력/*(단가@ · 엣지단가@) · 조혼 _입력 · _보내기(가공단가) → 열린 자리엔 금액 칸만 없음, 읽을 때 합치고 쓸 때 가름
   쓰는 법(모듈 쪽): window.fbRead = 돈자리.씌움(FS, {…}) — FS = import * as · 시작 전 await 돈자리.고름(폼auth, 폼db) = 로그인했으면 window.db 도 입력폼 로그인 창고로.
   입력폼.js = 문서길·모음길 글자만 씀 · 파이썬 = 영림원외주입력/입력작업자/스크립트/돈자리.py(같은 표 — 고치면 둘 다). 시험 = shared/돈자리시험.mjs */
(function(g){
  const 뿌리 = 'artifacts/vivivic-4b7ef/public/data/', 칸 = 'erp_prices', 손 = '발주역입력_영림원품목등록_입력', 조 = '발주역입력_조혼생산제품정보';
  const 통째 = { '발주역입력_보드매입':'보드매입_', '발주역입력_명세서':'명세서_', '발주역입력_영림원품목등록_보내기/외주계약/제품':'외주계약_' };
  const 일부 = { '발주역입력_영림원폼':['영림원폼_', /^[^_]|^_가공품목_|거래명세/], [조]:['조혼생산_', /^_가공단가$|^_백업_/] };
  const 가르기 = p => { if(!String(p).startsWith(뿌리)) return null; const s = p.slice(뿌리.length).split('/'); return [s.slice(0, -1).join('/'), s[s.length - 1]]; };
  function 문서길(p){ const x = 가르기(p); if(!x) return p; const 앞 = 통째[x[0]] || (일부[x[0]] && 일부[x[0]][1].test(x[1]) ? 일부[x[0]][0] : ''); return 앞 ? 칸 + '/' + 앞 + x[1] : p; }
  function 나눔길(p){ const x = 가르기(p); return !x ? '' : x[0] === 손 ? 칸 + '/손값_' + x[1] : x[0] === 조 && (x[1] === '_입력' || x[1] === '_보내기') ? 칸 + '/조혼값_' + x[1] : ''; }
  /* 모음(컬렉션) → { 앞, 열린: 열린 자리도 같이 읽나, 나눔 } | null */
  function 모음길(p){ if(!String(p).startsWith(뿌리)) return null; const c = p.slice(뿌리.length); return 통째[c] ? { 앞:통째[c] } : c === 손 ? { 앞:'손값_', 열린:true, 나눔:true } : 일부[c] && c !== 조 ? { 앞:일부[c][0], 열린:true } : null; }

  const 맵 = x => !!x && typeof x === 'object' && Object.getPrototypeOf(x) === Object.prototype, 돈 = k => /^(엣지)?단가@|^가공단가(@|$)/.test(k);
  const 꼴 = v => JSON.stringify(v, (k, x) => 맵(x) ? Object.keys(x).sort().reduce((o, q) => (o[q] = x[q], o), {}) : x);
  function 합침(열, 덧){ if(!열) 열 = {}; if(!덧) return 열; const o = Object.assign({}, 열);
    if(덧.단가 && Array.isArray(열.줄)) o.줄 = 열.줄.map(r => r && 덧.단가[r.행] ? Object.assign({}, r, { 값:Object.assign({}, r.값, 덧.단가[r.행]) }) : r);
    if(덧.값){ o.값 = Object.assign({}, 열.값); for(const [p, v] of Object.entries(덧.값)) o.값[p] = Object.assign({}, o.값[p], v); }
    return o; }
  /* 쓸 자료 → [열린 자리에 쓸 것, 담당자 칸에 쓸 것 | null]. 빈 {} 를 merge 로 쓰면 있던 값이 지워지므로 갈라서 빈 칸은 뺀다 */
  function 가름(d){
    if(Array.isArray(d.줄)){ const 단가 = {}; const 줄 = d.줄.map(r => { if(!r || !맵(r.값) || !Object.keys(r.값).some(돈)) return r; const 값 = {}; for(const [k, v] of Object.entries(r.값)) if(돈(k)) (단가[r.행] = 단가[r.행] || {})[k] = v; else 값[k] = v; return Object.assign({}, r, { 값 }); });
      return [Object.assign({}, d, { 줄 }), { 단가 }]; }
    if(!맵(d.값)) return [d, null];
    const 열 = {}, 덧 = {};
    for(const [p, o] of Object.entries(d.값)){ if(!맵(o)){ 열[p] = o; 덧[p] = o; continue; }   /* 통째 지움(deleteField) = 두 자리 다 */
      const a = {}, b = {}; for(const [k, v] of Object.entries(o)) (돈(k) ? b : a)[k] = v;
      if(Object.keys(b).length) 덧[p] = b; if(Object.keys(a).length || !Object.keys(b).length) 열[p] = a; }
    const 새 = Object.assign({}, d, { 값:열 }); if(!Object.keys(열).length && Object.keys(d.값).length) delete 새.값;
    return [새, Object.keys(덧).length ? { 값:덧 } : null]; }

  const 권한글 = '저장 권한 없음 — 입력폼 「담당자 관리」에서 이 분의 「단가·계좌(담당자 전용)」 저장을 켜야 합니다';
  function 띠(){ if(!g.document || !document.body) return; let b = document.getElementById('돈자리띠'); if(!b){ b = document.createElement('div'); b.id = '돈자리띠'; b.setAttribute('role', 'alert'); b.style.cssText = 'position:fixed;left:0;right:0;bottom:0;z-index:2147483646;background:#c62828;color:#fff;font-size:15px;font-weight:700;padding:12px 16px;text-align:center;cursor:pointer'; b.addEventListener('click', () => b.remove()); document.body.appendChild(b); } b.textContent = '저장되지 않았습니다. ' + 권한글; }
  const 막혔나 = e => !!e && e.code === 'permission-denied', 권한말 = (e, 띄움) => { if(!막혔나(e)) return e; if(띄움) 띠(); return new Error(권한글); };

  function 씌움(FS, o){
    const 낸 = Object.assign({}, o), 최근 = new Map(), 본덧 = new Map();
    const 돈문서 = r => !!r && (String(r.path || '').startsWith(칸 + '/')), 범위 = (db, 앞) => FS.query(FS.collection(db, 칸), FS.where(FS.documentId(), '>=', 앞), FS.where(FS.documentId(), '<', 앞 + '\uf8ff'));
    const 창고냐 = x => !!x && !x.path && x.type !== 'collection' && x.type !== 'document';
    낸.doc = (db, ...s) => { const p = s.join('/'); if(!창고냐(db)) return FS.doc(db, ...s); const 새 = 문서길(p), r = FS.doc(db, 새), 나 = 나눔길(p); if(나) r.__나눔 = FS.doc(db, 나); return r; };
    낸.collection = (db, ...s) => { if(!창고냐(db)) return FS.collection(db, ...s); const p = s.join('/'), m = 모음길(p); if(!m) return FS.collection(db, ...s);
      const r = m.열린 ? FS.collection(db, p) : 범위(db, m.앞); r.__모 = Object.assign({ 길:p, 곁:m.열린 ? 범위(db, m.앞) : null }, m); return r; };
    const 한장 = (ref, a, b) => ({ id:ref.id, ref, exists:() => a.exists(), metadata:a.metadata, data:() => { if(!a.exists()) return undefined; const v = 합침(a.data(), b && b.exists() ? b.data() : null), 끝 = 최근.get(ref.path); return 끝 && 꼴(v) === 꼴(끝) ? JSON.parse(JSON.stringify(끝)) : v; } });   /* 방금 쓴 것과 같으면 쓴 칸 차례 그대로 — 글자로 견주는 쪽이 또 쓰지 않게 */
    const 이름뗀 = (d, 앞) => ({ id:d.id.slice(앞.length), ref:d.ref, metadata:d.metadata, exists:() => true, data:() => d.data() });
    const 묶음꼴 = (docs, 변, q) => ({ docs, size:docs.length, empty:!docs.length, forEach:f => docs.forEach(f), metadata:q.metadata, docChanges:() => 변 });
    const 모은 = (m, q, 곁, 변) => { if(!m.열린) return 묶음꼴(q.docs.map(d => 이름뗀(d, m.앞)), 변, q);
      const 덧 = new Map(((곁 && 곁.docs) || []).map(d => [d.id.slice(m.앞.length), d]));
      if(!m.나눔) return 묶음꼴(q.docs.filter(d => 문서길(m.길 + '/' + d.id) === m.길 + '/' + d.id).concat([...덧.values()].map(d => 이름뗀(d, m.앞))), 변, q);
      return 묶음꼴(q.docs.map(d => { const b = 덧.get(d.id); 덧.delete(d.id); return b ? 한장(d.ref, d, b) : d; }).concat([...덧.values()].map(d => 이름뗀(d, m.앞))), 변, q); };
    낸.getDoc = async ref => { if(!ref.__나눔) return FS.getDoc(ref); const [a, b] = await Promise.all([FS.getDoc(ref), FS.getDoc(ref.__나눔).catch(e => { if(막혔나(e)) return null; throw e; })]); return 한장(ref, a, b); };
    if(o.getDocs) 낸.getDocs = async q => { const m = q.__모; if(!m) return FS.getDocs(q); const [a, b] = await Promise.all([FS.getDocs(q), m.곁 ? FS.getDocs(m.곁).catch(e => { if(막혔나(e)) return null; throw e; }) : null]); return 모은(m, a, b, []); };
    /* 두 자리를 같이 들음 — 둘 다 온 뒤, 같은 저장에서 온 두 알림은 한 번으로 */
    const 둘듣기 = (갑, 을, 넘김, 못) => { let a, b, 틀 = 0, 변 = []; const 온 = () => { if(a === undefined || b === undefined || 틀) return; 틀 = setTimeout(() => { 틀 = 0; const v = 변; 변 = []; 넘김(a, b, v); }, 0); }, 모 = q => { if(q.docChanges) 변.push(...q.docChanges()); };
      const 끔 = [FS.onSnapshot(갑, q => { a = q; 모(q); 온(); }, 못), FS.onSnapshot(을, q => { b = q; 모(q); 온(); }, e => { if(막혔나(e)){ b = null; 온(); } else if(못) 못(e); })];
      return () => { 끔.forEach(f => f()); clearTimeout(틀); }; };
    낸.onSnapshot = (r, ...a) => { const i = typeof a[0] === 'function' ? 0 : 1, 넘 = a[i], 못 = a[i + 1], m = r.__모;
      if(r.__나눔) return 둘듣기(r, r.__나눔, (x, y) => { if(y && y.exists()) 본덧.set(r.path, y.data()); 넘(한장(r, x, y)); }, 못);
      if(!m) return FS.onSnapshot(r, ...a);
      return m.곁 ? 둘듣기(r, m.곁, (x, y, 변) => 넘(모은(m, x, y, 변)), 못) : FS.onSnapshot(r, q => 넘(모은(m, q, null, q.docChanges())), 못); };
    const 덧쓸까 = (ref, 덧, 옛) => !!덧 && !(덧.단가 && 꼴(덧.단가) === 꼴((옛 || {}).단가 || {}));   /* 금액이 안 바뀐 저장 = 금액 자리 안 씀(권한 없는 분도 다른 칸은 저장됨) */
    const 쓸 = (이름, 돈인) => async (ref, ...a) => { try{ return await FS[이름](ref, ...a); }catch(e){ throw 돈문서(ref) ? 권한말(e, true) : e; } };
    for(const n of ['updateDoc', 'deleteDoc']) if(o[n]) 낸[n] = 쓸(n);
    낸.setDoc = async (ref, d, 옵) => { if(!ref.__나눔) return 쓸('setDoc')(...(옵 ? [ref, d, 옵] : [ref, d]));
      const [열, 덧] = 가름(d), 벌 = r => 옵 ? [r, 옵] : [r], 쓴다 = 덧쓸까(ref, 덧, 본덧.get(ref.path)); if(!옵) 최근.set(ref.path, d);
      if(!쓴다) return FS.setDoc(ref, ...벌(열)); const b = FS.writeBatch(ref.firestore); b.set(ref, ...벌(열)); b.set(ref.__나눔, ...벌(덧)); try{ await b.commit(); if(덧.단가) 본덧.set(ref.path, 덧); }catch(e){ throw 권한말(e, true); } };
    if(o.runTransaction) 낸.runTransaction = async (db, 일, ...옵) => { let 돈씀 = false; try{ return await FS.runTransaction(db, t => { const 읽 = new Map(); return 일({
        get:async r => { if(!r.__나눔) return t.get(r); const [a, b] = await Promise.all([t.get(r), t.get(r.__나눔)]); 읽.set(r.path, b.exists() ? b.data() : null); return 한장(r, a, b); },
        set(r, d, 옵){ if(돈문서(r)) 돈씀 = true; if(!r.__나눔){ 옵 ? t.set(r, d, 옵) : t.set(r, d); return this; } const [열, 덧] = 가름(d); 옵 ? t.set(r, 열, 옵) : t.set(r, 열); if(덧쓸까(r, 덧, 읽.get(r.path))){ 돈씀 = true; 옵 ? t.set(r.__나눔, 덧, 옵) : t.set(r.__나눔, 덧); } return this; },
        update(r, ...a){ if(돈문서(r)) 돈씀 = true; t.update(r, ...a); return this; },
        delete(r){ if(돈문서(r)) 돈씀 = true; t.delete(r); return this; } }); }, ...옵); }catch(e){ throw 돈씀 ? 권한말(e, true) : e; } };
    return 낸; }

  /* 로그인했으면 window.db = 입력폼 로그인 창고(열린 자리도 같은 창고라 그대로 읽고 씀) · 연 뒤 로그인이 바뀌면 다시 엶 */
  async function 고름(auth, db){ await auth.authStateReady(); const 됨 = () => !!auth.currentUser && !auth.currentUser.isAnonymous, 처음 = 됨(); if(처음) g.db = db;
    if(!고름.함){ 고름.함 = true; auth.onAuthStateChanged(() => { if(됨() !== 처음) location.reload(); }); } }

  g.돈자리 = { 문서길, 나눔길, 모음길, 합침, 가름, 씌움, 고름, 권한글, 막혔나 };
})(typeof window === 'undefined' ? globalThis : window);
