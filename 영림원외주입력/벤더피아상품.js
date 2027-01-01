/* 벤더피아 새 상품 (2027-01-01) — 주문 불러올 때도 미등록 상품이 있으면 바로 이어지게.
   매입처 하나를 골라 벤더피아 단품·상품을 받아, 영림원에 없는 것을 입력폼 「대기」 로 넣음. 영림원에는 저장하지 않음.
   입력폼.js 가 판() 으로 부름. 셈 = 나눔()(시험 = node 벤더피아상품.시험.js). 받는 꼴 = vp-data.js 새상품받기.
   쓰는 곳 = erp_vporders/p|<매입처> {매입처,j:{단품,상품},at,by} · erp_vporders/매입처 {j:[이름…]} · 「대기로 넣기」 만 erp_items · erp_setitems(없는 문서만 만듦, 있으면 안 건드림).
   세트 = 단품이 두 가지 이상인 상품. 단품 하나짜리 상품은 세트 없이 단품으로 나감(벤더피아주문.js 계획과 같음).
   세트품은 품목등록(세트품)과 세트구성품등록을 같이 넣음. 자동입고는 늘 끔 · 기본창고 = 매입처 · 단가 비율 = 구성품수량(임시, 입력폼.js SET_TEMP 와 같음). */
(function(root){
"use strict";
var t=function(v){return String(v==null?'':v).trim();},lo=function(v){return t(v).toLowerCase();},잎=function(p){return t(p).split('>').pop().trim();},세트품번=function(v){return 'P'+t(v);};   /* 세트품번 = P + 벤더피아 상품코드 */
function 자료(D,gone){
  var o={품목:{},폐기:{},세트:{},창고:{},거래처:{},분류:{},구매:{}},셈={};
  var ok=function(k){return (D[k]||[]).filter(function(r){return r.status!=='오류'&&!(gone&&gone(r));});};
  ok('items').concat(ok('materials')).forEach(function(r){var k=lo(r.code);if(r.state==='폐기'){o.폐기[k]=1;return;}o.품목[k]=r;
    if(r.asset!=='세트품'&&t(r.buyVendor)){var v=t(r.buyVendor),a=r.asset+'|'+r.io;셈[v]=셈[v]||{};셈[v][a]=(셈[v][a]||0)+1;}});
  Object.keys(셈).forEach(function(v){o.구매[v]=Object.keys(셈[v]).sort(function(a,b){return 셈[v][b]-셈[v][a];})[0].split('|');});
  ok('setitems').forEach(function(r){var c={};(r.rows||[]).forEach(function(x){if(x&&t(x.ccode))c[lo(x.ccode)]=(c[lo(x.ccode)]||0)+(Number(x.qty)||0);});o.세트[lo(r.pcode)]={c:c,l:r.rows||[],status:r.status};});
  ok('warehouses').forEach(function(r){if(!r.notUse&&r.status==='완료')o.창고[t(r.name)]=1;});
  ok('vendors').forEach(function(r){o.거래처[t(r.name)]=1;});
  ok('classes').forEach(function(r){if(r.kind==='제상품')o.분류[잎(r.name)]=[r.big,r.mid,r.name].map(t).join(' > ');});
  return o;
}
function 길(M,v){return M.분류[잎(v)]||'';}   /* 품목소분류 = 등록된 대 > 중 > 소 */
/* 받은 = [{매입처,단품:[[코드,명,매입처,분류,상태]…],상품:[[코드,명,상태,[단품코드…],[매입처…]]…]}…] · 좁힘 = {소문자 코드:1} 이면 그 코드만 · 제안(이름) → 소분류 */
function 나눔(받은,M,좁힘,제안){
  var 단=[],새=[],보=[],바=[],본={},모={},차=[];
  받은.forEach(function(b){
    (b.단품||[]).forEach(function(x){var k=lo(x[0]);if(!k||본[k])return;본[k]=1;
      if(M.품목[k]||/^erp\./.test(x[3])||좁힘&&!좁힘[k])return;
      var g=M.구매[x[2]]||['',''];단.push({k:k,c:x[0],name:x[1],v:x[2],st:x[4],asset:g[0],io:g[1],small:길(M,제안?제안(x[1]):''),why:M.폐기[k]?['폐기된 품번']:[]});});
    (b.상품||[]).forEach(function(x){var k=lo(x[0]);if(!k)return;if(!모[k]){모[k]=[];차.push(k);}모[k].push(x);});});
  차.forEach(function(k){
    var L=모[k].filter(function(x){return x[2]==='판매중';}),왜=[];if(!L.length)L=모[k];
    var 꼴=function(x){return x[3].map(lo).sort().join('|');},x=L[0],n={},순=[];
    if(L.some(function(y){return 꼴(y)!==꼴(x);}))왜.push('매출처마다 구성이 다름');
    x[3].forEach(function(c,i){var q=lo(c);if(!n[q]){n[q]={c:c,q:0,wh:x[4][i]||''};순.push(q);}else if(n[q].wh!==(x[4][i]||''))왜.push('같은 단품의 매입처가 둘');n[q].q++;});
    if(순.length<2)return;
    if(x[3].length!==x[4].length)왜=['구성이 길어 잘림'];
    var 품=세트품번(x[0]),pk=lo(품),S=M.세트[pk],r={k:pk,c:품,name:x[1],st:x[2],l:순.map(function(q){var p=M.품목[q];return {k:q,c:p?p.code:n[q].c,name:p?p.name:'',q:n[q].q,wh:n[q].wh};})};
    /* 중지된 매출처 줄에는 옛 구성이 남아 있음 → 판매중 줄만 견줌 */
    if(S){var 같=Object.keys(S.c).length===순.length&&순.every(function(q){return S.c[q]===n[q].q;});if(x[2]==='판매중'&&(!같||왜.length)&&(!좁힘||좁힘[k])){r.전=S.l;r.why=왜;바.push(r);}return;}
    if(좁힘&&!좁힘[k])return;
    var 없=r.l.filter(function(y){return !M.품목[y.k];}).map(function(y){return y.c;}),창=r.l.map(function(y){return y.wh;}).filter(function(w,i,a){return !M.창고[w]&&a.indexOf(w)===i;}),P=M.품목[pk];
    if(왜[0]==='구성이 길어 잘림')없=창=[];
    if(없.length)왜.push('영림원에 없는 단품: '+없.join(', '));
    if(창.length)왜.push('영림원에 없는 창고: '+창.map(function(w){return w||'매입처 없음';}).join(', '));
    if(P&&P.asset!=='세트품')왜.push('같은 품번이 '+P.asset+'으로 있음');if(M.폐기[pk]&&!P)왜.push('폐기된 품번');
    r.why=왜;r.품목=!!P;
    var 소=r.l.map(function(y){return M.품목[y.k]?길(M,M.품목[y.k].small):'';}).filter(function(v){return v&&!/_부속/.test(v);}),제=길(M,제안?제안(x[1]):'');
    r.small=P?P.small:소.indexOf(제)>=0?제:소[0]||제;
    (왜.length?보:새).push(r);
  });
  return {단품:단,상품:새,확인:보,바뀜:바};
}
function 단품값(x,M){return {name:x.name,code:x.c,asset:x.asset,unit:'EA',small:x.small,state:'사용',io:x.io,imp:'A등급',buyVendor:M.거래처[x.v]?x.v:''};}
function 세트품값(x){return {name:x.name,code:x.c,asset:'세트품',unit:'EA',small:x.small,state:'사용',io:'내자',imp:'A등급',setYn:true};}
function 세트값(x){return {pname:x.name,pcode:x.c,pspec:'',unit:'EA',autoin:false,rows:x.l.map(function(y){return {cname:y.name,ccode:y.c,cspec:'',cunit:'EA',qty:String(y.q),ratio:String(y.q),wh:y.wh};})};}

/* ---------- 화면 ---------- */
var 탭들=[['단품','새 단품'],['상품','새 상품'],['확인','확인 필요'],['바뀜','구성 바뀜']];
var S={처:'',탭:'단품',q:'',max:200,상:'판매중',좁힘:null,처들:null,고름:{},값:{}},그=null,늦=0,바쁨=false,시킴=false;
function 아이디(v){return 'p|'+v.replace(/\//g,'∕');}
function 판(o){
  var h=o.h,box=h('div',{class:'lsheet'}),msg=h('span',{class:'msg','aria-live':'polite'}),받은=null,목=[],err='';
  var say=function(x,bad){msg.textContent=x;msg.className='msg'+(bad?' bad':'');},C=function(i){return o.db().collection('erp_vporders').doc(i);};
  var 처들=function(){return S.좁힘?S.처들:S.처?[S.처]:[];};
  var sel=h('select',{'aria-label':'매입처',style:'width:auto',on:{change:function(){S.처=sel.value;S.좁힘=null;S.처들=null;S.고름={};S.상='판매중';읽기();}}});
  var get=h('button',{type:'button',class:'btn primary',on:{click:받기}},'벤더피아에서 새 상품 불러오기'),put=h('button',{type:'button',class:'btn primary',on:{click:넣기}},'대기로 넣기');
  var tabs=h('div',{class:'wcpicks stktabs',role:'tablist','aria-label':'보기',style:'margin-top:12px'}),sub=h('div',{class:'wcpicks stktabs'}),info=h('div',{class:'lsinfo'}),tw=h('div',{class:'tw'}),more=h('div',{}),hb=o.hbar(tw);
  var inp=h('input',{type:'search',value:S.q,placeholder:'찾기','aria-label':'찾기',on:{input:function(){S.q=inp.value;S.max=200;draw();}}});
  function 읽기(){var 때=처들().join('|');받은=null;err='';draw();
    return Promise.all([C('매입처').get()].concat(처들().map(function(v){return C(아이디(v)).get();}))).then(function(r){if(때!==처들().join('|'))return;목=JSON.parse(r[0]&&r[0].j||'[]');
      받은=r.slice(1).filter(Boolean).map(function(d){return Object.assign(JSON.parse(d.j),{매입처:d.매입처,at:d.at});});draw();},function(e){err='읽지 못했습니다. '+o.err(e);draw();});}
  function 받기(){
    if(바쁨)return;var 들=처들();if(!들.length){say('매입처를 골라 주세요.',true);return;}
    if(!o.쓸()){say('저장 권한이 없습니다. 담당자 관리에서 권한을 받아야 합니다.',true);return;}
    if(!root.VP실시간){say('벤더피아와 잇는 도구를 불러오지 못했습니다. 새로고침해 주세요.',true);return;}
    바쁨=true;잠금();
    root.VP실시간.새상품(들,function(x){say(x);}).then(function(r){
      if(r.로그인===false)throw new Error('열린 벤더피아 창에서 로그인한 뒤 다시 눌러 주세요.');
      if(r.로그인!==true)throw new Error(r.까닭==='확장없음'?'벤더피아연동이 있는 크롬에서 눌러 주세요.':r.까닭||'벤더피아에서 받지 못했습니다.');
      var at=new Date().toISOString(),by=o.누구(),ids=[{c:'erp_vporders',id:'매입처'}].concat(r.자료.map(function(x){return {c:'erp_vporders',id:아이디(x.매입처)};}));
      return o.db().updateAll(ids,function(){return [{$set:{t:'매입처',j:JSON.stringify(r.매입처들),at:at,by:by}}].concat(r.자료.map(function(x){return {$set:{t:'상품',매입처:x.매입처,j:JSON.stringify({단품:x.단품,상품:x.상품}),at:at,by:by}};}));}).then(function(){say('불러왔습니다.'+(r.못받음.length?' 벤더피아에 없는 매입처: '+r.못받음.join(', '):''));});
    }).then(function(){바쁨=false;잠금();return 읽기();},function(e){바쁨=false;잠금();say(e&&e.code?'저장하지 못했습니다. '+o.err(e):e&&e.message||'불러오지 못했습니다.',true);});
  }
  function 잠금(){get.disabled=sel.disabled=put.disabled=바쁨;}
  function 값(x){return Object.assign({},x,S.값[x.k]||{});}
  function 됨(x,M){var v=값(x);return !x.why.length&&길(M,v.small)&&(S.탭==='상품'||v.asset&&v.io);}
  function 셈(){var D=o.자료();if(!D||!받은)return null;var M=자료(D,o.gone),잎들=new Set(Object.keys(M.분류)),제=root.수입상품등록;
    return {M:M,P:나눔(받은,M,S.좁힘,제?function(n){return 제.소분류제안(n,잎들);}:null)};}
  function 넣기(){
    var z=셈();if(바쁨||!z)return;if(!o.넣을()){say('품목등록과 세트구성품등록 저장 권한이 없습니다.',true);return;}
    var 종=S.탭,들=z.P[종].filter(function(x){return S.고름[x.k]&&됨(x,z.M);}).map(값);if(!들.length)return;
    var 글=[];들.forEach(function(x){x.small=길(z.M,x.small);
      if(종==='단품')글.push({c:'erp_items',id:'vp|'+encodeURIComponent(x.k),d:o.문서('items',단품값(x,z.M))});
      else{if(!x.품목)글.push({c:'erp_items',id:'vp|'+encodeURIComponent(x.k),d:o.문서('items',세트품값(x))});글.push({c:'erp_setitems',id:'vp|'+encodeURIComponent(x.k),d:o.문서('setitems',세트값(x))});}});
    바쁨=true;잠금();say('넣는 중…');
    var 돌=function(i){if(i>=글.length)return Promise.resolve();var b=글.slice(i,i+200);
      return o.db().updateAll(b.map(function(x){return {c:x.c,id:x.id};}),function(ds){return b.map(function(x,j){return ds[j]?null:{$set:x.d};});}).then(function(){return 돌(i+200);});};
    돌(0).then(function(){들.forEach(function(x){delete S.고름[x.k];});say(들.length+'건을 대기로 넣었습니다.');},function(e){say('넣지 못했습니다. '+o.err(e),true);}).then(function(){바쁨=false;잠금();draw();});
  }
  function draw(){
    var D=o.자료(),z=null,bad=o.못읽음()||err;
    var 비움=function(x){tabs.replaceChildren();sub.replaceChildren();tw.replaceChildren();more.replaceChildren();put.hidden=true;info.replaceChildren(x);};
    if(D){var 이름들=목.length?목:Object.keys(자료(D,o.gone).창고).sort(function(a,b){return a.localeCompare(b,'ko');});
      sel.replaceChildren.apply(sel,[h('option',{value:''},S.좁힘?S.좁힘이름:'매입처')].concat(이름들.map(function(v){return h('option',{value:v,selected:!S.좁힘&&v===S.처},v);})));}
    if(bad){비움(bad);return;}if(!D||!받은){비움('불러오는 중');return;}if(!처들().length){비움('');return;}if(!받은.length){비움('아직 불러오지 않은 매입처입니다.');return;}
    z=셈();var M=z.M,모=z.P[S.탭],중={};모.forEach(function(x){중[x.st]=(중[x.st]||0)+1;});
    tabs.replaceChildren.apply(tabs,탭들.map(function(x){var on=x[0]===S.탭;return h('button',{type:'button',role:'tab',class:'btn small wcpick'+(on?' primary':''),'aria-selected':on?'true':'false',on:{click:function(){S.탭=x[0];S.고름={};S.max=200;draw();}}},x[1]+' '+z.P[x[0]].length);}));
    sub.replaceChildren.apply(sub,Object.keys(중).sort().reverse().map(function(w){var on=S.상===w;return h('button',{type:'button',class:'btn small wcpick'+(on?' primary':''),'aria-pressed':on?'true':'false',on:{click:function(){S.상=on?'':w;S.고름={};draw();}}},(w||'상태 없음')+' '+중[w]);}));
    info.replaceChildren(h('span',{},'불러온 때 '+new Date(받은.map(function(b){return b.at;}).sort()[0]).toLocaleString('ko-KR',{dateStyle:'short',timeStyle:'short'})));
    var qw=S.q.trim().toLowerCase().split(/\s+/).filter(Boolean),단=function(L){return L.map(function(x){return h('div',{},x);});},고를=S.탭==='단품'||S.탭==='상품';
    var 줄=모.filter(function(x){if(S.상&&x.st!==S.상)return false;var a=[x.c,x.name,x.v,(x.why||[]).join(' ')].concat((x.l||[]).map(function(y){return y.c+' '+y.name;})).join(' ').toLowerCase();return qw.every(function(w){return a.indexOf(w)>=0;});});
    var 고=function(k,v,키){var 들=S.고름[k]?Object.keys(S.고름):[k];들.forEach(function(i){S.값[i]=S.값[i]||{};S.값[i][키]=v;});draw();};   /* 고른 줄에서 바꾸면 고른 줄 모두 */
    var 칸=function(x,키,opts){var v=값(x)[키],s=h('select',{'aria-label':x.c+' '+키,style:'width:auto',on:{change:function(){고(x.k,s.value,키);}}},[h('option',{value:''},'')].concat(opts.map(function(w){return h('option',{value:w,selected:w===v},w);})));return s;};
    var 소칸=function(x){var v=값(x).small,i=h('input',{type:'text',list:'dl-cls-item',value:잎(v),'aria-label':x.c+' 품목소분류',style:'min-width:15em',on:{change:function(){if(i.value&&!길(M,i.value)){i.setAttribute('aria-invalid','true');say('품목소분류에 없는 값입니다.',true);return;}고(x.k,i.value,'small');}}});return i;};
    var 첵=function(x){var 가=됨(x,M),c=h('input',{type:'checkbox','aria-label':x.c,checked:!!S.고름[x.k],on:{change:function(){if(c.checked)S.고름[x.k]=1;else delete S.고름[x.k];draw();}}});return c;};
    var 수=줄.filter(function(x){return S.고름[x.k]&&됨(x,M);}).length,고수=줄.filter(function(x){return S.고름[x.k];}).length;
    put.hidden=!고를;put.textContent='대기로 넣기'+(수?' '+수+'건':'');put.disabled=바쁨||!수||수!==고수;
    var 모두=h('input',{type:'checkbox','aria-label':'모두 고르기',checked:!!줄.length&&고수===줄.length,on:{change:function(){S.고름={};if(모두.checked)줄.forEach(function(x){S.고름[x.k]=1;});draw();}}});
    var 구=[['구성품번',function(x){return 단(x.l.map(function(y){return y.c;}));}],['구성품명',function(x){return 단(x.l.map(function(y){return y.name;}));}],['수량',function(x){return 단(x.l.map(function(y){return y.q;}));}],['기본창고',function(x){return 단(x.l.map(function(y){return y.wh;}));}]];
    var 열=S.탭==='단품'?[[모두,첵],['품번',function(x){return x.c;}],['품명',function(x){return x.name;}],['품목자산분류',function(x){return 칸(x,'asset',['상품','제품','반제품']);}],['내외자구분',function(x){return 칸(x,'io',['내자','외자']);}],['품목소분류',소칸],['매입처',function(x){return x.v;}],['까닭',function(x){return x.why.join(', ');}]]
      :S.탭==='상품'?[[모두,첵],['세트품번',function(x){return x.c;}],['세트품명',function(x){return x.name;}],['품목소분류',function(x){return x.품목?잎(x.small):소칸(x);}]].concat(구)
      :S.탭==='확인'?[['까닭',function(x){return 단(x.why);}],['세트품번',function(x){return x.c;}],['세트품명',function(x){return x.name;}]].concat(구)
      :[['세트품번',function(x){return x.c;}],['세트품명',function(x){return x.name;}],['지금 구성',function(x){return 단(x.전.map(function(y){return y.ccode+' × '+y.qty;}));}],['벤더피아 구성',function(x){return 단(x.l.map(function(y){return y.c+' × '+y.q;}));}],['까닭',function(x){return x.why.join(', ');}]];
    tw.replaceChildren(h('table',{},h('thead',{},h('tr',{},열.map(function(c){return h('th',{},c[0]);}))),h('tbody',{},줄.length?줄.slice(0,S.max).map(function(x){return h('tr',{},열.map(function(c){var v=c[1](x);return h('td',{},v&&v.nodeType||Array.isArray(v)?v:t(v));}));}):h('tr',{},h('td',{colspan:열.length},'없습니다.')))));
    more.replaceChildren(줄.length>S.max?h('button',{type:'button',class:'btn small',on:{click:function(){S.max+=500;draw();}}},'더 보기 '+(줄.length-S.max)+'건'):'');
  }
  그=function(){if(!box.isConnected){그=null;return;}if(box.contains(document.activeElement)&&/^(INPUT|SELECT)$/.test(document.activeElement.tagName)&&document.activeElement.type!=='checkbox')return;clearTimeout(늦);늦=setTimeout(draw,200);};
  box.append(h('div',{class:'stephead'},h('h2',{},'벤더피아 새 상품')),h('div',{class:'actions'},sel,get,put,msg),tabs,sub,h('div',{class:'lsearch'},inp),info,hb,tw,more);
  읽기();if(시킴){시킴=false;받기();}else if(바쁨)잠금();return box;
}
/* 주문에서 바로 — 그 주문들의 없는 품번만. 이어서 판() 이 불려야 함(누름 안에서) */
function 주문에서(이름,코드들,매입처들){S.좁힘={};코드들.forEach(function(c){S.좁힘[lo(c)]=1;});S.좁힘이름=이름;S.처들=매입처들;S.처='';S.상='';S.q='';S.고름={};S.탭='단품';시킴=true;}
var 밖={판:판,다시:function(){if(그)그();},자료:자료,나눔:나눔,주문에서:주문에서,단품값:단품값,세트품값:세트품값,세트값:세트값};
if(typeof module!=='undefined'&&module.exports)module.exports=밖;else root.벤더피아상품=밖;
})(typeof window!=='undefined'?window:this);
