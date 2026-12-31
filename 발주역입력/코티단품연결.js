/* 코티단품연결.js v1 (12-31) — 코티 명세 제품명·규격 ↔ 벤더피아 코티 단품. 코티출고.html 「누계」 와 코티등록점검.html 「명세 상품명」 이 같이 씀(모양·조작 = 에이엠티가공.html, 꾸밈 = 코티단품연결.css).
   읽고 쓰는 자리 = 발주역입력_코티출고_단품 하나. 쪽에 있어야 할 것 = 단품검색.js · window.db · fbRead{collection, doc, setDoc, onSnapshot} · 글() · #속 · #띠. 쪽이 받는 것 = 연결처음() 첫 읽기 뒤 · 연결바뀜(열쇠) 바뀔 때마다. */
let 연결 = {}, 연결읽음 = false, 후보 = null, 후보칸 = null, 후보들 = [];   /* 연결 = { 제품명·규격 열쇠: [{코드, 이름}] } */
/* 이름 규칙 = 조혼출고.html 열쇠 + 숫자 사이 쉼표도 무시(1박스=3,500개) */
const 숫 = c => /\p{N}/u.test(c || ''), 열쇠 = p => String(p ?? '').normalize('NFKC').toLowerCase().replace(/\s+|,/g, '').replace(/[^\p{L}\p{N}]+/gu, (m, i, t) => 숫(t[i - 1]) && 숫(t[i + m.length]) ? m : '');
/* shortcut: 벤더피아 단품 목록에 구매사가 없어 여기 적음. 12-29 구매입고목록(2020~오늘, 구매사 코티 두 곳)의 17종 + 같은 침대가드 라이트핑크 2종 + 코티가구-AS. 코티에 새 단품이 생기면 더한다. */
const 코티단품 = [['gro4-1','그로잉 슬라이딩침대 4-1 (앞상판,뒤상판,뒤판)'],['gro4-2','그로잉 슬라이딩침대 4-2 (사절)'],['gro4-3','그로잉 슬라이딩침대 4-3 (헤드,후드)'],['gro4-4','그로잉 슬라이딩침대 4-4 (앞지판,뒷지판,도어)'],['gro4-5','그로잉 슬라이딩침대 4-5 (경첩 및 조립철물)'],['be_ryeg2','그로잉침대 가드철물'],
  ['bd_torr1','토리침대 SS - 전측판,벽측판,발판 (우형)'],['bd_torl1','토리침대 SS - 전측판,벽측판,발판 (좌형)'],['bd_torr2','토리침대 SS - 머리판, 지지목3 (우형)'],['bd_torl2','토리침대 SS - 머리판, 지지목3 (좌형)'],['bd_torbo','토리침대 SS - 깔판'],['bd_torg2','토리침대 가드철물'],['bd_torgd','토리침대 가드 1ea'],
  ['gno_cr','침대가드 일반형_크림버치'],['gwi_cr','침대가드 와이드형_크림버치'],['gwi_pe','침대가드 와이드형_라이트핑크'],['gcl_cr','침대가드 구름형_크림버치'],['gho_cr','침대가드 하우스형_크림버치'],['gho_pe','침대가드 하우스형_라이트핑크'],['kt-as','코티가구-AS']].map(([코드, 이름]) => ({ 코드, 이름 }));
const 연결자리 = ['artifacts','vivivic-4b7ef','public','data','발주역입력_코티출고_단품'];
function 열(r){ const p = 열쇠(r['제품명']); return p && p + '\t' + 열쇠(r['규격']); }   /* 누계 한 줄 = 연결 하나 */
const 연 = k => 연결[k] || [], 단품있나 = (k, 코드) => 연(k).some(d => d.코드 === 코드);
function 띠(말){ const el = document.getElementById('띠'); el.textContent = 말; el.hidden = !말; }
window.연결듣기 = () => { const { collection, onSnapshot } = window.fbRead;
  onSnapshot(collection(window.db, ...연결자리), q => {
    q.docChanges().forEach(c => { const x = c.doc.data() || {}, k = 열(x); if(!k) return;
      if(c.type === 'removed') delete 연결[k]; else 연결[k] = (x.단품들 || []).filter(d => d && d.단품코드).map(d => ({ 코드:String(d.단품코드), 이름:String(d.단품명 || '') })); if(연결읽음) 제품다시(k); });
    if(!연결읽음){ 연결읽음 = true; if(window.연결처음) 연결처음(); }
  }, e => 띠('단품 연결을 읽지 못했습니다 ' + ((e && (e.code || e.message)) || ''))); };
function 바꾸기(vk, 새){ const r = { 제품명:vk.dataset.p, 규격:vk.dataset.s }, k = 열(r), 옛 = 연결[k]; if(!k || !연결읽음) return;
  연결[k] = 새; 제품다시(k); const { doc, setDoc } = window.fbRead;
  setDoc(doc(window.db, ...연결자리, k.replace('\t', '_')), { ...r, 단품들:새.map(d => ({ 단품코드:d.코드, 단품명:d.이름 })), 고친때:new Date().toISOString() }, { merge:true })
    .then(() => 띠(''), e => { if(옛) 연결[k] = 옛; else delete 연결[k]; 제품다시(k); 띠('저장하지 못했습니다. 새로고침 뒤 다시 해 보십시오 ' + ((e && (e.code || e.message)) || '')); }); }
