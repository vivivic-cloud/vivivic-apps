/* 발주역입력 / 색상 × 두께 자재 선택표 — 공용(색상두께자재.html 쪽 · 영림원품목등록 입력설정 「구매자재설정」 탭이 같이 씀).
   v10 (12-26): 사장님 「입력폼도 입력폼업데이트 통해서 새로읽고 그전까지는 마지막 기록을 보게 하면?」 — 달기({…, 업데이트:요소}) 를 준 쪽(색상두께자재.html)만: 자재 = 「입력폼 업데이트」 마지막 결과(품번·자재 이름·규격·소분류) · 업체 = 전처럼 구매단가등록을 바로 읽음(공용 창고에 업체 이름을 안 넣음). 안 준 쪽(영림원품목등록 구매자재설정) = 전처럼 실시간.
   v9 (12-14): 분배 방 사장님 「선택목록에 등록완료된 거래처필터링으로 필터링되게 해주세요 이와관련 모든 선택목록 거래처 필터링은 기본 입니다.」 — 드롭 맨 위 거래처 = 칩 하나 고름 → 체크(표입력.js 업체 체크·shared/구매처.js 와 같은 꼴):
     거래처마다 체크 + 거래처 없는 줄 「없음」 · 기본 모두 체크 · 끈 거래처 줄 숨김(줄 거래처 중 하나라도 체크면 보임) · 이 기기 기억 localStorage 표입력_업체끔:색상두께자재:{보드|엣지}.
     저장 값(또는 고정값)이 입력폼 자재등록 완료 아님 = 빨강(.등록아님 · 지우지 않음 · 마우스 까닭). 후보 = 그대로(입력폼 자재 완료만).
   v8 (12-13): 사장님 「현진산업은 대분류 현진가공 도 나오게 해줘 모든 선택칸」 — 보드 = md·pb + 현진가공(소분류 현진가공_엣지… 뺀 것) · 엣지 = ed(해피코·양지데코) + 현진가공_엣지…(구매거래처 조건 없음).
   v7 (12-08): 사장님 「품목등록 고정값으로 코드정리해줘」 — 서랍쫄대 = 전 제품 고정값(고정 「15⇥서랍쫄대」 보드 pb-15-ra-wtc · 필름 없음) · 표 = 색상마다 15 보통 줄 아래 용도 「서랍쫄대」 줄(덧용도) · 고정 칸 ▾·× = 확인창.
   v6 (12-08): 사장님 「모든 서랍재 포함 자재는 1가지야 엣지필름도1가지고 속고도 1가지고 -이거는 제품색상과 상관없어 전제품이그래」·「이규칙을 품목등록업로드에 고정값으로 넣어 - 단 이를 변경하려고 하면 경고가 뜨게 해줘」 — 고정(전 제품 · 색상 상관없음) = 12 보드 pb-12-oc-beoc · 12 엣지 tr_0.45*12_be · 2.7 속고 보드 md-2.7-ra-bec(영림원품목등록 서랍재·속고가 씀). 표 그 칸 = 저장 값이 없으면 고정값을 보임 · ▾·× 누름 = 같은 확인창(예 = 전처럼).
   v5 (12-02): 사장님 지시(분배 방 전달) — 색상 목록 = 저장되는 목록(창고 같은 문서 색상목록 [{id, 이름}] · 없으면 아래 기본 색상들, id = 이름) · 값 열쇠 = id(이름을 고쳐도 열쇠·고른 제품 그대로) · 색상 칸 누름 = 이름 고치기 · × = 지우기(그 색 값 모두 지움 · 쓰는 제품 수 물음) · 영림원품목등록 품목등록업로드 제품 「색상」 칸 「신규색상입력」 = 색더하기.
   v4 (12-02): 사장님 지시(분배 방 전달) — 색상 「발리오크」 더함(자재 칸 빈칸, 다른 색상 값 그대로).
   v3 (12-02): 사장님 지시(분배 방 전달) — 색상 「화이트블랙」·「블랙버치」 더함(두께별 자재 칸 빈칸, 다른 색상 값 그대로).
   v2 (12-01): 사장님 「2.7은 용도별로 나눠야겠다 용도는 속고 백판넬 둘로 나누고 보드선택하게 해줘」 — 2.7 줄 = 용도 「속고」·「백판넬」 두 줄(열쇠 '색상⇥2.7⇥용도') · 칸 「용도」 더함 · 나누기 전 '색상⇥2.7' 값이 남아 있으면 그 줄(용도 빈칸)을 그대로 보임(지우지 않음 — ×로 비우면 사라짐).
   v1 (12-01): 색상두께자재.html v1.0.2 안 셈·그림·드롭·저장을 그대로 옮김(값·글·색 안 바꿈). 고칠 땐 이 파일만 — 두 쪽이 같이 바뀐다.
   쓰는 법: const 통 = 색상두께자재.달기({ db, fbRead:{doc,setDoc,onSnapshot} }) → div.표통 · 그 쪽 #속 에 넣음. 여러 번 불러도 같은 통(구독 한 번).
   저장 = 창고 발주역입력_색상두께자재/선택표 {값:{'색상⇥두께':{보드:{코드,이름,거래처}, 엣지:{…}}}, 고친때} merge · onSnapshot.
   목록 = 입력폼('erp-input' 로그인) erp_materials 완료(ylwGone 뺌) md·pb = 보드 · ed 중 구매거래처 해피코·양지데코 = 엣지 · erp_purprices 완료 구매거래처 = 업체 칩. 로그인 없으면 목록 빔. */
