/* 세트 단가비율 (2027-01-02)
   세트구성품등록(erp_setitems)의 rows[].ratio 만 고침. 입력폼.js 가 판() 으로 부름. 시험 = node 세트단가비율.시험.js.
   완료 세트 = 수정대기 + edit{changed:['rows'],before,after,at,prevNote} + editLog(입력폼.js editPatch 와 같은 꼴). 영림원은 입력 작업자가 고침.
   수정대기·수정 오류 세트를 다시 고치면 before 는 그대로, 원래 값으로 돌아가면 완료.
   아직 영림원에 없는 세트(대기 · 등록 오류)는 비율만 바꾸고 상태는 그대로. 진행중은 못 고침. */
(function(root){
"use strict";
var t=function(v){return String(v==null?'':v).trim();},수=function(v){return Number(t(v).replace(/,/g,''))||0;};
function 수정중(r){return !!(r.edit&&r.edit.changed&&r.edit.changed.length);}
function 비율들(r){return (r.rows||[]).map(function(x){return t(x.ratio);});}
function 같음(a,b){return a.length===b.length&&a.every(function(v,i){return 수(v)===수(b[i]);});}
/* 못 저장하는 까닭. 괜찮으면 '' */
function 막음(값){
  if(값.some(function(v){return t(v)&&!/^\d+(\.\d+)?$/.test(t(v));}))return '단가 비율은 0 이상 숫자입니다.';
  return 값.some(function(v){return 수(v)>0;})?'':'단가 비율이 모두 0이면 저장할 수 없습니다.';
}
/* cur = 지금 문서, 본 = 화면에서 고치기 시작할 때의 {품번들, 비율들}, 값 = 새 비율. 고칠 칸을 돌려줌. 못 고치면 null + out.why */
function 고침(cur,본,값,out,at){
  var rows=cur.rows||[],왜=막음(값);
  if(왜){out.why=왜;return null;}
  if(cur.status==='진행중'){out.why='입력 작업자가 처리하는 중입니다.';return null;}
  if(rows.map(function(x){return t(x.ccode);}).join('|')!==본.품번.join('|')||rows.length!==값.length||!같음(비율들(cur),본.비율)){out.why='그 사이 세트가 바뀌었습니다. 다시 확인해 주세요.';return null;}
  if(같음(비율들(cur),값)){out.why='바뀐 비율이 없습니다.';return null;}
  var 새=rows.map(function(x,i){return Object.assign({},x,{ratio:t(값[i])===''?'0':t(값[i])});});
  if(수정중(cur)){
    var e=cur.edit,전=e.before.rows;
    if(전&&e.changed.length===1&&전.length===새.length&&같음(전.map(function(x){return x.ratio;}),새.map(function(x){return x.ratio;})))
      return {rows:전,status:'완료',agentNote:e.prevNote||'',edit:null,editLog:(cur.editLog||[]).concat([{at:at,kind:'취소',changed:e.changed,before:e.before,after:e.after}])};
    var 칸=e.changed.indexOf('rows')<0?e.changed.concat('rows'):e.changed,b=Object.assign({},e.before,{rows:전||rows}),a=Object.assign({},e.after,{rows:새});
    return {rows:새,status:'수정대기',agentNote:'',edit:Object.assign({},e,{changed:칸,before:b,after:a,at:at}),editLog:(cur.editLog||[]).concat([{at:at,kind:'요청',changed:['rows'],before:{rows:rows},after:{rows:새}}])};
  }
  if(cur.status!=='완료')return {rows:새};
  return {rows:새,status:'수정대기',agentNote:'',edit:{changed:['rows'],before:{rows:rows},after:{rows:새},at:at,prevNote:cur.agentNote||''},
    editLog:(cur.editLog||[]).concat([{at:at,kind:'요청',changed:['rows'],before:{rows:rows},after:{rows:새}}])};
}

/* ---------- 화면 ---------- */
var S={탭:'',q:'',max:50,값:{},글:{}},그=null,늦=0,바쁨=false;   /* 값[id] = {본,새:[비율…]} — 친 값은 화면을 다시 그려도 남음 */
function 판(o){
  var h=o.h,box=h('div',{class:'lsheet'}),msg=h('span',{class:'msg','aria-live':'polite'}),info=h('div',{class:'lsinfo'}),tw=h('div',{class:'tw'}),more=h('div',{}),hb=o.hbar(tw),tabs=h('div',{class:'wcpicks stktabs',role:'tablist','aria-label':'상태',style:'margin-top:12px'});
  var say=function(x,bad){msg.textContent=x;msg.className='msg'+(bad?' bad':'');};
  var inp=h('input',{type:'search',value:S.q,placeholder:'찾기','aria-label':'찾기',on:{input:function(){S.q=inp.value;S.max=50;draw();}}});
  var all=h('button',{type:'button',class:'btn primary',on:{click:function(){저장(바뀐());}}},'저장');
  function 세트들(){var D=o.자료();return D?(D.setitems||[]).filter(function(r){return !o.gone(r)&&(r.rows||[]).length;}):null;}
  function 지금(r){var v=S.값[r.id];return v?v.새:비율들(r);}
  function 바뀜(r){var v=S.값[r.id];return !!v&&!같음(v.새,비율들(r));}
  function 바뀐(){return (세트들()||[]).filter(바뀜);}
  function 적기(r,새){if(!S.값[r.id])S.값[r.id]={본:{품번:r.rows.map(function(x){return t(x.ccode);}),비율:비율들(r)},새:비율들(r)};새(S.값[r.id].새);delete S.글[r.id];if(!바뀜(r))delete S.값[r.id];}
  function 단추(){var n=바뀐().length;all.disabled=바쁨||!n||!o.쓸();all.textContent='저장'+(n?' '+n+'건':'');}
  function 저장(들){
    if(바쁨||!들.length)return;if(!o.쓸()){say('저장 권한이 없습니다.',true);return;}
    var 됨=0,못=0;바쁨=true;단추();say('저장하는 중입니다.');
    들.reduce(function(p,r){return p.then(function(){
      var v=S.값[r.id],out={};if(!v)return;
      return o.db().collection('erp_setitems').doc(r.id).updateIf(function(cur){out={};return 고침(cur,v.본,v.새,out,new Date().toISOString());}).then(function(ok){
        if(ok){됨++;delete S.값[r.id];delete S.글[r.id];}else{못++;S.글[r.id]=out.why||'저장하지 못했습니다.';if(/그 사이/.test(S.글[r.id]))delete S.값[r.id];}
      },function(e){못++;S.글[r.id]='저장하지 못했습니다. '+o.err(e);});
    });},Promise.resolve()).then(function(){바쁨=false;say('저장 '+됨+'건'+(못?' · 저장 못 함 '+못+'건':''),!!못);draw();});
  }
  function 줄들(r){
    var 잠=r.status==='진행중'||!o.쓸(),칸=[],몫=[],rows=r.rows,n=rows.length,중=수정중(r),전=중&&r.edit.before.rows,글=h('div',{class:'msg bad'}),하=h('button',{type:'button',class:'btn small',on:{click:function(){저장([r]);}}},'저장'),대=[];
    var 셈=function(){
      var v=지금(r),합=v.reduce(function(a,x){return a+수(x);},0),왜=바뀜(r)?막음(v):'',양=v.filter(function(x){return 수(x)>0;}).length;
      몫.forEach(function(e,i){e.textContent=합?Math.round(수(v[i])/합*1000)/10+'%':'';});
      칸.forEach(function(e,i){if(document.activeElement!==e)e.value=v[i];});
      대.forEach(function(e,i){e.checked=양===1&&수(v[i])>0;});
      글.textContent=S.글[r.id]||왜;하.disabled=바쁨||잠||!바뀜(r)||!!왜;단추();};
    var 머리칸=function(i){return i?null:h('td',{rowspan:n,style:'vertical-align:top;white-space:normal;min-width:240px;max-width:320px'},[h('b',{},t(r.pname)),h('div',{},t(r.pcode)),
      h('div',{style:'display:flex;flex-wrap:wrap;align-items:center;gap:6px;margin-top:6px'},[h('span',{class:'pill'+(r.status==='오류'?' err':r.status==='완료'?' ok':'')},r.status),하,
        중&&(r.status==='수정대기'||r.status==='오류')&&o.쓸()?h('button',{type:'button',class:'btn small',on:{click:function(){delete S.값[r.id];o.취소(r);}}},'수정 취소'):'']),
      r.status==='오류'&&r.agentNote?h('div',{style:'white-space:pre-wrap'},r.agentNote):'',글]);};
    var out=rows.map(function(x,i){
      칸[i]=h('input',{type:'text',inputmode:'decimal',disabled:잠,'aria-label':r.pcode+' '+x.ccode+' 단가 비율',style:'width:72px;text-align:right',on:{input:function(){적기(r,function(a){a[i]=칸[i].value;});셈();}}});
      대[i]=h('input',{type:'radio',name:'대표|'+r.id,disabled:잠,'aria-label':r.pcode+' '+x.ccode+' 대표',on:{change:function(){적기(r,function(a){for(var j=0;j<n;j++)a[j]=j===i?'100':'0';});셈();}}});
      몫[i]=h('span',{});
      return h('tr',{},머리칸(i),h('td',{},t(x.cname)),h('td',{},t(x.ccode)),h('td',{},t(x.qty)),h('td',{style:'text-align:center'},대[i]),
        h('td',{},[칸[i],전&&전[i]&&수(전[i].ratio)!==수(x.ratio)?h('span',{},' 전 '+(t(전[i].ratio)||'0')):'']),h('td',{style:'text-align:right'},몫[i]));
    });
    셈();return out;
  }
  function draw(){
    var L=세트들(),bad=o.못읽음();
    if(bad||!L){tabs.replaceChildren();tw.replaceChildren();more.replaceChildren();info.replaceChildren(bad||'불러오는 중');all.disabled=true;return;}
    L.forEach(function(r){if(S.값[r.id]&&!바뀜(r))delete S.값[r.id];});
    var 수들={};L.forEach(function(r){수들[r.status]=(수들[r.status]||0)+1;});
    tabs.replaceChildren.apply(tabs,[''].concat(['수정대기','진행중','오류','대기','완료'].filter(function(k){return 수들[k]||k===S.탭||k==='수정대기';})).map(function(k){var on=k===S.탭;
      return h('button',{type:'button',role:'tab',class:'btn small wcpick'+(on?' primary':''),'aria-selected':on?'true':'false',on:{click:function(){S.탭=k;S.max=50;draw();}}},(k||'전체')+' '+(k?수들[k]||0:L.length));}));
    var qw=S.q.trim().toLowerCase().split(/\s+/).filter(Boolean);
    var 보=L.filter(function(r){if(S.탭&&r.status!==S.탭)return false;var a=[r.pname,r.pcode].concat(r.rows.map(function(x){return x.cname+' '+x.ccode;})).join(' ').toLowerCase();return qw.every(function(w){return a.indexOf(w)>=0;});})
      .sort(function(a,b){return t(a.pname).localeCompare(t(b.pname),'ko')||t(a.pcode).localeCompare(t(b.pcode));});
    info.replaceChildren('세트 '+보.length+'건');
    var 머리=['세트품명','세트구성품명','세트구성품번','구성품수량','대표','단가 비율','매출 몫'];
    tw.replaceChildren(h('table',{},h('thead',{},h('tr',{},머리.map(function(x){return h('th',{},x);}))),h('tbody',{},보.length?[].concat.apply([],보.slice(0,S.max).map(줄들)):h('tr',{},h('td',{colspan:머리.length},'없습니다.')))));
    more.replaceChildren(보.length>S.max?h('button',{type:'button',class:'btn small',on:{click:function(){S.max+=100;draw();}}},'더 보기 '+(보.length-S.max)+'건'):'');
    단추();
  }
  그=function(){if(!box.isConnected){그=null;return;}clearTimeout(늦);늦=setTimeout(function(){var a=document.activeElement;if(바쁨||tw.contains(a)&&a.type==='text'){그&&그();return;}draw();},300);};
  box.append(h('div',{class:'stephead'},h('h2',{},'세트 단가비율')),h('div',{class:'actions'},all,msg),tabs,h('div',{class:'lsearch'},inp),info,hb,tw,more);
  draw();return box;
}
var 밖={판:판,다시:function(){if(그)그();},고침:고침,막음:막음};
if(typeof module!=='undefined'&&module.exports)module.exports=밖;else root.세트단가비율=밖;
})(typeof window!=='undefined'?window:this);
