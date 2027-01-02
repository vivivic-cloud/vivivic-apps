/* 벤더피아 주문 (2027-01-01)
   그날(배송출발일) 나간 주문을 벤더피아에서 받아 ① 세트품목입고입력 ② 거래명세서입력 으로 나눔. 영림원에는 저장하지 않음.
   입력폼.js 가 판() 으로 부름. 셈 = 계획()(시험 = node 벤더피아주문.시험.js).
   쓰는 곳 = erp_vporders 만.
     문서 d<날짜8> {기준월,날짜,출처,status,j,결과,at,by} · j = JSON [[주문번호,CS,몰,상품코드,상품명,수량,[[단품코드,단품명,수량,매입처]…],판매금액]…](판매금액 = 벤더피아 주문관리, 못 찾은 주문·예전에 불러온 것은 없음). 9번째 칸 = 나눠 나간 주문만 [아직 안 나간 단품, 앞서 나간 단품, 뒤에 나간 단품](꼴 = vp-data.js 출고주문받기) · 하루 = 문서 하나라 다시 불러와도 안 겹침(j 만 갈고 결과는 그대로).
       결과 = JSON {열쇠:{s:'완료'|'실패',수량,no:전표번호,까닭}} — 영림원 입력 작업자가 적음. 열쇠 = 줄의 k(입고|세트품번|단품 창고 · 판매|주문번호).
     문서 mall {j:JSON {몰:영림원 거래처}}.
   ⚠ 고객 이름·전화·주소·몰 주문번호는 받지도 남기지도 않음(vp-data.js 출고주문받기).
   ⚠ 세트 입고가 모두 완료된 뒤 판매 출고. 세트는 자동입고가 꺼져 있어야 함(켜져 있으면 두 번 입고됨). 재고 모자람은 여기서 안 봄 — 저장 전에 영림원에서 확인. */
