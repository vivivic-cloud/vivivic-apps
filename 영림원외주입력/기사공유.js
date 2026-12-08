/* 기사공유 링크 v6(12-08 묶음 바코드 하나 = 묶음 열쇠) · v5(12-08 묶음 · 폼 v504) · v4(12-08 납품처 팝업과 같은 글 차례) · v3(12-08 납품처 확인수량 · 기사 「확인」) · v1 (2026-12-07, 폼 v479) — 사장님 「생산처의 납품대기 상태의 발주서에는 기사공유 버튼이 나타나 해당발주의 납품준비가 시작됩니다. 기사공유 페이지는 해당 발주내용과 이가 포함된 고유 큐알과 바코드가 나타나야 합니다. 해당 페이지는 해당 발주건에 한해 제한적으로 사용되는것입니다」
   배송기사.js(v239) 방식 그대로: 주소 = 기사공유.html#<열쇠 32자> → erp_purship/<열쇠> 한 장만 get(규칙: 열쇠를 아는 사람만 그 한 장 · 목록·다른 컬렉션 없음 · 로그인 없음).
   문서 = {pono, vendor, wh, items:[{ccode,cname,cspec,unit,poqty}], at, by, kind:'vb', src, due, due0} — 폼 발주관리 발주서 「기사공유」가 만든 그 발주 사본.
   화면: 구매거래처 → 납품창고 · 발주번호 · 납기요청일(늦어졌으면 원래 → 바뀐) · QR('VVSHIP:'+열쇠, 배송기사와 같은 꼴) · 바코드(Code128 = 영림원 발주번호) · 품목·발주수량+단위. 읽기만(쓰기 없음). */
