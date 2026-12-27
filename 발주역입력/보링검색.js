/* 보링검색.js — 품목등록업로드 「보링수량」 칸 오른쪽 단추 → 보링파일 검색 · 도면 · 확인 입력 (영림원품목등록 v2.207.0 · 12-01)

   사장님(12-01): 「품목등록업로드 의 보링수량 칸 우클릭시 검색을 클릭하면 -- 현재 깃에배포된 보링파일 정리된 페이지의 폴더를 검색할 수 있게해줘
   폴더검색후 최종파일에 도착시 해당파일의 도면을 팝업으로 전체 도면에서 제품도면 부만 보여주고 그곳에서 계산된 사이즈와 보링수량을 보여줘
   계산된사이즈는 현재입력중인 칸의 규격과 비교가 되어야 하고 이를 확인후 확인시 해당 보링 합계수량이 이칸에 입력되면 된다
   이렇게 한번 확인입력된 보링도면은 차후에도 계속 연결이 되게 해줘 확인하면 볼 수 있게 해주면되고 파일을 계속 불러올 필요는 없어」
   이어서: 「도면쪽에 전체수량 합계가 나타납니다 전체수량이 입력되어야 합니다」 · 「표기된 실제 사이즈를 보여주면 됩니다. 판단은 직접보고 합니다」 ·
   「폴더 선택이 되지 않더라도 가로2mm 세로 2mm 이내 오차범위의 파일을 … 폴더목록위에 해당 파일을 먼저 보여주고 … 취소로 선택목록의 다른목록을 다시 선택」 ·
   「특정파일 선택시 선택완료 이전에 다른목록을 선택할 수 있게 선택목록이 완전히 접히는 상황을 방지」

   · 읽는 곳(읽기만 · 처음 열 때 한 번): 보링변환과 같은 창고 —
       boring_bpp_list/목록 { 글: [[길, 열쇠, 크기, 때]…] } · boring_bpp_size/목록 { 글: [[열쇠, W, H, T, 그린수]…] }(보링변환/tools/보링크기색인.mjs)
       파일 속 boring_bpp/<열쇠> 는 **누를 때 그 하나만** 받는다(이 창이 열린 동안 한 번 받은 것은 다시 안 받음).
   · 셈·도면 = ../보링변환/보링도면.js 한 벌(bpp읽기 → 도면쪽 제품만). 보링 합계 = 도면 「보링 합계」(보링도면.세기 — CRN·NRP 펼침, 같은 자리 겹침 1개, 위·아래 만나 뚫림 1개, 수직+수평).
   · 확인 = 영림원품목등록 바꿈() 한 번 — 「보링수량」 = 합계 · 「보링파일」 = 연결(JSON {열쇠, 길, W, H, T, 수, 때}) 같은 품번 손 값에.
     연결 칸은 화면에 안 보이는 손 값 칸이다 — 오른쪽 단추 「연결된 도면 보기」 가 저장된 값만으로 보인다(파일 다시 안 부름). 도면 그림만 「도면 그리기」 를 누를 때 한 번.
   · 규격 견줌 = 보이기만(막지 않음). 규격 「가로*세로」 두 수 ↔ LPX·LPY, 돌려도 같음 · 차이 mm 그대로 적음.
   · 사이즈 비슷한 파일 = 색인의 W·H 가 규격 두 수와 각각 2mm 안(돌려도) — 폴더 목록 위에 먼저.
   · v8(12-01) 날짜 = 원본 파일 수정일 — 사장님 「이게 지금 여기서 연 최근이 업데이트되는게 아니라 최초문서에 기록된 날을 가져오라는건데 맞자?」
       목록 boring_bpp_list/목록 넷째 칸 「때」(보링파일올리기.py 가 맥 mtime 을 넣음, 3,854개 모두). 파일·폴더 줄 끝 날짜(올해 「12-01」 · 아니면 「25-11-03」 · 폴더 = 안 가장 늦은 것 · 마우스 = 시각)
       · 폴더 둘러보기 목록 = 그 날짜 최근 순. ±2mm·찾기 목록 차례는 그대로(그 목록 1순위 규칙) — 날짜만 붙음.
       v7 의 「이 창에서 연 때」 기록(boring_bpp_open)은 걷음 — 읽지도 쓰지도 않음. */