(function(root){
"use strict";
var t=function(v){return String(v==null?'':v).trim();},lo=function(v){return t(v).toLowerCase();},세트품번=function(v){return 'P'+t(v);};   /* 세트품번 = P + 벤더피아 상품코드 */
/* 회사가 같은 것만. 같은 표 = 발주역입력/수입상품등록.js 아는거래처 */
var 아는몰={'스마트스토어':'네이버','카페24':'자사몰','오늘의집':'버킷플레이스','CJ온스타일':'씨제이이엔엠','SSG.COM':'에스에스지닷컴','GS shop':'지에스리테일홈쇼핑'};
/* 벤더피아 매입처 이름 → 영림원 창고 이름 */
var 아는창고={'코티가구':'E공장1 -코티가구'};
function 자료(D,gone){
  var ok=function(k){return (D[k]||[]).filter(function(r){return r.status==='완료'&&!(gone&&gone(r));});},o={품목:{},세트:{},창고:{},거래처:[]};
  ok('items').concat(ok('materials')).forEach(function(r){if(r.state!=='폐기')o.품목[lo(r.code)]=1;});
  (D.setitems||[]).filter(function(r){return (r.status==='완료'||r.edit&&r.edit.changed&&r.edit.changed.length)&&!(gone&&gone(r));}).forEach(function(r){var c={};(r.rows||[]).forEach(function(x){if(x&&t(x.ccode))c[lo(x.ccode)]=(c[lo(x.ccode)]||0)+(Number(x.qty)||0);});o.세트[lo(r.pcode)]={c:c,auto:r.autoin===true||r.autoin==='True'};});
  ok('warehouses').forEach(function(r){if(!r.notUse)o.창고[t(r.name)]=1;});
  ok('vendors').forEach(function(r){if((r.kinds||[]).some(function(k){return /매출|판매/.test(k);}))o.거래처.push(t(r.name));});
  o.거래처.sort(function(a,b){return a.localeCompare(b,'ko');});
  return o;
}
function 같음(a,b){var x=Object.keys(a),y=Object.keys(b);return x.length===y.length&&x.every(function(k){return a[k]===b[k];});}
/* 나눠 나간 주문 — 이 날짜에 다 갖춰진 상품 수 = (이 날짜까지 갖춰진 수) − (앞 날짜까지 갖춰진 수). 날짜마다 따로 불러와도 합이 주문 수량을 넘지 않음.
   {o: 갖춰진 수만큼의 주문(없으면 null) · 판매금액은 수량대로 나눔, 끝: 이 날짜로 주문이 다 끝났는지} */
function 나눔(o,M){
  var 남=o[8][0],앞=(o[8][1]||[]).map(function(x){return x.slice(1);}),뒤=(o[8][2]||[]).map(function(x){return x.slice(1);}),q=o[5],지=앞.concat(o[6]),S=M.세트[lo(세트품번(o[3]))];
  var 합=function(L){var m={};L.forEach(function(x){m[lo(x[0])]=(m[lo(x[0])]||0)+x[2];});return m;},하=null,모=합(지.concat(뒤));
  if(!(q>0))return {o:null,끝:false};
  if(!남){하={};Object.keys(모).forEach(function(k){하[k]=모[k]/q;});}   /* 모두 나감 = 실제 나간 단품이 기준 */
  else if(S&&Object.keys(모).every(function(k){return S.c[k];}))하=S.c;
  var 갖=function(L){var m=합(L);return 하?Math.min.apply(null,[q].concat(Object.keys(하).map(function(k){return Math.floor((m[k]||0)/하[k]+1e-9);}))):0;};
  var 전=갖(앞),후=갖(지),n=후-전,본={},L=[];
  if(!(n>0))return {o:null,끝:후>=q};
  지.forEach(function(x){var k=lo(x[0]),c=k+'@'+x[3];if(!본[k]){본[k]={};L.push([x[0],x[1],하[k]*n,x[3]]);}본[k][c]=x[3];});
  var 금=o[7]==null?o[7]:Math.round(o[7]*후/q)-Math.round(o[7]*전/q);
  return {o:[o[0],o[1],o[2],o[3],o[4],n,L,금],끝:후>=q,창:L.filter(function(x){return Object.keys(본[lo(x[0])]).length>1;}).map(function(x){return x[0];})};
}
function 계획(주문,M,몰,결과){
  var R=결과||{},세=[],판=[],보=[],일=[],모={},전={},있={};
  var 거래=function(m){var v=Object.prototype.hasOwnProperty.call(몰||{},m)?몰[m]:아는몰[m];return v&&M.거래처.indexOf(v)>=0?v:'';};
  주문.forEach(function(o){
    var 나뉨=o[8]&&!o[1]?나눔(o,M):null;
    if(나뉨){
      if(!나뉨.끝||!나뉨.o)일.push(o);
      if(!나뉨.o){있['판매|'+t(o[0])]=1;if((R['판매|'+t(o[0])]||{}).s==='완료')보.push({o:o,why:['영림원에 넣었는데 이 날짜에 다 나간 상품이 아님']});return;}
      o=나뉨.o;
    }
    var n=t(o[0]),L=(o[6]||[]).map(function(x){return 아는창고[x[3]]?[x[0],x[1],x[2],아는창고[x[3]]]:x;}),q=o[5],c=lo(o[3]),why=[],uq=function(a){return a.filter(function(v,i){return a.indexOf(v)===i;});},S=c?M.세트[lo(세트품번(o[3]))]:null,나={};
    /* 구성 단품이 한 가지인 상품 = 상품(P)이 「완료」로 있으면 상품으로, 없으면 단품으로 나감. 같은 단품·같은 매입처 줄은 합침 */
    var 한=!!S&&Object.keys(S.c).length===1&&L.length>0&&L.every(function(x){return lo(x[0])===lo(L[0][0]);}),묶=한||L.length>1;
    if(한)L=L.reduce(function(a,x){var y=a.filter(function(z){return z[3]===x[3];})[0];if(y)y[2]+=x[2];else a.push(x.slice());return a;},[]);
    있['판매|'+n]=1;
    if(o[1])why.push(o[1]+' 주문');
    if(!c)why.push('주문관리에서 못 찾음');
    if(!(q>0)||L.some(function(x){return !(x[2]>0);}))why.push('수량 확인');
    var a=uq(L.filter(function(x){return !M.품목[lo(x[0])];}).map(function(x){return x[0];}));if(a.length)why.push('영림원에 없는 단품: '+a.join(', '));
    a=uq(L.filter(function(x){return !M.창고[x[3]];}).map(function(x){return x[3]||'매입처 없음';}));if(a.length)why.push('영림원에 없는 창고: '+a.join(', '));
    if(나뉨&&나뉨.창.length)why.push('나눠 나간 단품의 매입처가 다름: '+나뉨.창.join(', '));
    L.forEach(function(x){나[lo(x[0])]=(나[lo(x[0])]||0)+x[2];});
    if(묶&&c){
      if(!S)why.push('영림원에 없는 세트');
      else{var 할={};Object.keys(S.c).forEach(function(k){할[k]=S.c[k]*q;});
        if(!같음(나,할))why.push('세트 구성과 나간 단품이 다름');else if(Object.keys(나).length!==L.length)why.push('같은 단품이 여러 줄');
        if(S.auto)why.push('세트 자동입고가 켜져 있음');}}
    var v=거래(o[2]);if(!v)why.push('거래처 없는 몰: '+(o[2]||'빈칸'));
    if(why.length&&!(R['판매|'+n]&&R['판매|'+n].s==='완료')){보.push({o:o,why:why});return;}
    var r=R['판매|'+n]||{};
    판.push({k:'판매|'+n,n:n,거:v,몰:o[2],c:묶?세트품번(o[3]):L[0][0],name:묶?o[4]:L[0][1],q:묶?q:L[0][2],amt:o[7],wh:묶?'본사':L[0][3],s:r.s||'대기',no:r.no||'',까닭:r.까닭||''});
    if(!묶||why.length)return;
    var k='입고|'+lo(세트품번(o[3]))+'|'+L.map(function(x){return lo(x[0])+'@'+x[3];}).sort().join(','),m=모[k];
    if(!m){전[c]=(전[c]||0)+1;m=모[k]={k:k,전:전[c],c:세트품번(o[3]),name:o[4],q:0,l:L.map(function(x){return {c:x[0],name:x[1],one:x[2]/q,wh:x[3]};})};세.push(m);}   /* 같은 세트가 한 전표에 두 번이면 영림원이 막음 → 창고가 다르면 다음 전표 */
    m.q+=q;
  });
  var 세줄=[];
  세.forEach(function(m){var r=R[m.k]||{},한=r.s==='완료'?Number(r.수량)||0:0;
    if(한)세줄.push(Object.assign({},m,{q:한,s:'완료',no:r.no||'',까닭:''}));
    if(m.q>한)세줄.push(Object.assign({},m,{q:m.q-한,s:r.s==='실패'?'실패':'대기',no:'',까닭:r.까닭||''}));});   /* 넣은 뒤 주문이 늘면 늘어난 만큼만 대기 */
  Object.keys(R).forEach(function(k){if(k.indexOf('판매|')===0&&R[k].s==='완료'&&!있[k])보.push({o:[k.slice(3),'','','','',0,[]],why:['영림원에 넣은 뒤 이 날짜에서 빠진 주문']});});
  세줄.sort(function(a,b){return a.전-b.전;});판.sort(function(a,b){return a.거.localeCompare(b.거,'ko');});
  return {세트:세줄,판매:판,일부:일,보류:보};
}

/* 확인 필요 중 영림원에 없는 단품·세트의 벤더피아 코드와 그 매입처(CS 주문은 나간 단품이 상품 구성과 다를 수 있어 단품만) */
function 미등록(보,M){
  var 코={},처={};
  보.forEach(function(x){var L=x.o[6]||[],c=lo(x.o[3]),없=L.filter(function(y){return y[0]&&!M.품목[lo(y[0])];}),세=!x.o[1]&&c&&L.length>1&&!M.세트[lo(세트품번(x.o[3]))];
    없.forEach(function(y){코[y[0]]=1;if(y[3])처[y[3]]=1;});if(세){코[x.o[3]]=1;L.forEach(function(y){if(y[3])처[y[3]]=1;});}});
  return {코드:Object.keys(코),처:Object.keys(처).sort()};
}

/* ---------- 화면 ---------- */
var 탭들=[['주문','주문'],['세트','1. 세트 입고'],['판매','2. 판매 출고'],['일부','일부 출고'],['보류','확인 필요'],['몰','몰 거래처']];
var S={날:'',탭:'주문',q:'',max:300,까:''},그=null,늦=0,바쁨=false;
function 원(v){return v==null?'':Number(v).toLocaleString('ko-KR');}
function 오늘(){var d=new Date();return d.getFullYear()+'-'+('0'+(d.getMonth()+1)).slice(-2)+'-'+('0'+d.getDate()).slice(-2);}
function 판(o){
  var h=o.h,box=h('div',{class:'lsheet'}),msg=h('span',{class:'msg','aria-live':'polite'}),T=null,몰=null,읽은='',err='';
  var say=function(x,bad){msg.textContent=x;msg.className='msg'+(bad?' bad':'');};
  if(!S.날)S.날=오늘();
  var day=h('input',{type:'date',value:S.날,'aria-label':'배송출발일',style:'width:auto',on:{change:function(){if(!day.value||바쁨){day.value=S.날;return;}S.날=day.value;S.까='';읽기();}}});
  var get=h('button',{type:'button',class:'btn primary',on:{click:받기}},'벤더피아에서 주문 불러오기');
  var tabs=h('div',{class:'wcpicks stktabs',role:'tablist','aria-label':'보기',style:'margin-top:12px'}),sub=h('div',{class:'wcpicks stktabs'}),info=h('div',{class:'lsinfo'}),tw=h('div',{class:'tw'}),more=h('div',{}),hb=o.hbar(tw);
  var inp=h('input',{type:'search',value:S.q,placeholder:'찾기','aria-label':'찾기',on:{input:function(){S.q=inp.value;S.max=300;draw();}}});
  var id=function(){return 'd'+S.날.replace(/-/g,'');},C=function(i){return o.db().collection('erp_vporders').doc(i);};
  function 읽기(){var 날=S.날;T=null;읽은='';err='';draw();
    Promise.all([C(id()).get(),C('mall').get()]).then(function(r){if(날!==S.날)return;T=r[0];몰=JSON.parse(r[1]&&r[1].j||'{}');읽은=날;draw();},function(e){if(날!==S.날)return;err='주문을 읽지 못했습니다. '+o.err(e);draw();});}
  function 받기(){
    if(바쁨)return;if(!o.쓸()){say('벤더피아 주문 저장 권한이 없습니다. 담당자 관리에서 권한을 받아야 합니다.',true);return;}
    if(!root.VP실시간){say('벤더피아와 잇는 도구를 불러오지 못했습니다. 새로고침해 주세요.',true);return;}
    var 날=S.날,i=id();바쁨=true;get.disabled=day.disabled=true;
    root.VP실시간.출고주문(날,function(x){say(x);}).then(function(r){
      if(r.로그인===false)throw new Error('열린 벤더피아 창에서 로그인한 뒤 다시 눌러 주세요.');
      if(r.로그인!==true)throw new Error(r.까닭==='확장없음'?'벤더피아연동이 있는 크롬에서 눌러 주세요.':r.까닭||'벤더피아에서 받지 못했습니다.');
      if(!r.주문.length)throw new Error('이 날짜에 나간 주문이 없습니다.');
      var now=new Date().toISOString();
      return o.db().updateAll([{c:'erp_vporders',id:i}],function(ds){return [{$set:{기준월:날.slice(0,7),날짜:날,출처:'벤더피아',status:'대기',j:JSON.stringify(r.주문),결과:ds[0]&&ds[0].결과||'{}',at:now,by:o.누구()}}];}).then(function(){say('주문 '+r.주문.length+'건을 불러왔습니다.');});
    }).then(function(){끝();if(날===S.날)읽기();},function(e){끝();say(e&&e.code?'저장하지 못했습니다. '+o.err(e):e&&e.message||'불러오지 못했습니다.',true);});
  }
  function 끝(){바쁨=false;get.disabled=day.disabled=false;}
  function 몰저장(m,v){if(!o.쓸()){say('저장 권한이 없습니다.',true);draw();return;}
    o.db().updateAll([{c:'erp_vporders',id:'mall'}],function(ds){var x=JSON.parse(ds[0]&&ds[0].j||'{}');x[m]=v;몰=x;return [{$set:{t:'mall',j:JSON.stringify(x),at:new Date().toISOString(),by:o.누구()}}];}).then(function(){say(m+' 거래처를 저장했습니다.');draw();},function(e){say('저장하지 못했습니다. '+o.err(e),true);읽기();});}
  function draw(){
    var D=o.자료(),bad=o.못읽음()||err;
    var 비움=function(x){tabs.replaceChildren();sub.replaceChildren();tw.replaceChildren();more.replaceChildren();info.replaceChildren(h('span',{},x));};
    if(bad){비움(bad);return;}if(!D||읽은!==S.날){비움('불러오는 중');return;}if(!T){비움('아직 불러오지 않은 날짜입니다.');return;}
    var 주문=JSON.parse(T.j||'[]'),M=자료(D,o.gone),P=계획(주문,M,몰,JSON.parse(T.결과||'{}')),몰들={};
    주문.forEach(function(x){몰들[x[2]]=(몰들[x[2]]||0)+1;});
    var 수={주문:주문.length,세트:P.세트.length,판매:P.판매.length,일부:P.일부.length,보류:P.보류.length,몰:Object.keys(몰들).length};
    tabs.replaceChildren.apply(tabs,탭들.map(function(x){var on=x[0]===S.탭;return h('button',{type:'button',role:'tab',class:'btn small wcpick'+(on?' primary':''),'aria-selected':on?'true':'false',on:{click:function(){S.탭=x[0];S.까='';S.max=300;draw();}}},x[1]+' '+수[x[0]]);}));
    info.replaceChildren(h('span',{},'불러온 때 '+new Date(T.at).toLocaleString('ko-KR',{dateStyle:'short',timeStyle:'short'})));
    var 머리,줄,단=function(L){return L.map(function(x){return h('div',{},x);});};
    if(S.탭==='주문'){머리=['주문번호','CS','몰','상품코드','상품명','수량','판매금액','나간 단품','수량','매입처'];
      줄=주문.map(function(x){return [x[0],x[1],x[2],x[3],x[4],x[5],원(x[7]),단(x[6].map(function(y){return y[0];})),단(x[6].map(function(y){return y[2];})),단(x[6].map(function(y){return y[3];}))];});}
    else if(S.탭==='세트'){머리=['상태','전표','세트품번','세트품명','수량','구성품번','소요수량','기본창고','전표번호','까닭'];
      줄=P.세트.map(function(x){return [x.s,x.전,x.c,x.name,x.q,단(x.l.map(function(y){return y.c;})),단(x.l.map(function(y){return y.one*x.q;})),단(x.l.map(function(y){return y.wh;})),x.no,x.까닭];});}
    else if(S.탭==='판매'){머리=['상태','거래처','몰','주문번호','품번','품명','수량','판매금액','창고','전표번호','까닭'];
      줄=P.판매.map(function(x){return [x.s,x.거,x.몰,x.n,x.c,x.name,x.q,원(x.amt),x.wh,x.no,x.까닭];});}
    else if(S.탭==='일부'){머리=['주문번호','몰','상품코드','상품명','수량','출고일','나간 단품','수량','남은 단품','상품 출고일'];
      줄=P.일부.map(function(x){var a=x[8][1].concat(x[6].map(function(y){return [S.날,y[0],y[1],y[2]];}),x[8][2]).sort(function(p,q){return p[0]<q[0]?-1:p[0]>q[0]?1:0;}),칸=function(i){return 단(a.map(function(y){return y[i];}));};
        return [x[0],x[2],x[3],x[4],x[5],칸(0),칸(1),칸(3),x[8][0],x[8][0]?'나머지가 나가는 날':a[a.length-1][0]];});}
    else if(S.탭==='보류'){머리=['까닭','주문번호','몰','상품코드','상품명','수량','나간 단품'];
      줄=P.보류.filter(function(x){return !S.까||x.why.some(function(w){return w.split(':')[0]===S.까;});}).map(function(x){return [단(x.why),x.o[0],x.o[2],x.o[3],x.o[4],x.o[5]||'',단(x.o[6].map(function(y){return y[0]+(y[2]>1?' × '+y[2]:'');}))];});}
    else{머리=['몰','주문','영림원 거래처'];
      줄=Object.keys(몰들).sort(function(a,b){return 몰들[b]-몰들[a];}).map(function(m){var v=Object.prototype.hasOwnProperty.call(몰,m)?몰[m]:아는몰[m]||'';
        var s=h('select',{'aria-label':m+' 거래처',disabled:!o.쓸(),on:{change:function(){몰저장(m,s.value);}}},[h('option',{value:''},'')].concat(M.거래처.map(function(x){return h('option',{value:x,selected:x===v},x);})));
        return [m,몰들[m],s];});}
    var 까={};if(S.탭==='보류')P.보류.forEach(function(x){x.why.map(function(w){return w.split(':')[0];}).forEach(function(w,i,a){if(a.indexOf(w)===i)까[w]=(까[w]||0)+1;});});
    sub.replaceChildren.apply(sub,Object.keys(까).sort(function(a,b){return 까[b]-까[a];}).map(function(w){var on=S.까===w;return h('button',{type:'button',class:'btn small wcpick'+(on?' primary':''),'aria-pressed':on?'true':'false',on:{click:function(){S.까=on?'':w;S.max=300;draw();}}},w+' '+까[w]);}));
    var qw=S.q.trim().toLowerCase().split(/\s+/).filter(Boolean),글=function(v){return Array.isArray(v)?v.map(글).join(' '):v&&v.nodeType?v.textContent:t(v);};
    if(qw.length)줄=줄.filter(function(r){var a=(S.탭==='몰'?t(r[0]):r.map(글).join(' ')).toLowerCase();return qw.every(function(w){return a.indexOf(w)>=0;});});
    if(S.탭==='보류'){var 없는=미등록(P.보류,M);if(없는.코드.length)sub.append(h('button',{type:'button',class:'btn small primary',on:{click:function(){o.새상품(S.날+' 주문',없는.코드,없는.처);}}},'없는 상품 대기로 넣기 '+없는.코드.length));}
    tw.replaceChildren(h('table',{},h('thead',{},h('tr',{},머리.map(function(x){return h('th',{},x);}))),h('tbody',{},줄.length?줄.slice(0,S.max).map(function(r){return h('tr',{},r.map(function(v){return h('td',{},v&&v.nodeType||Array.isArray(v)?v:t(v));}));}):h('tr',{},h('td',{colspan:머리.length},'없습니다.')))));
    more.replaceChildren(줄.length>S.max?h('button',{type:'button',class:'btn small',on:{click:function(){S.max+=500;draw();}}},'더 보기 '+(줄.length-S.max)+'건'):'');
  }
  그=function(){if(!box.isConnected){그=null;return;}clearTimeout(늦);늦=setTimeout(draw,200);};
  box.append(h('div',{class:'stephead'},h('h2',{},'벤더피아 주문')),h('div',{class:'actions'},day,get,msg),tabs,sub,h('div',{class:'lsearch'},inp),info,hb,tw,more);
  if(바쁨)get.disabled=day.disabled=true;
  읽기();return box;
}
var 밖={판:판,다시:function(){if(그)그();},자료:자료,계획:계획,미등록:미등록};
if(typeof module!=='undefined'&&module.exports)module.exports=밖;else root.벤더피아주문=밖;
})(typeof window!=='undefined'?window:this);
