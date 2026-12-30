/* 이카운트 연동 — 입력폼 등록완료 자료 ↔ 이카운트 (12-30 사장님 「입력폼과 싱크 맞추고 이카운트 완료상황이랑 맞춰주면된다」 · 「맞춰서 입력할꺼라고」)
   입력폼.js 가 판() 으로 부름. 셈은 화면 없이도 돌아감(시험 = 이카운트연동.시험.js).
   쓰는 곳 = erp_ecount/<탭>~<0~15> {t,b,j,at,by} 만. j = JSON [[열쇠,{c:코드,v:{칸:값},s:'목록'|'표시',m:작업자가 넣은 때,at,by}]…]. 입력폼 등록 문서는 읽기만.
   12-30 사장님 「기존 자료는 거래처 외에 사용하지 않을예정」 → 거래처 = 이카운트에 있으면 그대로 완료(값을 견주지 않음) · 그 밖 = 작업자 표시(m) 없이 목록에만 있으면 옛 자료로 보고 완료로 안 침.
   12-30 사장님 「이카운트의 11111품번은 영림원~~~ 과 연결되어 동일품임을 인지 해야 합니다. -같은 품번은 무관」 → 20자 넘는 품번은 줄임() 으로 줄이고 짝을 erp_ecount/link {t:'link',j:JSON [[영림원 품번,이카운트 품번,품명]…]} 에 남김. 한 번 남은 짝은 안 바뀜(덧붙이기만). 줄 열쇠(k)는 늘 영림원 품번.
   shortcut: 거래처는 입력폼에서 나중에 고친 값이 「고칠 것」으로 안 나옴 — 새로 넣은 거래처도 고쳐 맞춰야 하면 m 있는 것만 견주게
   입력 방법 = ../이카운트등록/입력매뉴얼.md */
