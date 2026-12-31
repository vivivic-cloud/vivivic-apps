// node tools/조립단가시험.mjs — 단가는 벤더피아 로그인 + 입력폼 승인 둘 다일 때만 · 못 읽으면 등록저장 멈춤(자료 없이)
import fs from 'fs'; import vm from 'vm'; import assert from 'assert';
const 글 = f => fs.readFileSync(new URL('../' + f, import.meta.url), 'utf8');
const 뽑 = (s, a) => { const i = s.indexOf(a); assert(i >= 0, a); return s.slice(i, s.indexOf('\n}\n', i) + 3); };
{ const c = { 단가:null, 단가끄기:null, 단가열림:false, 폼창고:null, 단가자리:['erp_prices','조립단가'], 단가칸이름:[], 받은:{}, 고른:'', 후보칸:null, 구독:0 };
  const 창고 = { fs:{}, F:{ doc:(_, ...p) => p.join('/'), onSnapshot:(p, f) => { assert.equal(p, 'erp_prices/조립단가'); c.구독++; f({ exists:() => true, data:() => ({ 줄:[{ c:'A', k:1, l:2 }] }) }); return () => {}; } } };
  vm.createContext(c); vm.runInContext(뽑(글('업체별단품.html'), 'function 단가구독(){'), c);
  c.단가구독(); assert.equal(c.구독, 0);
  c.단가열림 = true; c.단가구독(); assert.equal(c.구독, 0);                       // 벤더피아만
  c.단가열림 = false; c.폼창고 = 창고; c.단가구독(); assert.equal(c.구독, 0);      // 입력폼만
  c.단가열림 = true; c.단가구독(); assert.equal(c.구독, 1); assert.equal(c.단가.size, 1);
  c.폼창고 = null; c.단가구독(); assert.equal(c.단가, null); }                    // 로그아웃 = 지움
{ const s = 글('영림원품목등록.js'), c = { window:{}, 조립단가:new Map(), 조립단가읽음:false, 본사재단자재:null, 흐름번메모:null, 전체로:f => f(), 흐름번셈속:() => null, 계산시트:{}, 고른:'', 흐름상태예약(){}, 모두보내기(){}, 입력쓸만:() => true, 공정쓸만:() => true, 폼상태쓸만:() => true, 보내기허락:false, 보내기흐름:null, 보내기들:{}, 흐름표지쓰기(){} };
  vm.createContext(c); vm.runInContext(뽑(s, 'function 조립단가구독(){') + s.slice(s.indexOf('async function 보내기다쓰기('), s.indexOf('function 보내기준비()')), c);
  c.조립단가구독(); c.window.폼조립단가받음(null); assert.equal((await c.보내기다쓰기()).length, 1);
  c.window.폼조립단가받음({ 줄:[{ c:'A', k:1, l:2 }] }); assert.equal(c.조립단가.get('A').합, 3);
  assert.equal((await c.보내기다쓰기()).join(), '현진 구매+가공품목 못 읽음'); c.본사재단자재 = new Set();   // v2.377.0 재단 자재를 모르면 멈춤
  assert.equal((await c.보내기다쓰기()).length, 0); }
console.log('됨');