const 칸열쇠 = vk => 열({ 제품명:vk.dataset.p, 규격:vk.dataset.s });
function 제품다시(k){ document.querySelectorAll('#속 .vk').forEach(v => { if(칸열쇠(v) === k) v.querySelector('.dl').innerHTML = 단품줄(k, !!v.querySelector('.더')); }); if(window.연결바뀜) 연결바뀜(k); }
const 추가단추 = '<button type="button" class="추가">단품 추가</button>';
function 단품줄(k, 고침){ return 연(k).map(d => `<div class="dp"><button type="button" class="dn" title="${글(d.이름)} ${글(d.코드)}">${글(d.이름 || d.코드)}<span class="cd">${글(d.코드)}</span></button>${고침 ? `<button type="button" class="dx" data-c="${글(d.코드)}" title="삭제">×</button>` : ''}</div>`).join(''); }
function 단품칸(r, 고침){ const k = 열(r); return 연결읽음 && k ? `<div class="vk" data-p="${글(r['제품명'])}" data-s="${글(r['규격'])}"><div class="dl">${단품줄(k, 고침)}</div>${고침 ? `<div class="더">${추가단추}</div>` : ''}</div>` : ''; }
function 후보닫기(){ if(후보){ 후보.remove(); 후보 = null; } const 더 = 후보칸 && 후보칸.closest('.더'); 후보칸 = null; if(더) 더.innerHTML = 추가단추; }
const 화면끝 = () => window.visualViewport ? visualViewport.offsetTop + visualViewport.height : innerHeight;
function 후보자리(input, 맞추기){ const 폭 = Math.min(380, innerWidth - 16); let r = input.getBoundingClientRect();
  if(맞추기) for(const 통 of [input.closest('.표통'), document.querySelector('.wrap')]){ const 모자람 = r.bottom + 10 + 160 - (화면끝() - 8); if(모자람 <= 0 || !통) break; 통.scrollTop += Math.ceil(모자람); r = input.getBoundingClientRect(); }
  const 위 = r.bottom + 10; Object.assign(후보.style, { left:Math.max(8, Math.min(r.left, innerWidth - 폭 - 8)) + 'px', top:위 + 'px', width:폭 + 'px', maxHeight:Math.max(60, Math.min(280, 화면끝() - 8 - 위)) + 'px' }); }
/* 치기 전 = 코티 단품 모두, 이 제품명과 두 글자씩 많이 겹치는 순 */
const 두글자 = s => { const t = 열쇠(s); return new Set([...t].slice(1).map((c, i) => t[i] + c)); };
function 비슷한순(글자){ const 내 = 두글자(글자); return 코티단품.map((d, j) => { const 그 = 두글자(d.이름); return { d, j, 점:[...그].filter(x => 내.has(x)).length / (내.size + 그.size) }; }).sort((a, b) => b.점 - a.점 || a.j - b.j).map(x => x.d); }
function 후보그리기(input){ const vk = input.closest('.vk'), k = 칸열쇠(vk);
  if(!후보){ 후보 = document.createElement('div'); 후보.className = 'vpd'; document.body.appendChild(후보); 후보.addEventListener('pointerdown', e => e.preventDefault());
    후보.addEventListener('click', e => { const d = e.target.closest('div[data-i]'); if(d && 후보칸) 고르기(후보칸, d.dataset.i); }); }
  const 새로 = 후보칸 !== input; 후보칸 = input; 후보자리(input, 새로);
  후보들 = input.dataset.친 ? 단품검색.찾기(코티단품, input.value) : 비슷한순(vk.dataset.p + ' ' + vk.dataset.s);
  후보.innerHTML = (후보들.length ? '' : '<div class="msg">맞는 단품 없음</div>')
    + 후보들.map((d, i) => { const 있 = 단품있나(k, d.코드); return `<div data-i="${i}" class="${i ? '' : 'on'}${있 ? ' got' : ''}">${있 ? '✓ ' : ''}${글(d.이름)}<span class="cd">${글(d.코드)}</span></div>`; }).join(''); }
function 고르기(input, i){ const vk = input.closest('.vk'), x = 후보들[+i], k = 칸열쇠(vk); if(!x) return;
  if(!단품있나(k, x.코드)) 바꾸기(vk, [...연(k), x]); if(후보칸 === input) 후보그리기(input); }
document.addEventListener('click', e => { const 추 = e.target.closest('.vk .추가');
  if(추){ const 더 = 추.parentElement; 더.innerHTML = '<input type="search" placeholder="단품 검색" aria-label="단품 검색" autocomplete="off" enterkeyhint="search">'; 더.querySelector('input').focus(); return; }
  const x = e.target.closest('.vk .dx'); if(x){ const vk = x.closest('.vk'); if(confirm('삭제하겠습니까?')) 바꾸기(vk, 연(칸열쇠(vk)).filter(d => d.코드 !== x.dataset.c)); } });
document.addEventListener('focusin', e => { if(e.target.matches('.vk input')) 후보그리기(e.target); });
document.addEventListener('input', e => { if(e.target.matches('.vk input')){ e.target.dataset.친 = '1'; 후보그리기(e.target); } });
document.addEventListener('focusout', e => { if(e.target.matches('.vk input')) setTimeout(() => { if(후보칸 === e.target && document.activeElement !== e.target) 후보닫기(); }, 0); });
document.addEventListener('keydown', e => { if(!e.target.matches('.vk input')) return;
  if(e.key === 'Escape') e.target.blur(); else if(e.key === 'Enter' && !e.isComposing && 후보들.length && e.target.value.trim()){ e.preventDefault(); 고르기(e.target, 0); } });
window.addEventListener('resize', () => { if(후보 && 후보칸) 후보자리(후보칸); });
document.addEventListener('scroll', e => { if(후보 && 후보칸 && !후보.contains(e.target)) 후보자리(후보칸); }, true);
