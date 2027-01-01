/* 맞춤단추.js v1 (2027-01-01) — 화면을 여는 것만으로는 저장하지 않는다.
   사람이 시킨 말: 「구매납품입력과 보드매입현황 등은 아직 열기만 해도 저장될 수 있습니다. 고쳐」
   · 쓰기 전에 됨() 을 본다: 이 창에서 사람이 저장했거나(손댐) 이 단추를 눌렀으면 참 = 전처럼 바로 씀 · 아니면 거짓 = 쓰지 말고 두기().
   · 두기(열쇠, 말, 하기) — 창고와 다른 것이 남았음을 단추에 보임. 하기 = 누르면 부를 일(약속을 돌려주면 끝을 기다림). 같은 열쇠 = 갈음. 빼기(열쇠) = 이제 같음.
   · 손댐() — 사람이 저장할 때 그 저장보다 먼저 부름. 처음듣기(f) = 손댐이 처음 켜질 때 한 번(미뤄 둔 기록을 그 저장보다 먼저 씀).
   · 자리 = [data-맞춤자리] 뒤, 없으면 첫 h1 뒤. 창고·자료는 안 건드림(하기 가 씀). */
(function(){
  if(window.맞춤단추) return;
  let 켬 = false, 중 = false, 예약 = 0, el = null, 탈 = ''; const 표 = new Map(), 듣 = [];
  const 그림 = () => { clearTimeout(예약); 예약 = setTimeout(칠, 60); };
  function 칠(){
    if(!표.size && !중 && !탈){ if(el) el.remove(); el = null; return; }
    if(!el || !el.isConnected){ const 곳 = document.querySelector('[data-맞춤자리]') || document.querySelector('h1'); if(!곳) return;
      el = document.createElement('button'); el.type = 'button'; el.id = '맞춤단추';
      el.style.cssText = 'display:inline-block;margin:4px 0 6px;padding:5px 10px;min-height:30px;border:1px solid #d9a441;border-radius:8px;background:#fff8e8;color:#6b4a00;font:700 12px/1.35 inherit;text-align:left;cursor:pointer;max-width:100%';
      el.addEventListener('click', 누름); 곳.after(el); }
    el.disabled = 중; const 말 = [...표.values()].map(x => x.말).join(' · ');
    el.textContent = 중 ? '맞추는 중…' : 탈 || '저장 안 된 자동 계산: ' + 말 + ' — 눌러서 저장';
    el.title = '화면을 여는 것만으로는 저장하지 않습니다. 누르면 저장합니다.\n' + 말;
  }
  async function 누름(){
    if(중) return; 중 = true; 탈 = ''; 칠(); 손댐();
    for(const [k, x] of [...표]){ try{ await x.하기(); if(표.get(k) === x) 표.delete(k); }catch(e){ 탈 = '저장하지 못했습니다 — 눌러서 다시 (' + ((e && (e.code || e.message)) || '') + ')'; } }
    중 = false; 칠();
  }
  function 손댐(){ if(켬) return; 켬 = true; 듣.splice(0).forEach(f => { try{ f(); }catch(e){ console.warn('미룬 기록', e); } }); }
  window.맞춤단추 = { 됨:() => 켬, 손댐, 처음듣기:f => { 켬 ? f() : 듣.push(f); }, 빼기:k => { if(표.delete(k)) 그림(); },
    두기:(k, 말, 하기) => { const 옛 = 표.get(k); 표.set(k, { 말, 하기 }); if(!옛 || 옛.말 !== 말) 그림(); } };
})();
