/* 폼결과 — 영림원품목등록이 보낸 줄의 입력폼 등록 상태를 입력폼 문서(erp_*)에서 바로 셈(2026-11-28 사장님 「모든 부분에서 실제 완료 상황 좀 보게 만들어」).
   입력폼이 공개 보내기 문서에 써 주는 `결과`(yinResSync · iwResSync · mixResSync)와 같은 셈 — 입력폼 창이 안 열려 있어도 지금 상태.
     보내기 이름 → 컬렉션: 창고 warehouses · 워크센터등록 workcenters · 품목 items · BOM boms · 공정흐름 itemflows · 소요자재 itemmats · 외주계약 contracts · 워크센터 itemwcs
       = bd.출처 「영림원품목등록」 · bd.열쇠 같음 · 오류 아닌 것 먼저 → 늦게 만든 것 먼저(bdOld) 첫 문서 → {상태, 이유, 때}(bdResOf)
     재공품 = materials·classes 중 bd.출처·bd.거래처 「영림원품목등록」 · bd.단계 → {열쇠:{단계:{…}}}(mixResSync)
   로그인(입력폼 'erp-input' 앱) 없음·익명·읽기 못 함 = null → 쓰는 쪽은 공개 사본 결과를 그대로 씀.
   v3(11-28): window.폼로그인(입력폼 로그인 여부) · 폼결과.로그인() — 사장님 「로그인이 될 때까지 안 나오게 하면 되잖아」(로그인 없으면 쪽은 공개 사본 대신 빈 값).
   v7(2027-01-01): 읽기가 끊기면 3초부터 늘려(최대 1분) 다시 이음(전: 새로고침할 때까지 끊긴 채) · 폼결과.못() = 못 읽는 까닭(없으면 '').
   v5(11-30): 계약줄(거래처) — 외주계약 입력폼 계약 줄(조각 포함) · 영림원품목등록 외주계약 줄 단위 잠금.
   v4(11-29): window.작업쪽 = true(영림원품목등록_등록중) = 처음 받은 문서만 셈에 씀 · 뒤 변동은 받아만 둠(window.폼변동알림) · 폼결과.바뀜() · 새로받기() → 다름(목)·넣기(목) — 다른 쪽은 그대로.
   쓰는 법: <script src="../shared/폼결과.js?v=3"></script> · 폼결과.결과('품목') → {열쇠:{상태,이유,때}} | null · 폼결과.듣기(함수) · 폼결과.문서('BOM', 열쇠) → 그 결과의 입력폼 문서 | null */