(function(){
'use strict';
const 데이터 = ['artifacts', 'vivivic-4b7ef', 'public', 'data'];
const _e = v => String(v == null ? '' : v).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
const 파일이름 = p => String(p).split('/').pop();
const 폴더길 = p => String(p).split('/').slice(0, -1);
const old밑 = p => 폴더길(p).some(x => /(^|[^a-z])old([^a-z]|$)/i.test(String(x)));   /* v10 12-01 사장님 「모든 old 다 안나타나게 해줘」 — 폴더 이름에 낱말 old(대소문자 무관 · 앞뒤가 영문자 아님)가 있으면 뺌 · golden·folder 처럼 낱말 안 old 는 그대로 */
const 수글 = n => n == null ? '—' : (Math.round(n * 10) / 10).toString();
const 규수 = 규 => (String(규 || '').match(/(\d+(?:\.\d+)?)\s*[*xX×]\s*(\d+(?:\.\d+)?)/) || []).slice(1).map(Number);
const 오차 = 2;
const 합계 = 그림 => 그림.수량 ? 그림.수량.합계 : null;   /* 도면 「보링 합계」 = 보링도면.세기(펼침·겹침·관통 합침 — 보링변환 v1.16.0) · 판 크기 못 셈 = null */

let 파일들 = null, 크기 = null, 읽기탓 = '', 읽는중 = null;
/* v8 날짜 = 원본 파일 수정일(목록 넷째 칸) */
const z2 = n => String(n).padStart(2, '0');
const 짧은날 = ms => { const d = new Date(ms), md = z2(d.getMonth() + 1) + '-' + z2(d.getDate()); return d.getFullYear() === new Date().getFullYear() ? md : String(d.getFullYear()).slice(2) + '-' + md; };
const 긴날 = ms => { const d = new Date(ms); return d.getFullYear() + '-' + z2(d.getMonth() + 1) + '-' + z2(d.getDate()) + ' ' + z2(d.getHours()) + ':' + z2(d.getMinutes()); };
const 원본때 = f => (f && typeof f.때 === 'number' && f.때 > 0) ? f.때 : null;
const 날표 = 때 => 때 ? '<span class="bs-날" title="' + _e('원본 파일 수정일 ' + 긴날(때)) + '">' + 짧은날(때) + '</span>' : '';
const 속캐시 = new Map();

function 한번(칸, id){
    const F = window.fbRead; if(!window.db || !F) return Promise.reject(new Error('창고에 아직 안 붙음'));
    return F.getDoc(F.doc(window.db, ...데이터, 칸, id)).then(s => s.exists() ? s.data() : null);
}
function 목록읽기(){
    if(읽는중) return 읽는중;
    읽는중 = Promise.all([한번('boring_bpp_list', '목록'), 한번('boring_bpp_size', '목록').catch(() => null)]).then(([목, 크]) => {
        파일들 = 목 && 목.글 ? JSON.parse(목.글).map(([길, 열쇠, 크, 때]) => ({ 길, 열쇠, 때 })).filter(f => !old밑(f.길)) : [];   /* v9~10 경로 어느 단계든 폴더 이름에 낱말 old 가 있으면 뺌 */
        크기 = new Map(); if(크 && 크.글) for(const [열쇠, W, H, T, 수] of JSON.parse(크.글)) 크기.set(열쇠, { W, H, T, 수 });
        if(!목) 읽기탓 = '아직 올라온 보링파일 목록이 없습니다';
    }).catch(e => { 읽는중 = null; 읽기탓 = '보링파일 목록을 읽지 못했습니다 — ' + ((e && e.code) || (e && e.message) || ''); });
    return 읽는중;
}
function 속읽기(열쇠){
    if(속캐시.has(열쇠)) return Promise.resolve(속캐시.get(열쇠));
    return 한번('boring_bpp', 열쇠).then(d => {
        if(!d || typeof d.글 !== 'string') throw new Error('이 파일의 속이 아직 안 올라왔습니다');
        const 것 = window.보링도면.bpp읽기(d.글), 그림 = window.보링도면.도면쪽(것, 파일이름(d.길 || ''), '', { 제품만: true });
        const r = { 것, 그림 }; 속캐시.set(열쇠, r); return r; });
}
/* 규격 두 수 ↔ W·H 차이 — 돌려 맞춘 쪽(차이 합이 작은 쪽) */
function 견줌(규, W, H){
    const [a, b] = 규수(규); if(a == null || b == null || W == null || H == null) return null;
    const 곧 = [Math.abs(W - a), Math.abs(H - b)], 돌 = [Math.abs(W - b), Math.abs(H - a)];
    const 돌림 = 돌[0] + 돌[1] < 곧[0] + 곧[1];
    return { 차: 돌림 ? 돌 : 곧, 돌림, a, b };
}
const 비슷 = (규, 크) => { const c = 크 && 견줌(규, 크.W, 크.H); return !!c && c.차[0] <= 오차 && c.차[1] <= 오차; };
/* 보링파일명 낱말 ↔ 부속명(12-01 사장님 「insde-중측판 top-상판 bot-지판 rack-고정선반 side-L,R-측판L/R side - 측판 L/R 공용」 · 「side-L side-R 과 side 명칭을 확실히 구분해야함」 — 파일명 실제 글자 = inside) · 대소문자 무시
   side = 셋 중 하나만: side 뒤 L 만 = 측판L · R 만 = 측판R · L·R 없음 또는 둘 다(side-LR · side L.R) = 측판공용. L·R 붙은 것을 먼저 봄. */
const 측판L = '측판L', 측판R = '측판R', 측판공 = '측판공용';
function 이름부속(이름){
    let n = String(이름 || '').toLowerCase(); const 들 = new Set();
    if(/inside/.test(n)){ 들.add('중측판'); n = n.replace(/inside/g, ' '); }
    if(/(^|[^a-z])top/.test(n)) 들.add('상판');
    if(/(^|[^a-z])bot/.test(n)) 들.add('지판');
    if(/(^|[^a-z])rack/.test(n)) 들.add('고정선반');
    if(/door/.test(n)) 들.add('도어');   /* v16(12-14) 도어 줄도 보링파일 참고(전엔 낱말 없어 도어 파일이 안 걸림) — 도어L·R·상·하 줄 = 밑부 「도어」(v17) */
    if(/side/.test(n)){ const m = n.match(/side[\s\-_.()]*([lr](?:[\s.\/,&-]*[lr])*)(?![a-z])/);
        const 글 = m ? m[1] : '', l = 글.includes('l'), r = 글.includes('r');
        들.add(l && !r ? 측판L : r && !l ? 측판R : 측판공); }
    return 들;
}
/* 이 칸 부속명 ↔ 파일 — 2 = 같은 부속(1순위) · 1 = 측판L/R 줄에 공용 side 파일 · 0 = 아님 */
function 맞는정도(f, 부){
    if(!부) return 0; const 들 = 이름부속(파일이름(f.길));
    const 줄부 = 부 === '측판l' ? 측판L : 부 === '측판r' ? 측판R : 부 === '측판' ? 측판공 : [...들].find(x => x.toLowerCase() === 부) || 부;
    if(들.has(줄부)) return 2;
    if((줄부 === 측판L || 줄부 === 측판R) && 들.has(측판공)) return 1;
    return 0;
}
/* 같은 제품 확인 폴더 안 — 같은 폴더 · 또는 바로 위 폴더에 바로 든 파일(위 폴더가 맨 위가 아닐 때) · 그 아래 다른 하위 폴더는 안 봄 */
const 기준폴더 = f => { if(!상 || !상.기준 || !상.기준.length) return null; const 폴 = 폴더길(f.길).join('/');
    return 상.기준.find(x => 폴 === x.폴 || (x.부모 && 폴 === x.부모)) || null; };
/* 파일명으로 판단한 부속명 글(사장님 「해당입력칸의 부속명을 파악해서 표기해달란말이야」) — 낱말 없으면 '' */
function 부속글(f){ const 들 = 이름부속(파일이름(f.길));
    return ['상판', '지판', '중측판', '고정선반', 측판L, 측판R, 측판공].filter(x => 들.has(x)).join('·'); }

/* ── 꾸밈 — 이 창에서만(.bs- 이름) ── */
const css = `
.bs-막{position:fixed;inset:0;background:rgba(0,0,0,.35);z-index:9990;display:flex;align-items:center;justify-content:center;padding:12px}
.bs-창{background:#fff;color:#1a1a19;border-radius:12px;box-shadow:0 10px 40px rgba(0,0,0,.25);width:min(1100px,100%);max-height:calc(100vh - 24px);display:flex;flex-direction:column;overflow:hidden;font-size:13px}
.bs-머{display:flex;align-items:center;gap:8px;padding:10px 14px;border-bottom:1px solid #e9e9e7}
.bs-머 b{font-size:14px}.bs-머 .bs-줄{color:#787774;flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.bs-닫{border:0;background:none;font-size:20px;cursor:pointer;padding:2px 8px;color:#787774}
.bs-몸{display:flex;gap:0;min-height:0;flex:1}
.bs-목{flex:1 1 380px;min-width:0;overflow:auto;padding:10px 14px;border-right:1px solid #e9e9e7}
.bs-보{flex:1 1 520px;min-width:0;overflow:auto;padding:10px 14px}
.bs-보.bs-빔{display:none}
.bs-찾{width:100%;box-sizing:border-box;border:1px solid #d9d9d6;border-radius:8px;padding:7px 10px;font-size:13px;margin-bottom:8px}
.bs-길{display:flex;flex-wrap:wrap;gap:4px;align-items:center;margin:6px 0;color:#787774}
.bs-길 button{border:0;background:none;color:#2383e2;cursor:pointer;padding:2px 4px;font-size:13px}
.bs-h{font-weight:600;margin:10px 0 4px;color:#37352f}
.bs-바{display:flex;align-items:baseline;gap:6px;width:100%;text-align:left;border:0;background:none;border-radius:4px;padding:2px 6px;margin:0;cursor:pointer;font-size:13px;line-height:1.5;color:#1a1a19}
.bs-바:hover{background:#f1f1ef}.bs-바.on{background:#e7f3fb;color:#0b6bcb}
.bs-바 .bs-표지{flex:none;width:2.2em;color:#9b9a97;font-size:11px}
.bs-바.bs-폴 .bs-표지{color:#b07a1a}.bs-바.bs-폴 .bs-t{font-weight:600}
.bs-바 .bs-t{flex:1;min-width:0;word-break:break-all}.bs-바 .bs-t i{font-style:normal;color:#9b9a97;font-size:11px;margin-left:6px}
.bs-바 .bs-n{color:#9b9a97;font-size:11px;white-space:nowrap}
.bs-바.bs-맞{box-shadow:inset 3px 0 0 #2383e2}.bs-바.bs-폴맞{background:#f2f8fd}.bs-바.bs-폴맞.on{background:#e7f3fb}.bs-n.bs-크다름{color:#d9730d}.bs-바.bs-공{box-shadow:inset 3px 0 0 #a9cdf0}
.bs-부{flex:none;font-size:11px;color:#787774;background:#f1f1ef;border-radius:4px;padding:0 5px;white-space:nowrap}.bs-부.bs-부맞{color:#0b6bcb;background:#e7f3fb}.bs-부.bs-부공{color:#0b6bcb}
.bs-머 .bs-부{font-size:12px;color:#0b6bcb;background:#e7f3fb;font-weight:600}
.bs-말{color:#9b9a97;padding:8px 2px}
.bs-날{flex:none;font-size:11px;font-weight:700;color:#33691E;background:#E6F4D2;border-radius:4px;padding:0 5px;white-space:nowrap}
.bs-그림 svg{width:100%;height:auto;max-height:52vh;display:block;background:#fff}
.bs-그림 .pg text{font-family:ui-monospace,SFMono-Regular,Menlo,monospace;fill:#1a1a19}
.bs-그림 .pg .t1{font-size:4.2px;font-weight:600}.bs-그림 .pg .t2{font-size:3.4px}.bs-그림 .pg .t3{font-size:2.9px;fill:#FF3B30}.bs-그림 .pg .t4{font-size:2.6px;fill:#787774}.bs-그림 .pg .t5{font-size:2.2px;fill:#9b9a97}
.bs-그림 .pg .ln{fill:none;stroke:#1A1A19;stroke-width:.25}.bs-그림 .pg .ln2{stroke:#1A1A19;stroke-width:.18}.bs-그림 .pg .dim{stroke:#FF3B30;stroke-width:.18}
.bs-그림 .pg .구멍{fill:#1A1A19}.bs-그림 .pg .뒷구멍{fill:none;stroke:#1A1A19;stroke-width:.2;stroke-dasharray:.6 .4}.bs-그림 .pg .숨은{fill:none;stroke:#9b9a97;stroke-width:.15;stroke-dasharray:.6 .4}
.bs-표{border-collapse:collapse;margin:8px 0;width:100%}.bs-표 th,.bs-표 td{border:1px solid #e9e9e7;padding:5px 8px;text-align:left;font-size:13px}.bs-표 th{background:#f7f7f5;font-weight:500;color:#787774;width:30%}
.bs-큰{font-size:18px;font-weight:700}
.bs-차{color:#d44c47;font-weight:600}
.bs-단추{display:flex;gap:8px;margin-top:10px;flex-wrap:wrap}
.bs-단추 button{border-radius:8px;padding:8px 14px;font-size:13px;cursor:pointer;border:1px solid #d9d9d6;background:#fff;color:#1a1a19}
.bs-단추 .bs-예{background:#1a1a19;color:#fff;border-color:#1a1a19}
.bs-메뉴{position:fixed;z-index:9991;background:#fff;border:1px solid #d9d9d6;border-radius:8px;box-shadow:0 6px 20px rgba(0,0,0,.15);padding:4px;min-width:150px}
.bs-메뉴 button{display:block;width:100%;text-align:left;border:0;background:none;padding:7px 10px;border-radius:6px;font-size:13px;cursor:pointer;color:#1a1a19}
.bs-메뉴 button:hover{background:#f1f1ef}
td[data-k="보링수량"].보링연결{position:relative}
td[data-k="보링수량"].보링짝다름{box-shadow:inset 0 0 0 2px #f2a15a}
td[data-k="보링수량"].보링연결::after{content:'';position:absolute;right:2px;top:2px;width:6px;height:6px;border-radius:50%;background:#2383e2}
@media (max-width:760px){.bs-막{padding:0;align-items:stretch}.bs-창{border-radius:0;max-height:100vh;height:100vh}.bs-몸{flex-direction:column;overflow:auto}
  .bs-목{border-right:0;border-top:1px solid #e9e9e7;overflow:visible;order:2}.bs-보{overflow:visible;order:1}.bs-그림 svg{max-height:45vh}}
`;
document.head.insertAdjacentHTML('beforeend', '<style>' + css + '</style>');

/* ── 연결 표시 — 보링칠 뒤에 파란 점(연결된 칸) ── */
const 연결값 = p => { try{ const v = 값(p, '보링파일'); return v ? JSON.parse(v) : null; }catch(e){ return null; } };
/* 측판 짝(사장님 12-01 「공용으로 확인 입력시 같은짝에도 동일파일 적용해줘」) — 같은 표 「모품목(상위 품번)」 같은 줄 중 부속명이 측판L ↔ 측판R 인 줄 */
const 머글자 = c => [...c.childNodes].filter(n => !(n.classList && n.classList.contains('열빨'))).map(n => n.textContent).join('').trim();   /* 열 제목 빨강 수(.열빨) 뺀 머리 글자 */
function 표칸(t){ const 머 = [...t.tHead.rows[t.tHead.rows.length - 1].cells].map(머글자); return { 품: 머.indexOf('품명'), 모: 머.findIndex(h => h.startsWith('모품목')) }; }
function 줄부속(tr, 칸){ const p = tr.dataset.p; return String((typeof 공꼬리 !== 'undefined' && 공꼬리.get && 공꼬리.get(p)) || ((칸.품 >= 0 && tr.cells[칸.품]) ? tr.cells[칸.품].textContent.trim().split('_').pop() : '') || '').trim(); }
function 짝줄들(tr){
    const t = tr.closest('table'); if(!t || !t.tHead) return null; const 칸 = 표칸(t); if(칸.모 < 0) return null;
    const 부 = 줄부속(tr, 칸), 반대 = 부 === '측판L' ? '측판R' : 부 === '측판R' ? '측판L' : ''; if(!반대) return null;
    const 모 = tr.cells[칸.모] && tr.cells[칸.모].textContent.trim(); if(!모) return [];
    return [...t.querySelectorAll('tbody tr')].filter(r => r !== tr && r.dataset.p && r.cells[칸.모] && r.cells[칸.모].textContent.trim() === 모 && 줄부속(r, 칸) === 반대
        && r.querySelector('td[data-k="보링수량"][data-반="1"]'));
}
const 공용파일 = 길 => 이름부속(파일이름(길)).has(측판공);
/* 짝 줄에 넣어도 되나 — 막힘·다른 값이면 까닭 */
function 짝막힘(짝tr, 연){
    const td = 짝tr.querySelector('td[data-k="보링수량"][data-반="1"]'), q = 짝tr.dataset.p;
    if(!td.classList.contains('편')) return '입력 막힘';
    let 그연 = null; try{ 그연 = 원값(q, '보링파일') ? JSON.parse(원값(q, '보링파일')) : null; }catch(e){}
    if(그연 && 그연.열쇠 !== 연.열쇠) return '다른 보링파일 연결 — ' + 파일이름(그연.길);
    const 수 = 원값(q, '보링수량'); if(수 !== '' && 수 !== String(연.수)) return '넣은 보링수량 ' + 수 + ' 이(가) 있음';
    return '';
}
function 연결칠(){
    const 통 = typeof 받은 !== 'undefined' && 받은[품목시트]; if(!통 || !통.querySelectorAll) return;
    통.querySelectorAll('td[data-k="보링수량"][data-반="1"]').forEach(td => {
        const c = 연결값(td.parentNode.dataset.p);
        td.classList.toggle('보링연결', !!c);
        if(c && td.classList.contains('편') && !/보링파일 연결/.test(td.title || '')) td.title = (td.title ? td.title + '\n' : '') + '보링파일 연결 — ' + c.길 + ' · 오른쪽 단추 「연결된 도면 보기」';
    });
    /* 공용 side 파일을 확인한 측판 줄의 짝에 다른 값이 있으면 짝 칸 주황(덮어쓰지 않음 · 까닭 마우스) */
    통.querySelectorAll('td.보링짝다름').forEach(td => { td.classList.remove('보링짝다름'); if(td.dataset.짝글 && td.title) td.title = td.title.replace(td.dataset.짝글, '').replace(/\n$/, ''); delete td.dataset.짝글; });
    통.querySelectorAll('td[data-k="보링수량"][data-반="1"]').forEach(td => {
        const c = 연결값(td.parentNode.dataset.p); if(!c || c.짝 || !공용파일(c.길)) return;
        const 짝 = 짝줄들(td.parentNode); if(!짝 || 짝.length !== 1) return;
        const 왜 = 짝막힘(짝[0], c); if(!왜) return;
        const 짝td = 짝[0].querySelector('td[data-k="보링수량"][data-반="1"]'), 글 = '짝 ' + td.parentNode.dataset.p + ' 에 공용 보링파일 ' + 파일이름(c.길) + '(' + c.수 + '개) 확인 — 이 칸에 안 넣음: ' + 왜;
        짝td.classList.add('보링짝다름'); 짝td.dataset.짝글 = 글; 짝td.title = (짝td.title ? 짝td.title + '\n' : '') + 글;
    });
}
if(typeof 보링칠 === 'function'){ const 원 = 보링칠; 보링칠 = function(){ const r = 원.apply(this, arguments); try{ 연결칠(); }catch(e){} return r; }; }

/* ── 오른쪽 단추 메뉴 ── */
let 메뉴 = null;
const 메뉴닫기 = () => { if(메뉴){ 메뉴.remove(); 메뉴 = null; } };
document.addEventListener('contextmenu', e => {
    const td = e.target.closest && e.target.closest('td[data-k="보링수량"][data-반="1"]');
    if(!td || !td.closest('#속')) return;
    e.preventDefault(); 메뉴닫기();
    const p = td.parentNode.dataset.p, 켬 = td.classList.contains('편'), c = 연결값(p);
    메뉴 = document.createElement('div'); 메뉴.className = 'bs-메뉴';
    메뉴.innerHTML = (켬 ? '<button data-a="찾">검색</button>' : '<button disabled style="color:#9b9a97">검색 — ' + _e(td.dataset.알림 || td.title || '입력 막힘') + '</button>')
        + (c ? '<button data-a="봄">연결된 도면 보기</button>' : '');
    document.body.appendChild(메뉴);
    const r = 메뉴.getBoundingClientRect();
    메뉴.style.left = Math.min(e.clientX, innerWidth - r.width - 8) + 'px';
    메뉴.style.top = Math.min(e.clientY, innerHeight - r.height - 8) + 'px';
    메뉴.addEventListener('click', ev => { const a = ev.target.closest('button[data-a]'); if(!a) return; 메뉴닫기();
        열기(td, a.dataset.a === '봄' ? 'linked' : 'search'); });
}, true);
document.addEventListener('mousedown', e => { if(메뉴 && !메뉴.contains(e.target)) 메뉴닫기(); }, true);
document.addEventListener('keydown', e => { if(e.key === 'Escape'){ if(메뉴) 메뉴닫기(); else if(창) 닫기(); } });

/* v19 폰: 오른쪽 단추가 없음 → 보링수량 칸을 누르면 뜨는 띠(터치범위.js)에 「보링파일」 */
let 띠칸 = null;
document.addEventListener('pointerup', e => { if(e.pointerType !== 'touch') return; const 띠 = document.querySelector('.터치띠'); if(!띠 || 띠.contains(e.target)) return;
    const td = e.target.closest && e.target.closest('#속 td[data-k="보링수량"][data-반="1"]'); 띠칸 = td && td.classList.contains('편') ? td : null;
    let b = 띠.querySelector('[data-a="보링"]');
    if(띠칸 && !b){ b = document.createElement('button'); b.type = 'button'; b.dataset.a = '보링'; b.textContent = '보링파일';
        b.addEventListener('click', ev => { ev.stopPropagation(); const 칸 = 띠칸 && 띠칸.isConnected ? 띠칸 : null; if(칸) 열기(칸, 'search'); }); 띠.appendChild(b); }
    if(b) b.style.display = 띠칸 ? '' : 'none'; }, true);

/* ── 창 ── */
let 창 = null, 상 = null;
/* v13(12-11) 폰·태블릿 — 창 = 보이는 화면(자판 위)만큼 */
function 창맞춤(){ const v = window.visualViewport; if(!창 || !v || !matchMedia('(pointer:coarse)').matches) return;
    Object.assign(창.style, { top:v.offsetTop + 'px', bottom:'auto', height:v.height + 'px', boxSizing:'border-box' });
    창.querySelector('.bs-창').style.maxHeight = '100%'; }
if(window.visualViewport) for(const ev of ['resize', 'scroll']) visualViewport.addEventListener(ev, 창맞춤);
function 닫기(){ if(창){ 창.remove(); 창 = null; 상 = null; } }
function 열기(td, 처음){
    닫기();
    const tr = td.parentNode, p = tr.dataset.p, 규 = td.dataset.규 || '';
    const 품명 = (() => { const t = tr.closest('table'); if(!t) return ''; const 머 = [...t.tHead.rows[t.tHead.rows.length - 1].cells].map(머글자);
        const i = 머.indexOf('품명'); return i >= 0 && tr.cells[i] ? tr.cells[i].textContent.trim() : ''; })();
    const 부속 = String((typeof 공꼬리 !== 'undefined' && 공꼬리.get && 공꼬리.get(p)) || 품명.split('_').pop() || '').trim().toLowerCase();
    /* 같은 제품(품목등록업로드 「모품목(상위 품번)」 같은 줄) 다른 부속에 확인된 보링파일 폴더 — 사장님(12-01) 「…선택된 파일의 동일폴더 또는 그 직전폴더의 파일의 부속명을 확인하여 입력탄의 부속명과 일치성이 확인되면 해당 부속 검색의 1순위 … 입력칸 같은제품 안에만 해당」
       연결 값(손 값 「보링파일」)을 열 때마다 읽음 → 확인·지움·바꿈을 그대로 따라감 · 여러 부속이 다른 폴더면 모두 */
    const 기준 = (() => { const t = tr.closest('table'); if(!t) return []; const 머 = [...t.tHead.rows[t.tHead.rows.length - 1].cells].map(c => c.textContent.trim());
        const mi = 머.findIndex(h => h.startsWith('모품목')); if(mi < 0) return []; const 모 = (tr.cells[mi] && tr.cells[mi].textContent.trim()) || ''; if(!모) return [];
        const 들 = []; for(const r of t.querySelectorAll('tbody tr')){ if(r === tr || !r.dataset.p || !r.cells[mi] || r.cells[mi].textContent.trim() !== 모) continue;
            const c = 연결값(r.dataset.p); if(!c || !c.길) continue; const 폴 = 폴더길(c.길).join('/');
            if(!들.some(x => x.폴 === 폴)) 들.push({ 폴, 부모: 폴더길(c.길).slice(0, -1).join('/'), 길: c.길 }); }
        return 들; })();
    const 부속보임 = String((typeof 공꼬리 !== 'undefined' && 공꼬리.get && 공꼬리.get(p)) || 품명.split('_').pop() || '').trim();
    상 = { p, 규, 품명, 부속, 부속보임, 기준, 지금길: [], 찾: '', 고른: null, 처음 };
    창 = document.createElement('div'); 창.className = 'bs-막';
    창.innerHTML = `<div class="bs-창" role="dialog" aria-label="보링파일 검색"><div class="bs-머"><b>보링파일</b><span class="bs-줄">${상.부속보임 ? '<span class="bs-부">' + _e(상.부속보임) + '</span> ' : ''}${_e([품명, p, 규 && ('규격 ' + 규)].filter(Boolean).join(' · '))}</span><button class="bs-닫" title="닫기">×</button></div>
      <div class="bs-몸"><div class="bs-목"></div><div class="bs-보 bs-빔"></div></div></div>`;
    document.body.appendChild(창); 창맞춤();
    창.querySelector('.bs-닫').onclick = 닫기;
    창.addEventListener('mousedown', e => { if(e.target === 창) 닫기(); });
    창.querySelector('.bs-목').addEventListener('click', 목누름);
    창.querySelector('.bs-목').addEventListener('input', e => { if(e.target.classList.contains('bs-찾')){ 상.찾 = e.target.value; 목그리기(true); } });
    창.querySelector('.bs-보').addEventListener('click', 보누름);
    목그리기();
    목록읽기().then(() => { if(!창) return;
        if(처음 === 'linked'){ const c = 연결값(p); if(c){ 상.지금길 = 폴더길(c.길); 연결보기(c); } }
        목그리기(); });
}
function 목그리기(찾는중){
    const 목 = 창 && 창.querySelector('.bs-목'); if(!목) return;
    if(!파일들){ 목.innerHTML = '<div class="bs-말">' + _e(읽기탓 || '보링파일 목록을 읽는 중입니다') + '</div>'; return; }
    const 바 = (f, 길보임) => { const k = 크기 && 크기.get(f.열쇠);   /* 텍스트 목록 한 줄(사장님 「폴더와 파일이 구분된 텍스트 목록」) — 폴더 안에선 길 안 붙임 */
        const 정 = 맞는정도(f, 상.부속), 맞 = 정 === 2, 부 = 부속글(f), 기 = 정 && 기준폴더(f), 크다름 = 기 && !비슷(상.규, k);
        return `<button type="button" class="bs-바${상.고른 === f.열쇠 ? ' on' : ''}${맞 ? ' bs-맞' : 정 ? ' bs-공' : ''}${기 ? ' bs-폴맞' : ''}" data-key="${_e(f.열쇠)}"${부 ? ' title="파일명 낱말 = ' + _e(부) + (맞 ? ' — 이 칸 부속명 ' + _e(상.부속보임) + ' 과 같음' : 정 ? ' — 이 칸 ' + _e(상.부속보임) + ' 에 쓸 수 있는 공용(2순위)' : '') + (기 ? '\n같은 제품에서 확인한 파일 폴더 — ' + _e(파일이름(기.길)) + ' (' + _e(기.폴 || '보링파일') + ')' : '') + (크다름 ? '\n사이즈가 이 칸 규격 ' + _e(상.규 || '—') + ' 과 2mm 넘게 다름' : '') + '"' : ''}><span class="bs-표지">파일</span><span class="bs-t">${_e(파일이름(f.길))}${길보임 ? '<i>' + _e(폴더길(f.길).join(' › ')) + '</i>' : ''}</span>`
            + (부 ? `<span class="bs-부${맞 ? ' bs-부맞' : 정 ? ' bs-부공' : ''}">${_e(부)}</span>` : '')
            + `<span class="bs-n${크다름 ? ' bs-크다름' : ''}">${k ? _e(수글(k.W) + '×' + 수글(k.H) + '×' + 수글(k.T) + ' · ' + k.수 + '개') : ''}</span>${날표(원본때(f))}</button>`; };
    let h = '';
    if(!찾는중) h += `<input class="bs-찾" type="search" placeholder="파일·폴더 이름 찾기" value="${_e(상.찾)}">`;
    const 폴순 = f => (맞는정도(f, 상.부속) && 기준폴더(f)) ? 1 : 0;   /* ① 같은 제품 확인 폴더 안 + 부속명 일치(사이즈 안 맞아도) */
    const 차합 = f => { const k = 크기.get(f.열쇠), c = k && 견줌(상.규, k.W, k.H); return c ? c.차[0] + c.차[1] : 1e9; };
    const 비슷들 = 크기 && 크기.size ? 파일들.filter(f => 비슷(상.규, 크기.get(f.열쇠)) || 폴순(f)).sort((x, y) => (폴순(y) - 폴순(x)) || (맞는정도(y, 상.부속) - 맞는정도(x, 상.부속)) || 차합(x) - 차합(y) || x.길.localeCompare(y.길, 'ko')) : [];   /* ① 같은 제품 확인 폴더 + 부속명 → ② 부속명 + 사이즈 유사 → ③ 사이즈 유사(차이 작은 것 먼저) */
    const 아래 = [];
    if(상.찾.trim()){
        const q = 상.찾.trim().toLowerCase(), 맞 = 파일들.filter(f => f.길.toLowerCase().includes(q));
        아래.push(`<div class="bs-h">찾은 파일 ${맞.length}</div>` + (맞.slice(0, 300).map(f => 바(f, true)).join('') || '<div class="bs-말">없음</div>') + (맞.length > 300 ? '<div class="bs-말">앞 300개만 — 더 좁혀 찾으세요</div>' : ''));
    } else {
        아래.push('<div class="bs-비슷"><div class="bs-h">규격 ' + _e(상.규 || '—') + ' ±2mm 파일 ' + 비슷들.filter(f => 비슷(상.규, 크기.get(f.열쇠))).length + (비슷들.some(f => 폴순(f) && !비슷(상.규, 크기.get(f.열쇠))) ? ' · 같은 제품 폴더 ' + 비슷들.filter(f => 폴순(f) && !비슷(상.규, 크기.get(f.열쇠))).length : '') + '</div>'
            + (크기 && 크기.size ? (비슷들.map(f => 바(f, true)).join('') || '<div class="bs-말">없음</div>') : '<div class="bs-말">사이즈 색인이 아직 없습니다</div>') + '</div>');
        const n = 상.지금길.length, 폴더 = new Map(), 파 = [], 폴때 = new Map();
        for(const f of 파일들){ const 조 = 폴더길(f.길); if(상.지금길.some((x, i) => 조[i] !== x)) continue;
            if(조.length > n){ 폴더.set(조[n], (폴더.get(조[n]) || 0) + 1); const 때 = 원본때(f); if(때 && 때 > (폴때.get(조[n]) || 0)) 폴때.set(조[n], 때); }
            else 파.push(f); }
        const 순 = (a, b) => a.localeCompare(b, 'ko');
        const 먼저 = (ta, tb, 뒤) => (ta && tb) ? (tb - ta || 뒤) : ta ? -1 : tb ? 1 : 뒤;   /* v8 원본 수정일 최근 순 · 날짜 없으면 뒤 가나다 */
        아래.push('<div class="bs-길"><button data-up="0">보링파일</button>' + 상.지금길.map((x, i) => ' › <button data-up="' + (i + 1) + '">' + _e(x) + '</button>').join('') + '</div>'
            + [...폴더.entries()].sort((a, b) => 먼저(폴때.get(a[0]), 폴때.get(b[0]), 순(a[0], b[0]))).map(([이름, 수]) => `<button type="button" class="bs-바 bs-폴" data-into="${_e(이름)}"><span class="bs-표지">폴더</span><span class="bs-t">${_e(이름)}</span><span class="bs-n">${수}개</span>${날표(폴때.get(이름))}</button>`).join('')
            + 파.sort((a, b) => 먼저(원본때(a), 원본때(b), 순(a.길, b.길))).map(f => 바(f)).join(''));
    }
    if(찾는중){ 목.querySelectorAll(':scope > :not(.bs-찾)').forEach(x => x.remove()); 목.insertAdjacentHTML('beforeend', 아래.join('')); }
    else 목.innerHTML = h + 아래.join('');
}
function 목누름(e){
    const b = e.target.closest('button'); if(!b) return;
    if(b.dataset.up != null){ 상.지금길 = 상.지금길.slice(0, +b.dataset.up); 목그리기(); return; }
    if(b.dataset.into != null){ 상.지금길 = 상.지금길.concat(b.dataset.into); 목그리기(); return; }
    if(b.dataset.key){ 파일보기(b.dataset.key); }
}
let 차례 = 0;
function 파일보기(열쇠){
    const f = 파일들.find(x => x.열쇠 === 열쇠); if(!f) return;
    상.고른 = 열쇠; const 이번 = ++차례;
    창.querySelectorAll('.bs-바[data-key]').forEach(b => b.classList.toggle('on', b.dataset.key === 열쇠));   /* 목록은 그대로 — 다른 파일을 바로 고를 수 있게 */
    const 보 = 창.querySelector('.bs-보'); 보.classList.remove('bs-빔');
    보.innerHTML = '<div class="bs-말">' + _e(파일이름(f.길)) + ' — 읽는 중입니다</div>';
    속읽기(열쇠).then(({ 그림 }) => { if(!창 || 이번 !== 차례) return;
        보.innerHTML = 보기글({ 길: f.길, W: 그림.W, H: 그림.H, T: 그림.T, 수: 합계(그림), 수직: 그림.수량 && 그림.수량.수직, 수평: 그림.수량 && 그림.수량.수평, 못: 그림.못그린 }, 그림.svg, true);
    }).catch(e => { if(창 && 이번 === 차례) 보.innerHTML = '<div class="bs-말">' + _e((e && e.message) || '읽지 못했습니다') + '</div>'; });
}
function 보기글(c, svg, 새것){
    const 견 = 견줌(상.규, c.W, c.H);
    const 차글 = 견 ? 견.차.map((d, i) => { const t = (Math.round(d * 10) / 10) + 'mm'; return d > 오차 ? '<span class="bs-차">' + t + '</span>' : t; }).join(' · ') + (견.돌림 ? ' (가로·세로 돌려 견줌)' : '') : '—';
    return (svg ? '<div class="bs-그림">' + svg + '</div>' : '<div class="bs-단추"><button data-a="그림">도면 그리기</button></div>')
        + '<table class="bs-표">'
        + '<tr><th>파일</th><td>' + _e(파일이름(c.길)) + '<br><span style="color:#9b9a97;font-size:11px">' + _e(폴더길(c.길).join(' › ')) + '</span></td></tr>'
        + '<tr><th>도면 사이즈</th><td>' + _e(수글(c.W) + ' × ' + 수글(c.H) + ' × ' + 수글(c.T)) + '</td></tr>'
        + '<tr><th>이 칸 규격</th><td>' + _e(상.규 || '—') + '</td></tr>'
        + '<tr><th>차이</th><td>' + 차글 + '</td></tr>'
        + '<tr><th>보링 합계</th><td><span class="bs-큰">' + _e(c.수 == null ? '—' : c.수) + '</span> 개' + (c.수직 != null ? ' <span style="color:#787774">(수직 ' + c.수직 + ' · 수평 ' + c.수평 + ')</span>' : '') + (c.못 ? ' <span class="bs-차">(못 그린 줄 ' + c.못 + ')</span>' : '') + '</td></tr>'
        + (c.때 ? '<tr><th>확인한 때</th><td>' + _e(c.때) + '</td></tr>' : '')
        + '</table><div class="bs-단추">'
        + (새것 ? (c.수 == null ? '<span class="bs-차">보링 합계를 못 셌습니다</span> ' : '<button class="bs-예" data-a="확인">확인 — 보링수량 ' + _e(c.수) + ' 입력</button>') + '<button data-a="취소">취소</button>'
                : '<button data-a="찾기">다른 파일 찾기</button><button data-a="닫기">닫기</button>')
        + '</div>';
}
function 연결보기(c){
    상.고른 = c.열쇠; 상.연결 = c;
    const 보 = 창.querySelector('.bs-보'); 보.classList.remove('bs-빔');
    보.innerHTML = '<div class="bs-h">연결된 도면</div>' + 보기글(c, null, false);
}
function 보누름(e){
    const b = e.target.closest('button[data-a]'); if(!b) return;
    const a = b.dataset.a;
    if(a === '취소' || a === '찾기'){ 상.고른 = null; 상.연결 = null; ++차례; const 보 = 창.querySelector('.bs-보'); 보.classList.add('bs-빔'); 보.innerHTML = ''; 목그리기(); return; }
    if(a === '닫기'){ 닫기(); return; }
    if(a === '그림'){ const c = 상.연결; if(!c) return; const 이번 = ++차례; b.textContent = '읽는 중…'; b.disabled = true;
        속읽기(c.열쇠).then(({ 그림 }) => { if(!창 || 이번 !== 차례) return; 창.querySelector('.bs-보').innerHTML = '<div class="bs-h">연결된 도면</div>' + 보기글(c, 그림.svg, false); })
            .catch(er => { b.textContent = (er && er.message) || '읽지 못했습니다'; }); return; }
    if(a === '확인'){ const f = 파일들.find(x => x.열쇠 === 상.고른), r = 속캐시.get(상.고른); if(!f || !r) return;
        const d = new Date(), 때 = new Date(d - d.getTimezoneOffset() * 6e4).toISOString().slice(0, 16).replace('T', ' ');
        const 전수 = 합계(r.그림); if(전수 == null) return;
        const 두m = String((typeof 값 === 'function' ? 값(상.p, '보드두께') : '') || '').match(/\d+(?:\.\d+)?/), 둘 = 두장T(r.그림.T, 두m ? +두m[0] : 0), 수 = 둘 ? 전수 / 2 : 전수;   /* v14 두 장 겹친 파일 = 장당 ÷2 */
        const 연 = Object.assign({ 열쇠: f.열쇠, 길: f.길, W: r.그림.W, H: r.그림.H, T: r.그림.T, 수, 때 }, 둘 ? { 둘: true, 합: 전수 } : {});
        const p = 상.p, 내tr = (document.querySelector('#속 tr[data-p="' + CSS.escape(p) + '"] td[data-k="보링수량"][data-반="1"]') || {}).parentNode; 닫기();
        const 넣을 = [{ p, k: '보링수량', v: String(연.수) }, { p, k: '보링파일', v: JSON.stringify(연) }];
        if(내tr && 공용파일(연.길)){ const 짝 = 짝줄들(내tr);   /* 공용 side 파일 = 짝 하나일 때만 · 막힘·다른 값이면 안 넣음(연결칠이 주황) */
            if(짝 && 짝.length === 1 && !짝막힘(짝[0], 연)){ const q = 짝[0].dataset.p;
                넣을.push({ p: q, k: '보링수량', v: String(연.수) }, { p: q, k: '보링파일', v: JSON.stringify(Object.assign({}, 연, { 짝: p })) }); } }
        바꿈(넣을);
        try{ 보링칠(); 기본꼭칠(); }catch(er){}
    }
}
/* v11(12-09) 보링수량 칸 드롭 참고 — 사장님(기존 질문표 24, 그대로) 「보링파일 유사사이즈의 보링수량을 보여줘」 · 17 「파일의 가로 세로값과 두께를 매칭해서 선택하는 편이 사람으로서 편함」
   후보 = 규격 ±2mm(돌려도) · 파일명 부속명 맞음(맞는정도>0) · 두께 같음, 또는 두께 2배(두 장 겹친 파일 = 보링 합계 ÷2) · old 폴더 뺀 목록 · 색인 boring_bpp_size 합계.
   부속명 끝 L·R·S(고정선반L · 고정선반S 등, 측판 빼고)는 떼고도 봄(파일명 rack = 고정선반).
   목록이 아직 안 왔으면 null 을 돌리고 받은 뒤 「보링참고읽음」 을 한 번 쏨(영림원품목등록 보링칠 이 다시 칠함). 쓰기 없음. */
/* v14(12-14) 사장님 「두께 입력으로 인한 - 상식적으로 36 두께는 보링 작업에 존재하지 않아요 이를 기반으로 - 부속한개당 보링합계가 잘 계산된건지 확인하고 근거가 확실하면 수정해 주시겠어요?」 —
   원본 bpp 확인: LPZ 36 = 18T 두 장을 겹쳐 한 번에 뚫는 파일(수평 구멍 Z = 9·27 = 두 장 각 가운데 · 수직 = 윗면·아랫면에 나뉨 · 이름 「& 」「up.down」「2 piece」「36t」).
   장당 = 합계 ÷2 맞음(블랑 1200/800 상판 20→10 · 고정선반 24→12 · 지판 20→10 = 1piece 파일·로앤 보링규격과 같음 · 킨포크 28T 상판 LPZ 56 16→8 = 1piece 28t 8).
   ① 보드두께 빈칸이어도 LPZ 36(35.5~37) 파일 = ÷2.
   ② 두 번 뚫는 짝 = 같은 폴더 · 이름이 「1」↔「2」 한 글자만 다름 · W·H·T 같음 · 두 장 겹친 두께 → 한 장 = (두 파일 합계) ÷2 한 줄로(블랑 762 고정선반 -1 16 + -2 8 → 12 · 762 지판 -1 4 + -2 16 → 10 = 로앤 12·10). 18T 짝은 근거 없어 그대로. */
const 두장T = (kT, T) => kT != null && (T ? Math.abs(kT - 2 * T) <= 0.5 : kT >= 35.5 && kT <= 37);
const 짝이름 = 길 => String(길).split('/').pop().toLowerCase().replace(/\.bpp$/, '').replace(/-?\s*copy/g, '').replace(/[^0-9a-z]/g, '');
function 짝합침(목){
    const 쓴 = new Set(), 낸 = [];
    목.forEach((a, i) => { if(쓴.has(i)) return;
        if(a.둘){ const 폴 = a.길.slice(0, a.길.lastIndexOf('/')), na = 짝이름(a.길);
            const j = 목.findIndex((b, jj) => jj !== i && !쓴.has(jj) && b.둘 && b.길.slice(0, b.길.lastIndexOf('/')) === 폴 && Math.abs(b.W - a.W) <= 0.5 && Math.abs(b.H - a.H) <= 0.5 && Math.abs(b.T - a.T) <= 0.5
                && (() => { const nb = 짝이름(b.길); if(nb.length !== na.length) return false; let d = 0, ok = true; for(let k = 0; k < na.length; k++) if(na[k] !== nb[k]){ d++; if(!((na[k] === '1' && nb[k] === '2') || (na[k] === '2' && nb[k] === '1'))) ok = false; } return ok && d === 1; })());
            if(j >= 0){ const b = 목[j]; 쓴.add(i); 쓴.add(j); 낸.push(Object.assign({}, a, { 수: (a.원 + b.원) / 2, 길: a.길 + ' + ' + b.길.split('/').pop(), 짝: true, 미: true, 까닭: '두 번 뚫는 짝 — 두 번 사이 위·아래 판이 바뀌는지 파일에 단서 없음(두 합계 ÷2)' })); return; } }
        쓴.add(i); 낸.push(a); });
    return 낸;
}
/* v15(12-14) 사장님 「두장이 겹친 경우 상하 작업량을 따로 기록 할 수 있는지 … 경우에따라 두장이 겹치더라도 상 하 보링 수량등 작업이 다를 수 있습니다」 · 「보링파일안에 부속 1개의 두께를 특징할 수 있는 단서가 있는지 … 단 해당 파일의 단서가 확실한 경우」 —
   두 장 파일(짝 아닌 것) = 파일 속을 받아 보링도면.두장세기(윗면·아랫면 깊이 ≤ 한 장 · 옆면 높이 두 반 · 이름) → 확실 = 위 판·아래 판 값(같으면 하나, 다르면 상·하 둘) · 애매·단서 없음·읽는 중 = 합계 ÷2 그대로 + 미(확인 안 됨, 까닭). 짝 = ÷2 그대로 + 미. */
const 두장셈 = new Map(), 두장요청 = new Set(); let 두장틀 = 0;
function 두장받기(열쇠){ if(두장셈.has(열쇠) || 두장요청.has(열쇠)) return; 두장요청.add(열쇠);
    속읽기(열쇠).then(r => { const f = 파일들.find(x => x.열쇠 === 열쇠); 두장셈.set(열쇠, window.보링도면.두장세기 ? window.보링도면.두장세기(r.것, { W: r.그림.W, H: r.그림.H, T: r.그림.T }, f ? 파일이름(f.길) : '') : null); })
        .catch(() => { 두장셈.set(열쇠, { 판정: '없음', 까닭: '파일 속을 못 읽음' }); })
        .then(() => { clearTimeout(두장틀); 두장틀 = setTimeout(() => document.dispatchEvent(new Event('보링참고읽음')), 300); }); }
function 두장펼침(목){
    const 낸 = [];
    for(const a of 목){ if(!a.둘 || a.짝){ 낸.push(a); continue; }
        const c = 두장셈.get(a.열쇠 + (a.종 || '')); if(c === undefined){ 두장받기(a.열쇠); 낸.push(Object.assign({}, a, { 미: true, 까닭: '파일 읽는 중' })); continue; }
        if(!c || c.판정 !== '확실'){ 낸.push(Object.assign({}, a, { 미: true, 까닭: c ? '두 장 ' + c.판정 + ' — ' + c.까닭 : '두 장 셈 못 함' })); continue; }
        const 근 = '두 장 확실 — ' + c.단서.join(' · ');
        if(c.상 === c.하) 낸.push(Object.assign({}, a, { 수: c.상, 근 }));
        else 낸.push(Object.assign({}, a, { 수: c.상, 쪽: '상', 근 }), Object.assign({}, a, { 수: c.하, 쪽: '하', 근 })); }
    return 낸;
}
/* v20(12-27) 사장님 「이 파일에서 보링 사이즈가 35파이 인게 경첩보링이고 나머지가 일반보링이야」 — 도어 줄 = 파일 속 구멍을 35파이(종 '경첩')와 나머지(종 '일반')로 나눠 셈. 못 받은 파일 = 받은 뒤 「보링참고읽음」.
   shortcut: 도어 줄만 나눔(도어 아닌 줄은 색인 합계 그대로), 다른 부속에도 35파이가 나오면 색인에 지름별 수를 더할 것 */
const 종셈 = new Map(), 종요청 = new Set();
function 종나눔(것, 판, 이름){   /* → { 경첩:{ 수, 두장 }, 일반:{ 수, 두장 } } */
    const 도 = window.보링도면, 경첩이 = 줄 => { const a = 도.펴기(줄, 판, 것.변수 || {}); return !!(a && a[0] && Math.abs(a[0].dia - 35) < 0.5); }, 답 = {};
    for(const 종 of ['경첩', '일반']){ const 몫 = Object.assign({}, 것, { 가공: (것.가공 || []).filter(g => !(g.읽음 && g.켜짐 && 도.구멍이름[g.이름]) || 경첩이(g) === (종 === '경첩')) });
        답[종] = { 수: 도.세기(몫, 판).합계, 두장: 도.두장세기(몫, 판, 이름) }; }
    return 답;
}
function 종받기(f){ if(종요청.has(f.열쇠)) return; 종요청.add(f.열쇠);
    속읽기(f.열쇠).then(r => { const 답 = 종나눔(r.것, { W: r.그림.W, H: r.그림.H, T: r.그림.T }, 파일이름(f.길)); 종셈.set(f.열쇠, 답); for(const 종 of ['경첩', '일반']) 두장셈.set(f.열쇠 + 종, 답[종].두장); })
        .catch(() => { 종셈.set(f.열쇠, null); })
        .then(() => { clearTimeout(두장틀); 두장틀 = setTimeout(() => document.dispatchEvent(new Event('보링참고읽음')), 300); }); }
/* 폴더 이름이 이 제품인가 — 브랜드·종류 낱말이 서로 똑같고, 숫자가 든 가장 가까운 폴더에 제품명 숫자(600·1200…)가 있을 때만 */
const 브랜드 = [['오캄', /okam/], ['블랑', /bl[ae]ng/], ['알렉스', /alex/], ['킨포', /kinf/]], 종류 = [['상부장', /sangbujang/], ['하부장', /habujang/]];
function 제품폴더(길, 제품명){ const 폴 = 폴더길(길).map(x => x.toLowerCase()), 글 = 폴.join('/'), 명 = String(제품명 || '').normalize('NFC'), 수 = 명.match(/\d{3,4}/g) || [];
    const 같 = 목 => 목.every(([한, 영]) => 명.includes(한) === 영.test(글)), 가까 = [...폴].reverse().find(x => /\d{3}/.test(x)) || '', 가수 = 가까.match(/\d{3,4}/g) || [];
    return 수.length > 0 && 브랜드.some(([한]) => 명.includes(한)) && 종류.some(([한]) => 명.includes(한)) && 같(브랜드) && 같(종류) && 수.every(n => 가수.includes(n)); }
let 참고쏨 = false;
function 참고(규, 부속, 두께, 종){
    if(!파일들 || !크기){ if(!참고쏨){ 참고쏨 = true; 목록읽기().then(() => { if(파일들) document.dispatchEvent(new Event('보링참고읽음')); else 참고쏨 = false; }); } return null; }
    const 부 = String(부속 || '').trim().toLowerCase(), 밑부 = /^측판/.test(부) ? '' : /^도어./.test(부) ? '도어' : 부.replace(/[lrs]$/, '') !== 부 ? 부.replace(/[lrs]$/, '') : '', m = String(두께 || '').match(/\d+(?:\.\d+)?/), T = m ? +m[0] : 0, 목 = [], 나눔 = 종 && /^도어|도어$/.test(부);
    if(종 === '경첩' && !나눔) return [];
    for(const f of 파일들){ const k = 크기.get(f.열쇠); if(!k || k.수 == null || !비슷(규, k) || !(맞는정도(f, 부) || (밑부 && 맞는정도(f, 밑부)))) continue;
        let 원 = k.수; if(나눔){ const c = 종셈.get(f.열쇠); if(c === undefined){ 종받기(f); continue; } if(!c || !c[종].수) continue; 원 = c[종].수; }
        let 수 = 원, 둘 = false; if(두장T(k.T, T)){ 수 = 원 / 2; 둘 = true; } else if(T && k.T != null && Math.abs(k.T - T) > 0.5) continue;   /* v14 두께 빈칸 + LPZ 36 도 ÷2 */
        목.push({ 수, 원, 둘, 종: 나눔 ? 종 : '', 길: f.길, 열쇠: f.열쇠, W: k.W, H: k.H, T: k.T }); }
    return 두장펼침(짝합침(목));   /* v14 · v15 */
}
window.보링검색 = { 열기, 연결칠, 목록읽기, 참고, 제품폴더, 종나눔 };
})();