(function(root){
"use strict";
var N=16;
var t=function(v){return String(v==null?'':v).trim();};
var num=function(v){var s=t(v).replace(/,/g,'');return s!==''&&isFinite(s)?Number(s):null;};
var r6=function(x){return Number(x.toFixed(6));};
/* 칸: k = 이카운트 칸 이름 · al = 이카운트에서 내려받은 목록에 달리 적힐 수 있는 이름 · no = 견주지 않음(참고) */
var TABS=[
 {id:'cust',이름:'거래처등록',코드:'거래처코드',칸:[{k:'거래처코드',al:['사업자등록번호','거래처코드(사업자등록번호)'],코:1},{k:'거래처명',al:['회사명','상호(이름)'],명:1},{k:'대표자명',al:['대표자']},{k:'업태'},{k:'종목'},{k:'전화번호',al:['전화'],수:'tel'},{k:'상호',no:1},{k:'거래처종류',no:1}]},
 {id:'proc',이름:'공정등록',코드:'공정코드',칸:[{k:'공정코드',al:['생산공정코드'],코:1},{k:'공정명',al:['생산공정명'],명:1}]},
 {id:'wh',이름:'창고등록',코드:'창고코드',칸:[{k:'창고코드',코:1},{k:'창고명',명:1},{k:'구분',al:['창고구분']},{k:'외주거래처',al:['외주거래처명']},{k:'외주거래처코드',no:1},{k:'생산공정',no:1}]},
 {id:'grp',이름:'품목그룹등록',코드:'그룹코드',칸:[{k:'품목그룹',명:1},{k:'그룹코드',al:['품목그룹코드'],코:1},{k:'그룹명',al:['품목그룹명'],명:1}]},
 {id:'item',이름:'품목등록',코드:'품목코드',칸:[{k:'품목코드',코:1},{k:'품목명',명:1},{k:'규격',al:['규격정보','규격명']},{k:'단위'},{k:'품목구분'},{k:'생산공정',al:['생산공정명']},{k:'품목그룹1',al:['품목그룹1명']},{k:'품목그룹2',al:['품목그룹2명']},{k:'품목그룹3',al:['품목그룹3명']},{k:'구매처',al:['구매처명']},{k:'구매처코드',no:1},{k:'입고단가',수:'n'},{k:'외주비단가',수:'n'},{k:'외주비단가 부가세포함',no:1},{k:'영림원 품번',no:1}]},
 {id:'bom',이름:'BOM등록',코드:'생산품목코드',칸:[{k:'생산품목코드',코:1},{k:'생산품목명',명:1},{k:'생산품BOM버전',al:['BOM버전'],no:1},{k:'기본BOM여부',al:['기본BOM'],no:1},{k:'생산수량',no:1},{k:'소모품목코드',no:1},{k:'소모품목명',no:1},{k:'소모수량',no:1}]}];
var BY={};TABS.forEach(function(x){BY[x.id]=x;});
var KIND={'제품':'제품','반제품':'반제품','상품':'상품','세트품':'제품','재공품':'반제품','원자재':'원재료','부자재':'부재료','저장품':'부재료','소모품':'부재료'};
var ST=['입력할 것','고칠 것','입력함','완료','확인 필요'];

function gcd(a,b){while(b){var x=a%b;a=b;b=x;}return a;}
/* 원장 1장에서 12개 = 1/12 는 소수로 떨어지지 않음 → 생산수량 12 · 소모수량 1 로 그대로 담음 */
function bomScale(rows){
  var m=1;
  for(var i=0;i<rows.length;i++){var d=num(rows[i].qd);if(!(d>0)||d!==Math.floor(d))return 1;m=m/gcd(m,d)*d;if(m>10000)return 1;}
  return m;
}
/* 20자 넘는 품번 = 끝의 공정 표시(_c·_ed·_br)는 두고 그 앞의 맨 뒤 _ 나 - 를 하나씩 뺌. ⚠ 이전 자료(엑셀)와 같은 규칙이라 고치면 안 됨 */
function 줄임(c){var e=(c.match(/_(c|ed|br)$/)||[''])[0],b=c.slice(0,c.length-e.length),i;
  while(b.length+e.length>20){i=Math.max(b.lastIndexOf('_'),b.lastIndexOf('-'));if(i<0)break;b=b.slice(0,i)+b.slice(i+1);}
  return b+e;}
/* 이름 = {영림원 품번:품명} · 잇 = 남겨 둔 짝 {영림원 품번:이카운트 품번} → {짝, 막:{품번:까닭}, 새:[새로 남길 짝]} · 겹치면 짓지 않고 막음 */
function 짝짓기(이름,잇){
  var 짝={},막={},새=[],쓴={},후={},lo=function(x){return x.toLowerCase();},own=function(o,k){return Object.prototype.hasOwnProperty.call(o,k);};
  Object.keys(잇).forEach(function(c){짝[c]=잇[c];쓴[lo(잇[c])]=c;});
  var cs=Object.keys(이름),긴=cs.filter(function(c){return c.length>20&&!own(잇,c);});
  cs.forEach(function(c){if(c.length>20)return;var l=lo(c);if(own(쓴,l)&&own(잇,쓴[l]))막[c]='이카운트 품번 겹침: '+쓴[l];else 쓴[l]=c;});
  긴.forEach(function(c){var l=lo(줄임(c));(후[l]=후[l]||[]).push(c);});
  긴.forEach(function(c){var x=줄임(c),l=lo(x),남=own(쓴,l)?쓴[l]:후[l].filter(function(y){return y!==c;})[0];
    if(x.length>20)막[c]='품목코드 '+c.length+'자(20자까지)';else if(남)막[c]='줄인 품번 '+x+' 겹침: '+남;else{짝[c]=x;새.push([c,x,이름[c]]);}});
  return {짝:짝,막:막,새:새};
}
/* D = 입력폼 자료(배열들) · gone = 「영림원에 없음」 거름 · 줄 = {k:열쇠, c:코드, n:이름, rows:[{칸:값}], 막:'까닭', l:BOM 구성} */
function 만들기(D,gone,잇){
  var ok=function(k){return (D[k]||[]).filter(function(r){return r.status==='완료'&&!(gone&&gone(r));});},out={};
  var vend={};
  out.cust=ok('vendors').map(function(r){var c=t(r.bizno).replace(/\D/g,''),n=t(r.name)||t(r.sangho);vend[n]=1;
    return {c:c,n:n,rows:[{'거래처코드':c,'거래처명':n,'대표자명':t(r.rep),'업태':t(r.biztype),'종목':t(r.bizitem),'전화번호':t(r.tel),'상호':t(r.sangho),'거래처종류':(r.kinds||[]).join(', ')}]};});
  out.proc=ok('processes').map(function(r){return {c:'',n:t(r.name),rows:[{'공정코드':'','공정명':t(r.name)}]};});
  var con=ok('contracts'),cp={},op={};
  con.forEach(function(r){(r.rows||[]).forEach(function(x){if(!x)return;var v=t(r.vendor),p=t(x.proc),o=t(x.ocode);
    if(p){cp[v]=cp[v]||{};cp[v][p]=1;}
    if(o&&num(x.price)!=null){op[o]=op[o]||{};op[o][num(x.price)+'|'+t(x.cur)]=x;}});});
  var wc={};ok('workcenters').forEach(function(r){wc[t(r.whSite)||t(r.name)]=r;});
  out.wh=ok('warehouses').filter(function(r){return !r.notUse;}).map(function(r){var n=t(r.name),w=wc[n],외=(w&&w.kind==='사외외주')||r.type==='생산외주창고',v=외?t(w&&w.vendor)||t(r.cust):'';
    return {c:'',n:n,rows:[{'창고코드':'','창고명':n,'구분':외?'공장(외주비관리)':w?'공장':'창고','외주거래처':v,'생산공정':Object.keys(cp[v]||{}).join(', ')}]};});
  var g={},items=ok('items').concat(ok('materials')).filter(function(r){return r.state!=='폐기';});
  var cut=function(r){var a=t(r.small).split(' > ');return a.length===3?a.map(t):['','',t(r.small)];};
  items.forEach(function(r){cut(r).forEach(function(x,i){if(x)g['품목그룹'+(i+1)+'|'+x]=[i+1,x];});});
  out.grp=Object.keys(g).sort(function(a,b){return a.localeCompare(b,'ko',{numeric:true});}).map(function(k){return {c:'',n:g[k][1],k:'n:'+k,rows:[{'품목그룹':'품목그룹'+g[k][0],'그룹코드':'','그룹명':g[k][1]}]};});
  var boms=ok('boms'),pr={},pp={};boms.forEach(function(b){pr[t(b.pcode)]=t(b.proc);});
  ok('purprices').forEach(function(p){var c=t(p.code);(pp[c]=pp[c]||[]).push(p);});
  var 이름={};boms.forEach(function(b){이름[t(b.pcode)]=t(b.pname);(b.rows||[]).forEach(function(x){if(x&&t(x.ccode))이름[t(x.ccode)]=t(x.cname);});});items.forEach(function(r){이름[t(r.code)]=t(r.name);});
  var J=짝짓기(이름,잇||{}),ec=function(c){return J.짝[c]||c;};
  out.item=items.map(function(r){var c=t(r.code),G=cut(r),P=pp[c]||[],O=Object.keys(op[c]||{}).map(function(k){return op[c][k];}),막=[];
    if(J.막[c])막.push(J.막[c]);
    if(!KIND[r.asset])막.push('품목구분 없음: '+t(r.asset));
    if(P.length>1)막.push('구매단가 여러 개');if(P.length===1&&t(P[0].cur)!=='KRW')막.push('구매단가 통화 '+t(P[0].cur));
    if(O.length>1)막.push('외주단가 여러 개');if(O.length===1&&t(O[0].cur)!=='KRW')막.push('외주단가 통화 '+t(O[0].cur));
    return {k:'c:'+c,c:ec(c),n:t(r.name),막:막.join(' · '),rows:[{'품목코드':ec(c),'품목명':t(r.name),'규격':t(r.spec),'단위':t(r.unit),'품목구분':KIND[r.asset]||'','생산공정':pr[c]||'','품목그룹1':G[0],'품목그룹2':G[1],'품목그룹3':G[2],
      '구매처':P.length===1?t(P[0].vendor):t(r.buyVendor),'입고단가':P.length===1&&t(P[0].cur)==='KRW'?num(P[0].price):'','외주비단가':O.length===1&&t(O[0].cur)==='KRW'?num(O[0].price):'','외주비단가 부가세포함':O.length===1?(O[0].vat?'Y':'N'):'','영림원 품번':ec(c)===c?'':c}]};});
  out.bom=boms.map(function(b){var c=t(b.pcode),rs=(b.rows||[]).filter(Boolean),m=bomScale(rs),막=[];
    var l=rs.map(function(x){var q=num(x.qn),d=num(x.qd)||1;if(!(q>0))막.push('소요량 없음: '+t(x.ccode));if(J.막[t(x.ccode)])막.push(t(x.ccode)+' '+J.막[t(x.ccode)]);return [ec(t(x.ccode)),(q||0)/d];});
    if(J.막[c])막.unshift(J.막[c]);if(!rs.length)막.push('하위 품목 없음');
    return {k:'c:'+c,c:ec(c),n:t(b.pname),l:l,막:막.join(' · '),rows:rs.map(function(x,i){return {'생산품목코드':ec(c),'생산품목명':t(b.pname),'생산품BOM버전':'','기본BOM여부':'Y','생산수량':m,'소모품목코드':l[i][0],'소모품목명':t(x.cname),'소모수량':r6(l[i][1]*m)};})};});
  Object.keys(out).forEach(function(k){out[k].forEach(function(x){if(!x.k)x.k=x.c?'c:'+x.c:'n:'+x.n;});});
  out.새짝=J.새;
  return out;
}
function same(c,a,b){
  if(c.수==='n'){var x=num(a),y=num(b);return (x||0)===(y||0);}
  if(c.수==='tel')return t(a).replace(/\D/g,'')===t(b).replace(/\D/g,'');
  if(c.코)return t(a).replace(/^\d{3}-\d{2}-\d{5}$/,function(s){return s.replace(/-/g,'');})===t(b).replace(/^\d{3}-\d{2}-\d{5}$/,function(s){return s.replace(/-/g,'');});
  var z=function(v){return t(v).replace(/^\[(.*)\]$/,'$1').replace(/\s+/g,' ');};return z(a)===z(b);
}
function lineSame(a,b){
  if(a.length!==b.length)return false;var m={};b.forEach(function(x){m[x[0]]=(m[x[0]]||0)+x[1];});var w={};a.forEach(function(x){w[x[0]]=(w[x[0]]||0)+x[1];});
  return Object.keys(w).every(function(k){return m[k]!=null&&Math.abs(m[k]-w[k])<=Math.max(1e-6,w[k]*1e-3);});
}
/* E = 이 탭의 이카운트 쪽 {열쇠:{c,v,l,s,…}}. 이카운트 코드를 폼이 모르는 것(공정·창고·그룹·해외 거래처)은 이름으로 찾음 */
function 견줌(tab,줄,E){
  var e=E[줄.k],d=[];
  if(!e)return {s:줄.막?'확인 필요':'입력할 것',d:[],e:null};
  if(tab.id==='cust')return {s:e.s==='표시'?'입력함':'완료',d:[],e:e};
  tab.칸.forEach(function(c){if(c.no||(c.코&&!줄.c)||!(c.k in (e.v||{})))return;if(!same(c,줄.rows[0]?줄.rows[0][c.k]:'',e.v[c.k]))d.push(c.k);});
  if(tab.id==='bom'&&!lineSame(줄.l,e.l||[]))d.push('소모품목');
  if(e.s!=='표시'&&!e.m)return {s:'확인 필요',d:d,e:e,옛:1};
  return {s:d.length?(줄.막?'확인 필요':'고칠 것'):줄.막?'확인 필요':e.s==='표시'?'입력함':'완료',d:d,e:e};
}
/* 거래처는 이카운트 것을 쓰므로 품목·창고의 거래처 칸 = 이어진 이카운트 거래처의 이름·코드 */
function 거래처맞춤(M,CE){
  var m={};M.cust.forEach(function(z){var e=CE[z.k];m[z.n]={n:e&&e.v&&e.v['거래처명']||z.n,c:e&&e.c||z.c};});
  [['item','구매처'],['wh','외주거래처']].forEach(function(p){M[p[0]].forEach(function(z){var r=z.rows[0],w=z.거||(z.거=r[p[1]]),x=m[w];r[p[1]]=x?x.n:w;r[p[1]+'코드']=x?x.c:'';});});
  return M;
}
/* 새 목록에 앞서 작업자가 넣었다고 표시한 때(m)를 이어 붙임 */
function 표시잇기(ent,E){Object.keys(ent).forEach(function(k){var p=E[k],m=p&&(p.s==='표시'?p.at:p.m);if(m)ent[k].m=m;});return ent;}
/* 이카운트에서 내려받은 표(2차원 배열) → {ent:{열쇠:…}, 칸:[읽은 칸]} · 머리줄은 위에 회사명 등이 있어 찾아서 씀 */
function 목록읽기(tab,A,줄들){
  var nz=function(v){return t(v).replace(/[\s*]/g,'');},cols=null,hi=-1;
  for(var i=0;i<Math.min(A.length,30)&&!cols;i++){
    var H=(A[i]||[]).map(nz),m={};
    tab.칸.forEach(function(c){var ns=[c.k].concat(c.al||[]).map(nz);for(var j=0;j<ns.length;j++){var x=H.indexOf(ns[j]);if(x>=0){m[c.k]=x;break;}}});
    var need=tab.id==='bom'?['생산품목코드','소모품목코드','소모수량']:tab.id==='grp'?['품목그룹','그룹명']:tab.칸.filter(function(c){return c.코||c.명;}).map(function(c){return c.k;});
    if(need.every(function(k){return m[k]!=null;})){cols=m;hi=i;}
  }
  if(!cols)return {err:'머리줄을 찾지 못했습니다. '+tab.이름+' 목록이 맞는지 확인해 주세요.'};
  var ent={},cmp=tab.칸.filter(function(c){return !c.no&&cols[c.k]!=null;}),아는={};
  줄들.forEach(function(z){아는[z.k]=아는[z.k]||z.k;if(z.c&&'c:'+z.c!==z.k)아는['c:'+z.c]=z.k;});   /* 줄인 품번 → 영림원 품번 줄 */
  var g=function(r,k){return cols[k]==null?'':t(r[cols[k]]);};
  if(tab.id==='bom'){
    var by={},p='',ver='',기='',pq='';
    A.slice(hi+1).forEach(function(r){r=r||[];var c=g(r,'생산품목코드'),ch=g(r,'소모품목코드');if(c){p=c;ver=g(r,'생산품BOM버전');기=g(r,'기본BOM여부');pq=g(r,'생산수량');}   /* 묶인 칸은 첫 줄에만 값이 있음 */
      if(!p||!ch)return;var B=by[p]=by[p]||{},o=B[ver]=B[ver]||{l:[],기:/^(Y|예|1|기본|사용)$/i.test(기),n:g(r,'생산품목명')};
      o.l.push([ch,(num(g(r,'소모수량'))||0)/(num(pq)||1)]);});
    Object.keys(by).forEach(function(c){var vs=Object.keys(by[c]).sort(),o=by[c][vs.filter(function(v){return by[c][v].기;})[0]]||by[c][vs[vs.length-1]];
      ent[아는['c:'+c]||'c:'+c]={c:c,v:cols['생산품목명']!=null?{'생산품목코드':c,'생산품목명':o.n}:{'생산품목코드':c},l:o.l,s:'목록'};});
  }else A.slice(hi+1).forEach(function(r){r=r||[];
    var c=g(r,tab.코드),n=tab.id==='grp'?g(r,'그룹명'):g(r,tab.칸.filter(function(x){return x.명;})[0].k);if(!n)return;
    var kc='c:'+(tab.id==='cust'?c.replace(/^(\d{3})-(\d{2})-(\d{5})$/,'$1$2$3'):c),kn='n:'+(tab.id==='grp'?g(r,'품목그룹')+'|':'')+n,v={};
    cmp.forEach(function(x){v[x.k]=g(r,x.k);});
    ent[아는[kc]||아는[kn]||(c?kc:kn)]={c:c,v:v,s:'목록'};});
  if(!Object.keys(ent).length)return {err:'목록에 줄이 없습니다.'};
  return {ent:ent,칸:Object.keys(cols)};
}
function bk(k){var h=0;for(var i=0;i<k.length;i++)h=(h*31+k.charCodeAt(i))>>>0;return h%N;}
function 이음(docs){var m={},j='[]';(docs||[]).forEach(function(d){if(d.t==='link')j=d.j||j;});JSON.parse(j).forEach(function(x){m[x[0]]=x[1];});return {m:m,j:j};}
/* 있던 짝은 그대로 두고 없는 것만 덧붙임 */
function 이음더(j,새){var A=JSON.parse(j||'[]'),a={},b={},n=A.length;A.forEach(function(x){a[x[0]]=1;b[x[1].toLowerCase()]=1;});새.forEach(function(x){var l=x[1].toLowerCase();if(a[x[0]]||b[l])return;a[x[0]]=1;b[l]=1;A.push(x);});return A.length>n?JSON.stringify(A):null;}
function 풀기(docs,id){var E={},at='';(docs||[]).forEach(function(d){if(d.t!==id)return;if(t(d.목록at)>at)at=d.목록at;JSON.parse(d.j||'[]').forEach(function(x){E[x[0]]=x[1];});});return {E:E,at:at};}
function 묶기(id,ent,at,by){var b=[];for(var i=0;i<N;i++)b.push([]);Object.keys(ent).forEach(function(k){b[bk(k)].push([k,ent[k]]);});
  return b.map(function(a,i){return {id:id+'~'+i,doc:{t:id,b:i,j:JSON.stringify(a),목록at:at,at:at,by:by}};});}

/* ---------- 화면 ---------- */
var S={탭:'cust',상:'입력할 것',q:'',고:{},max:200},그=null,늦=0;
function 판(o){
  var h=o.h,box=h('div',{class:'ecnt lsheet'}),msg=h('span',{class:'msg','aria-live':'polite'}),바쁨=false;
  var say=function(x,bad){msg.textContent=x;msg.className='msg'+(bad?' bad':'');};
  var tabs=h('div',{class:'wcpicks stktabs',role:'tablist','aria-label':'이카운트 화면'}),sts=h('div',{class:'wcpicks stktabs',role:'group','aria-label':'상태'}),info=h('div',{class:'lsinfo'}),tw=h('div',{class:'tw'}),more=h('div',{});
  var hb=o.hbar(tw),inp=h('input',{type:'search',value:S.q,placeholder:'찾기','aria-label':'찾기',on:{input:function(){S.q=inp.value;S.max=200;draw();}}});
  var M=null,sig=null,V=[],한=null;
  function calc(){var D=o.자료();if(!D)return null;var I=이음(o.이카()),s=o.키.map(function(k){return D[k];}).concat(I.j);if(!M||s.some(function(x,i){return x!==sig[i];})){sig=s;M=만들기(D,o.gone,I.m);}return M;}
  var btn=function(이름,f,주){return h('button',{type:'button',class:'btn small'+(주?' primary':''),on:{click:f}},이름);};
  var 고른=function(){return V.filter(function(x){return S.고[S.탭+x.줄.k];});};
  function 쓰기(만,끝){
    if(바쁨)return;if(!o.쓸()){say('이카운트 연동 저장 권한이 없습니다. 담당자 관리에서 권한을 받아야 합니다.',true);return;}
    바쁨=true;say('저장하는 중');var id=S.탭,L=[];for(var i=0;i<N;i++)L.push({c:'erp_ecount',id:id+'~'+i});
    o.db().updateAll(L,function(ds){return 만(ds,id);}).then(function(){바쁨=false;S.고={};say(끝);draw();},function(e){바쁨=false;say('저장하지 못했습니다. '+o.err(e),true);});
  }
  function 이음저장(새){   /* 새로 줄인 품번의 짝을 바로 남김 · 같은 묶음은 한 번만 */
    var k=JSON.stringify(새);if(!새.length||k===한||!o.쓸())return;한=k;
    o.db().updateAll([{c:'erp_ecount',id:'link'}],function(ds){var j=이음더(ds[0]&&ds[0].j,새);return [j?{$set:{t:'link',j:j,at:new Date().toISOString(),by:o.누구()}}:null];}).then(null,function(e){say('품번 연결을 저장하지 못했습니다. '+o.err(e),true);});
  }
  function 표시(켬){var L=고른();if(!L.length){say('줄을 골라 주세요.',true);return;}var now=new Date().toISOString(),누=o.누구();
    쓰기(function(ds,id){return ds.map(function(d,i){var E={},ch=false;JSON.parse(d&&d.j||'[]').forEach(function(x){E[x[0]]=x[1];});
      L.forEach(function(x){if(bk(x.줄.k)!==i)return;var e=E[x.줄.k];
        if(!켬){if(e&&e.s==='표시'){if(e.전)E[x.줄.k]=e.전;else delete E[x.줄.k];ch=true;}return;}
        var v={};BY[id].칸.forEach(function(c){if(!c.no&&!(c.코&&!x.줄.c))v[c.k]=x.줄.rows[0]?x.줄.rows[0][c.k]:'';});
        E[x.줄.k]={c:x.줄.c||(e&&e.c)||'',v:v,l:x.줄.l||null,s:'표시',at:now,by:누,전:e?(e.s==='표시'?e.전||null:e):null};ch=true;});
      return ch?{$set:{t:id,b:i,j:JSON.stringify(Object.keys(E).map(function(k){return [k,E[k]];})),목록at:t(d&&d.목록at),at:now,by:누}}:null;});},
      L.length+'건 '+(켬?'입력함으로 표시했습니다.':'표시를 취소했습니다.'));}
  var fi=h('input',{type:'file',accept:'.xlsx,.xls,.csv',hidden:true,on:{change:function(){var f=fi.files[0],tab=BY[S.탭];fi.value='';if(!f)return;
    if(!calc()||o.이카()==null){say('자료를 불러오는 중입니다. 잠시 뒤 다시 해 주세요.',true);return;}
    Promise.all([o.xlsx(),f.arrayBuffer()]).then(function(a){var wb=a[0].read(a[1],{type:'array'}),A=a[0].utils.sheet_to_json(wb.Sheets[wb.SheetNames[0]],{header:1,raw:false,defval:''});
      var R=목록읽기(tab,A,M[tab.id]);if(R.err){say(R.err,true);return;}
      var P=풀기(o.이카(),tab.id).E,빠=Object.keys(P).filter(function(k){return !R.ent[k];}).length,n=Object.keys(R.ent).length;
      if(S.탭!==tab.id)return;
      if(!confirm(tab.이름+' 이카운트 목록 '+n+'건으로 바꿉니다.'+(빠?'\n전에 있던 '+빠+'건이 이 목록에 없습니다. 조건 없이 전체를 내려받은 목록이 맞나요?':'')))return;
      var now=new Date().toISOString();
      쓰기(function(ds){var B=묶기(tab.id,표시잇기(R.ent,풀기(ds.filter(Boolean),tab.id).E),now,o.누구());return B.map(function(x){return {$set:x.doc};});},'이카운트 목록 '+n+'건과 맞췄습니다.');
    }).catch(function(){say('파일을 읽지 못했습니다.',true);});}}});
  function 표값(L){var ks=BY[S.탭].칸.map(function(c){return c.k;});return [ks].concat([].concat.apply([],L.map(function(x){return x.줄.rows.map(function(r){return ks.map(function(k){return k===BY[S.탭].코드&&!x.줄.c?(x.e?x.e.c:''):r[k];});});})));}
  function 내보낼(){var L=고른();return L.length?L:V;}
  function 엑셀(){var L=내보낼();if(!L.length){say('내보낼 줄이 없습니다.',true);return;}
    o.xlsx().then(function(X){var A=표값(L),ws=X.utils.aoa_to_sheet(A);Object.keys(ws).forEach(function(a){if(a[0]!=='!'&&ws[a].t==='s')ws[a].z='@';});
      var wb=X.utils.book_new();X.utils.book_append_sheet(wb,ws,BY[S.탭].이름);
      o.저장(new Blob([X.write(wb,{bookType:'xlsx',type:'array'})],{type:'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'}),'이카운트_'+BY[S.탭].이름+'_'+S.상.replace(/ /g,'')+'_'+L.length+'건.xlsx');say(L.length+'건을 내려받았습니다.');},function(){say('엑셀 도구를 불러오지 못했습니다.',true);});}
  function 복사(){var L=내보낼();navigator.clipboard.writeText(표값(L).slice(1).map(function(r){return r.map(function(v){return t(v).replace(/[\t\r\n]+/g,' ');}).join('\t');}).join('\n')).then(function(){say(L.length+'건을 복사했습니다.');},function(){say('복사하지 못했습니다.',true);});}
  function draw(){
    var tab=BY[S.탭],m=calc(),X=o.이카(),bad=o.못읽음();
    tabs.replaceChildren.apply(tabs,TABS.map(function(x,i){var on=x.id===S.탭;return h('button',{type:'button',role:'tab',class:'btn small wcpick'+(on?' primary':''),'aria-selected':on?'true':'false',on:{click:function(){if(바쁨)return;S.탭=x.id;S.고={};S.max=200;say('');draw();}}},(i+1)+'. '+x.이름);}));
    if(bad||!m||X==null){V=[];sts.replaceChildren();more.replaceChildren();tw.replaceChildren();info.replaceChildren(h('span',{},bad?'읽지 못한 자료: '+bad:'불러오는 중'));return;}
    이음저장(m.새짝);
    거래처맞춤(m,풀기(X,'cust').E);
    var P=풀기(X,tab.id),cnt={},all=m[tab.id].map(function(z){var r=견줌(tab,z,P.E);cnt[r.s]=(cnt[r.s]||0)+1;return {줄:z,s:r.s,d:r.d,e:r.e,옛:r.옛};});
    sts.replaceChildren.apply(sts,ST.map(function(x){var on=x===S.상;return h('button',{type:'button',class:'btn small wcpick'+(on?' primary':''),'aria-pressed':on?'true':'false',on:{click:function(){S.상=x;S.고={};S.max=200;draw();}}},x+' '+(cnt[x]||0));}));
    var qw=S.q.trim().toLowerCase().split(/\s+/).filter(Boolean);
    V=all.filter(function(x){if(x.s!==S.상)return false;if(!qw.length)return true;var a=(x.줄.k+JSON.stringify(x.줄.rows)).toLowerCase();return qw.every(function(w){return a.indexOf(w)>=0;});});
    info.replaceChildren(h('span',{},'입력폼 등록완료 '+all.length+'건'),h('span',{},'이카운트 목록 '+(P.at?new Date(P.at).toLocaleString('ko-KR',{dateStyle:'short',timeStyle:'short'}):'없음')));
    var see=V.slice(0,S.max),더=S.상==='고칠 것'||S.상==='확인 필요';
    var allc=h('input',{type:'checkbox','aria-label':'모두 고르기',checked:!!V.length&&V.every(function(x){return S.고[S.탭+x.줄.k];}),on:{change:function(){V.forEach(function(x){S.고[S.탭+x.줄.k]=allc.checked;});draw();}}});
    var tr=[];see.forEach(function(x){x.줄.rows.forEach(function(r,i){var n=x.줄.rows.length;
      var c=i?null:h('td',{rowspan:n>1?n:null},h('input',{type:'checkbox','aria-label':x.줄.n+' 고르기',checked:!!S.고[S.탭+x.줄.k],on:{change:function(e){S.고[S.탭+x.줄.k]=e.target.checked;}}}));
      var w=!더||i?null:h('td',{rowspan:n>1?n:null},[x.줄.막,x.옛?'이카운트에 옛 자료 있음':''].concat(x.d.map(function(k){return k+(x.e.v&&k in x.e.v?': 이카운트 「'+t(x.e.v[k])+'」':' 다름');})).filter(Boolean).join(' · '));
      tr.push(h('tr',{},c,w,tab.칸.map(function(k){var v=k.코&&!x.줄.c?(x.e?x.e.c:''):r[k.k];return h('td',{},t(v));})));});});
    tw.replaceChildren(h('table',{},h('thead',{},h('tr',{},h('th',{},allc),더?h('th',{},'까닭'):null,tab.칸.map(function(c){return h('th',{},c.k);}))),h('tbody',{},tr.length?tr:h('tr',{},h('td',{colspan:tab.칸.length+2},'없습니다.')))));
    more.replaceChildren(V.length>S.max?btn('더 보기 '+(V.length-S.max)+'건',function(){S.max+=500;draw();}):'');
  }
  그=function(){if(!box.isConnected){그=null;return;}clearTimeout(늦);늦=setTimeout(draw,200);};
  box.append(h('div',{class:'stephead'},h('h2',{},'이카운트 연동')),tabs,sts,
    h('div',{class:'actions'},btn('엑셀 다운로드',엑셀),btn('복사',복사),btn('입력함 표시',function(){표시(true);},1),btn('표시 취소',function(){표시(false);}),btn('이카운트 목록 올리기',function(){fi.click();}),fi,msg),
    h('div',{class:'lsearch'},inp),info,hb,tw,more);
  box.prepend(document.createComment(' 입력 작업자 매뉴얼 = https://github.com/vivivic-cloud/vivivic-apps/blob/main/이카운트등록/입력매뉴얼.md '));
  draw();return box;
}
var 밖={판:판,다시:function(){if(그)그();},TABS:TABS,만들기:만들기,줄임:줄임,이음:이음,이음더:이음더,견줌:견줌,거래처맞춤:거래처맞춤,표시잇기:표시잇기,목록읽기:목록읽기,묶기:묶기,풀기:풀기};
if(typeof module!=='undefined'&&module.exports)module.exports=밖;else root.이카운트연동=밖;
})(typeof window!=='undefined'?window:this);
