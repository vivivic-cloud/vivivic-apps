/* 끊김알림.js v1 (12-25) — 사장님 저장·통신 문제 5번 「확인」: 인터넷이 끊겨도 알림이 없던 것.
   파이어베이스는 끊기면 쓰기를 실패시키지 않고 기다리고, 목록에는 저장된 것처럼 바로 보인다. 그대로 창을 닫으면 없어진다.
   쓰기지킴.js 뒤에 부른다. 맨 위 빨간 띠 = ① 인터넷 끊김 ② 15초 넘게 안 끝난 저장. 안 끝난 저장이 있으면 창 닫을 때 경고. 풀리면 저절로 없어짐. */
(function(){
  if(window.끊김알림 || !window.쓰기지킴) return;
  const 오래 = 15000, 기 = () => 쓰기지킴.상태.기다림 || new Map();
  function 글(){
    const m = 기(), 끊 = navigator.onLine === false;
    if(끊) return '⚠ 인터넷이 끊겼습니다.' + (m.size ? ' 아직 저장되지 않은 것이 ' + m.size + '건 있습니다 — 창을 닫거나 새로고침하지 마십시오. 연결되면 저장됩니다.' : ' 연결될 때까지 저장되지 않습니다.');
    const n = [...m.values()].filter(t => Date.now() - t > 오래).length;
    return n ? '⚠ 저장이 아직 끝나지 않았습니다(' + n + '건) — 인터넷을 확인하고, 끝날 때까지 창을 닫거나 새로고침하지 마십시오.' : '';
  }
  function 칠(){
    const t = 글(); let b = document.getElementById('끊김띠');
    if(!t){ if(b) b.remove(); return; }
    if(!document.body) return;
    if(!b){ b = document.createElement('div'); b.id = '끊김띠'; b.setAttribute('role', 'alert');
      b.style.cssText = 'position:fixed;left:0;right:0;top:0;z-index:9998;background:#c62828;color:#fff;font-size:16px;font-weight:700;padding:12px 16px;text-align:center;line-height:1.4;pointer-events:none'; document.body.appendChild(b); }
    if(b.textContent !== t) b.textContent = t;
  }
  addEventListener('online', 칠); addEventListener('offline', 칠); setInterval(칠, 1000);
  addEventListener('beforeunload', e => { if(기().size){ e.preventDefault(); e.returnValue = ''; } });
  window.끊김알림 = { 글, 칠 };
})();