(function(){
"use strict";
var FB_CONFIG={apiKey:"AIzaSyB9X_hzd2D3goQ7oenK53Pz805P1c7oSqs",authDomain:"vivivic-4b7ef.firebaseapp.com",projectId:"vivivic-4b7ef",storageBucket:"vivivic-4b7ef.firebasestorage.app",messagingSenderId:"830175660542",appId:"1:830175660542:web:9054030480c8280af8d8af"};
var V='https://www.gstatic.com/firebasejs/11.2.0/';
var app=document.getElementById('app');
var KEY=(location.hash||'').replace(/^#/,'');
window.addEventListener('hashchange',function(){location.reload();});   /* 주소 # 만 바꿔도 그 열쇠 한 장으로 다시 읽음(앞 발주가 남아 보이지 않게) */
function h(tag,props){
  var e=document.createElement(tag);props=props||{};
  Object.keys(props).forEach(function(k){var v=props[k];if(v==null||v===false)return;
    if(k==='class')e.className=v;else e.setAttribute(k,v===true?'':v);});
  for(var i=2;i<arguments.length;i++){var c=arguments[i];(Array.isArray(c)?c:[c]).forEach(function(x){if(x==null||x===false||x==='')return;e.append(x.nodeType?x:document.createTextNode(x));});}
  return e;
}
function t(x){return String(x==null?'':x).trim();}
function num(n){if(n==null||n==='')return '';var x=Number(n);return isFinite(x)?x.toLocaleString('ko-KR',{maximumFractionDigits:4}):String(n);}
function fail(m){app.replaceChildren(h('div',{class:'empty'},m));}
if(!/^[A-Za-z0-9]{32}$/.test(KEY)){fail('링크 주소가 맞지 않습니다.');return;}
/* 라이브러리 — cdnjs(SRI) → 같은 폴더 사본(라이브러리/) · 값은 배송기사.js(QR)·옛 발주공통.js(바코드) 그대로 */
var LIBS={qr:['https://cdnjs.cloudflare.com/ajax/libs/qrcode-generator/1.4.4/qrcode.min.js','sha384-mZT2gIty7ZDdOGkxfP6joZcYdMW1Jvj9dRlfpTmaJAKKXTqzygtB22k7FLe+KZC1','qrcode','라이브러리/qrcode.min.js'],
  bc:['https://cdnjs.cloudflare.com/ajax/libs/jsbarcode/3.11.6/barcodes/JsBarcode.code128.min.js','sha384-7XguhfRLAUmvSGmJn2K+BQDpX0gf5NMsj79jcgd7TVtV87euzdySNZqTjOQxgIiB','JsBarcode','라이브러리/JsBarcode.code128.min.js']},LP={};
function lib(k){var L=LIBS[k];if(window[L[2]])return Promise.resolve(window[L[2]]);if(LP[k])return LP[k];
  var one=function(src,sri){return new Promise(function(ok,no){var sc=document.createElement('script');sc.src=src;
    if(sri){sc.integrity=sri;sc.crossOrigin='anonymous';sc.referrerPolicy='no-referrer';}
    sc.onload=function(){window[L[2]]?ok(window[L[2]]):no(new Error(k));};sc.onerror=function(){sc.remove();no(new Error(k));};document.head.append(sc);});};
  return LP[k]=one(L[0],L[1]).catch(function(){return one(L[3]);}).catch(function(e){LP[k]=null;throw e;});}
var CODES=null,FS=null;   /* FS = {F, ref} — v3 기사 확인(doneAt) 쓰기 */   /* 한 번만 그림 */
function codes(bcText){
  if(CODES)return CODES;var qr=h('div',{class:'qr'}),bc=h('div',{class:'bc'});CODES=h('div',{},qr,bc);
  lib('qr').then(function(qrcode){var q=qrcode(0,'M');q.addData('VVSHIP:'+KEY);q.make();
    var n=q.getModuleCount(),cell=8,sz=(n+8)*cell,cv=document.createElement('canvas');
    cv.width=sz;cv.height=sz;cv.style.width=Math.min(sz/2,260)+'px';cv.setAttribute('role','img');cv.setAttribute('aria-label','QR코드');
    var c=cv.getContext('2d');c.fillStyle='#fff';c.fillRect(0,0,sz,sz);c.fillStyle='#000';
    for(var r=0;r<n;r++)for(var k=0;k<n;k++)if(q.isDark(r,k))c.fillRect((k+4)*cell,(r+4)*cell,cell,cell);
    qr.replaceChildren(cv);
  }).catch(function(){qr.replaceChildren(h('p',{class:'msg bad'},'QR코드를 그리지 못했습니다.'));});
  if(bcText)barTo(bc,bcText);
  return CODES;
}
function barTo(bc,bcText){lib('bc').then(function(JsBarcode){
    var sv=document.createElementNS('http://www.w3.org/2000/svg','svg');sv.setAttribute('role','img');sv.setAttribute('aria-label','바코드 '+bcText);
    JsBarcode(sv,bcText,{format:'CODE128',width:1.6,height:64,fontSize:14,margin:16,displayValue:true});
    sv.removeAttribute('height');bc.replaceChildren(sv);   /* 폭 = 바코드 제 폭(PC 에서 늘리지 않음) · 좁은 화면은 CSS max-width 로 줄임 */
  }).catch(function(){bc.replaceChildren(h('p',{class:'msg bad'},'바코드를 그리지 못했습니다.'));});
  return bc;}
function rowsOf(S){var rv=S.recv&&Array.isArray(S.recv.items)?S.recv.items:null;
  var q=function(n,u){return num(n)+(t(u)?' '+t(u):'');};
  return (S.items||[]).map(function(x,i){var r=rv?(rv[i]&&t(rv[i].ccode)===t(x.ccode)?rv[i]:rv.filter(function(y){return t(y.ccode)===t(x.ccode);})[0]):null;
    return h('div',{class:'vbpsrow vbrcvrow'},h('div',{class:'vbpsnm'},h('b',{},t(x.cname)||'—')),
      h('div',{class:'vbrcvq'},h('i',{},'발주수량'),h('b',{},q(x.poqty,x.unit))),
      r?h('div',{class:'vbrcvq'},h('i',{},'납품처 수량'),h('b',{class:Number(r.qty)!==Number(x.poqty)?'dif':null},q(r.qty,x.unit))):null);});}
/* v5 (12-08, 폼 v504) 사장님 「납품처가 같다면 … 한번에 배송 … 여러개 선택하여 납품할 수 있는 링크와 큐알 … 묶인 납품의 수량확인을 한번에」
   묶음 문서 {kind:'vb', bundle:[발주 열쇠…], pono, vendor, wh} → 발주 열쇠마다 erp_purship 한 장씩 get(규칙 그대로) · QR 하나(묶음 열쇠) · 발주마다 바코드(영림원 발주번호)+품목 줄
   「확인」 = recv 있고 doneAt 없는 발주 문서마다 doneAt 한 칸(규칙 그대로). */
var MB={},MREF={};
function drawB(S){var ks=S.bundle,ms=ks.map(function(k){return MB[k];}).filter(function(m){return m&&m.kind==='vb';});
  var todo=ks.filter(function(k){var m=MB[k];return m&&m.recv&&!m.doneAt;}),any=ms.some(function(m){return !!m.recv;});
  var ok=any?h('button',{type:'button',class:'btn primary',disabled:!todo.length||!FS},'확인'):null;
  if(ok&&todo.length&&FS)ok.addEventListener('click',function(){ok.disabled=true;var at=new Date().toISOString();
    Promise.all(todo.map(function(k){return FS.F.updateDoc(MREF[k],{doneAt:at});})).catch(function(e){console.warn(e);ok.disabled=false;});});
  app.replaceChildren(h('h1',{},t(S.vendor)+(t(S.wh)?' → '+t(S.wh):'')),h('section',{class:'card'},codes(KEY),   /* v6 사장님 「바코드도 하나로 묶여야 합니다」 — 바코드 하나 = 묶음 열쇠(폼 QR스캔이 바코드로도 읽어 묶인 발주 전체) · 발주마다 = 발주번호 글 + 품목 줄(폼 묶음 팝업과 같음) */
    ms.map(function(m){return h('div',{},t(m.pono)?h('div',{class:'sub'},t(m.pono)):null,h('div',{class:'vbpsrows'},rowsOf(m)));}),ok?h('div',{class:'actions'},ok):null));}
function draw(S){   /* v4 사장님 12-08 「배송기사 링크 페이지의 내용도 납품처 의 표기와 동일한 텍스트 구성으로」 — 폼 QR스캔 팝업(qrsShow·vbRcvBody)과 같은 글 차례: 제목 「구매거래처 → 납품창고」 · 줄 = 품명 / 발주수량 / 납품처 수량(다르면 빨강) · 「확인」. 머리 칸(구매거래처·납품창고·발주번호·납기요청일 줄)·품번·규격 뺌 · 기사에게 꼭 필요한 QR·바코드(발주번호)는 그대로 */
  var rv=S.recv&&Array.isArray(S.recv.items)?S.recv.items:null;   /* v3 폼이 적은 recv(납품처 확인수량) · 「확인」 = doneAt(규칙: recv 뒤 doneAt 없을 때 한 칸만) */
  var q=function(n,u){return num(n)+(t(u)?' '+t(u):'');};
  var rows=(S.items||[]).map(function(x,i){var r=rv?(rv[i]&&t(rv[i].ccode)===t(x.ccode)?rv[i]:rv.filter(function(y){return t(y.ccode)===t(x.ccode);})[0]):null;
    return h('div',{class:'vbpsrow vbrcvrow'},h('div',{class:'vbpsnm'},h('b',{},t(x.cname)||'—')),
      h('div',{class:'vbrcvq'},h('i',{},'발주수량'),h('b',{},q(x.poqty,x.unit))),
      r?h('div',{class:'vbrcvq'},h('i',{},'납품처 수량'),h('b',{class:Number(r.qty)!==Number(x.poqty)?'dif':null},q(r.qty,x.unit))):null);});
  var ok=rv?h('button',{type:'button',class:'btn primary',disabled:!!S.doneAt||!FS},'확인'):null;
  if(ok&&!S.doneAt&&FS)ok.addEventListener('click',function(){ok.disabled=true;FS.F.updateDoc(FS.ref,{doneAt:new Date().toISOString()}).catch(function(e){console.warn(e);ok.disabled=false;});});
  app.replaceChildren(h('h1',{},t(S.vendor)+(t(S.wh)?' → '+t(S.wh):'')),h('section',{class:'card'},codes(t(S.pono)),h('div',{class:'vbpsrows'},rows),ok?h('div',{class:'actions'},ok):null));
}
Promise.all([import(V+'firebase-app.js'),import(V+'firebase-firestore.js')]).then(function(m){
  var F=m[1],fs=F.getFirestore(m[0].initializeApp(FB_CONFIG,'vb-ship')),first=true;FS={F:F,ref:F.doc(fs,'erp_purship',KEY)};
  F.onSnapshot(FS.ref,function(d){
    if(!d.exists()||d.data().kind!=='vb'){if(first)fail('링크를 열 수 없습니다.');first=false;return;}
    first=false;var S=d.data();document.title=(t(S.pono)||'발주')+' 납품';
    if(Array.isArray(S.bundle)){var B=S;B.bundle=B.bundle.filter(function(k){return /^[A-Za-z0-9]{32}$/.test(k);});
      B.bundle.forEach(function(k){if(MREF[k])return;MREF[k]=F.doc(fs,'erp_purship',k);F.onSnapshot(MREF[k],function(x){MB[k]=x.exists()?x.data():null;drawB(B);},function(e){console.warn(e);});});drawB(B);return;}
    draw(S);
  },function(e){console.warn(e);if(first)fail('링크를 열 수 없습니다.');first=false;});
}).catch(function(e){console.warn(e);fail('링크를 열 수 없습니다.');});
})();