(function(){
if(window.색상두께자재) return;
const 기본색상 = ['201','크림버치','내추럴오크','블랙','화이트블랙','블랙버치','발리오크'], 두께들 = ['28','18','15','12','2.7'];
const 용도들 = { '2.7': ['속고','백판넬'] }, 덧용도 = { '15': ['서랍쫄대'] };   /* v7 덧용도 = 그 두께 보통 줄은 그대로 + 용도 줄 더함 */   /* v2 — 이 두께는 용도마다 줄 */
const 고정 = { '12':{ 보드:'pb-12-oc-beoc', 엣지:'tr_0.45*12_be' }, '2.7\t속고':{ 보드:'md-2.7-ra-bec' }, '15\t서랍쫄대':{ 보드:'pb-15-ra-wtc' } };   /* v7 서랍쫄대 = 15 · 필름 없음 */   /* v6 전 제품 고정값(서랍재 = 12 · 속고 = 2.7 속고) — 고치는 곳은 여기 하나 */
const 고정경고 = () => '서랍재·속고 자재는 전 제품 고정값입니다(서랍재 합판 ' + 고정['12'].보드 + ' · 필름 ' + 고정['12'].엣지 + ' / 속고 합판 ' + 고정['2.7\t속고'].보드 + ' / 서랍쫄대 합판 ' + 고정['15\t서랍쫄대'].보드 + ' · 필름 없음). 바꾸겠습니까?';
const 고정코드 = (키, 종) => (고정[키.split('\t').slice(1).join('\t')] || {})[종] || '';
const 표자리 = ['artifacts','vivivic-4b7ef','public','data','발주역입력_색상두께자재','선택표'];
const V = 'https://www.gstatic.com/firebasejs/11.2.0/';
const 글 = v => String(v ?? '').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/"/g,'&quot;');
const 트 = v => String(v ?? '').trim();
const 별명 = v => String(v ?? '').replace(/유한가구/g,'진아산업');
let 완료번 = null;   /* v9 입력폼 자재 완료 자재번호 모두(빨강 판단) */
let 색목 = null, 값 = {}, 보드목록 = null, 엣지목록 = null, 통 = null, 띠el = null, 쓸 = null, 지움 = null;

document.head.insertAdjacentHTML('beforeend', `<style>
.색두띠{position:fixed;top:0;left:0;right:0;z-index:60;background:var(--vg-red,#FF3B30);color:#fff;font-size:12.5px;font-weight:600;padding:6px 16px;text-align:center}
.색두 .선택{display:inline-flex;align-items:center;gap:4px;white-space:nowrap}
.색두 .선택 .이름.저장{color:#1565c0}
.색두 .선택 .등록아님{background-color:#FFCDD2}
.색두드롭 .업줄{display:flex;flex-wrap:wrap;gap:2px 10px;padding:6px 8px;border-bottom:1px solid #EDEDEA;cursor:default;white-space:normal;font-size:11px}
.색두드롭 .업줄 label{display:inline-flex;align-items:center;gap:3px;cursor:pointer}
.색두드롭 .업줄 input{margin:0}
.색두 .선택 .cd{font-size:10.5px;color:var(--vg-muted,#9C9C98)}
.색두 .세모,.색두 .지움{font:inherit;font-size:10.5px;line-height:16px;height:18px;padding:0 5px;border:1px solid var(--vg-edge,#E2E2DF);border-radius:4px;background:var(--vg-fill,#F4F4F2);color:var(--vg-muted,#9C9C98);cursor:pointer}
.색두 .지움:hover{color:var(--vg-red,#FF3B30);border-color:var(--vg-red,#FF3B30)}
.색두 .세모:hover{color:var(--vg-ink,#111110)}
.색두 .dpr-t td.고칸{min-width:120px}
.색두 .dpr-t td.색이름{cursor:pointer}
.색두 .dpr-t td.색이름 .색지움{margin-left:6px}
.색두드롭{position:fixed;z-index:50;background:var(--vg-bg,#fff);border:1px solid #C7C7C3;border-radius:6px;box-shadow:0 4px 14px rgba(0,0,0,.12);overflow-y:auto;-webkit-overflow-scrolling:touch}
.색두드롭 div{padding:4px 8px;font-size:11.5px;line-height:1.3;border-bottom:1px solid #EDEDEA;cursor:pointer;white-space:nowrap}
.색두드롭 div:hover{background:var(--vg-fill,#F4F4F2)}
.색두드롭 div.msg{color:var(--vg-muted,#9C9C98);cursor:default}
.색두드롭 .cd{font-size:10.5px;font-weight:500;color:var(--vg-muted,#9C9C98);margin-left:5px}
.색두드롭 .찾칸{padding:6px 8px;border-bottom:1px solid #EDEDEA;cursor:default}
.색두드롭 .찾칸:hover{background:none}
.색두드롭 .찾칸 input{width:100%;height:24px;padding:1px 6px;font:inherit;font-size:12px;border:1px solid var(--vg-edge,#E2E2DF);border-radius:4px;outline:none}
.색두드롭 div.맞음{box-shadow:inset 3px 0 0 #1565c0}
.색두드롭 div.고름{font-weight:700}
@media (max-width:600px){.색두드롭 .찾칸 input{font-size:16px;height:28px}}
</style>`);
/* v5 색상 목록 — 문서 색상목록 [{id, 이름}] · 없으면 기본(id = 이름) */
function 목록셈(d){ const a = d && Array.isArray(d.색상목록) ? d.색상목록.filter(c => c && 트(c.id) && 트(c.이름)).map(c => ({ id:트(c.id), 이름:트(c.이름) })) : null; return a || 기본색상.map(c => ({ id:c, 이름:c })); }
async function 목록쓰기(db, fbRead, 새, 지울){ const F = await import(V + 'firebase-firestore.js'), 값지움 = {}; for(const k of (지울 || [])) 값지움[k] = F.deleteField();
  const o = { 색상목록:새.map(c => ({ id:c.id, 이름:c.이름 })), 고친때:new Date().toISOString() }; if(Object.keys(값지움).length) o.값 = 값지움;
  return fbRead.setDoc(fbRead.doc(db, ...표자리), o, { merge:true }); }
async function 지금목록(db, fbRead){ const g = fbRead.getDoc || (await import(V + 'firebase-firestore.js')).getDoc, d = await g(fbRead.doc(db, ...표자리)); return { 목:목록셈(d.exists() ? d.data() : null), 값:(d.exists() && d.data().값) || {} }; }
async function 색더하기(db, fbRead, 이름){ 이름 = 트(이름); if(!이름) return null; const { 목 } = await 지금목록(db, fbRead);
  if(목.some(c => c.이름 === 이름)) return 목.find(c => c.이름 === 이름).id;
  const id = 목.some(c => c.id === 이름) ? 이름 + '#' + Date.now().toString(36) : 이름;
  await 목록쓰기(db, fbRead, 목.concat([{ id, 이름 }])); return id; }
function 띠(말){ if(!띠el){ 띠el = document.createElement('div'); 띠el.className = '색두띠'; 띠el.hidden = true; document.body.appendChild(띠el); } 띠el.textContent = 말; 띠el.hidden = !말; }

/* 두께 — 영림원품목등록 v2.27.0 두께값들 와 같은 셈(소수점 없이 적힌 2자리 이상 = 첫 자리 뒤 소수점으로도 · 2.7 ≈ 3) */
function 두께값들(g){ g = 트(g); if(!g) return []; const 목 = new Set(), n = parseFloat(g); if(!isNaN(n)) 목.add(n);
  if(/^\d{2,}$/.test(g)) 목.add(parseFloat(g[0] + '.' + g.slice(1)));
  const 끝 = new Set(); for(const v of 목){ const r = Math.round(v*1000)/1000; 끝.add(r); if(r===2.7 || r===3){ 끝.add(2.7); 끝.add(3); } } return [...끝]; }
const 끝숫자 = s => { const x = 트(s).match(/(\d+(?:\.\d+)?)(?!.*\d)/); return x ? x[1] : ''; };
function 보드맞음(m, t){ const a = 두께값들(t), b = 두께값들(끝숫자(m.sm)); return a.some(v => b.includes(v)); }
/* 엣지 — 해피코 「…N mm용」 N = 보드 두께 · 양지데코 「두께*폭」 폭 = 보드 두께 + 3(품목등록 원본 짝 12→15 · 18→21 · 28→31) */
function 엣지근거(m, t){
  const T = parseFloat(t), 글들 = m.name + ' ' + m.spec;
  const h = 글들.match(/(\d+(?:\.\d+)?)\s*mm\s*용/i);
  if(m.처.includes('해피코') && h) return parseFloat(h[1]) === T ? `이름 「${h[0]}」 = 보드 ${t}` : '';
  const w = 글들.match(/\d+(?:\.\d+)?\s*[*×xX]\s*(\d+(?:\.\d+)?)/);
  if(m.처.includes('양지데코') && w) return parseFloat(w[1]) === T + 3 ? `폭 ${w[1]} = 보드 ${t} + 3` : '';
  return '';
}

function 폼구독(){
  Promise.all([import(V + 'firebase-app.js'), import(V + 'firebase-auth.js'), import(V + 'firebase-firestore.js')]).then(([A, U, F]) => {
    지움 = F.deleteField;
    const 설정 = { apiKey:'AIzaSyB9X_hzd2D3goQ7oenK53Pz805P1c7oSqs', authDomain:'vivivic-4b7ef.firebaseapp.com', projectId:'vivivic-4b7ef',
      storageBucket:'vivivic-4b7ef.firebasestorage.app', messagingSenderId:'830175660542', appId:'1:830175660542:web:9054030480c8280af8d8af' };
    const app = A.getApps().find(a => a.name === 'erp-input') || A.initializeApp(설정, 'erp-input'), fs = F.getFirestore(app);
    let 끄기 = [], 자재 = null, 처 = null, 결과 = null, 폼db = null;
    const 셈 = () => {
      if(!자재 || !처){ 보드목록 = 엣지목록 = null; 완료번 = null; 그리기(); return; }
      완료번 = new Set(자재.map(r => 트(r.code)).filter(Boolean));
      const 보 = [], 엣 = [];
      for(const r of 자재){ const 길 = String(r.small || '').split('>').map(트), big = (길[0] || '').toLowerCase();
        const m = { code:트(r.code), name:트(r.name), spec:트(r.spec), sm:길[길.length-1] || '', 처:[...(처.get(트(r.code).toLowerCase()) || [])].map(별명) };
        if(!m.code) continue;
        if(big === 'md' || big === 'pb') 보.push(m);
        else if(big === 'ed' && m.처.some(v => v === '해피코' || v === '양지데코')) 엣.push(m);
        else if(big === '현진가공') (m.sm.startsWith('현진가공_엣지') ? 엣 : 보).push(m); }   /* v8 사장님 「현진산업은 대분류 현진가공 도 나오게 해줘 모든 선택칸」 — 현진가공_엣지… = 엣지 · 그 밖 = 보드(구매거래처 조건 없음) */
      보드목록 = 보; 엣지목록 = 엣; 그리기();
    };
    if(쓸.업데이트) window.폼업데이트.달기(쓸.업데이트, { F, 보는:쓸.db, 폼: () => 폼db, ...window.폼업데이트.자재,
      바뀜: v => { 결과 = window.폼업데이트.자재.풀기(v); 결과없음 = !v; if(폼db){ 자재 = 결과; 셈(); } } });
    U.onAuthStateChanged(U.getAuth(app), u => {
      끄기.forEach(f => f()); 끄기 = []; 자재 = 처 = 폼db = null;
      const 들 = !!(u && !u.isAnonymous); 로그인 = 들; window.폼로그인 = 들;   /* 쓰기지킴 로그인필요 */
      if(!들){ 셈(); return; }
      if(쓸.업데이트){ 자재 = 결과; 폼db = fs; } else 끄기.push(F.onSnapshot(F.query(F.collection(fs, 'erp_materials'), F.where('status', '==', '완료')), s => { 자재 = s.docs.map(d => d.data()).filter(r => !r.ylwGone); 셈(); }, () => { 자재 = null; 셈(); }));
      끄기.push(F.onSnapshot(F.query(F.collection(fs, 'erp_purprices'), F.where('status', '==', '완료')), s => {
        const m = new Map(); s.docs.forEach(d => { const r = d.data(); if(r.ylwGone) return; const c = 트(r.code).toLowerCase(), v = 트(r.vendor); if(!c || !v) return; if(!m.has(c)) m.set(c, new Set()); m.get(c).add(v); });
        처 = m; 셈(); }, () => { 처 = null; 셈(); }));
    });
  }).catch(() => {});
}
let 로그인 = undefined, 결과없음 = false;

function 칸글(키, 종){
  const 고 = 고정코드(키, 종), 찾 = 고 ? ((종 === '보드' ? 보드목록 : 엣지목록) || []).find(m => m.code === 고) : null;   /* v6 고정 칸 = 저장 값이 없으면 고정값 */
  const x = (값[키] || {})[종] || (고 ? { 코드:고, 이름:찾 ? 찾.name : '', 거래처:찾 ? 찾.처.join(', ') : '' } : null);
  const 아님 = !!x && !!트(x.코드) && !!완료번 && !완료번.has(트(x.코드));   /* v9 등록완료 자재 아님 = 빨강 */
  const 이름 = x ? `<span class="이름${(값[키] || {})[종] ? ' 저장' : ''}${아님 ? ' 등록아님' : ''}" title="${글((아님 ? '입력폼 자재등록 완료 아님 — ' + 트(x.코드) + '\n' : '') + [고 ? '전 제품 고정값 ' + 고 : '', x.코드, x.거래처].filter(Boolean).join(' · '))}">${글(x.이름 || x.코드)}</span><span class="cd">${글(x.코드)}</span>` : '';
  return `<span class="선택">${이름}<button type="button" class="세모" data-k="${글(키)}" data-t="${종}"${고 ? ' data-고="1"' : ''}>▾</button>${(값[키] || {})[종] ? `<button type="button" class="지움" data-k="${글(키)}" data-t="${종}"${고 ? ' data-고="1"' : ''} title="비우기">×</button>` : ''}</span>`;
}
function 그리기(){
  if(후보 || !통) return;   /* 드롭이 열린 동안은 표를 안 갈아 끼움 — 닫을 때 */
  const 자 = [통.scrollLeft, 통.scrollTop];
  let h = '<table class="dpr-t"><thead><tr><th class="dpr-k">색상</th><th>두께</th><th>용도</th><th>보드</th><th>엣지</th></tr></thead><tbody>';
  const 줄 = (c, t, u) => { const 키 = c + '\t' + t + (u ? '\t' + u : '');
    return `<tr><td class="dpr-k">${글(c)}</td><td class="num">${글(t)}</td><td>${글(u)}</td><td class="고칸">${칸글(키, '보드')}</td><td class="고칸">${칸글(키, '엣지')}</td></tr>`; };
  for(const 색 of (색목 || 기본색상.map(c => ({ id:c, 이름:c })))){ const c = 색.id; let 첫 = true;
    const 줄2 = (t, u) => { let r = 줄(c, t, u); r = r.replace(/<td class="dpr-k">[^<]*<\/td>/, `<td class="dpr-k${첫 ? ' 색이름' : ''}" data-c="${글(c)}"${첫 ? ' title="누르면 이름 고침"' : ''}>${글(색.이름)}${첫 ? `<button type="button" class="지움 색지움" data-c="${글(c)}" title="색상 지우기">×</button>` : ''}</td>`); 첫 = false; return r; };
    for(const t of 두께들){
    if(!용도들[t]){ h += 줄2(t, ''); for(const u of (덧용도[t] || [])) h += 줄2(t, u); continue; }
    if(값[c + '\t' + t]) h += 줄2(t, '');   /* 나누기 전 값 — 남아 있을 때만 */
    for(const u of 용도들[t]) h += 줄2(t, u); } }
  통.innerHTML = h + '</tbody></table>';
  통.scrollLeft = 자[0]; 통.scrollTop = 자[1];
}

/* ── 드롭 ── */
let 후보 = null, 지금 = null, 찾글 = '';
const 업없음 = '없음', 끔열쇠 = () => '표입력_업체끔:색상두께자재:' + (지금 ? 지금.종 : '');   /* v9 거래처 체크 기억 = 표입력.js 와 같은 꼴 */
const 끔읽기 = () => { try{ return new Set(JSON.parse(localStorage.getItem(끔열쇠()) || '[]')); }catch(e){ return new Set(); } };
const 줄처 = m => m.처.length ? m.처 : [업없음];
function 닫기(){ if(후보){ 후보.remove(); 후보 = null; } 지금 = null; 그리기(); }
function 자리(){ if(!후보 || !지금) return; const r = 지금.단추.getBoundingClientRect(), 폭 = Math.min(420, innerWidth - 16);
  const 왼 = Math.max(8, Math.min(r.left, innerWidth - 폭 - 8)), 위 = r.bottom + 10, 끝 = window.visualViewport ? visualViewport.offsetTop + visualViewport.height : innerHeight;
  Object.assign(후보.style, { left:왼 + 'px', top:위 + 'px', width:폭 + 'px', maxHeight:Math.max(120, Math.min(360, 끝 - 8 - 위)) + 'px' }); }
function 목록(){
  const { 키, 종 } = 지금, t = 키.split('\t')[1], 원 = 종 === '보드' ? 보드목록 : 엣지목록;
  if(!원) return null;
  return 원.map(m => ({ m, 근:종 === '보드' ? (보드맞음(m, t) ? `소분류 ${m.sm} = 두께 ${t}` : '') : 엣지근거(m, t) }))
    .sort((a, b) => (!a.근) - (!b.근) || (a.m.name || a.m.code).localeCompare(b.m.name || b.m.code) || a.m.code.localeCompare(b.m.code));
}
function 그리드롭(){
  const 목 = 목록(), 고른 = ((값[지금.키] || {})[지금.종] || {}).코드;
  if(!목){ 후보.innerHTML = `<div class="msg">${로그인 === false ? '입력폼 로그인 필요' : 결과없음 ? '입력폼 업데이트를 눌러 주세요' : '읽는 중…'}</div>`; 자리(); return; }
  const 수 = new Map(); for(const x of 목) for(const n of 줄처(x.m)) 수.set(n, (수.get(n) || 0) + 1);
  const 업체들 = [...수].sort((a, b) => (a[0] === 업없음) - (b[0] === 업없음) || b[1] - a[1] || a[0].localeCompare(b[0], 'ko')), 끔 = 끔읽기();
  const 낱 = 찾글.toLowerCase().split(/\s+/).filter(Boolean);
  const 보일 = 목.filter(x => 줄처(x.m).some(n => !끔.has(n)) && 낱.every(w => (x.m.name + ' ' + x.m.code + ' ' + x.m.spec).toLowerCase().includes(w)));
  const 입 = 후보.querySelector('.찾칸 input'), 둔글 = 입 ? 입.value : 찾글, 커 = 입 && document.activeElement === 입;
  후보.innerHTML = `<div class="업줄">${업체들.map(([n, c]) => `<label data-업="${글(n)}" title="${글(n === 업없음 ? '입력폼 등록완료 업체 없음' : '입력폼 등록완료 업체')} · ${c}"><input type="checkbox"${끔.has(n) ? '' : ' checked'}>${글(n)}</label>`).join('')}</div>`
    + `<div class="찾칸"><input type="search" placeholder="찾기" autocomplete="off" value="${글(둔글)}"></div>`
    + 보일.map((x, i) => `<div data-i="${i}" class="${x.근 ? '맞음' : ''}${x.m.code === 고른 ? ' 고름' : ''}" title="${글([x.근 || '', x.m.spec, x.m.처.join(', ')].filter(Boolean).join(' · '))}">${글(x.m.name || x.m.code)}<span class="cd">${글(x.m.code)}${x.m.처.length ? ' · ' + 글(x.m.처.join(', ')) : ''}</span></div>`).join('')
    + (보일.length ? '' : '<div class="msg">없음</div>');
  후보.보일 = 보일;
  if(커){ const n = 후보.querySelector('.찾칸 input'); n.focus(); n.setSelectionRange(n.value.length, n.value.length); }
  자리();
}
function 열기(단추){
  if(후보) 후보.remove();
  지금 = { 키:단추.dataset.k, 종:단추.dataset.t, 단추 }; 찾글 = '';
  후보 = document.createElement('div'); 후보.className = '색두드롭'; document.body.appendChild(후보);
  후보.addEventListener('click', e => {
    e.stopPropagation();   /* 다시 그리면 누른 단추가 떨어져 나가 바깥 누름으로 잘못 닫히지 않게 */
    const u = e.target.closest('[data-업]'); if(u){ e.preventDefault(); const 끔 = 끔읽기(), n = u.dataset.업; if(끔.has(n)) 끔.delete(n); else 끔.add(n); try{ localStorage.setItem(끔열쇠(), JSON.stringify([...끔])); }catch(_){} 그리드롭(); return; }   /* v9 거래처 체크 */
    const d = e.target.closest('div[data-i]'); if(d && 후보.보일){ 고르기(후보.보일[+d.dataset.i].m); }
  });
  후보.addEventListener('input', e => { if(e.target.matches('.찾칸 input')){ 찾글 = e.target.value; 그리드롭(); } });
  그리드롭();
}
function 저장(키, 종, v){
  const { doc, setDoc } = 쓸.fbRead;
  if(!지움){ 띠('저장하지 못했습니다 — 아직 읽는 중'); return; }
  const 남 = !v && !Object.keys(값[키] || {}).some(k => k !== 종);   /* 줄이 다 비면 그 줄 칸째 지움 */
  setDoc(doc(쓸.db, ...표자리), { 값:{ [키]: 남 ? 지움() : { [종]: v || 지움() } }, 고친때:new Date().toISOString() }, { merge:true })
    .then(() => 띠(''), e => 띠('저장하지 못했습니다 ' + ((e && (e.code || e.message)) || '')));
}
function 고르기(m){ const { 키, 종 } = 지금; 저장(키, 종, { 코드:m.code, 이름:m.name, 거래처:m.처.join(', ') }); 닫기(); }
document.addEventListener('click', e => {
  if(!통) return;
  const s = e.target.closest('.색두 .세모'); if(s){ e.stopPropagation(); if(후보 && 지금 && 지금.단추 === s){ 닫기(); return; } if(s.dataset.고 && !confirm(고정경고())) return; 열기(s); return; }   /* v6 고정 칸 = 확인창 */
  const 색x = e.target.closest('.색두 .색지움'); if(색x){ e.stopPropagation(); 색지우기(색x.dataset.c); return; }
  const 색n = e.target.closest('.색두 td.색이름'); if(색n){ 색이름고침(색n.dataset.c); return; }
  const x = e.target.closest('.색두 .지움'); if(x){ if(x.dataset.고 && !confirm(고정경고())) return; if(confirm('비우겠습니까?')) 저장(x.dataset.k, x.dataset.t, null); return; }
  if(후보 && !e.target.closest('.색두드롭')) 닫기();
});
document.addEventListener('keydown', e => { if(e.key === 'Escape' && 후보) 닫기(); });
document.addEventListener('scroll', e => { if(후보 && !(e.target.closest && e.target.closest('.색두드롭'))) 자리(); }, true);
window.addEventListener('resize', 자리);

async function 색이름고침(id){ const 목 = 색목 || 목록셈(null), c = 목.find(x => x.id === id); if(!c) return;
  const 새 = 트(prompt('색상 이름', c.이름)); if(!새 || 새 === c.이름) return;
  if(목.some(x => x.id !== id && x.이름 === 새)){ 띠('같은 이름 색상이 있습니다'); return; }
  try{ await 목록쓰기(쓸.db, 쓸.fbRead, 목.map(x => x.id === id ? { id, 이름:새 } : x)); 띠(''); }catch(e){ 띠('저장하지 못했습니다 ' + ((e && (e.code || e.message)) || '')); } }
async function 색지우기(id){ const 목 = 색목 || 목록셈(null), c = 목.find(x => x.id === id); if(!c) return;
  const 쓰 = 쓸.쓰임 ? 쓸.쓰임(id) : null;
  if(!confirm('색상 「' + c.이름 + '」 을(를) 지우겠습니까?\n두께별 자재 칸도 모두 지웁니다.' + (쓰 && 쓰.length ? '\n이 색상을 고른 제품 ' + 쓰.length + ': ' + 쓰.slice(0, 10).join(' · ') + (쓰.length > 10 ? ' …' : '') : ''))) return;
  try{ await 목록쓰기(쓸.db, 쓸.fbRead, 목.filter(x => x.id !== id), Object.keys(값).filter(k => k.split('\t')[0] === id)); 띠(''); }catch(e){ 띠('저장하지 못했습니다 ' + ((e && (e.code || e.message)) || '')); } }
window.색상두께자재 = {
  기본색상, 목록셈, 색더하기, 고정, 고정경고,
  달기(o){
    if(통) return 통;
    쓸 = o; 통 = document.createElement('div'); 통.className = '표통 색두';
    통.innerHTML = '<div class="state"><div class="big">읽는 중입니다…</div></div>';
    o.fbRead.onSnapshot(o.fbRead.doc(o.db, ...표자리), s => { const d = s.exists() ? s.data() : null; 값 = (d && d.값) || {}; 색목 = 목록셈(d); 그리기(); }, e => 띠('창고를 읽지 못했습니다 ' + ((e && (e.code || e.message)) || '')));
    폼구독();
    return 통;
  }
};
})();