(function(){
  if(window.폼결과) return;
  var V = 'https://www.gstatic.com/firebasejs/11.2.0/', SRC = '영림원품목등록';
  var 표 = { 창고:'erp_warehouses', 워크센터등록:'erp_workcenters', 품목:'erp_items', BOM:'erp_boms', 공정흐름:'erp_itemflows', 소요자재:'erp_itemmats', 외주계약:'erp_contracts', 워크센터:'erp_itemwcs' };
  var 재표 = ['erp_materials', 'erp_classes'];
  var ST = { '대기':'대기', '수정대기':'대기', '진행중':'진행중', '완료':'완료', '오류':'오류' };
  var 계조각 = null, 문서 = {}, 끄기 = [], 셈값 = null, 문서값 = null, 듣는이 = [], 됨 = false, 고정 = !!window.작업쪽, 최신 = {}, F = null, fs = null, 못왜 = '', 쉼 = 3000, 틀 = 0;
  function 고(v){ return v && typeof v === 'object' ? (Array.isArray(v) ? '[' + v.map(고).join(',') + ']' : '{' + Object.keys(v).sort().map(function(k){ return JSON.stringify(k) + ':' + 고(v[k]); }).join(',') + '}') : JSON.stringify(v); }
  function 글(목){ if(!목) return ''; if(목.__글 == null) Object.defineProperty(목, '__글', { value:목.map(고).sort().join('\n') }); return 목.__글; }   /* 목록마다 한 번 셈 */
  function 옛(a, b){ return ((a.status === '오류') - (b.status === '오류')) || (String(b.createdAt || '') < String(a.createdAt || '') ? -1 : 1); }
  function 결(d){ return { '상태':ST[d.status] || '대기', '이유':d.status === '오류' ? String(d.agentNote || '').slice(0, 300) : '', '때':String(d.doneAt || d.updatedAt || d.createdAt || '') }; }
  function 셈(){
    var 다 = Object.keys(표).concat(['재공품']).every(function(n){ return n === '재공품' ? 재표.every(function(c){ return 문서[c]; }) : !!문서[표[n]]; });
    if(!다){ 셈값 = null; 문서값 = null; return; }
    var o = {}, 문 = {};
    Object.keys(표).forEach(function(n){ var g = {}, m = {};
      문서[표[n]].forEach(function(d){ var b = d.bd; if(!b || b['출처'] !== SRC || d.__part) return; var k = b['열쇠']; if(typeof k !== 'string') return; (g[k] = g[k] || []).push(d); });
      var dm = {}; Object.keys(g).forEach(function(k){ var d0 = g[k].sort(옛)[0]; m[k] = 결(d0); dm[k] = d0; });
      o[n] = m; 문[n] = dm; });
    var w = {}, g2 = {};
    재표.forEach(function(c){ 문서[c].forEach(function(d){ var b = d.bd; if(!b || b['출처'] !== SRC || b['거래처'] !== SRC || !b['단계']) return;
      [].concat(b['열쇠'] == null ? [] : b['열쇠']).forEach(function(k){ var x = k + '\u0001' + b['단계']; (g2[x] = g2[x] || []).push(d); }); }); });
    Object.keys(g2).forEach(function(x){ var p = x.split('\u0001'); (w[p[0]] = w[p[0]] || {})[p[1]] = 결(g2[x].sort(옛)[0]); });
    o['재공품'] = w;
    셈값 = o; 문서값 = 문;
  }
  var 묵음 = true;   /* v6 셈은 쓸 때 한 번(문서 알림마다 10가지 자료를 통째로 다시 셈하지 않음) */
  function 봄(){ if(묵음){ 묵음 = false; 셈(); } }
  function 알림(){ 묵음 = true; 듣는이.forEach(function(f){ try{ f(); }catch(e){ console.warn('폼결과', e); } }); }
  function 끔(){ 끄기.forEach(function(f){ try{ f(); }catch(e){} }); 끄기 = []; 문서 = {}; 최신 = {}; 계조각 = null; }
  function 시작(){
    Promise.all([import(V + 'firebase-app.js'), import(V + 'firebase-auth.js'), import(V + 'firebase-firestore.js')]).then(function(m){
      var 설정 = { apiKey:'AIzaSyB9X_hzd2D3goQ7oenK53Pz805P1c7oSqs', authDomain:'vivivic-4b7ef.firebaseapp.com', projectId:'vivivic-4b7ef',
        storageBucket:'vivivic-4b7ef.firebasestorage.app', messagingSenderId:'830175660542', appId:'1:830175660542:web:9054030480c8280af8d8af' };
      var app = m[0].getApps().filter(function(a){ return a.name === 'erp-input'; })[0] || m[0].initializeApp(설정, 'erp-input');
      var auth = m[1].getAuth(app); F = m[2]; fs = F.getFirestore(app);
      m[1].onAuthStateChanged(auth, function(u){
        window.폼로그인 = !!(u && !u.isAnonymous);   /* v3 11-28 로그인 여부(쓰기지킴 로그인필요 · 쪽이 공개 사본 대신 빈 값) */
        끔(); 됨 = false; clearTimeout(틀); 못왜 = ''; 쉼 = 3000;
        if(!u || u.isAnonymous){ 알림(); return; }
        잇기();
      });
      function 잇기(){
        var 컬들 = Object.keys(표).map(function(n){ return 표[n]; }).concat(재표); 끔();
        컬들.forEach(function(c){
          끄기.push(F.onSnapshot(F.query(F.collection(fs, c), F.where('bd.출처', '==', SRC)),
            function(sn){ var 새 = sn.docs.map(function(d){ return Object.assign({ id:d.id }, d.data()); }); 최신[c] = 새;
              if(고정 && 문서[c]){ if(글(새) !== 글(문서[c]) && window.폼변동알림) window.폼변동알림(); return; }   /* v4 등록중 쪽 = 처음 것만 */
              문서[c] = 새; if(못왜 && 컬들.every(function(x){ return 문서[x]; })){ 못왜 = ''; 쉼 = 3000; } 알림(); },
            function(e){ console.warn('폼결과 읽기 못 함 ' + c, e); 끔(); 못왜 = String((e && (e.code || e.message)) || '못 읽음'); 알림(); clearTimeout(틀); 틀 = setTimeout(잇기, 쉼); 쉼 = Math.min(쉼 * 2, 60000); })); });
        /* v5(11-30) 외주계약 줄 단위 — erp_contracts 조각 문서(__part, bd 없음 → 위 질의에 안 잡힘)도 받아 계약줄() 에 씀 */
        끄기.push(F.onSnapshot(F.query(F.collection(fs, 'erp_contracts'), F.where('__part', '==', 1)),
          function(sn){ if(고정 && 계조각) return; 계조각 = sn.docs.map(function(d){ return Object.assign({ id:d.id }, d.data()); }); 알림(); },
          function(e){ console.warn('폼결과 계약 조각 읽기 못 함', e); }));
      }
    }).catch(function(e){ console.warn('폼결과 불러오기', e); });
  }
  if(document.readyState === 'complete') setTimeout(시작, 0); else window.addEventListener('load', function(){ setTimeout(시작, 0); });
  window.폼결과 = { 로그인:function(){ return !!window.폼로그인; }, 못:function(){ return 못왜; }, 결과:function(n){ 봄(); return 셈값 ? 셈값[n] || null : null; }, 듣기:function(f){ 듣는이.push(f); }, 다:function(){ 봄(); return 셈값; },
    바뀜:function(){ return Object.keys(최신).some(function(c){ return 문서[c] && 글(최신[c]) !== 글(문서[c]); }); },   /* v4 */
    새로받기:function(){ if(!F || !fs || !window.폼로그인) return Promise.resolve(null);
      return Promise.all(Object.keys(표).map(function(n){ return 표[n]; }).concat(재표).map(function(c){
        return F.getDocs(F.query(F.collection(fs, c), F.where('bd.출처', '==', SRC))).then(function(sn){ return [c, sn.docs.map(function(d){ return Object.assign({ id:d.id }, d.data()); })]; }); })); },
    다름:function(목){ if(!목) return false; 목.forEach(function(x){ 최신[x[0]] = x[1]; }); return 목.some(function(x){ return 글(x[1]) !== 글(문서[x[0]]); }); },
    넣기:function(목){ if(!목) return; 목.forEach(function(x){ 문서[x[0]] = x[1]; 최신[x[0]] = x[1]; }); 알림(); },
    문서:function(n, k){ 봄(); return 문서값 && 문서값[n] ? 문서값[n][k] || null : null; },
    /* v5(11-30) 외주계약 그 거래처(vendor) 입력폼 계약 줄 — 출처 영림원품목등록 · 오류 문서 뺌 · 조각 rows 포함(조각 i 차례) · 못 읽음 = null
       계약행(v) = [{r:row, 상태}] (문서 만든 차례 · 줄 차례) · 계약줄(v) = {'pcode\tproc': 상태} — 한 줄이 여러 문서면 진행중 > 대기 > 완료 */
    계약행:function(v){ var 목 = 문서['erp_contracts']; if(!목 || !계조각) return null; var 트 = function(x){ return String(x == null ? '' : x).trim(); }, 밖 = [];
      목.filter(function(d){ return !d.__part && 트(d.vendor) === 트(v) && d.status !== '오류'; }).sort(function(a, b){ return String(a.createdAt || '') < String(b.createdAt || '') ? -1 : 1; }).forEach(function(d){ var st = ST[d.status] || '대기', rows;
        if(Array.isArray(d.rows)) rows = d.rows;
        else { var a = []; 계조각.filter(function(p){ return p.head === d.id; }).forEach(function(p){ (p.rows || []).forEach(function(r, j){ a.push([(p.i || [])[j], r]); }); }); a.sort(function(x, y){ return x[0] - y[0]; }); rows = a.map(function(x){ return x[1]; }); }
        rows.forEach(function(r){ 밖.push({ r:r, 상태:st }); }); });
      return 밖; },
    계약줄:function(v){ var 행 = this.계약행(v); if(!행) return null; var 트 = function(x){ return String(x == null ? '' : x).trim(); }, 센 = { '진행중':3, '대기':2, '완료':1 }, m = {};
      행.forEach(function(x){ var k = 트(x.r.pcode) + '\t' + 트(x.r.proc); if(!m[k] || 센[x.상태] > 센[m[k]]) m[k] = x.상태; });
      return m; } };   /* v2(11-28) 그 열쇠의 입력폼 문서(결과와 같은 문서) — 영림원품목등록 BOM 잠긴 줄 = 입력폼 완료 문서와 같아지면 새 줄 */
})();
