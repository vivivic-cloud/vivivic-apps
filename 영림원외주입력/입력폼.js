/* 입력폼 코드 한 벌(v552) — 입력폼 화면(영림원외주입력.html)과 영림원품목등록 등록저장(머리없음: window.입력폼머리없음)이 같이 부름.
   사장님(12-09) 「입력폼에 자료를 넣는 규칙(검사, 문서 모양 등)을 특정한 곳에 두고 공유하면 되잖아」 → 받기 상자 규칙·문서 모양 = 이 파일 하나.
   머리없음 = 화면·메뉴·결과 다시 그림 없음 · 로그인 화면 안 띄움(로그아웃 안 함) · 자료는 등록대기셈.준비() 때 받기 상자 자료만 지켜봄 · 끝() = 지켜보기 끔. */
(function(){var 머리없음=!!window.입력폼머리없음,머리켬=false,머리쉼=false,머리연결끝=false,머리없음오류='';

/* 저장소: 이 저장소의 다른 앱들과 같은 파이어베이스 프로젝트(vivivic-4b7ef), 익명 로그인.
   컬렉션은 erp_ 로 시작하는 7개만 쓴다. 기존 업무 기록 컬렉션은 건드리지 않는다.
   SDK 는 필요할 때 불러온다 — 못 불러와도 화면은 뜨고 안내 문구가 나온다. */
var FB_CONFIG={apiKey:"AIzaSyB9X_hzd2D3goQ7oenK53Pz805P1c7oSqs",authDomain:"vivivic-4b7ef.firebaseapp.com",projectId:"vivivic-4b7ef",storageBucket:"vivivic-4b7ef.firebasestorage.app",messagingSenderId:"830175660542",appId:"1:830175660542:web:9054030480c8280af8d8af"};
/* v115 담당자 로그인 — 벤더피아연동(확장 login.js)이 벤더피아 로그인에 성공하면 같은 아이디·비밀번호로 이 프로젝트에 계정을 만든다(accounts:signUp).
   이 폼은 그 계정으로 로그인한다. 비밀번호는 어디에도 저장하지 않고, 파이어베이스에는 PBKDF2 로 바꾼 값만 간다. 바꾸는 식은 login.js 「ERP계정」 과 글자까지 같아야 한다.
   아이디 → 메일 = vp-<아이디 소문자 UTF-8 16진>@vp.vivivic-4b7ef.firebaseapp.com (보내는 메일 없음, 이름표일 뿐) */
var ERP_ID={salt:'vivivic-erp|',iter:100000,dom:'@vp.vivivic-4b7ef.firebaseapp.com'},ERP_USER=null;
function erpIdNorm(id){return String(id==null?'':id).trim().toLowerCase();}
function erpMail(id){var b=new TextEncoder().encode(erpIdNorm(id)),x='';for(var i=0;i<b.length;i++)x+=('0'+b[i].toString(16)).slice(-2);return 'vp-'+x+ERP_ID.dom;}
function erpIdOf(mail){var m=/^vp-([0-9a-f]+)@/.exec(mail||'');if(!m||m[1].length%2)return '';var a=new Uint8Array(m[1].length/2);for(var i=0;i<a.length;i++)a[i]=parseInt(m[1].substr(i*2,2),16);try{return new TextDecoder().decode(a);}catch(e){return '';}}
function erpKey(id,pw){var E=new TextEncoder();
  return crypto.subtle.importKey('raw',E.encode(String(pw)),'PBKDF2',false,['deriveBits']).then(function(k){
    return crypto.subtle.deriveBits({name:'PBKDF2',hash:'SHA-256',salt:E.encode(ERP_ID.salt+erpIdNorm(id)),iterations:ERP_ID.iter},k,256);
  }).then(function(b){var t='',u=new Uint8Array(b);for(var i=0;i<u.length;i++)t+=String.fromCharCode(u[i]);return btoa(t).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'');});}
function erpLoginErr(e){var c=e&&e.code||'';
  if(/invalid-credential|wrong-password|user-not-found|invalid-email|invalid-login/.test(c))return '아이디 또는 비밀번호가 맞지 않습니다. 벤더피아연동에서 한 번 이상 로그인한 아이디만 쓸 수 있습니다.';
  if(/too-many-requests/.test(c))return '여러 번 틀려 잠시 막혔습니다. 잠시 뒤 다시 하세요.';
  if(/network/.test(c))return '인터넷 연결을 확인하세요.';
  return '로그인하지 못했습니다. ('+(c||'알 수 없음')+')';}
/* v259 구글 계정 로그인 + 승인 명단(2026-11-15 사장님 「구글 계정으로 로그인 · 승인된 구글 계정만」).
   승인 명단 = 파이어스토어 erp_gok/<구글 이메일 소문자> {on, name, at, by}. 관리자 › 아이디관리 「구글 계정 승인 명단」 에서 추가·사용중지.
   확인은 서버(저장소 규칙 gOk) — 명단에 없거나 사용중지면 이 폼의 erp_ 자료를 읽지도 쓰지도 못한다. 이 화면의 막음은 안내일 뿐.
   첫 관리자(사장님) 이메일은 규칙에만 있다(배포 때 넣음, 저장소에 안 씀) — 그 계정은 처음 로그인 때 제 명단 줄을 만들고 관리자가 된다.
   ERP_GOOGLE_ONLY=false 인 동안(전환 기간: 파이어베이스 구글 로그인 켜기 전) 옛 「벤더피아 아이디로 로그인」 도 접어 둔다. 켜면 true 로 + 규칙 전환본 배포(CLAUDE.md). */
var ERP_GOOGLE_ONLY=false;
var ERP_G_SVG='<svg viewBox="0 0 48 48" aria-hidden="true"><path fill="#FFC107" d="M43.6 20.1H42V20H24v8h11.3C33.7 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.3-.1-2.6-.4-3.9z"/><path fill="#FF3D00" d="m6.3 14.7 6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z"/><path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.2 0-9.6-3.3-11.3-7.9l-6.5 5C9.5 39.6 16.2 44 24 44z"/><path fill="#1976D2" d="M43.6 20.1H42V20H24v8h11.3c-.8 2.2-2.2 4.2-4.1 5.6l6.2 5.2C37 39.2 44 34 44 24c0-1.3-.1-2.6-.4-3.9z"/></svg>';
function erpGErr(e){var c=e&&e.code||'';
  if(/popup-closed-by-user|cancelled-popup-request/.test(c))return '';
  if(/popup-blocked/.test(c))return '팝업이 막혔습니다. 이 주소의 팝업을 허용한 뒤 다시 누르세요.';
  if(/operation-not-allowed/.test(c))return '구글 로그인이 아직 켜지지 않았습니다(관리자 설정 전).';
  if(/unauthorized-domain/.test(c))return '이 주소가 구글 로그인 허용 주소에 없습니다(관리자 설정 전).';
  if(/network/.test(c))return '인터넷 연결을 확인하세요.';
  return '로그인하지 못했습니다. ('+(c||'알 수 없음')+')';}
function erpLoginUI(g,old,msgText){
  var box=document.getElementById('erp-login');
  if(!box){
    box=document.createElement('div');box.id='erp-login';
    box.innerHTML='<div class="wrap"><div class="gbox card"><h2>로그인</h2><button class="btn primary gbtn" type="button">'+ERP_G_SVG+'<span>구글 계정으로 로그인</span></button><p class="msg bad gmsg" aria-live="polite"></p></div>'+
      (ERP_GOOGLE_ONLY?'':'<details class="old"><summary>전환 기간 — 벤더피아 아이디로 로그인</summary><form><input type="text" name="vpid" placeholder="아이디" autocomplete="username" autocapitalize="off" required><input type="password" name="vppw" placeholder="비밀번호" autocomplete="current-password" required><button class="btn" type="submit">로그인</button><p class="msg bad" aria-live="polite"></p></form></details>')+'</div>';
    document.body.append(box);
    var gb=box.querySelector('.gbtn'),gm=box.querySelector('.gmsg');
    gb.addEventListener('click',function(){gm.textContent='';gb.disabled=true;
      g().then(null,function(err){gm.textContent=erpGErr(err);}).then(function(){gb.disabled=false;});});
    var fm=box.querySelector('form');
    if(fm){var msg=fm.querySelector('.msg'),bt=fm.querySelector('button'),idIn=fm.elements.vpid,pwIn=fm.elements.vppw;
      fm.addEventListener('submit',function(e){e.preventDefault();msg.textContent='';bt.disabled=true;
        old(idIn.value,pwIn.value).then(function(){pwIn.value='';},function(err){msg.textContent=erpLoginErr(err);})
          .then(function(){bt.disabled=false;});});}
  }
  box.hidden=false;box.querySelector('.gmsg').textContent=msgText||'';
}
/* 승인 확인 — 내 명단 줄을 읽는다(규칙: 내 이메일 줄만 읽힘). 없으면 만들어 본다(규칙이 첫 관리자만 허락) → 되면 첫 관리자.
   돌려줌 = 'ok' | 'boss' | 'no' */
function erpGokCheck(F,fs,u){var em=String(u.email||'').toLowerCase(),ref=F.doc(fs,'erp_gok',em);
  if(!em||!u.emailVerified)return Promise.resolve('no');
  return F.getDoc(ref).then(function(d){
    if(d.exists())return d.data().on===true?'ok':'no';
    return F.setDoc(ref,{on:true,name:u.displayName||'',at:new Date().toISOString(),by:em}).then(function(){return 'boss';},function(){return 'no';});
  },function(){return 'no';});}
/* 로그인될 때까지 기다린다. 구글 = 승인 명단 확인 · 옛 벤더피아 계정 = 전환 기간에만 · 익명은 끊는다. */
function erpSignIn(A,auth,F,fs){return new Promise(function(res){var done=false,busy=false;
  var gGo=function(){var pv=new A.GoogleAuthProvider();pv.setCustomParameters({prompt:'select_account'});return A.signInWithPopup(auth,pv);};
  var oldGo=function(id,pw){return erpKey(id,pw).then(function(p){return A.signInWithEmailAndPassword(auth,erpMail(id),p);});};
  var note='',ui=function(t){try{sessionStorage.removeItem('erp.login');}catch(e){}if(t!=null)note=t;erpLoginUI(gGo,oldGo,note);};   /* 끊은 뒤 다시 불려도 안내 글이 남게 */
  var pass=function(u,st){done=true;var b=document.getElementById('erp-login');if(b)b.hidden=true;u.erpGok=st;res(u);};
  A.onAuthStateChanged(auth,function(u){
    if(done||busy)return;
    if(!u){if(머리없음){done=true;res(null);return;}ui();return;}
    if(u.isAnonymous){if(머리없음){done=true;res(null);return;}A.signOut(auth);return;}
    var pr=(u.providerData||[]).map(function(x){return x.providerId;});
    if(pr.indexOf('google.com')>=0){busy=true;
      erpGokCheck(F,fs,u).then(function(st){busy=false;
        if(st==='no'){if(머리없음){done=true;res(null);return;}A.signOut(auth);ui('승인되지 않은 계정입니다. ('+(u.email||'')+')');return;}
        pass(u,st);});return;}
    if(!ERP_GOOGLE_ONLY){pass(u,'old');return;}
    if(머리없음){done=true;res(null);return;}A.signOut(auth);ui('이제 구글 계정으로 로그인합니다.');
  });});}
/* 화면 쪽 권한 막음 — 저장소 규칙이 배포되기 전에도 폼 안에서는 막힌다. ERP_CAN 은 아래 화면 코드가 채운다. */
function erpPermErr(){var e=new Error('권한이 없습니다.');e.code='erp-perm';return e;}
function erpGuard(name,op){return window.ERP_CAN&&!window.ERP_CAN(name,op)?Promise.reject(erpPermErr()):null;}
/* v344 사장님 11-26 「지금 등록량이 전체의 10%에도 못 미칩니다 — 장기적인 해결방안을 결정하여 지금부터 실행합시다」 — 1MB 한도 나눔(영림원품목등록 v2.105.0 보내기와 같은 꼴).
   SPL 컬렉션 = 등록 한 건(영림원 화면 1건)은 머리 문서 그대로, 줄 배열(rows)만 같은 컬렉션 조각 문서 {__part:1, head, key, rows, i(원래 줄 차례)} 로 나눔 · 문서 id = 머리id~c{n}.
   조각 = 제품번호(pcode) 차례대로 40제품씩(한 트랜잭션 500쓰기 한도 안 — 제품 2만개까지) · 머리 = 다른 칸 + __parts(조각 열쇠) + __n(줄 수). 같은 컬렉션이라 저장소 규칙 그대로.
   읽기(onSnapshot·watch·get·트랜잭션) = 조각을 모아 예전 꼴(rows 하나, __parts·__n 뺌)로 넘김 · 쓰기(add·update·create·updateIf·updateAll·delete·deleteIf) = rows 가 있으면 나눠 씀(지난 조각 지움, 한 묶음/트랜잭션).
   예전 꼴 문서(rows 안에 있음)도 그대로 읽힘 — 다음에 rows 를 고칠 때 나눔. 조각 문서는 status 가 없어 대기 질의·건수에 안 잡힘.
   셈 근거(11-26): 영림원품목등록 보내기 외주계약 = 17제품 973줄 342KB(거래처 5) → 거래처 한 문서에 모든 제품 줄 · 제품 약 120~150개에서 1MB. 다른 erp_ 컬렉션은 문서 = 한 품목·한 줄·한 발주라 제품 수와 안 늚(11-26 최대 1.4KB). */
var SPL={erp_contracts:{f:'rows',k:function(r){return String((r&&r.pcode)||'').trim();}}},SPL_N=40;
function spPid(id,k){return id+'~'+k;}
function spCut(name,o){var S=SPL[name],rows=o[S.f]||[],ord=[],grp={},parts={},keys=[];
  rows.forEach(function(r){var k=S.k(r);if(!(k in grp)){grp[k]='c'+Math.floor(ord.length/SPL_N);ord.push(k);}});
  rows.forEach(function(r,i){var k=grp[S.k(r)];if(!parts[k]){parts[k]={__part:1,head:'',key:k,rows:[],i:[]};keys.push(k);}parts[k].rows.push(r);parts[k].i.push(i);});
  var head=Object.assign({},o);delete head[S.f];head.__parts=keys;head.__n=rows.length;return {head:head,parts:parts,keys:keys};}
function spJoin(name,head,pd){var S=SPL[name];if(!head||!Array.isArray(head.__parts))return head;var a=[];
  pd.forEach(function(p){if(!p)return;(p.rows||[]).forEach(function(r,j){a.push([(p.i||[])[j],r]);});});a.sort(function(x,y){return x[0]-y[0];});
  var o=Object.assign({},head);o[S.f]=a.map(function(x){return x[1];});delete o.__parts;delete o.__n;return o;}
function spGroup(name,docs){var P={},H=[];docs.forEach(function(d){var x=d.data();if(x&&x.__part)(P[x.head]=P[x.head]||{})[x.key]=x;else H.push(d);});
  return H.map(function(d){var x=d.data();if(!x||!Array.isArray(x.__parts))return d;var j=spJoin(name,x,x.__parts.map(function(k){return (P[d.id]||{})[k]||null;}));return {id:d.id,data:function(){return j;}};});}
function spWrap(api,F,fs,pingQ){
  function wr(t,name,id,o,old,mode){var c=spCut(name,o),ref=F.doc(fs,name,id);
    if(mode==='set')t.set(ref,c.head);else{var u=Object.assign({},c.head);u[SPL[name].f]=F.deleteField();t.update(ref,u);}
    c.keys.forEach(function(k){var x=c.parts[k];x.head=id;t.set(F.doc(fs,name,spPid(id,k)),x);});
    (old||[]).forEach(function(k){if(c.keys.indexOf(k)<0)t.delete(F.doc(fs,name,spPid(id,k)));});}
  function dropOld(t,name,id,old){(old||[]).forEach(function(k){t.delete(F.doc(fs,name,spPid(id,k)));});}
  function full(t,name,id){var g=function(r){return t?t.get(r):F.getDoc(r);};
    return g(F.doc(fs,name,id)).then(function(d){if(!d.exists())return {x:null,keys:[]};var x=d.data(),ks=Array.isArray(x.__parts)?x.__parts:[];if(!ks.length)return {x:x,keys:[]};
      return Promise.all(ks.map(function(k){return g(F.doc(fs,name,spPid(id,k)));})).then(function(ps){return {x:spJoin(name,x,ps.map(function(q){return q.exists()?q.data():null;})),keys:ks};});});}
  var col0=api.collection,watch0=api.watch,ua0=api.updateAll,range0=api.range;
  api.collection=function(name){var c=col0(name);if(!SPL[name])return c;var f=SPL[name].f;
    return {onSnapshot:function(next,err){return c.onSnapshot(function(sn){next({docs:spGroup(name,sn.docs)});},err);},
      add:function(data){if(!data||!Array.isArray(data[f]))return c.add(data);var g=erpGuard(name,'w');if(g)return g;
        var ref=F.doc(F.collection(fs,name)),b=F.writeBatch(fs);wr(b,name,ref.id,data,[],'set');return b.commit().then(function(){pingQ(name,data);return ref;});},
      doc:function(id){var d0=c.doc(id);return {
        get:function(){return full(null,name,id).then(function(r){return r.x;});},
        delete:function(){var g=erpGuard(name,'d');if(g)return g;return full(null,name,id).then(function(r){var b=F.writeBatch(fs);b.delete(F.doc(fs,name,id));dropOld(b,name,id,r.keys);return b.commit();});},
        update:function(o){if(!o||!(f in o))return d0.update(o);var g=erpGuard(name,'w');if(g)return g;
          return full(null,name,id).then(function(r){var b=F.writeBatch(fs);wr(b,name,id,o,r.keys,'update');return b.commit();}).then(function(x){pingQ(name,o);return x;});},
        deleteIf:function(ok){var g=erpGuard(name,'d');if(g)return g;return F.runTransaction(fs,function(t){return full(t,name,id).then(function(r){if(!r.x||!ok(r.x))return false;t.delete(F.doc(fs,name,id));dropOld(t,name,id,r.keys);return true;});});},
        create:function(o){var g=erpGuard(name,'w');if(g)return g;return F.runTransaction(fs,function(t){return t.get(F.doc(fs,name,id)).then(function(d){if(d.exists())return false;
          if(Array.isArray(o[f]))wr(t,name,id,o,[],'set');else t.set(F.doc(fs,name,id),o);return true;});}).then(function(ok){if(ok)pingQ(name,o);return ok;});},
        updateIf:function(make){var g=erpGuard(name,'w');if(g)return g;var po=null;return F.runTransaction(fs,function(t){return full(t,name,id).then(function(r){var o=r.x?make(r.x):null;if(!o)return false;
          if(f in o)wr(t,name,id,o,r.keys,'update');else t.update(F.doc(fs,name,id),o);po=o;return true;});}).then(function(ok){if(ok)pingQ(name,po);return ok;});}};}};};
  api.watch=function(name,spec,next,err){if(!SPL[name])return watch0(name,spec,next,err);
    var heads=null,parts=null,fail=false,emit=function(){if(heads&&parts)next({docs:spGroup(name,heads.concat(parts))});};
    var u1=watch0(name,spec,function(sn){heads=sn.docs.filter(function(d){var x=d.data();return !(x&&x.__part);});if(!spec)parts=sn.docs.filter(function(d){var x=d.data();return x&&x.__part;});emit();},function(e){if(!fail){fail=true;if(err)err(e);}});
    var u2=spec?F.onSnapshot(F.query(F.collection(fs,name),F.where('__part','==',1)),function(sn){parts=sn.docs.map(function(d){return {id:d.id,data:function(){return d.data();}};});emit();},function(e){if(!fail){fail=true;if(err)err(e);}}):null;
    return function(){u1();if(u2)u2();};};
  api.range=function(name,field,a,b){if(!SPL[name])return range0(name,field,a,b);
    return range0(name,field,a,b).then(function(l){return Promise.all(l.map(function(x){return full(null,name,x.id).then(function(r){return Object.assign({id:x.id},r.x||x);});}));});};
  api.updateAll=function(list,decide){if(!list.some(function(x){return SPL[x.c];}))return ua0(list,decide);
    for(var gi=0;gi<list.length;gi++){var g=erpGuard(list[gi].c,'w');if(g)return g;}var sig=null;
    return F.runTransaction(fs,function(t){return Promise.all(list.map(function(x){return SPL[x.c]?full(t,x.c,x.id):t.get(F.doc(fs,x.c,x.id)).then(function(d){return {x:d.exists()?d.data():null,keys:[]};});})).then(function(rs){
      var o=decide(rs.map(function(r){return r.x;}));if(!o)return false;
      o.forEach(function(p,i){if(p&&p.$delete&&window.ERP_CAN&&!window.ERP_CAN(list[i].c,'d'))throw erpPermErr();});
      o.forEach(function(p,i){if(!p)return;var x=list[i],sp=SPL[x.c],ref=F.doc(fs,x.c,x.id);
        if(p.$delete){t.delete(ref);dropOld(t,x.c,x.id,rs[i].keys);}
        else if(p.$set){if(sp&&Array.isArray(p.$set[sp.f]))wr(t,x.c,x.id,p.$set,rs[i].keys,'set');else{t.set(ref,p.$set);if(sp)dropOld(t,x.c,x.id,rs[i].keys);}}
        else{if(sp&&(sp.f in p))wr(t,x.c,x.id,p,rs[i].keys,'update');else t.update(ref,p);}});
      sig=o;return true;});}).then(function(ok){if(ok)(sig||[]).forEach(function(p,i){if(p&&!p.$delete)pingQ(list[i].c,p.$set||p);});return ok;});};
  /* v550 영림원품목등록 등록저장(rcvWrite) — 문서 여럿을 writeBatch 묶음(500쓰기 한도로 나눔)으로. list = [{c, id, nw, doc}] · nw = 새 문서(set) · 아니면 고침(update) — updateAll 의 $set·고침과 같은 꼴(SPL 조각 포함).
     쓰기 전 고칠 문서·새 id 를 묶어 읽어 why(지금 문서 배열) 가 글을 주면 아무것도 안 씀 · 묶음 하나 끝날 때마다 done(그 묶음 list 차례 번호들) */
  api.batchPut=function(list,why,done){
    for(var gi=0;gi<list.length;gi++){var g=erpGuard(list[gi].c,'w');if(g)return g;}
    return Promise.all(list.map(function(x){return SPL[x.c]?full(null,x.c,x.id):F.getDoc(F.doc(fs,x.c,x.id)).then(function(d){return {x:d.exists()?d.data():null,keys:[]};});})).then(function(rs){
      var m=why?why(rs.map(function(r){return r.x;})):'';if(m)return Promise.reject(new Error(m));
      var bs=[],b=null,n=0;
      list.forEach(function(x,i){var sp=SPL[x.c],ref=F.doc(fs,x.c,x.id),cut=sp&&(sp.f in x.doc)&&Array.isArray(x.doc[sp.f])?spCut(x.c,x.doc):null,ops=1+(cut?cut.keys.length:0)+(sp?rs[i].keys.length:0);
        if(!b||n+ops>500){b={w:F.writeBatch(fs),ix:[]};bs.push(b);n=0;}n+=ops;b.ix.push(i);
        if(x.nw){if(cut)wr(b.w,x.c,x.id,x.doc,rs[i].keys,'set');else{b.w.set(ref,x.doc);if(sp)dropOld(b.w,x.c,x.id,rs[i].keys);}}
        else{if(sp&&(sp.f in x.doc))wr(b.w,x.c,x.id,x.doc,rs[i].keys,'update');else b.w.update(ref,x.doc);}});
      return bs.reduce(function(p,q){return p.then(function(){return q.w.commit().then(function(){q.ix.forEach(function(i){pingQ(list[i].c,list[i].doc);});if(done)return done(q.ix);});});},Promise.resolve()).then(function(){return list.length;});
    });};
  return api;
}
function connectDb(){
  var V='https://www.gstatic.com/firebasejs/11.2.0/';
  return Promise.all([import(V+'firebase-app.js'),import(V+'firebase-auth.js'),import(V+'firebase-firestore.js'),window.창로그인]).then(function(m){   /* v574 창로그인 = 창이 모두 닫혔다 열렸으면 저장된 로그인을 지운 뒤 시작(쓰기지킴.js) */
    var app=m[0].getApps().filter(function(a){return a.name==='erp-input';})[0]||m[0].initializeApp(FB_CONFIG,'erp-input'),auth=m[1].getAuth(app),F=(window.쓰기지킴?window.쓰기지킴.덮개(Object.assign({},m[2])):m[2]),fs=F.getFirestore(app);   /* v327 쓰기지킴 — 쓰기 함수 감쌈 */
    window.ERP_APP=app;   /* v434 거래명세서 스캔(Storage) 읽기 — 폼 로그인 그대로 */
    return erpSignIn(m[1],auth,F,fs).then(function(user){if(!user)throw new Error('입력폼 로그인 없음');   /* v552 머리없음 = 로그인 화면 안 띄움 */
      try{if(window.질문&&!머리없음){질문.붙임({F:F,fs:fs,who:user.displayName||user.email||''});(function t(){if(typeof window.qnaReady==='function')window.qnaReady();else setTimeout(t,200);})();}}catch(e){console.warn('질문',e);}   /* v369 */
      var gU=user.erpGok!=='old';
      ERP_USER={uid:user.uid,mail:user.email||'',id:gU?String(user.email||'').toLowerCase():erpIdOf(user.email),google:gU,boss:user.erpGok==='boss',name:user.displayName||''};   /* v259 구글 = 아이디 칸에 구글 이메일 */
      if(!머리없음)window.erpOut=function(){return m[1].signOut(auth).then(function(){location.reload();});};
      var staffRef=function(uid){return F.doc(fs,'erp_staff',uid);};
      /* v273 깨우미 신호 — 「대기」·「수정대기」로 저장하면 erp_agentq/ping 한 장에 n 을 1 올린다(입력 PC 깨우미가 이 한 장만 3~10초마다 읽음). 실패는 조용히(깨우미는 5분마다 전체 훑기도 함) */
      var pingT=0,pingQ=function(name,o){if(!o||(o.status!=='대기'&&o.status!=='수정대기')||!/^erp_/.test(name)||name==='erp_agentq'||(window.ERP_CAN&&!window.ERP_CAN('erp_agentq','w')))return;if(pingT)return;   /* v359 한 번에 여러 건 저장 = 신호 한 번(전: 건마다 → 51번째에 쓰기지킴이 창 저장을 멈춤) */
        pingT=setTimeout(function(){pingT=0;try{F.setDoc(F.doc(fs,'erp_agentq','ping'),{n:F.increment(1),at:new Date().toISOString()},{merge:true}).catch(function(){});}catch(e){}},300);};
      var pingAny=function(name,o){if(o&&o.status)pingQ(name,o);};
      /* 화면 코드가 쓰는 모양(collection/doc/add/update/delete/onSnapshot)만 맞춘 얇은 껍데기 */
      return spWrap({collection:function(name){return {
        onSnapshot:function(next,err){return F.onSnapshot(F.collection(fs,name),function(s){next({docs:s.docs.map(function(d){return {id:d.id,data:function(){return d.data();}};})});},err);},
        add:function(data){return erpGuard(name,'w')||F.addDoc(F.collection(fs,name),data).then(function(r){pingQ(name,data);return r;});},
        doc:function(id){return {delete:function(){return erpGuard(name,'d')||F.deleteDoc(F.doc(fs,name,id));},update:function(o){return erpGuard(name,'w')||F.updateDoc(F.doc(fs,name,id),o).then(function(r){pingQ(name,o);return r;});},
          /* v13: 지우기 직전 문서를 다시 읽어 ok(문서)일 때만 지운다(트랜잭션) — 그 사이 입력 작업자가 진행중으로 바꾼 건은 남는다. true = 지움 */
          deleteIf:function(ok){var g=erpGuard(name,'d');if(g)return g;var ref=F.doc(fs,name,id);return F.runTransaction(fs,function(t){return t.get(ref).then(function(d){if(!d.exists()||!ok(d.data()))return false;t.delete(ref);return true;});});},
          /* v34 수정: 문서를 다시 읽어 make(문서)가 고칠 값을 주면 고친다(트랜잭션) — 그 사이 입력 작업자가 상태를 바꿨으면 null 을 주어 안 고침. true = 고침 */
          /* v126 발주서: 없을 때만 만든다(트랜잭션, 문서 id 지정) — 있으면 그대로 두고 false */
          get:function(){return F.getDoc(F.doc(fs,name,id)).then(function(d){return d.exists()?d.data():null;});},   /* v147 한 장 읽기(납품 사진) */
          create:function(o){var g=erpGuard(name,'w');if(g)return g;var ref=F.doc(fs,name,id);return F.runTransaction(fs,function(t){return t.get(ref).then(function(d){if(d.exists())return false;t.set(ref,o);return true;});}).then(function(ok){if(ok)pingQ(name,o);return ok;});},
          updateIf:function(make){var g=erpGuard(name,'w');if(g)return g;var ref=F.doc(fs,name,id),po=null;return F.runTransaction(fs,function(t){return t.get(ref).then(function(d){var o=d.exists()?make(d.data()):null;if(!o)return false;t.update(ref,o);po=o;return true;});}).then(function(ok){if(ok)pingQ(name,po);return ok;});}};}
      };},
      /* v40 분류 수정: 여러 문서를 한 트랜잭션으로. list = [{c:컬렉션, id}], decide(지금 문서 배열 — 없으면 null) → 문서마다 고칠 값(null = 안 고침) 배열, 또는 null = 모두 안 고침. true = 고침 */
      /* v115 담당자 — 내 문서·전체 목록(관리자)·고치기. 저장소 규칙(제안)이 같은 칸만 허락한다 */
      /* v225 읽기 줄이기 — watch: spec 없으면 컬렉션 전체, 있으면 조건 질의 여럿(status in 진행 중 · 시각 칸 >= since)을 지켜보고 id 로 합쳐 한 번에 넘김(모두 한 번씩 온 뒤부터).
         질의마다 칸 하나만 거르므로 복합 색인이 필요 없다. 돌려주는 값 = 끊기 함수. countEq = count() 집계(문서는 안 읽음). range = 한 칸 기간(지난 자료 보기, 한 번 읽기). */
      watch:function(name,spec,next,err){var C=F.collection(fs,name),qs=[];
        if(!spec)qs=[C];else{if(spec.open)qs.push(F.query(C,F.where('status','in',spec.open)));(spec.t||[]).forEach(function(t){qs.push(F.query(C,F.where(t,'>=',spec.since)));});}
        var parts=qs.map(function(){return null;}),fail=false;
        var uns=qs.map(function(q,i){return F.onSnapshot(q,function(sn){parts[i]=sn.docs;if(fail||parts.some(function(x){return x==null;}))return;
          var m={},out=[];parts.forEach(function(ds){ds.forEach(function(d){if(m[d.id])return;m[d.id]=1;out.push({id:d.id,data:function(){return d.data();}});});});next({docs:out});},
          function(e){if(fail)return;fail=true;if(err)err(e);});});
        return function(){uns.forEach(function(u){u();});};},
      countEq:function(name,field,v){return F.getCountFromServer(F.query(F.collection(fs,name),F.where(field,'==',v))).then(function(sn){return sn.data().count;});},
      readCol:function(path){return F.getDocs(F.collection(fs,path)).then(function(sn){return sn.docs.map(function(d){return Object.assign({id:d.id},d.data());});});},
      pubSet:function(path,pairs){var a=[];pairs.forEach(function(x){a.push(new (Function.prototype.bind.apply(F.FieldPath,[null].concat(x[0])))(),x[1]===undefined?F.deleteField():x[1]);});   /* v304 값 undefined = 그 칸 지움 */return F.updateDoc.apply(null,[F.doc(fs,path)].concat(a));},   /* v287 공개 창고(artifacts) 문서 — 칸 경로([칸,…])마다 값, 바뀐 칸만 · 문서 없으면 실패 */   /* v235 벤더피아 자료 읽기만(세트구성품등록) */
      readDoc:function(path){return F.getDoc(F.doc(fs,path)).then(function(d){return d.exists()?d.data():null;});},
      pubMerge:function(path,o){return F.setDoc(F.doc(fs,path),o,{merge:true});},   /* v434 거래명세서 결정·확정(바뀐 칸만) */
      pubPut:function(path,o){return F.setDoc(F.doc(fs,path),o);},   /* v313 공개 창고 문서 통째 씀(없으면 만듦) — 공정흐름 사본 */
      pubTx:function(path,make){var ref=F.doc(fs,path);return F.runTransaction(fs,function(t){return t.get(ref).then(function(d){var o=d.exists()?make(d.data()):null;if(!o)return false;t.update(ref,o);return true;});});},   /* v311 공개 창고 문서 한 장 읽고 고쳐 씀(보내기 줄 원본 맞춤) */
      range:function(name,field,a,b){return F.getDocs(F.query(F.collection(fs,name),F.where(field,'>=',a),F.where(field,'<',b))).then(function(sn){return sn.docs.map(function(d){return Object.assign({id:d.id},d.data());});});},
      staffMe:function(next,err){return F.onSnapshot(staffRef(user.uid),function(d){next(d.exists()?d.data():null);},err);},
      staffAll:function(next,err){return F.onSnapshot(F.collection(fs,'erp_staff'),function(s){next(s.docs.map(function(d){return Object.assign({uid:d.id},d.data());}));},err);},
      staffSet:function(uid,o){return F.setDoc(staffRef(uid),o,{merge:true});},
      staffSeen:function(){var r=staffRef(user.uid),now=new Date().toISOString();
        return F.getDoc(r).then(function(d){return d.exists()?F.updateDoc(r,{lastAt:now}):F.setDoc(r,ERP_USER.google?{email:ERP_USER.mail,name:ERP_USER.name,firstAt:now,lastAt:now}:{vpId:ERP_USER.id,email:ERP_USER.mail,firstAt:now,lastAt:now});});},   /* v259 구글 계정 줄 = email·name */
      /* v572 로그인 기록 — erp_logins/<uid>{mail,src,at} + 그 아래 log/<한 건>{src,at}. 추가만 됨(규칙) · 시각 = 서버 · 새로고침은 안 셈(창마다 한 번). 벤더피아연동 login.js 「로그인기록」 과 같은 꼴 */
      loginLog:function(){try{if(sessionStorage.getItem('erp.login')===user.uid)return Promise.resolve();}catch(e){}
        var r=F.doc(fs,'erp_logins',user.uid),b=F.writeBatch(fs),at=F.serverTimestamp();
        b.set(r,{mail:ERP_USER.mail.toLowerCase(),src:'입력폼',at:at});b.set(F.doc(F.collection(r,'log')),{src:'입력폼',at:at});
        return b.commit().then(function(){try{sessionStorage.setItem('erp.login',user.uid);}catch(e){}});},
      gokAll:function(next,err){return F.onSnapshot(F.collection(fs,'erp_gok'),function(s){next(s.docs.map(function(d){return Object.assign({email:d.id},d.data());}));},err);},   /* v259 구글 계정 승인 명단(관리자만 읽힘) */
      gokSet:function(em,o){return F.setDoc(F.doc(fs,'erp_gok',em),o,{merge:true});},
      updateAll:function(list,decide){for(var gi=0;gi<list.length;gi++){var g=erpGuard(list[gi].c,'w');if(g)return g;}var refs=list.map(function(x){return F.doc(fs,x.c,x.id);}),sig=null;return F.runTransaction(fs,function(t){
        return Promise.all(refs.map(function(r){return t.get(r);})).then(function(ds){var o=decide(ds.map(function(d){return d.exists()?d.data():null;}));if(!o)return false;
          o.forEach(function(p,i){if(p&&p.$delete&&window.ERP_CAN&&!window.ERP_CAN(list[i].c,'d'))throw erpPermErr();});o.forEach(function(p,i){if(!p)return;if(p.$delete)t.delete(refs[i]);else if(p.$set)t.set(refs[i],p.$set);else t.update(refs[i],p);});sig=o;return true;});}).then(function(ok){if(ok)(sig||[]).forEach(function(p,i){if(p&&!p.$delete)pingQ(list[i].c,p.$set||p);});return ok;});}},F,fs,pingQ);   /* v344 1MB 나눔 · v96 $delete·$set = 5 자재 합치기·되돌리기 */
    });
  }).catch(function(e){console.warn('파이어베이스 연결 실패',e);머리없음오류=String(e&&e.message||e);return null;});
}
(function(){
"use strict";
var F=function(k,label,type,o){return Object.assign({k:k,label:label,type:type},o||{});};
/* 사업자번호(v12): 숫자 10자리(하이픈은 있어도 없어도 됨) → 저장은 000-00-00000 꼴. 검증숫자가 틀리면 경고만(저장은 됨).
   거래처종류에 BIZ_KINDS 가 하나라도 있으면 필수 — 영림원 거래처등록이 이 종류에 사업자번호를 요구한다(입력작업자/화면별-요령.md). */
var BIZ_KINDS=['외주가공거래처','국내매입거래처','국내매출거래처'];
function bizDigits(v){return String(v==null?'':v).replace(/[\s\-–—]/g,'');}
function bizErr(v){
  if(isEmpty(v))return '';var d=bizDigits(v);
  return /^\d{10}$/.test(d)?'':'사업자번호는 숫자 10자리입니다'+(/^\d+$/.test(d)?'(지금 '+d.length+'자리).':'.');
}
function bizNorm(v){var d=bizDigits(v);return /^\d{10}$/.test(d)?d.substr(0,3)+'-'+d.substr(3,2)+'-'+d.substr(5):v;}
function bizWarn(v){var d=bizDigits(v);return /^\d{10}$/.test(d)&&!bizCheck(d.split('').map(Number))?'검증숫자가 맞지 않는 번호입니다. 한 번 더 확인하세요(저장은 됩니다).':'';}
/* 워크센터 외주거래처(v14): 영림원은 등록된 외주거래처만 워크센터에 걸 수 있다 → 1단계 거래처 중
   거래처종류에 외주가공이 있고 영림원 등록이 끝난(status 완료) 것만 목록(dl-vendors). 대기·진행중·오류는 아직 영림원에 없어 뺀다. */
function vendorErr(v){
  if(isEmpty(v))return '';
  return '';   /* v117 목록 밖 값은 막지 않는다(칸 옆 「미등록」, unregF) */
}
/* v325 창고등록 겹침 — 영림원이 막는 것만(입력작업자/화면별-요령.md 「창고등록 (501081)」): 같은 창고명 · 외주거래처 하나에 창고 하나(11-21 「중복된 외주거래처 …이(가) 입력되었습니다.」). 오류·영림원에 없음 문서는 안 셈 */
function whDup(v,id){
  var t=function(x){return String(x==null?'':x).trim();},nm=t(v.name),c=t(v.cust);
  var o=(data.warehouses||[]).filter(function(r){return r.id!==id&&r.status!=='오류'&&!ylwGone(r);});
  if(nm&&o.some(function(r){return t(r.name)===nm;}))return '같은 창고명이 이미 저장되어 있습니다 — 저장하지 않았습니다.';
  if(c&&o.some(function(r){return t(r.cust)===c;}))return '외주거래처 「'+c+'」 의 창고가 이미 있습니다(외주거래처 하나에 창고 하나) — 저장하지 않았습니다.';
  return '';}
/* v325 창고 목록 = 2 창고등록 완료 · 영림원에 없음 아님 · 사용안함 아님 (워크센터 창고 6칸 dl-whs · 구매 창고 PUR_WHS) */
function whDone(){var out=[];(data.warehouses||[]).forEach(function(r){var n=String(r.name||'').trim();if(n&&r.status==='완료'&&!ylwGone(r)&&!r.notUse&&out.indexOf(n)<0)out.push(n);});return out;}
/* v25 품목·자재: 영림원 드롭다운·코드도움 칸은 화면 선택지에서만(입력작업자/화면별-요령.md 「품목등록 (500215) · 자재등록 (500251)」 11-01 실제 화면) */
var UNITS=['M','EA','SET','KG','TON','G','BOX','L','ml'];   /* 기준단위 코드도움 9개 */
function optsErr(label,opts){return function(v){return '';};}   /* v117 목록 밖 값도 받는다 — 막지 않고 「미등록」 표시(unregF). 부르는 곳은 그대로 둠 */
/* 품목·자재 소분류 = 3단계 분류에 저장된(오류 건 뺌) 그 품목구분의 소분류만 — 영림원은 품목대중소분류정의에 있는 소분류만 고를 수 있다 */
function clsErr(kind,dl){return function(v){if(isEmpty(v))return '';if((LISTS[dl]||[]).indexOf(String(v).trim())>=0)return '';
  var mm=/>/.test(String(v))?[]:clsFind(kind,v);if(mm.length>1)return '소분류 「'+v+'」 이(가) '+mm.length+'곳에 있습니다('+mm.map(function(r){return r.path;}).join(' · ')+'). 대·중·소 세 칸으로 골라 주세요.';   /* v42 */
  return clsFormErrP(kind,clsResolve(kind,v));};}   /* v117 목록 밖 소분류는 막지 않음(「미등록」). 여러 곳에 있는 이름만 위에서 막음 · v366 대_중_소 꼴 아니면 막음 */
/* v26: 같은 소분류 이름(T올화이트)이 여러 중분류 밑에 생긴다 → 품목·자재 소분류 값 = 「대분류 > 중분류 > 소분류」 경로 */
var CLS_SEP=' > ';
function clsPath(r){return [r.big,r.mid,r.name].map(function(v){return String(v==null?'':v).trim();}).join(CLS_SEP);}
function clsOf(kind,path){path=String(path==null?'':path).trim();return (data.classes||[]).filter(function(r){return r.kind===kind&&r.status!=='오류'&&clsPath(r)===path;})[0]||null;}
/* v42 대·중·소 세 칸(이어지는 드롭다운) — 사장님 11-03 「자재 입력양식에 대 중 소 분류를 각각 드롭다운으로 입력하면 영림원양식변경되게…」.
   고르는 이름 = 짧은 이름: 위 분류 이름 + 「_」 를 뗀 것(영림원에서 불러온 이어 붙인 꼴 md > md_27 > md_27_bk → md · 27 · bk). 떼고 숫자만 남으면 그대로 둔다(엑셀이 0427 → 427 로 바꿈).
   경로는 늘 저장된 이름 그대로(clsPath) — 폼 화면·엑셀 양식·올리기가 이 표 하나를 쓴다. */
function clsShort(v,up){v=String(v==null?'':v).trim();up=String(up==null?'':up).trim();var t=up&&v.indexOf(up+'_')===0?v.slice(up.length+1):v;return t&&!/^[\d.\-\s]+$/.test(t)?t:v;}
function uniq(a){return a.filter(function(v,i){return a.indexOf(v)===i;});}
function cls3Rows(kind){
  var seen={},out=[],tr=function(v){return String(v==null?'':v).trim();};
  (data.classes||[]).forEach(function(r){if(r.kind!==kind||r.status==='오류')return;var p=clsPath(r);if(seen[p])return;seen[p]=1;
    out.push({b:tr(r.big),m:clsShort(r.mid,r.big),s:clsShort(r.name,r.mid),path:p});});
  var c=function(x,y){return x.localeCompare(y,'ko');};
  return out.sort(function(x,y){return c(x.b,y.b)||c(x.m,y.m)||c(x.s,y.s);});   /* 같은 대·중분류끼리 붙어 있어야 엑셀 수식(MATCH + 개수)이 맞다 */
}
/* v42 관리 방 정정(사장님 「영림원 소분류가 소분류 이름만 있는게 아니잖아」): 자재소분류 칸 = 영림원 소분류 이름 그대로 하나(md_27_bk · 이어 붙지 않은 것은 T201양면).
   받는 값: 영림원 소분류 이름 · 짧은 이름 · 「대 > 중 > 소」 경로 — 딱 한 경로면 그 경로로. 같은 이름이 여러 경로에 있으면 그대로 두어 clsErr 가 대·중을 고르라고 알린다.
   저장 문서 small 은 전처럼 경로(입력 작업자·v40 분류 수정·clsErr 가 경로를 쓴다). 화면·양식에 보이는 것만 소분류 이름. */
/* 영림원 소분류 이름 = 위 이름을 「_」 로 이어 붙인 꼴(관리 방 11-03 「T보드_T엘피엠_T201양면」). 영림원에서 불러온 기록은 이미 이어 붙어 있고(md > md_27 > md_27_bk),
   폼에서 넣은 기록은 짧게 저장돼 있다(T보드 > T엘피엠 > T201양면) → 둘 다 같은 꼴로 만든다. (v41 「소분류 미등록」 버그: 칸이 경로 꼴만 받아 이어 붙인 이름을 못 찾음) */
/* v41 대분류가 보드 = 원장 — 분류 안내와 v78 구매단가가 같은 판단을 쓴다 */
function clsBoard(big){return /보드/.test(big);}
function clsName(path){var a=String(path==null?'':path).split(CLS_SEP);if(a.length!==3)return String(path==null?'':path);
  var b=a[0],m=a[1],x=a[2],jm=m.indexOf(b+'_')===0?m:b+'_'+m;
  return x.indexOf(m+'_')===0?jm+x.slice(m.length):(x.indexOf(jm+'_')===0?x:jm+'_'+x);}
function clsFind(kind,v){v=String(v==null?'':v).trim();if(!v)return [];
  if(/>/.test(v)){v=v.replace(/\s*>\s*/g,CLS_SEP);return cls3Rows(kind).filter(function(r){return r.path===v;});}
  var R=cls3Rows(kind),m=R.filter(function(r){return clsName(r.path)===v;});
  if(!m.length)m=R.filter(function(r){return r.path.split(CLS_SEP)[2]===v;});   /* 저장된 소분류 이름 그대로 */
  return m.length?m:R.filter(function(r){return r.s===v;});}   /* 이어 붙인 영림원 소분류 이름 → 저장된 이름 → 짧은 이름 */
function clsResolve(kind,v){var m=clsFind(kind,v);return m.length===1?m[0].path:(/>/.test(String(v||''))?String(v).trim().replace(/\s*>\s*/g,CLS_SEP):String(v==null?'':v).trim());}
/* 세 칸 값 → 경로. 없으면 「대 > 중 > 소」 글자 그대로(올리기에서 「소분류 미등록」으로 잡힘) */
function cls3Path(kind,v){var r=cls3Rows(kind).filter(function(x){return x.b===v[0]&&x.m===v[1]&&x.s===v[2];})[0];return r?r.path:v.filter(Boolean).join(CLS_SEP);}
/* v295 사장님 11-19 「모든 영림원보내기 등 대중소분류를 입력하는 칸에 이미 등록완료된 목록이 드롭다운으로 보여 해당 대중소를 기존 등록된 것으로 입력할 수 있게 해주세요」
   등록완료 = erp_classes status 완료(ylwGone 뺌). 칸 값(대 / 대>중 / 대>중>소)이 등록완료에 없으면 칸 묶음(wrap)에 clsun(주황) + title 까닭. 막지 않음. */
function clsDoneRows(kind,done){return (data.classes||[]).filter(function(r){return r.kind===kind&&r.status!=='오류'&&(done?r.status==='완료'&&!ylwGone(r):r.status!=='완료');});}
function clsHas(kind,v,done){var tr=function(x){return String(x==null?'':x).trim();};
  return clsDoneRows(kind,done).some(function(r){var a=[tr(r.big),tr(r.mid),tr(r.name)];return v.every(function(x,i){return a[i]===x;});});}
/* v301 사장님 11-20 「입력폼에 완료된 대중소분류에 따라 중복 등으로 등록이 안 되는 건 빨간색-오류, 신규등록으로 작성된 건 이 오류 가능성을 분석하고 가능하면 노란색-신규 이렇게 구분되게 해줘」 · 「보드뿐만 아니라 모든 대중소분류 선택하는 곳」
   자재 분류만(규칙 = 입력작업자/전달-보드매입현황-기준정보폼.md 8절, 같은 소분류 이름 거절은 자재에서만 확인됨): 빨강 clserr 「오류 — 까닭」 = 숫자 사이 쉼표 · 앞뒤 빈칸 · 소분류 이름이 완료 분류에 다른 대>중으로 있음 /
   노랑 clsnew 「신규 — …」 = 완료 분류에 없고 규칙 통과. 제상품은 규칙 확인 못 해 v295 주황 그대로. whole = 경로 칸(자재소분류) — 대·중·소 셋을 못 가르면 주황 그대로. */
function clsUnMark(el,kind,v,whole){var raw=v.map(function(x){return String(x==null?'':x);});v=raw.map(function(x){return x.trim();});
  var n=v.length,last=v[n-1],done=clsDoneRows(kind,true),wait=clsHas(kind,v,false);
  el.classList.remove('clsun','clserr','clsnew');
  if(/^(등록완료 분류|오류 — |신규 — )/.test(el.title||''))el.removeAttribute('title');
  if(!kind||!last||!done.length)return;
  var tr=function(x){return String(x==null?'':x).trim();},err='',ja=kind==='자재'&&!(whole&&n!==3);
  if(ja&&/\d,\d/.test(last))err='숫자 사이 쉼표 — 점(.)으로';
  else if(ja&&raw[n-1]!==last)err='앞뒤 빈칸';
  else if(n>=2&&!clsHas(kind,v,true)&&(err=clsFormBad(v[0],v[1],n===3?v[2]:v[1]+'_x')))err=err;   /* v366 대_중_소 꼴 아님 = 빨강(완료 옛 분류는 그대로) */
  else if(clsHas(kind,v,true))return;
  else if(!ja){el.classList.add('clsun');el.title='등록완료 분류에 없음'+(wait?' — 입력폼 등록 대기':' — 새 분류');return;}
  else if(n===3){var o=done.filter(function(r){return tr(r.name)===last&&!(tr(r.big)===v[0]&&tr(r.mid)===v[1]);});
    if(o.length)err='이름을 바꾸십시오(입력폼 완료 분류에 '+o.map(function(r){return tr(r.big)+' > '+tr(r.mid)+' > '+tr(r.name);}).join(' / ')+' 있음 — 영림원은 소분류 이름 하나뿐)';}
  el.classList.add(err?'clserr':'clsnew');
  el.title=err?'오류 — '+err:'신규 — 입력폼 완료 분류에 없음 · 분류 규칙(8절) 통과'+(wait?' · 입력폼 등록 대기':'');}
/* v366 사장님(11-28) 「모든 대중소 입력칸 _중_소 규칙으로 입력되게 바꾸세요. 입력폼이 받을 때도 이게 아니면 못 받게 하세요」
   꼴 = 중분류 「대_…」 · 소분류 「대_중_…」(중분류 이름 + _ 로 시작). 예외 = 같은 품목구분에 그 경로가 이미 완료(영림원에 있음, ylwGone 뺌)인 옛 분류 — 고르기만 됨(새로 안 만듦).
   clsFormBad = 꼴만 · clsFormErr = 예외 뺀 막음 글. 받는 곳 모두(5 분류 저장·일괄 업로드 · 6·7 소분류 · 구매자재 일괄등록 · 구매+가공품목 · 영림원품목등록 품목 받기) 이 글로 막음. */
function clsFormBad(b,m,x){var tr=function(v){return String(v==null?'':v).trim();};b=tr(b);m=tr(m);x=tr(x);if(!b||!m||!x)return '';
  var e=[];if(m.indexOf(b+'_')!==0||m.length<=b.length+1)e.push('중분류는 「'+b+'_」 로 시작');
  if(x.indexOf(m+'_')!==0||x.length<=m.length+1)e.push('소분류는 「'+m+'_」 로 시작');
  return e.length?'대_중_소 꼴 아님 — '+e.join(' · '):'';}
function clsFormErr(kind,b,m,x){var w=clsFormBad(b,m,x);if(!w)return '';
  var tr=function(v){return String(v==null?'':v).trim();};
  return (data.classes||[]).some(function(r){return (!kind||r.kind===kind)&&r.status==='완료'&&!ylwGone(r)&&tr(r.big)===tr(b)&&tr(r.mid)===tr(m)&&tr(r.name)===tr(x);})?'':w;}
function clsFormErrP(kind,path){var a=String(path==null?'':path).split(CLS_SEP);return a.length===3?clsFormErr(kind,a[0],a[1],a[2]):'';}
/* v296 사장님 11-19 「하위 부류가 상위 부류를 포함하고 저장해야 수많은 중소 분류 중복을 막을 수 있어 이제 입력을 이렇게 자동으로 되도록 세팅해줘」(영림원 ed > ed_001-18 > ed_001-18_wt)
   중분류 = 대_중 · 소분류 = 대_중_소 로 바꿈(칸을 떠날 때 change). 이미 붙었거나 등록 분류(오류 뺌)에 그 경로가 그대로 있으면 그대로. 저장된 값은 안 건드림. */
function clsJoinName(b,m,x,lv,L){b=String(b||'').trim();m=String(m||'').trim();x=String(x||'').trim();if(!x||!b)return x;
  if(lv===1)return x.indexOf(b+'_')===0||(L||[]).some(function(r){return r[0]===b&&r[1]===x;})?x:b+'_'+x;
  if(!m||(L||[]).some(function(r){return r[0]===b&&r[1]===m&&r[2]===x;}))return x;
  var sm=m.indexOf(b+'_')===0?m.slice(b.length+1):m;
  if(x.indexOf(m+'_')===0)return x;
  if(sm&&m!==sm&&x.indexOf(sm+'_')===0)return m+x.slice(sm.length);
  return m+'_'+x;}
/* v297 사장님 11-19 「작성할때 안보이조 저장 될대만 보이니까 해깔려」 — 중·소분류 칸을 쓰는 동안 앞에 붙을 상위 이름(clsJoinName 과 같은 규칙)을 칸 안 앞쪽에 회색으로 보임.
   칸 값은 안 바꿈(text-indent 만) · 칸을 떠나면 사라짐 · 이미 붙었거나 등록 경로 그대로면 안 보임. */
var CLS_GH=null,CLS_GH_EL=null,CLS_GH_PRE='',CLS_GH_X='\u0001';
function clsGhPre(full,x){x=String(x||'').trim();return full.length>x.length&&full.slice(full.length-x.length)===x?full.slice(0,full.length-x.length):'';}
function clsGhost(el,pre){
  if(!CLS_GH){CLS_GH=document.createElement('span');CLS_GH.className='clsgh';CLS_GH.style.cssText='position:fixed;z-index:9999;pointer-events:none;color:#9a9a96;white-space:pre;overflow:hidden;display:none';document.body.appendChild(CLS_GH);
    window.addEventListener('scroll',function(){if(CLS_GH_EL)clsGhost(CLS_GH_EL,CLS_GH_PRE);},true);window.addEventListener('resize',function(){if(CLS_GH_EL)clsGhost(CLS_GH_EL,CLS_GH_PRE);});}
  if(CLS_GH_EL&&CLS_GH_EL!==el)CLS_GH_EL.style.textIndent='';
  if(!pre||!el||el.readOnly||el.disabled||!el.isConnected){CLS_GH.style.display='none';if(el)el.style.textIndent='';CLS_GH_EL=null;CLS_GH_PRE='';return;}
  CLS_GH_EL=el;CLS_GH_PRE=pre;
  var cs=getComputedStyle(el),r=el.getBoundingClientRect(),g=CLS_GH;
  g.style.fontFamily=cs.fontFamily;g.style.fontSize=cs.fontSize;g.style.fontWeight=cs.fontWeight;g.style.letterSpacing=cs.letterSpacing;
  g.textContent=pre;g.style.display='block';
  g.style.left=(r.left+(parseFloat(cs.borderLeftWidth)||0)+(parseFloat(cs.paddingLeft)||0))+'px';g.style.top=r.top+'px';g.style.height=r.height+'px';g.style.lineHeight=r.height+'px';
  g.style.maxWidth=Math.max(0,r.width-12)+'px';el.style.textIndent=g.offsetWidth+'px';}
/* v298 사장님 11-19 「드롭다운 목록 너무 입력부에 붙어있어서 드레그가 힘들다」 — 분류 칸 목록: 누름(고르기)으로는 안 열림 · 두 번 누름·Enter/F2/↓·글 치기·칸 오른쪽 ▾(16px) 로 열림 · 칸 옆(오른쪽, 자리 없으면 왼쪽)에 띄움 → 칸 아래 끌기 자리를 안 가림 */
var CLS_POP=null,CLS_POP_EL=null;
function clsPopClose(){if(CLS_POP)CLS_POP.style.display='none';CLS_POP_EL=null;}
function clsPopOpen(el,opts,filt){
  if(!CLS_POP){var st=document.createElement('style');st.textContent='.clspop div{padding:4px 10px;white-space:nowrap;cursor:pointer}.clspop div:hover,.clspop div.now{background:#EFEFEC}input.clsdd:focus{background-image:url("data:image/svg+xml,%3Csvg xmlns=\'http://www.w3.org/2000/svg\' width=\'8\' height=\'5\'%3E%3Cpath d=\'M0 0h8L4 5z\' fill=\'%23999\'/%3E%3C/svg%3E");background-repeat:no-repeat;background-position:var(--끝x,calc(100% - 12px)) center}';document.head.appendChild(st);
    CLS_POP=document.createElement('div');CLS_POP.className='clspop';CLS_POP.style.cssText='position:fixed;z-index:9998;display:none;background:#fff;color:#222;border:1px solid #C7C7C3;border-radius:6px;box-shadow:0 4px 14px rgba(0,0,0,.12);max-height:260px;overflow:auto;font-size:13px;padding:2px 0';document.body.appendChild(CLS_POP);
    CLS_POP.addEventListener('mousedown',function(e){e.preventDefault();});
    CLS_POP.addEventListener('click',function(e){var d=e.target.closest('[data-v]');if(!d||!CLS_POP_EL)return;var el=CLS_POP_EL;clsPopClose();
      if(el.value!==d.dataset.v){el.value=d.dataset.v;el.dispatchEvent(new Event('input',{bubbles:true}));el.dispatchEvent(new Event('change',{bubbles:true}));}});
    window.addEventListener('scroll',function(e){if(CLS_POP_EL&&!CLS_POP.contains(e.target))clsPopClose();},true);}
  var f=String(filt||'').trim().toLowerCase(),cur=String(el.value||'').trim(),L=opts.filter(function(o){return !f||o.toLowerCase().indexOf(f)>=0;});
  if(!L.length){clsPopClose();return;}
  CLS_POP.replaceChildren.apply(CLS_POP,L.map(function(o){var d=document.createElement('div');d.dataset.v=o;d.textContent=o;if(o===cur)d.className='now';return d;}));
  CLS_POP.style.display='block';CLS_POP_EL=el;
  var r=el.getBoundingClientRect(),w=CLS_POP.offsetWidth,hh=CLS_POP.offsetHeight,x=r.right+8,y=Math.max(4,Math.min(r.top,innerHeight-hh-4));
  if(x+w>innerWidth-4)x=r.left-8-w;
  if(x<4){x=Math.max(4,Math.min(r.left,innerWidth-w-4));y=r.bottom+12;if(y+hh>innerHeight-4)y=Math.max(4,r.top-12-hh);}
  CLS_POP.style.left=x+'px';CLS_POP.style.top=y+'px';}
function clsPopBind(ok,opts){   /* ok(el) = 이 칸인가 · opts(el) = 목록 */
  var go=function(el,f){clsPopOpen(el,opts(el),f);},arw=function(el,e){return window.드롭끝?드롭끝.누름(el,e):e.clientX>=el.getBoundingClientRect().right-16;};
  document.addEventListener('focusin',function(e){var el=e.target;if(CLS_POP_EL&&CLS_POP_EL!==el)clsPopClose();if(ok(el))el.classList.add('clsdd');});
  document.addEventListener('focusout',function(e){if(e.target===CLS_POP_EL)clsPopClose();});
  document.addEventListener('dblclick',function(e){if(ok(e.target))go(e.target,'');});
  document.addEventListener('click',function(e){var el=e.target;if(ok(el)&&arw(el,e)&&CLS_POP_EL!==el)go(el,'');});
  document.addEventListener('input',function(e){if(ok(e.target)&&e.isTrusted!==false)go(e.target,e.target.value);});
  document.addEventListener('keydown',function(e){var el=e.target;if(!ok(el))return;
    if(e.key==='Escape'&&CLS_POP_EL===el){clsPopClose();return;}
    if((e.key==='Enter'||e.key==='F2'||e.key==='ArrowDown')&&CLS_POP_EL!==el){e.preventDefault();go(el,'');}});}
var CLS_POP_OPTS=null;clsPopBind(function(el){return !!(el&&el.dataset&&el.dataset.clsPop&&CLS_POP_OPTS);},function(el){return CLS_POP_OPTS(el);});
var CLS_PICK={kind:'',big:''};   /* 3단계 분류 화면에서 지금 고른 품목구분·대분류 — 대·중분류 드롭다운을 그 아래 것만으로 줄인다 */
/* 공정·공정흐름(v20): 공정 드롭다운 = 이미 저장된 공정(dl-procs — 공정 기록 중 대기·진행중·완료, 오류 뺌, 같은 이름은 하나).
   목록에 없는 이름(「새 공정 추가」·엑셀에 적은 새 이름)은 흐름을 저장할 때 erp_processes 에 「대기」로 함께 쌓는다(newProcsOf). */
/* v22: 흐름 이름 = 공정명을 「-」로 이은 것(T재단-T엣지-T보링). 이름 → 공정 조각. 공정 이름에는 「-」를 쓸 수 없다 */
function splitFlow(name){return String(name==null?'':name).split('-').map(function(t){return t.trim();}).filter(Boolean);}
function newProcsOf(rows,memos){
  var known=LISTS['dl-procs']||[],seen={},out=[];
  (rows||[]).forEach(function(r){var n=String(r&&r.proc||'').trim();if(!n||known.indexOf(n)>=0||seen[n])return;seen[n]=1;out.push({name:n,memo:(memos&&memos[n])||''});});
  return out;
}
/* 공정흐름유형의 공정순서·후속공정순서·최종공정여부는 고른 순서로 폼이 채운다(v19) — 1,2,3… / 다음 번호, 마지막 줄은 자기 번호 + 최종 ✓ */
function flowRows(rows){
  var a=(rows||[]).filter(function(r){return r&&!isEmpty(r.proc);});
  return a.map(function(r,i){var last=i===a.length-1;return {seq:i+1,proc:String(r.proc).trim(),next:last?i+1:i+2,last:last};});
}
var FLOW_N=10;   /* 엑셀 양식의 공정 열 수(공정1~공정10) — 한 줄 = 흐름 하나 */
/* v48 8 품목별 공정흐름: 품번·흐름은 4·6단계에 저장된 것만(오류 건 뺌). 열쇠 = 품번|흐름 — 영림원이 같은 품목에 같은 흐름을 막는다 */
function ifCodeErr(v){return '';}   /* v117 목록 밖 품번도 받는다(「미등록」) */
/* v328 영림원 입력 방식 맞춤(5~11, 근거 = 입력작업자/화면별-요령.md 「폼 5~11 입력방식 조사」) */
var IF_ASSETS=['제품','반제품'],IW_TUNITS=['초','분','시','일'];
/* v395 사장님(12-01) 「시간단위	표준 작업시간  분,1 로 모든상황 통일」 — 11 제품별공정별워크센터 · 10 소요자재 공정 표 = 늘 분 · 1 */
var IW_TU='분',IW_TM='1';function iwTuFix(){return IW_TU;}function iwTmFix(){return IW_TM;}
function iwTimeFix(o){if(o){o.tunit=IW_TU;o.time=IW_TM;}return o;}
var BOM_PROC_MSG='같은 모품목에 서로 다른 공정을(를) 등록 할 수 없습니다.';   /* 500302 저장 오류 글 그대로(11-22 시험) */
function bomProcs(v){var a=[],t=function(x){return String(x==null?'':x).trim();};if(t(v&&v.proc))a.push(t(v.proc));((v&&v.rows)||[]).forEach(function(x){var p=t(x&&x.proc);if(p&&a.indexOf(p)<0)a.push(p);});return a;}
function bomProcErr(v){return bomProcs(v).length>1?BOM_PROC_MSG:'';}
function bomProcFill(o){var p=bomProcs(o)[0]||'';o.proc=p;if(Array.isArray(o.rows))o.rows=o.rows.map(function(x){return Object.assign({},x,{proc:p});});}   /* 줄 proc = 머리 공정(BOM업로드-채우기.js 가 줄마다 읽음) */
/* v53 빈 흐름: 영림원에 이름만 있고 상세 공정이 0줄인 흐름(11-04 T조립·T포장)은 500272 저장이 막힌다. rows 로 가른다.
   rows 가 빈 배열 = 공정 없음(6단계 「공정 채우기」) · rows 칸이 아예 없는 불러온 문서 = 공정 모름(불러오기 다시) · 폼에서 만든 흐름은 저장 때 공정을 검사하므로 그대로 통과 */
function flowGap(r){
  if(!r)return '';var a=r.rows;
  if(Array.isArray(a))return a.some(function(x){return x&&!isEmpty(x.proc);})?'':'공정 없음';
  return r.source==='영림원'?'공정 모름':'';
}
function flowDocs(name){name=String(name==null?'':name).trim();return (data.flows||[]).filter(function(r){return r.status!=='오류'&&String(r.name||'').trim()===name;});}
function flowGapName(name){var a=flowDocs(name);return !a.length||a.some(function(r){return !flowGap(r);})?'':flowGap(a[0]);}
function flowGapSay(name,g){return g==='공정 없음'?'「'+name+'」 흐름 안에 공정이 없습니다(영림원이 저장을 거부합니다) — 8 공정등록·공정흐름유형등록에서 공정을 채우세요':'「'+name+'」 흐름의 공정을 모릅니다 — 8 공정등록·공정흐름유형등록에서 영림원 불러오기를 다시 하세요';}
function ifFlowErr(v){if(isEmpty(v))return '';var t=String(v).trim();if((LISTS['dl-flows']||[]).indexOf(t)<0)return '';   /* v117 목록 밖 흐름은 막지 않음(「미등록」) · 공정 없는 흐름은 그대로 막음 */var g=flowGapName(t);return g?flowGapSay(t,g)+'.':'';}
function ifFlowLab(v){return flowGapName(v)||'흐름 미등록';}
function ifKey(r){return String(r.code==null?'':r.code).trim()+'|'+String(r.flow==null?'':r.flow).trim();}
function ifDup(v,id){return (data.itemflows||[]).some(function(r){return r.id!==id&&ifKey(r)===ifKey(v);})?'같은 품번에 같은 공정흐름이 이미 저장되어 있습니다(영림원이 막습니다). 저장하지 않았습니다.':'';}
/* v55 10 제품별공정별워크센터(v57 에서 9 → 10). 열쇠 = 품번|공정차수|공정순서|공정|워크센터 — 한 공정에 업체 여러 개 = 문서 여러 개.
   공정별 업체 = 사장님 규칙(입력작업자/사장님-규칙.md). 규칙이 없는 공정(곡면엣지·포장 등)은 등록된 워크센터 모두. 이름은 실제 업체명 ↔ T 워크센터 이름 */
var WC_GROUP=[['AMT','T에이엠티'],['경기산업','경기재단','T경기'],['조혼가구','T조혼'],['이룸산업','T이룸'],['로앤디자인','T로앤'],['아인가구','T아인'],['진아산업','T진아'],['럭스디자인','T럭스'],['본사-B공장']];   /* v557 사장님(12-12) 「서랍재 엣지는 본사 워크센터 중에 B 창고 있지 거기로」(영림원품목등록 v2.290.0) → 엣지 = 본사-B공장 더함 */
/* v396 사장님 12-01 「이 규칙 지워」 — 조립 규칙(AMT·조혼가구·아인가구·진아산업·럭스디자인) 지움 → 조립 = 등록된 워크센터 모두(본사 포함) */
/* v571 사장님(12-14) 「이 규정 없애 주세요」 — 공정별 업체 규칙(재단·엣지·보링·NC) 지움 → 모든 공정 = 등록된 워크센터 모두 · 「공정을 하는 업체가 아닙니다」 검사 없앰 */
var WC_RULE={};
function wcGroup(n){return WC_GROUP.filter(function(g){return g.indexOf(n)>=0;})[0]||null;}
function iwOptions(proc){
  var list=LISTS['dl-wcreg']||[],rule=WC_RULE[String(proc==null?'':proc).trim().replace(/^T/,'')];
  return rule?list.filter(function(w){var g=wcGroup(w);return !!g&&rule.indexOf(g[0])>=0;}):list;
}
function iwKey(r){var t=function(k){return String(r[k]==null?'':r[k]).trim();};return [t('code'),verPad(t('rev'))||'00',t('seq'),t('proc'),t('wc')].join('|');}
function iwDup(v,id){return (data.itemwcs||[]).some(function(r){return r.id!==id&&r.status!=='오류'&&iwKey(r)===iwKey(v);})?'같은 공정에 같은 워크센터가 이미 저장되어 있습니다. 저장하지 않았습니다.':'';}
/* v329 500865 같은 공정에 같은 우선순위 = 「중복된 우선순위 (1)이(가) 입력되었습니다.」(11-23 화면 시험, 저장 안 됨) — 우선순위 빈칸 = 1 */
function iwRank(r){var t=String(r&&r.rank==null?'':r.rank).trim();return t===''?'1':String(Number(t)||t);}
function iwProcKey(r){var t=function(k){return String(r[k]==null?'':r[k]).trim();};return [t('code'),verPad(t('rev'))||'00',t('seq'),t('proc')].join('|');}
function iwRankDup(v,id){var pk=iwProcKey(v),rk=iwRank(v),wc=String(v.wc==null?'':v.wc).trim();
  return (data.itemwcs||[]).some(function(r){return r.id!==id&&r.status!=='오류'&&!ylwGone(r)&&iwProcKey(r)===pk&&iwRank(r)===rk&&String(r.wc==null?'':r.wc).trim()!==wc;})?'중복된 우선순위 ('+rk+')이(가) 입력되었습니다.':'';}
/* v57 9 제품별공정별소요자재. 열쇠 = 품번|공정차수 — 영림원 공정차수 하나에 공정 표 하나 */
function imKey(r){return String(r.code==null?'':r.code).trim()+'|'+(verPad(String(r.rev==null?'':r.rev).trim())||'00');}
function imDup(v,id){return (data.itemmats||[]).some(function(r){return r.id!==id&&r.status!=='오류'&&imKey(r)===imKey(v);})?'같은 품번·공정차수가 이미 저장되어 있습니다. 저장하지 않았습니다.':'';}
var KNOWN_WC=['아인가구','AMT','경기산업','조혼가구','럭스디자인','진아산업'];
var KNOWN_PROC=['조립','가공'];

/* v74 수입: 선택지는 수입BL 501067 화면 값(입력작업자/화면별-요령.md 「수입 업무 화면 조사」). 통화는 그 화면 기본 USD · 코드도움에서 본 CNY 만 */
function IMP_ROWS(){return [['cname','품명'],['ccode','품번'],['cspec','규격'],['unit','단위'],['price','단가'],['qty','수량'],['maker','제조사'],['shipdue','선적예정일'],['memo','특이사항']].map(function(x){return {k:x[0],label:x[1],type:'text'};});}   /* v95 Order 에서 넘어오는 필름 줄(표시만) */
var IMP_TERMS=['EXW','FCA','FAS','FOB','CFR','CIF','CPT','CIP','DDP','DAT','DAP'],IMP_CURS=['USD','CNY'];
/* v78 구매단가 선택지: 내외자구분 = 501868 화면 값(11-06 조사). v79 통화 = 501868 에서 본 값만(KRW). 코드도움 목록은 못 읽었다 — 다른 통화가 필요하면 화면을 보고 더한다 */
var PUR_HINT='6 품목등록·7 자재등록에 등록이 끝난 상품·원자재·부자재·저장품·소모자재·수탁자재입니다.';   /* v112 구매 품번 칸 hint(엑셀 머리 메모) */
var PUR_IOS=['내수','Local1(후LC)','Local2(선LC)','직수입'],PUR_CURS=['KRW'];
var PURP_CURS=['KRW','CNY'];   /* v308 사장님 11-20 해피코(직수입) 「네, 고쳐줘」 — 구매단가등록 통화만 CNY 더함(501868 통화 코드도움 = KRW·USD·JPY·EUR·GBP·CAD·CNY, 11-20 화면). 다른 구매 단계 PUR_CURS 그대로 */
/* v80 원장 구매 창고 = 재단 업체 창고(사장님 11-06 「원장은 각 재단업체에 입고」). 11-06 저장 시험에서 본 테스트 창고 셋. 실제 운영 때 실제 창고 이름으로 바꾼다 */
var CALC_EVIDS=['전자세금계산서(일반과세)'],CALC_PAYS=['예금지급'],CALC_KINDS=['세금계산서(일반)'];   /* v229 구매 정산 증빙·지급방법·세금계산서종류 — 11-13 시험에 쓴 값만(영림원 목록 전체는 확인 못 함, 임시, 목록 밖 글자도 받음) */
var SHIP_WHS=['T에이엠티','T경기','T조혼','T본사'];   /* v325 배송기사 입고처 링크 파일(배송기사-<입고처>.html)이 있는 입고처 — 고정(배송기사-입고처파일만들기.py 가 읽음). 옛 PUR_WHS 목록 그대로 */
var PUR_WHS=[],PUR_FILM_WH='T본사';   /* v325 사장님 「창고등록 넣어줘」 — 구매 창고 = 2 창고등록 완료 창고(refreshLists 가 이 배열을 그 자리에서 채움 · opts 로 같은 배열을 씀). 옛 고정 4곳(T에이엠티·T경기·T조혼·T본사) → SHIP_WHS · v116 T본사(501583 창고 코드 37) · 엣지필름 품번 창고 처음 값 */
var WH_TYPES=['기타관리창고','현장창고','위탁창고','생산외주창고','담당자창고'];   /* v325 창고등록 501081 창고구분(11-22 화면 조회조건 목록) */
var DEPT_LEVELS=['1. 전사','2. 본부','3.부','4.과','5.팀'],DEPT_TYPES=['실부서','가상부서'],DEPT_TAXES=['사업자번호명','영림유통'],DEPT_UNITS=['본사'];   /* v333 부서등록 2720412 드롭다운 목록(11-24 화면 빈 줄에서 펼쳐 봄, 글자 그대로) */
/* v333 부서 목록 = 1 부서등록 완료 · 영림원에 없음 아님 (창고 현장부서 dl-depts) */
function deptDone(){var out=[];(data.depts||[]).forEach(function(r){var n=String(r.name||'').trim();if(n&&r.status==='완료'&&!ylwGone(r)&&out.indexOf(n)<0)out.push(n);});return out;}
var STEPS=[
{key:'depts',n:1,title:'부서등록',screen:'부서등록',   /* v333 사장님 「그럼 부서등록을 입력폼 기본입력 흐름에 넣어 주세요」(1번 — 영림원 도입 STEP1 조직초기설정). 영림원 2720412(11-24 화면: 표 칸 부서명*·부서약명·영문부서명·영문부서약명·시작일*·종료일·코스트센터(회색)·부서레벨·부서구분·부서전화번호·부서팩스번호·사업자번호명*·사업단위*·지방세사업장·이메일·비고·순서·현재사용여부(회색)). 회색 칸은 영림원이 채움(폼 칸 없음) */
 path:['기본','[기본] 사업정보 및 조직화','부서등록'],needs:[],
 note:'',
 fields:[
  F('name','부서명','text',{req:1}),
  F('short','부서약명','text'),
  F('eng','영문부서명','text'),
  F('engShort','영문부서약명','text'),
  F('start','시작일','date',{req:1}),
  F('end','종료일','date'),
  F('level','부서레벨','combo',{opts:DEPT_LEVELS,valid:optsErr('부서레벨',DEPT_LEVELS),badLab:'목록 밖 값'}),
  F('type','부서구분','combo',{opts:DEPT_TYPES,valid:optsErr('부서구분',DEPT_TYPES),badLab:'목록 밖 값'}),
  F('tel','부서전화번호','text'),
  F('fax','부서팩스번호','text'),
  F('tax','사업자번호명','combo',{req:1,opts:DEPT_TAXES,def:'사업자번호명',valid:optsErr('사업자번호명',DEPT_TAXES),badLab:'목록 밖 값'}),   /* 처음 값 = 영림원 부서 11곳 모두 같은 값(11-24) */
  F('unit','사업단위','combo',{req:1,opts:DEPT_UNITS,def:'본사',valid:optsErr('사업단위',DEPT_UNITS),badLab:'목록 밖 값'}),
  F('local','지방세사업장','text'),   /* 영림원 코드도움(2720052) — 목록 확인 못 함 */
  F('email','이메일','text'),
  F('memo','비고','text'),
  F('sort','순서','text')
 ],
 recTitle:function(r){return r.name;},
 subt:function(r){return [r.level,r.type,r.start?'시작 '+r.start:''].filter(Boolean).join(' · ');}},

{key:'vendors',n:2,title:'거래처등록',screen:'거래처등록',
 path:['기본','[기본] 거래처정보','거래처'],needs:[],
 note:'',
 fields:[
  F('sangho','상호','text',{req:1}),
  F('name','거래처명','text',{req:1,hint:'워크센터의 외주거래처에 표시되는 이름입니다.'}),
  F('state','거래처상태','combo',{req:1,opts:['정상'],def:'정상'}),
  F('region','국내외구분','select',{req:1,opts:['국내','해외'],def:'국내',valid:optsErr('국내외구분',['국내','해외']),badLab:'국내외구분 확인'}),
  F('credit','신용등급','combo',{req:1,opts:['A'],def:'A'}),
  F('corp','법인/개인','select',{req:1,opts:['법인','개인'],def:'법인',valid:optsErr('법인/개인',['법인','개인']),badLab:'법인/개인 확인'}),
  F('bizno','사업자번호','text',{ph:'000-00-00000',reqIf:function(v){return (v.kinds||[]).some(function(k){return BIZ_KINDS.indexOf(k)>=0;});},
    noTplStar:1,valid:bizErr,norm:bizNorm,warn:bizWarn,hint:'숫자 10자리(하이픈은 넣어도 빼도 됩니다). 거래처종류가 외주가공·국내매입·국내매출이면 필수입니다.'}),
  F('rep','대표자성명','text'),
  F('tel','전화번호','text'),
  F('biztype','업태','text'),
  F('bizitem','종목','text'),
  F('kinds','거래처종류','multi',{req:1,wide:1,valid:function(v){return '';},badLab:'거래처종류 확인',opts:['국내매출거래처','수출매출거래처','국내매입거래처','해외매입거래처','외주가공거래처'],def:['외주가공거래처'],hint:'ERP 화면의 거래처종류 목록입니다. 외주처는 외주가공거래처에 체크합니다. 목록 아래쪽 항목은 화면에서 확인하지 못했습니다.'})
 ],
 recTitle:function(r){return r.name||r.sangho;},
 subt:function(r){return [r.region,(r.kinds||[]).join(', ')].filter(Boolean).join(' · ');}},

{key:'warehouses',n:3,title:'창고등록',screen:'창고등록',   /* v325 사장님 「창고등록 넣어줘」 — 영림원 501081(11-22 화면: 표 칸 창고명*·창고그룹·현장부서·외주거래처·위탁거래처·담당자·창고구분*·사용안함·최종작업일시·최종작업자, 사업단위 = 조회조건 본사). 최종작업일시·최종작업자는 영림원이 채움(폼 칸 없음) */
 path:['물류','[물류] 기본정보','창고','창고'],needs:['depts','vendors'],
 note:'',
 fields:[
  F('name','창고명','text',{req:1}),
  F('group','창고그룹','text'),
  F('dept','현장부서','combo',{dl:'dl-depts',badLab:'현장부서 미등록'}),   /* v333 1 부서등록 완료 부서(영림원 코드도움 「부서」 610010 = 등록된 부서만). 목록 밖 = 미등록 표시만 */
  F('cust','외주거래처','combo',{dl:'dl-whvendors',valid:vendorErr,badLab:'외주거래처 미등록'}),   /* 1 거래처등록 완료 · 외주가공거래처만(영림원에 없음 뺌) */
  F('consign','위탁거래처','text'),
  F('emp','담당자','text'),
  F('type','창고구분','combo',{req:1,opts:WH_TYPES,listOnly:1,valid:optsErr('창고구분',WH_TYPES),badLab:'목록 밖 값'}),
  F('notUse','사용안함','check',{def:false})
 ],
 saveCheck:whDup,check:function(v){return whDup(v);},checkLab:'창고 겹침',
 recTitle:function(r){return r.name;},
 subt:function(r){return [r.type,r.cust?'외주거래처 '+r.cust:'',r.consign?'위탁거래처 '+r.consign:'',r.notUse?'사용안함':''].filter(Boolean).join(' · ');}},

{key:'workcenters',n:4,title:'워크센터등록',screen:'워크센터등록',
 path:['생산/외주','[생산] 기본정보','워크센터관리','워크센터'],needs:['vendors'],
 note:'',
 fields:[
  F('unit','사업단위','combo',{req:1,opts:['본사'],def:'본사'}),
  F('name','워크센터','text',{req:1}),
  F('dept','생산부서','combo',{req:1,opts:['기획'],def:'기획'}),
  F('kind','워크센터구분','select',{req:1,opts:['사외외주','자체생산'],valid:optsErr('워크센터구분',['사외외주','자체생산']),badLab:'워크센터구분 확인',def:'사외외주'}),
  F('vendor','외주거래처','combo',{dl:'dl-vendors',listOnly:1,valid:vendorErr,badLab:'외주거래처 미등록',reqIf:function(v){return v.kind==='사외외주';},hint:'사외외주일 때 필수입니다. 2단계 거래처등록 중 영림원 등록이 끝난(완료) 외주가공 거래처만 목록에 나옵니다.'}),
  F('capa','Capa산정구분','combo',{req:1,opts:['작업시간'],def:'작업시간'}),
  F('start','시작일','date',{req:1,def:'2026-01-01',hint:'입력 예시: 2026-01-01 (연-월-일). 영림원의 기존 워크센터 시작일은 모두 2026-01-01 입니다.'}),   /* v17: 사장님 「시작일 입력에 예시를 보여줘야…」 — 날짜 칸이라 placeholder 가 안 보여 칸 아래 안내 문구로 */
  F('end','종료일','text',{def:'9999-12-31'}),
  F('whMat','자재출고창고','combo',{dl:'dl-whs'}),
  F('whProd','제상품출고창고','combo',{dl:'dl-whs'}),
  F('whDeliv','납품창고','combo',{dl:'dl-whs'}),
  F('whSite','현장창고','combo',{dl:'dl-whs',hint:'서버에 있는 워크센터는 창고 이름이 워크센터 이름과 같게 잡혀 있습니다.'}),
  F('whIn','생산입고창고','combo',{dl:'dl-whs'}),
  F('whSemi','생산입고창고(반제품)','combo',{dl:'dl-whs',alias:['반제품입고창고']})   /* v16: 영림원 화면 글자 그대로. alias = v15 양식 열 이름(올리기에서 계속 받음). 원가센터 칸은 화면에 없어 뺐다 */
 ],
 recTitle:function(r){return r.name;},
 subt:function(r){return [r.kind,r.vendor?'외주처 '+r.vendor:''].filter(Boolean).join(' · ');}},

{key:'classes',n:5,title:'품목대중소분류정의',screen:'품목대중소분류정의',   /* v25: 품목·자재의 대·중·소분류. 한 줄 = 대 > 중 > 소 하나. 화면 = 502365(입력작업자/화면별-요령.md, 11-01 실제 화면) */
 path:['기본','[기본] 품목정보','품목 대중소분류'],needs:[],
 note:'',
 fields:[
  F('kind','품목구분','combo',{req:1,opts:['제상품','자재'],listOnly:1,valid:optsErr('품목구분',['제상품','자재']),badLab:'목록 밖 값',hint:'제상품 = 6단계 품목등록(상품·제품·반제품·세트품)용, 자재 = 7단계 자재등록(원자재 등)용.'}),
  F('big','대분류','combo',{req:1,dl:'dl-cls-big',newLab:'새 대분류 추가',newPh:'새 대분류 이름',hint:'제품 예: T리빙룸 · 자재 예: T보드'}),
  F('mid','중분류','combo',{req:1,dl:'dl-cls-mid',newLab:'새 중분류 추가',newPh:'새 중분류 이름',hint:'제품 예: T수납장 · 자재(대분류 보드) = 그 자재의 마감, 예: T엘피엠'}),
  F('name','소분류','text',{req:1,hint:'제품: 상품색상. 예: T올화이트 · 자재(대분류 보드) = 그 마감 자재 거래처가 쓰는 제품코드, 예: T201양면'}),
  F('use','사용여부','check',{def:true,hint:'영림원은 사용여부를 켠 분류만 품목·자재등록에서 고를 수 있습니다. 이 줄에서 새로 만드는 대·중·소분류 모두에 적용됩니다.'})
 ],
 /* v40 「수정」 칸: 품목구분 잠금 · 대·중분류는 이름 고치기(글 칸 — 다른 대·중분류로 옮기기가 아님) · 순서·비고는 수정에서만(영림원 칸, 새로 넣을 땐 비워 둠) */
 editLock:'kind',editLockMsg:'품목구분은 바꿀 수 없습니다(제상품·자재 분류는 영림원에서 따로입니다).',
 editFields:[
  F('kind','품목구분','combo',{req:1,opts:['제상품','자재'],listOnly:1}),
  F('big','대분류','text',{req:1,hint:'이름을 바꾸면 이 대분류 아래 분류·품목·자재 기록이 모두 따라 바뀝니다.'}),
  F('mid','중분류','text',{req:1,hint:'이름을 바꾸면 이 중분류 아래 분류·품목·자재 기록이 모두 따라 바뀝니다.'}),
  F('name','소분류','text',{req:1}),
  F('sort','순서','number',{hint:'소분류 줄의 순서(영림원 기본 0). 비워 두면 그대로.'}),
  F('use','사용여부','check',{hint:'소분류 줄의 사용여부. 끄면 품목·자재등록에서 이 소분류를 못 고릅니다.'}),
  F('memo','비고','text',{hint:'소분류 줄의 비고.'})
 ],
 check:function(v){return clsFormErr(v.kind,v.big,v.mid,v.name);},saveCheck:function(v){return clsFormErr(v.kind,v.big,v.mid,v.name);},checkLab:'대_중_소 아님',   /* v366 */
 dupKey:function(r){return [r.kind,clsPath(r)].join('|');},   /* v26: 겹침 = 품목구분·대·중·소가 모두 같을 때(소분류 이름만 같으면 됨) */
 recTitle:function(r){return r.name;},
 subt:function(r){return [r.kind,[r.big,r.mid].filter(Boolean).join(' > ')].filter(Boolean).join(' · ');}},

{key:'items',n:6,title:'품목등록',screen:'품목등록',
 path:['기본','[기본] 품목정보','품목등록'],needs:['classes'],
 note:'',
 fields:[
  F('name','품명','text',{req:1}),
  F('code','품번','text',{req:1,mono:1}),
  F('spec','규격','text'),
  F('eng','영문명','text'),
  F('asset','품목자산분류','combo',{req:1,opts:['상품','제품','반제품','세트품'],listOnly:1,valid:optsErr('품목자산분류',['상품','제품','반제품','세트품']),badLab:'목록 밖 값',hint:'제품 = 완제품, 반제품 = 부속.'}),
  F('unit','기준단위','combo',{req:1,opts:UNITS,listOnly:1,valid:optsErr('기준단위',UNITS),badLab:'목록 밖 값'}),
  F('small','품목소분류','combo',{req:1,dl:'dl-cls-item',listOnly:1,clsKind:'제상품',valid:clsErr('제상품','dl-cls-item'),badLab:'소분류 미등록',hint:'5단계 품목대중소분류정의에 저장된 제상품 분류가 「대분류 > 중분류 > 소분류」로 나옵니다.'}),
  F('state','품목상태','combo',{req:1,opts:['임시','사용','생산중지','거래중지','폐기'],def:'사용',listOnly:1,valid:optsErr('품목상태',['임시','사용','생산중지','거래중지','폐기']),badLab:'목록 밖 값'}),
  F('io','내외자구분','select',{opts:['내자','외자'],def:'내자',valid:optsErr('내외자구분',['내자','외자']),badLab:'내외자구분 확인'}),
  F('imp','중요도','combo',{opts:['A등급','B등급','C등급'],def:'A등급',listOnly:1,valid:optsErr('중요도',['A등급','B등급','C등급']),badLab:'목록 밖 값'}),   /* v345 사장님 「영림원과 맞춰주세요」 — 칸·차례 = 품목등록업로드 500259 45칸(11-19 영림원 화면, 품목대·중분류는 소분류 칸 경로로) · 아래 33칸 = 글 칸(목록·형식은 영림원 작업자 화면 확인 대기) */
  F('setYn','세트품목여부','check',{ro:1}),
  F('dept','부서','combo',{dl:'dl-depts',badLab:'부서 미등록'}),
  F('emp','담당자','text'),
  F('saleVat','판매단가에 부가세포함여부','check'),
  F('url','URL','text'),
  F('vatKind','부가세구분','combo',{opts:['과세','면세'],listOnly:1}),
  F('vatType','부가세종류','combo',{opts:['일반과세율'],listOnly:1}),
  F('lotYn','Lot 관리 여부','check'),
  F('serialYn','Serial 관리 여부','check'),
  F('expKind','유통기한구분','combo',{opts:['월','일'],listOnly:1}),
  F('expTerm','유통기간','number',{step:'any'}),
  F('serialCode','Serial No. 식별코드','text'),
  F('reqCalc','소요량계산방식','combo',{opts:['','MRP','ROP'],listOnly:1}),
  F('reqBasis','소요량산정구분','combo',{opts:['개별','합산'],listOnly:1}),
  F('inLoss','사내Loss율','number',{step:'any'}),
  F('outLoss','외주Loss율','number',{step:'any'}),
  F('prodType','생산유형구분','combo',{opts:['수주생산','계획생산'],listOnly:1}),
  F('lotSize','적정Lot사이즈','number',{step:'any'}),
  F('leadDays','생산LeadTime(일)','number',{step:'any'}),
  F('batchYn','Batch생산여부','check'),
  F('batchSize','Batch Size','number',{step:'any'}),
  F('outKind','출고구분','combo',{opts:['작업지시별 출고요청','자재 투입 시 자동출고','임의출고 요청'],listOnly:1}),
  F('maker','제조사','text'),
  F('buyVendor','기본구매처','combo',{dl:'dl-allvendors',badLab:'거래처 미등록'}),
  F('buyMin','구매최소수량','number',{step:'any'}),
  F('buyStep','구매간격수량','number',{step:'any'}),
  F('avgDays','평균조달일수','number',{step:'any'}),
  F('orderQty','적정발주수량','number',{step:'any'}),
  F('buyVat','구매단가에 부가세포함 여부','check'),
  F('dutyRate','관세율','number',{step:'any'}),
  F('dueKind','납기구분','combo',{opts:['장기','단기'],listOnly:1}),
  F('consignee','수탁거래처','combo',{dl:'dl-allvendors',badLab:'거래처 미등록'}),
  F('desc','품목설명','text'),   /* v346 칸 꼴 = 화면별-요령 5-2(69dcb6f): 목록 = 영림원 값 그대로 · 체크 · 숫자 · 찾기 창 = 폼 완료 자료 드롭(부서 = 1 부서등록 · 기본구매처·수탁거래처 = 2 거래처등록) · 제조사·담당자 = 폼에 그 자료 없음 → 글 칸 */
  F('rep','대표품목','check') ],
 recTitle:function(r){return r.name;},
 saveCheck:function(v,id){var d=itemScrap(v.code,id);return d?scrapMsg(v.code):'';},   /* v340 폐기 품번 다시 넣기 = 영림원이 막음 */
 subt:function(r){return [r.code,r.asset,r.unit,r.state].filter(Boolean).join(' · ');}},   /* v340 품목상태(영림원 연동) */

{key:'materials',n:7,title:'자재등록',screen:'자재등록',   /* v25: 원장·철물 등(영림원 자재등록 500251 — 품목등록과 같은 틀, 이름만 다름) */
 path:['기본','[기본] 품목정보','자재등록'],needs:['classes'],
 note:'',
 fields:[
  F('name','자재명','text',{req:1}),
  F('code','자재번호','text',{req:1,mono:1}),
  F('spec','규격','text'),
  F('eng','영문명','text'),
  F('asset','품목자산분류','combo',{req:1,opts:['원자재','부자재','재공품','저장품','소모품'],def:'원자재',listOnly:1,valid:optsErr('품목자산분류',['원자재','부자재','재공품','저장품','소모품']),badLab:'목록 밖 값'}),
  F('state','자재상태','combo',{req:1,opts:['임시','사용','생산중지','거래중지','폐기'],def:'사용',listOnly:1,valid:optsErr('자재상태',['임시','사용','생산중지','거래중지','폐기']),badLab:'목록 밖 값'}),
  F('io','내외자구분','select',{opts:['내자','외자'],def:'내자',valid:optsErr('내외자구분',['내자','외자']),badLab:'내외자구분 확인'}),
  F('imp','중요도','combo',{opts:['A등급','B등급','C등급'],def:'A등급',listOnly:1,valid:optsErr('중요도',['A등급','B등급','C등급']),badLab:'목록 밖 값'}),
  F('unit','기준단위','combo',{req:1,opts:UNITS,listOnly:1,valid:optsErr('기준단위',UNITS),badLab:'목록 밖 값'}),
  F('small','자재소분류','combo',{req:1,dl:'dl-cls-mat',listOnly:1,clsKind:'자재',valid:clsErr('자재','dl-cls-mat'),badLab:function(v){return clsFind('자재',v).length>1?'소분류 여러 곳':'소분류 미등록';},cls3:1,hint:'영림원 소분류 이름 하나만 고릅니다(대·중분류는 저절로 붙음). 대·중·소 세 칸으로 나눠 골라도 같은 값이 됩니다. 소분류 = 거래처 제품코드(대분류 보드 — 예: T보드 > T엘피엠 > T201양면).'})
 ],
 editLockIf:function(r){return r&&(r.asset==='재공품'||r.wipOf)?'code':'';},   /* v96 자재번호를 고칠 수 있다(아래 matPlan). 재공품만 잠금 — 번호가 제품번호_공정순서라 공정과 이어져 있다 */
 editLockMsg:'재공품 자재번호는 바꿀 수 없습니다(제품번호_공정순서로 공정과 이어져 있습니다).',
 recTitle:function(r){return r.name;},
 subt:function(r){return [r.code,r.asset,r.unit].filter(Boolean).join(' · ');}},

{key:'processes',n:8,title:'공정등록',screen:'공정등록',hidden:1,shownIn:'flows',   /* v20: 단계 줄에 안 보임 — 4단계 「공정·공정흐름」 화면에서 흐름과 함께 쌓이고, 그 화면 아래 「저장한 공정」 목록에 보인다 */
 path:['생산/외주','[생산] 기본정보','공정관리','공정'],needs:[],
 note:'',
 fields:[
  F('name','공정명','text',{req:1}),
  F('memo','특이사항','text'),
  F('inspect','공정검사여부','check')
 ],
 recTitle:function(r){return r.name;},
 subt:function(r){return r.inspect?'공정검사 있음':'';}},

{key:'flows',n:8,title:'공정등록·공정흐름유형등록',screen:'공정흐름유형등록',alsoList:'processes',
 path:['생산/외주','[생산] 기본정보','공정관리','공정흐름유형'],needs:['processes'],
 note:'',
 fields:[
  F('name','공정흐름유형','text',{req:1,hint:'공정명을 「-」로 이어 적습니다. 예: T재단-T엣지-T보링 → 공정1 T재단 · 공정2 T엣지 · 공정3 T보링. 공정 이름에는 「-」를 쓸 수 없습니다.'}),
  F('memo','특이사항','text')
 ],
 rowTitle:'공정',flowCols:1,
 editLock:'name',editLockMsg:'흐름 이름은 바뀌지 않습니다(품목별 공정흐름이 이 이름을 씁니다). 아래 공정만 채웁니다.',editOnly:['rows'],   /* v53 공정 없는 흐름만 「공정 채우기」 */
 rowFields:[
  F('seq','공정순서','number',{req:1,auto:1}),
  F('proc','공정','combo',{req:1,dl:'dl-procs',strictNew:1,newLab:'새 공정 추가',newPh:'새 공정 이름',newMemo:'새 공정 특이사항(선택)',hint:'이미 저장된 공정에서 고릅니다. 없으면 「새 공정 추가」 — 흐름을 저장할 때 공정으로도 대기로 쌓입니다.'}),
  F('next','후속공정순서','number',{req:1,auto:1}),
  F('last','최종공정여부','check',{auto:1})
 ],
 check:function(r){
  var a=(r.rows||[]).filter(function(x){return x&&!isEmpty(x.proc);});
  if(!a.length)return '공정이 하나도 없습니다';
  /* v22: 이름에서 나눈 조각(또는 엑셀 공정 칸)은 저장된 공정만. 「새 공정 추가」로 넣은 것(isNew)만 새 공정이 된다 */
  var known=LISTS['dl-procs']||[];
  var bad=a.filter(function(x){return !x.isNew&&known.indexOf(String(x.proc).trim())<0;}).map(function(x){return x.proc;});
  if(bad.length)return '미등록 공정: '+bad.join(', ');
  var dash=a.filter(function(x){return x.isNew&&/-/.test(x.proc);}).map(function(x){return x.proc;});
  return dash.length?'공정 이름에 「-」를 쓸 수 없습니다: '+dash.join(', '):'';
 },
 recTitle:function(r){return r.name;},
 subt:function(r){return (r.rows||[]).map(function(x){return x.proc;}).join(' → ');}},

{key:'boms',n:9,title:'BOM등록업로드',screen:'BOM등록업로드',
 path:['생산/외주','[생산] 기본정보','BOM관리','BOM업로드'],needs:['items','materials','processes'],
 note:'',
 fields:[
  F('pname','모품목명','text',{req:1}),
  F('pcode','모품목번호','text',{req:1,mono:1,dl:'dl-codes',xref:1}),
  F('pspec','모품목규격','text'),
  F('pver','모품목BOM차수','text',{req:1,ph:'예: 00',def:'00',ver:1,norm:verPad}),   /* v44 영림원 BOM차수 = 2자리, 기존 552개 모두 00 */
  F('punit','모품목단위','text',{ro:1}),   /* v345 500302 30칸(11-23 대조) — 모품목단위 */
  F('proc','공정','combo',{dl:'dl-proc'})   /* v328 영림원 BOM 한 건 = 모품목 + 공정 하나(500145 상위품목 공정 · 500302 6번째 칸, 빨강 아님) — 줄 칸에서 머리 칸으로. 줄 proc 은 저장 때 이 값(bomProcFill — 입력 작업자 스크립트가 줄 proc 을 읽음) */
 ],
 rowTitle:'하위 품목',
 rowFields:[
  F('order','표시순서','number'),
  F('cname','하위품명','text',{req:1}),
  F('ccode','하위품번','text',{req:1,mono:1,dl:'dl-codes',xref:1}),
  F('cspec','하위규격','text'),
  F('cver','하위BOM차수','text',{ver:1,norm:verPad}),   /* v46 엑셀·구글시트가 00 을 숫자 0 으로 바꿔도 00 */
  F('inunit','투입단위','text',{req:1,ph:'예: EA'}),
  F('qn','소요량(분자)','number',{req:1,step:'any'}),
  F('qd','소요량(분모)','number',{req:1,step:'any',def:'1'}),
  F('hasSub','하위유무','check'),
  F('bomView','BOM조회용','check'),
  F('subProcMat','하위공정소요자재포함','check'),
  F('inLoss','사내Loss율','number',{step:'any'}),
  F('outLoss','사외Loss율','number',{step:'any'}),
  F('from','적용시작일','date'),
  F('to','적용종료일','date'),
  F('pos','조립위치','text'),
  F('note','비고','text'),
  F('note1','비고1','text'),
  F('note2','비고2','text'),
  F('note3','비고3','text'),
  F('note4','비고4','text'),
  F('note5','비고5','text'),
  F('baseUnit','기준단위','text',{ro:1}),
  F('asset','품목자산분류','text',{ro:1}),   /* v345 500302 30칸 나머지 · v346 칸 꼴 = 화면별-요령 5-2(11-26 영림원 화면, 69dcb6f) — 보기만(영림원이 채움) = ro */
  F('grain','결방향 있음','check',{noErp:1})   /* v45 원장 자재 줄만 보임 — 켜면 부속을 돌려 앉히지 않고 소요량(분모)를 셈. 폼 계산용, 영림원에 안 보냄(erp-spec 에서 뺌) */
 ],
 recTitle:function(r){return r.pname;},
 check:bomProcErr,saveCheck:function(v){return bomProcErr(v);},fillDoc:bomProcFill,checkLab:'공정 여럿',   /* v328 */
 nameK:'pcode',editOnly:['rows'],dupKey:function(r){return String(r.pcode||'').trim()+'|'+verPad(r.pver);},   /* v46 차수 0 = 00 */   /* v43 여러 건 목록: 겹침 = 모품목번호·BOM차수가 같을 때 */
 subt:function(r){return [r.pcode,'하위 '+((r.rows||[]).length)+'건'].join(' · ');}},

/* v48 품목별공정흐름유형등록(500272, 11-04 실제 화면 확인): 표 하나 = 품명*·품번·규격·공정흐름유형*, 한 줄 = 품목 + 흐름 하나. 일괄업로드·양식다운로드 없음(건별 입력).
   문서도 영림원처럼 한 줄 = 품목 + 흐름 하나(rows 없음). 한 품목에 흐름 여러 개 = 문서 여러 개. 같은 품목 + 같은 흐름은 영림원이 막으므로 폼도 막는다(dupKey·saveCheck). */
{key:'itemflows',n:10,title:'품목별공정흐름유형등록',screen:'품목별공정흐름유형등록',
 path:['생산/외주','[생산] 기본정보','품목별공정흐름유형등록'],needs:['items','flows'],
 note:'',
 fields:[
  F('name','품명','text',{req:1,hint:'품번을 고르면 저절로 채워집니다.'}),
  F('code','품번','combo',{req:1,mono:1,dl:'dl-itemcodes',listOnly:1,valid:ifCodeErr,badLab:'품목 미등록',hint:'6단계 품목등록에 저장된 품번입니다(오류 건 뺌).'}),
  F('spec','규격','text'),
  F('flow','공정흐름유형','combo',{req:1,dl:'dl-flows',listOnly:1,valid:ifFlowErr,badLab:ifFlowLab,hint:'8단계에 저장된 공정흐름입니다(오류 건 뺌).'})
 ],
 editFields:[   /* 수정 = 영림원 그 줄의 흐름만 바꿈. 품번은 잠금, 불러온 줄의 품번이 4단계에 없어도 고칠 수 있게 품번 칸은 검사 안 함 */
  F('code','품번','text',{req:1,mono:1}),
  F('flow','공정흐름유형','combo',{req:1,dl:'dl-flows',listOnly:1,valid:ifFlowErr,badLab:ifFlowLab})
 ],
 nameK:'code',dupLab:'품번·공정흐름유형',dupKey:ifKey,saveCheck:ifDup,
 recTitle:function(r){return r.name;},
 subt:function(r){return [r.code,r.flow].join(' · ');}},

/* v57 제품별공정별소요자재(500299 건별 · 525162 일괄등록, 11-04 실제 화면·도움말 확인). 머리 = 사업단위*·제품명*·제품번호·공정차수*·규격·등록사유·소요자재별 개별처리, BOM차수 + 「BOM에서 가져오기」, 공정흐름유형 + 「공정흐름유형에서 공정내역 가져오기」.
   공정 표 SS1 · 소요자재 표 SS2. 일괄등록은 BOM 을 토대로 묶어 넣고 조건은 제품명·제품번호·제품규격·미등록대상검색뿐. 문서 = 품목 + 공정차수 하나, procs(공정 표)·mats(소요자재 표)는 폼이 앞 단계에서 만든다(imDoc). */
{key:'itemmats',n:11,title:'제품별공정별소요자재등록',screen:'제품별공정별소요자재등록',   /* v345 사장님 「영림원과 맞춰주세요」 — 이름 = 영림원 등록 화면 500299(일괄등록 525162 아님) */
 path:['생산/외주','메뉴 검색: 제품별공정별소요자재등록(500299)'],needs:['boms','itemflows'],
 note:'',
 fields:[
  F('unit','사업단위','combo',{req:1,opts:['본사'],def:'본사'}),   /* v345 500299 머리 사업단위*(화면별-요령 227) */
  F('name','제품명','text',{req:1,hint:'제품번호를 고르면 저절로 채워집니다.'}),
  F('code','제품번호','combo',{req:1,mono:1,dl:'dl-itemcodes',listOnly:1,valid:ifCodeErr,badLab:'품목 미등록',hint:'6단계 품목등록에 저장된 품번입니다(오류 건 뺌).'}),
  F('rev','공정차수','text',{req:1,def:'00',ph:'예: 00',ver:1,norm:verPad}),   /* v328 500299 머리 차례: 제품명·제품번호·공정차수·규격 */
  F('spec','규격','text'),
  F('bomRev','BOM차수','text',{req:1,def:'00',ph:'예: 00',ver:1,norm:verPad}),
  F('flow','공정흐름유형','combo',{req:1,dl:'dl-flows',listOnly:1,valid:ifFlowErr,badLab:ifFlowLab,hint:'그 품목의 10단계 흐름만 저장됩니다.'})
 ],
 editFields:[   /* 수정 = 공정흐름유형만(공정 표·재공품 줄이 따라 바뀜). 소요자재는 BOM 그대로. 품번은 잠금 */
  F('code','제품번호','text',{req:1,mono:1}),
  F('flow','공정흐름유형','combo',{req:1,dl:'dl-flows',listOnly:1,valid:ifFlowErr,badLab:ifFlowLab})
 ],
 editOnly:['flow','procs','wips'],editFill:imEditFill,editMark:imEditMark,editLabels:{procs:'공정',wips:'재공품 줄'},fillDoc:imDoc,
 nameK:'code',dupLab:'제품번호·공정차수',dupKey:imKey,saveCheck:imSaveCheck,check:imCheck,
 recTitle:function(r){return r.name;},
 subt:function(r){return [r.code,r.flow,r.mats?'소요자재 '+r.mats.length+'건':'',(r.wips||[]).length?'재공품 줄 '+r.wips.length+'건':''].filter(Boolean).join(' · ');}},

/* v55 제품별공정별워크센터등록(500865, 11-04 실제 화면 확인): 조회 = 사업단위*·제품명*·제품번호·공정차수*. 위 표(공정순서·공정·후속공정순서·공정검사여부·최종공정여부)는 공정차수에 저장된 공정을 보여 줄 뿐 여기서 안 만든다. 공정을 더블클릭하면 가운데 표 = 워크센터*·워크센터구분·외주거래처·시간단위*·표준작업시간*·우선순위.
   ⚠ 공정차수가 없는 품목은 이 화면 제품 코드도움에 안 나온다 — 제품별공정별소요자재(500299) 또는 일괄등록(525162)이 먼저(erp-spec how). 문서 = 품목 + 공정 + 워크센터 한 줄. */
{key:'itemwcs',n:12,title:'제품별공정별워크센터등록',screen:'제품별공정별워크센터등록',
 path:['생산/외주','[생산] 기본정보','BOM관리/MBOM관리','제품별공정별 워크센터'],needs:['workcenters','materials','boms','itemflows','itemmats'],
 note:'',
 fields:[
  F('name','제품명','text',{req:1,hint:'제품번호를 고르면 저절로 채워집니다.'}),
  F('code','제품번호','combo',{req:1,mono:1,dl:'dl-itemcodes',listOnly:1,valid:ifCodeErr,badLab:'품목 미등록',hint:'6단계 품목등록에 저장된 품번입니다(오류 건 뺌).'}),
  F('rev','공정차수','text',{req:1,def:'00',ph:'예: 00',ver:1,norm:verPad}),   /* v328 500865 조회 차례: 제품명·제품번호·공정차수·규격 → 위 표 공정순서·공정 */
  F('spec','규격','text'),
  F('seq','공정순서','number',{req:1,hint:'공정을 고르면 저절로 채워집니다. 같은 공정이 두 번 있는 흐름은 직접 고칩니다.'}),
  F('proc','공정','combo',{req:1,dl:'dl-procs',listOnly:1,hint:'그 품목의 10단계 흐름에 있는 공정만 저장됩니다.'}),
  F('wc','워크센터','combo',{req:1,dl:'dl-wcreg',listOnly:1,valid:function(v){return iwWcErr(v);},badLab:'워크센터 미등록',hint:'4단계 워크센터등록(오류 건 뺌)입니다.'}),
  F('tunit','시간단위','text',{req:1,def:'분',lock:1,norm:iwTuFix,hint:'사장님 12-01 「분,1 로 모든상황 통일」 — 고정'}),   /* v395 사장님 12-01 분 고정(전 = 초·분·시·일 고름) */   /* v328 영림원 시간단위 목록 = 초·분·시·일(화면별-요령 「필수 칸 한눈에」 11-20) */
  F('time','표준작업시간','number',{req:1,def:'1',step:'any',lock:1,norm:iwTmFix,hint:'사장님 12-01 「분,1 로 모든상황 통일」 — 고정'}),
  F('rank','우선순위','number',{def:'1',hint:'한 공정에 업체가 둘 이상일 때 1이 먼저입니다.'})
 ],
 editFields:[   /* 수정 = 영림원 그 줄의 워크센터·시간·우선순위만. 품번은 잠금, 공정은 칸 없음(문서 그대로) */
  F('code','제품번호','text',{req:1,mono:1}),
  F('wc','워크센터','combo',{req:1,dl:'dl-wcreg',listOnly:1,valid:function(v){return iwWcErr(v);},badLab:'워크센터 미등록'}),
  F('tunit','시간단위','text',{req:1,def:'분',lock:1,norm:iwTuFix}),   /* v395 수정 칸도 분 · 1 고정 */
  F('time','표준작업시간','number',{req:1,def:'1',step:'any',lock:1,norm:iwTmFix}),
  F('rank','우선순위','number')
 ],
 nameK:'code',dupLab:'제품번호·공정·워크센터 줄',dupKey:iwKey,saveCheck:iwSaveCheck,check:iwCheck,
 recTitle:function(r){return r.name;},
 subt:function(r){return [r.code,(r.seq||'')+' '+(r.proc||''),r.wc].join(' · ');}},

{key:'contracts',n:13,title:'외주계약등록',screen:'외주계약등록',
 path:['생산/외주','[외주] 외주계약','외주계약등록'],needs:['workcenters','boms','itemflows','itemmats','itemwcs'],
 note:'',
 fields:[
  F('unit','사업단위','combo',{req:1,opts:['본사'],def:'본사'}),
  F('vendor','외주거래처','combo',{req:1,dl:'dl-wc',hint:'4단계의 사외외주 워크센터 이름입니다.'})
 ],
 rowTitle:'공정별 계약',
 rowFields:[
  F('prod','제품명','text'),
  F('pcode','제품번호','text',{req:1,mono:1,dl:'dl-codes',xref:1}),
  F('seq','공정차수','number',{req:1}),
  F('proc','공정','combo',{req:1,dl:'dl-proc'}),
  F('oname','외주품명','text'),
  F('ocode','외주품번','text',{mono:1}),
  F('unit','단위','text'),
  F('cur','통화','combo',{req:1,opts:['KRW','CNY','USD'],ph:'ERP 드롭다운 값'}),
  F('basis','정산기준','text',{req:1,ph:'ERP 드롭다운 값'}),
  F('vat','부가세포함여부','check'),
  F('price','외주단가','number',{req:1,step:'any'}),
  F('from','적용시작일','date',{req:1})
 ],
 recTitle:function(r){return r.vendor;},
 subt:function(r){return ((r.rows||[]).length)+'건 · '+(r.unit||'');}},

/* v74 수입 = BL·입고(사장님 11-06). v93 수입Order · v95 수입Payment·수입Invoice 를 사장님 말씀으로 더했다(Order → Payment → Invoice → BL → 입고, BL 연결은 선택). 신고필증·비용은 사장님 결정으로 일부러 뺐다. 원장 구매 단계에는 이 생략을 적용하지 않는다(말씀 「원장관련 생략 하지 않습니다」). 시험 근거 = 입력작업자/화면별-요령.md 「수입 단계 생략 저장 시험」 */
{key:'imporders',n:'수입0',page:'수입',title:'수입Order입력',screen:'수입Order입력',
 path:['구매/수입','[수입] 수입관리','수입Order입력'],needs:['vendors','materials'],
 note:'',
 fields:[
  F('podate','P/O Date','date',{req:1}),
  F('pono','P/O No.','text',{req:1,mono:1}),
  F('vendor','수입처','combo',{req:1,dl:'dl-impvendors',listOnly:1,valid:impVendorErr,badLab:'수입처 미등록',hint:'2 거래처등록에서 거래처종류 해외매입거래처로 등록이 끝난 거래처입니다.'}),
  F('term','가격조건','select',{req:1,opts:IMP_TERMS,def:'FOB',valid:optsErr('가격조건',IMP_TERMS),badLab:'가격조건 확인'}),
  F('cur','통화','select',{req:1,opts:IMP_CURS,def:'USD',valid:optsErr('통화',IMP_CURS),badLab:'통화 확인'}),
  F('rate','환율','number',{ro:1,step:'any'})
 ],
 rowTitle:'필름',
 rowFields:[
  F('cname','품명','text',{auto:1}),
  F('ccode','품번','combo',{req:1,mono:1,dl:'dl-films',listOnly:1,valid:impFilmErr}),
  F('cspec','규격','text',{auto:1}),
  F('unit','단위','text',{auto:1}),
  F('price','단가','number',{req:1,step:'any',valid:impPosErr('단가')}),
  F('qty','수량','number',{req:1,step:'any',valid:impPosErr('수량')}),
  F('maker','제조사','text',{}),
  F('shipdue','선적예정일','date',{}),
  F('memo','특이사항','text',{})
 ],
 nameK:'pono',dupKey:function(r){return String(r.pono||'').trim();},saveCheck:impordSaveCheck,check:impordCheck,checkLab:'필름 확인',fillDoc:impordDoc,
 recTitle:function(r){return r.pono;},
 subt:function(r){return [r.vendor,r.term,r.cur,(r.rows||[]).length+'줄'].filter(Boolean).join(' · ');}},

{key:'imppays',n:'수입P',page:'수입',title:'수입Payment입력',screen:'수입Payment입력',noForm:1,
 xlCols:function(s){return [xlF(s,'pono',{type:'combo',dl:'dl-impopenpos'}),xlF(s,'paydate'),xlF(s,'payno')];},   /* 앞 문서 = 수입Order. 한 번호 = 한 건 */
 path:['구매/수입','[수입] 수입관리','수입Payment입력'],needs:['imporders'],
 note:'',
 fields:[
  F('pono','P/O No.','text',{req:1,mono:1}),
  F('vendor','수입처','text',{req:1}),
  F('term','가격조건','text',{req:1}),
  F('cur','통화','text',{req:1}),
  F('rate','환율','number',{ro:1,step:'any'}),
  F('paydate','Payment Date','date',{req:1}),
  F('payno','Payment No.','text',{req:1,mono:1})
 ],
 rowTitle:'필름',
 rowFields:IMP_ROWS(),
 recTitle:function(r){return r.payno;},
 subt:function(r){return [r.pono,r.vendor,r.cur,(r.rows||[]).length+'줄'].filter(Boolean).join(' · ');}},

{key:'impinvs',n:'수입I',page:'수입',title:'수입Invoice입력',screen:'수입Invoice입력',noForm:1,
 xlCols:function(s){return [xlF(s,'payno',{type:'combo',dl:'dl-impopenpays'}),xlF(s,'invdate'),xlF(s,'invno')];},   /* 앞 문서 = 수입Payment. 한 번호 = 한 건 */
 path:['구매/수입','[수입] 수입관리','수입Invoice입력'],needs:['imppays'],
 note:'',
 fields:[
  F('payno','Payment No.','text',{req:1,mono:1}),
  F('pono','P/O No.','text',{req:1,mono:1}),
  F('vendor','수입처','text',{req:1}),
  F('term','가격조건','text',{req:1}),
  F('cur','통화','text',{req:1}),
  F('rate','환율','number',{ro:1,step:'any'}),
  F('invdate','Invoice Date','date',{req:1}),
  F('invno','InvoiceNo.','text',{req:1,mono:1})
 ],
 rowTitle:'필름',
 rowFields:IMP_ROWS(),
 recTitle:function(r){return r.invno;},
 subt:function(r){return [r.pono,r.vendor,r.cur,(r.rows||[]).length+'줄'].filter(Boolean).join(' · ');}},

{key:'impbls',n:'수입1',page:'수입',title:'수입BL입력',screen:'수입BL입력',   /* v75 page = 1~11단계 흐름 밖 별도 페이지(단계 줄에 안 나오고 입구 하나 · 요약 따로) */
 path:['구매/수입','[수입] 수입관리','수입BL입력'],needs:['vendors','materials'],
 note:'',
 fields:[
  F('bldate','B/L Date','date',{req:1}),
  F('blno','B/L No.','text',{req:1,mono:1}),
  F('shipdate','선적일자','date',{req:1}),
  F('vendor','수입처','combo',{req:1,dl:'dl-impvendors',listOnly:1,valid:impVendorErr,badLab:'수입처 미등록',hint:'2 거래처등록에서 거래처종류 해외매입거래처로 등록이 끝난 거래처입니다.'}),
  F('term','가격조건','select',{req:1,opts:IMP_TERMS,def:'FOB',valid:optsErr('가격조건',IMP_TERMS),badLab:'가격조건 확인'}),
  F('cur','통화','select',{req:1,opts:IMP_CURS,def:'USD',valid:optsErr('통화',IMP_CURS),badLab:'통화 확인'}),
  F('rate','환율','number',{ro:1,step:'any'})
 ],
 rowTitle:'필름',
 rowFields:[
  F('cname','품명','text',{auto:1}),
  F('ccode','품번','combo',{req:1,mono:1,dl:'dl-films',listOnly:1,valid:impFilmErr}),
  F('cspec','규격','text',{auto:1}),
  F('unit','단위','text',{auto:1}),
  F('price','단가','number',{req:1,step:'any',valid:impPosErr('단가')}),
  F('qty','수량','number',{req:1,step:'any',valid:impPosErr('수량')})
 ],
 nameK:'blno',dupKey:function(r){return String(r.blno||'').trim();},saveCheck:impblSaveCheck,check:impblCheck,checkLab:'필름 확인',fillDoc:impblDoc,
 recTitle:function(r){return r.blno;},
 subt:function(r){return [r.invno?'Invoice '+r.invno:'',r.vendor,r.term,r.cur,(r.rows||[]).length+'줄'].filter(Boolean).join(' · ');}},

{key:'impins',n:'수입2',page:'수입',title:'수입입고입력',screen:'수입입고입력',noForm:1,
 xlCols:function(s){return [xlF(s,'blno',{type:'combo',dl:'dl-openbls'}),xlF(s,'indate'),xlF(s,'wh'),xlF(s,'ccode'),xlF(s,'qty')];},   /* 앞 문서 = B/L. 한 번호 = 한 건, 필름 줄은 품번으로 맞춘다 */
 path:['구매/수입','[수입] 수입관리','수입입고입력'],needs:['impbls'],
 note:'',
 fields:[
  F('blno','B/L No.','text',{req:1,mono:1}),
  F('vendor','수입처','text',{req:1}),
  F('indate','입고일','date',{req:1}),
  F('wh','입고창고','combo',{req:1,opts:['T본사'],def:'T본사'}),
  F('rate','환율','number',{ro:1,step:'any'})
 ],
 rowTitle:'필름',
 rowFields:[
  F('cname','품명','text'),
  F('ccode','품번','text',{req:1,mono:1}),
  F('cspec','규격','text'),
  F('unit','단위','text'),
  F('price','단가','number'),
  F('blqty','B/L 수량','number',{noErp:1}),
  F('qty','수량','number',{req:1,step:'any'})
 ],
 recTitle:function(r){return r.blno;},
 subt:function(r){return [r.vendor,r.indate,r.wh,(r.rows||[]).length+'줄'].filter(Boolean).join(' · ');}},

/* v78 구매 페이지 = 1~11단계 흐름 밖(수입 페이지와 같은 page 틀). 앞으로 원장 구매 입력이 여기에 들어온다. 지금은 구매단가등록 501868 하나 — 구매요청 이후는 아직 만들지 않았다.
   문서 하나 = 501868 표 한 줄. 같은 원장을 매입처마다 한 줄씩(문서 여러 개). 칸 = 입력작업자/화면별-요령.md 「구매단가등록 (501868)」 표 글자 그대로(잠긴 적용종료일은 저장 때 저절로라 없음), 별표도 화면 그대로(품번은 별표 없음 — 품번을 골라야 품명·단위가 채워진다). ro = 폼이 채우는 읽기 전용 칸, 양식 열 없음 */
{key:'purprices',n:'구매1',page:'구매',title:'구매단가등록',screen:'구매단가등록',
 path:['구매/수입','구매단가등록'],needs:['vendors','materials'],
 note:'',
 fields:[
  F('vendor','구매거래처','combo',{req:1,dl:'dl-purvendors',listOnly:1,valid:purVendorErr,badLab:'구매거래처 미등록',hint:'2 거래처등록에서 거래처종류 국내매입거래처·해외매입거래처로 등록이 끝난 거래처입니다.'}),
  F('name','품명','text',{req:1,ro:1,hint:'품번을 고르면 저절로 채워집니다.'}),
  F('code','품번','combo',{mono:1,dl:'dl-plates',listOnly:1,valid:purPlateErr,hint:PUR_HINT}),
  F('spec','규격','text',{ro:1}),
  F('unit','단위','text',{req:1,ro:1}),
  F('io','내외자구분','select',{req:1,opts:PUR_IOS,def:'내수',valid:optsErr('내외자구분',PUR_IOS),badLab:'내외자구분 확인'}),
  F('cur','통화','select',{req:1,opts:PURP_CURS,def:'KRW',valid:optsErr('통화',PURP_CURS),badLab:'통화 확인'}),
  F('price','단가','number',{req:1,step:'any',valid:impPosErr('단가'),badLab:'단가 확인'}),
  F('minqty','구매최소수량','number',{step:'any',valid:purNumErr('구매최소수량'),badLab:'구매최소수량 확인'}),
  F('stepqty','구매간격수량','number',{step:'any',valid:purNumErr('구매간격수량'),badLab:'구매간격수량 확인'}),
  F('from','적용시작일','date',{req:1}),
  F('memo','특이사항','text'),
  F('maker','제조사','text'),
  F('days','조달일수','number',{step:'any',valid:purNumErr('조달일수'),badLab:'조달일수 확인'})
 ],
 nameK:'code',dupLab:'구매거래처·품번·적용시작일',dupKey:purKey,saveCheck:purDup,fillDoc:purDoc,
 recTitle:function(r){return [r.vendor,r.name].filter(Boolean).join(' · ');},
 subt:function(r){return [r.code,[r.cur,r.price].join(' '),r.from].filter(Boolean).join(' · ');}},

/* v121 구매 단계 나눠 넣기(사장님 「요청 품의 발주 단계가 있는 폼을 각각 분리 통합 할 수 있는 형태로 해볼 수 있을가요?」).
   구매요청입력(erp_purreqs) → 입력 작업자가 영림원 요청까지 → 구매품의입력(erp_purapprs, 완료 요청 하나를 골라 구매거래처·단가) → 품의까지 → 구매발주입력(erp_purords, 완료 품의 하나를 골라) → 발주.
   한 번에(purchases)와 컬렉션이 달라 섞이지 않는다. 앞 문서 하나에 뒤 문서 하나(수입Payment 꼴). 앞 번호는 linkReqno·linkApprno 에 — reqno·apprno 는 그 문서가 영림원에 들어간 번호(ylwNoOf)라 이름을 나눴다 */
{key:'purreqs',n:'구매요',page:'구매',title:'구매요청입력',screen:'구매요청입력',
 path:['구매/수입','[구매] 구매·입고','구매요청입력'],needs:['vendors','materials'],
 note:'',
 fields:[
  F('reqdate','요청일','date',{req:1})
 ],
 rowTitle:'원장',
 rowFields:[
  F('ccode','품번','combo',{req:1,mono:1,dl:'dl-plates',listOnly:1,valid:purPlateErr,hint:PUR_HINT}),
  F('cname','품명','text',{auto:1}),
  F('cspec','규격','text',{auto:1}),
  F('unit','단위','text',{auto:1}),
  F('qty','요청수량','number',{req:1,step:'any',valid:purQtyErr('요청수량')}),
  F('duedate','납기요청일','date',{req:1}),
  F('wh','창고','combo',{req:1,opts:PUR_WHS,listOnly:1,valid:optsErr('창고',PUR_WHS)}),
  F('vendor','구매거래처','combo',{dl:'dl-purvendors',pvBy:'ccode',listOnly:1,valid:purVendorErr})   /* v262 목록 = 그 줄 품번의 구매단가등록 업체(vrPvOf) */
 ],
 nameK:'reqdate',dupLab:'요청일·품번·수량',dupKey:purReqKey,saveCheck:purreqSaveCheck,check:purreqCheck,checkLab:'원장 확인',fillDoc:purreqDoc,recNos:function(r){return [['요청번호',r.reqno]];},
 recTitle:function(r){var a=r.rows||[];return [r.reqdate,a.length?(a[0].cname||a[0].ccode)+(a.length>1?' 외 '+(a.length-1)+'줄':''):''].filter(Boolean).join(' · ');},
 subt:function(r){return uniq((r.rows||[]).map(function(x){return x.vendor;})).concat(r.vreq&&r.vreq.vendor?['거래처 요청 '+r.vreq.vendor]:[]).filter(Boolean).join(' · ');}},   /* v255 구매발주요청에서 온 것 = 「거래처 요청」 */

{key:'purapprs',n:'구매품',page:'구매',title:'구매품의입력',screen:'구매품의입력',noForm:1,
 xlCols:function(s){return [xlF(s,'linkReqno',{type:'combo',dl:'dl-openreqs'}),xlF(s,'apprdate'),xlF(s,'ccode'),xlF(s,'vendor'),xlF(s,'io'),xlF(s,'cur'),xlF(s,'price')];},   /* 앞 문서 = 구매요청. 한 요청번호 = 한 건 */
 path:['구매/수입','[구매] 구매·입고','구매품의입력'],needs:['purreqs','purprices'],
 note:'',
 fields:[
  F('linkReqno','요청번호','text',{req:1,mono:1}),
  F('reqdate','요청일','date',{req:1}),
  F('apprdate','품의일','date',{req:1})
 ],
 rowTitle:'원장',
 rowFields:[
  F('cname','품명','text'),
  F('ccode','품번','text',{req:1,mono:1}),
  F('cspec','규격','text'),
  F('unit','단위','text'),
  F('qty','요청수량','number',{req:1}),
  F('duedate','납기요청일','date',{req:1}),
  F('wh','창고','text',{req:1}),
  F('vendor','구매거래처','combo',{req:1,dl:'dl-purvendors',pvBy:'ccode',listOnly:1,valid:purVendorErr}),   /* v262 */
  F('io','내외자구분','select',{opts:PUR_IOS}),
  F('cur','통화','select',{opts:uniq(PUR_CURS.concat(IMP_CURS))}),
  F('price','단가','number',{req:1,step:'any',valid:impPosErr('단가')})
 ],
 recNos:function(r){return [['품의번호',r.apprno]];},
 recTitle:function(r){return [r.linkReqno,r.apprdate].filter(Boolean).join(' · ');},
 subt:function(r){return uniq((r.rows||[]).map(function(x){return x.vendor;})).concat([(r.rows||[]).length+'줄']).filter(Boolean).join(' · ');}},

{key:'purords',n:'구매발',page:'구매',title:'구매발주입력',screen:'구매발주입력',noForm:1,
 xlCols:function(s){return [xlF(s,'linkApprno',{type:'combo',dl:'dl-openapprs'}),xlF(s,'podate')];},   /* 앞 문서 = 구매품의. 한 품의번호 = 한 건 */
 path:['구매/수입','[구매] 구매·입고','구매발주입력'],needs:['purapprs'],
 note:'',
 fields:[
  F('linkApprno','품의번호','text',{req:1,mono:1}),
  F('linkReqno','요청번호','text',{mono:1}),
  F('apprdate','품의일','date'),
  F('podate','발주생성일','date',{req:1})
 ],
 rowTitle:'원장',
 rowFields:[
  F('cname','품명','text'),
  F('ccode','품번','text',{req:1,mono:1}),
  F('cspec','규격','text'),
  F('unit','단위','text'),
  F('qty','요청수량','number',{req:1}),
  F('duedate','납기요청일','date',{req:1}),
  F('wh','창고','text',{req:1}),
  F('vendor','구매거래처','text',{req:1}),
  F('io','내외자구분','text'),
  F('cur','통화','text'),
  F('price','단가','number',{req:1})
 ],
 recNos:function(r){return [['발주번호',(r.pos||[]).map(function(p){return [p.pono,p.vendor].filter(Boolean).join(' · ');}).join(', ')]];},
 recTitle:function(r){return [r.linkApprno,r.podate].filter(Boolean).join(' · ');},
 subt:function(r){return uniq((r.rows||[]).map(function(x){return x.vendor;})).concat([(r.rows||[]).length+'줄']).filter(Boolean).join(' · ');}},

/* v80 원장 구매(설계안/원장구매-폼.md). 구매 입력 한 번 = 요청 1건 = 품의 1건 → 매입처별 발주(저절로). 납품 입고 한 번 = 발주 하나의 납품 한 번(나눠 납품은 문서 여러 개). 범위는 입고까지 — 정산·세금계산서는 없다.
   칸 이름 = 입력작업자/화면별-요령.md 501563·501583 화면 글자. 저장 문서 = 설계안 6장. 양식 = 한 줄이 원장 줄 하나, 같은 요청일 줄은 한 건(v89). */
{key:'purchases',n:'구매2',page:'구매',title:'구매요청입력·구매품의입력·구매발주입력',screen:'구매요청입력',
 lead:'저장 한 번으로 영림원 구매요청입력 → 구매품의입력 → 구매발주입력 세 단계가 함께 입력됩니다.',   /* v114 사장님 「네 이 세단계가 한번에 입력된다는 것을 페이지에 명시해 주세요」 */
 path:['구매/수입','[구매] 구매·입고','구매요청입력'],needs:['vendors','materials'],
 note:'',
 fields:[
  F('reqdate','요청일','date',{req:1,hint:'품의일·발주일도 이 날짜로 들어갑니다.'})
 ],
 rowTitle:'원장',
 rowFields:[
  F('ccode','품번','combo',{req:1,mono:1,dl:'dl-plates',listOnly:1,valid:purPlateErr,hint:PUR_HINT}),
  F('cname','품명','text',{auto:1}),
  F('cspec','규격','text',{auto:1}),
  F('unit','단위','text',{auto:1}),
  F('qty','요청수량','number',{req:1,step:'any',valid:purQtyErr('요청수량')}),
  F('duedate','납기요청일','date',{req:1}),
  F('wh','창고','combo',{req:1,opts:PUR_WHS,listOnly:1,valid:optsErr('창고',PUR_WHS),hint:'원장이 들어갈 재단 업체 창고입니다.'}),
  F('vendor','구매거래처','combo',{req:1,dl:'dl-purvendors',pvBy:'ccode',listOnly:1,valid:purVendorErr,hint:'2 거래처등록에서 거래처종류 국내매입거래처·해외매입거래처로 등록이 끝난 거래처입니다.'}),   /* v262 */
  F('io','내외자구분','select',{opts:PUR_IOS}),   /* v119 구매단가에서 함께 채움, 고칠 수 있음 */
  F('cur','통화','select',{opts:uniq(PUR_CURS.concat(IMP_CURS))}),
  F('price','단가','number',{req:1,step:'any',valid:impPosErr('단가'),hint:'비워 두면 구매단가등록에 넣어 둔 단가가 들어갑니다. 적은 값은 그대로 둡니다.'})
 ],
 nameK:'reqdate',dupLab:'요청일·품번·구매거래처·수량·납기·창고·통화·단가',dupKey:purchKey,saveCheck:purchSaveCheck,check:purchCheck,checkLab:'원장 확인',fillDoc:purchDoc,recNos:purchNos,
 recTitle:function(r){var a=r.rows||[];return [r.reqdate,a.length?(a[0].cname||a[0].ccode)+(a.length>1?' 외 '+(a.length-1)+'줄':''):''].filter(Boolean).join(' · ');},
 subt:function(r){return uniq((r.rows||[]).map(function(x){return x.vendor;})).concat(r.stage?[r.stage+'까지 등록']:[]).filter(Boolean).join(' · ');}},

{key:'purdelvs',n:'구매3',page:'구매',title:'구매납품입력',screen:'구매납품입력',noForm:1,
 xlCols:function(s){return [xlF(s,'pono',{type:'combo',dl:'dl-openpos'}),xlF(s,'dlvdate'),xlF(s,'ccode'),xlF(s,'qty'),xlF(s,'wh',{type:'combo',opts:PUR_WHS})];},   /* 앞 문서 = 발주 */
 path:['구매/수입','[구매] 구매·입고','구매납품입력'],needs:['purchases','purords'],
 note:'',
 fields:[
  F('pono','발주번호','text',{req:1,mono:1}),
  F('vendor','구매거래처','text',{req:1}),
  F('dlvdate','납품일','date',{req:1})
 ],
 rowTitle:'원장',
 rowFields:[
  F('cname','품명','text'),
  F('ccode','품번','text',{req:1,mono:1}),
  F('cspec','규격','text'),
  F('unit','단위','text'),
  F('price','단가','number'),
  F('poqty','발주수량','number',{noErp:1}),
  F('qty','납품수량','number',{req:1,step:'any'}),
  F('wh','창고','text',{req:1})
 ],
 recNos:function(r){return [['납품번호',r.dlvno]];},
 recTitle:function(r){return r.pono;},
 subt:function(r){return [r.vendor,r.dlvdate,(r.rows||[]).length+'줄'].filter(Boolean).join(' · ');}},

/* v157 사장님 「납품시 발주수량 보다 초과된 납품완료가 되면 해당 발주대기 박스에 발주수정 버튼을 만들어 클릭시 영림원 발주수정 흐름에 맞게 등록되도록 하는 입력폼이 자동으로 생성되어 구매납품 입력시에 두 입력이 모두 적용되게 해줘」
   구매납품 카드(대기·오류)에서 납품수량이 남은 수량보다 많으면 「초과 N」·「발주수정」 → 이 탭이 그 발주로 채워져 열림(사장님이 확인·저장 = 대기).
   입력 작업자: 같은 발주 구매납품보다 먼저 구매발주입력 501576 에서 발주수량을 rows.qty 로 고쳐 저장(품의·요청은 안 고침, 영림원도 막지 않음 — c5c7ae1). 화면 칸 = 구매발주입력 글자. curqty = 폼 대조용(영림원 칸 아님). */
{key:'pomods',n:'구매수',page:'구매',title:'발주수정',screen:'구매발주입력',
 path:['구매/수입','[구매] 구매·입고','구매발주입력'],needs:['purchases','purords'],
 note:'',
 fields:[
  F('pono','발주번호','text',{req:1,mono:1}),
  F('vendor','구매거래처','text',{req:1})
 ],
 rowTitle:'원장',
 rowFields:[
  F('cname','품명','text'),
  F('ccode','품번','text',{req:1,mono:1}),
  F('cspec','규격','text'),
  F('unit','단위','text'),
  F('curqty','현재 발주수량','number',{noErp:1}),
  F('qty','발주수량','number',{req:1,step:'any',valid:purQtyErr('발주수량')})
 ],
 fillDoc:pomodDoc,
 recTitle:function(r){return r.pono;},
 subt:function(r){return [r.vendor,(r.rows||[]).map(function(x){return show(x.ccode)+' '+show(x.curqty)+' → '+show(x.qty);}).join(', ')].filter(Boolean).join(' · ');}},

/* v229 구매 정산(사장님 분배 방 「구매 정산부터」). 구매납품 완료 건을 골라 정산 대기를 만든다 — 입력 작업자가 영림원 구매입고정산처리 501596 저장 → 「전표처리」 → 매입세금계산서발행(구매) 527309.
   한 문서 = 구매납품 한 건(dlvId). 칸 이름 = 영림원 화면 글자(11-14 맥미니 Chrome 에서 조회만 하고 오른쪽 끝까지 확인):
   501596 표에서 고치는 칸 = 세금계산서일·지급예정일·증빙(코드도움)·지급방법(콤보) — 나머지(입고번호·입고단가·입고수량·창고 등)는 입고에서 저절로. 527309 표에서 고치는 칸 = 발행일·세금계산서종류.
   처음 값(임시 — 사장님이 정하면 바꿈) = 11-13 돈 처리 시험 값: 증빙 전자세금계산서(일반과세) · 지급방법 예금지급 · 세금계산서종류 세금계산서(일반) · 발행일 = 세금계산서일 · 지급예정일 비움(영림원이 채움). 전표정보 「적요」는 넣지 않음. 전자세금계산서 전송은 하지 않는다. */
{key:'purcalcs',n:'구매4',page:'구매',title:'구매입고정산처리·매입세금계산서발행(구매)',screen:'구매입고정산처리',noForm:1,
 xlCols:function(s){return [xlF(s,'dlvno',{type:'combo',dl:'dl-calcdlvs'}),xlF(s,'taxdate'),xlF(s,'evid',{type:'combo',opts:CALC_EVIDS}),xlF(s,'paytype',{type:'combo',opts:CALC_PAYS}),xlF(s,'paydate'),xlF(s,'billdate'),xlF(s,'billkind',{type:'combo',opts:CALC_KINDS})];},   /* 앞 문서 = 구매납품 */
 path:['구매/수입','[구매] 구매·입고','구매입고정산처리'],needs:['purdelvs'],
 note:'',
 fields:[
  F('dlvno','납품번호','text',{req:1,mono:1}),
  F('pono','발주번호','text',{mono:1}),
  F('vendor','구매거래처','text',{req:1}),
  F('dlvdate','납품일','date'),
  F('inno','입고번호','text',{mono:1}),
  F('taxdate','세금계산서일','date',{req:1}),
  F('paydate','지급예정일','date'),
  F('evid','증빙','combo',{req:1,opts:CALC_EVIDS}),
  F('paytype','지급방법','combo',{req:1,opts:CALC_PAYS}),
  F('billdate','발행일','date',{req:1}),
  F('billkind','세금계산서종류','combo',{req:1,opts:CALC_KINDS})
 ],
 rowTitle:'원장',
 rowFields:[
  F('cname','품명','text'),
  F('ccode','품번','text',{req:1,mono:1}),
  F('cspec','규격','text'),
  F('unit','단위','text'),
  F('price','입고단가','number'),
  F('qty','입고수량','number',{req:1}),
  F('wh','창고','text')
 ],
 recNos:function(r){return [['입고번호',r.inno],['전표번호',r.slipno],['매입세금계산서번호',r.taxno]];},
 moreCols:['erp_purcalcdocs'],   /* v232 영림원 서류(정산·전표·매입세금계산서) — 보기 단추를 누를 때만 읽음 */
 recTitle:function(r){return r.dlvno;},
 subt:function(r){return [r.vendor,r.taxdate,r.stage?r.stage+'까지 등록':''].filter(Boolean).join(' · ');}},

/* v81 생산 관리(설계안/생산외주-폼.md · 사장님 11-06 「질문은 그만, 쓰면서 고친다」). 1~11단계와 분리한 page.
   새 생산 한 건 = 생산계획 ~ 전 공정 외주발주(입력 작업자가 한꺼번에). 납품 입력 한 건 = 공정 하나의 납품 한 번(나눠 납품은 문서 여러 개).
   재공품 이동(erp_prodmoves)은 발주·납품과 떼어, 재공품을 보내는 날 카드 단추로 쌓는다. 정산은 뺐다. 명세서 번호·금액은 폼 기록만 — 영림원 칸 확인 전. */
{key:'prods',n:'생산1',page:'생산',title:'주간생산계획입력·외주발주입력',screen:'주간생산계획입력',noForm:1,
 xlCols:function(s){return [xlF(s,'itemNo',{listOnly:0}),xlF(s,'qty'),xlF(s,'dueDate')];},   /* 한 줄 = 한 건. 공정별 업체는 화면의 우선순위 1 이 처음 값 */
 path:['생산/외주','메뉴 검색: 주간생산계획입력(500498)'],needs:['itemmats','itemwcs','contracts'],
 note:'',
 fields:[
  F('kind','구분','text'),
  F('itemNo','품번','combo',{req:1,mono:1,dl:'dl-prods',listOnly:1,hint:'1~13단계 등록이 모두 끝난 제품·부속만 나옵니다.'}),
  F('itemName','품명','text'),
  F('qty','생산계획수량','number',{req:1,step:'any',valid:purQtyErr('생산계획수량')}),
  F('dueDate','생산계획완료일','date',{req:1})
 ],
 rowTitle:'공정',
 rowFields:[
  F('itemNo','품번','text',{req:1,mono:1}),
  F('itemName','품명','text'),
  F('qty','수량','number'),
  F('seq','공정순서','number'),
  F('proc','공정','text'),
  F('wc','외주거래처','text',{req:1}),
  F('wh','납품창고','text'),   /* v214 501617 줄 납품창고 = 다음 공정 업체 창고(prodWhSet) */
  F('wcFirst','우선순위 1 업체','text',{noErp:1}),
  F('workNo','작업지시번호','text',{noErp:1}),
  F('orderNo','외주발주번호','text',{noErp:1})
 ],
 recNos:function(r){return [['생산계획번호',r.planNo],['처리한 단계',r.stage],['완료일 고침',(r.dueLog||[]).map(function(x){return x.before+' → '+x.after;}).join(', ')]];},
 recTitle:function(r){return [r.itemNo,r.itemName].filter(Boolean).join(' · ');},
 subt:function(r){return [show(r.qty)+'개',r.dueDate,r.stage?r.stage+'까지 등록':''].filter(Boolean).join(' · ');}},

{key:'proddlvs',n:'생산2',page:'생산',title:'외주납품입력·자재출고입력',screen:'외주납품입력',noForm:1,
 xlCols:function(s){return [xlF(s,'planNo',{type:'combo',dl:'dl-prodplans'}),xlF(s,'itemNo'),xlF(s,'dlvDate'),xlF(s,'stmtNo'),xlF(s,'stmtAmt')];},   /* v171 한 줄 = 한 생산(전 공정 납품 간주). 생산계획번호가 없으면 품번으로 찾는다 */
 alsoList:'prodmoves',alsoTitle:'자재출고입력',
 path:['생산/외주','메뉴 검색: 외주발주조회(501610) → 외주납품입력(501613) · 자재출고요청현황(500938) → 자재출고입력(500940)'],needs:['prods'],
 note:'',
 fields:[
  F('planNo','생산계획번호','text',{mono:1,noErp:1}),
  F('itemNo','품번','text',{mono:1}),
  F('itemName','품명','text',{noErp:1}),
  F('dlvDate','외주납품일','date',{req:1}),
  F('stmtNo','명세서 번호','text',{noErp:1,hint:'업체 명세서 번호. 폼에 기록만 합니다.'}),
  F('stmtAmt','명세서 금액','number',{noErp:1,step:'any',valid:impPosErr('명세서 금액'),hint:'폼에 기록만 합니다.'})
 ],
 rowTitle:'공정',
 rowFields:[
  F('itemNo','품번','text',{mono:1}),
  F('itemName','품명','text'),
  F('seq','공정순서','number'),
  F('proc','공정','text'),
  F('wc','외주거래처','text'),
  F('workNo','작업지시번호','text',{noErp:1}),
  F('orderNo','외주발주번호','text',{noErp:1}),
  F('dlvQty','납품수량','number'),
  F('dlvNo','외주납품번호','text',{noErp:1}),
  F('outNo','출고번호','text',{noErp:1})
 ],
 recNos:function(r){return [['외주납품번호',r.dlvNo],['입고번호',r.inNo],['재고 대조',r.stock]];},
 recTitle:function(r){   /* v174 공정 문서(머리 proc) = 생산 품번 · 공정 · v171 전 공정 문서 = 품번 · 품명 · 옛 문서 = 품번 · 공정 */
   return r.all&&r.proc?[r.itemNo,r.proc].filter(Boolean).join(' · '):r.all?[r.itemNo,r.itemName].filter(Boolean).join(' · '):[r.itemNo,r.proc].filter(Boolean).join(' · ');},
 subt:function(r){var rs=r.rows||[];
   return r.all&&r.proc?[r.wc,r.dlvDate,rs.length===1?rs[0].itemNo+' '+show(rs[0].dlvQty)+'개':rs.length+'줄',r.planNo?'생산계획 '+r.planNo:''].filter(Boolean).join(' · '):r.all?[r.planNo?'생산계획 '+r.planNo:'',r.dlvDate,'공정 '+rs.length+'줄'].filter(Boolean).join(' · '):[r.wc,r.dlvDate,show(r.dlvQty)+'개'].filter(Boolean).join(' · ');}},

{key:'prodmoves',n:'생산3',page:'생산',hidden:1,shownIn:'proddlvs',title:'자재출고입력',screen:'자재출고입력',noForm:1,
 path:['생산/외주','메뉴 검색: 자재출고요청현황(500938) → 자재출고입력(500940)'],needs:['proddlvs'],
 note:'',
 fields:[
  F('kind','구분','text'),
  F('wipNo','품번','text',{req:1,mono:1}),
  F('fromWc','출고창고','text',{req:1}),
  F('toWc','입고창고','text',{req:1}),
  F('qty','금회출고수량','number',{req:1})
 ],
 recNos:function(r){return [['출고번호',r.outNo],['재고 대조',r.stock]];},
 recTitle:function(r){return r.wipNo;},
 subt:function(r){return [r.fromWc+' → '+r.toWc,show(r.qty)+'개'].filter(Boolean).join(' · ');}},

/* v235 세트구성품등록(502184, 물류 › [물류] 기본정보) — 판매 묶음(온라인 1개 = 제품 A+B). 칸 이름 = 보관/화면별-요령/세트품목-화면.md(11-14 화면) 글자 그대로.
   세트구성품번 = 벤더피아 단품코드(= 영림원 품번, 11-14 사장님 결정). 「벤더피아에서 불러오기」 = 납품내역_상품목록(단품 2개 이상) → 세트품명·세트품번·구성 단품·수량.
   ⚠ 임시(SET_TEMP): 세트품번 = 벤더피아 상품코드 · 단가 비율 처음 값 = 구성품수량 · 구성품단위 처음 값 EA · 세트품의 품목등록(품목자산분류 세트품) 연결 없음 */
{key:'setitems',n:'물류1',page:'물류',title:'세트구성품등록',screen:'세트구성품등록',
 path:['물류','[물류] 기본정보','세트구성품등록'],needs:[],
 note:'',
 fields:[
  F('pname','세트품명','text',{req:1}),
  F('pcode','세트품번','text',{req:1,mono:1}),
  F('pspec','세트품규격','text'),
  F('unit','기준단위','text',{def:'EA',alias:['판매단위']}),
  F('autoin','판매출고시세트자동입고','check',{def:true})
 ],
 rowTitle:'세트구성품정보',
 rowFields:[
  F('cname','세트구성품명','text',{req:1}),
  F('ccode','세트구성품번','text',{mono:1}),
  F('cspec','세트구성품규격','text'),
  F('cunit','구성품단위','text',{req:1,def:'EA'}),
  F('qty','구성품수량','number',{req:1,step:'any'}),
  F('ratio','단가 비율','number',{step:'any'}),
  F('wh','기본창고','text')
 ],
 nameK:'pcode',dupLab:'세트품번',dupKey:function(v){return vpKey(v.pcode);},saveCheck:setDup,
 recTitle:function(r){return r.pname||r.pcode;},
 subt:function(r){return [r.pcode,(r.rows||[]).map(function(x){return (x.ccode||x.cname)+(Number(x.qty)>1?' ×'+x.qty:'');}).join(' + ')].filter(Boolean).join(' · ');}}
];
var BYKEY={};STEPS.forEach(function(s){BYKEY[s.key]=s;});

/* ---------- machine-readable ERP route, embedded in every saved record ---------- */
var PAGE_NAMES={'수입':'구매/수입 · [수입] 수입관리','구매':'구매/수입 · [구매] 구매·입고','생산':'생산/외주','물류':'물류 · [물류] 기본정보'};   /* v235 물류 = 세트구성품등록 */   /* v99 페이지 입구 = 영림원 메뉴그룹·프로세스 글자 그대로. page 값(수입·구매·생산)은 코드 안 구분자라 그대로 */
var ROUTES={
 depts:{method:'화면 입력(그리드 행)',how:['기본 > [기본] 사업정보 및 조직화에서 부서등록(2720412)을 엽니다(메뉴 검색 「부서」). 「조회」(부서사용기간 오늘~ · 사용여부 사용)로 지금 부서를 봅니다.','조회 표에 같은 부서명이 이미 있으면 새로 만들지 않고 agentNote에 적습니다.','표의 첫 빈 행(A 표시) 부서명 칸부터 fieldMap 항목을 넣습니다(입력작업자/스크립트/부서등록-채우기.js). 코스트센터·현재사용여부는 회색(영림원이 채움).','저장 전 모든 칸 대조 → 저장 → 조회로 다시 대조.'],unverified:['저장 동작(11-24 화면만 봄 — 저장 시험 안 함)','지방세사업장 코드도움 목록','같은 부서명을 영림원이 막는지']},
 vendors:{method:'화면 입력(건별)',requiredIf:{bizno:'kinds에 외주가공거래처·국내매입거래처·국내매출거래처가 하나라도 있을 때 (숫자 10자리, 000-00-00000 꼴로 저장)'},how:['기본 > [기본] 거래처정보 화면에서 거래처 아이콘을 눌러 거래처등록을 엽니다.','조회로 같은 거래처명이 이미 있는지 확인합니다. 있으면 오류로 두고 사용자에게 알립니다.','신규를 누르고 상호, 거래처명 등 fieldMap 항목을 입력합니다.','우측 거래처종류 표에서 kinds에 있는 종류의 선택 칸에 체크합니다.','세무정보 영역에 사업자번호 등을 입력하고 저장합니다.'],unverified:['거래처종류 표의 아래쪽 항목','저장 동작과 필수 검증']},
 warehouses:{method:'화면 입력(그리드 행)',how:['물류 > [물류] 기본정보 맵의 창고에서 창고 아이콘을 눌러 창고등록(501081)을 엽니다. 열면 사업단위 본사로 저절로 조회됩니다.','조회 표에 같은 창고명이 이미 있으면 새로 만들지 않고 agentNote에 적습니다. 같은 외주거래처의 창고가 이미 있으면 영림원이 「중복된 외주거래처 …이(가) 입력되었습니다.」로 막습니다 — 넣지 말고 오류.','cust 외주거래처는 영림원 거래처에 있어야 합니다(코드도움). 없으면 넣지 말고 오류 + agentNote.','표의 첫 빈 행(A 표시) 창고명 칸부터 fieldMap 항목을 넣습니다(입력작업자/스크립트/창고등록-채우기.js). 외주거래처를 넣으면 창고구분이 저절로 생산외주창고가 됩니다 — 문서 type 과 같은지 봅니다.','저장 전 모든 칸 대조 → 저장 → 조회로 다시 대조(ylw.wh.verify).'],unverified:['창고그룹·현장부서·위탁거래처·담당자 칸에 값을 넣어 저장(지금 영림원 창고 6곳은 위탁거래처 1곳 말고 모두 빈칸)','사용안함을 켠 창고가 조회(사용여부 빈칸)에 나오는지']},
 workcenters:{method:'화면 입력(그리드 행)',how:['생산/외주 > [생산] 기본정보 맵에서 워크센터 아이콘을 눌러 워크센터등록을 엽니다.','사업단위를 확인하고 조회로 기존 워크센터를 불러옵니다. 같은 이름이 있으면 새로 만들지 않고 agentNote에 적습니다.','그리드의 첫 빈 행(A 표시)에 fieldMap 항목을 열 제목에 맞춰 입력합니다. 워크센터구분이 사외외주이면 외주거래처에 2단계 거래처등록의 거래처를 선택합니다.','저장하고 조회로 확인합니다.'],requiredIf:{vendor:'kind가 사외외주일 때'},unverified:['저장 동작']},
 classes:{method:'화면 입력(대·중·소분류 시트)',note:'한 문서 = 대분류(big) > 중분류(mid) > 소분류(name) 한 줄. 같은 소분류 이름이 여러 중분류 밑에 있을 수 있다(폼 v26, 예 T리빙룸 > T수납장 > T올화이트 · T리빙룸 > T서랍장 > T올화이트). kind = 품목구분(제상품 | 자재). use = 사용여부(이 줄에서 새로 만드는 대·중·소 모두). 같은 big·mid 가 여러 문서에 나온다 — 영림원에 이미 있으면 다시 만들지 않는다. 코드(대 2003xxx · 중 2002xxx · 소 2001xxx)는 영림원이 저장 때 붙인다(완료 문서 ylwCode 「대/중/소」). 순서(기본 0)·비고는 새로 넣을 때 폼에 없다 — 비워 둔다. 수정(폼 v40)에서만 sort(순서)·memo(비고)가 생길 수 있다 — 소분류 줄의 값.',
  how:['넣는 요령은 입력작업자/화면별-요령.md 「품목대중소분류정의 (502365)」 절을 따릅니다.','품목구분 라디오에서 kind(제상품/자재)를 고르고 조회합니다.','왼쪽 대분류 표에 big이 없으면 빈 줄에 분류명을 넣고 사용여부(use)를 맞춰 저장합니다.','그 대분류 행 번호를 더블클릭해 가운데 중분류 표를 열고, mid가 없으면 넣고 사용여부를 맞춰 저장합니다.','중분류 행 번호를 더블클릭해 오른쪽 소분류 표에 name을 넣고 사용여부를 맞춰 저장합니다. 새 줄의 사용여부는 꺼진 채 나오니 use가 true면 꼭 켭니다(안 켜면 품목·자재등록에서 못 고름).','저장 전에 모든 칸을 문서 값과 대조하고, 저장 뒤 조회·더블클릭으로 다시 대조합니다.',
   '(수정, 폼 v40) status 수정대기 문서: 새 줄을 만들지 않습니다. 같은 단계에서는 대기 문서보다 수정대기를 먼저 처리합니다(대기 문서가 이미 새 대·중분류 이름을 쓰고 있을 수 있음). 품목구분 kind 라디오 → 조회 → ylwCode 「대/중/소」 코드로 대분류 줄을 찾아 더블클릭 → 중분류 줄 더블클릭 → 소분류 줄(ylwCode 가 없으면 edit.before 이름 경로로 찾음).',
   '(수정) 화면 이름·사용여부가 edit.before 와 같은지 먼저 봅니다. 다르면 고치지 말고 오류 + agentNote 에 영림원 값.',
   '(수정) edit.changed 칸만 고칩니다: big = 대분류 표 그 줄 분류명, mid = 중분류 표 그 줄 분류명, name = 소분류 표 분류명, sort = 소분류 줄 순서, use = 소분류 줄 사용여부, memo = 소분류 줄 비고. 표마다 고친 뒤 저장합니다. 저장 전 그 표 모든 줄을 대조(바뀐 칸이 그것 하나인지), 저장 뒤 조회·더블클릭으로 코드가 그대로이고 이름이 after 와 같은지 대조합니다.',
   '(수정) 끝나면 status 완료 · agentNote 「영림원 수정함(MM-DD): 대분류 …」 · edit null · editLog 끝에 {at, kind:「완료」, changed, before, after, note}. edit.tree 의 따라 바뀐 문서는 손대지 않습니다.',
   '(수정) 확인 못 함: 영림원에서 이미 있는 분류명을 고쳐 저장할 수 있는지 · 대·중분류 이름을 고치면 이어 붙인 하위 이름(예 리빙룸_수납장)도 따라 바뀌는지 — 처음 할 때 화면으로 보고 화면별-요령.md 에 적습니다.'],
  unverified:['같은 이름 분류를 두 번 만들 수 있는지(특히 같은 소분류 이름을 다른 중분류 밑에)','분류명 길이 제한','(수정) 이미 있는 분류명을 고쳐 저장할 수 있는지','(수정) 대·중분류 이름을 고치면 이어 붙인 하위 이름이 따라 바뀌는지']},
 items:{method:'화면 입력(건별)',how:['small 은 「대분류 > 중분류 > 소분류」 경로(폼 v26 — 같은 소분류 이름이 여러 중분류에 있어서). 코드도움에서는 소분류 이름으로 찾고 중·대분류가 경로와 같은 줄을 고릅니다.','small 품목소분류가 영림원 품목대중소분류정의(제상품)에 있어야 합니다. 같은 이름의 erp_classes 문서가 대기·오류면 넣지 말고 오류로 두고 agentNote에 적습니다.','기본 > [기본] 품목정보 맵에서 품목등록을 엽니다.','조회로 같은 품번이 이미 있는지 확인합니다. 있으면 새로 만들지 않고 agentNote에 적습니다.','신규를 누르고 품명, 품번 등 fieldMap 항목을 입력합니다. 빨간 글씨 항목이 필수입니다. 기준단위·품목소분류는 코드도움(돋보기)으로 고릅니다. 품목소분류를 고르면 품목중분류·대분류가 저절로 채워집니다.','fieldMap 에 없는 칸(관리부서·관리자·부가세·판매단가 표)은 영림원 기본값 그대로 둡니다.','저장 전에 모든 칸을 문서 값과 대조하고, 저장 뒤 품목조회에서 다시 대조합니다. 화면 요령은 입력작업자/화면별-요령.md 「품목등록 (500215) · 자재등록 (500251)」.','(수정, 폼 v34) status 수정대기 문서: 품목등록에서 신규를 누르지 않습니다. 조회 조건 품번에 code를 넣고 조회해 그 품목을 불러옵니다(품번이 없으면 오류). 화면 값이 edit.before와 같은지 먼저 봅니다.','(수정) edit.changed 칸만 edit.after 값으로 고칩니다(품명 = name, 규격 = spec 등 fieldMap 대응). 다른 칸·판매단가 표는 손대지 않습니다. 저장 전에 모든 칸을 문서 값과 대조하고 저장, 품목조회에서 다시 대조합니다.','(수정) 기존 품목을 고쳐 저장할 수 있는지(저장 단추로 바로 되는지, 확인 창 문구)는 아직 실제로 해 보지 않았습니다 — 확인 못 함. 처음 할 때 사장님께 먼저 여쭙고 화면별-요령.md에 적습니다.'],unverified:['저장 동작','판매단가 표를 비워 두고 저장되는지']},
 materials:{method:'화면 입력(건별)',note:'재공품(폼 v65): asset 재공품 문서는 폼 7단계 상품검색 표에서 공정 2개 이상 품목의 중간 공정마다 하나씩 쌓입니다. 폼 칸 외에 wipOf(제품번호)·wipSeq(공정순서)·wipProc(공정)가 있습니다. 자재번호 = wipOf_wipSeq, 자재명 = 부속 이름_공정명. 이 값들이 500299 공정품을 잇는 열쇠이고, 영림원 칸에 넣는 값이 아닙니다. 시험 건 T-al-p01_1(폼 v65 전)은 wip 칸이 없으며 자재번호가 같은 규칙입니다.',how:['small 은 「대분류 > 중분류 > 소분류」 경로(폼 v26). 코드도움에서는 소분류 이름으로 찾고 중·대분류가 경로와 같은 줄을 고릅니다.','small 자재소분류가 영림원 품목대중소분류정의(자재)에 있어야 합니다. 같은 이름의 erp_classes 문서가 대기·오류면 넣지 말고 오류로 두고 agentNote에 적습니다.','기본 > [기본] 품목정보 맵에서 자재등록을 엽니다.','조회로 같은 자재번호가 이미 있는지 확인합니다. 있으면 새로 만들지 않고 agentNote에 적습니다.','신규를 누르고 자재명, 자재번호 등 fieldMap 항목을 입력합니다. 기준단위·자재소분류는 코드도움(돋보기)으로 고릅니다. 자재소분류를 고르면 자재중분류·대분류가 저절로 채워집니다.','fieldMap 에 없는 칸(대표자재·오른쪽 구매정보·구매단가 표)은 비우거나 기본값 그대로 둡니다.','저장 전에 모든 칸을 문서 값과 대조하고, 저장 뒤 자재조회에서 다시 대조합니다. 화면 요령은 입력작업자/화면별-요령.md 「품목등록 (500215) · 자재등록 (500251)」.','(수정, 폼 v92) status 수정대기 문서: 자재등록(500251)에서 신규를 누르지 않습니다. 조회 조건 자재번호에 code를 넣고 조회해 그 자재를 불러옵니다(자재번호가 없으면 오류). 화면 값이 edit.before와 같은지 먼저 봅니다.','(수정) edit.changed 칸만 edit.after 값으로 고칩니다(내외자구분 = io 등 fieldMap 대응). 다른 칸·구매정보·구매단가 표는 손대지 않습니다. 저장 전에 모든 칸을 문서 값과 대조하고 저장, 자재조회에서 다시 대조합니다.','(수정, 폼 v96) 자재번호도 바뀔 수 있습니다. edit.changed 에 code 가 있으면 조회는 edit.before.code 로, 없으면 edit.after.code 로, ylwCode 가 있으면 그 자재코드로 같은 자재인지 봅니다. edit.ref = 따라 바뀐 문서 목록(docs)과 합친 불러온 문서(merged). 따라 바뀐 문서는 폼이 이미 고쳤으니 손대지 않습니다.','(수정, 폼 v96) 영림원 값이 이미 edit.after 와 같으면 저장하지 않고 대조만 한 뒤 완료로 둡니다(agentNote 「영림원 이미 같음(MM-DD): 대조만」). 불러온 문서를 작업자가 지우지 않습니다 — 합치기는 사장님이 폼에서 수정 저장을 누를 때만 일어납니다. 입력작업자/AGENTS.md 3-3-자재.','(수정) 수정 첫 건은 화면을 보며 한 칸씩 넣고 입력작업자/화면별-요령.md에 적습니다. 저장 뒤 내외자구분을 고칠 수 있는지 시험 전입니다. 안 되면 고치지 말고 오류 + agentNote(화면 문구 그대로). 입력작업자/AGENTS.md 3-3-자재.'],unverified:['저장 동작','구매단가 표를 비워 두고 저장되는지','(수정) 이미 저장된 자재의 내외자구분을 고쳐 저장할 수 있는지 — 시험 전']},
 processes:{method:'화면 입력(그리드 행)',note:'폼 v20부터 공정은 8단계 「공정등록·공정흐름유형등록」 화면에서 흐름을 저장할 때 목록에 없는 공정이 name·memo·inspect(false)로 함께 쌓인다.',how:['생산/외주 > [생산] 기본정보 맵의 공정관리에서 공정 아이콘을 눌러 공정등록을 엽니다.','조회로 기존 공정을 확인합니다. 같은 공정명이 있으면 새로 만들지 않고 agentNote에 적습니다.','빈 행에 공정명, 특이사항, 공정검사여부를 입력하고 저장합니다.'],unverified:['저장 동작']},
 flows:{method:'화면 입력(머리 행 + 상세 행)',how:['rows의 proc 공정이 모두 영림원 공정등록에 있어야 합니다. 같은 화면에서 함께 쌓인 erp_processes 대기 문서를 먼저 넣습니다(order 가 processes → flows). 없으면 오류로 두고 agentNote에 적습니다.','생산/외주 > [생산] 기본정보 맵의 공정관리에서 공정흐름유형 아이콘을 눌러 공정흐름유형등록을 엽니다.','조회로 같은 공정흐름유형이 이미 있는지 확인합니다. 있으면 새로 만들지 않고 agentNote에 적습니다.','왼쪽 표의 빈 행 공정흐름유형 칸에 name, 특이사항 칸에 memo를 넣고 저장합니다. 새 유형은 저장해야 오른쪽 상세 행이 생깁니다.','저장한 행의 행 번호를 더블클릭해 오른쪽 상세를 엽니다(한 번 누르면 안 열림).','상세 빈 행의 공정순서 칸을 누르고 rows 한 개마다 공정순서(seq), 공정(proc, 공정명), 후속공정순서(next)를 탭으로 이어 붙여 넣습니다. 공정은 이름으로 코드가 잡힙니다.','last가 true인 줄(마지막 줄)은 최종공정여부 체크를 켭니다. 공정검사여부는 회색이라 넣지 않습니다(공정등록 값 표시).','저장 전에 모든 줄·칸을 문서 값과 대조하고 저장한 뒤, 조회 후 행 번호를 더블클릭해 다시 대조합니다.','수정(폼 v53): status 수정대기 = 영림원에 이름만 있고 상세가 0줄인 흐름에 공정을 채우라는 요청입니다. edit.changed는 rows뿐이고 name은 바뀌지 않습니다. 왼쪽에 새로 만들지 않고, 같은 name 행을 더블클릭해 상세가 비어 있는지 본 뒤(이미 줄이 있으면 고치지 말고 오류) rows를 위와 같이 넣습니다.'],
  rowsNote:'name은 rows의 proc를 「-」로 이은 것(폼 v22, 예: T재단-T엣지-T보링). seq·next·last는 폼이 고른 순서로 채운다: seq 1,2,3… · next = 다음 seq, 마지막 줄은 자기 seq · 마지막 줄만 last true. 같은 공정이 두 번 나와도 된다(11-01 저장 시험 T중복시험).',
  unverified:['공정순서가 겹칠 때의 오류 문구(시험 안 함)','병렬공정(후속공정순서를 같게) — 폼은 일렬 흐름만 만든다']},
 boms:{method:'엑셀 업로드',how:['생산/외주 > [생산] 기본정보 맵의 BOM관리에서 BOM업로드(BOM등록업로드 500302)를 엽니다.','대기 문서로 영림원 양식 파일을 만듭니다: 입력작업자/스크립트/BOM업로드-엑셀만들기.py. 꼴(폼 v47, 11-03 영림원 양식다운로드로 확인) = 시트 BOM일괄업로드 · 1행 영어 칸 코드(ItemName·ItemNo… 영림원이 이것으로 열을 찾음) · 2행 한글 칸 이름 · 3행부터 rows 한 개 = 한 행(모품목 칸을 줄마다 되풀이) · A열 IDX_NO 순번 1부터 · 차수는 글자 00.','파일선택으로 그 파일을 고르고(화면 엑셀시트명 BOM일괄업로드 그대로) 데이터가져오기 → 표에 줄 수가 rows 합과 같은지, 모품목·하위품목이 잡혔는지 확인하고, 하위유무를 맞춘 뒤 저장합니다.','BOM등록(500145)에서 모품목마다 결과를 확인합니다.','수정대기 BOM(폼 v58 엣지필름 줄 추가): edit.added 줄만 영림원에 더합니다. 이미 있는 줄은 건드리지 않습니다. 넣는 길은 아직 화면으로 확인하지 않았습니다 — 입력작업자/AGENTS.md 3-4-엣지 를 먼저 합니다.'],
  note:'영림원 양식에는 하위유무(HaveChild) 칸이 없습니다(끝에 붙여도 안 읽힘) — 데이터가져오기 뒤 rows.hasSub 가 참인 줄은 표에서 하위유무를 켭니다(입력작업자 ylw.bomUp.subFix). 공정·투입단위 코드는 올린 직후 0 이고 저장 때 영림원이 이름으로 채웁니다(11-03 18건). rows.grain(결방향)은 폼 계산용이라 영림원에 보내지 않습니다(폼 양식 맨 끝 FormGrain 열은 영림원이 읽지 않음).',
  unverified:['(폼 v97 엣지필름 바꾸기) 500145·500299 에서 저장된 필름 줄의 품번을 고쳐 저장할 수 있는지 · 어느 화면을 먼저 저장해야 하는지 · 생산진행이 있는 품목을 고칠 수 있는지 — 입력작업자/AGENTS.md 3-4-필름','품목이 미등록일 때의 오류 동작','(폼 v58) 이미 등록된 BOM 에 줄을 더하는 길 — BOM등록(500145)에서 행 추가·저장, 또는 BOM등록업로드에 같은 모품목 줄만 올리기. 도움말은 「등록한 데이터는 변경할 수 없고 … [BOM등록]에서 변경」','(폼 v58) 500145 는 상위품목에 공정 칸 하나이고 하위 표에 공정 칸이 없다 — 한 BOM 에 T재단 줄과 T엣지 줄을 함께 둘 수 있는지, T엣지 공정이 어디에 남는지']},
 itemflows:{method:'화면 입력(그리드 행)',note:'한 문서 = 품목 하나 + 공정흐름 하나 = 영림원 표 한 줄(폼 v48). 한 품목에 흐름이 여러 개면 문서도 여러 개. 영림원 화면에 일괄업로드·양식다운로드가 없다(11-04 확인, 표 오른쪽 클릭은 엑셀로 내보내기만). 기본·대표·우선순위·적용일 칸이 없다. 어느 흐름을 쓸지는 제품별공정별소요자재의 공정차수로 나뉘는 것으로 보인다(도움말) — 이 화면에서 고르는 칸은 없다.',how:['code 품목(6단계)과 flow 공정흐름유형(8단계)이 영림원에 있어야 합니다. 없으면 오류로 두고 agentNote에 적습니다.','메뉴 검색 또는 Home.OpenPageSeq(500272)로 품목별공정흐름유형등록을 엽니다(생산/외주 > [생산] 기본정보, 도입 > STEP2 생산/원가 초기설정에도 있음).','품번 조회로 같은 품번 + 같은 공정흐름유형 줄이 이미 있는지 확인합니다. 있으면 새로 만들지 않고 agentNote에 적습니다(도움말: 같은 품목에 같은 흐름은 중복 등록 안 됨).','표의 빈 행 품명·공정흐름유형을 코드도움으로 고릅니다. 품번·규격은 품명을 고르면 잡히는지 확인합니다(코드는 시트 ItemSeq·ProcTypeSeq).','저장 전에 모든 줄의 모든 칸을 문서 값과 대조하고, 저장 뒤 조회로 다시 대조합니다.','(수정, 폼 v48) status 수정대기 문서: 새 줄을 만들지 않습니다. 품번으로 조회해 공정흐름유형이 edit.before.flow 인 줄을 찾고, 그 줄 공정흐름유형만 edit.after.flow 로 바꿔 저장합니다. 끝나면 protocol 의 수정 규칙대로 status 완료·edit null·editLog 를 적습니다.'],unverified:['표에 붙여넣기로 넣을 수 있는지(코드도움이 잡히는지) — 처음 넣을 때 화면별-요령.md 에 적습니다','저장 동작과 중복일 때 오류 문구','(수정) 이미 저장된 줄의 공정흐름유형을 바꿔 저장할 수 있는지(시트에 ProcTypeSeqOLD 칸이 있음)','자재(erp_materials)도 품명 코드도움에 나오는지 — 폼은 6단계 품목등록만 고릅니다']},
 itemmats:{method:'일괄등록 + 화면 확인',note:'한 문서 = 품목 하나 + 공정차수 하나(폼 v57). 공정차수는 MBOM 개정 차수로 이 등록에서 생기고, 제품별공정별워크센터등록(500865)·외주계약의 공정은 여기서 나온다. 폼 칸(name·code·spec·rev·bomRev·flow) 외에 폼이 앞 단계에서 만든 procs(공정 표: seq 공정순서·proc 공정·next 후속공정순서·last 최종공정여부)와 mats(소요자재 표: proc 투입공정·order 표시순서·cname 자재명·ccode 자재번호·cspec 규격·inunit 투입단위·qn 소요량(분자)·qd 소요량(분모)·supply 조달구분·srev 반제품공정차수)가 있다. 폼 v77: mats 는 BOM 줄 그대로이고, 앞 공정 재공품 줄은 wips 에 따로 있다(mats 칸에 pseq 투입 공정순서·wipSeq 앞 공정순서·wipProc 앞 공정을 더한 꼴. 공정이 하나인 품목·제품은 없음). 사람이 고친 값이 아니라 대조 기준이다. 저장 순서는 부속 → 제품(제품 소요자재의 반제품공정차수가 부속 공정차수를 가리킴). 기존 자료 예: 제품 A1-aw12a = 공정 조립 1줄·진아산업·분·1, 공정품 = 자기 자신, 소요자재 = 부속 14줄(제작·반제품·반제품공정차수 00·Loss 0). 기존 552품목은 공정이 품목마다 1개라 공정 여러 개짜리 예가 없다.',
  how:['code 품목·BOM·품목별 공정흐름이 영림원에 있어야 합니다. 없으면 오류로 두고 agentNote에 적습니다.',
   '제품별공정별소요자재일괄등록을 엽니다(Home.OpenPageSeq(525162)). 사업단위 본사, 제품번호를 넣고 조회합니다. ⚠ 조건 없이 스크립트로 조회했을 때 0줄이었습니다(11-04) — 제품번호를 넣고 화면 「조회」를 누릅니다.',
   '「일괄등록」 탭 표에 그 품번이 없으면 N건의 BOM차수 또는 N건의 공정차수로 이미 처리된 품목입니다(도움말) — 오류로 두고 agentNote에 적습니다. 등록여부가 켜져 있으면 이미 있으니 새로 넣지 말고 500299에서 대조만 합니다.',
   '⚠ 처음 한 번은 공정이 하나인 부속 1건(T-al-p11)만 선택해 「일괄등록」을 누르고, 500299를 조회해 공정·소요자재가 어떻게 들어갔는지 화면별-요령.md 에 적은 뒤 사장님께 보고하고 나머지를 진행합니다. 일괄등록이 공정을 어디서 가져오는지는 아직 저장 시험 전입니다.',
   '그 뒤 부속부터 제품 순서로(createdAt 순서) 처리합니다. 「일괄등록」 탭에서 선택 칸을 켜고 「일괄등록」을 누릅니다.',
   '확인: Home.OpenPageSeq(500299), 제품번호 → 공정차수 rev. 공정 표 SS1이 procs와, 소요자재 표 SS2가 mats와 줄마다 같은지 봅니다(공정순서·공정·후속공정순서 / 투입공정·자재번호·투입단위·소요량 분자·분모·조달구분·반제품공정차수).',
   '공정 표가 procs보다 모자라면(일괄등록이 BOM 공정만 넣는 경우 — 부속 BOM 공정은 T재단뿐이고 흐름은 T재단-T엣지-T보링일 수 있음) 500299에서 모자란 공정 줄을 procs 대로 넣습니다. 워크센터는 필수 칸이므로 erp_itemwcs 의 같은 code·proc·rank 1 문서의 wc, 시간단위 분, 표준작업시간 1 을 씁니다. 그 문서가 없으면 멈추고 오류 + agentNote 「12단계 워크센터 먼저」로 둡니다.',
   '⚠ 500299의 「BOM에서 가져오기」는 「기존에 등록된 자료는 삭제됩니다. 삭제하시겠습니까?」 확인창을 띄웁니다(등록 안 된 품목에서도, 11-04). 브라우저 확인창이라 탭이 멈춥니다. 사장님 허락 없이 누르지 않습니다.',
   '(재공품 줄, 폼 v77) 일괄등록은 BOM 줄만 넣습니다. wips 줄은 500299에서 따로 넣습니다. 그 줄 재공품 erp_materials(code = ccode)가 완료가 아니면 넣지 말고 대기로 두고 agentNote 「재공품 완료 먼저」. 소요자재전체보기를 켜서 ccode 가 이미 있는지 봅니다(있으면 넣지 않고 칸만 대조, T-al-p01 은 T-al-p01_1 이 이미 있음). 없으면 소요자재전체보기를 끄고 투입공정 proc 공정 줄을 고른 뒤 새 줄: 품번 ccode · 투입공정 proc · 표시순서 order · 소요량 qn/qd. 조달구분 제작·품목자산분류 재공품은 저절로 들어옵니다(11-06 T-al-p01 시험).',
   '저장 전에 모든 줄의 모든 칸을 문서 값과 대조하고, 저장 뒤 조회로 다시 대조합니다(소요자재전체보기를 켜고 mats + wips 줄 모두. 저장 뒤 원장·필름 줄 값이 그대로인지 봅니다). 끝나면 status 완료·agentNote.',
   '(수정, 폼 v57) status 수정대기 문서 중 edit.changed 에 flow 가 있으면 공정흐름유형을 바꾸는 요청입니다(flow·procs). 500299를 조회해 공정 표가 edit.before.procs 와 같은지 보고, 생산진행이 있는 공정차수(525162 일괄삭제 탭 생산진행 칸)면 고치지 말고 오류 + agentNote. 아니면 공정 표를 edit.after.procs 로 고칩니다. 소요자재 mats 는 건드리지 않습니다. 끝나면 protocol 의 수정 규칙대로 status 완료·edit null·editLog 를 적습니다.',
   '(수정, 폼 v77) edit.changed 에 wips 가 있으면 재공품 줄을 맞추는 요청입니다. edit.added 줄을 위 재공품 줄 순서로 넣고, edit.removed 줄이 있으면 멈추고 보고합니다(줄 지우기는 시험 전). 이미 있는 줄은 다시 넣지 않습니다. 저장이 막히면 오류 + 화면 문구. 끝나면 protocol 의 수정 규칙대로 적습니다.'],
  unverified:['재공품 줄의 반제품공정차수(srev) — 11-06 시험 기록에 값이 없어 폼은 비워 둠. 저장 뒤 화면 값을 agentNote 에 적습니다','공정 3개 품목의 재공품 줄(시험은 공정 2개 T-al-p01 한 건)','생산 계획·지시가 있는 품목에 재공품 줄을 더할 때 막히는지','일괄등록을 누르면 공정 표가 흐름에서 채워지는지, BOM 공정만 들어가는지, 워크센터가 비는지(화면 글: 일괄등록 후 제품별공정별워크센터일괄수정에서 공정/워크센터 정보를 추가 등록해야 합니다)','일괄등록 저장 동작과 오류 문구','500299 저장 동작 · 공정품명·공정품번을 비워 둬도 되는지(공정 여러 개일 때 중간 공정의 공정품)','「BOM에서 가져오기」 확인창을 확인으로 넘겼을 때의 동작(눌러 보지 않음)','「공정흐름유형에서 공정내역 가져오기」가 채우는 때 — 체크 켜짐·흐름이 잡혀 있어도 표는 비어 있었다','한 품목에 흐름 둘일 때 일괄등록이 어느 흐름을 쓰는지','같은 공정이 두 번 있는 흐름(T재단-T엣지-T재단-T엣지)의 투입공정 고르는 법']},
 itemwcs:{method:'화면 입력(그리드 행)',note:'한 문서 = 품목 + 공정 + 워크센터 = 영림원 가운데 표 한 줄(폼 v55). 한 공정에 업체 여러 개 = 문서 여러 개 + rank 우선순위(폼 v56 — 한 줄에서 여러 곳을 고름, 먼저 고른 곳이 1). 외주발주입력은 이 등록과 상관없이 거래처를 고를 수 있고(11-04 화면, 저장 전까지), 외주계약 미등록공정은 이 등록에서 온다 — 단가 계약을 할 업체는 모두 여기 있어야 한다. 영림원 기존 552줄 = 공정마다 워크센터 하나 · 시간단위 분 · 표준작업시간 1 · 우선순위 1. 일괄업로드·양식다운로드 없음(건별 500865, 표 고치기 525145). 외주계약등록 왼쪽 표의 등록대상공정건수 = 그 워크센터의 이 줄 수(11-04 AMT 499 = 일괄수정 가공/AMT 499) — 이 단계가 없으면 외주계약 미등록공정이 안 나온다. 공정품 품번(폼 v65)은 이 문서에 없고 7단계 재공품 문서에 있다: erp_materials 에서 code = 이 문서 code_seq 인 문서(새 문서는 wipOf·wipSeq 도 같음). 11-05 시험 순서: 재공품 자재등록 → 500299 그 공정 줄에 공정품 + rank 1 워크센터·tunit·time 함께 저장 → 500865 에 rank 1 줄이 저절로 생김 → 나머지 업체만 넣음.',how:['code 품목·proc 공정(그 품목 흐름)·wc 워크센터가 영림원에 있어야 합니다. 없으면 오류로 두고 agentNote에 적습니다.','중간 공정(그 품목 erp_itemmats procs 에서 last 가 아닌 seq)은 공정품이 먼저입니다. erp_materials 에서 code = 「code_seq」 문서를 찾습니다. 완료가 아니거나 없으면 넣지 말고 대기로 두고 agentNote에 「재공품 완료 먼저」라고 적습니다. 완료면 500299 그 공정 줄에 공정품(고르기 창 재공품 거르기, 그 품번) + rank 1 워크센터·시간단위·표준작업시간을 한 번에 저장합니다. rank 1 문서는 이것으로 끝입니다(500865 줄이 저절로 생김, 조회로 대조). 나머지 rank 만 아래대로 500865 에 넣습니다. 최종 공정은 공정품이 있어 아래대로 합니다.','먼저 공정차수를 봅니다: 제품별공정별소요자재일괄등록(525162) 조회에서 등록여부가 꺼져 있거나 500865 제품 코드도움(생산사업단위별 생산품번)에 품번이 안 나오면 공정차수가 없는 것입니다. 이때 넣지 말고 오류로 두고 agentNote에 「공정차수 없음 — 제품별공정별소요자재 먼저」라고 적습니다(11-04 T 18품목 모두 없음). 공정차수는 11단계 itemmats 문서를 처리하면 생깁니다.','Home.OpenPageSeq(500865)로 제품별공정별워크센터등록을 엽니다. 사업단위 본사, 제품번호를 넣고 Enter(코드도움이 뜨면 그 품번을 더블클릭), 공정차수 rev.','같은 줄이 있는지 봅니다. 위 표에서 proc 행을 더블클릭해 가운데 표를 엽니다. 같은 워크센터가 있으면 새로 만들지 않고 agentNote에 적습니다.','가운데 표 빈 행 A에 워크센터 wc(코드도움)를 넣습니다. 워크센터구분·외주거래처는 영림원이 채웁니다. 시간단위 tunit, 표준작업시간 time, 우선순위 rank.','저장 전에 모든 줄의 모든 칸을 문서 값과 대조하고, 저장 뒤 조회로 다시 대조합니다. 여러 품목은 제품별공정별워크센터일괄수정(525145)을 조회해 같은 칸을 고쳐도 됩니다(화면만 확인, 저장 시험 전).','(수정, 폼 v55) status 수정대기 문서: 새 줄을 만들지 않습니다. 품번·공정으로 조회해 워크센터가 edit.before.wc(없으면 문서 wc)인 줄을 찾고 edit.changed 칸만 edit.after 값으로 바꿔 저장합니다. 끝나면 protocol 의 수정 규칙대로 status 완료·edit null·editLog 를 적습니다.'],unverified:['저장 동작과 오류 문구(이 화면은 11-04 보기만 함)','제품별공정별소요자재일괄등록(525162) 저장 뒤 공정 표가 흐름에서 채워지는지 — 화면 안내는 「일괄등록 후 제품별공정별워크센터일괄수정 화면에서 공정/워크센터 정보를 추가 등록해야 합니다」','한 공정에 워크센터 둘 이상 저장(화면은 빈 행이 있고 도움말에 우선순위가 있음, 기존 자료에 예는 없음)','시간단위 드롭다운의 전체 선택지(분만 봄)','후속 차수가 생길 때 공정차수 고르는 법 — 폼은 00 만 만듭니다']},
 contracts:{method:'화면 입력(그리드 행)',note:'폼 v66: 문서 한 건 = 13단계 「모두 저장」 한 번 = 업체 하나 + 그때 단가를 넣은 줄들. 폼 v73: 동일 단가 업체를 고르면 「모두 저장」 한 번에 업체마다 문서가 하나씩 생깁니다(줄 꼴은 같고, 문서마다 따로 처리합니다). 같은 업체 문서가 여럿일 수 있습니다(단가를 나눠 넣으면). 줄 칸: prod 제품명 · pcode 제품번호 · seq 공정차수 · pseq 공정순서(폼 v66, erp_itemwcs seq 와 같음, 영림원 칸 아님) · proc 공정 · oname·ocode 공정품(대조용 — 재공품 공정은 재공품, 최종 공정은 자기 품목) · cur KRW · basis 수량 · vat false · price · from · calc(폼 v67, 재단 자동 단가의 계산식, 예 18T 2200÷9=244.44→244. 영림원 칸 아님, 손으로 고친 줄은 없음). 재단 자동 price 는 소수 첫째 자리에서 반올림한 원 단위이고, 사람이 넣은 줄만 소수가 있을 수 있습니다(4자리까지). 대상 줄은 erp_itemwcs(오류 뺌)에서 옵니다. 영림원 업체별 줄 수 = 500865 줄 수. 일괄 업로드는 없습니다. 소요자재는 넣지 않습니다(도움말상 외주발주가 제품별공정별소요자재 값을 씁니다, 저장 흐름은 확인 못 함).',how:['Home.OpenPageSeq(501605)로 외주계약등록을 엽니다. 사업단위 본사.','왼쪽 표에 그 업체(vendor) 줄이 없으면 빈 줄 외주거래처 칸을 더블클릭해 고르기 창에서 고르고 저장합니다(붙여넣기는 안 먹을 때가 있음). 조회하면 워크센터·등록대상공정건수가 나옵니다.','왼쪽 그 업체 줄을 열고 「미등록공정 가져오기」를 누릅니다. 줄 수가 그 업체 미등록공정건수와 맞는지 봅니다.','문서 rows 에 없는 줄은 행 머리 선택(Sheet.setSelection(행,-1,줄수,-1)) 후 「행삭제」로 지웁니다. 일부 줄만 저장됩니다.','남은 줄을 pcode·seq·proc 로 rows 와 맞춥니다. 외주품명·외주품번이 oname·ocode 와 같은지 대조합니다. 다르면 저장하지 않고 오류로 두고 agentNote 에 적습니다.','외주단가 price, 적용시작일 from(칸을 눌러 2026-11-05 꼴로 치고 Tab)을 넣습니다. 영림원 외주단가의 소수 자리는 확인 못 했습니다(표시는 2자리, 11-05 시험값은 1). 소수가 있는 price 는 그 첫 줄을 저장한 뒤 조회·501604 에서 저장값이 price 와 같은지 대조하고, 잘렸으면 멈춰 보고합니다. 통화·정산기준·부가세는 기본값(KRW·수량·꺼짐)이 문서와 같은지 봅니다.','저장(알림 없음) → 조회 대조 → 외주계약조회(501604) 대조. 왼쪽 미등록공정건수가 줄 수만큼 줍니다.','⛔ 가져오기에 안 나오는 줄 = 영림원에 이미 계약이 있는 줄입니다. 단가 변경 방법은 확인 못 했습니다. 고치지 말고 그 줄을 agentNote 에 적어 멈추고 보고합니다. T에이엠티 T-al-p01 T재단(11-05 시험 저장, 단가 1, 적용 2026-11-05)이 그런 줄입니다.'],unverified:['외주단가 소수 3·4자리 저장','단가 0 저장','같은 줄 단가 변경(새 적용일)','외주발주에서 이 계약이 잡히는지','소요자재가져오기가 저장까지 하는지','한 번에 여러 줄 저장(시험은 1줄)']},
 imporders:{method:'화면 입력(머리 + 표)',note:'폼 v93 첫 판(사장님 말씀 「이부분 폼으로 만들어 두세요 질문하지말고 지금 생각대로 만들어 두고 나중에 사용하면서 수정해 갑시다」). 한 문서 = P/O 하나. rows 한 줄 = 필름 하나. 폼 v95: 다음 단계는 erp_imppays(모든기능 「수입Payment」)입니다. 수입BL 은 Order 없이도 그대로 저장합니다. 폼에 없는 사업단위·수입구분·담당자·부서는 화면 기본값을 그대로 둡니다. 수입처번호·수입정보 24칸은 비워 둡니다(11-06 시험에서 비워도 저장됨). HSCode·P/O 관리번호·수입금액은 회색 칸이고, 금액은 화면이 계산합니다.',
  how:['⛔ (폼 v167 환율 · 입력작업자/AGENTS.md 3-8 「환율 먼저」) 문서 rate = 폼이 넣은 값: 수입Order·따로 넣는 수입BL = 영림원 환율정보(환율정보등록·환율정보조회) 그 날짜·통화 매매기준율, 수입Payment·수입Invoice·Invoice 에서 이은 수입BL·수입입고 = 앞 문서 rate 그대로(Order~입고 같은 환율). 화면 환율 칸에 rate 를 넣고 「환율선택」 창에서 매매기준율 체크 → 「선택」(다른 날 값이면 창 환율일을 바꿔 조회). 창이 0.00 이면 그날 환율이 없는 것 — 오늘 일자면 「환율받기」 뒤 다시, 아니면 저장 안 함. 화면 환율이 문서 rate 와 다르면 저장하지 말고 멈춰 오류 + agentNote(화면 환율 · 문서 rate · 날짜 · 통화). BL 환율은 입고 전에 맞춘다(입고 뒤엔 영림원이 수정을 막음). 문서에 rate 가 없으면(v167 전 문서) 3-8 「환율 먼저」 대로 하고 저장 뒤 화면 환율을 그 문서 rate 에 적는다(폼이 B/L 과 다르면 「환율 다름」 표시).','vendor 가 영림원 거래처에(해외매입거래처), rows 의 ccode 가 자재등록에 있어야 합니다. 없으면 오류로 두고 agentNote에 적습니다.','수입Order입력을 엽니다(Home.OpenPageSeq(501054)). 같은 P/O No.가 있는지 먼저 봅니다(품목조회 501058). 있으면 새로 만들지 않고 오류 + agentNote.','신규에서 P/O Date·수입처·가격조건·통화·환율을 넣습니다. ⚠ P/O No. 입력 칸은 RefNo 칸입니다(화면별-요령.md 「수입 단계 생략 저장 시험」 번호 칸 id). P/O 관리번호는 회색이고 저장 때 저절로 나옵니다.','표에 줄마다 품명(ccode 로 코드도움)·단위·단가·수량, 값이 있으면 제조사·선적예정일·특이사항을 넣습니다.','저장 전에 모든 줄의 모든 칸을 문서 값과 대조하고, 저장 뒤 조회로 다시 대조합니다. 끝나면 status 완료, agentNote 에 P/O 관리번호.','⚠ 폼에서 들어온 첫 건은 화면을 보며 한 건만 넣고 결과를 화면별-요령.md 에 적은 뒤 나머지를 진행합니다.'],
  unverified:['표 두 줄 이상 저장(11-06 시험 T시험-O1 은 1줄)','통화 CNY 로 저장(시험은 USD)','통화 코드도움 전체 목록','제조사 코드도움 목록과 글자로 넣었을 때 저장되는지','선적예정일·특이사항을 넣어 저장(시험은 비움)','같은 P/O No.를 두 번 저장할 때 화면 동작','단가 없이 저장되는지(별표 없음, 폼은 필수로 둠)','수입Order 조회 화면 번호 · 501054 로 저장된 건을 다시 여는 법(기존 건은 못 열었음)']},
 imppays:{method:'앞 화면 단추로 넘겨 화면 입력',note:'폼 v95. 한 문서 = P/O 하나의 Payment 한 번. poId = erp_imporders 문서 id. 사장님 입력 칸 = paydate·payno. rate = 폼 v167 영림원 환율정보(paydate·통화) 매매기준율. 수입처·담당자·부서·가격조건·통화·환율·P/O No.·품목·단가·수량·선적예정일은 Order 에서 넘어옵니다(11-06 시험). ⚠ 환율은 저절로 안 바뀝니다 — 문서 rate 로 넣고 화면 값과 다르면 멈춥니다. 전표·대금·수입선급금처리는 누르지 않습니다.',
  how:['⛔ (폼 v167 환율 · 입력작업자/AGENTS.md 3-8 「환율 먼저」) 문서 rate = 폼이 넣은 값: 수입Order·따로 넣는 수입BL = 영림원 환율정보(환율정보등록·환율정보조회) 그 날짜·통화 매매기준율, 수입Payment·수입Invoice·Invoice 에서 이은 수입BL·수입입고 = 앞 문서 rate 그대로(Order~입고 같은 환율). 화면 환율 칸에 rate 를 넣고 「환율선택」 창에서 매매기준율 체크 → 「선택」(다른 날 값이면 창 환율일을 바꿔 조회). 창이 0.00 이면 그날 환율이 없는 것 — 오늘 일자면 「환율받기」 뒤 다시, 아니면 저장 안 함. 화면 환율이 문서 rate 와 다르면 저장하지 말고 멈춰 오류 + agentNote(화면 환율 · 문서 rate · 날짜 · 통화). BL 환율은 입고 전에 맞춘다(입고 뒤엔 영림원이 수정을 막음). 문서에 rate 가 없으면(v167 전 문서) 3-8 「환율 먼저」 대로 하고 저장 뒤 화면 환율을 그 문서 rate 에 적는다(폼이 B/L 과 다르면 「환율 다름」 표시).','poId 의 erp_imporders 문서가 완료여야 합니다. 대기·진행중이면 건너뛰고, 없거나 오류면 오류로 두고 agentNote에 적습니다.','그 Order 화면의 모든기능 「수입Payment」로 501060 을 엽니다.','Payment Date 를 paydate 로, Payment No.(txtPaymentNo_txt) 를 payno 로, 환율을 rate 로 넣습니다. 넘어온 수입처·가격조건·통화·P/O No.·품목·단가·수량이 문서와 같은지 봅니다.','저장 전에 모든 줄의 모든 칸을 문서 값과 대조하고, 저장 뒤 조회로 다시 대조합니다. 끝나면 status 완료, agentNote 에 Payment관리번호.','⚠ 폼에서 들어온 첫 건은 화면을 보며 한 건만 넣고 결과를 화면별-요령.md 에 적은 뒤 나머지를 진행합니다.'],
  unverified:['저장해 둔 Order 를 나중에 열어 「수입Payment」로 넘기는 길(시험은 저장 직후 이어서 함, 501054 로 기존 건을 못 열었음)','환율을 넣었을 때 원화 계산','Payment 수량·단가를 바꿔 넘기기','나눠서 Payment','수입선급금처리','파란 칸 코드도움 목록']},
 impinvs:{method:'앞 화면 단추로 넘겨 화면 입력',note:'폼 v95. 한 문서 = Payment 하나의 Invoice 한 번. payId = erp_imppays 문서 id. 사장님 입력 칸 = invdate·invno. 나머지는 Payment 에서 넘어옵니다(11-06 시험). Payment 에서 B/L 로 바로 가는 단추가 없어 Invoice 를 거칩니다.',
  how:['⛔ (폼 v167 환율 · 입력작업자/AGENTS.md 3-8 「환율 먼저」) 문서 rate = 폼이 넣은 값: 수입Order·따로 넣는 수입BL = 영림원 환율정보(환율정보등록·환율정보조회) 그 날짜·통화 매매기준율, 수입Payment·수입Invoice·Invoice 에서 이은 수입BL·수입입고 = 앞 문서 rate 그대로(Order~입고 같은 환율). 화면 환율 칸에 rate 를 넣고 「환율선택」 창에서 매매기준율 체크 → 「선택」(다른 날 값이면 창 환율일을 바꿔 조회). 창이 0.00 이면 그날 환율이 없는 것 — 오늘 일자면 「환율받기」 뒤 다시, 아니면 저장 안 함. 화면 환율이 문서 rate 와 다르면 저장하지 말고 멈춰 오류 + agentNote(화면 환율 · 문서 rate · 날짜 · 통화). BL 환율은 입고 전에 맞춘다(입고 뒤엔 영림원이 수정을 막음). 문서에 rate 가 없으면(v167 전 문서) 3-8 「환율 먼저」 대로 하고 저장 뒤 화면 환율을 그 문서 rate 에 적는다(폼이 B/L 과 다르면 「환율 다름」 표시).','payId 의 erp_imppays 문서가 완료여야 합니다. 대기·진행중이면 건너뛰고, 없거나 오류면 오류로 두고 agentNote에 적습니다.','그 Payment 화면의 모든기능 「수입Invoice」로 501065 를 엽니다.','Invoice Date 를 invdate 로, InvoiceNo.(txtInvoiceRefNo_txt) 를 invno 로 넣습니다. 넘어온 값이 문서와 같은지 봅니다. ⚠ 501065 는 툴바 단추 자리가 다릅니다. 누르기 전 봅니다.','저장 전에 모든 줄의 모든 칸을 문서 값과 대조하고, 저장 뒤 조회로 다시 대조합니다. 끝나면 status 완료, agentNote 에 Invoice관리번호.','⚠ 폼에서 들어온 첫 건은 화면을 보며 한 건만 넣고 결과를 화면별-요령.md 에 적은 뒤 나머지를 진행합니다.'],
  unverified:['저장해 둔 Payment 를 나중에 열어 「수입Invoice」로 넘기는 길(시험은 저장 직후 이어서 함)','나눠서 Invoice','LotNo 를 넣어 저장']},
 impbls:{method:'화면 입력(머리 + 표)',note:'폼 v75 부터 화면은 1~13단계와 분리된 「구매/수입 · [수입] 수입관리」 입구입니다(컬렉션·처리 순서 그대로, order 끝). v74 문서의 route.step 은 12·13 입니다. 폼 v74. 11-06 저장 시험: Order·Payment·Invoice·신고필증·비용 없이 재고까지 잡힘. 사장님 결정: 수입 폼에 신고필증·비용처리는 일부러 뺐습니다(빠뜨린 것이 아닙니다). 수입Order(v93)·수입Payment·수입Invoice(v95)는 사장님 말씀으로 더했습니다. invId 가 있는 문서는 그 Invoice 에서 넘긴 B/L 이고(invId·invno·payno·pono), 없으면 전처럼 신규 저장입니다. 근거(11-06 T 저장 시험, 커밋 7f09830): Order·Payment·Invoice·신고필증은 생략해도 BL과 입고가 저장됩니다. 수입입고는 B/L 조회 501068 의 단추 또는 신고필증 조회에서만 넘어가므로 BL 은 뺄 수 없습니다. 재고는 수입입고 저장으로 잡히고, 수입비용 없이도 입고와 재고는 됩니다. 주의: 비용을 안 넣으면 운임·관세가 필름 원가에 안 들어갈 수 있고, 전표·원가계산·대금 처리에 빠진 단계가 필요한지는 확인하지 못했습니다. 원장은 다릅니다: 사장님 말씀 「원장관련 생략 하지 않습니다」 — 수입 생략을 원장 구매 단계에 적용하지 않습니다. 한 문서 = B/L 하나. rows 한 줄 = 필름 하나. 폼에 없는 사업단위·수입구분·담당자·부서는 화면 기본값을 그대로 둡니다. 금액은 화면이 계산합니다.',
  how:['⛔ (폼 v167 환율 · 입력작업자/AGENTS.md 3-8 「환율 먼저」) 문서 rate = 폼이 넣은 값: 수입Order·따로 넣는 수입BL = 영림원 환율정보(환율정보등록·환율정보조회) 그 날짜·통화 매매기준율, 수입Payment·수입Invoice·Invoice 에서 이은 수입BL·수입입고 = 앞 문서 rate 그대로(Order~입고 같은 환율). 화면 환율 칸에 rate 를 넣고 「환율선택」 창에서 매매기준율 체크 → 「선택」(다른 날 값이면 창 환율일을 바꿔 조회). 창이 0.00 이면 그날 환율이 없는 것 — 오늘 일자면 「환율받기」 뒤 다시, 아니면 저장 안 함. 화면 환율이 문서 rate 와 다르면 저장하지 말고 멈춰 오류 + agentNote(화면 환율 · 문서 rate · 날짜 · 통화). BL 환율은 입고 전에 맞춘다(입고 뒤엔 영림원이 수정을 막음). 문서에 rate 가 없으면(v167 전 문서) 3-8 「환율 먼저」 대로 하고 저장 뒤 화면 환율을 그 문서 rate 에 적는다(폼이 B/L 과 다르면 「환율 다름」 표시).','(폼 v95) invId 가 있는 문서: invId 의 erp_impinvs 문서가 완료여야 합니다. 대기·진행중이면 건너뜁니다. 그 Invoice 화면의 모든기능 「수입BL」로 501067 을 열어 B/L Date·B/L No.(txtBLRefNo_txt)·선적일자(datDelvDate_dat)만 넣고, 넘어온 값이 문서와 같은지 대조해 저장합니다. 아래 신규 순서는 하지 않습니다. 501067 툴바 단추 자리를 누르기 전 봅니다.','vendor 가 영림원 거래처에(해외매입거래처), rows 의 ccode 가 자재등록에 있어야 합니다. 없으면 오류로 두고 agentNote에 적습니다.','수입BL입력을 엽니다(Home.OpenPageSeq(501067)). 조회로 같은 B/L No.가 있는지 먼저 봅니다. 있으면 새로 만들지 않고 오류 + agentNote.','신규에서 B/L Date·선적일자·수입처·가격조건·통화·환율을 넣습니다. ⚠ B/L No. 입력 칸은 RefNo 칸입니다(화면별-요령.md 「수입 단계 생략 저장 시험」 번호 칸 id). B/L 관리번호는 회색입니다.','표에 줄마다 품명(ccode 로 코드도움)·단위·단가·수량을 넣습니다.','저장 전에 모든 줄의 모든 칸을 문서 값과 대조하고, 저장 뒤 조회로 다시 대조합니다. 끝나면 status 완료·agentNote.'],
  unverified:['표 두 줄 이상 저장(시험은 1줄)','통화 CNY 로 저장(시험은 USD)','통화 코드도움 전체 목록','같은 B/L No.를 두 번 저장할 때 화면 동작','원가계산·전표·미착품대체·대금 처리 — 시험에서 누르지 않음']},
 impins:{method:'B/L 조회에서 넘겨 화면 입력',note:'폼 v74. 한 문서 = B/L 하나의 입고 한 번. blId = erp_impbls 문서 id. rows.blqty 는 폼 대조용이라 영림원 칸이 아닙니다. 수입처·가격조건·통화·환율·품번·단위·단가·담당자·부서는 B/L 에서 넘어옵니다(11-06 시험). 입고창고 wh 는 표 칸이라 모든 줄에 넣습니다.',
  how:['⛔ (폼 v167 환율 · 입력작업자/AGENTS.md 3-8 「환율 먼저」) 문서 rate = 폼이 넣은 값: 수입Order·따로 넣는 수입BL = 영림원 환율정보(환율정보등록·환율정보조회) 그 날짜·통화 매매기준율, 수입Payment·수입Invoice·Invoice 에서 이은 수입BL·수입입고 = 앞 문서 rate 그대로(Order~입고 같은 환율). 화면 환율 칸에 rate 를 넣고 「환율선택」 창에서 매매기준율 체크 → 「선택」(다른 날 값이면 창 환율일을 바꿔 조회). 창이 0.00 이면 그날 환율이 없는 것 — 오늘 일자면 「환율받기」 뒤 다시, 아니면 저장 안 함. 화면 환율이 문서 rate 와 다르면 저장하지 말고 멈춰 오류 + agentNote(화면 환율 · 문서 rate · 날짜 · 통화). BL 환율은 입고 전에 맞춘다(입고 뒤엔 영림원이 수정을 막음). 문서에 rate 가 없으면(v167 전 문서) 3-8 「환율 먼저」 대로 하고 저장 뒤 화면 환율을 그 문서 rate 에 적는다(폼이 B/L 과 다르면 「환율 다름」 표시).','blId 의 erp_impbls 문서가 완료여야 합니다. 대기·진행중이면 건너뛰고, 없거나 오류면 오류로 두고 agentNote에 적습니다.','수입BL조회를 엽니다(Home.OpenPageSeq(501068)). blno 를 조회해 줄을 선택하고 「수입입고」를 누릅니다. 입고 화면(501071)에는 신규 단추가 없습니다.','수입입고입력에서 입고일 indate 를 넣고, 표 줄마다 수량 qty 와 입고창고 wh 를 넣습니다. 입고창고는 기본 본사로 넘어오므로 반드시 바꿉니다.','저장 전에 모든 줄의 모든 칸을 문서 값과 대조하고, 저장 뒤 조회로 다시 대조합니다.','창고별 재고조회(501179)에서 재고기준 실재고·자산재고의 wh 창고 수량을 확인합니다. 끝나면 status 완료·agentNote 에 수입입고번호.'],
  unverified:['입고 수량을 B/L 수량과 다르게 저장(시험은 같은 수량)','B/L 하나를 나눠 입고','입고창고 코드도움 전체 목록','표 두 줄 이상 저장(시험은 1줄)','수입비용이 원가·전표에 필요한지 — 입고·재고에는 불필요']},
 setitems:{method:'화면 입력(왼쪽 세트품목정보 줄 더블클릭 → 오른쪽 세트구성품정보 줄)',note:'폼 v235. 화면은 1~13단계와 분리된 「물류 · [물류] 기본정보」 입구입니다. 한 문서 = 세트품 하나 + 구성품 rows. ccode(세트구성품번) = 벤더피아 단품코드 = 영림원 품번(11-14 사장님 결정, 앞뒤 빈칸 지우고 소문자로 같게 봄). ⚠ 임시: pcode 세트품번 = 벤더피아 상품코드(「벤더피아에서 불러오기」가 채움) · ratio 단가 비율 처음 값 = 구성품수량 · cunit 처음 값 EA · 세트품의 품목등록(품목자산분류 세트품)은 이 문서가 만들지 않습니다.',
  how:['pcode 세트품이 영림원 품목등록(500215)에 품목자산분류 「세트품」으로 있어야 합니다(저장하면 세트품목 ☑ 저절로). 없으면 넣지 말고 오류 + agentNote(「세트품 품목등록 먼저」).','rows 의 ccode 구성품이 영림원 품목에 있어야 합니다. 없으면 오류 + agentNote(없는 품번).','세트구성품등록(502184)을 엽니다 → 조회 → 왼쪽 세트품목정보에서 세트품 줄을 더블클릭 → 오른쪽 머리에 세트품명이 들어옵니다.','오른쪽 세트구성품정보에 rows 한 줄씩: 세트구성품명(코드도움 — 품명으로 찾음, 품번 칸에 넣으면 안 잡힘) · 구성품단위 · 구성품수량 · 단가 비율 · 기본창고(빈칸이면 비움) → 저장.','autoin 이 true 면 왼쪽 줄 「판매출고시세트자동입고」 체크칸을 진짜로 클릭(스크립트 SetText 로는 저장 안 됨) → 저장 → 조회로 ☑ 확인.','저장 전에 모든 줄·칸을 문서 값과 대조하고, 저장 뒤 조회로 다시 대조합니다. 절차 = 입력작업자/판매-품목연결-절차.md 경우 1.'],
  unverified:['세트구성품업로드 화면으로 여러 세트를 한 번에 넣는 길 — 화면을 안 봄','기본창고를 넣으면 투입 창고가 그쪽으로 가는지','이미 구성이 있는 세트품에 줄을 더하거나 고치는 길','세트품번 규칙(벤더피아 상품코드를 쓸지) — 사장님 미정']},
 purprices:{method:'화면 입력(그리드 행)',note:'폼 v78, 통화 v79. 화면은 1~13단계와 분리된 「구매/수입 · [구매] 구매·입고」 입구입니다(order 끝). 한 문서 = 구매단가등록 표 한 줄. 같은 원장을 매입처마다 문서 하나씩 넣습니다. 폼은 같은 구매거래처·품번·적용시작일을 막습니다(오류 건 뺌). code 는 화면 별표가 없지만 폼에서는 골라야 품명·규격·단위가 채워집니다. name·spec·unit 은 저장 때 7 자재등록 값입니다. io·cur 처음 값은 내수·KRW 입니다. 화면의 내외자구분 처음 값은 빈칸이므로 꼭 io 를 고릅니다. 적용종료일은 잠긴 칸이라 넣지 않습니다(저장 때 저절로). 단가 변경은 기존 줄을 고치지 않고 새 적용시작일 문서로 들어옵니다. 원장 판단 = 자재소분류 대분류에 보드가 든 자재(엣지필름 뺌). 숫자 칸 price·minqty·stepqty·days 는 숫자로 저장하고, 빈 선택 칸은 빈 글자입니다.',
  how:['vendor 가 영림원 거래처에(국내매입거래처 또는 해외매입거래처), code 가 자재등록에 있어야 합니다. 없으면 오류로 두고 agentNote에 적습니다.','(폼 v309) 해외매입거래처 줄 = 내외자구분 직수입 · 통화 외화(CNY 등) · 단가 소수일 수 있음 — 첫 줄 저장 뒤 조회로 통화·단가 소수 자리가 문서 값과 같은지(잘리지 않았는지) 대조합니다. 다르면 다음 줄을 넣지 않고 오류 + agentNote.','구매단가등록을 엽니다(Home.OpenPageSeq(501868)). 구매거래처·품번으로 조회해 같은 구매거래처·품번·적용시작일이 있는지 먼저 봅니다. 있으면 새로 만들지 않고 오류 + agentNote.','표 빈 줄에 구매거래처·품번(code)을 코드도움으로 넣습니다. 품명·규격·단위는 저절로 나오니 문서 값과 같은지 봅니다. 내외자구분·통화·단가·구매최소수량·구매간격수량·적용시작일·특이사항·제조사·조달일수를 넣습니다.','저장 전에 모든 줄의 모든 칸을 문서 값과 대조합니다. 문서에 없는 칸에 값이 있으면 저장하지 않습니다.','저장 뒤 조회로 다시 대조합니다. 끝나면 status 완료·agentNote.'],
  unverified:['501868 저장 — 화면 조사만 했고 저장 시험은 안 했습니다','통화 — 폼은 KRW·CNY 를 받습니다(v308). 501868 코드도움 = KRW·USD·JPY·EUR·GBP·CAD·CNY(11-20 화면)','같은 품번 두 거래처 저장 — 시험 전','같은 거래처·품목·시작일 겹침 처리','단가 0','소수 자리 — 표시는 소수 2','품의 기본단가가져오기 결과','대표단가여부(숨은 칸) · 우선 구매처','메뉴 경로 중간 단계 — OpenPageSeq 로 엽니다']},
 purchases:{method:'화면 입력(머리 + 표, 세 화면)',note:'폼 v80. 화면은 「구매/수입 · [구매] 구매·입고」 입구의 「구매요청입력·구매품의입력·구매발주입력」 탭입니다. 설계안 = 설계안/원장구매-폼.md. 한 문서 = 구매요청 1건 = 구매품의 1건, 발주는 rows 의 구매거래처별로 나뉩니다. 전표·정산·세금계산서는 누르지 않습니다. stage = 마지막으로 저장한 단계(요청·품의·발주), reqno·apprno = 요청번호·품의번호, pos = 발주마다 {pono, vendor}. 입력 작업자가 단계마다 채웁니다. 이미 stage 까지 저장한 단계는 또 저장하지 않습니다. 폼은 stage 가 있는 문서를 지우지 못하게 합니다. 한 문서에 같은 구매거래처·품번 줄은 둘이 없습니다. qty 는 소수 둘째 자리까지입니다.',
  how:['⛔ (폼 v167 환율) 통화가 KRW 가 아닌 줄의 rate = 폼이 영림원 환율정보(환율정보등록·환율정보조회) 그 날짜·통화 매매기준율로 넣은 값입니다. 영림원 화면 환율이 그 rate 와 다르면 저장하지 말고 멈춰 오류 + agentNote(화면 환율 · 문서 rate · 날짜 · 통화). KRW 줄만 있으면 해당 없음.','구매요청 501563: 신규 → 요청일 reqdate → 줄마다 품번·요청수량 qty·납기요청일 duedate·창고 wh·구매거래처 vendor → 대조 → 저장 → 조회 대조. stage 요청·reqno.','구매품의: 요청의 「구매품의등록」 → 501568. 품의일에 reqdate 를 넣습니다. 줄마다 단가 price, 비어 있으면 구매거래처를 넣습니다. 넘어온 거래처·창고·수량·납기를 문서와 대조 → 저장. stage 품의·apprno.','구매발주: 구매품의조회 501569 에서 그 품의 줄 선택 → 「구매발주일괄생성」 → 창 502682 → 발주생성일에 reqdate → 「발주생성」. 구매발주조회 501578 에서 발주 수 = 문서 매입처 수인지 보고 줄마다 매입처·수량·단가·창고를 대조합니다. stage 발주·pos.','끝나면 status 완료·agentNote 에 번호.'],
  unverified:['구매단가 등록 뒤 품의 단가가 저절로 나오는지 — 501868 등록 0건. 폼은 erp_purprices 문서 값을 price 에 넣어 줄 뿐입니다','단가 0 인 채 발주까지 가는지 — 폼은 단가 0 을 막습니다','품의 통화 KRW·환율 1·부가세 기본값이 어디 정해졌는지','발주 화면의 줄 순서가 문서 rows 순서와 같은지','메뉴 경로 중간 단계 — OpenPageSeq 로 엽니다']},
 purreqs:{method:'화면 입력(머리 + 표)',note:'폼 v121. 화면은 「구매/수입 · [구매] 구매·입고」 입구의 「구매요청입력」 탭입니다(나눠 넣기 첫 단계). 한 문서 = 구매요청 1건. 영림원 구매요청입력까지만 넣고 멈춥니다 — 품의는 폼 「구매품의입력」 문서(erp_purapprs)가 따로 옵니다. vendor 구매거래처는 비어 있을 수 있습니다. 입력 작업자가 채우는 칸 = reqno(요청번호) · stage(요청). 같은 요청이 한 번에 탭(erp_purchases)과 겹치지 않게 폼이 요청일·품번·수량으로 막습니다.',
  how:['⏳ 시험 전(요청만 저장하고 멈추기) — 첫 건은 화면을 보며 넣습니다.','구매요청 501563: 신규 → 요청일 reqdate → 줄마다 품번·요청수량 qty·납기요청일 duedate·창고 wh·구매거래처 vendor(있을 때만) → 대조 → 저장 → 조회 대조. 「구매품의등록」은 누르지 않습니다.','reqno 에 요청번호, stage 요청, status 완료 · agentNote. 완료가 되어야 폼 「구매품의입력」 탭에 이 요청이 나옵니다.'],
  unverified:['요청만 저장하고 멈춘 뒤 나중에 「구매품의등록」으로 잇기 — 시험 전','구매거래처 빈 요청 저장은 11-06 시험에서 됨']},
 purapprs:{method:'구매요청에서 넘겨 화면 입력',note:'폼 v121. 화면은 「구매품의입력」 탭입니다. 한 문서 = 구매품의 1건 = 완료된 erp_purreqs 문서 하나(reqId · linkReqno = 그 요청번호). rows = 그 요청 줄 + 사장님이 정한 vendor 구매거래처 · price 단가 · io 내외자구분 · cur 통화. apprdate = 품의일. 입력 작업자가 채우는 칸 = apprno(품의번호). 요청 하나에 품의 문서는 하나만 있습니다(오류 뺌).',
  how:['⛔ (폼 v167 환율) 통화가 KRW 가 아닌 줄의 rate = 폼이 영림원 환율정보(환율정보등록·환율정보조회) 그 날짜·통화 매매기준율로 넣은 값입니다. 영림원 화면 환율이 그 rate 와 다르면 저장하지 말고 멈춰 오류 + agentNote(화면 환율 · 문서 rate · 날짜 · 통화). KRW 줄만 있으면 해당 없음.','⏳ 시험 전(저장된 요청을 나중에 「구매품의등록」으로 잇기) — 첫 건은 화면을 보며 넣습니다.','reqId 의 erp_purreqs 문서가 완료이고 reqno 가 linkReqno 와 같아야 합니다. 대기·진행중이면 건너뛰고, 없으면 오류 + agentNote.','영림원에서 그 요청에 이미 품의가 있는지 먼저 봅니다. 있으면 저장하지 않고 오류 + agentNote.','구매요청 501563 에서 linkReqno 를 불러와 「구매품의등록」 → 501568. 품의일 apprdate. 줄마다 구매거래처 vendor · 단가 price 를 문서 값으로 넣고, 창고·수량·납기·내외자구분·통화를 문서와 대조 → 저장.','apprno 에 품의번호, status 완료 · agentNote. 완료가 되어야 폼 「구매발주입력」 탭에 이 품의가 나옵니다.'],
  unverified:['저장된 요청을 불러와 「구매품의등록」 — 시험 전','넘어온 구매거래처를 품의에서 바꾸는 것 — 시험 전','품의일을 요청일과 다르게 넣기 — 시험 전']},
 purords:{method:'구매품의조회에서 넘겨 화면 입력',note:'폼 v121. 화면은 「구매발주입력」 탭입니다. 한 문서 = 완료된 erp_purapprs 문서 하나(apprId · linkApprno = 그 품의번호 · reqId · linkReqno). rows = 그 품의 줄 그대로. podate = 발주생성일. 발주는 rows 의 구매거래처별로 나뉩니다. 입력 작업자가 채우는 칸 = pos(발주마다 {pono, vendor}). 품의 하나에 발주 문서는 하나만 있습니다(오류 뺌). 완료가 되면 폼 「구매납품입력」 탭에 발주가 나옵니다(purId = 이 문서 id, purCol erp_purords).',
  how:['⛔ (폼 v167 환율) 통화가 KRW 가 아닌 줄의 rate = 폼이 영림원 환율정보(환율정보등록·환율정보조회) 그 날짜·통화 매매기준율로 넣은 값입니다. 영림원 화면 환율이 그 rate 와 다르면 저장하지 말고 멈춰 오류 + agentNote(화면 환율 · 문서 rate · 날짜 · 통화). KRW 줄만 있으면 해당 없음.','apprId 의 erp_purapprs 문서가 완료이고 apprno 가 linkApprno 와 같아야 합니다. 대기·진행중이면 건너뛰고, 없으면 오류 + agentNote.','구매품의조회 501569 에서 linkApprno 줄 선택 → 「구매발주일괄생성」 → 창 502682 → 발주생성일 podate → 「발주생성」.','구매발주조회 501578 에서 발주 수 = 문서 매입처 수인지 보고 줄마다 매입처·수량·단가·창고를 대조합니다. pos.','status 완료 · agentNote 에 번호.'],
  unverified:['발주생성일을 품의일과 다르게 넣기 — 시험 전(한 번에 탭은 요청일과 같게 넣었음)']},
 pomods:{method:'구매발주입력에서 발주번호로 열어 수량 고치기',note:'폼 v157. 화면은 「구매/수입 · [구매] 구매·입고」 입구의 「발주수정」 탭입니다. 한 문서 = 발주 하나의 수량 고치기. 구매납품 카드의 「발주수정」 단추로 그 발주가 채워져 열리고 사장님이 저장하면 대기가 됩니다. rows.qty = 새 발주수량(영림원 구매발주입력 「발주수량」), rows.curqty = 폼이 본 지금 발주수량(폼 대조용, 영림원 칸 아님). dlvId = 이 수정을 부른 erp_purdelvs 문서 id. 구매품의·구매요청은 고치지 않습니다(영림원도 막지 않음).',
  how:['같은 발주(pono)의 erp_purdelvs 대기보다 먼저 처리합니다.','구매발주입력 501576 에서 발주번호 pono 로 조회 → 줄마다 품번 ccode 의 발주수량을 rows.qty 로 고침 → 저장(알림 없이 저장됨, 11-09 c5c7ae1).','구매발주조회 501578 에서 발주수량 대조, 구매납품입력 남은 수량이 늘었는지 봅니다.','status 완료 · agentNote. 이어서 dlvId 구매납품을 처리합니다.'],
  unverified:['줄이 여럿인 발주에서 한 줄만 고치기','단가·금액이 저절로 다시 계산되는지(시험은 수량만)']},
 purdelvs:{method:'발주 조회에서 넘겨 화면 입력',note:'폼 v80. 화면은 「구매/수입 · [구매] 구매·입고」 입구의 「구매납품입력」 탭입니다. 한 문서 = 발주 하나의 납품 한 번. 나눠 납품은 문서가 여러 개입니다. purId = erp_purchases 문서 id(v121 purCol 이 erp_purords 면 그 컬렉션 문서 id). rows.poqty 는 폼 대조용이라 영림원 칸이 아닙니다. qty 는 이번에 온 수량입니다. dlvno 는 입력 작업자가 납품번호를 적습니다. 저장하면 입고까지 저절로 되고 재고가 바로 잡힙니다. 구매입고입력 501589 에는 넣지 않습니다. 전표·정산·세금계산서는 누르지 않습니다. rows 에는 남은 수량이 있는 줄만, qty 는 0 보다 크고 남은 수량 이하입니다.',
  how:['purId 의 erp_purchases 문서(v121 purCol 이 erp_purords 면 erp_purords 문서)가 완료이고 pono 가 그 pos 에 있어야 합니다. 대기·진행중이면 건너뛰고, 없으면 오류로 두고 agentNote에 적습니다.','구매발주조회 501578 에서 pono 줄 선택 → 「구매납품등록」 → 501583. 화면 수량은 남은 수량입니다. 납품일 dlvdate 를 넣고 줄의 납품수량 qty·창고 wh 를 문서 값으로 고친 뒤 대조합니다.','저장 → dlvno.','납품조회 501585 = 입고완료를 확인합니다.','재고 501179 에서 그 창고 수량이 qty 만큼 늘었는지 봅니다. 끝나면 status 완료·agentNote.'],
  unverified:['나눠 납품에서 한 줄을 통째로 빼는 것 — 시험 전이라 폼은 납품수량 0 을 막습니다','앞 납품에서 다 들어온 줄이 다음 501583 에 어떻게 나오는지 — 시험은 두 줄 다 남은 경우뿐이었습니다','무검사 자동입고 설정 자리 — 납품 표 숨은 칸 검사구분 무검사·501585 입고완료는 봤습니다','메뉴 경로 중간 단계 — OpenPageSeq 로 엽니다']},
 purcalcs:{method:'정산 화면 조회 → 줄 칸 넣고 저장 → 전표처리 → 매입세금계산서발행',note:'폼 v229. 화면은 「구매/수입 · [구매] 구매·입고」 입구의 「구매입고정산처리·매입세금계산서발행(구매)」 탭입니다. 한 문서 = 완료된 구매납품(erp_purdelvs) 한 건의 정산, 문서 id = calc_<dlvId>. 영림원 501596 은 입고번호(PUDelvIn…)로 줄이 나오고 납품번호는 숨은 칸 DelvNo 에 있습니다 — dlvno(=DelvNo)·pono(=PONo)로 줄을 찾고 입고번호를 inno 에 적습니다. rows 는 납품 줄 그대로(대조용). 넣는 칸 = 501596 세금계산서일 taxdate·지급예정일 paydate(빈 값이면 영림원 값 그대로)·증빙 evid·지급방법 paytype, 527309 발행일 billdate·세금계산서종류 billkind. 처음 값은 임시(11-13 시험 값). 전자세금계산서 전송·메일은 하지 않습니다.',
  how:['dlvId 의 erp_purdelvs 가 완료이고 dlvno 가 있어야 합니다. 아니면 오류 + agentNote.','구매입고정산처리 501596: 입고일 범위에 dlvdate 를 넣고 조회 → DelvNo 가 dlvno 인 줄(품번·입고수량·입고단가·창고를 rows 와 대조, 정산일·전표행번호가 이미 있으면 멈추고 오류) → 세금계산서일·지급예정일(값이 있을 때)·증빙·지급방법 붙여넣기 → 저장. inno = 입고번호, stage 「정산」.','같은 줄 선택 → 「전표처리」(전표정보 오른쪽, 화면 밖이면 밀어서) → 「전표입력(자동전표)」 창 저장 → 전표번호를 slipno, stage 「전표처리」.','매입세금계산서발행(구매) 527309: 조회 → 입고번호 inno 줄의 발행일·세금계산서종류를 문서 값으로 → 선택 → 「매입세금계산서발행」(알림 없음 → 다시 조회) → 매입세금계산서번호를 taxno, stage 「매입세금계산서」.','(폼 v232) 서류 담기 — 저장은 누르지 않고 읽기만: 501596 그 줄 선택 → 전표정보 칸 + 그 줄 = erp_purcalcdocs/<문서 id>_calc · 「전표처리」 창(이미 처리된 줄은 그 전표가 열림) 칸 + 전표행 표 + 「출력」 오즈 「회계전표」 그림(jpeg data URL, img) = _slip · 527309 그 줄 「매입세금계산서」 = 527278 칸 + 세금계산서품목·입고품목 표 = _tax. 꼴 {calcId, kind, title, no, groups:[{t, f:[{k,v}]}], sheets:[{t, cols, rows:[{v:[…]}]}], img?, at} — 칸 이름은 화면 글자 그대로, 숨은 칸 뺌. 셋 다 담은 뒤 정산 문서 docs = {calc:1, slip:1, tax:1}(폼은 이 칸이 있을 때만 보기 단추).','status 완료 · agentNote. 전송 단추는 누르지 않습니다.'],
  unverified:['증빙 코드도움·지급방법 콤보·세금계산서종류 콤보의 영림원 목록 전체 — 11-13 시험 값 한 개씩만 봄','여러 입고 줄을 한 번에 정산·발행하는 것(한 장 묶기) — 시험 전, 지금은 한 건씩','전표정보 「적요」 — 넣지 않음','되돌리기(자동전표 「삭제」) — 시험 안 함']},
 prods:{method:'화면 입력(여러 화면 차례로)',note:'폼 v81. 화면은 1~13단계와 분리된 「생산/외주」 입구의 「주간생산계획입력·외주발주입력」 탭입니다. 설계안 = 설계안/생산외주-폼.md. 한 문서 = 생산 한 건. 폼이 저장 때 그 품목(제품이면 부속까지)의 앞 단계 완료를 봤으므로, 다른 품목의 대기·오류 때문에 건너뛰지 않습니다. rows = 공정마다 한 줄(제품이면 부속 줄 + 제품 줄). rows.qty 는 BOM 수량 그대로입니다(부속 재고로 줄이지 않음, 임시). wc = 사장님이 고른 업체, wcFirst = 우선순위 1 업체. (폼 v169) 양식 올리기로 생긴 문서는 fromSheet true 이고 wc = 우선순위 1 업체입니다. prodGap(배열)이 있으면 저장 때 그 품목 1~13단계가 덜 끝났던 문서이니, 영림원에서 품번·공정·외주거래처가 있는지 먼저 보고 없으면 넣지 말고 오류 + agentNote 로 둡니다. 입력 작업자가 쓰는 칸 = planNo · stage(계획·작업지시·외주발주) · rows.workNo · rows.orderNo. 폼은 stage 가 있는 문서를 못 지웁니다. 전표·정산·외주발주서출력·MAIL 은 누르지 않습니다.',
  how:['(폼 v100) dueEdit 가 있으면 사장님이 완료일을 고친 문서입니다. stage 까지 이미 영림원에 있으니 새로 만들지 말고 AGENTS.md 3-11 「완료일 고침」대로 합니다. dueEdit·dueLog·planNo·stage·rows.workNo 는 지우지 않습니다.','주간생산계획입력 500498: 사업단위 본사를 먼저 넣고 품번 itemNo · 생산계획수량 qty · 생산계획완료일 dueDate → 저장 → 일괄확정처리. stage 계획 · planNo.','kind 가 제품이면 줄 선택 + 반제품 생산계획 생성 → 저장. 나온 부속·수량을 rows 와 대조하고 다르면 멈춰 오류로 둡니다. 부속 줄을 확정합니다.','처리할 줄 선택 + 작업지시생성. 탭이 몇 분 멈출 수 있으니 다시 누르지 않습니다. rows.workNo. stage 작업지시.','외주계획 501608 → 외주발주입력 501617: rows 의 모든 공정을 한꺼번에 발주합니다(시험 전). 외주거래처가 wc 와 같은지 대조합니다. (폼 v214) 줄마다 납품창고를 rows.wh 로 바꿉니다(다음 공정 업체 창고 — 사장님 11-12·11-13). wh 가 「확인 못 함」이면 저장하지 말고 오류 + agentNote. wh 가 없는 옛 문서는 화면 기본 그대로. 저장 → 소요자재가져오기 → 저장. 다음 공정 소요자재에 재공품 줄이 있는지 봅니다. rows.orderNo. stage 외주발주. 막히면 멈추고 오류 + 화면 문구.','임시: 엣지 발주를 넣을 때 그 필름 소요수량을 자재이동 501125 외주불출로 본사 창고에서 엣지 업체 창고로 옮깁니다.','완료 + agentNote 에 번호.'],
  unverified:['전 공정 외주발주 한꺼번에 저장 — 시험 전(앞 공정 납품 전에 다음 공정 발주·소요자재가 되는지)','wc 가 wcFirst 와 다를 때 업체 바꾸는 화면 — 501634 · 502554 · 501617 시험 전. 다르면 오류로 둡니다','공정 3개 이상 · 조립 · 제품 입고 — 시험 전','같은 업체 줄이 발주서 한 장으로 묶이는지','납기일 · 생산부서 · 외주발주일 · 발주부서 · 발주담당자에 들어오는 값 — 화면 재확인','메뉴 경로 중간 단계 — OpenPageSeq 로 엽니다']},
 proddlvs:{method:'외주발주조회에서 넘겨 화면 입력(공정 차례대로) + 자재출고',note:'폼 v171. 화면은 「생산/외주」 입구의 「외주납품입력·자재출고입력」 탭입니다. 사장님 말씀 「아니다 그냥 발주된 제품만선택해서 각 단계가 남품된것으로 간주하는 입력하는 구조를 만들어줘」. 새 문서(all true): 폼 v172 부터 한 건 = 외주발주까지 등록된 생산(erp_prods, 모든 rows 에 orderNo) 하나의 공정 하나 납품(폼 v174 부터 rows = 같은 공정·같은 외주거래처 줄 모두(부속 여러 개), 머리에도 첫 줄 seq·proc·wc). 사장님 말씀 「입력폼 외주납품입력·자재출고입력 발주서를 클릭하면 저장목록이 생성되는데 이것을 각 공정별 분리 등록하게 나눠줄 수 있나요?」. 생산 하나를 고르면 남은 공정마다 한 건씩 createdAt 차례(부속 줄 다음 제품 줄)로 쌓입니다. 같은 prodId 의 앞 공정 문서가 완료된 뒤 처리합니다(임시 — 공정별 문서를 따로 넣는 것은 시험 전). v171 문서는 rows 가 여러 줄(전 공정 한 건)일 수 있고 처리는 같습니다. 공정마다 남은 발주 수량 전부를 납품한 것으로 봅니다. 사장님 값 = dlvDate 외주납품일(영림원 칸) · stmtNo·stmtAmt 명세서 번호·금액(폼 기록만, 영림원 칸 확인 전이니 넣지 않음). 머리 = prodId(erp_prods 문서 id) · planNo · kind · itemNo · itemName · qty. rows = 공정마다 한 줄(erp_prods rows 차례 = 부속 줄 다음 제품 줄): itemNo · itemName · seq · proc · wc · workNo · orderNo · dlvQty 납품수량 · last, 그리고 다음 공정 업체가 다를 때만 moveKind(재공품·완성 부속 — 폼 v214 부터는 erp_prods 줄에 납품창고 wh 가 없는 옛 생산만. wh 가 있으면 외주발주 때 납품창고가 다음 공정 업체 창고라 출고가 없습니다) · wipNo(보낼 품번) · toWc(받는 업체) · nextProc · toWorkNo(다음 공정 작업지시번호). moveKind 가 빈 줄은 출고가 없습니다(마지막 공정 또는 같은 업체). 입력 작업자가 쓰는 칸 = rows.dlvNo · rows.inNo · rows.outNo · rows.stock 과 agentNote. 원장은 구매납품 때 외주업체 창고에 들어와 있고 엣지필름은 외주발주 때 옮겼으니(사장님 11-10, 사장님-규칙.md 「원장·엣지필름 창고」) 여기서 출고하는 것은 재공품·완성 부속뿐입니다. 옛 문서(all 없음) = 공정 하나의 납품 한 번(v81~v170), 처리는 옛 how 그대로(AGENTS.md 3-11). 정산·전표는 하지 않습니다.',
  how:['prodId 의 erp_prods 문서가 완료(외주발주·필름 이동까지)여야 합니다. 대기·진행중이면 건너뜁니다. 문서가 없으면 오류.','rows 를 그 차례대로(품목마다 seq 순서, 부속 줄을 모두 끝낸 뒤 제품 줄) 처리합니다. dlvNo 가 이미 있는 줄은 건너뜁니다(멈췄다 다시 할 때). 줄마다 끝나면 그 줄 칸을 바로 문서에 적습니다(status 진행중 그대로).','줄마다 외주납품: 501614 로 같은 납품이 이미 있는지 봅니다 → 외주발주조회 501610 에서 orderNo 줄 선택 + 외주납품 → 501613 외주납품일 dlvDate · 납품수량 dlvQty → 모든 칸 대조 → 저장. 번호 칸으로 확인해 rows.dlvNo. 입고는 저장 때 저절로 됩니다(501614 입고완료 → rows.inNo). 시트 오류는 저장 전에 MutationObserver 로 모읍니다.','그 줄에 moveKind 가 있으면 다음 줄을 납품하기 전에 자재출고: 자재출고요청현황 500938 을 toWorkNo 로 조회 → nextProc 줄 선택 + 출고처리 → 자재출고입력 500940 · 출고유형 외주출고 · 입고창고 = toWc 대조 · wipNo 줄 출고창고 = wc · 금회출고수량 = dlvQty · 다른 자재 줄은 요청수량 그대로(0·행삭제 안 됨) → 저장 → rows.outNo. 원장·필름 줄 출고창고는 바꾸지 않습니다.','501186 재공재고 · 501179 창고별 재고로 앞 업체가 줄고 다음 업체에 생겼는지 대조해 rows.stock 에 짧게 적습니다.','「현재고가 부족하여」 등으로 막히면 그 줄에서 멈추고 오류 + agentNote 에 품번·공정·화면 문구 그대로. 다 되면 완료 + agentNote 에 번호.'],
  unverified:['한 생산의 전 공정을 이어서 납품·출고 — 공정 하나씩은 11-06 시험됨, 4제품 전체는 시험 전','완성 부속을 조립 업체로 출고(조립 작업지시로 500938 에 나오는지 · 다른 부속 줄이 함께 나올 때) — 시험 전','외주납품일이 외주발주일보다 앞일 때 막히는지 — 시험 전','명세서 번호·금액이 들어갈 영림원 칸','납품부서 · 납품담당자 · 납품구분 값']},
 prodmoves:{method:'자재출고요청현황에서 넘겨 화면 입력',note:'폼 v81, v84 완성 부속. 외주납품입력·자재출고입력 탭 카드의 [재공품 자재출고입력]·[완성 부속 자재출고입력] 한 번 = 문서 하나. kind = 재공품(옛 문서는 칸 없음) · 완성 부속. wipNo = 보낼 품번(재공품 품번 또는 부속 품번). fromWc 와 toWc 가 같으면 폼은 문서를 만들지 않습니다. 재공품을 실제로 보내는 날 사장님이 누릅니다. 외주발주·납품과 뗀 까닭 = 재공품은 다음 공정이 시작되기 전까지 현재 공정 창고에 보여야 합니다. fromWc = 앞 공정 업체 창고, toWc = 다음 공정 업체 창고, qty = 앞 공정 납품 합 - 이미 보낸 합, wipNo = 재공품 품번. 입력 작업자가 쓰는 칸 = outNo · stock. 임시: 재공품 이동은 자재출고로 합니다(자재이동 501125·이동입력 501096 에는 재공품이 안 잡힘). 폼 v171 부터 이 문서를 만드는 단추가 없습니다 — 자재출고는 erp_proddlvs 전 공정 납품 문서(all) 처리 안에서 합니다. 이 컬렉션에는 옛 문서만 있습니다.',
  how:['같은 prodId·itemNo·seq 의 erp_proddlvs 완료 합이 이 문서까지의 출고 합 이상이어야 합니다. 아니면 건너뜁니다. 문서가 없으면 오류.','자재출고요청현황 500938: 작업지시번호 workNo 로 조회 → 다음 공정(nextProc) 줄 선택 + 출고처리 → 500940.','출고유형 외주출고 · 입고창고가 toWc 와 같은지 대조. 재공품 줄 출고창고를 fromWc 로 바꾸고 금회출고수량을 qty 로 맞춥니다. 다른 자재 줄은 요청수량 그대로 둡니다(0 은 안 됨).','저장 → outNo. 501186 에서 앞 업체 재공품이 줄고 다음 업체에 생겼는지 대조해 stock 에 적고 완료.'],
  unverified:['kind 완성 부속 출고 — 시험 전. 조립 작업지시 workNo 로 500938 에서 나오는지, 출고창고를 fromWc 로 바꿀 수 있는지. 첫 건은 화면을 보고 결과를 화면별-요령.md 에 적습니다','금회출고수량을 요청수량과 다르게 저장(나눠 납품) — 시험 전','다음 공정 발주가 앞 공정 납품 전에 저장되어 있을 때 출고가 되는지 — 시험 전','재공품이 자재 표와 공정품 표 중 어디에 나오는지 · 출고일 · 출고담당자 · 출고구분 값']}
};
/* v23 영림원에서 불러오기 — 규약(erp-spec.json 의 imports). 폼은 영림원에 접속할 수 없어 요청만 erp_imports 에 「대기」로 쌓고,
   입력 작업자가 영림원 조회 화면을 읽기 스크립트로 읽어 폼에 없는 것만 넣는다(입력작업자/AGENTS.md 「불러오기 요청 처리 순서」).
   fieldMap 값 = 영림원 조회 화면 칸 이름 그대로(11-01 실제 화면). noRead = 그 화면에 칸이 없어 못 읽는 폼 칸. */
var IMPORT_SPEC={collection:'erp_imports',statuses:['대기','진행중','완료','오류'],
  request:{stepKey:'폼 단계 키(버튼을 누른 단계)',stepTitle:'단계 이름',steps:'읽을 단계 키 배열(8단계는 processes, flows 둘)',only:'all = 전체(기본) | T = 이름이 T로 시작하는 것만',
    mode:'count = 건수 먼저 보기(폼에 아무것도 안 씀) | import = 불러오기',status:'대기 → 진행중 → 완료 | 오류',agentNote:'결과 요약(단계마다 영림원 n건 · 폼에 없음 · 같음 · 다름, 다른 점 목록)',
    result:'{단계 키: {읽음, 폼에없음, 같음, 다름, 넣음, 영림원에없음, 지움, 지운것, 남김, 멈춤}}',createdAt:'ISO 시각',doneAt:'ISO 시각'},
  imported:{status:'완료',source:'영림원',agentNote:'영림원에서 불러옴(MM-DD)',importedAt:'ISO 시각',importId:'요청 문서 id',createdAt:'ISO 시각',route:'{screen, specRef, from:「영림원 불러오기」}'},
  rules:['원천은 영림원에 실제 저장된 자료다(조회 화면에서 읽은 값). 영림원에는 아무것도 저장·삭제하지 않는다.',
    '폼에 같은 열쇠(match)가 없으면 영림원 값으로 새 문서를 넣는다(status 완료, source 영림원).',
    '같은 열쇠가 있으면 덮어쓰지 않는다. 값이 같으면 건너뛰고, 다르면 그 문서의 ylwDiff 칸에만 차이를 적는다(다른 칸·status·agentNote 는 그대로). 차이 목록은 요청 agentNote 에도 적는다.',
    '(v106) 읽은 범위(steps 마다 그 단계 결과 · only · 읽기 스크립트의 기간) 안에서 폼에는 status 완료로 있는데 영림원 조회에 없는 문서는 모든 steps 를 다 읽은 뒤 지운다(지우기 직전 다시 읽어 완료일 때만). 앞 문서는 그 뒤 문서가 모두 같은 불러오기에서 지워질 때만 지운다. 영림원 0건이거나 지울 것이 5건 넘고 범위 안 완료의 30% 를 넘으면 그 단계는 지우지 않고 멈춘다(작업자가 화면을 확인한 뒤에만 allowEmpty·allowMany). 대기·진행중·오류·수정대기 문서는 대상이 아니다. 지운 것은 result 지움·지운것 과 agentNote 에. count 는 세기만.',
    'noRead 칸은 읽지도 비교하지도 않는다(불러온 문서에 그 칸이 없다).',
    '같은 단계의 요청이 대기·진행중이면 폼이 새 요청을 막는다.',
    'steps 가 여럿이면 적힌 순서대로 읽는다. link 가 있는 단계는 앞 단계 문서를 찾아 그 값을 채운다. 앞 문서를 못 찾으면 넣지 않고 agentNote 에 적는다.',
    'check 가 있는 단계는 기록에 조회 칸이 다 없다(⏳ 화면 확인 필요). 입력 작업자가 그 조회 화면을 먼저 열어 칸을 보고 화면별-요령.md 에 적은 뒤 처리한다. 화면에서 못 본 칸은 읽지 않고 noRead 로 옮긴다.'],
  steps:{
   vendors:{screen:'거래처조회',page:500373,sheet:'SS1',script:'입력작업자/스크립트/거래처조회-읽기.js',read:'ylw.read.vendors',match:'name',
     query:'등록일 시작을 x 로 비우고 조회(거래처상태 조건 기본 정상)',
     fieldMap:{sangho:'상호',name:'거래처',state:'거래처상태',credit:'신용등급',bizno:'사업자번호',rep:'대표자성명',tel:'전화번호',biztype:'업태',bizitem:'종목',kinds:'거래처종류'},noRead:['region','corp']},
   depts:{screen:'부서등록',page:2720412,sheet:'SS1',script:'입력작업자/스크립트/부서등록-읽기.js',read:'ylw.read.depts',match:'name',query:'「조회」(조회조건 부서사용기간 오늘~ · 사용여부 사용)',
     fieldMap:{name:'부서명',short:'부서약명',eng:'영문부서명',engShort:'영문부서약명',start:'시작일',end:'종료일',level:'부서레벨',type:'부서구분',tel:'부서전화번호',fax:'부서팩스번호',tax:'사업자번호명',unit:'사업단위',local:'지방세사업장',email:'이메일',memo:'비고',sort:'순서'},noRead:[]},
   warehouses:{screen:'창고등록',page:501081,sheet:'SS1',script:'입력작업자/스크립트/창고등록-읽기.js',read:'ylw.read.warehouses',match:'name',query:'열면 사업단위 본사로 저절로 조회됨(조회조건 창고구분·사용여부 빈칸)',
     fieldMap:{name:'창고명',group:'창고그룹',dept:'현장부서',cust:'외주거래처',consign:'위탁거래처',emp:'담당자',type:'창고구분',notUse:'사용안함'},noRead:[]},
   workcenters:{screen:'워크센터등록',page:500226,sheet:'SS1',script:'입력작업자/스크립트/워크센터등록-읽기.js',read:'ylw.read.workcenters',match:'name',query:'열면 사업단위 본사로 저절로 조회됨',
     fieldMap:{unit:'(조회조건) 사업단위',name:'워크센터',dept:'생산부서',kind:'워크센터구분',vendor:'외주거래처',capa:'Capa산정구분',start:'시작일',end:'종료일',whMat:'자재출고창고',whProd:'제상품출고창고',whDeliv:'납품창고',whSite:'현장창고',whIn:'생산입고창고',whSemi:'생산입고창고(반제품)'},noRead:[]},
   items:{screen:'품목조회',page:500260,sheet:'SS1',script:'입력작업자/스크립트/품목조회-읽기.js',read:'ylw.read.items',match:'code',query:'품목정보 탭, 기본 조건(품목상태 사용)으로 조회 — 1,568줄(11-01)',
     fieldMap:{name:'품명',code:'품번',spec:'규격',eng:'영문명',asset:'품목자산분류',state:'품목상태',unit:'기준단위',small:'품목소분류',io:'내외자구분',imp:'중요도',rep:'대표품목'},noRead:[]},
   classes:{screen:'품목대중소분류정의',page:502365,sheet:'확인 못 함(대·중·소 표 셋)',script:'없음 — 첫 요청 때 화면을 보고 만든다',read:'ylw.read.classes',match:'kind + name(소분류)',query:'품목구분 제상품·자재를 각각 조회',
     fieldMap:{kind:'품목구분',big:'대분류',mid:'중분류',name:'소분류',use:'사용여부'},noRead:[]},
   materials:{screen:'자재조회',page:500261,sheet:'SS1',script:'없음 — 첫 요청 때 품목조회-읽기.js 꼴로 만든다',read:'ylw.read.materials',match:'code',query:'기본 조건으로 조회 — 원자재 71줄(11-01)',
     fieldMap:{name:'자재명',code:'자재번호',spec:'규격',eng:'영문명',asset:'품목자산분류',state:'자재상태',io:'내외자구분',imp:'중요도',unit:'기준단위',small:'자재소분류'},noRead:[]},
   processes:{screen:'공정등록',page:500173,sheet:'SS',script:'입력작업자/스크립트/공정등록-읽기.js',read:'ylw.read.processes',match:'name',query:'열면 저절로 조회됨',
     fieldMap:{name:'공정명',memo:'특이사항',inspect:'공정검사여부'},noRead:[]},
   flows:{screen:'공정흐름유형등록',page:500228,sheet:'SS1 + 상세 SS2',script:'입력작업자/스크립트/공정흐름유형등록-읽기.js',read:'ylw.read.flows',match:'name',query:'열면 저절로 조회됨. 상세는 스크립트가 흐름마다 연다(행 번호 더블클릭과 같은 함수). 상세 공정까지 rows 로 담는다(상세 0줄 = rows 빈 배열 = 폼에서 공정 없음). 폼의 불러온 흐름이 rows 가 비었거나 없으면 그 rows 만 채운다(폼 v53)',
     fieldMap:{name:'공정흐름유형',memo:'특이사항'},rowFieldMap:{seq:'공정순서',proc:'공정',next:'후속공정순서',last:'최종공정여부'},noRead:[]},
   boms:{screen:'BOM등록조회-모품목기준 + BOM등록',page:'502519 + 500145',sheet:'SS + SSNew',script:'입력작업자/스크립트/BOM등록-읽기.js',read:'ylw.read.boms',match:'pcode + pver',
     query:'502519 최초작성일 두 칸을 x 로 비우고 조회 → 모품목마다 500145 제품번호에 품번 + Enter(스크립트가 함)',
     fieldMap:{pname:'모품목명',pcode:'모품목번호',pspec:'규격',pver:'BOM차수'},rowFieldMap:{proc:'(상위품목) 공정',order:'표시순서',cname:'품명',ccode:'품번',cspec:'규격',cver:'BOM차수',inunit:'투입단위',qn:'소요량(분자)',qd:'소요량(분모)',hasSub:'하위유무'},noRead:[]},
   itemflows:{screen:'품목별공정흐름유형등록',page:500272,sheet:'SS',script:'없음 — 첫 요청 때 공정등록-읽기.js 꼴로 만든다',read:'ylw.read.itemflows',match:'code + flow',query:'조건을 비우고 조회 — 552줄(조립 51·가공 501, 11-04)',
     fieldMap:{name:'품명',code:'품번',spec:'규격',flow:'공정흐름유형'},noRead:[]},
   itemmats:{screen:'제품별공정별소요자재일괄등록 「일괄삭제」 탭',page:525162,sheet:'SS2',script:'없음 — 첫 요청 때 공정등록-읽기.js 꼴로 만든다',read:'ylw.read.itemmats',match:'code + rev',query:'「일괄삭제」 탭으로 바꾸고 조회 — 공정차수별 등록 내역이 나온다(도움말). 11-04 T-al 0줄. 제품번호를 넣고 화면 「조회」를 누른다',
     fieldMap:{name:'제품명',code:'제품번호',spec:'제품규격',rev:'공정차수'},noRead:['bomRev','flow','procs','mats']},
   itemwcs:{screen:'제품별공정별워크센터일괄수정',page:525145,sheet:'SS',script:'없음 — 첫 요청 때 공정등록-읽기.js 꼴로 만든다',read:'ylw.read.itemwcs',match:'code + rev + proc + wc',query:'조건을 비우고 조회 — 552줄(공정마다 1줄, 11-04). T 만 볼 때는 제품번호에 T-al',
     fieldMap:{name:'제품명',code:'제품번호',spec:'제품규격',rev:'공정차수',proc:'공정',wc:'워크센터',tunit:'시간단위',time:'표준작업시간',rank:'우선순위'},noRead:['seq']},
   contracts:{screen:'외주계약조회',page:501604,sheet:'SS1',script:'입력작업자/스크립트/외주계약조회-읽기.js',read:'ylw.read.contracts',match:'vendor (외주거래처 하나 = 문서 하나. 폼 v66 부터 한 업체 문서가 여럿일 수 있어, 비교가 어긋나면 덮어쓰지 말고 줄 pcode·seq·proc·from 으로 사람이 봅니다)',query:'사업단위 본사·최종계약 체크(기본)로 조회 — 11-01 테스트 서버 0줄',
     fieldMap:{unit:'(조회조건) 사업단위',vendor:'외주거래처'},rowFieldMap:{prod:'품명',pcode:'품번',seq:'공정차수',proc:'공정',oname:'외주품명',ocode:'외주품번호',cur:'통화명',basis:'정산기준',price:'외주단가',from:'적용시작일'},noRead:['rows.unit','rows.vat']},
   /* v85 수입·구매·생산 페이지. 화면 번호·칸 = 입력작업자/화면별-요령.md·설계안에 적힌 것만. check = ⏳ 화면 확인 필요 */
   imporders:{screen:'수입Order 조회 + 수입Order 품목조회',page:'확인 못 함 + 501058',sheet:'확인 못 함',script:'없음 — 첫 요청 때 화면을 보고 만든다',read:'ylw.read.imporders',match:'pono',onlyT:'P/O No. 또는 수입처가 T 로 시작',
     check:'⏳ 화면 확인 필요 — 조회 화면 번호·표의 칸·시트·조회 조건이 기록에 다 없다. 기록으로 본 501058 칸은 일자·번호·관리번호·수입구분·수입처·통화·환율·가격조건·부서·담당자·품명·품번·단위·단가·수량·금액·선적예정일·특이사항·수입처번호·규격·제조사·Remarks 이고, 아래 칸 이름은 입력 화면 501054 글자다.',query:'⏳ 확인 못 함',
     fieldMap:{podate:'P/O Date',pono:'P/O No.',vendor:'수입처',term:'가격조건',cur:'통화',rate:'환율'},rowFieldMap:{cname:'품명',ccode:'품번',cspec:'규격',unit:'단위',price:'단가',qty:'수량',maker:'제조사',shipdue:'선적예정일',memo:'특이사항'},noRead:[]},
   imppays:{screen:'수입Payment 조회 + 수입Payment 품목조회',page:'확인 못 함 + 501064',sheet:'확인 못 함',script:'없음 — 첫 요청 때 화면을 보고 만든다',read:'ylw.read.imppays',match:'payno',onlyT:'Payment No. 또는 수입처가 T 로 시작',
     check:'⏳ 화면 확인 필요 — 조회 화면 번호·표의 칸·시트·조회 조건이 기록에 다 없다. 아래 칸 이름은 입력 화면 501060 글자다.',query:'⏳ 확인 못 함',
     link:{poId:'같은 pono 의 erp_imporders 문서 id'},
     fieldMap:{paydate:'Payment Date',payno:'Payment No.',pono:'P/O No.',vendor:'수입처',term:'가격조건',cur:'통화',rate:'환율'},rowFieldMap:{cname:'품명',ccode:'품번',cspec:'규격',unit:'단위',price:'단가',qty:'수량',maker:'제조사',shipdue:'선적예정일',memo:'특이사항'},noRead:[]},
   impinvs:{screen:'수입Invoice 조회 + 수입Invoice 품목조회',page:'확인 못 함 + 501052',sheet:'확인 못 함',script:'없음 — 첫 요청 때 화면을 보고 만든다',read:'ylw.read.impinvs',match:'invno',onlyT:'InvoiceNo. 또는 수입처가 T 로 시작',
     check:'⏳ 화면 확인 필요 — 조회 화면 번호·표의 칸·시트·조회 조건이 기록에 다 없다. 아래 칸 이름은 입력 화면 501065 글자다. Payment 번호가 조회 표에 있는지 확인 못 함.',query:'⏳ 확인 못 함',
     link:{payId:'같은 payno 의 erp_imppays 문서 id'},
     fieldMap:{invdate:'Invoice Date',invno:'InvoiceNo.',payno:'(확인 못 함) Payment No.',pono:'P/O No.',vendor:'수입처',term:'가격조건',cur:'통화',rate:'환율'},rowFieldMap:{cname:'품명',ccode:'품번',cspec:'규격',unit:'단위',price:'단가',qty:'수량',maker:'제조사',shipdue:'선적예정일',memo:'특이사항'},noRead:[]},
   impbls:{screen:'B/L 조회 + B/L 품목조회',page:'501068 + 501077',sheet:'확인 못 함',script:'없음 — 첫 요청 때 화면을 보고 만든다',read:'ylw.read.impbls',match:'blno',onlyT:'B/L No. 또는 수입처가 T 로 시작',
     check:'⏳ 화면 확인 필요 — 조회 표의 칸·시트·조회 조건이 기록에 다 없다. 기록으로 본 501077 칸은 B/L Date·B/L No.·선적일자뿐이고, 아래 칸 이름은 입력 화면 501067 글자다.',query:'⏳ 확인 못 함',
     fieldMap:{bldate:'B/L Date',blno:'B/L No.',shipdate:'선적일자',vendor:'수입처',term:'가격조건',cur:'통화',rate:'환율'},rowFieldMap:{cname:'품명',ccode:'품번',cspec:'규격',unit:'단위',price:'단가',qty:'수량'},noRead:[]},
   impins:{screen:'수입입고 품목조회',page:501073,sheet:'확인 못 함',script:'없음 — 첫 요청 때 화면을 보고 만든다',read:'ylw.read.impins',match:'blno (폼은 B/L 하나에 입고 문서 하나)',onlyT:'B/L No. 또는 수입처가 T 로 시작',
     check:'⏳ 화면 확인 필요 — 조회 표의 칸·시트·조회 조건이 기록에 다 없다. 기록으로 본 501073 칸은 입고일·입고창고·단가·수량뿐이고, 나머지 이름은 입력 화면 501071 글자다.',query:'⏳ 확인 못 함',
     link:{blId:'같은 blno 의 erp_impbls 문서 id','rows.blqty':'그 문서 같은 품번 줄의 qty'},
     fieldMap:{blno:'B/L No.',vendor:'수입처',indate:'입고일',wh:'입고창고'},rowFieldMap:{cname:'품명',ccode:'품번',cspec:'규격',unit:'단위',price:'단가',qty:'수량'},noRead:[]},
   purprices:{screen:'구매단가등록',page:501868,sheet:'SS',script:'없음 — 첫 요청 때 공정등록-읽기.js 꼴로 만든다',read:'ylw.read.purprices',match:'vendor + code + from',onlyT:'구매거래처 또는 품번이 T 로 시작',
     query:'최종단가만조회를 끄고 나머지 조건을 비운 뒤 조회(켜 두면 품목마다 최종 단가만 나온다). 입력 화면이므로 저장·행삭제를 누르지 않는다. 11-06 최종단가만조회 켬 조회 0줄',
     fieldMap:{vendor:'구매거래처',name:'품명',code:'품번',spec:'규격',unit:'단위',io:'내외자구분',cur:'통화',price:'단가',minqty:'구매최소수량',stepqty:'구매간격수량',from:'적용시작일',memo:'특이사항',maker:'제조사',days:'조달일수'},noRead:[]},
   purchases:{screen:'구매요청품목 + 구매품의조회 + 구매발주조회',page:'501565 + 501569 + 501578',sheet:'확인 못 함',script:'없음 — 첫 요청 때 화면을 보고 만든다',read:'ylw.read.purchases',match:'reqno',onlyT:'품번이 T 로 시작',
     check:'⏳ 화면 확인 필요 — 세 조회 표의 칸·시트·조회 조건이 기록에 없다. 아래 칸 이름은 입력 화면 501563·501568·501576 글자다. 501578 첫 줄은 합계 줄이고, 501569 는 품의당 한 줄이라 거래처 칸에 첫 거래처만 보인다. 줄마다 단가를 읽을 품의 품목 화면은 번호가 기록에 없다.',query:'⏳ 확인 못 함',
     link:{stage:'요청번호만 있으면 요청 · 품의번호가 있으면 품의 · 발주번호가 있으면 발주',pos:'발주마다 {pono, vendor}. 폼 구매납품입력 탭이 이 칸으로 발주를 고른다'},
     fieldMap:{reqdate:'요청일',reqno:'요청번호',apprno:'품의번호'},rowFieldMap:{ccode:'품번',cname:'품명',cspec:'규격',unit:'단위',qty:'요청수량',duedate:'납기요청일',wh:'창고',vendor:'구매거래처',price:'단가'},noRead:[]},
   purreqs:{screen:'구매요청품목',page:501565,sheet:'확인 못 함',script:'없음 — 첫 요청 때 화면을 보고 만든다',read:'ylw.read.purreqs',match:'reqno',onlyT:'품번이 T 로 시작',
     check:'⏳ 화면 확인 필요 — 품의가 없는 요청만 이 단계로 넣는다(품의까지 간 요청은 한 번에 탭 purchases 와 겹치지 않게 넣지 않는다). 조회 표의 칸·시트·조회 조건과 품의 여부를 보는 칸이 기록에 없다.',query:'⏳ 확인 못 함',
     fieldMap:{reqdate:'요청일',reqno:'요청번호'},rowFieldMap:{ccode:'품번',cname:'품명',cspec:'규격',unit:'단위',qty:'요청수량',duedate:'납기요청일',wh:'창고',vendor:'구매거래처'},noRead:[]},
   purapprs:{screen:'구매품의조회',page:501569,sheet:'확인 못 함',script:'없음 — 첫 요청 때 화면을 보고 만든다',read:'ylw.read.purapprs',match:'apprno',onlyT:'품번이 T 로 시작',
     check:'⏳ 화면 확인 필요 — 폼 erp_purreqs 완료 문서와 요청번호로 이어지는 품의 중 발주가 없는 것만 넣는다. 줄마다 단가를 읽을 품의 품목 화면 번호가 기록에 없다.',query:'⏳ 확인 못 함',
     link:{reqId:'reqno 가 linkReqno 와 같은 erp_purreqs 문서 id'},
     fieldMap:{linkReqno:'요청번호',apprno:'품의번호',apprdate:'품의일'},rowFieldMap:{ccode:'품번',cname:'품명',qty:'요청수량',wh:'창고',vendor:'구매거래처',price:'단가'},noRead:[]},
   purords:{screen:'구매발주조회',page:501578,sheet:'확인 못 함',script:'없음 — 첫 요청 때 화면을 보고 만든다',read:'ylw.read.purords',match:'linkApprno',onlyT:'품번이 T 로 시작',
     check:'⏳ 화면 확인 필요 — 폼 erp_purapprs 완료 문서와 품의번호로 이어지는 발주만 넣는다. 501578 첫 줄은 합계 줄이다.',query:'⏳ 확인 못 함',
     link:{apprId:'apprno 가 linkApprno 와 같은 erp_purapprs 문서 id',pos:'발주마다 {pono, vendor}'},
     fieldMap:{linkApprno:'품의번호',podate:'발주생성일'},rowFieldMap:{ccode:'품번',qty:'요청수량',wh:'창고',vendor:'구매거래처',price:'단가'},noRead:[]},
   pomods:{screen:'구매발주조회',page:501578,sheet:'확인 못 함',script:'없음 — 첫 요청 때 화면을 보고 만든다',read:'ylw.read.purords',match:'pono',onlyT:'품번이 T 로 시작',
     check:'⏳ 화면 확인 필요 — 발주번호별 지금 발주수량을 읽는다. 501578 첫 줄은 합계 줄이다.',query:'⏳ 확인 못 함',
     link:{dlvId:'이 수정을 부른 erp_purdelvs 문서 id'},
     fieldMap:{pono:'발주번호',vendor:'구매거래처'},rowFieldMap:{ccode:'품번',qty:'발주수량'},noRead:[]},
   purdelvs:{screen:'납품조회',page:501585,sheet:'확인 못 함',script:'없음 — 첫 요청 때 화면을 보고 만든다',read:'ylw.read.purdelvs',match:'dlvno',onlyT:'품번이 T 로 시작',
     check:'⏳ 화면 확인 필요 — 납품 한 건에 한 줄이고 발주번호 칸 PONo 가 있다는 기록뿐이다. 표의 칸·시트·조회 조건과 줄마다 읽을 품목 화면 번호가 기록에 없다. 아래 칸 이름은 입력 화면 501583 글자다.',query:'⏳ 확인 못 함',
     link:{purId:'pos 에 같은 pono 가 있는 erp_purchases 문서 id','rows.poqty':'그 문서 같은 구매거래처·품번 줄의 qty'},
     fieldMap:{pono:'발주번호',vendor:'구매거래처',dlvdate:'납품일',dlvno:'납품번호'},rowFieldMap:{cname:'품명',ccode:'품번',cspec:'규격',unit:'단위',price:'단가',qty:'납품수량',wh:'창고'},noRead:[]},
   purcalcs:{screen:'구매입고정산처리 + 매입세금계산서발행(구매)',page:'501596 + 527309',sheet:'SS1 + SS1',script:'없음 — 첫 요청 때 화면을 보고 만든다',read:'ylw.read.purcalcs',match:'dlvno',onlyT:'품번이 T 로 시작',
     check:'11-14 화면 확인 — 501596 SS1 칸 DelvInNo·DelvNo(숨김)·PONo(숨김)·TaxDate·PayDate·EvidName·SMPayTypeName·SlipId, 527309 SS1 칸 BillNo·BillDate·SlipMstID·BillKindName. 정산일(AccDate)이 빈 줄 = 정산 전.',query:'입고일 범위 · 사업단위 본사',
     link:{dlvId:'dlvno 가 같은 erp_purdelvs 문서 id'},
     fieldMap:{dlvno:'납품번호(DelvNo, 숨은 칸)',inno:'입고번호',vendor:'구매거래처',taxdate:'세금계산서일',paydate:'지급예정일',evid:'증빙',paytype:'지급방법',slipno:'전표번호',taxno:'매입세금계산서번호',billdate:'발행일',billkind:'세금계산서종류'},rowFieldMap:{cname:'품명',ccode:'품번',cspec:'규격',price:'입고단가',qty:'입고수량',wh:'창고'},noRead:[]},
   prods:{screen:'주간생산계획조회 + 작업지시조회 + 외주발주품목조회',page:'500499 + 500880 + 501611',sheet:'SS + SSWorkOrder + SS',script:'없음 — 첫 요청 때 공정등록-읽기.js 꼴로 만든다',read:'ylw.read.prods',match:'planNo',onlyT:'품번이 T 로 시작',
     query:'세 화면 모두 필수 날짜 칸이 있다. 사업단위 본사 · 날짜를 자료가 다 들어오게 넓혀 조회. 500880·501611 줄은 생산계획번호·작업지시번호로 잇는다. 생산계획번호 끝이 -숫자 인 반제품 계획은 앞 번호 문서의 rows 로 합친다. 작업지시가 없는 계획은 넣지 않고 건수만 agentNote 에 적는다',
     link:{kind:'품목자산분류 제품 = 제품 · 반제품 = 부속',last:'rows.seq 와 rows.last 는 조회 표에 칸이 없어 같은 품번·공정의 완료 erp_itemmats 문서 procs 에서 읽는다. 못 찾으면 그 생산을 넣지 않는다',stage:'외주발주번호까지 있으면 외주발주 · 없으면 작업지시'},
     fieldMap:{planNo:'생산계획번호',itemName:'품명',itemNo:'품번',qty:'생산계획수량',dueDate:'생산계획완료일'},rowFieldMap:{itemName:'제품명',itemNo:'제품번호',proc:'공정',wc:'워크센터',qty:'지시수량',workNo:'작업지시번호',orderNo:'(501611) 외주발주번호'},noRead:['rows.wcFirst','rows.wh']},
   proddlvs:{screen:'외주납품품목조회 + 외주입고품목조회',page:'501631 + 501624',sheet:'SS + SS',script:'없음 — 첫 요청 때 공정등록-읽기.js 꼴로 만든다',read:'ylw.read.proddlvs',match:'dlvNo',onlyT:'외주품번호가 T 로 시작',
     query:'두 화면 모두 필수 날짜 칸이 있다. 사업단위 본사 · 날짜를 자료가 다 들어오게 넓혀 조회. 501631 은 외주납품, 501624 는 외주입고번호를 읽어 작업지시번호·외주품번호로 잇는다',
     link:{prodId:'rows.workNo 가 같은 erp_prods 문서 id',itemNo:'같은 작업지시번호의 rows 중 외주품번호가 맞는 줄. 앞 공정 = 품번_공정순서 · 마지막 공정 = 품번',seq:'그 줄의 seq',proc:'그 줄의 proc',orderNo:'그 줄의 orderNo'},
     fieldMap:{dlvNo:'외주납품번호',dlvDate:'외주납품일',wc:'외주거래처',workNo:'작업지시번호',dlvQty:'납품수량',inNo:'(501624) 외주입고번호'},noRead:['stmtNo','stmtAmt','stock']},
   prodmoves:{screen:'자재출고 조회 화면',page:'확인 못 함',sheet:'확인 못 함',script:'없음 — 첫 요청 때 화면을 보고 만든다',read:'ylw.read.prodmoves',match:'outNo',onlyT:'품번이 T 로 시작',
     check:'⏳ 화면 확인 필요 — 자재출고를 조회하는 화면의 번호가 기록에 없다. 기록에 있는 것은 입력 화면 500940 과 요청 현황 500938 뿐이다. 아래 칸 이름은 500940 글자다.',query:'⏳ 확인 못 함',
     link:{prodId:'workNo 가 같은 erp_prods 문서 id',kind:'재공품 품번(품번_공정순서) = 재공품 · 부속 품번 = 완성 부속',seq:'prods rows 에서 보낸 공정의 seq',nextSeq:'prods rows 에서 받는 공정의 seq'},
     fieldMap:{outNo:'출고번호',toWc:'입고창고',workNo:'작업지시번호',fromWc:'출고창고',qty:'금회출고수량'},noRead:['stock']},
   setitems:{screen:'세트구성품조회 또는 세트구성품등록',page:'확인 못 함 + 502184',sheet:'확인 못 함',script:'없음 — 첫 요청 때 화면을 보고 만든다',read:'ylw.read.setitems',match:'pcode',onlyT:'세트품번이 T 로 시작',
     check:'⏳ 화면 확인 필요 — 세트구성품조회 화면은 메뉴 검색으로 이름만 봤다(11-14). 세트구성품등록 502184 는 왼쪽 줄 더블클릭으로 오른쪽 구성품을 읽는다. 아래 칸 이름은 502184 글자다.',query:'⏳ 확인 못 함',
     fieldMap:{pname:'세트품명',pcode:'세트품번',pspec:'세트품규격',unit:'기준단위',autoin:'판매출고시세트자동입고'},rowFieldMap:{cname:'세트구성품명',ccode:'세트구성품번',cspec:'세트구성품규격',cunit:'구성품단위',qty:'구성품수량',ratio:'단가 비율',wh:'기본창고'},noRead:[]},
   stocks:{screen:'창고별 재고조회',page:501179,sheet:'SS1',script:'입력작업자/스크립트/재고-읽기.js',read:'ylw.stock.run(요청)',collection:'erp_stocks',match:'재고기준 + 품목자산분류(문서 id 「실재고_원자재」)',onlyT:'품번이 T 로 시작',
     query:'물류 › [물류] 재고현황 › 창고별 재고현황 › 창고별재고. 사업단위 본사 · 기준일 = 요청 date · 재고기준 = 요청 basis(실재고·자산재고) · 품목자산분류 빈칸 · 0수량 조회여부 끔 · 단위조회기준 기준단위 → 조회 (폼 v102)',
     replace:'조회 자료라 덮어쓴다(이 단계만). 요청 basis 의 문서 9개(품목자산분류 상품·제품·반제품·원자재·부자재·재공품·저장품·세트품·소모품)를 모두 다시 쓴다. 줄이 없는 분류는 빈 rows. count 는 세기만',
     doc:{basis:'재고기준',cls:'품목자산분류',date:'기준일',whs:'그 분류 줄에 나온 창고 이름',rows:'「품목 × 창고」 한 줄씩, 칸 이름 = 화면 열 제목 그대로 + 창고',only:'all | T',importedAt:'ISO 시각',importId:'요청 문서 id'},
     fieldMap:{재고자산종류:'재고자산종류',품목자산분류:'품목자산분류',품목대분류:'품목대분류',품목중분류:'품목중분류',품목소분류:'품목소분류',중요도:'중요도',품명:'품명',품번:'품번',규격:'규격',단위:'단위',품목상태:'품목상태',제조사:'제조사','재고수량(합계)':'재고수량(합계)','추정재고금액(합계)':'추정재고금액(합계)',창고:'창고(열 머리)',재고수량:'재고수량',추정재고금액:'추정재고금액'},noRead:[]},
   rates:{screen:'환율정보조회',menu:'기본 › [기본] 환율정보 › 환율정보조회',collection:'erp_rates',match:'환율일 + 통화(문서 id 「YYYY-MM-DD_통화」)',onlyT:'T 문서에 쓰인 통화만 — 요청 curs(폼이 수입처·구매거래처가 T 로 시작하는 수입·구매 문서의 KRW 아닌 통화 + 막힌 문서 통화를 넣음). curs 밖 통화 줄은 쓰지 않는다(폼 v167, 사장님 「영림원-입력폼 동기화는 T관련만」)',
     query:'환율일 = 요청 date(없으면 오늘) · 통화 = 요청 cur(없으면 빈칸 = 전부) → 조회. 표에 그 날짜가 없으면 입력작업자/AGENTS.md 3-8 「환율 먼저」 1번(오늘 일자만 「환율받기」, 일자당 처음 한 번)대로 받은 뒤 읽고, 못 받으면 오류 + agentNote 「영림원 환율정보에 없음」',
     replace:'조회 자료라 덮어쓴다(같은 환율일·통화 문서). count 는 세기만',
     fieldMap:{date:'환율일',cur:'통화',base:'매매기준율',send:'송금보낼때',recv:'송금받을때',cashBuy:'현찰살때',cashSell:'현찰팔때',usd:'대미환산율',fee:'환가료율'},
     doc:{source:'영림원',importedAt:'ISO 시각',importId:'요청 문서 id'},
     use:'폼은 수입Order·따로 넣는 수입BL의 rate, 구매요청입력·구매품의입력·구매발주입력의 KRW 아닌 줄 rate 를 문서 날짜·통화의 base(매매기준율)로만 넣고, 수입Payment·수입Invoice·Invoice 에서 이은 수입BL·수입입고는 앞 문서 rate 를 그대로 잇는다(Order~입고 같은 환율). 그날 값이 없으면 저장을 막는다(⏳ 임시 — 직전 값 쓰기 안 함).'}},
  excel:'모든 조회 표에 오른쪽 클릭 「엑셀로 내보내기」가 있지만 쓰지 않는다 — 스크립트가 시트를 바로 읽는 쪽이 파일 받기·올리기 없이 빠르고, 칸 이름도 화면 그대로다(11-01 판단).'};
function specOf(s){
  var r=ROUTES[s.key];
  function m(a){var o={};a.forEach(function(f){o[f.k]=f.label;});return o;}
  function rq(a){return a.filter(function(f){return f.req;}).map(function(f){return f.k;});}
  var o={step:s.n,key:s.key,collection:'erp_'+s.key,erpModule:s.path[0],menuPath:s.path,screen:s.screen,dependsOn:s.needs,method:r.method,how:r.how,
    fieldMap:m(s.fields.filter(function(f){return !f.noErp;})),required:rq(s.fields),requiredIf:r.requiredIf||null,
    rowsField:s.rowFields?'rows':null,rowFieldMap:s.rowFields?m(s.rowFields.filter(function(f){return !f.noErp;})):null,rowRequired:s.rowFields?rq(s.rowFields):null,
    verifiedByScreen:'화면을 열어 입력 항목을 확인함',unverified:r.unverified};
  if(s.page)o.page=s.page;   /* v75 1~11단계 흐름 밖 페이지 */
  if(r.rowsNote)o.rowsNote=r.rowsNote;
  if(r.note)o.note=r.note;   /* v19 공정흐름유형: 폼이 채우는 행 칸 설명 */
  return o;
}
function routeOf(s){var p=specOf(s);return {step:p.step,menuPath:p.menuPath,screen:p.screen,method:p.method,dependsOn:p.dependsOn,specRef:'erp-spec.json'};}
var SPEC={version:1,system:'영림원 SystemCloud for (아이앤지퍼니처 TEST 테스트서버)',host:'inghometest.ksystemace.com',
  order:STEPS.map(function(s){return s.key;}),statuses:['대기','진행중','완료','오류','수정대기'],
  login:'에이전트는 비밀번호를 입력하거나 저장하지 않습니다. 사용자가 로그인해 둔 브라우저 세션에서만 작업하고, 로그인 화면이 나오면 멈추고 사용자에게 알립니다.',
  protocol:['status가 대기인 문서를 order의 단계 순서대로, 같은 단계에서는 createdAt 오름차순으로 읽습니다.','dependsOn 단계에 대기나 오류 문서가 남아 있으면 그 단계는 건너뛰고 agentNote에 이유를 적습니다. 서버에 이미 있는 데이터는 예외입니다.','처리를 시작하면 status를 진행중으로 바꿉니다.','menuPath 순서로 메뉴를 열고 how를 따릅니다. 저장한 뒤 조회 화면에서 등록 결과를 확인합니다.','성공하면 status를 완료로, 실패하면 오류로 바꾸고 agentNote에 화면에서 본 오류 문구를 적습니다.','파일 다운로드와 업로드, 삭제, 기존 데이터 덮어쓰기는 사용자에게 먼저 확인합니다.',
    '(폼 v34 수정) status가 수정대기인 문서는 영림원에 이미 있는 것을 고치라는 요청입니다(items, materials — 자재는 폼 v92, classes — 분류는 폼 v40, itemflows — 폼 v48, itemmats — 폼 v57, itemwcs — 폼 v55, flows — 폼 v53 공정 없는 흐름의 상세 채우기). 새로 만들지 않습니다. 대기 문서와 같은 단계 순서로, 같은 단계에서는 edit.at 오름차순으로 읽습니다.',
    '(수정) 문서의 edit = {changed: 바뀐 칸 키 목록, before: 고치기 전 값, after: 고친 뒤 값, at: 요청 시각, prevNote: 요청 전 agentNote}. 문서의 칸 값은 이미 after 값입니다. 열쇠 칸(items·itemflows·itemmats·itemwcs는 code 품번, materials는 없음 — 폼 v96 부터 자재번호도 바뀝니다(그 단계 how), flows는 name, classes는 kind 품목구분 — 분류는 ylwCode 「대/중/소」 코드로 찾음)은 바뀌지 않습니다.',
    '(수정) 처리를 시작하면 status를 진행중으로 바꿉니다(edit는 그대로 둡니다). 그 단계 how의 「수정」 순서대로 열쇠로 조회해 찾고, 영림원 값이 before와 같은지 먼저 봅니다. 다르면 고치지 말고 오류로 두고 agentNote에 영림원 값을 적습니다.',
    '(수정) changed 칸만 after 값으로 고칩니다. 다른 칸은 손대지 않습니다. 저장 전에 모든 칸을 문서 값과 대조하고, 저장 뒤 조회로 다시 대조합니다.',
    '(수정) 성공하면 status 완료, agentNote 「영림원 수정함(MM-DD): 바뀐 칸」, edit null, editLog 배열 끝에 {at, kind:「완료」, changed, before, after, note} 를 더합니다. 실패하면 status 오류 + agentNote(edit는 그대로 — 폼이 「수정 대기로 되돌리기」·「수정 취소」를 보여 줍니다).',
    '(수정) 폼에서 「수정 취소」를 누르면 before 값으로 돌아가고 status 완료, edit null, editLog에 「취소」가 더해집니다. 수정대기·오류일 때만 취소됩니다(트랜잭션) — 진행중이면 취소되지 않습니다.',
    '(수정, boms·itemmats 폼 v97) edit.swap 이 있으면 부속의 엣지필름 바꾸기입니다. edit.swap = {gid: 함께 처리할 묶음, part: 부속 품번, from·to: 필름 {code,name,spec,ylwCode}, docs: 함께 바뀐 문서 [{c,id,key,arr,idx,direct}], n, wait}. 소요량·투입단위·공정·표시순서는 그대로이고 품번·이름·규격만 바뀝니다. to 자재가 7 자재등록 완료가 아니면 자재를 먼저 처리합니다. 입력작업자/AGENTS.md 3-4-필름 순서대로 하고, 500299 「BOM에서 가져오기」는 누르지 않습니다. direct 참인 문서는 대기 문서라 줄만 바뀌어 있습니다. 「수정 취소」는 묶음 전체를 되돌리며, 묶음 중 하나라도 이미 처리됐으면 취소되지 않습니다.',
    '(수정, classes 폼 v40) 분류는 나무입니다. edit.tree가 있으면 대·중분류 이름 고침이 다른 문서에도 이미 반영돼 있습니다: tree.cls = 같은 대·중분류의 다른 분류 문서(big·mid만 바뀜, editLog 「따라 바뀜」, 상태 그대로) · tree.items = 그 분류를 쓰는 erp_items/erp_materials(tree.coll) 문서의 small 경로. 영림원에서는 수정대기 문서 하나만 처리합니다(대·중분류는 영림원에 하나뿐이고 품목은 분류를 코드로 물고 있음). 따라 바뀐 문서는 손대지 않습니다.'],
  steps:STEPS.map(specOf),imports:IMPORT_SPEC};
window.__erpSpec=SPEC;
var STATUS=['대기','진행중','완료','오류','수정대기'];
function stOf(r){return r.status==='발주대기'?'발주대기':STATUS.indexOf(r.status)>=0?r.status:'대기';}   /* v460 발주대기(본사 구매 발주 · 받은 업체 확인 전) = 목록에 그대로 */   /* v34 수정대기 = 4 품목(v40 3 분류도) 「수정」(영림원에 이미 있는 품목의 바뀐 칸만 고침) */
var data={};STEPS.forEach(function(s){data[s.key]=null;});
var db=null,dbP=null,cur='',form=null;   /* v256 cur '' = 펼친 작업페이지 없음(첫 화면·메뉴 닫음) */

function h(tag,props){
  var e=document.createElement(tag);
  props=props||{};
  Object.keys(props).forEach(function(k){
    var v=props[k];if(v==null||v===false)return;
    if(k==='class')e.className=v;
    else if(k==='text')e.textContent=v;
    else if(k==='on'){Object.keys(v).forEach(function(ev){e.addEventListener(ev,v[ev]);});}
    else if(k==='value'||k==='checked'||k==='disabled'||k==='hidden')e[k]=v;
    else e.setAttribute(k,v===true?'':v);
  });
  for(var i=2;i<arguments.length;i++){
    var c=arguments[i];
    (Array.isArray(c)?c:[c]).forEach(function(x){if(x==null||x===false)return;e.append(x.nodeType?x:document.createTextNode(x));});
  }
  return e;
}
/* lucide 선 아이콘(원자료 경로 그대로) — 단추 안에만 쓴다 */
var ICONS={download:['M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4','m7 10 5 5 5-5','M12 15V3'],
  fileup:['M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z','M14 2v6h6','M12 18v-6','m9 15 3-3 3 3'],
  plus:['M5 12h14','M12 5v14'],
  users:['M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2','M13 7a4 4 0 1 1-8 0 4 4 0 0 1 8 0','M22 21v-2a4 4 0 0 0-3-3.87','M16 3.13a4 4 0 0 1 0 7.75'],   /* v115 담당자 관리 */
  box:['M21 8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16Z','m3.3 7 8.7 5 8.7-5','M12 22V12'],   /* v102 재고 */
  layers:['m12 2 10 5-10 5L2 7z','m2 17 10 5 10-5','m2 12 10 5 10-5'],
  sheet:['M12 3H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V5a2 2 0 0 0-2-2z','M3 9h18','M3 15h18','M9 3v18','M15 3v18'],
  link:['M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71','M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71'],
  import:['M12 3v12','m8 11 4 4 4-4','M8 5H4a2 2 0 0 0-2 2v10a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2h-4'],   /* v23 영림원에서 불러오기 */
  scan:['M3 7V5a2 2 0 0 1 2-2h2','M17 3h2a2 2 0 0 1 2 2v2','M21 17v2a2 2 0 0 1-2 2h-2','M7 21H5a2 2 0 0 1-2-2v-2','M7 8h8','M7 12h10','M7 16h6']};
function ico(n){
  var NS='http://www.w3.org/2000/svg',v=document.createElementNS(NS,'svg');
  [['width','16'],['height','16'],['viewBox','0 0 24 24'],['fill','none'],['stroke','currentColor'],['stroke-width','2'],['stroke-linecap','round'],['stroke-linejoin','round'],['aria-hidden','true']].forEach(function(a){v.setAttribute(a[0],a[1]);});
  ICONS[n].forEach(function(d){var p=document.createElementNS(NS,'path');p.setAttribute('d',d);v.append(p);});
  return v;
}
function show(v){
  if(v===true)return '예';if(v===false)return '아니오';
  if(Array.isArray(v))return v.join(', ');
  return v==null?'':String(v);
}

/* ---------- field widgets ---------- */
var uid=0;
/* 앞 단계 자료에서 만든 고르기 목록(dl-vendors·dl-wc·dl-proc·dl-codes)과, 그 목록을 쓰는 화면 칸들 */
var LISTS={},LIVE=[],DIRECT='\u0000직접';
function makeField(f,scope){
  var id='f'+(++uid);
  var wrap=h('div',{class:'f'+(f.wide?' wide':'')});
  var ctl,getter,setter,focusEl;
  var lab=function(){return h('label',{for:id},f.label,f.req||f.reqIf?h('span',{class:'req','aria-hidden':'true'},'*'):null);};
  if(f.type==='check'){
    ctl=h('input',{type:'checkbox',id:id});if(f.ro)ctl.disabled=true;   /* v346 보기만 체크(세트품목여부) = 못 누름 */
    wrap.append(h('label',{for:id,style:'display:flex;gap:8px;align-items:center;font-weight:400;min-height:38px'},ctl,f.label));
    getter=function(){return ctl.checked;};setter=function(v){ctl.checked=!!v;};focusEl=ctl;
  }else if(f.type==='multi'){
    var boxes=f.opts.map(function(o,i){var b=h('input',{type:'checkbox',id:id+'-'+i,value:o});return b;});
    wrap.append(h('span',{class:'lab'},f.label,f.req||f.reqIf?h('span',{class:'req','aria-hidden':'true'},'*'):null),h('div',{class:'checks',role:'group','aria-label':f.label},boxes.map(function(b,i){return h('label',{for:id+'-'+i},b,f.opts[i]);})));
    var extraV=[],extraEl=h('p',{class:'hint',hidden:true});wrap.append(extraEl);   /* v87 목록 밖 값은 지우지 않고 보인다. 저장은 칸의 valid 가 막는다 */
    getter=function(){return boxes.filter(function(b){return b.checked;}).map(function(b){return b.value;}).concat(extraV);};
    setter=function(v){boxes.forEach(function(b){b.checked=(v||[]).indexOf(b.value)>=0;});extraV=(v||[]).filter(function(x){return f.opts.indexOf(x)<0;});extraEl.textContent=extraV.length?'미등록: '+extraV.join(', '):'';extraEl.hidden=!extraV.length;};focusEl=boxes[0];
  }else if(false){   /* v117 select 칸도 아래 combo 갈래(「직접 입력」)로 — 옛 갈래는 안 씀 */
    ctl=h('select',{id:id},optVals(f).map(function(o){return h('option',{value:o},o);}));   /* v106 영림원 확인 값도 */
    wrap.append(lab(),ctl);
    getter=function(){return ctl.value;};focusEl=ctl;
    /* v87 사장님 「드롭다운 목록에 없더라도 텍스트 입력 적용」: 양식에서 온 목록 밖 값을 지우지 않고 「(미등록)」 항목으로 보인다. 저장은 칸의 valid 가 막는다 */
    ctl.addEventListener('change',function(){Array.prototype.slice.call(ctl.querySelectorAll('option[data-bad]')).forEach(function(o){if(!o.selected)o.remove();});});
    setter=function(v){
      Array.prototype.slice.call(ctl.querySelectorAll('option[data-bad]')).forEach(function(o){o.remove();});
      var t=v==null?'':String(v).trim();
      if(t!==''&&optVals(f).indexOf(t)<0)ctl.append(h('option',{value:t,'data-bad':'1'},t));   /* v107 표시는 칸 밖(badEl) */
      ctl.value=t;
    };
    LIVE.push({el:wrap,redo:function(){var v=getter(),now=optVals(f);if(now.length===ctl.querySelectorAll('option:not([data-bad])').length)return;
      ctl.replaceChildren.apply(ctl,now.map(function(o){return h('option',{value:o},o);}));setter(v);}});   /* v106 */
  }else if(f.type==='combo'||f.type==='select'||f.dl){
    /* 목록에서 고르는 칸(v6): 드롭다운으로 고르고, 목록에 없는 값은 「직접 입력」을 골라 아래 칸에 적는다.
       목록 = 칸의 opts 또는 앞 단계 자료에서 만든 LISTS[f.dl](refreshLists 가 바뀔 때마다 다시 채운다). */
    ctl=h('select',{id:id});
    var other=h('input',{type:'text',autocomplete:'off',hidden:true,'aria-label':f.label+' '+(f.newLab||'직접 입력'),placeholder:f.newPh||f.ph||'직접 입력',style:'margin-top:6px'});
    /* v20 공정·공정흐름: 「새 공정 추가」를 고르면 이름 칸 + 특이사항 칸(newMemo) */
    var memoIn=f.newMemo?h('input',{type:'text',autocomplete:'off',hidden:true,'aria-label':f.newMemo,placeholder:f.newMemo,style:'margin-top:6px'}):null;
    if(f.mono){ctl.style.fontFamily='var(--mono)';other.style.fontFamily='var(--mono)';}
    var sibGet=null,list=function(){return f.pvBy?(sibGet?vrPvOf(sibGet()):[]):f.dl?(LISTS[f.dl]||[]):optVals(f);};   /* v106 · v262 pvBy = 같은 줄 그 칸(품번) 값으로 목록 */
    var optsNow,fillOpts=function(keep,isNew){optsNow();setter(keep,isNew);};
    optsNow=function(){
      ctl.replaceChildren.apply(ctl,[h('option',{value:''},'선택')].concat(list().map(function(o){return h('option',{value:o},f.cls3?clsName(o):o);})   /* v107 목록 글자 = 영림원 글자 그대로(소분류 경로 칸은 소분류 이름) — 폼이 만든 붙임 글자 없음 */,   /* v42 optLab: 자재소분류 = 소분류 이름 (대 > 중) */[h('option',{value:DIRECT},f.newLab||'직접 입력')]));   /* v117 모든 드롭다운에 「직접 입력」(listOnly 도) */
    };
    getter=function(){return ctl.value===DIRECT?other.value.trim():ctl.value;};
    if(f.strictNew)ctl.addEventListener('change',function(){Array.prototype.slice.call(ctl.querySelectorAll('option[data-bad]')).forEach(function(o){if(!o.selected)o.remove();});});
    setter=function(v,isNew){
      if(f.pvBy)optsNow();   /* v262 품번이 바뀌었을 수 있음 */
      v=v==null?'':String(v).trim();
      var known=v===''||list().indexOf(v)>=0;
      /* listOnly(v14 워크센터 외주거래처): 「직접 입력」 없음. 목록 밖 값(엑셀·예전 값)은 「(미등록)」 항목으로 보이고 저장은 valid 가 막는다 */
      /* v117 listOnly 도 목록 밖 값 = 「직접 입력」 + 글 칸(전엔 「(미등록)」 항목 · 저장 막음). 표시는 칸 아래 「미등록」(unregF) */
      /* strictNew(v22 공정·공정흐름 공정): 목록 밖 값은 「새 공정 추가」로 넘기지 않고 「(미등록)」 항목 — 사람이 「새 공정 추가」를 고른 것(isNew)만 새 공정 */
      if(f.strictNew){
        Array.prototype.slice.call(ctl.querySelectorAll('option[data-bad]')).forEach(function(o){o.remove();});
        if(!known&&!isNew){ctl.append(h('option',{value:v,'data-bad':'1'},v));ctl.value=v;other.hidden=true;other.value='';if(memoIn){memoIn.hidden=true;memoIn.value='';}return;}
      }
      ctl.value=known?v:DIRECT;other.hidden=known;other.value=known?'':v;
      if(memoIn){memoIn.hidden=known;if(known)memoIn.value='';}
    };
    ctl.addEventListener('change',function(){other.hidden=ctl.value!==DIRECT;if(memoIn)memoIn.hidden=other.hidden;if(!other.hidden)other.focus();});
    /* v351 드롭다운 칸에 한 칸 붙여넣기: 목록 값이면 그 값을 고른 것과 같게(change 까지), 목록 밖이면 setter 규칙 그대로. 탭·줄바꿈 든 여러 칸은 건드리지 않음(BOM·세트구성품 v46/v235 길) */
    ctl.addEventListener('paste',function(e){
      var t=((e.clipboardData||window.clipboardData).getData('text/plain')||'').trim();
      if(!t||/[\t\r\n]/.test(t))return;
      e.preventDefault();
      setter(t);
      ctl.dispatchEvent(new Event('input',{bubbles:true}));ctl.dispatchEvent(new Event('change',{bubbles:true}));
    });
    wrap.append.apply(wrap,[lab(),ctl,other,memoIn].filter(Boolean));   /* v24: memoIn 이 없을 때(null) 화면에 「null」 글자가 찍히던 것 */
    fillOpts('');
    if(f.dl&&!f.pvBy&&upHas(f.dl)){   /* v379 거래처 붙는 목록 = 공용 고르기 창(찾기 · 업체 체크 · 거래처명) */
      var upOpen=function(e){if(ctl.disabled||(e&&e.button))return;if(e)e.preventDefault();
        upPick(ctl,f.dl,list(),f.cls3?clsName:null,f.newLab||'직접 입력',function(v){if(v===DIRECT){ctl.value=DIRECT;ctl.dispatchEvent(new Event('change',{bubbles:true}));return;}
          setter(v);ctl.dispatchEvent(new Event('input',{bubbles:true}));ctl.dispatchEvent(new Event('change',{bubbles:true}));});};
      ctl.addEventListener('mousedown',upOpen);
      ctl.addEventListener('touchstart',function(e){if(e.cancelable)e.preventDefault();upOpen(null);},{passive:false});
      ctl.addEventListener('keydown',function(e){if((e.altKey&&e.key==='ArrowDown')||e.key===' '||e.key==='F4'){e.preventDefault();upOpen(null);}});
    }
    if(f.dl||f.opts)LIVE.push({el:wrap,redo:function(){fillOpts(getter(),ctl.value===DIRECT);}});   /* v106 opts 도 영림원 확인 값이 늦게 온다 */
    focusEl=ctl;
  }else{
    var attrs={id:id,type:f.type,autocomplete:'off'};
    if(f.ph)attrs.placeholder=f.ph;if(f.step)attrs.step=f.step;
    ctl=h('input',attrs);
    if(f.ro||f.lock){ctl.readOnly=true;ctl.tabIndex=-1;}   /* v395 lock = 못 고침(값 비교는 함) */   /* v78 폼이 채우는 칸(구매단가 품명·규격·단위) */
    if(f.mono)ctl.style.fontFamily='var(--mono)';
    wrap.append(lab(),ctl);
    getter=function(){return ctl.value.trim();};setter=function(v){ctl.value=v==null?'':v;};focusEl=ctl;
  }
  var errEl=h('div',{class:'err',hidden:true,role:'alert'});
  var warnEl=h('div',{class:'hint warn',hidden:true});
  var hintEl=null;   /* v101 칸 아래 설명 안 보임(f.hint 는 양식 머리 메모용으로 남김) */
  wrap.append(warnEl,errEl);
  if(f.warn)wrap.addEventListener('input',function(){var m=f.warn(getter());warnEl.hidden=!m;warnEl.textContent=m||'';});
  if(f.xref&&ctl){
    wrap.addEventListener('input',function(){
      var v=getter();var codes=(data.items||[]).concat(data.materials||[]).map(function(r){return r.code;});
      var miss=v&&codes.indexOf(v)<0;
      warnEl.hidden=!miss;
      if(miss)warnEl.textContent='6단계 품목등록·7단계 자재등록에 없는 번호입니다. 서버에 이미 있는 번호면 그대로 진행합니다.';
    });
  }
  if(ctl&&ctl.tagName==='SELECT'){   /* v117 목록 밖 값 = 칸 아래 「미등록」(값 글자는 그대로). strictNew 의 data-bad(공정 이름 조각)는 v107 글 그대로 */
    var badEl=h('div',{class:'unreg',hidden:true});wrap.append(badEl);
    var badShow=function(){var o=ctl.selectedOptions&&ctl.selectedOptions[0],bad=!!o&&o.hasAttribute('data-bad'),un=!bad&&unregF(f,getter(),f.pvBy?list():undefined);badEl.hidden=!bad&&!un;
      badEl.className=bad?'err':'unreg';
      badEl.textContent=bad?((typeof f.badLab==='function'?f.badLab(ctl.value):f.badLab)||'목록에 없는 값'):un&&f.pvBy?'미등록(구매단가 없음)':un?(f.cls3&&clsFind(f.clsKind,getter()).length>1?'미등록 · 대·중분류를 고르세요':'미등록'):'';};
    var setB=setter;setter=function(v,x){setB(v,x);badShow();};ctl.addEventListener('change',badShow);
    if(other){other.addEventListener('input',badShow);other.addEventListener('change',badShow);}
    LIVE.push({el:wrap,redo:badShow});
  }
  if(f.clsKind){   /* v25 품목·자재 소분류: 고른 소분류의 대·중분류를 칸 아래에 보인다(영림원도 소분류만 고르면 저절로) */
    var clsEl=h('div',{class:'hint',hidden:true});wrap.append(clsEl);
    var clsShow=function(){var c=clsOf(f.clsKind,getter());clsEl.hidden=!c;clsEl.textContent=c?'대분류 '+(c.big||'')+' · 중분류 '+(c.mid||''):'';};
    var set0=setter;setter=function(v,x){set0(v,x);clsShow();};
    wrap.addEventListener('change',clsShow);wrap.addEventListener('input',clsShow);
    LIVE.push({el:wrap,redo:clsShow});
    var clsUn=function(){var p=String(getter()||'').trim(),c=clsOf(f.clsKind,p);clsUnMark(wrap,f.clsKind,c?[c.big,c.mid,c.name]:p.split(/\s*>\s*/),1);};   /* v295 · v301 경로 칸 */
    var set1=setter;setter=function(v,x){set1(v,x);clsUn();};
    wrap.addEventListener('change',clsUn);wrap.addEventListener('input',clsUn);
    LIVE.push({el:wrap,redo:clsUn});
  }
  if(f.cls3){   /* v42 대·중·소 세 칸: 대분류를 고르면 그 아래 중분류만, 중분류를 고르면 그 아래 소분류만. 셋을 고르면 경로 칸(ctl)이 그 경로가 된다. 경로 칸을 고르면 세 칸이 따라온다 */
    var c3=['대분류','중분류','소분류'].map(function(l){return h('select',{'aria-label':f.label+' '+l});});
    var c3opt=function(sel,ph,vals,v){sel.replaceChildren.apply(sel,[h('option',{value:''},ph)].concat(vals.map(function(o){return h('option',{value:o},o);})));sel.value=vals.indexOf(v)>=0?v:'';};
    var c3draw=function(b,m,s){var R=cls3Rows(f.clsKind);
      c3opt(c3[0],'대분류',uniq(R.map(function(r){return r.b;})),b);b=c3[0].value;
      var Rb=R.filter(function(r){return r.b===b;});
      c3opt(c3[1],'중분류',b?uniq(Rb.map(function(r){return r.m;})):[],m);m=c3[1].value;
      c3opt(c3[2],'소분류',m?uniq(Rb.filter(function(r){return r.m===m;}).map(function(r){return r.s;})):[],s);
      c3[1].disabled=!b;c3[2].disabled=!m;};
    var c3sync=function(){var p=String(getter()||'').trim(),r=cls3Rows(f.clsKind).filter(function(x){return x.path===p;})[0];
      if(r)c3draw(r.b,r.m,r.s);else if(!p)c3draw('','','');else c3draw(c3[0].value,c3[1].value,c3[2].value);};
    var setC=setter;setter=function(v,x){setC(clsResolve(f.clsKind,v),x);c3sync();};   /* 소분류 이름·짧은 이름도 받는다(딱 하나일 때 경로로) */
    c3.forEach(function(sel,i){sel.addEventListener('change',function(){
      c3draw(c3[0].value,i<1?'':c3[1].value,i<2?'':c3[2].value);
      setC(c3[2].value?cls3Path(f.clsKind,[c3[0].value,c3[1].value,c3[2].value]):'');   /* 덜 골랐으면 경로 칸을 비운다 */
    });});
    ctl.addEventListener('change',c3sync);
    ctl.before(h('div',{class:'cls3'},c3));
    LIVE.push({el:wrap,redo:c3sync});
  }
  var api={el:wrap,f:f,get:getter,set:setter,
    memo:function(){return memoIn&&!memoIn.hidden?memoIn.value.trim():'';},   /* v20 새 공정 특이사항 */
    isNew:function(){return !!ctl&&ctl.value===DIRECT;},
    bindSib:function(g){sibGet=g;},relist:function(){if(f.pvBy&&ctl&&ctl.tagName==='SELECT')setter(getter(),ctl.value===DIRECT);},   /* v262 */   /* v22 「새 공정 추가」를 고름 */
    setHint:function(t,ph){if(hintEl)hintEl.textContent=t||f.hint;var pe=other||(ctl&&ctl.tagName==='INPUT'&&ctl.type==='text'?ctl:null);if(pe)pe.placeholder=ph||(other?f.newPh||f.ph||'직접 입력':f.ph||'');},   /* v41 분류 자재 규칙 안내 */
    isBad:function(){return !!ctl&&!!ctl.selectedOptions&&!!ctl.selectedOptions[0]&&ctl.selectedOptions[0].hasAttribute('data-bad');},   /* v22 목록 밖 값(미등록) */
    setError:function(m){errEl.hidden=!m;errEl.textContent=m||'';if(ctl)ctl.classList.toggle('bad',!!m);},
    reset:function(){setter(f.def!=null?f.def:(f.type==='check'?false:(f.type==='multi'?[]:'')));warnEl.hidden=true;api.setError('');},
    focus:function(){if(focusEl)focusEl.focus();}};
  api.reset();
  return api;
}
function isEmpty(v){return v===''||v==null||(Array.isArray(v)&&!v.length);}
/* v117 「미등록」 = 드롭다운 목록이 있는 칸의 값이 목록에 없음. 막지 않고 칸 아래·카드·일괄 목록에 표시만(사장님 「다른 드롭다운목록도 텍스트 입력 가능하게 해줘」).
   「새 공정 추가」 같은 새 이름 칸(newLab)·체크 칸은 안 봄. 목록이 아직 안 왔으면(빈 목록) 안 봄 */
function listOfF(f){if(f.dl)return LISTS[f.dl]||[];if(f.opts&&f.type!=='multi')return optVals(f);if(f.type==='multi')return f.opts;return null;}
function unregF(f,v,Lp){
  if(!f||f.type==='check'||f.newLab||isEmpty(v))return false;
  if(f.pvBy)return !!Lp&&Lp.indexOf(String(v).trim())<0;   /* v262 품번의 구매단가등록 업체 밖 = 미등록(구매단가 없음) · 줄 모르면 안 봄 */
  var L=listOfF(f);if(!L||!L.length)return false;
  if(f.type==='multi')return (v||[]).some(function(x){return L.indexOf(x)<0;});
  return L.indexOf(String(v).trim())<0;
}
function unregLabs(s,r){   /* 문서(또는 일괄 건 값) 안 「미등록」 칸 이름 */
  var out=[];if(!s||!r)return out;
  (s.fields||[]).forEach(function(f){if(unregF(f,r[f.k])&&out.indexOf(f.label)<0)out.push(f.label);});
  if(s.rowFields&&Array.isArray(r.rows))r.rows.forEach(function(x){(s.rowFields||[]).forEach(function(f){if(x&&unregF(f,x[f.k],f.pvBy?vrPvOf(x[f.pvBy]):undefined)&&out.indexOf(f.label)<0)out.push(f.label);});});
  return out;
}

function makeRow(step,idx,onRemove){
  var fields=step.rowFields.filter(function(f){return !f.auto;}).map(function(f){return makeField(f);});  /* auto(v19 공정흐름유형 공정순서 등)는 폼이 채우니 칸이 없다 */
  var removeBtn=h('button',{type:'button',class:'btn small',on:{click:function(){onRemove(row);}}},'행 삭제');
  var label=h('span',{},'');
  var el=h('div',{class:'rowcard'},h('div',{class:'rowtop'},label,removeBtn),h('div',{class:'grid'},fields.map(function(x){return x.el;})));
  var row={el:el,fields:fields,removeBtn:removeBtn,label:label};
  fields.forEach(function(x){if(!x.f.pvBy||!x.bindSib)return;var sb=fields.filter(function(y){return y.f.k===x.f.pvBy;})[0];if(!sb)return;   /* v262 구매거래처 = 품번의 구매단가등록 업체 · 하나면 비었을 때 저절로 */
    x.bindSib(sb.get);x.relist();
    var go=function(){x.relist();var L=vrPvOf(sb.get());if(L.length===1&&!x.get()){x.set(L[0]);x.el.dispatchEvent(new Event('change'));}};
    sb.el.addEventListener('change',go);sb.el.addEventListener('input',go);});
  return row;
}

/* v31 BOM 소요량 = 원장당 재단 수량. 계산은 shared/원장재단수량.js(에이엠티 재단 편집과 같은 한 벌 — 여기 베끼지 않는다).
   하위품번이 5단계 자재인 줄만: 원장 크기 = 자재 규격(2440*1220), 부속 크기 = 모품목(4단계 품목) 규격(W*D),
   결보호 = 원장 엑셀(PS.data)에서 재단W·D 가 같은 줄 → 소요량(분자) 1 · 소요량(분모) n.
   v45 줄의 「결방향 있음」 체크가 결보호를 정한다(켬 = 돌리지 않음 · 끔 = 더 많이 앉는 쪽으로 돌림). 기본값 = 원장 엑셀(X·모름 = 끔, O·섞임 = 켬).
   사람이 고친 값은 덮어쓰지 않는다. 계산이 안 되면(자동으로 넣었던 값만) 비우고 이유를 보인다. 저장 문서 모양은 그대로. */
function bomGrain(p){
  if(!PS.data||!PS.data.length)return {v:null,src:PS.loading?'원장 엑셀 읽는 중':'원장 엑셀 못 읽음'};
  var hd=PS.data[0],iW=hd.indexOf('재단W'),iD=hd.indexOf('재단D'),iG=hd.indexOf('결보호'),vs=[];
  if(iW<0||iD<0||iG<0)return {v:null,src:'원장 엑셀에 결보호 칸 없음'};
  for(var i=1;i<PS.data.length;i++){var r=PS.data[i];if(!r)continue;
    if(parseFloat(r[iW])===p.w&&parseFloat(r[iD])===p.d){var g=String(r[iG]==null?'':r[iG]).trim();if(vs.indexOf(g)<0)vs.push(g);}}
  if(!vs.length)return {v:null,src:'원장 엑셀에 '+p.w+'×'+p.d+' 없음'};
  return vs.length===1?{v:vs[0],src:'원장 엑셀'}:{v:'',src:'원장 엑셀 값이 섞임('+vs.join('·')+')'};
}
function bomCalc(pcode,ccode,grain){   /* grain = 결방향 있음(참/거짓) — 안 주면 원장 엑셀 기본값 */
  var R=window.원장재단수량;
  var mat=ccode?(data.materials||[]).filter(function(x){return x.code===ccode;})[0]:null;
  if(!mat||edgeIsFilm(mat))return null;   /* 원장(자재) 줄이 아님 — 아무것도 안 함(v58 엣지필름 자재는 원장 크기가 없고 소요량은 M) */
  if(!R)return {why:'계산 부품(shared/원장재단수량.js)을 불러오지 못했습니다. 새로 고침해 주세요.'};
  var b=R.크기읽기(mat.spec)?R.원장크기('4X8'):null;   /* v357 사장님 「모든 원장은 2440*1220」 — 원장 크기 = 늘 2440×1220(규격 칸 값은 원장 자재인지 가르는 데만 — 전과 같음) */
  if(!b)return {why:'자재 「'+(mat.name||ccode)+'」 규격에 원장 크기(예: 2440*1220)가 없습니다.'};
  var it=pcode?(data.items||[]).filter(function(x){return x.code===pcode;})[0]:null;
  if(!it)return {why:'모품목번호가 6단계 품목등록에 없어 부속 크기를 모릅니다.'};
  var p=R.크기읽기(it.spec);
  if(!p)return {why:'모품목 「'+(it.name||pcode)+'」 규격에 부속 크기(W*D, 예: 784*396)가 없습니다.'};
  var g=bomGrain(p),def=g.v!=null&&g.v!=='X',on=grain==null?def:!!grain;
  var r=R.소요량({부속:p,원장:b,결보호:on?'O':'X'});
  if(!r.n)return {why:r.이유,grainDef:def};
  r.grain=on;r.grainDef=def;
  r.글=r.근거+' · 부속 '+p.w+'×'+p.d+'(모품목 규격) · 결방향 '+(on?'있음(돌리지 않음)':'없음(돌림 가능)')+' · 원장 엑셀 결보호 '+(g.v==null?'모름':(g.v===''?'섞임':g.v))+' — '+g.src;
  return r;
}
/* v43 목록에 담는 BOM 행(입력 칸을 안 거침): 소요량이 비었으면(분모 1 포함) 입력 칸과 같은 1/n 을 넣는다. 사람이 적은 값은 그대로 */
function bomAutoQty(pcode,o){
  var res=bomCalc(String(pcode||'').trim(),String(o.ccode||'').trim(),'grain' in o?o.grain:null);
  if(res&&!('grain' in o))o.grain=res.grain!=null?res.grain:res.grainDef;   /* v45 양식에 결방향 칸이 비었으면 원장 엑셀 기본값 */
  var a=String(o.qn==null?'':o.qn).trim(),b=String(o.qd==null?'':o.qd).trim();
  if(a!==''||(b!==''&&b!=='1'))return;
  if(res&&res.n){o.qn='1';o.qd=String(res.n);}
}
function bomRowHook(r,pF){
  var by=function(k){return r.fields.filter(function(x){return x.f.k===k;})[0];};
  var cc=by('ccode'),qn=by('qn'),qd=by('qd'),gr=by('grain'),auto=null,grMine=false;   /* grMine = 사람이 고르거나 양식·저장 문서에서 온 결방향 — 기본값으로 덮지 않음 */
  gr.el.hidden=true;
  gr.el.addEventListener('click',function(){grMine=true;});   /* click — 체크가 바뀐 뒤 input 보다 먼저 온다(fill 이 보내는 input 으로는 안 켜짐) */
  var note=h('div',{class:'hint',hidden:true});r.el.append(note);
  /* v44 손으로 넣는 줄도: 하위품번을 고르면 품명·규격을 채우고, 부속(반제품)이면 하위BOM차수 00 · 하위유무 켬, 원장 자재면 비움·끔 */
  cc.el.addEventListener('change',function(){
    var code=cc.get(),it=(data.items||[]).concat(data.materials||[]).filter(function(x){return x.code===code;})[0];
    if(!it)return;by('cname').set(it.name||'');by('cspec').set(it.spec||'');
    var sub=bomIsPart(code);by('cver').set(sub?'00':'');by('hasSub').set(sub);
  });
  function redo(refill){
    var res=bomCalc(pF?pF.get():'',cc.get(),grMine?gr.get():null),a=qn.get(),b=qd.get();
    var mine=!!auto&&a===auto.qn&&b===auto.qd,blank=a===''&&(b===''||b==='1');
    gr.el.hidden=!res;   /* v45 원장 자재 줄에만 */
    if(!res)gr.set(false);else if(!grMine)gr.set(res.grain!=null?res.grain:res.grainDef);   /* 원장 자재 줄이 아니면 끔(저장 문서에 거짓) */
    if(!res||res.why){
      if(mine){qn.set('');qd.set(res?'':'1');}auto=null;
      note.hidden=!res;note.className='hint'+(res?' warn':'');note.textContent=res?'소요량 자동 계산 안 됨: '+res.why:'';return;
    }
    note.hidden=false;note.className='hint';
    if(mine||(refill&&blank)){qn.set('1');qd.set(String(res.n));auto={qn:'1',qd:String(res.n)};note.textContent='소요량 자동: '+res.글;}
    else note.textContent='자동 계산 '+res.글+' — 지금 값('+(a||'빈 칸')+'/'+(b||'빈 칸')+')은 그대로 둡니다.';
  }
  var onEv=function(e){redo(cc.el.contains(e.target));};
  r.el.addEventListener('input',onEv);r.el.addEventListener('change',onEv);
  LIVE.push({el:r.el,redo:function(){redo(true);}});   /* 품목·자재 자료가 늦게 오거나 바뀌면 다시 */
  r.bomRedo=redo;
  r.bomGiven=function(o){if('grain' in o)grMine=true;};   /* fill — 양식·저장 문서에 결방향이 있으면 그대로 */
  return r;
}

function buildForm(step){
  var headFields=step.fields.map(function(f){return makeField(f);});
  var rows=[];
  var rowsBox=h('div',{});
  var bomPF=step.key==='boms'?headFields.filter(function(x){return x.f.k==='pcode';})[0]:null;   /* v31 모품목번호 → 부속 크기 */
  if(bomPF){var bomAll=function(){rows.forEach(function(r){r.bomRedo(true);});};
    bomPF.el.addEventListener('input',bomAll);bomPF.el.addEventListener('change',bomAll);
    psLoad().then(bomAll);}   /* 결보호는 원장 엑셀에서(발주 상품검색과 같은 원장, 읽기만) */
  var purDF=step.key==='purchases'?headFields.filter(function(x){return x.f.k==='reqdate';})[0]:null;   /* v80 요청일 → 적용되는 구매단가 */
  if(purDF)purDF.el.addEventListener('change',function(){rows.forEach(function(r){r.purRedo();});});
  var impHF=null;   /* v119 수입Order: 수입처·통화·P/O Date → 구매단가 · v124 수입BL: B/L Date (사장님 「수입비엘 제품선택시 단가가 안나타나요.」) */
  if(step.key==='imporders'||step.key==='impbls'){var hb=function(k){return headFields.filter(function(x){return x.f.k===k;})[0];};
    impHF={vendor:hb('vendor'),cur:hb('cur'),date:hb(step.key==='impbls'?'bldate':'podate')};
    [impHF.vendor,impHF.cur,impHF.date].forEach(function(x){x.el.addEventListener('change',function(){rows.forEach(function(r){r.purRedo();});});});
    impHF.rate=hb('rate');}
  function rateSync(){if(!impHF)return;var d=impHF.date.get(),c=impHF.cur.get(),lk=step.key==='impbls'&&impblLinked()&&impNum(impblLink.rate),v=lk?Number(impblLink.rate):rateOf(d,c);impHF.rate.set(v==null?'':String(v));impHF.rate.setError(lk?'':rateErr(d,c).replace(/ — 저장하지 않았습니다\.$/,''));}   /* BL 을 Invoice 에서 이으면 Invoice 환율 */   /* v167 환율 = 영림원 환율정보, 못 고침 */
  if(impHF){rateSync.el=impHF.rate.el;RATE_SYNC.push(rateSync);[impHF.cur,impHF.date].forEach(function(x){['change','input'].forEach(function(e){x.el.addEventListener(e,rateSync);});});}
  var msg=h('span',{class:'msg','aria-live':'polite'});
  var submit=h('button',{type:'submit',class:'btn primary'},'저장');
  function relabel(){rows.forEach(function(r,i){r.label.textContent=step.rowTitle+' '+(i+1)+(step.flowCols?' · 공정순서 '+(i+1)+' → 후속공정순서 '+(i===rows.length-1?(i+1)+' (최종)':i+2):'');r.removeBtn.hidden=rows.length<2;});}
  function addRow(){
    var r=makeRow(step,rows.length,function(x){rows.splice(rows.indexOf(x),1);x.el.remove();relabel();syncName();});
    if(step.key==='boms')bomRowHook(r,bomPF);   /* v31 소요량 자동(원장당 재단 수량) */
    if(purDF)purRowHook(r,purDF);   /* v80 구매단가 저절로 */
    if(impHF)purRowHook(r,impHF.date,impHF);   /* v119 */
    if(step.key==='setitems')setRowHook(r);   /* v235 */
    rows.push(r);rowsBox.append(r.el);relabel();return r;
  }
  /* v22 공정·공정흐름: 이름 ⇄ 공정 칸. 이름을 치면 공정 칸을 다시 만들고(목록 밖 조각 = 미등록), 공정 칸을 바꾸면 이름을 「-」로 다시 잇는다 */
  var nameF=step.flowCols&&!step.noSync?headFields.filter(function(x){return x.f.k==='name';})[0]:null;
  function syncName(){if(!nameF)return;var t=rows.map(function(r){return r.fields[0].get();}).filter(Boolean).join('-');nameF.set(t);nameF.setError('');}
  function syncRows(){
    var parts=splitFlow(nameF.get());
    rows.slice().forEach(function(r){r.el.remove();});rows=[];
    (parts.length?parts:['']).forEach(function(p){var r=addRow();r.fields[0].set(p);});
    markBad();
  }
  function markBad(){rows.forEach(function(r){var x=r.fields[0];x.setError(x.isBad()?'저장된 공정 목록에 없습니다. 이름을 고치거나 「새 공정 추가」로 넣으세요.':'');});}
  /* v25 분류: 품목구분·대분류를 고르면 대·중분류 드롭다운을 그 아래 것만으로 다시 채운다 */
  var kindF=null,bigF=null;
  headFields.forEach(function(x){if(step.key==='classes'&&!step.noPick&&x.f.k==='kind')kindF=x;if(step.key==='classes'&&!step.noPick&&x.f.k==='big')bigF=x;});   /* v40 수정 폼(noPick)은 입력 폼 드롭다운을 안 건드린다 */
  function pickSync(){var k=kindF?kindF.get():'',g=bigF?bigF.get():'';if(k===CLS_PICK.kind&&g===CLS_PICK.big)return;CLS_PICK.kind=k;CLS_PICK.big=g;refreshLists();}   /* 바뀔 때만 — 「새 대분류 추가」를 막 고른 빈 칸이 다시 「선택」으로 돌아가지 않게 */
  if(kindF){kindF.el.addEventListener('change',pickSync);bigF.el.addEventListener('change',pickSync);}
  /* v41 자재 분류 규칙(사장님 11-03): 대분류가 보드면 중분류 = 마감 · 소분류 = 그 마감 자재 거래처의 제품코드. 안내만 — 막지 않는다 */
  var midF=kindF?headFields.filter(function(x){return x.f.k==='mid';})[0]:null,smallF=kindF?headFields.filter(function(x){return x.f.k==='name';})[0]:null;
  function clsHint(){
    if(!kindF)return;var k=kindF.get(),board=k==='자재'&&clsBoard(bigF.get());
    if(k==='제상품'){kindF.setHint();bigF.setHint('예: T리빙룸');midF.setHint('예: T수납장');smallF.setHint('제품: 상품색상. 예: T올화이트');return;}
    if(k!=='자재'){kindF.setHint();bigF.setHint();midF.setHint();smallF.setHint();return;}
    kindF.setHint('자재 분류 규칙 — 대분류가 보드면 중분류 = 그 자재의 마감, 소분류 = 그 마감 자재 거래처가 쓰는 제품코드. 예: T보드 > T엘피엠 > T201양면');
    bigF.setHint('자재 예: T보드');
    midF.setHint(board?'마감 (예: 엘피엠)':'대분류가 보드면 중분류 = 마감 (예: 엘피엠)',board?'마감 (예: 엘피엠)':'');
    smallF.setHint(board?'거래처 제품코드 (예: 201양면)':'대분류가 보드면 소분류 = 거래처 제품코드 (예: 201양면)',board?'거래처 제품코드 (예: 201양면)':'');
  }
  if(kindF){['change','input'].forEach(function(e){kindF.el.addEventListener(e,clsHint);bigF.el.addEventListener(e,clsHint);});clsHint();}
  /* v295 3단계 대·중·소: 등록완료에 없는 값 = 주황 · 소분류 칸 드롭다운 = 고른 대·중 아래 등록완료 소분류 */
  if(kindF){
    var cls3Un=function(){var k=kindF.get(),v=[bigF.get(),midF.get(),smallF.get()];clsUnMark(bigF.el,k,v.slice(0,1));clsUnMark(midF.el,k,v.slice(0,2));clsUnMark(smallF.el,k,v);};
    [kindF,bigF,midF,smallF].forEach(function(x){x.el.addEventListener('change',cls3Un);x.el.addEventListener('input',cls3Un);});
    LIVE.push({el:smallF.el,redo:cls3Un});cls3Un();
    var clsL=function(){var k=kindF.get(),tr=function(x){return String(x==null?'':x).trim();};
        return (data.classes||[]).filter(function(r){return r.kind===k&&r.status!=='오류';}).map(function(r){return [tr(r.big),tr(r.mid),tr(r.name)];});};
    var clsJoin=function(){var L=clsL(),   /* v296 */
        b=bigF.get(),m=midF.get(),n=smallF.get(),m2=clsJoinName(b,'',m,1,L),n2=clsJoinName(b,m2,n,2,L);
      if(m2!==m)midF.set(m2);if(n2!==n)smallF.set(n2);if(m2!==m||n2!==n)cls3Un();};
    midF.el.addEventListener('change',clsJoin);smallF.el.addEventListener('change',clsJoin);
    [[midF,1],[smallF,2]].forEach(function(p){[].forEach.call(p[0].el.querySelectorAll('input[type=text]'),function(inp){   /* v297 쓰는 동안 앞에 붙을 상위 이름 회색으로 */
      var up=function(){var L=clsL(),b=bigF.get(),x=String(inp.value||'').trim()||CLS_GH_X,m2=p[1]===2?clsJoinName(b,'',midF.get(),1,L):'';
        clsGhost(inp,clsGhPre(clsJoinName(b,m2,x,p[1],L),x));};
      ['focus','input'].forEach(function(ev){inp.addEventListener(ev,up);});p[0].el.addEventListener('change',function(){if(inp===CLS_GH_EL)up();});   /* change = clsJoin 다음 */
      inp.addEventListener('blur',function(){if(inp===CLS_GH_EL)clsGhost(inp,'');});});});
    var sIn=smallF.el.querySelector('input[type=text]');
    if(sIn){sIn.dataset.clsPop='1';CLS_POP_OPTS=function(){   /* v298 브라우저 목록(datalist) 대신 clsPop — 목록은 v295 그대로 */
      var k=kindF.get(),b=bigF.get(),m=midF.get(),tr=function(x){return String(x==null?'':x).trim();};
      return uniq(clsDoneRows(k,true).filter(function(r){return (!b||tr(r.big)===b)&&(!m||tr(r.mid)===m);}).map(function(r){return tr(r.name);})).sort(function(x,y){return x.localeCompare(y,'ko');});};}
  }
  CLS_PICK.kind=kindF?kindF.get():'';CLS_PICK.big=bigF?bigF.get():'';   /* 여기서 refreshLists 를 부르면 아직 화면에 안 붙은 칸이 LIVE 에서 빠진다 */
  var quiet=false;   /* fill 이 칸을 채우며 보내는 input 이벤트로 이름⇄공정 맞추기가 돌지 않게 */
  if(nameF){
    nameF.el.addEventListener('input',function(e){if(!quiet)syncRows();});
    rowsBox.addEventListener('change',function(e){if(!quiet)syncName();});
    rowsBox.addEventListener('input',function(e){if(!quiet)syncName();});
  }
  var f=h('form',{novalidate:true},
    h('div',{class:'grid'},headFields.map(function(x){return x.el;})),
    step.rowFields?h('div',{},h('div',{class:'sub'},step.rowTitle),rowsBox,h('button',{type:'button',class:'btn small',on:{click:function(){addRow().fields[0].focus();}}},ico('plus'),'행 추가')):null,
    h('div',{class:'actions'},submit,msg));
  if(step.rowFields)addRow();
  rateSync();
  var api={el:f,msg:msg,submit:submit,
    field:function(k){return headFields.filter(function(x){return x.f.k===k;})[0]||null;},   /* v34 수정: 품번 칸 잠그기 */
    rowsNow:function(){return rows;},
    rateSync:function(){rateSync();},   /* v32 BOM 모품목 고르기가 채운 줄에 빨간 표시를 단다 */
    collect:function(){
      var vals={};headFields.forEach(function(x){vals[x.f.k]=x.get();});
      var bad=0,first=null,fmt='';
      headFields.forEach(function(x){
        var need=x.f.req||(x.f.reqIf&&x.f.reqIf(vals));
        var miss=need&&isEmpty(vals[x.f.k]);
        var wrong=!miss&&x.f.valid?x.f.valid(vals[x.f.k]):'';   /* 모양 검사(v12 사업자번호) */
        x.setError(miss?'필수 항목입니다.':wrong);if(miss||wrong){bad++;first=first||x;if(!miss)fmt=fmt||wrong;}
      });
      var out=normVals(step,vals);
      if(step.rowFields){
        var rv=[];
        rows.forEach(function(r){
          var o={};r.fields.forEach(function(x){o[x.f.k]=x.get();});
          var touched=Object.keys(o).some(function(k){var d=r.fields.filter(function(x){return x.f.k===k;})[0].f.def;return !isEmpty(o[k])&&o[k]!==false&&o[k]!==d;});
          if(!touched&&rows.length>1){r.fields.forEach(function(x){x.setError('');});return;}
          r.fields.forEach(function(x){
            var miss=x.f.req&&isEmpty(o[x.f.k]);
            var wrong=!miss&&x.f.valid?x.f.valid(o[x.f.k]):'';   /* v19 공정흐름유형 공정: 등록된 것만 */
            if(!miss&&!wrong&&x.isBad&&x.isBad())wrong='저장된 공정 목록에 없습니다. 이름을 고치거나 「새 공정 추가」로 넣으세요.';   /* v22 */
            if(!miss&&!wrong&&x.f.strictNew&&x.isNew()&&/-/.test(o[x.f.k]))wrong='공정 이름에 「-」를 쓸 수 없습니다.';
            x.setError(miss?'필수 항목입니다.':wrong);if(miss||wrong){bad++;first=first||x;if(!miss)fmt=fmt||wrong;}
          });
          rv.push(normRow(step,o));
        });
        if(step.flowCols){var memos={};rows.forEach(function(r){r.fields.forEach(function(x){var m=x.memo&&x.memo();if(m)memos[x.get()]=m;});});
          out.rows=flowRows(rv);if(out.rows.length)out.name=out.rows.map(function(x){return x.proc;}).join('-');   /* v22: 이름 = 공정 이음(띄어쓰기·끝 「-」 정리) */
          if(!bad)return {ok:true,value:out,memos:memos};}
        else out.rows=rv;
      }
      if(bad){return {ok:false,first:first,count:bad,fmt:fmt};}
      return {ok:true,value:out};
    },
    values:function(){var o={};headFields.forEach(function(x){o[x.f.k]=x.get();});
      if(step.flowCols)o.rows=rows.map(function(r){var v={};r.fields.forEach(function(x){v[x.f.k]=x.get();if(x.isNew())v.isNew=true;});return v;});   /* v19: 공정흐름유형은 일괄 목록에 행도 담는다(v22 isNew = 「새 공정 추가」) */
      else if(step.rowFields)o.rows=rows.map(function(r){var v={};r.fields.forEach(function(x){v[x.f.k]=x.get();});return v;});   /* v43 BOM 여러 건 목록도 행을 담는다 */
      return o;},  /* 검사 없이 지금 칸 값(v7 일괄 목록) */
    reset:function(){
      headFields.forEach(function(x){x.reset();});
      if(step.rowFields){rows.slice().forEach(function(r){r.el.remove();});rows=[];addRow();}
      pickSync();clsHint();rateSync();
    },
    /* 엑셀에서 읽은 값으로 칸을 채운다. head 는 머리 칸, rowVals 는 행 목록(값이 있는 키만 들어 있다). */
    fill:function(head,rowVals){
      headFields.forEach(function(x){if(x.f.k in head)x.set(head[x.f.k]);x.setError('');});
      if(step.rowFields&&rowVals.length){
        rows.slice().forEach(function(r){r.el.remove();});rows=[];
        rowVals.forEach(function(o){var r=addRow();r.fields.forEach(function(x){if(x.f.k in o)x.set(o[x.f.k],o.isNew);});if(r.bomGiven)r.bomGiven(o);if(r.purRedo)r.purRedo();});   /* v89 양식 값에도 구매단가 저절로 — 빈 단가만 채운다 */
      }
      quiet=true;
      Array.prototype.forEach.call(f.querySelectorAll('input,select'),function(i){i.dispatchEvent(new Event('input',{bubbles:true}));});
      quiet=false;if(nameF)markBad();pickSync();rateSync();
    }};
  return api;
}

/* ---------- views ---------- */
var navEl=document.getElementById('nav'),mainEl=document.getElementById('main'),sumEl=document.getElementById('sum'),bannerEl=document.getElementById('banner');
var listBox=null,listBox2=null,msgTimer=null;

function counts(key){
  var a=data[key];
  if(a==null){if(!WDEF||WATCH['erp_'+key])return null;cntAsk(key);var k0=CNT[key];return k0&&k0.all?Object.assign({},k0.all):null;}   /* v225 지켜보지 않는 메뉴 = count() 로만 셈(null = 아직 · 지켜보는 중이면 문서 오기를 기다림) */
  var c={total:a.length,'대기':0,'진행중':0,'완료':0,'오류':0,'수정대기':0};
  a.forEach(function(r){if(ylwGone(r)){c.total--;return;}if(c[r.status]!=null)c[r.status]++;});   /* v104 영림원에 없음은 안 셈 */
  if(WIN[key]){cntAsk(key);var k=CNT[key],d=k&&k.done!=null?k.done-a.filter(ylwGone).length:null;if(d!=null&&d>c['완료']){c.total+=d-c['완료'];c['완료']=d;}}   /* v225 진행 중은 읽은 것 그대로(모두 읽음), 완료 = count()(최근 밖 포함) */
  return c;
}
/* ---------- v225 읽기 줄이기 (사장님 11-13 「1~3번으로 고쳐줘」 — 1 메뉴별로 읽기 · 2 진행 중 + 최근만 · 3 건수는 count()) ----------
   늘 지켜봄(예외) = 담당자(erp_staff) · 기본정보(1~11단계 — 분류 빼고) · 구매단가·환율(날짜로 찾는 기준값) · 구매·생산 문서(진행 중+최근만 — 자재 합치기 MAT_REFS·환율 통화·생산 목록·발주수정 자동이 다른 메뉴에서도 씀) · 조립업체 박스(erp_asmbox, 납품창고 조립처 찾기). v227 링크 자료는 안 읽음.
   메뉴별(그 메뉴일 때만, 떠나면 끊음) = PER_MENU. 조건 = WIN 단계는 「status 대기·진행중·오류·수정대기」 + 「createdAt 최근 RECENT_DAYS 일」 두 질의를 합침, 링크 기록은 시각 칸 최근만.
   RECENT_DAYS = 90 — 발주~납품이 길어도 링크 박스에서 빠지지 않게. 그보다 오래된 완료 자료 = 목록 아래 「지난 자료 보기」(기간을 골라 그때만 한 번 읽음, 동기화에 안 섞음).
   ⚠ 링크 박스 내용은 최근 90일 발주서로 다시 짜인다(그보다 오래된 발주는 링크에서 빠짐). 브라우저 저장(캐시) 없음. */
var WERR={},RECENT_DAYS=90,OPEN_ST=['대기','진행중','오류','수정대기','발주대기'],WATCH={},WDEF=null,CNT={},CNTQ={},OLD={};
var WIN={imporders:1,imppays:1,impinvs:1,impbls:1,impins:1,purreqs:1,purapprs:1,purords:1,purchases:1,purdelvs:1,pomods:1,purcalcs:1,prods:1,proddlvs:1,prodmoves:1};
var PER_MENU={classes:function(){return navBoxOf(cur)==='base';},stocks:function(){return cur==='stocks'||cur==='pdm';}};   /* v512 본사 생산 발주대기 = 생산처 재고(vbStkOf) */
['imporders','imppays','impinvs','impbls','impins'].forEach(function(k){PER_MENU[k]=function(){return (BYKEY[cur]||{}).page==='수입';};});
['purreqs','purapprs','purcalcs'].forEach(function(k){PER_MENU[k]=function(){return (BYKEY[cur]||{}).page==='구매'||(k!=='purcalcs'&&(cur==='pdm'||cur==='vappr'));};});   /* v255 구매발주요청 상태(구매요청·품의)를 구매발주납품 관리에서도 봄 */
PER_MENU.prodmoves=function(){return (BYKEY[cur]||{}).page==='생산'||cur==='pdm';};   /* v494 본사 영림원등록대기 */
PER_MENU.setitems=function(){return cur==='setitems';};   /* v235 */
Object.keys(PER_MENU).forEach(function(k){if(k==='stocks')return;var f=PER_MENU[k];PER_MENU[k]=function(){return f()||cur==='vappr';};});   /* v272 구매/발주 품의 「영림원 입력대기」 = 모든 메뉴 입력대기 → 이 메뉴에선 메뉴별 단계도 읽음(진행 중 + 최근만, 떠나면 끊음) */
Object.keys(PER_MENU).forEach(function(k){var f=PER_MENU[k];PER_MENU[k]=function(){return f()||(cur==='bdreg'&&MAT_REFS.some(function(x){return x.key===k;}));};});   /* v310 구매자재 일괄등록 줄 수정 — 자재번호를 고치면 번호를 쓰는 문서(MAT_REFS)가 다 읽혀야 저장됨(matPlan) */
function wSince(){return new Date(Date.now()-RECENT_DAYS*864e5).toISOString();}
function wDefs(){
  var L=function(sn){return sn.docs.map(function(x){return Object.assign({id:x.id},x.data());});},d=[];
  STEPS.forEach(function(s){d.push({c:'erp_'+s.key,spec:WIN[s.key]?{open:1,t:['createdAt']}:null,when:PER_MENU[s.key],
    on:function(sn){data[s.key]=L(sn);delete WERR[s.key];if(CNT[s.key])CNT[s.key].doneT=0;refreshAll();},err:function(){data[s.key]=data[s.key]||[];WERR[s.key]=1;refreshAll();},off:function(){data[s.key]=null;delete WERR[s.key];}});   /* v305 WERR = 읽기 실패(빈 목록) → 결과 맞추기에서 뺌 */});
  d.push({c:BD_PATH,on:function(sn){BD.base=L(sn);nwMerge();BD.err='';bdRedraw();},err:function(e){BD.base=BD.base||[];nwMerge();BD.err='보드/엣지 매입현황 자료를 읽지 못했습니다: '+errText(e);bdRedraw();},off:function(){BD.docs=null;BD.base=null;}});
  d.push({c:NW_PATH,on:function(sn){NW.main=L(sn);nwMerge();bdRedraw();},err:function(){NW.main=NW.main||[];}});   /* v338 영림원품목등록 보내기 나눔(머리) */
  NW_NAMES.forEach(function(n){d.push({c:NW_PATH+'/'+n+'/제품',on:function(sn){NW.parts[n]=L(sn);nwMerge();bdRedraw();},err:function(){}});});   /* v338 조각(제품마다) */   /* v277 보내기(공개 창고, 읽기만) · v281 구매자재 일괄등록 메뉴에서만 → v305 늘(결과 맞추기) */
  d.push({c:'erp_rates',on:function(sn){data.rates=L(sn);refreshAll();},err:function(){data.rates=data.rates||[];refreshAll();}});   /* v167 환율(기준정보) */
  d.push({c:'erp_imports',spec:{open:1,t:['createdAt']},on:function(sn){IMPORTS=L(sn);if(impDraw)impDraw();if(ifRefresh)ifRefresh();},err:function(){IMPORTS=IMPORTS||[];if(impDraw)impDraw();}});   /* v23 불러오기 요청 */
  d.push({c:'erp_stocks',when:PER_MENU.stocks,on:function(sn){STOCKS=L(sn);renderNav();if(stkDraw)stkDraw();if(typeof vbStkRedo==='function')vbStkRedo();},err:function(){STOCKS=STOCKS||[];renderNav();if(stkDraw)stkDraw();},off:function(){STOCKS=null;}});   /* v102 */
  return d;
}
function wSync(){
  if(!db||!db.watch)return;if(!WDEF)WDEF=wDefs();
  WDEF.forEach(function(w){var want=머리없음?(머리켬&&머리쓸(w.c)):(!w.when||w.when()),on=!!WATCH[w.c];
    if(want&&!on){var sp=w.spec?{open:w.spec.open?OPEN_ST:null,t:w.spec.t||[],since:wSince()}:null;WATCH[w.c]=db.watch(w.c,sp,w.on,w.err);}
    else if(!want&&on){WATCH[w.c]();delete WATCH[w.c];if(w.off)w.off();}});
}
/* 건수(보이는 메뉴 줄·맨 위 요약만 부름): 지켜보는 WIN 단계 = 완료만 count() 한 번(문서가 바뀌면 다음에 다시) · 지켜보지 않는 단계 = 상태마다 count()(5분에 한 번까지) */
function cntAsk(key,force){
  if(!db||!db.countEq)return;var all=data[key]==null,f=all?'all':'done',k=CNT[key]||(CNT[key]={}),q=key+'/'+f;
  if(CNTQ[q])return;if(!force&&k[f+'T']&&(!all||Date.now()-k[f+'T']<300000))return;CNTQ[q]=1;
  var sts=all?STATUS:['완료'];
  Promise.all(sts.map(function(st){return db.countEq('erp_'+key,'status',st);})).then(function(ns){
    if(all){var o={total:0};sts.forEach(function(st,i){o[st]=ns[i];o.total+=ns[i];});k.all=o;}else k.done=ns[0];
    k[f+'T']=Date.now();CNTQ[q]=0;renderNav();renderSum();if(cur===key)renderList();},function(e){k[f+'T']=Date.now();CNTQ[q]=0;console.warn('건수 못 셈',key,e);});
}
/* 「지난 자료 보기」 — 최근 RECENT_DAYS 일 밖 자료. 기간을 골라 「보기」를 누를 때만 그 기간(createdAt)을 한 번 읽는다. 지금 목록에 있는 것은 빼고 보임 */
function oldBox(s){
  var o=OLD[s.key]||(OLD[s.key]={open:false,from:'',to:'',list:null,busy:0,err:''}),ymd=function(t){var p=function(n){return String(n).padStart(2,'0');};return t.getFullYear()+'-'+p(t.getMonth()+1)+'-'+p(t.getDate());};
  var e0=new Date(Date.now()-RECENT_DAYS*864e5);if(!o.to)o.to=ymd(e0);if(!o.from)o.from=ymd(new Date(e0.getTime()-30*864e5));
  var fi=h('input',{type:'date',value:o.from,'aria-label':'시작일',on:{change:function(){o.from=fi.value;}}}),ti=h('input',{type:'date',value:o.to,'aria-label':'끝일',on:{change:function(){o.to=ti.value;}}});
  var go1=function(){
    if(!o.from||!o.to||o.from>o.to){o.err='기간을 확인해 주세요.';renderList();return;}
    if(!db||!db.range){o.err='연결되지 않았습니다.';renderList();return;}
    var a=new Date(o.from+'T00:00:00'),b=new Date(new Date(o.to+'T00:00:00').getTime()+864e5);
    o.busy=1;o.err='';o.open=true;renderList();
    db.range('erp_'+s.key,'createdAt',a.toISOString(),b.toISOString()).then(function(l){o.list=l;o.busy=0;renderList();},function(e){o.busy=0;o.err='읽지 못했습니다: '+errText(e);renderList();});};
  var have={};(data[s.key]||[]).forEach(function(r){have[r.id]=1;});
  var l=(o.list||[]).filter(function(r){return !have[r.id];}).sort(function(x,y){return (y.createdAt||'')<(x.createdAt||'')?-1:1;});
  var body=o.busy?[h('div',{class:'empty'},'불러오는 중입니다.')]:o.err?[h('div',{class:'empty'},o.err)]:o.list==null?[]:
    l.length?[h('div',{class:'lsinfo'},o.from+' ~ '+o.to+' · '+l.length+'건')].concat(l.map(function(r){return recCard(s,r,{pk:function(){return null;}},{});})):[h('div',{class:'empty'},'그 기간에 지난 자료가 없습니다.')];
  var d=h('details',{class:'oldbox'},[h('summary',{},'지난 자료 보기'),h('div',{class:'hint'},'평소에는 진행 중인 것과 최근 '+RECENT_DAYS+'일 것만 읽습니다. 기간을 고르고 「보기」를 누르면 그 기간만 읽습니다.'),
    h('div',{class:'oldrow'},fi,h('span',{},'~'),ti,h('button',{type:'button',class:'btn small',on:{click:go1}},'보기'))].concat(body));
  d.open=o.open;d.addEventListener('toggle',function(){o.open=d.open;});
  return d;
}
/* v120 맨 위 메뉴 = 박스. 사장님 말씀 「현재 입력폼 12345678~11 로 연결나눠진 기본입력 들을 기본입력 박스안에 순서대로 정렬 되게 해줘 나머지 박스도 영림원 의 입력 흐름에 맞는 순서를 정해서 박스 클릭시 해당 입력의 나열이 보이도록 해줘」
   박스 순서 = NAV_BOXES. 박스를 누르면 목록이 펼쳐짐(한 번에 하나) · 지금 메뉴의 박스는 열림(navOpen=null) · 보이는 메뉴 없는 박스는 숨김(v115 권한) */
var NAV_BOXES=[
  {id:'base',title:'기본입력',icon:'layers',items:function(){var a=STEPS.filter(function(s){return !s.hidden&&!s.page;}).map(function(s){return s.key;});   /* v324 「영림원 기본정보 입력」·「제품 등록 점검표」 지움 */a.splice(a.indexOf('materials')+1,0,'bdreg','bdmix');return a;}},   /* v281 구매자재 일괄등록 = 5 자재등록 다음 */
  {id:'pgb',title:'제품별',icon:'box',items:function(){return ['pgb'];}},   /* v382 사장님 「그러지 말고 제품별 박스를 만들어 줘」 */
  {id:'구매',title:PAGE_NAMES['구매'],icon:'sheet',items:function(){return ['purprices','purreqs','purapprs','purords','purchases','purdelvs','pomods','purcalcs'];}},   /* v126 발주서관리 */   /* v223 사장님 「발주3건은 그대로 두고 저 메뉴를 없애 달라고」 — 메뉴 목록에서만 뺌. 화면(renderPodocs)·박스 동기화(refreshAll)·#podocs/번호 주소·업체별 링크는 그대로 */
  {id:'수입',title:PAGE_NAMES['수입'],icon:'import',items:function(){return ['imporders','imppays','impinvs','impbls','impins'];}},
  {id:'생산',title:PAGE_NAMES['생산'],icon:'layers',items:function(){return ['prods','proddlvs'];}},   /* v223 「생산/외주 발주서」 메뉴만 뺌(asmBoxSync·업체별 링크 그대로) */
  /* v224 사장님 「업체별 링크 메뉴도 삭제」 — 메뉴 박스 뺌 · v226 업체 링크 페이지 파일 지움 · v227 화면 코드도 뺌 */
  {id:'pdm',title:'생산/구매발주납품관리',icon:'box',items:function(){return ['pdm'];}},   /* v230 사장님 「구매발주납품 관리 메뉴를 만들어서 그안에 테스트에 사용된 모든 거래처 박스를 만들어줘」 */
  {id:'vappr',title:'구매/발주 품의',icon:'sheet',items:function(){return ['vappr'];}},   /* v266 구매발주요청 품의 */
  {id:'samei',title:'동일품',icon:'sheet',items:function(){return ['samei'];}},   /* v506 명세 품명 ↔ 등록 품목 */
  {id:'물류기본',title:PAGE_NAMES['물류'],icon:'layers',items:function(){return ['setitems','vpnames'];}},   /* v235 세트구성품등록 · v263 2. 벤더피아 상품명연결 */
  {id:'물류',title:'물류 · [물류] 재고현황',icon:'box',items:function(){return ['stocks'];}},
  {id:'admin',title:'관리자',icon:'users',items:function(){return ['staff','vperm','ids'];}}];   /* v255 사장님 「입력폼에 관리자메뉴를 만들어 이곳에서 현재의 담당자관리/거래처별 발주권한관리/아이디관리 를 할 수 있도록」 — 담당자 관리(#staff)를 이 박스 안으로 옮김(화면·기능 그대로) */
var NARROW=function(){return !!(window.matchMedia&&matchMedia('(max-width:820px)').matches);};   /* v164 */
var navOpen=NARROW()?'':null;   /* null = 지금 메뉴의 박스 · '' = 모두 닫음 · 박스 id */
function navBoxOf(k){for(var i=0;i<NAV_BOXES.length;i++)if(NAV_BOXES[i].items().indexOf(k)>=0)return NAV_BOXES[i].id;return '';}
/* v256 사장님 「메뉴이동 / 메뉴토글이 닫아지면 현재 펼쳐진 작업페이지도 나타나지않게 해주세요.」 — 지금 메뉴의 박스를 닫거나 다른 박스를 열면 작업페이지를 지움(주소 #… 도 뺌). 입력 중이던 칸은 다른 메뉴로 갈 때처럼 남지 않음 */
function navShut(){cur='';try{history.replaceState(null,'',location.pathname+location.search);}catch(e){}renderNav();renderSum();renderStep();}
function renderNav(){
  var cntText=function(c){return c.total?('대기 '+c['대기']+' · 완료 '+c['완료']+(c['수정대기']?' · 수정대기 '+c['수정대기']:'')+(c['오류']?' · 오류 '+c['오류']:'')):'아직 없음';};
  var last=STOCKS?stkLast():'';
  var seeK=function(k){return isAdmKey(k)?!!(ME&&ME.admin):canMenu(menuOf(k),'r');};   /* v115 보기 권한 · 담당자 관리는 관리자만 */
  var item=function(k,i){
    var s=BYKEY[k]||{},num,title=s.title,sub;
    if(k==='stocks'){num=ico('box');title='물류 · [물류] 재고현황';sub=STOCKS==null?(WATCH.erp_stocks?'불러오는 중':''):last?stkTime(last):'아직 없음';}   /* v225 재고는 그 메뉴에서만 읽음 */
    else if(k==='staff'){num=ico('users');title='담당자 관리';sub=STAFF?STAFF.length+'명':'불러오는 중';}
    else if(k==='vperm'){num=ico('box');title='거래처별 발주권한관리';sub='거래처 '+vrVendors().length;}   /* v255 */
    else if(k==='ids'){num=ico('users');title='아이디관리';sub=STAFF?STAFF.length+'개':'불러오는 중';}   /* v255 */
    else if(k==='vpnames'){num=String(i);title='벤더피아 상품명연결';sub=VP.prods?'상품 '+VP.prods.length.toLocaleString():'';}   /* v263 */
    else if(k==='vappr'){num=ico('sheet');title='구매/발주 품의';sub='';}   /* v266 */
    else if(k==='samei'){num=ico('sheet');title='동일품';sub='';}   /* v506 */
    else if(k==='bdreg'){num=ico('import');title='구매자재 일괄등록';sub='';}   /* v281 */
    else if(k==='bdmix'){num=ico('import');title=MIX_SRC;sub='';}   /* v314 */
    else if(k==='pgb'){num=ico('box');title='제품별';sub='제품 '+pgbProds().length;}   /* v382 */
    else if(k==='pdm'){num=ico('box');title='생산/구매발주납품관리';sub='거래처 '+pdmBoxes().length;}   /* v230 */
    else{num=s.page?String(i):String(s.n);var cc=counts(k);sub=cc==null?'불러오는 중':cntText(cc);}   /* v225 */
    return h('button',{type:'button',on:{click:function(){go(k);if(NARROW()){navOpen='';renderNav();var m=document.getElementById('main');if(m)window.scrollTo(0,Math.max(0,m.getBoundingClientRect().top+window.pageYOffset-70));}}},'aria-current':k===cur?'step':null},
      h('span',{class:'num'},num),h('span',{},h('div',{class:'nt'},title),h('div',{class:'ns'},sub)));};
  var curBox=navBoxOf(cur),open=navOpen==null?curBox:navOpen,out=[];
  NAV_BOXES.forEach(function(b){
    var ks=b.items().filter(seeK);if(!ks.length)return;
    var isOpen=open===b.id,n=0;
    out.push(h('button',{type:'button',class:'navck navbox'+(b.id===curBox?' here':''),'aria-expanded':isOpen?'true':'false',
      on:{click:function(){navOpen=isOpen?'':b.id;if(cur&&(isOpen||b.id!==curBox))navShut();else renderNav();}}},   /* v256 메뉴 닫음·다른 메뉴로 옮김 = 작업페이지도 감춤 */
      h('span',{class:'num'},ico(b.icon)),h('span',{},h('div',{class:'nt'},b.title)),h('span',{class:'navarr','aria-hidden':'true'},isOpen?'▾':'▸')));
    if(isOpen)out.push(h('div',{class:'navlist'},ks.map(function(k){n++;return item(k,n);})));
  });
  navEl.replaceChildren.apply(navEl,out);
}
function renderSum(){
  if(!cur||cur==='stocks'||cur==='vpnames'||cur==='bdreg'||cur==='bdmix'||isAdmKey(cur)||cur==='pdm'||cur==='pgb'||cur==='vappr'||cur==='samei'||cur==='podocs'||cur==='asmpo'||cur==='links'||!canMenu(menuOf(cur),'r')){sumEl.replaceChildren();return;}   /* v115 담당자 관리도 */   /* v102 재고 조회는 대기·완료 문서가 없다 */
  var t={'대기':0,'진행중':0,'완료':0,'오류':0,'수정대기':0};
  var pg=(BYKEY[cur]||{}).page||'';   /* v75 맨 위 요약 = 지금 페이지 것만(1~11단계에 수입을 섞지 않음) */
  STEPS.filter(function(s){return (s.page||'')===pg;}).forEach(function(s){var c=counts(s.key);if(c)STATUS.forEach(function(k){t[k]+=c[k];});});
  sumEl.replaceChildren(
    h('span',{class:'pill'},'대기 '+t['대기']),
    h('span',{class:'pill'},'진행중 '+t['진행중']),
    h('span',{class:'pill ok'},'완료 '+t['완료']),
    t['수정대기']?h('span',{class:'pill'},'수정대기 '+t['수정대기']):'',   /* replaceChildren 에 null 을 주면 「null」 글자(v24) */
    h('span',{class:'pill'+(t['오류']?' err':'')},'오류 '+t['오류']));
}
function datalist(id,vals){
  var seen={};LISTS[id]=vals.filter(function(v){if(!v||seen[v])return false;seen[v]=1;return true;});
}
/* v105 영림원에 있다고 확인된 거래처도 거래처 목록에 더한다(종류가 달라도). 확인 = ① 1 거래처 문서가 완료이고 영림원에서 불러왔거나(source 영림원) 불러오기에서 비교됨(ylwCheckedAt)
   ② 영림원에서 불러온 문서(source 영림원·완료)에 그 칸의 거래처로 나온 이름. 「영림원에 없음」(v104)·대기·오류는 뺀다. 기존 조건(완료 + 종류)은 그대로 앞에. */
function vendSure(r){return r.status==='완료'&&!ylwGone(r)&&(r.source==='영림원'||!!r.ylwCheckedAt);}
var VEND_FROM={'dl-vendors':[['workcenters',function(d){return [d.vendor];}]],
  'dl-impvendors':['imporders','imppays','impinvs','impbls','impins'].map(function(k){return [k,function(d){return [d.vendor];}];}),
  'dl-purvendors':[['purprices',function(d){return [d.vendor];}],['purreqs',function(d){return (d.rows||[]).map(function(x){return x&&x.vendor;});}],['purapprs',function(d){return (d.rows||[]).map(function(x){return x&&x.vendor;});}],['purchases',function(d){return (d.rows||[]).map(function(x){return x&&x.vendor;}).concat((d.pos||[]).map(function(x){return x&&x.vendor;}));}]]};
function vendList(id,kind){
  var vs=data.vendors||[],nm=function(r){return String(r.name||'').trim();};
  var base=vs.filter(function(r){return r.status==='완료'&&!ylwGone(r)&&(r.kinds||[]).indexOf(kind)>=0;}).map(nm),more=[];
  var add=function(n){n=String(n==null?'':n).trim();if(!n||base.indexOf(n)>=0||more.indexOf(n)>=0)return;more.push(n);};   /* v107 이름 글자 그대로만(종류 괄호 붙임 없앰) */
  vs.filter(vendSure).forEach(function(r){add(nm(r));});
  (VEND_FROM[id]||[]).forEach(function(src){(data[src[0]]||[]).filter(function(d){return d.source==='영림원'&&d.status==='완료'&&!ylwGone(d);}).forEach(function(d){src[1](d).forEach(function(n){
    n=String(n==null?'':n).trim();if(!n)return;
    var v=vs.filter(function(r){return nm(r)===n;})[0];if(v&&(ylwGone(v)||v.status==='대기'||v.status==='오류'))return;
    add(n);});});});
  return base.concat(more);
}
/* v106 거래처 밖 모든 드롭다운도 영림원에서 확인된 값을 더한다. 확인된 문서 = 완료 · 「영림원에 없음」 아님 · 영림원에서 불러왔거나(source) 불러오기에서 같음(ylwCheckedAt, 차이 없음).
   ① 고정 목록(opts: 단위·통화·창고·내외자구분·품목자산분류 …) = 그 메뉴의 확인된 문서 그 칸(머리·줄) 값 ② 앞 단계 목록(dl-…) = DL_FROM 의 메뉴·칸 값. 기존 목록·조건은 그대로 앞에. */
function ylwSure(d){return !!d&&d.status==='완료'&&!ylwGone(d)&&(d.source==='영림원'||(!!d.ylwCheckedAt&&!d.ylwDiff));}
var OPTX=new Map();   /* 고정 목록 배열 → 더한 값 */
function optVals(f){var o=f.opts||[],x=OPTX.get(o);return x&&x.length?o.concat(x):o;}
function sureVals(key,get){var out=[];(data[key]||[]).filter(ylwSure).forEach(function(d){[].concat(get(d)).forEach(function(v){v=v==null||typeof v==='object'?'':String(v).trim();if(v&&out.indexOf(v)<0)out.push(v);});});return out;}
function rowsOf(k){return function(d){return (d.rows||[]).map(function(r){return r&&r[k];});};}
var DL_FROM={'dl-wc':[['workcenters',function(d){return d.kind==='사외외주'?d.name:'';}],['contracts',function(d){return d.vendor;}],['prods',rowsOf('wc')]],
  'dl-wcreg':[['contracts',function(d){return d.vendor;}],['prods',rowsOf('wc')]],
  'dl-procs':[['boms',rowsOf('proc')],['flows',rowsOf('proc')],['contracts',rowsOf('proc')],['itemmats',function(d){return (d.procs||[]).map(function(x){return x&&x.proc;});}],['prods',rowsOf('proc')]],
  'dl-codes':[['boms',function(d){return [d.pcode].concat(rowsOf('ccode')(d));}],['itemmats',function(d){return [d.code].concat((d.mats||[]).map(function(x){return x&&x.ccode;}));}],['contracts',rowsOf('pcode')]]};
DL_FROM['dl-proc']=DL_FROM['dl-procs'];
function dlMore(id,base){var out=base.slice();(DL_FROM[id]||[]).forEach(function(src){sureVals(src[0],src[1]).forEach(function(v){if(out.indexOf(v)<0)out.push(v);});});return out;}
function optRefresh(){
  OPTX=new Map();
  STEPS.forEach(function(s){
    var add=function(f,get){if(!Array.isArray(f.opts)||f.type==='multi')return;var cur=OPTX.get(f.opts)||[];
      sureVals(s.key,get).forEach(function(v){if(f.opts.indexOf(v)<0&&cur.indexOf(v)<0)cur.push(v);});if(cur.length)OPTX.set(f.opts,cur);};
    (s.fields||[]).forEach(function(f){add(f,function(d){return d[f.k];});});
    (Array.isArray(s.rowFields)?s.rowFields:[]).forEach(function(f){add(f,rowsOf(f.k));});
  });
}
function refreshLists(){
  optRefresh();   /* v106 */
  var vend=vendList('dl-vendors','외주가공거래처');
  var wc=(data.workcenters||[]).filter(function(r){return r.kind==='사외외주';}).map(function(r){return r.name;});
  datalist('dl-vendors',vend);
  datalist('dl-whvendors',(data.vendors||[]).filter(function(r){return r.status==='완료'&&!ylwGone(r)&&(r.kinds||[]).indexOf('외주가공거래처')>=0;}).map(function(r){return String(r.name||'').trim();}));   /* v325 창고 외주거래처 */
  datalist('dl-depts',deptDone());
  datalist('dl-allvendors',(data.vendors||[]).filter(function(r){return r.status==='완료'&&!ylwGone(r);}).map(function(r){return String(r.name||'').trim();}).filter(Boolean));   /* v346 품목 기본구매처·수탁거래처 = 2 거래처등록 완료 전부(영림원 거래처 코드도움) */   /* v333 1 부서등록 완료 부서 = 창고 현장부서 */
  var whs=whDone();PUR_WHS.length=0;Array.prototype.push.apply(PUR_WHS,whs);datalist('dl-whs',whs);   /* v325 2 창고등록 완료 창고 = 워크센터 창고 칸·구매 창고(PUR_WHS 같은 배열을 그 자리에서) */
  datalist('dl-wc',dlMore('dl-wc',KNOWN_WC.concat(wc)));
  datalist('dl-procs',dlMore('dl-procs',(data.processes||[]).filter(function(r){return r.status!=='오류';}).map(function(r){return String(r.name||'').trim();})));
  datalist('dl-proc',dlMore('dl-proc',KNOWN_PROC.concat((data.processes||[]).map(function(r){return r.name;}))));
  datalist('dl-codes',dlMore('dl-codes',(data.items||[]).concat(data.materials||[]).map(function(r){return r.code;})));   /* v25: 자재번호도 BOM 하위품번 */
  datalist('dl-itemcodes',(data.items||[]).filter(function(r){return r.status!=='오류'&&!ylwGone(r)&&IF_ASSETS.indexOf(String(r.asset||'').trim())>=0;}).map(function(r){return String(r.code||'').trim();}));   /* v48 · v328 영림원 제품명 코드도움 = 제품·반제품만, 영림원에 없음 뺌 */
  datalist('dl-wcreg',dlMore('dl-wcreg',(data.workcenters||[]).filter(function(r){return r.status!=='오류';}).map(function(r){return String(r.name||'').trim();})));   /* v55 */
  datalist('dl-impvendors',vendList('dl-impvendors','해외매입거래처'));   /* v74 수입처 */
  datalist('dl-prods',prodReady().map(function(r){return r.code;}));   /* v81 */
  datalist('dl-films',uniq(impFilms().map(function(r){return String(r.code||'').trim();})));   /* v74 수입 필름 = 자재소분류 중분류 T엣지필름 · v122 영림원에서 불러온 자재 포함(impFilms) */
  datalist('dl-purvendors',(data.vendors||[]).filter(function(r){return r.status==='완료'&&!ylwGone(r)&&(r.kinds||[]).some(function(k){return k==='국내매입거래처'||k==='해외매입거래처';});}).map(function(r){return String(r.name||'').trim();}));   /* v108 구매거래처 = 501868 코드도움 기준(국내매입·해외매입, 입력작업자/화면별-요령.md 39465c4). v105 더하기는 안 씀 */
  datalist('dl-plates',uniq(purPlates().map(function(r){return String(r.code||'').trim();}).filter(Boolean)));   /* v112 구매 품번 = 영림원 「구매 품번」 코드도움 자산(PUR_ASSETS) · 완료 · 영림원에 없음 뺌 */
  datalist('dl-impopenpos',impChainOpen('imppays').map(function(r){return String(r.pono||'').trim();}));   /* v95 */
  datalist('dl-impopenpays',impChainOpen('impinvs').map(function(r){return String(r.payno||'').trim();}));
  datalist('dl-openbls',impblOpen().map(function(r){return String(r.blno||'').trim();}));   /* v91 앞 문서 번호(양식 드롭다운) */
  datalist('dl-openpos',purOpen().map(function(r){return purTrim(r.pono);}));
  datalist('dl-calcdlvs',calcOpen().map(function(r){return purTrim(r.dlvno);}));   /* v229 */
  datalist('dl-openreqs',purLinkOpen('purapprs').map(function(r){return purTrim(r.reqno);}));   /* v121 */
  datalist('dl-openapprs',purLinkOpen('purords').map(function(r){return purTrim(r.apprno);}));
  datalist('dl-prodplans',prodDlvOpen().map(function(d){return purTrim(d.planNo);}).filter(Boolean));   /* v171 외주납품 양식 드롭다운 */
  datalist('dl-prodorders',[].concat.apply([],(data.prods||[]).filter(function(d){return !prodDone(d);}).map(function(d){return (d.rows||[]).map(function(r){return purTrim(r.orderNo);});})));
  datalist('dl-flows',(data.flows||[]).filter(function(r){return r.status!=='오류';}).map(function(r){return String(r.name||'').trim();}));
  /* v25 분류: 소분류 목록(품목·자재), 대·중분류 목록은 지금 고른 품목구분·대분류 아래 것만(고르기 전이면 전체) */
  var cls=(data.classes||[]).filter(function(r){return r.status!=='오류';}),tr=function(v){return String(v==null?'':v).trim();};
  datalist('dl-cls-item',cls.filter(function(r){return r.kind==='제상품';}).map(clsPath));   /* v26: 값 = 대 > 중 > 소 경로 */
  datalist('dl-cls-mat',cls.filter(function(r){return r.kind==='자재';}).map(clsPath));
  var ck=cls.filter(function(r){return !CLS_PICK.kind||r.kind===CLS_PICK.kind;});
  datalist('dl-cls-big',ck.map(function(r){return tr(r.big);}));
  datalist('dl-cls-mid',ck.filter(function(r){return !CLS_PICK.big||tr(r.big)===CLS_PICK.big;}).map(function(r){return tr(r.mid);}));
  upRefresh();   /* v379 */
  LIVE=LIVE.filter(function(x){return x.el.isConnected;});
  LIVE.forEach(function(x){x.redo();});
}
/* v379 분배 방 사장님 「드롭 선택 시 거래처명 필터 기능 모든 드롭 선택 칸에 적용시켜」 — 거래처가 붙는 목록 = 공용 고르기 창(../발주역입력/표입력.js v11 표입력.창: 찾기 · 업체 체크 · 줄 옆 거래처명).
   업체: 품번·자재번호 = 구매단가등록 완료 구매거래처(발주역입력 v10 과 같은 기준) · 워크센터 = 그 외주거래처 · 문서 번호 = 그 문서(머리·줄) 거래처. 없음 = 「없음」. 체크 기억 = 이 기기(목록마다). */
var UP_CODE={},UP_WC={},UP_DOC={},UP_CODE_DL=['dl-codes','dl-itemcodes','dl-plates','dl-films','dl-prods'],UP_WC_DL=['dl-wc','dl-wcreg'];
function upRefresh(){
  var t=function(v){return String(v==null?'':v).trim();},add=function(m,k,v){k=t(k);v=t(v);if(!k)return;var a=m[k]=m[k]||[];if(v&&a.indexOf(v)<0)a.push(v);};
  UP_CODE={};(data.purprices||[]).forEach(function(x){if(x.status==='완료'&&!ylwGone(x))add(UP_CODE,x.code,x.vendor);});
  UP_WC={};(data.workcenters||[]).forEach(function(x){if(x.status!=='오류'&&!ylwGone(x))add(UP_WC,x.name,x.vendor);});
  var dv=function(d){var o=[t(d.vendor)];(d.rows||[]).forEach(function(r){if(r){o.push(t(r.vendor));if(r.wc)(UP_WC[t(r.wc)]||[]).forEach(function(v){o.push(v);});}});if(d.wc)(UP_WC[t(d.wc)]||[]).forEach(function(v){o.push(v);});return o.filter(function(v,i){return v&&o.indexOf(v)===i;});};
  var doc=function(id,docs,key){var m=UP_DOC[id]={};(docs||[]).forEach(function(d){[].concat(key(d)).forEach(function(k){k=purTrim(k);if(!k)return;var a=m[k]=m[k]||[];dv(d).forEach(function(v){if(a.indexOf(v)<0)a.push(v);});});});};
  UP_DOC={};
  try{doc('dl-impopenpays',impChainOpen('impinvs'),function(r){return r.payno;});
    doc('dl-openbls',impblOpen(),function(r){return r.blno;});
    doc('dl-openpos',purOpen(),function(r){return r.pono;});
    doc('dl-calcdlvs',calcOpen(),function(r){return r.dlvno;});
    doc('dl-openreqs',purLinkOpen('purapprs'),function(r){return r.reqno;});
    doc('dl-openapprs',purLinkOpen('purords'),function(r){return r.apprno;});
    doc('dl-impopenpos',impChainOpen('imppays'),function(r){return r.pono;});
    doc('dl-prodplans',prodDlvOpen(),function(d){return d.planNo;});
    doc('dl-prodorders',(data.prods||[]).filter(function(d){return !prodDone(d);}),function(d){return (d.rows||[]).map(function(r){return r&&r.orderNo;});});
  }catch(e){console.warn('거래처 목록',e);}
}
function upOf(dl,v){v=String(v==null?'':v).trim();if(UP_CODE_DL.indexOf(dl)>=0)return UP_CODE[v]||[];if(UP_WC_DL.indexOf(dl)>=0)return UP_WC[v]||[];if(UP_DOC[dl])return UP_DOC[dl][v]||[];return null;}
function upHas(dl){return UP_CODE_DL.indexOf(dl)>=0||UP_WC_DL.indexOf(dl)>=0||!!UP_DOC[dl];}
/* 앵커 칸에 고르기 창 — vals = 목록 값 · lab = 보이는 글(값 → 글) · direct = 「직접 입력」 줄(값 DIRECT) · pick(v) */
function upPick(anchor,dl,vals,lab,direct,pick){
  if(!window.표입력||!표입력.창)return false;
  var rows=vals.map(function(v){var u=upOf(dl,v)||[],l=lab?lab(v):v;return {v:v,글:l!==v?l:'',업:u,덧:u.join(' · ')};});
  if(direct)rows.push({v:DIRECT,표:direct});
  표입력.창(anchor,rows,'입력폼:'+dl,function(v){pick(v);});
  return true;
}
/* 단추 하나 + 고르는 작은 창(엑셀/구글 스프레드시트). 바깥을 누르거나 Esc 면 닫힌다 (v10) */
var pickOpen=null;
function pickClose(){if(pickOpen){pickOpen.menu.hidden=true;pickOpen.btn.setAttribute('aria-expanded','false');pickOpen=null;}}
document.addEventListener('click',function(e){if(pickOpen&&!pickOpen.box.contains(e.target))pickClose();});
document.addEventListener('keydown',function(e){if(e.key==='Escape'&&pickOpen){var b=pickOpen.btn;pickClose();b.focus();}});
/* 고르는 창의 프로그램 로고 — 글자 대신 (v11). 이름(엑셀·구글 스프레드시트)은 title·aria-label 로만 남긴다 */
var LOGOS={
  '엑셀':'<rect x="2" y="2" width="28" height="28" rx="5" fill="#107C41"/><path d="M10 9h4.2l2 4 2-4H22.4l-4 7 4 7h-4.2l-2.2-4.1-2.2 4.1H9.6l4-7z" fill="#fff"/>',
  '구글 스프레드시트':'<path d="M8 2h11l8 8v17a3 3 0 0 1-3 3H8a3 3 0 0 1-3-3V5a3 3 0 0 1 3-3z" fill="#0F9D58"/><path d="M19 2v6a2 2 0 0 0 2 2h6z" fill="#87CEAC"/><path d="M10 14h12v10H10zm2 2v2h3v-2zm5 0v2h3v-2zm-5 4v2h3v-2zm5 0v2h3v-2z" fill="#fff" fill-rule="evenodd"/>'};
function logo(n){
  var v=document.createElementNS('http://www.w3.org/2000/svg','svg');
  v.setAttribute('viewBox','0 0 32 32');v.setAttribute('aria-hidden','true');v.innerHTML=LOGOS[n];
  return v;
}
function pick(icon,label,choices){
  var menu=h('div',{class:'pickmenu',role:'menu',hidden:true},choices.map(function(c){
    return h('button',{type:'button',class:'btn',role:'menuitem',title:c[0],'aria-label':c[0],on:{click:function(){pickClose();c[1]();}}},logo(c[0]));}));
  var btn=h('button',{type:'button',class:'btn','aria-haspopup':'menu','aria-expanded':'false',on:{click:function(){
    var was=pickOpen&&pickOpen.menu===menu;pickClose();
    if(!was){menu.hidden=false;btn.setAttribute('aria-expanded','true');pickOpen={box:box,menu:menu,btn:btn};menu.firstChild.focus();}}}},icon,label);
  var box=h('div',{class:'pick'},btn,menu);
  return box;
}
/* ---------- v23 영림원에서 불러오기 ----------
   단추를 누르면 요청 상자가 열린다: 범위(전체 기본 / T로 시작하는 것만) + 「건수 먼저 보기」·「불러오기 요청」.
   요청은 erp_imports 에 「대기」로 쌓이고, 입력 작업자가 영림원 조회 화면에서 읽어 처리한다(규약 IMPORT_SPEC). 폼은 요청과 결과만 보여 준다. */
var IMPORT_BTN={depts:['depts'],vendors:['vendors'],warehouses:['warehouses'],workcenters:['workcenters'],classes:['classes'],items:['items'],materials:['materials'],flows:['processes','flows'],boms:['boms'],itemflows:['itemflows'],itemmats:['itemmats'],itemwcs:['itemwcs'],contracts:['contracts'],
  imporders:['imporders'],imppays:['imporders','imppays'],impinvs:['imporders','imppays','impinvs'],impbls:['impbls'],impins:['impbls','impins'],purprices:['purprices'],purreqs:['purreqs'],purapprs:['purreqs','purapprs'],purords:['purreqs','purapprs','purords'],purchases:['purchases'],purdelvs:['purchases','purords','purdelvs'],purcalcs:['purdelvs','purcalcs'],pomods:['purchases','purords','pomods'],prods:['prods'],proddlvs:['prods','proddlvs','prodmoves'],stocks:['stocks'],setitems:['setitems']};   /* v85 뒤 문서는 앞 문서로 이어져 앞 단계를 함께 읽는다 */
var IMPORT_CHECK={setitems:1,imporders:1,imppays:1,impinvs:1,impbls:1,impins:1,purreqs:1,purapprs:1,purords:1,purchases:1,purdelvs:1,purcalcs:1,proddlvs:1};   /* v85 ⏳ 조회 칸이 기록에 다 없는 메뉴 */
var IMPORT_BIG={items:'품목은 영림원에 1,500개가 넘습니다(11-01 사용 1,568개). 「건수 먼저 보기」로 센 뒤 고르세요.',
  boms:'BOM은 영림원에 모품목이 550개가 넘고, 모품목마다 화면을 열어 읽어 「전체」는 20분 넘게 걸립니다. 「건수 먼저 보기」로 센 뒤 고르세요.'};
var IMPORTS=null,impDraw=null,IMPS={key:'imports',title:'영림원에서 불러오기 요청'};   /* v103 IMPS = 요청 지우기(delMany)용 */
function impLast(key){
  var a=(IMPORTS||[]).filter(function(r){return r.stepKey===key;});
  a.sort(function(x,y){return (y.createdAt||'')<(x.createdAt||'')?-1:1;});
  return a[0]||null;
}
function impAlso(s){var a=IMPORT_BTN[s.key].filter(function(k){return k!==s.key;}).map(function(k){return '「'+BYKEY[k].title+'」';});return a.length?' 이어지는 '+a.join('·')+' 자료도 함께 불러옵니다.':'';}   /* v85 */
function impBusy(key){var l=impLast(key);return !!l&&(l.status==='대기'||l.status==='진행중');}
function impAsk(key,only,mode){var s=BYKEY[key];return db.collection('erp_imports').add(Object.assign({stepKey:s.key,stepTitle:s.title,steps:IMPORT_BTN[s.key],only:only,mode:mode,status:'대기',agentNote:'',createdAt:new Date().toISOString(),specRef:'erp-spec.json#imports'},s.extra?s.extra():{}));}   /* v102 재고 = basis·date 더함 */
function impText(l,b){
  var dt=new Date(l.createdAt),t=isNaN(dt)?'':pad2(dt.getMonth()+1)+'-'+pad2(dt.getDate())+' '+pad2(dt.getHours())+':'+pad2(dt.getMinutes());   /* 이 기기 시각 */
  return '최근 요청 '+t+' · '+(l.mode==='count'?'건수 먼저 보기':'불러오기')+' · '+(l.only==='T'?'T로 시작하는 것만':'전체')+' — '+(l.status||'대기')+(l.agentNote?'\n'+l.agentNote:(b?'\n입력 작업자가 처리하기를 기다리는 중입니다.':''));
}
function impBox(s){
  var only='all';
  var radio=function(v,label,on){return h('label',{},h('input',{type:'radio',name:'imp-only-'+s.key,value:v,checked:on,on:{change:function(){only=v;}}}),label);};
  var msg=h('span',{class:'msg','aria-live':'polite'});
  var last=h('pre',{class:'last',hidden:true}),delRow=h('div',{class:'deltitle'});   /* v103 대기·오류 요청 지우기 */
  var bCount=h('button',{type:'button',class:'btn small',on:{click:function(){ask('count');}}},'건수 먼저 보기');
  var bGo=h('button',{type:'button',class:'btn small primary',on:{click:function(){ask('import');}}},'불러오기 요청');
  var busy=function(){return impBusy(s.key);};
  function ask(mode){
    if(!db){msg.textContent='저장소에 연결되지 않아 요청할 수 없습니다.';msg.className='msg bad';return;}
    if(busy()){msg.textContent='이 단계 요청이 이미 대기·진행중입니다. 끝난 뒤 다시 눌러 주세요.';msg.className='msg bad';return;}
    bCount.disabled=bGo.disabled=true;
    impAsk(s.key,only,mode).then(function(){
      msg.textContent=(mode==='count'?'건수 세기':'불러오기')+' 요청을 대기로 쌓았습니다. 입력 작업자가 영림원 조회 화면에서 읽어 처리합니다.';msg.className='msg';
    }).catch(function(e){msg.textContent='요청하지 못했습니다. '+errText(e);msg.className='msg bad';}).then(draw);
  }
  function draw(){
    var l=impLast(s.key),b=busy();
    bCount.disabled=bGo.disabled=b||!db;
    var kit=delKit(IMPS,(IMPORTS||[]).filter(function(r){return r.stepKey===s.key&&canDel(r);}));delRow.replaceChildren.apply(delRow,kit.bar?[kit.bar]:[]);
    if(IMPORTS==null){last.hidden=false;last.textContent='요청 기록을 불러오는 중입니다.';return;}
    if(!l){last.hidden=true;return;}
    last.hidden=false;last.textContent=impText(l,b);
  }
  var box=h('div',{class:'impbox',hidden:true},
    h('div',{class:'opts',role:'radiogroup','aria-label':'불러올 범위'},radio('all','전체',true),radio('T','T로 시작하는 것만',false)),
    h('div',{class:'row'},bCount,bGo,msg),
    last,delRow);
  impDraw=draw;draw();
  return box;
}
/* ---------- 조혼가구 상품검색 자리 (v28 에서 시작, v33 부터 BOM 모품목·4 품목 품명에서만 부름) ----------
   사장님 11-01: 조혼가구 제품 발주의 상품선택 논리와 부속 정보를 같은 루트로 쓰게.
   원장 = 조혼가구와 같은 것(파이어스토어 excel_metadata 의 가장 늦은 원장 엑셀), 찾기·고르기·부속 = shared/발주상품검색.js
   (원본은 조혼가구.html — 그 파일 머리 주석). 원장은 읽기만 한다. */
var PS={data:null,idx:null,file:'',loading:null,err:'',sup:'조혼가구',draw:null};
function psLoad(){
  var P=window.발주상품검색;
  if(PS.data)return Promise.resolve();
  if(PS.loading)return PS.loading;
  if(!P){PS.err='검색 부품(shared/발주상품검색.js)을 불러오지 못했습니다. 새로 고침해 주세요.';return Promise.resolve();}
  PS.err='';
  PS.loading=(dbP||Promise.resolve(null)).then(function(d){
    if(!d)throw new Error('파이어베이스에 연결하지 못해 원장을 읽지 못했습니다.');
    return new Promise(function(ok,no){
      var un=null,done=false;
      un=d.collection(P.metaPath()).onSnapshot(function(snap){
        if(done)return;done=true;setTimeout(function(){if(un)un();},0);
        ok(snap.docs.map(function(x){return x.data();}));
      },function(e){if(!done){done=true;no(e);}});
    });
  }).then(function(docs){
    var m=P.latestMeta(docs);
    if(!m||!m.downloadURL)throw new Error('올라온 원장 엑셀이 없습니다(조혼가구 원장 올리기 기록 0건).');
    PS.file=m.fileName||'';
    return Promise.all([fetch(m.downloadURL).then(function(r){if(!r.ok)throw new Error('원장 엑셀을 받지 못했습니다('+r.status+').');return r.arrayBuffer();}),loadXlsx()]);
  }).then(function(a){
    PS.data=P.readSheet(a[1],a[0]);PS.idx=P.same7Index(PS.data);
  }).catch(function(e){PS.err=(e&&e.message)||'원장을 읽지 못했습니다.';PS.loading=null;})
    .then(function(){if(PS.draw)PS.draw();});
  return PS.loading;
}
function psBox(onPick){
  /* onPick = 고르면 받는 함수(bomPickFn·itemPickFn) — .title·.note·.out 을 단다.
     v30: 화면은 조혼가구 것을 그대로 — 공용 부품 shared/발주상품고르기.html(조혼가구와 같은 검색칸·부속카드·CSS) 을 iframe 으로 띄운다.
     여기서 따로 그리지 않는다(사장님 11-01 「따로 디자인하지말고 … 조혼가구의 이부분을 갖다 쓰는 형태로」). 원장 읽기는 psLoad 한 곳. */
  var P=window.발주상품검색;
  var stat=h('span',{class:'msg','aria-live':'polite'});
  var sup=h('select',{'aria-label':'발주처'},(P?P.SUPPLIERS:[]).map(function(x){return h('option',{value:x[1]},x[0]);}));
  sup.value=PS.sup;
  var fr=h('iframe',{class:'psframe',title:'발주 상품검색',src:'../shared/'+encodeURIComponent('발주상품고르기')+'.html?v=527'});
  var ready=false;
  function push(){
    var w=fr.contentWindow;
    if(!ready||!PS.data||!w||!w.발주상품고르기보기)return;
    if(onPick&&w.발주상품고르기보기.고르면)w.발주상품고르기보기.고르면(onPick);   /* v32 BOM: 고른 상품 → 줄 채우기 */
    if(onPick)onPick.opening=true;w.발주상품고르기보기.열기(PS.data,PS.sup);if(onPick)onPick.opening=false;   /* v49 열 때 나오는 「풀림」 알림 표시 — 돌아와 다시 고른 8단계 표가 사라지던 것 */
  }
  fr.addEventListener('load',function(){ready=true;push();});
  /* v52 8단계 저장 뒤 = 검색을 처음 상태로, 쓰던 검색 방법은 그대로 두고 검색 칸에 초점 */
  onPick.again=function(){
    var w=fr.contentWindow,d=w&&w.document;if(!ready||!d)return;
    var on=d.querySelector('.method-chip.on'),mode=on?on.dataset.mode:'direct';
    push();
    if(w.selectSearchMethod)w.selectSearchMethod(mode,{direct:'상품검색(직접입력)',ing:'ING단품명',category:'카테고리'}[mode]);
    var ctl=d.getElementById({direct:'product-search',ing:'sel-ing-code',category:'sel-l1'}[mode]);
    fr.focus();if(ctl)ctl.focus();
    var top=document.querySelector('.topbar');
    window.scrollTo(0,onPick.out.getBoundingClientRect().top+window.scrollY-(top?top.offsetHeight:0)-12);
  };
  sup.addEventListener('change',function(){PS.sup=sup.value;push();if(onPick)onPick(null);});
  PS.draw=function(){
    stat.textContent=PS.err?PS.err:(PS.data?'원장 「'+PS.file+'」 · '+(PS.data.length-1)+'줄':'원장 불러오는 중…');
    stat.className='msg'+(PS.err?' bad':'');
    push();
  };
  PS.draw();
  psLoad();
  return h('section',{class:'ps inform'},   /* v33: 4 품목 아래 따로 있던 「발주 상품검색」 카드는 지움 — 부르는 곳은 BOM 모품목·품목 품명 둘 */
    h('h3',{},onPick.title),
    h('div',{class:'psbar'},sup,stat),
    onPick.out,
    onPick.parts||'',   /* v43 BOM: 부속 BOM 한꺼번에 */
    onPick.guide||'',   /* v38 앞 단계 미등록 안내 */
    fr);
}
/* ---------- v32 BOM 모품목 고르기 = 조혼가구 상품검색 → 부속 줄 채우기 ----------
   사장님 11-02: 「이 입력의 모품명 검색에 품목의 조혼가구의 상품검색방식이 동일하게 나타나게 … 모품목명이 결정되면 조혼가구 논리에 따른 해당 부속이 나타나면」
   고르기 = 4 품목과 같은 공용 부품(shared/발주상품고르기.html 의 고르면 알림). 부속 = 그 pick 결과의 원장 줄(부속카드와 같은 줄)·세트별소모량.
   ⚠ 원장 상품·부속과 4단계 품목을 잇는 열쇠가 아직 없다 — 아래 규칙으로 「딱 하나」일 때만 잇고, 아니면 빨간 줄(짐작으로 채우지 않음).
     제품: 원장 단품명(맨 앞 「(KRW) 」 같은 괄호 묶음 뗌) = 품목 품명(맨 앞 T 뗌), 띄어쓰기 하나로 맞춰 비교.
     부속: 품목 규격이 정확히 W*D 이고 원장 재단W·D 와 같음 + 품명 낱말(띄어쓰기·「·」로 나눔, 두 글자 이상) 중 하나가 원장 부속명을 담거나 부속명에 담김
           (예: 「이동선반L」 ⊃ 「이동선반」, 「상판·지판」 ⊃ 「상판」·「지판」). */
function bomSpec2(v){var m=/^\s*(\d+(?:\.\d+)?)\s*[*xX×]\s*(\d+(?:\.\d+)?)\s*$/.exec(String(v==null?'':v));return m?{w:parseFloat(m[1]),d:parseFloat(m[2])}:null;}
function bomNorm(v){return String(v==null?'':v).replace(/\s+/g,' ').trim();}
function bomFromPick(k){
  var P=window.발주상품검색,d=PS.data;
  var items=(data.items||[]).filter(function(r){return r.status!=='오류';});
  var pn=bomNorm(String(k.code).replace(/^\s*\([^)]*\)\s*/,''));
  var prods=items.filter(function(it){return bomNorm(String(it.name||'').replace(/^\s*T/,'').replace(/^\s*\([^)]*\)\s*/,''))===pn;});   /* v34: 「T(KRW) 알렉스 …」로 고친 품목도 잇는다(괄호 묶음도 뗌) */
  var groups=[],byKey={};
  k.rowIndexes.forEach(function(i){
    var p=P.part(d,i),g=byKey[p.same7];
    if(!g){g=byKey[p.same7]={idx:[],names:[],w:p.w,d:p.d,qty:0,color:p.마감색상,stock:p.원장명,fin:p.마감};groups.push(g);}   /* v44 fin = 원장 자재 잇기 */   /* v38 color·stock = 미등록 안내(품명·원장) */
    g.idx.push(i);   /* v49 8단계 흐름 자동 채움 */
    if(p.부속명&&g.names.indexOf(p.부속명)<0)g.names.push(p.부속명);
    g.qty+=p.수량;
  });
  groups.forEach(function(g){
    if(!(g.w>0&&g.d>0)){g.cands=[];g.why='원장에 재단W·D 가 없어 규격으로 찾을 수 없습니다';return;}
    g.cands=items.filter(function(it){
      var sp=bomSpec2(it.spec);if(!sp||sp.w!==g.w||sp.d!==g.d)return false;
      var toks=String(it.name||'').split(/[\s·]+/).filter(function(t){return t.length>=2;});
      return g.names.some(function(n){return toks.some(function(t){return t.indexOf(n)>=0||n.indexOf(t)>=0;});});
    });
    g.why=g.cands.length===1?'':(g.cands.length?'후보 '+g.cands.length+'개('+g.cands.map(function(x){return x.code;}).join(', ')+') — 하나로 정할 수 없습니다':'규격('+g.w+'*'+g.d+')과 이름이 함께 맞는 6단계 품목등록이 없습니다');
  });
  return {prod:prods.length===1?prods[0]:null,prodWhy:prods.length===1?'':(prods.length?'같은 품명 품목이 '+prods.length+'개 — 하나로 정할 수 없습니다':'6단계 품목등록에 「T'+pn+'」 이(가) 없습니다'),groups:groups};
}
/* v43·v44 부속 BOM: 원장 엑셀 원장명(PB-18T)·마감(LPM-양면)·마감색상(화이트)을 **모두** 이름에 담은 5 자재가 딱 하나일 때만 잇는다
   (이름에서 띄어쓰기 빼고 비교 — 「TPB-18T LPM-양면 화이트」). 원장 엑셀에 없는 값(마감정보없음·any)은 안 본다. 아니면 비움 → 목록 「필수 빠짐」 */
function bomStock(g){
  var sq=function(v){return String(v==null?'':v).replace(/\s+/g,'').toLowerCase();},sk=sq(g.stock);
  if(!sk||sk==='원장정보없음')return {why:'원장 엑셀에 원장명이 없습니다'};
  var keys=[sk,sq(g.fin),sq(g.color)].filter(function(x){return x&&x!=='마감정보없음'&&x!=='any';});
  var ms=(data.materials||[]).filter(function(r){var a=sq(r.name);return r.status!=='오류'&&a&&keys.every(function(x){return a.indexOf(x)>=0;});});
  var lab=[g.stock,g.fin,g.color].filter(function(x){return x&&x!=='마감정보없음';}).join(' ');
  return ms.length===1?{mat:ms[0]}:{why:ms.length?'원장 「'+lab+'」 자재가 '+ms.length+'개 — 하나로 정할 수 없습니다':'7 자재등록에 원장 「'+lab+'」 이(가) 없습니다'};
}
/* v44 하위가 부속(4 품목 반제품 — 자기 BOM 이 있음)이면 하위BOM차수 00 · 하위유무 켬. 영림원이 이것으로 하위 BOM 을 잇는지는 확인 못 함 */
function bomIsPart(code){return (data.items||[]).some(function(x){return x.code===code&&x.status!=='오류'&&x.asset==='반제품';});}
/* v43 이은 부속(빨간 줄 아닌 것)마다 부속 BOM 한 건 — 자재를 못 찾거나 1/n 이 안 되면 그 칸을 비워 둔다(목록에서 「필수 빠짐」) */
function bomPartRecs(L){
  return L.groups.filter(function(g){return g.cands.length===1;}).map(function(g,i){
    var it=g.cands[0],mat=bomStock(g).mat,res=mat?bomCalc(it.code,mat.code):null,n=res&&res.n?String(res.n):'';
    var e=edgeInfo(g),fl=edgeFilms(),er=e&&!e.why&&e.kinds.length===1&&fl.length===1?edgeRowOf(fl[0],e.qty,'2'):null;   /* v58 필름이 하나로 정해질 때만 — 아니면 BOM 저장 뒤 엣지필름 표에서 */
    return {line:i+1,vals:{pname:it.name||'',pcode:it.code,pspec:it.spec||'',pver:'00',
      rows:[{proc:'T재단',order:'1',cname:mat?mat.name||'':'',ccode:mat?mat.code:'',cspec:mat?mat.spec||'':'',cver:'',inunit:'EA',qn:n?'1':'',qd:n,hasSub:false,grain:!!(res&&(res.grain!=null?res.grain:res.grainDef))}].concat(er?[er]:[])}};
  });
}
/* ---------- v58 엣지필름 줄 ----------
   사장님 11-04: 엣지 공정에서 소모되는 엣지필름 줄이 부속 BOM 에 빠져 있다. 소요량(v62 부속당) = ((재단W × W엣지면 + 재단D × D엣지면) ÷ 1000 + 0.04) × 1.02 M.
   「부속마다 옵션이 다를 수 있음」 · 「테스트 자료를 입력하면서 논리를 찾을거니까 이전 작업의 논리를 참고하지마」 → 필름 종류를 정하는 규칙을 코드에 넣지 않는다.
   원장 엣지두께·엣지색상은 화면에 보여 주기만 하고, 필름은 5 자재(v60 자재소분류의 중분류 T엣지필름)에서 사람이 고른다. 하나뿐이면 처음 값. 대상 = 원장 엣지부속코드가 있는 부속만. */
var EDGE_PROC='T엣지';
/* v60 사장님 11-04 「자재분류에서 엣지필름인지 알 수 있잖아」 — 이름이 아니라 자재 분류(small 경로 「대 > 중 > 소」의 중분류)로 가린다 */
var EDGE_MID='T엣지필름';
function edgeIsFilm(m){return !!m&&String(m.small==null?'':m.small).split(CLS_SEP).length===3&&String(m.small).split(CLS_SEP)[1].trim()===EDGE_MID;}
/* v59 사장님 11-04: 「기존에 등록된 엣지필름 관련 영림원의 데이터를 사용하지 않을 예정」 — T 로 시작하고 폼에서 새로 넣은 것만(영림원에서 불러온 자재는 필름 칸에 안 나옴) */
function edgeNew(r){return edgeIsFilm(r)&&/^\s*T/.test(String(r.name||''))&&r.source!=='영림원';}
function edgeFilms(){return (data.materials||[]).filter(function(r){return r.status!=='오류'&&edgeNew(r);});}
function edgeOf(i,n){var d=PS.data,j=d&&d[0]?d[0].indexOf(n):-1,v=j<0||!d[i]?'':d[i][j];return String(v==null?'':v).trim();}   /* 금액 칸은 읽지 않는다 */
function edgeQs(n){return String(Math.round(n*1e6)/1e6);}
function edgeInfo(g){   /* 엣지 부속이 아니면 null. why = 소요량을 못 셈 */
  var has=(g.idx||[]).filter(function(i){return !!edgeOf(i,'엣지부속코드');});if(!has.length)return null;
  var num=function(v){return /^\d+(\.\d+)?$/.test(v)?parseFloat(v):null;};
  var kinds=uniq(has.map(function(i){return [edgeOf(i,'엣지두께'),edgeOf(i,'엣지색상')].filter(Boolean).join(' · ')||'원장에 없음';}));
  var wn=num(edgeOf(has[0],'W엣지면')),dn=num(edgeOf(has[0],'D엣지면')),why='',qty='';
  if(wn==null||dn==null)why='원장 엣지면 값이 숫자가 아닙니다('+(edgeOf(has[0],'W엣지면')||'빈칸')+' · '+(edgeOf(has[0],'D엣지면')||'빈칸')+') — 소요량을 직접 넣으세요';
  else if(!(g.w>0&&g.d>0))why='원장에 재단W·D 가 없습니다 — 소요량을 직접 넣으세요';
  else if(wn+dn<=0)why='원장 엣지면이 0 입니다 — 소요량을 직접 넣으세요';
  else qty=edgeQs(((g.w*wn+g.d*dn)/1000+0.04)*1.02);   /* v62 사장님: (세팅으로 나온 값+40mm)*2% — 40mm 는 부속당 한 번, 2% 는 여유분 */
  return {kinds:kinds,wn:wn,dn:dn,qty:qty,why:why};
}
function edgeRowOf(m,qty,order){return {proc:EDGE_PROC,order:String(order),cname:m.name||'',ccode:String(m.code||'').trim(),cspec:m.spec||'',cver:'',inunit:m.unit||'M',qn:String(qty),qd:'1',hasSub:false,grain:false};}
function edgeDocHas(d){return (d&&d.rows||[]).some(function(x){return x&&String(x.proc||'').trim()===EDGE_PROC&&!isEmpty(x.ccode);});}
function edgeBoms(code){return (data.boms||[]).filter(function(r){return String(r.pcode||'').trim()===code;});}
function edgePatch(cur,row,out){   /* 줄 하나 더하기: 완료 BOM = 수정대기(v34 꼴, edit.added = 더한 줄) · 대기 BOM = 줄만 더함 · 처리 중 = 막음 */
  if(edgeDocHas(cur)){out.why='이미 엣지필름 줄이 있습니다.';return null;}
  var old=(cur.rows||[]).map(function(x){return Object.assign({},x);}),top=old.reduce(function(m,x){return Math.max(m,Number(x.order)||0);},0),nr=old.concat([Object.assign({},row,{order:String(top+1)})]);
  if(cur.status==='대기'&&!hasEdit(cur))return {rows:nr};
  var o=editPatch(BYKEY.boms,cur,Object.assign({},cur,{rows:nr}),out);if(o)o.edit.added=[nr[nr.length-1]];return o;
}
function edgeTable(){
  var rows=[],vis=[],showSaved=false,kNow=null,busy=false,sig='';
  var out=h('div',{class:'pslink','aria-live':'polite'}),tb=h('tbody',{}),cnt=h('span',{class:'lab'}),msg=h('span',{class:'msg','aria-live':'polite'});
  var allBtn=h('button',{type:'button',class:'btn primary',on:{click:saveAll}});
  var seenTxt=h('span',{}),seenBtn=h('button',{type:'button',class:'btn small',on:{click:function(){showSaved=!showSaved;draw();}}});
  var seen=h('div',{class:'ifseen',hidden:true},seenTxt,seenBtn);
  function docOf(r){return imBom(r.code);}
  function gone(r){var d=docOf(r);return !r.saved&&!!d&&edgeDocHas(d);}
  function st(r){
    if(r.saved)return {label:'저장됨',cls:'완료'};
    var d=docOf(r),a=edgeBoms(r.code);
    if(!d)return a.length?{label:'오류',cls:'오류',red:1,why:'BOM 이 오류입니다 — 아래 저장한 항목에서 처리하세요'}:{label:'BOM 없음',cls:'오류',red:1,why:'BOM 을 먼저 저장하세요(위 「부속 BOM 한꺼번에」)'};
    if(edgeDocHas(d))return {label:d.status==='완료'?'저장됨':(d.status||'대기'),cls:d.status==='완료'?'완료':'대기',why:(d.rows||[]).filter(function(x){return String(x.proc||'').trim()===EDGE_PROC;}).map(function(x){return x.ccode+' '+x.qn+' '+(x.inunit||'');}).join(', ')};
    if(d.status==='진행중'||hasEdit(d))return {label:'처리 중',cls:'대기',wait:1,why:'이 BOM 을 입력 작업자가 처리 중입니다 — 끝난 뒤 다시 고르세요'};
    if(!edgeFilms().length)return {label:'필름 없음',cls:'오류',red:1,why:'7 자재등록에 엣지필름이 없습니다(자재소분류의 중분류 T엣지필름)'};
    if(!r.film)return {label:'필름 안 고름',cls:'진행중',wait:1,why:'엣지필름 칸을 눌러 고르세요'};   /* v61 회색 칩이 꺼진 단추로 보였다 — 칸은 살아 있었음 */
    if(!(parseFloat(r.qty)>0))return {label:'소요량 확인',cls:'대기',wait:1,why:r.why||'소요량을 넣으세요'};
    if(r.fail)return {label:'저장 실패',cls:'오류',why:r.fail,ok:1};
    return {label:'저장 준비',cls:'대기',ok:1};
  }
  function drawSt(){
    var ready=0;
    vis.forEach(function(r){var x=st(r);if(x.ok)ready++;r.chip.className='chip '+x.cls;r.chip.textContent=x.label;r.note.textContent=x.why||'';r.note.hidden=!x.why;r.note.className='ifwhy'+(x.red?' red':'');});
    cnt.textContent=vis.length+'줄 · 저장 준비 '+ready+'건';
    allBtn.textContent='모두 저장 ('+ready+'건)';allBtn.disabled=!ready||busy;
  }
  function filmCell(r){
    var d=docOf(r),fl=edgeFilms();
    if(r.saved||!d||edgeDocHas(d))return h('div',{},'—');
    var sel=h('select',{'aria-label':r.lab+' 엣지필름',disabled:busy,on:{change:function(){r.film=sel.value;r.mine=!!sel.value;r.fail='';sel.classList.toggle('edneed',!r.film);drawSt();}}},
      h('option',{value:''},'필름을 고르세요'),fl.map(function(m){return h('option',{value:String(m.code||'').trim()},String(m.code||'').trim());}));
    sel.value=r.film||'';sel.classList.toggle('edneed',!r.film);return sel;
  }
  function qtyCell(r){
    var d=docOf(r);if(r.saved||!d||edgeDocHas(d))return '—';
    return h('input',{type:'number',step:'any',min:'0',class:'edqty',value:r.qty||'','aria-label':r.lab+' 소요량',disabled:busy,on:{input:function(e){r.qty=e.target.value;r.fail='';drawSt();}}});
  }
  function draw(){
    var off=rows.filter(gone).length,all=!!off&&off===rows.length;
    if(!busy)vis=rows.filter(function(r){return showSaved||!gone(r);});
    seenTxt.textContent=all?'이 상품 엣지 부속은 모두 엣지필름 줄이 있습니다':off?'이미 엣지필름 줄이 있는 '+off+'건은 뺐습니다':'';
    seenBtn.textContent=showSaved?'저장된 줄 접기':'저장된 줄 보기';
    seen.hidden=!off;table.hidden=!vis.length;fn.box.hidden=!rows.length;
    tb.replaceChildren.apply(tb,vis.map(function(r){
      r.chip=h('span',{class:'chip'});r.note=h('small',{class:'ifwhy',hidden:true});
      var d=function(l,c,cls){return h('td',{'data-l':l,class:cls||null},c);};
      return h('tr',{},[d('구분',r.lab),d('품명',r.name,'nm'),d('품번',r.code),d('재단',r.size),d('엣지면 W·D',r.sides),d('원장 두께·색상',r.kinds),d('엣지필름',filmCell(r)),d('소요량(M)',qtyCell(r)),d('상태',[r.chip,r.note])]);
    }));
    drawSt();
  }
  function makeSig(){return rows.map(function(r){var d=docOf(r);return [r.code,d?d.id+':'+(d.rows||[]).length+':'+d.status:'x'].join('|');}).join(',')+'/'+edgeFilms().map(function(m){return m.code;}).join(',');}
  function build(k,L,keep){
    var seenC={},old={},next=[];
    rows.forEach(function(r){old[r.code]=r;});
    L.groups.forEach(function(g,i){
      var it=g.cands.length===1?g.cands[0]:null,e=it?edgeInfo(g):null,code=it?String(it.code||'').trim():'';
      if(!e||seenC[code])return;seenC[code]=1;
      var fl=edgeFilms(),o=old[code];
      next.push({lab:'부속 '+(i+1),name:it.name,code:code,size:g.w+'×'+g.d,sides:(e.wn==null?'?':e.wn)+' · '+(e.dn==null?'?':e.dn),kinds:e.kinds.join(' / '),why:e.why,
        qty:o&&o.qty!=null?o.qty:e.qty,mine:!!(o&&o.mine&&fl.some(function(m){return String(m.code||'').trim()===o.film;})),fail:o?o.fail:'',saved:o?o.saved:false});
      var nr=next[next.length-1];nr.film=nr.mine?o.film:(fl.length===1?String(fl[0].code||'').trim():'');   /* v60 사람이 고른 것만 유지 — 필름이 하나 늘면 자동 값은 비움 */
    });
    rows=next;kNow=k;sig=makeSig();if(!keep)msg.textContent='';
    out.className='pslink';out.textContent='';out.hidden=true;draw();
  }
  function clear(){rows=[];vis=[];kNow=null;showSaved=false;sig='';tb.replaceChildren();msg.textContent='';fn.box.hidden=true;}
  function saveAll(){
    if(!db){msg.textContent='저장소에 연결되지 않아 저장할 수 없습니다.';msg.className='msg bad';return;}
    var todo=vis.filter(function(r){return st(r).ok;}),done=0;
    if(!todo.length)return;
    busy=true;draw();msg.textContent='저장하는 중입니다.';msg.className='msg';
    freshCheck().then(function(old){
      if(old){busy=false;draw();msg.textContent=old;msg.className='msg bad';return;}
      todo.reduce(function(p,r){return p.then(function(){
        r.fail='';
        var d=docOf(r),m=edgeFilms().filter(function(x){return String(x.code||'').trim()===r.film;})[0],o={};
        if(!d||!m){r.fail='BOM 또는 필름을 찾지 못했습니다.';return;}
        return db.collection('erp_boms').doc(d.id).updateIf(function(cur){return edgePatch(cur,edgeRowOf(m,r.qty,0),o);}).then(function(ok){
          if(ok){done++;r.saved=true;}else r.fail=o.why||'저장하지 못했습니다.';
        },function(e){r.fail=errText(e);});
      });},Promise.resolve()).then(function(){
        var failed=rows.filter(function(r){return r.fail;}),left=vis.filter(function(r){return !r.saved&&!r.fail&&st(r).label!=='저장됨';}).length;
        var skip=left?' 저장 안 한 줄 '+left+'개는 상품을 다시 고르면 나옵니다.':'';
        busy=false;
        if(failed.length){rows=failed;draw();msg.textContent=done+'건 저장했습니다. '+failed.length+'줄은 저장하지 못했습니다 — 이유를 보고 다시 저장하세요.'+skip;msg.className='msg bad';}
        else{clear();if(fn.onDone)fn.onDone();out.className='pslink';out.hidden=false;out.textContent=done+'건 저장했습니다. 입력 작업자가 영림원 BOM 에 이 줄만 넣습니다.'+skip;fn.box.hidden=false;table.hidden=true;seen.hidden=true;}
        renderList();renderNav();renderSum();
      });
    });
  }
  var table=h('div',{},
    h('div',{class:'sub',style:'margin-top:12px'},'엣지필름 줄 추가 ',cnt),
    h('div',{class:'tw'},h('table',{},h('thead',{},h('tr',{},['구분','품명','품번','재단','엣지면 W·D','원장 두께·색상','엣지필름','소요량(M)','상태'].map(function(t){return h('th',{},t);}))),tb)),
    h('div',{class:'row'},allBtn,msg));
  var fn={box:h('div',{class:'ifbox edbox',hidden:true},out,seen,table),show:function(k,L){if(kNow!==k)rows=[];showSaved=false;build(k,L);},clear:clear,
    refresh:function(){if(!kNow||!rows.length||busy)return;if(fn.box.contains(document.activeElement)){drawSt();return;}if(sig!==makeSig())build(kNow,bomFromPick(kNow),true);else draw();}};
  return fn;
}
/* ---------- v97 7 BOM 「엣지필름 바꾸기」 ----------
   사장님 말씀: 「등록조차 되어 있지 않는 045 수입엣지를 이 비오엠 소모자재로 넣기 위한 방법을 입력폼에 적용시켜 보자는겁니다」 · 「일단 폼에서 수정이 되면 폼 수정 절차를 거치고 싶습니다」.
   · 완료 부속 BOM 의 T엣지 필름 줄을 다른 엣지필름으로. 소요량·투입단위·공정·표시순서는 그대로, 번호·이름·규격만 바뀐다.
   · 같은 부속 9단계 문서도 한 트랜잭션: 완료 = 수정대기, 대기(영림원에 없음) = 줄만 바로 바꿈 · editLog 「따라 바뀜」.
   · edit.swap = {gid,part,from,to,docs:[{c,id,key,arr,idx,direct}],wait} — 「수정 취소」가 docs 를 함께 되돌린다(하나라도 이미 처리됐으면 모두 안 함).
   · 필름 목록은 T 로 시작하는 엣지필름 전부(불러온 것 포함, 오류 뺌). 대기 필름도 고를 수 있고 「자재 등록 먼저」로 안내한다. */
function fsT(){return /^\s*T/;}
function fsAll(){return (data.materials||[]).filter(function(m){return edgeIsFilm(m)&&fsT().test(String(m.name||''));}).sort(function(a,b){return clsT(a.code)<clsT(b.code)?-1:1;});}
function fsFilms(){return fsAll().filter(function(m){return m.status!=='오류';});}
function fsSt(m){return m.status==='오류'?'오류':m.status==='대기'&&!hasEdit(m)?'폼 대기':m.status==='완료'&&!hasEdit(m)?'영림원 등록됨':'처리 중';}   /* v98 */
function fsFilm(code){return fsFilms().filter(function(m){return clsT(m.code)===code;})[0]||null;}
function fsFilmLab(m){return (m.name||'')+' ('+clsT(m.code)+')'+(m.io?' · '+m.io:'')+' · '+fsSt(m);}
function fsWork(){   /* v98 입력 작업자 대기 건 */
  var sw=function(a){return (a||[]).filter(function(d){return hasEdit(d)&&d.edit.swap;}).length;};
  return {imp:impBusy('materials')?1:0,mats:fsAll().filter(function(m){return fsSt(m)==='폼 대기'||fsSt(m)==='처리 중';}).length,boms:sw(data.boms),ims:sw(data.itemmats)};
}
function fsProds(part){return (data.prods||[]).filter(function(d){return !prodDone(d)&&(clsT(d.itemNo)===part||(d.rows||[]).some(function(r){return clsT(r.itemNo)===part;}));}).length;}   /* v98 폼에 있는 생산만 — 영림원에만 있는 작업지시는 모른다 */
function fsNewFill(){   /* 팝업 처음 값: 엣지필름 소분류 · M · 외자(사장님: 엣지필름은 수입품) */
  var a=cls3Rows('자재').filter(function(r){return edgeIsFilm({small:r.path});}),x=a.filter(function(r){return /045/.test(r.path);})[0]||a[0];
  return {small:x?x.path:'',unit:'M',io:'외자'};
}
function fsNewCheck(v){
  var c=clsT(v.code);
  if(!fsT().test(String(v.name||'')))return '테스트 자재명은 T 로 시작합니다.';
  if(!edgeIsFilm({small:v.small}))return '자재소분류의 중분류가 '+EDGE_MID+' 이어야 합니다.';
  return (data.materials||[]).concat(data.items||[]).some(function(r){return clsT(r.code)===c&&r.status!=='오류';})?'같은 번호 「'+c+'」 이(가) 이미 있습니다. 목록에서 고르세요.':'';
}
function fsWait(m){return !m?'자재 없음':hasEdit(m)?'자재 수정 먼저':m.status==='완료'?'':'자재 등록 먼저';}
function fsIdx(d,arr,code){var a=[];(d&&d[arr]||[]).forEach(function(y,i){if(clsT(y&&y.ccode)===code)a.push(i);});return a;}
function fsList(){   /* 표 한 줄 = T 부속 BOM 하나 + 그 BOM 의 필름 하나 */
  var out=[];
  (data.boms||[]).forEach(function(d){
    if(!fsT().test(String(d.pcode||'')))return;
    var seen={};(d.rows||[]).forEach(function(x){
      var c=clsT(x&&x.ccode);if(!c||clsT(x.proc)!==EDGE_PROC||seen[c])return;seen[c]=1;
      out.push({key:d.id+'|'+c,id:d.id,doc:d,part:clsT(d.pcode),name:d.pname||'',from:c,fname:x.cname||'',qty:x.qn+'/'+x.qd+' '+(x.inunit||''),unit:clsT(x.inunit)});});
  });
  return out.sort(function(a,b){return a.part<b.part?-1:1;});
}
function fsPlan(r,m){
  var d=r.doc,to=clsT(m.code),P={docs:[{c:'erp_boms',id:d.id,key:'boms',arr:'rows',idx:fsIdx(d,'rows',r.from),direct:false}],n:{bom:1,mats:0,direct:0,none:0},block:'',same:false,prods:fsProds(r.part)};
  if(to===r.from){P.same=true;P.block='지금과 같은 필름입니다.';}
  else if(d.status!=='완료'||hasEdit(d))P.block='BOM 이 '+(d.status||'대기')+' 입니다. 끝난 뒤 하세요.';
  else if(fsIdx(d,'rows',to).length)P.block='이 BOM 에 그 필름 줄이 이미 있습니다.';
  else if(clsT(m.unit)&&r.unit&&clsT(m.unit)!==r.unit)P.block='단위가 다릅니다(지금 줄 '+r.unit+' · 고른 필름 '+clsT(m.unit)+'). 소요량을 유지할 수 없습니다. 7 자재등록 단위를 확인하세요.';
  if(!data.itemmats){P.block=P.block||'소요자재를 불러오는 중입니다.';return P;}
  data.itemmats.forEach(function(x){
    if(clsT(x.code)!==r.part||verPad(x.bomRev||'00')!==verPad(d.pver||'00'))return;
    var idx=fsIdx(x,'mats',r.from);
    if(!idx.length){P.n.none++;return;}
    if(x.status==='진행중'||x.status==='오류'||hasEdit(x)){P.block=P.block||'소요자재 문서가 '+(x.status||'대기')+' 입니다. 끝난 뒤 하세요.';return;}
    if(fsIdx(x,'mats',to).length){P.block=P.block||'소요자재에 그 필름 줄이 이미 있습니다.';return;}
    var dr=x.status==='대기';
    P.docs.push({c:'erp_itemmats',id:x.id,key:'itemmats',arr:'mats',idx:idx,direct:dr});P.n.mats++;if(dr)P.n.direct++;
  });
  return P;
}
function fsKey(m){var o={code:clsT(m.code),name:m.name==null?'':m.name,spec:m.spec==null?'':m.spec};if(!isEmpty(m.ylwCode))o.ylwCode=String(m.ylwCode);return o;}
function fsSave(r,m,out){
  var P=fsPlan(r,m);if(P.block){out.why=P.block;return Promise.resolve(false);}
  var at=new Date().toISOString(),gid=at+'|'+r.part,fromM=(data.materials||[]).filter(function(x){return clsT(x.code)===r.from;})[0],fromK=fromM?fsKey(fromM):{code:r.from,name:r.fname,spec:''};
  var to=fsKey(m),wait=fsWait(m);
  var S={gid:gid,part:r.part,from:fromK,to:to,docs:P.docs,n:P.n,wait:wait};
  return db.updateAll(P.docs.map(function(x){return {c:x.c,id:x.id};}),function(curs){
    var bad=false,res=curs.map(function(c,i){
      var x=P.docs[i],idx=c?fsIdx(c,x.arr,r.from):[];
      if(!c||idx.length!==x.idx.length||hasEdit(c)||c.status!==(x.direct?'대기':'완료')){bad=true;return null;}
      var y=c[x.arr][idx[0]],p=matRewrite(c,{arr:x.arr,idx:idx},{code:r.from,name:y.cname==null?'':y.cname,spec:y.cspec==null?'':y.cspec},to);
      if(!p){bad=true;return null;}
      if(x.direct){p.editLog=(c.editLog||[]).concat([{at:at,kind:'따라 바뀜',changed:['엣지필름'],before:{'엣지필름':r.from},after:{'엣지필름':to.code},note:'9 BOM등록업로드 엣지필름 바꾸기에 따라'}]);return p;}
      var bf={},af={};bf[x.arr]=c[x.arr];af[x.arr]=p[x.arr];
      p.status='수정대기';p.agentNote='';
      p.edit={changed:[x.arr],before:bf,after:af,at:at,prevNote:c.agentNote||'',swap:S};
      p.editLog=(c.editLog||[]).concat([{at:at,kind:'요청',changed:[x.arr],before:bf,after:af,swap:{from:S.from,to:S.to}}]);
      return p;});
    if(bad){out.why='그 사이 문서가 바뀌었습니다. 다시 고르세요.';return null;}
    return res;
  });
}
/* v103 엣지필름 바꾸기 표에서 바로 「수정 취소」 — 묶음(함께 바뀐 BOM·소요자재) 통째로 되돌림 = fsCancel */
function fsUndo(d){return hasEdit(d)&&d.edit.swap&&(d.status==='수정대기'||d.status==='오류')?h('button',{type:'button',class:'btn small',on:{click:function(){editCancel(BYKEY.boms,d);}}},'수정 취소'):null;}
function fsCancel(s,r){
  var S=r.edit.swap,at=new Date().toISOString(),out={};
  db.updateAll(S.docs.map(function(x){return {c:x.c,id:x.id};}),function(curs){
    var res=curs.map(function(c,i){
      var x=S.docs[i];if(!c){out.why='함께 바뀐 문서를 찾지 못했습니다.';return null;}
      if(x.direct){var idx=fsIdx(c,x.arr,S.to.code),p=null;
        if(idx.length){var y=c[x.arr][idx[0]];p=matRewrite(c,{arr:x.arr,idx:idx},{code:S.to.code,name:y.cname==null?'':y.cname,spec:y.cspec==null?'':y.cspec},S.from);}
        if(p)p.editLog=(c.editLog||[]).concat([{at:at,kind:'따라 되돌림',changed:['엣지필름'],before:{'엣지필름':S.to.code},after:{'엣지필름':S.from.code},note:'9 BOM등록업로드 엣지필름 바꾸기 취소'}]);
        return p;}   /* 그 사이 따로 바뀐 줄은 그대로 */
      if(!hasEdit(c)||!c.edit.swap||c.edit.swap.gid!==S.gid||(c.status!=='수정대기'&&c.status!=='오류')){out.why=(x.key==='boms'?'BOM':'소요자재')+' 을(를) 입력 작업자가 이미 처리해 취소하지 못했습니다.';return null;}
      var e=c.edit,o=Object.assign({},e.before);
      o.status='완료';o.agentNote=e.prevNote||'';o.edit=null;
      o.editLog=(c.editLog||[]).concat([{at:at,kind:'취소',changed:e.changed,before:e.before,after:e.after,swap:{from:S.from,to:S.to}}]);
      return o;});
    return out.why?null:res;
  }).then(function(ok){flash(ok?'수정을 취소했습니다. BOM·소요자재가 원래 필름으로 돌아갔습니다.':out.why||'취소하지 못했습니다.',!ok);},
    function(e){flash('취소하지 못했습니다. '+errText(e),true);});
}
function filmSwapBox(){
  var picked={},film='',busy=false,rows=[];
  var stepsEl=h('ol',{class:'fssteps','aria-label':'진행 단계'}),nextEl=h('p',{class:'fsnext','aria-live':'polite'}),workEl=h('p',{class:'fswork'}),countEl=h('p',{class:'fscount'}),impSt=h('pre',{class:'last',hidden:true});
  var impBtn=h('button',{type:'button',class:'btn small',on:{click:askImp}},'영림원에서 자재 불러오기');
  var newBtn=h('button',{type:'button',class:'btn small',on:{click:function(){stepPopup('materials',{title:'새 엣지필름 자재 등록',note:'7 자재등록과 같은 칸입니다. 저장하면 폼 대기로 쌓이고 이 필름이 바로 골라집니다. 입력 작업자가 영림원에 등록합니다.',fill:fsNewFill(),check:fsNewCheck,
    onSaved:function(d){film=clsT(d.code);msg.textContent='「'+(d.name||'')+'」 을(를) 폼 대기로 등록하고 골랐습니다. 이제 부속을 고르세요.';msg.className='msg fsmsg';drawFilms();drawSt();}});}}},'새 자재 등록');
  var tb=h('tbody',{}),cnt=h('span',{class:'lab'}),msg=h('span',{class:'msg fsmsg','aria-live':'polite'}),imp=h('div',{class:'editimpact',hidden:true,'aria-live':'polite'});
  var sel=h('select',{'aria-label':'바꿀 엣지필름',on:{change:function(){film=sel.value;msg.textContent='';drawSt();}}});
  var allBtn=h('button',{type:'button',class:'btn small',on:{click:function(){var a=rows.filter(pickable),on=a.some(function(r){return !picked[r.key];});
    rows.forEach(function(r){delete picked[r.key];});if(on)a.forEach(function(r){picked[r.key]=1;});msg.textContent='';drawRows();}}},'모두 고르기');
  var saveBtn=h('button',{type:'button',class:'btn primary',on:{click:save}});
  var box=h('details',{class:'ifbox edbox fsbox'});
  function pickable(r){return r.doc.status==='완료'&&!hasEdit(r.doc);}
  function mat(){return film?fsFilm(film):null;}
  function st(r){
    var d=r.doc,m=mat();
    if(hasEdit(d)&&d.edit.swap)return {label:d.status,cls:d.status==='오류'?'오류':'수정대기',why:d.edit.swap.from.code+' → '+d.edit.swap.to.code};
    if(!pickable(r))return {label:d.status||'대기',cls:d.status==='오류'?'오류':'대기',why:'끝난 뒤 고를 수 있습니다'};
    if(r.fail)return {label:'저장 안 됨',cls:'오류',why:r.fail};
    if(!m)return {label:'고를 수 있음',cls:'완료'};
    var P=fsPlan(r,m);
    if(P.block)return {label:P.same?'같은 필름':'못 바꿈',cls:P.same?'대기':'오류',why:P.block};
    var w=fsWait(m),t='소요자재 '+P.n.mats+'건 함께';
    if(P.prods)return {label:'생산 진행 중',cls:'진행중',why:t+' · 진행 중 생산 '+P.prods+'건'};
    return w?{label:w,cls:'진행중',why:t}:{label:'바꿀 수 있음',cls:'완료',why:t};
  }
  function todo(){var m=mat();return m?rows.filter(function(r){return picked[r.key]&&pickable(r)&&!fsPlan(r,m).block;}):[];}
  function drawSt(){
    rows.forEach(function(r){if(!r.chip)return;var x=st(r);r.chip.textContent=x.label;r.chip.className='chip '+x.cls;r.note.textContent=x.why||'';r.note.hidden=!x.why;});
    var m=mat(),a=todo(),pk=rows.filter(function(r){return picked[r.key]&&pickable(r);}),n={bom:0,mats:0,direct:0,none:0},pr=0;
    a.forEach(function(r){var P=fsPlan(r,m),q=P.n;n.bom++;n.mats+=q.mats;n.direct+=q.direct;n.none+=q.none;if(P.prods)pr++;});
    drawFlow(m,a.length);
    saveBtn.textContent='고른 부속 필름 바꾸기 ('+a.length+'건)';saveBtn.disabled=!a.length||busy;
    allBtn.textContent=rows.filter(pickable).length&&rows.filter(pickable).every(function(r){return picked[r.key];})?'모두 풀기':'모두 고르기';allBtn.disabled=busy;sel.disabled=busy;
    var w=m?fsWait(m):'',off=pk.length-a.length;
    imp.hidden=!m||!pk.length;imp.className='editimpact'+(w?' wait':off&&!a.length?' bad':'');
    imp.replaceChildren(h('b',{},'영향: BOM '+n.bom+'건 · 소요자재 '+n.mats+'건'),
      n.direct?h('div',{},'아직 영림원에 안 간 소요자재 '+n.direct+'건은 줄만 바로 바뀝니다.'):'',
      n.none?h('div',{},'필름 줄이 없는 소요자재 '+n.none+'건은 그대로입니다.'):'',
      w==='자재 등록 먼저'?h('div',{},'자재 등록 먼저: 「'+(m.name||'')+'」 은(는) 아직 영림원에 없습니다. 입력 작업자가 7 자재등록을 먼저 끝낸 뒤 이 줄을 바꿉니다.'):w?h('div',{},'자재 수정 먼저: 「'+(m.name||'')+'」 은(는) 7 자재등록 수정 중입니다. 입력 작업자가 그 수정을 끝낸 뒤 이 줄을 바꿉니다.'):'',
      off?h('div',{},'못 바꾸는 줄 '+off+'건 빠짐'):'',
      pr?h('div',{},'진행 중 생산이 있는 부속 '+pr+'건'):'');
  }
  function drawFlow(m,nA){
    var w=fsWork(),wk=w.imp+w.mats+w.boms+w.ims,at=m?(nA?3:2):(w.boms||w.ims?4:0),L=['자재 확인','등록','부속 고르기','저장','입력 작업자 처리'];
    stepsEl.replaceChildren.apply(stepsEl,L.map(function(t,i){return h('li',{class:i===at?'on':i<at?'done':'','aria-current':i===at?'step':null},(i+1)+' '+t);}));
    nextEl.textContent='지금: '+[w.imp?'불러오기를 기다리는 중입니다. 끝나면 아래 목록이 새로워집니다.':'찾는 필름을 고르세요. 안 보이면 불러오기로 확인하고, 그래도 없으면 새 자재로 등록하세요.','','바꿀 부속을 체크하세요.','영향을 보고 저장을 누르세요.','입력 작업자 처리를 기다립니다. 다른 필름도 바꾸려면 목록에서 고르세요.'][at];
    workEl.textContent=wk?'입력 작업자 대기: '+[w.imp?'불러오기 '+w.imp+'건':'',w.mats?'자재 '+w.mats+'건':'',w.boms?'BOM '+w.boms+'건':'',w.ims?'소요자재 '+w.ims+'건':''].filter(Boolean).join(' · '):'입력 작업자 대기 없음';
    var c={};fsAll().forEach(function(x){var k=fsSt(x);c[k]=(c[k]||0)+1;});
    countEl.textContent='필름 '+fsAll().length+'개: '+['영림원 등록됨','폼 대기','처리 중','오류'].filter(function(k){return c[k];}).map(function(k){return k+' '+c[k];}).join(' · ');
    var l=impLast('materials'),b=impBusy('materials');impBtn.disabled=b||!db;impBtn.textContent=b?'불러오기 '+(l.status||'대기'):'영림원에서 자재 불러오기';impSt.hidden=!l;if(l)impSt.textContent=impText(l,b);
  }
  function askImp(){
    if(!db){msg.textContent='저장소에 연결되지 않아 요청할 수 없습니다.';msg.className='msg fsmsg bad';return;}
    if(impBusy('materials'))return;
    impBtn.disabled=true;
    impAsk('materials','T','import').then(function(){msg.textContent='자재 불러오기를 요청했습니다. 입력 작업자가 영림원에서 읽어 넣으면 목록이 새로워집니다.';msg.className='msg fsmsg';},function(e){msg.textContent='요청하지 못했습니다. '+errText(e);msg.className='msg fsmsg bad';}).then(drawSt);
  }
  function drawFilms(){
    if(!fsFilm(film))film='';
    sel.replaceChildren.apply(sel,[h('option',{value:''},'필름을 고르세요')].concat(fsAll().map(function(m){return h('option',{value:clsT(m.code),disabled:m.status==='오류'},clsT(m.code));})));sel.value=film;   /* v98 오류 필름은 보이되 못 고름 */
  }
  function drawRows(){
    cnt.textContent=rows.length+'줄';
    tb.replaceChildren.apply(tb,rows.map(function(r){
      r.chip=h('span',{class:'chip'});r.note=h('small',{class:'ifwhy',hidden:true});
      var d=function(l,c,cls){return h('td',{'data-l':l,class:cls||null},c);},ok=pickable(r);
      var cb=h('input',{type:'checkbox','aria-label':r.part+' 고르기',disabled:!ok||busy,on:{change:function(){if(cb.checked)picked[r.key]=1;else delete picked[r.key];r.fail='';msg.textContent='';drawSt();}}});cb.checked=ok&&!!picked[r.key];
      return h('tr',{},[d('고르기',cb,'fspk'),d('품번',r.part),d('품명',r.name,'nm'),d('지금 필름',r.fname+' ('+r.from+')','nm'),d('소요량',r.qty),d('상태',[r.chip,r.note,fsUndo(r.doc)])]);
    }));
    drawSt();
  }
  function draw(){
    var old={};rows.forEach(function(r){if(r.fail)old[r.key]=r.fail;});
    rows=fsList();rows.forEach(function(r){if(old[r.key])r.fail=old[r.key];});
    if(document.activeElement!==sel)drawFilms();
    drawRows();
  }
  function save(){
    var m=mat(),a=todo();if(!m||!a.length)return;
    if(!db){msg.textContent='저장소에 연결되지 않아 저장할 수 없습니다.';msg.className='msg fsmsg bad';return;}
    var mats=a.reduce(function(n,r){return n+fsPlan(r,m).n.mats;},0),w=fsWait(m),pr=a.filter(function(r){return fsPlan(r,m).prods;}).length;
    if(!confirm('엣지필름을 「'+fsFilmLab(m)+'」 로 바꿉니다.\n영향: BOM '+a.length+'건 · 소요자재 '+mats+'건\n소요량은 그대로입니다.'+(w?'\n'+w+': 입력 작업자가 자재를 먼저 처리합니다.':'')+(pr?'\n진행 중 생산이 있는 부속 '+pr+'건: 처리가 멈출 수 있습니다.':'')+'\n저장할까요?'))return;
    busy=true;msg.textContent='저장하는 중입니다.';msg.className='msg fsmsg';drawRows();
    var done=0;
    freshCheck().then(function(old){
      if(old){busy=false;drawRows();msg.textContent=old;msg.className='msg fsmsg bad';return;}
      a.reduce(function(p,r){return p.then(function(){
        var o={};r.fail='';
        return fsSave(r,m,o).then(function(ok){if(ok){done++;delete picked[r.key];}else r.fail=o.why||'저장하지 못했습니다.';},function(e){r.fail=errText(e);});
      });},Promise.resolve()).then(function(){
        var bad=a.filter(function(r){return r.fail;}).length;busy=false;if(!bad)film='';
        msg.textContent=done+'건 수정 대기로 저장했습니다.'+(bad?' '+bad+'건은 저장하지 못했습니다 — 상태 칸을 보세요.':' 입력 작업자가 영림원 BOM·소요자재를 바꿉니다.');msg.className='msg fsmsg'+(bad?' bad':'');
        draw();renderList();renderNav();renderSum();
      });
    });
  }
  box.append(h('summary',{},'엣지필름 바꾸기 ',cnt),
    stepsEl,workEl,
    h('div',{class:'fsbar'},h('label',{},'바꿀 필름',sel)),countEl,
    h('div',{class:'row'},impBtn,newBtn),impSt,
    h('div',{class:'row'},allBtn),
    h('div',{class:'tw'},h('table',{},h('thead',{},h('tr',{},['고르기','품번','품명','지금 필름','소요량','상태'].map(function(t){return h('th',{},t);}))),tb)),
    imp,h('div',{class:'row'},saveBtn),msg);
  draw();
  return {box:box,refresh:function(){if(!busy)draw();}};
}
function bomPickFn(){
  var out=h('div',{class:'pslink','aria-live':'polite'}),last='';
  var fn=function(k){
    if(!k&&fn.opening)return;   /* 상품검색 틀이 막 열린 것 — 사람이 푼 것이 아님(v49 와 같음). v58 점검표·안내에서 돌아왔을 때 표가 사라지던 것 */
    if(!k){last='';fn.parts.hidden=true;fn.edge.clear();return;}
    var key=JSON.stringify([k.code,k.criteria,k.rowIndexes]);if(key===last)return;last=key;   /* 같은 고르기 알림이 겹쳐 와도 한 번만(사람이 고친 값을 덮지 않게) */
    if(!PS.data||!form||cur!=='boms')return;
    var L=bomFromPick(k),pr=L.prod,qs=function(n){return String(Math.round(n*1e6)/1e6);};
    var pverNow=(form.values().pver||'').trim();
    form.fill({pname:pr?pr.name:'',pcode:pr?pr.code:'',pspec:pr?(pr.spec||''):'',pver:pverNow||'00'},
      L.groups.map(function(g,i){var it=g.cands.length===1?g.cands[0]:null,sub=!!it&&bomIsPart(it.code);   /* v44 부속 = 하위BOM차수 00 · 하위유무 */
        return {proc:'T조립',order:String(i+1),cname:it?it.name:'',ccode:it?it.code:'',cspec:it?(it.spec||''):'',cver:sub?'00':'',inunit:'EA',qn:qs(g.qty),qd:'1',hasSub:sub};}));
    var rows=form.rowsNow(),bad=0;
    L.groups.forEach(function(g,i){
      var r=rows[i];if(!r)return;
      var cc=r.fields.filter(function(x){return x.f.k==='ccode';})[0],by=function(kk){return r.fields.filter(function(x){return x.f.k===kk;})[0];};
      var note=h('div',{class:'linknote',hidden:!g.why},'영림원 품목과 못 이음 — 원장 부속 「'+g.names.join('·')+'」 '+g.w+'×'+g.d+' · '+g.why+'. 아래 하위품번을 직접 고르세요.');
      r.el.querySelector('.rowtop').after(note);
      if(g.why){bad++;r.el.classList.add('unlinked');}
      /* 사람이 하위품번을 고르면 빨간 표시를 뗀다(품명·규격 채우기는 v44 부터 모든 줄 — bomRowHook) */
      cc.el.addEventListener('change',function(){
        var it=(data.items||[]).concat(data.materials||[]).filter(function(x){return x.code===cc.get();})[0];
        if(!it)return;r.el.classList.remove('unlinked');note.hidden=true;
      });
    });
    out.className='pslink'+(L.prodWhy||bad?' bad':'');
    out.textContent='고른 상품 「'+k.code+'」 → '+(pr?'모품목 '+pr.code+' '+pr.name:'모품목 못 이음: '+L.prodWhy+'. 모품목명·모품목번호를 직접 고르세요')+
      '\n부속 '+k.rowIndexes.length+'줄 → 하위 품목 '+L.groups.length+'줄(7항목 같은 부속 더함) · 이음 '+(L.groups.length-bad)+(bad?' · 못 이음 '+bad+'(빨간 줄)':'')+' · 저장 전에 확인하세요.';
    guideDraw(fn.guide,{from:'boms',k:k,needs:guideBom(k,L)});   /* v38 */
    /* v43 부속 BOM 한꺼번에: 이은 부속마다 BOM 하나(부속 → 원장 자재 · T재단 · 1/n) + 지금 칸의 제품 BOM 을 v7 여러 건 목록으로. 저장은 사람이 */
    var pr=bomPartRecs(L),pmsg=h('span',{class:'msg','aria-live':'polite'}),skip=L.groups.length-pr.length;
    var psay=function(t,bad){pmsg.textContent=t;pmsg.className='msg'+(bad?' bad':'');};
    fn.parts.hidden=!pr.length;
    fn.parts.replaceChildren(pr.length?h('button',{type:'button',class:'btn small primary',on:{click:function(){
        if(!form||cur!=='boms')return;showBulk(BYKEY.boms,[{line:0,vals:form.values()}].concat(pr),psay,'parts');if(bulk)bulk.box.scrollIntoView({block:'start'});}}},
      '부속 BOM '+pr.length+'개도 한꺼번에 만들기'):'',
      skip?h('span',{class:'hint'},' 못 이은 부속 '+skip+'개 빠짐'):'',pmsg);
    fn.edge.show(k,L);   /* v58 빠진 엣지필름 줄 */
  };
  fn.out=out;fn.guide=h('div',{class:'guide',hidden:true});fn.parts=h('div',{class:'psparts',hidden:true});
  fn.edge=edgeTable();fn.edge.onDone=function(){last='';};fn.swap=filmSwapBox();fn.refresh=function(){fn.edge.refresh();fn.swap.refresh();};   /* v97 */
  fn.title='모품목 고르기 — 조혼가구 상품검색';
  return fn;
}
/* ---------- v33 4 품목 품명 = 조혼가구 상품검색(발주상품검색) ----------
   사장님 11-02: 「품목 입력의 품명도 발주상품검색의 기능으로 검색할 수 있게 해주고 하단의 발주상품검색은 삭제해줘」
   고르기 = BOM 모품목과 같은 psBox(공용 부품 shared/발주상품고르기.html 의 고르면 알림). 채우는 칸 = 품명만(다른 칸은 사장님께 여쭌 뒤).
   품명 = 「앞에 T 붙이기」(기본 켜짐) + 원장 단품명 글자 그대로(v36: 「(KRW) 」 안 뗌 — 사장님 「(KRW)를 떼면 다른 프로그램에서 검색이 안되서 그래 T는 붙이더라도 그이하 명칭은 일치해야해」). */
function itemPickFn(tBox){
  var out=h('div',{class:'pslink','aria-live':'polite'}),last='';
  var fn=function(k){
    if(!k){last='';return;}
    var key=JSON.stringify([k.code,k.criteria,k.rowIndexes]);if(key===last)return;last=key;   /* 같은 알림이 겹쳐 와도 한 번만(사람이 고친 품명을 덮지 않게) */
    if(!form||cur!=='items')return;
    var nm=(tBox.checked?'T':'')+String(k.code);   /* v36: 원장 단품명 그대로(괄호 묶음·띄어쓰기 손대지 않음) */
    form.fill({name:nm},[]);
    out.className='pslink';
    out.textContent='고른 상품 「'+k.code+'」 → 품명 「'+nm+'」 · 다른 칸은 직접 채우세요. 저장 전에 고칠 수 있습니다.';
    guideDraw(fn.guide,{from:'items',k:k,needs:guideItem(k,nm)});   /* v38 */
  };
  fn.out=out;fn.guide=h('div',{class:'guide',hidden:true});
  fn.title='품명 고르기 — 조혼가구 상품검색';
  return fn;
}
function itemPicker(){
  /* 품명 칸 아래: 「상품검색으로 고르기」 단추 + 「앞에 T 붙이기」, 펼치면 품명 칸 바로 아래에 psBox */
  var tBox=h('input',{type:'checkbox',checked:true});
  var fn=itemPickFn(tBox);
  var box=null,btn=h('button',{type:'button',class:'btn small','aria-expanded':'false',on:{click:function(){
    if(!box){box=psBox(fn);nameW.after(box);}else box.hidden=!box.hidden;
    btn.setAttribute('aria-expanded',String(!box.hidden));btn.textContent=box.hidden?'상품검색으로 고르기':'상품검색 닫기';}}},'상품검색으로 고르기');
  var nameW=form.el.querySelector('.grid').firstElementChild;   /* 품목 머리 칸 첫째 = 품명 */
  nameW.append(h('div',{class:'pickbar'},btn,h('label',{},tBox,'앞에 T 붙이기')));
  return {open:function(){if(!box||box.hidden)btn.click();},fn:fn};   /* v38 안내에서 돌아오면 다시 고르기 */
}
/* ---------- v48 8 품목별 공정흐름 = 조혼가구 상품검색 → 제품 + 부속 줄 → 줄마다 흐름 ----------
   고르기·품목 잇기 = v32 BOM 과 같은 것(psBox · bomFromPick, 같은 「딱 하나일 때만」 규칙). 못 이은 줄은 빨갛게 — 품번을 직접 고른다.
   공통부속은 다른 제품에서 이미 저장했으면 표에서 빠진다(v54, 오류 건만 있는 품번은 남음) — 펼치려면 「저장된 줄 보기」, 흐름 추가도 그 안에서. 문서는 줄마다 하나. 저장은 사람이 「모두 저장」. */
var ifRefresh=null;
function ifItem(code){code=String(code==null?'':code).trim();return (data.items||[]).filter(function(r){return r.status!=='오류'&&String(r.code||'').trim()===code;})[0]||null;}
function ifHad(code){return (data.itemflows||[]).filter(function(r){return String(r.code||'').trim()===code;});}
/* v49 사장님 11-04: 원장(58열) 공정 코드 열에 값이 있으면 그 공정을 한다 — 있는 공정만 이 순서로 이어 부속 줄 흐름의 처음 값을 만든다. 조립부속코드는 부속마다 있어(제품으로 조립) 제품 줄 처음 값 T조립에만 쓴다.
   같은 부속(7항목)이 원장 여러 줄이고 공정이 서로 다르면 짐작하지 않고 비운다. */
var IF_PROCS=[['재단부속코드','T재단'],['엣지부속코드','T엣지'],['보링부속코드','T보링'],['NC부속코드','TNC']];
function ifAutoPart(idx){
  var P=window.발주상품검색,seen=[];
  idx.forEach(function(i){var p=P.part(PS.data,i),n=IF_PROCS.filter(function(x){return String(p[x[0]]||'').trim();}).map(function(x){return x[1];}).join('-');if(seen.indexOf(n)<0)seen.push(n);});
  return seen.length===1?{auto:seen[0]}:{auto:'',autoWhy:'같은 부속인데 원장 줄마다 공정 코드가 다릅니다('+seen.map(function(n){return n||'코드 없음';}).join(' / ')+') — 흐름을 직접 고르세요'};
}
function ifAutoProd(idx){
  var P=window.발주상품검색;
  return {auto:idx.some(function(i){return String(P.part(PS.data,i).조립부속코드||'').trim();})?'T조립':''};
}
/* v50 사장님 11-04 「각 부속의 원본정보에 해당 코드가 있는지 유무도 … 원본이 잘못된건지 프로그램이 잘못 인식한건지 확인하게」.
   v51 사장님 11-04 「코드 다 보여주지 말고 그냥 재단 엣지 보링 이렇게 명칭으로만」 — 코드가 있는 공정 이름만 공정 순서대로(확인용 · 문서에 안 들어감 · 영림원으로 안 감).
   하나도 없으면 없음. 부속 하나가 원장 여러 줄이고 공정 이름 조합이 다를 때만 줄마다 보인다(상판·지판). 제품은 원장에 자기 줄이 없어 —. */
function ifLedger(idx){var P=window.발주상품검색;return idx.map(function(i){return P.part(PS.data,i);});}
function ifProcNames(p){return IF_PROCS.filter(function(x){return String(p[x[0]]==null?'':p[x[0]]).trim();}).map(function(x){return x[1].replace(/^T/,'');}).join(' ')||'없음';}
function ifProcCell(parts){
  if(!parts||!parts.length)return h('span',{class:'ifcode no'},'—');
  var names=parts.map(ifProcNames),same=names.every(function(n){return n===names[0];});
  var lines=same?[names[0]]:names.map(function(n,i){return parts[i].부속명+': '+n;});
  return lines.filter(function(t,i){return lines.indexOf(t)===i;}).map(function(t){return h('span',{class:'ifcode'+(t==='없음'?' no':'')},t);});
}
function ifUnreg(r){return !!r.auto&&(LISTS['dl-flows']||[]).indexOf(r.auto)<0;}
function ifNeeds(k,L,rows){
  var needs=guideBom(k,L).filter(function(n){return n.step==='items'||n.step==='classes';});   /* BOM 의 공정·원장 안내는 여기서 안 씀 */
  var seenG={};rows.forEach(function(r){   /* v53 공정 없는 흐름 = 6단계 그 흐름의 「공정 채우기」를 연다 */
    var g=flowGapName(r.auto);if(!g||seenG[r.auto]||(r.code&&ifHad(r.code).some(function(x){return x.status!=='오류';})))return;seenG[r.auto]=1;
    needs.push({step:'flows',what:'공정흐름',name:r.auto,st:g,gap:1,fix:g==='공정 없음'?r.auto:'',why:flowGapSay(r.auto,g),vals:{}});
  });
  var seen={};rows.forEach(function(r){   /* v49 등록되지 않은 조합 = 6단계에 그 이름을 채워 보낸다 */
    if(!ifUnreg(r)||(r.code&&ifHad(r.code).length)||seen[r.auto])return;seen[r.auto]=1;
    needs.push({step:'flows',what:'공정흐름',name:r.auto,st:'미등록',why:'원장 공정 코드로 만든 흐름인데 8단계에 없습니다',vals:{name:r.auto,memo:'',rows:splitFlow(r.auto).map(function(p){var v={proc:p};if((LISTS['dl-procs']||[]).indexOf(p)<0)v.isNew=true;return v;})}});
  });
  if(!(LISTS['dl-flows']||[]).length)needs.push({step:'flows',what:'공정흐름',name:'(저장된 흐름 없음)',st:'미등록',why:'줄마다 고를 공정흐름이 8 공정등록·공정흐름유형등록에 있어야 합니다',vals:{}});
  return needs;
}
function ifPickFn(){
  var out=h('div',{class:'pslink','aria-live':'polite'}),last='',rows=[],vis=[],showSaved=false,kNow=null,busy=false,outText='',outBad=false;
  var tb=h('tbody',{}),cnt=h('span',{class:'lab'}),msg=h('span',{class:'msg','aria-live':'polite'});
  var allBtn=h('button',{type:'button',class:'btn primary',on:{click:saveAll}});
  var seenTxt=h('span',{}),seenBtn=h('button',{type:'button',class:'btn small',on:{click:function(){showSaved=!showSaved;draw();}}});
  var addFlow=h('button',{type:'button',class:'btn small',on:{click:function(){if(kNow)guideGo({from:'itemflows',k:kNow},'flows',[]);}}},'찾는 흐름이 없으면 8 공정등록·공정흐름유형등록에서 등록');
  /* v54 사장님 11-04 「이미 등록 저장된 건 이곳에 안 나타나는 게 맞지 않나요?」: 저장된 품번(대기·진행중·완료·수정 중, 오류 뺌)은 표에서 뺀다. vis = 지금 표에 그린 줄 — 저장 중에는 줄이 움직이지 않게 그대로 둔다. 방금 저장한 줄(r.saved)·흐름 추가 줄은 여기 해당 없음 */
  function gone(r){return !!r.code&&!r.extra&&!r.saved&&ifHad(r.code).some(function(x){return x.status!=='오류';});}
  function st(r){
    if(r.saved)return {label:'저장됨',cls:'완료'};
    if(!r.code)return {label:'품번 고르기',cls:'오류',why:r.why,bad:1};
    if(!r.flow){var had=r.extra?[]:ifHad(r.code);if(had.length){var off=!!r.auto&&!had.some(function(x){return x.flow===r.auto;}),dead=had.every(function(x){return x.status==='오류';});return {label:dead?'오류':'저장됨',cls:dead?'오류':'완료',red:off||dead,why:had.map(function(x){return x.flow+' · '+(x.status||'대기');}).join(', ')+(off?' · 원장 코드로는 '+r.auto:'')+(dead?' — 아래 저장한 항목에서 처리하세요':'')};}   /* v53 오류뿐이면 「저장됨」이 아니다 */
      if(flowGapName(r.auto))return {label:flowGapName(r.auto),cls:'오류',why:flowGapSay(r.auto,flowGapName(r.auto)),wait:1,red:1};   /* v53 */
      if(ifUnreg(r))return {label:'흐름 없음',cls:'오류',why:'등록되지 않은 조합: '+r.auto+' — 8 공정등록·공정흐름유형등록에서 등록하거나 드롭다운에서 고르세요',wait:1,red:1};   /* v49 */
      return {label:'흐름 고르기',cls:'대기',wait:1,why:r.autoWhy};}
    if(ifFlowErr(r.flow))return {label:ifFlowLab(r.flow),cls:'오류',why:ifFlowErr(r.flow),bad:1};
    if(ifDup(r))return {label:'이미 저장',cls:'오류',why:'같은 품번에 같은 흐름이 이미 있습니다 — 저장 안 함',bad:1};
    if(rows.slice(0,rows.indexOf(r)).some(function(o){return ifKey(o)===ifKey(r);}))return {label:'줄 겹침',cls:'오류',why:'위 줄과 품번·흐름이 같습니다 — 저장 안 함',bad:1};
    if(r.fail)return {label:'저장 실패',cls:'오류',why:r.fail,ok:1};   /* v52 다시 「모두 저장」하면 이 줄만 다시 간다 */
    return {label:'저장 준비',cls:'대기',ok:1};
  }
  function drawSt(){
    var ready=0,wait=0;
    vis.forEach(function(r){var x=st(r);if(x.ok)ready++;if(x.wait)wait++;r.chip.className='chip '+x.cls;r.chip.textContent=x.label;r.note.textContent=x.why||'';r.note.hidden=!x.why;r.note.className='ifwhy'+(x.red?' red':'');});
    cnt.textContent=vis.length+'줄 · 저장 준비 '+ready+(wait?' · 흐름 안 고름 '+wait:'');
    allBtn.textContent='모두 저장 ('+ready+'건)';allBtn.disabled=!ready||busy;
  }
  /* v49 처음 값. v50: 사람이 고른 줄·저장한 줄·흐름 추가 줄은 안 건드림 — 스냅샷이 늦게 와도 줄마다 다시 맞춘다(저장 여부 · 6단계 등록 여부) */
  function preset(r){if(r.mine||r.saved||r.extra)return;r.flow=r.auto&&r.code&&!ifUnreg(r)&&!flowGapName(r.auto)&&!ifHad(r.code).length?r.auto:'';}
  function flowSel(r){
    /* v50 이미 저장된 품목(공통부속 포함)은 드롭다운이 「선택」으로 비어 자동 적용이 안 된 것처럼 보였다 — 저장된 흐름을 잠가 보인다(상품 고른 순서와 상관없이 같은 값). 다른 흐름은 「흐름 추가」 */
    var had=r.flow||r.saved||r.extra||!r.code?[]:ifHad(r.code),now=r.flow||(had.filter(function(x){return x.flow===r.auto;})[0]||had[0]||{}).flow||'';
    var list=(LISTS['dl-flows']||[]).slice();if(now&&list.indexOf(now)<0)list.push(now);
    return h('select',{'aria-label':r.lab+' 공정흐름유형',disabled:r.saved||!r.code||had.length>0,on:{change:function(e){r.flow=e.target.value;r.mine=true;r.fail='';drawSt();}}},
      [h('option',{value:''},'선택')].concat(list.map(function(v){var g=flowGapName(v);return h('option',{value:v,selected:v===now,disabled:!!g&&v!==now},v);})));   /* v107 공정 없는 흐름은 꺼짐만(글 붙임 없음) */   /* v53 공정 없는 흐름은 고를 수 없다 */
  }
  function codeCell(r){
    if(!r.hand)return r.code;
    return h('select',{'aria-label':r.lab+' 품번',class:'mono',on:{change:function(e){var it=ifItem(e.target.value);r.code=e.target.value;r.name=it?it.name||'':'';r.spec=it?it.spec||'':'';r.why=r.code?'':r.whyHand;r.mine=false;preset(r);draw();}}},
      [h('option',{value:''},'품번 선택')].concat((LISTS['dl-itemcodes']||[]).map(function(v){return h('option',{value:v,selected:v===r.code},v);})));
  }
  function draw(){
    var off=rows.filter(gone).length,all=!!off&&off===rows.length;   /* all = 표에 남을 줄이 없다 */
    if(!busy)vis=rows.filter(function(r){return showSaved||!gone(r);});
    seenTxt.textContent=all?'이 상품은 모두 저장되어 있습니다':off?'이미 저장 '+off+'건은 뺐습니다':'';
    seenBtn.textContent=showSaved?'저장된 줄 접기':'저장된 줄 보기';
    fn.seen.hidden=!off;fn.table.hidden=!vis.length;
    out.className='pslink'+(outBad?' bad':'');out.textContent=outText;out.hidden=!vis.length;
    tb.replaceChildren.apply(tb,vis.map(function(r){
      r.chip=h('span',{class:'chip'});r.note=h('small',{class:'ifwhy',hidden:true});
      var more=r.code&&!r.extra&&!r.saved&&ifHad(r.code).length?h('button',{type:'button',class:'btn small',on:{click:function(){rows.splice(rows.indexOf(r)+1,0,{lab:r.lab,name:r.name,code:r.code,spec:r.spec,flow:'',extra:1,ledger:r.ledger});draw();}}},'흐름 추가'):'';
      var d=function(l,c,cls){return h('td',{'data-l':l,class:cls||null},c);};
      return h('tr',{class:r.hand&&!r.code?'unlinked':null},[d('구분',r.lab),d('품명',r.name||r.whyName||'',"nm"),d('품번',codeCell(r)),d('규격',r.spec||''),d('공정흐름유형 · 상태',[flowSel(r),more,r.chip,r.note]),d('원장 공정',ifProcCell(r.ledger),'ifled')]);   /* v50 상태를 흐름 칸 아래로 · v51 코드 네 칸을 「원장 공정」 한 칸으로 */
    }));
    drawSt();
  }
  function saveAll(){
    if(!db){msg.textContent='저장소에 연결되지 않아 저장할 수 없습니다.';msg.className='msg bad';return;}
    var todo=vis.filter(function(r){return st(r).ok;}),s=BYKEY.itemflows,done=0,err='';
    if(!todo.length)return;
    busy=true;drawSt();msg.textContent='저장하는 중입니다.';msg.className='msg';
    freshCheck().then(function(old){
      if(old){busy=false;drawSt();msg.textContent=old;msg.className='msg bad';return;}
      todo.reduce(function(p,r){return p.then(function(){   /* 줄 순서대로 하나씩(createdAt 순서 = 입력 작업자 처리 순서) */
        var doc=Object.assign(normVals(s,{name:r.name,code:r.code,spec:r.spec,flow:r.flow}),{status:'대기',agentNote:'',createdAt:new Date().toISOString(),route:routeOf(s)});
        r.fail='';
        return db.collection('erp_itemflows').add(doc).then(function(){done++;r.saved=true;if(data.itemflows&&!ifDup(doc))data.itemflows.push(doc);},function(e){r.fail=errText(e);});
      });},Promise.resolve()).then(function(){
        var failed=rows.filter(function(r){return r.fail;}),left=vis.length-vis.filter(function(r){return r.saved||st(r).label==='저장됨';}).length-failed.length;
        var skip=left?' 저장 안 한 줄 '+left+'개는 상품을 다시 고르면 나옵니다.':'';
        busy=false;
        if(failed.length){   /* v52 실패하면 비우지 않고 실패한 줄만 남긴다 — 이유는 줄의 상태 칸에 */
          rows=failed;draw();
          msg.textContent=done+'건 저장했습니다. '+failed.length+'줄은 저장하지 못했습니다 — 이유를 보고 다시 저장하세요.'+skip;msg.className='msg bad';
          var bar=document.querySelector('.topbar');window.scrollTo(0,fn.parts.getBoundingClientRect().top+window.scrollY-(bar?bar.offsetHeight:0)-12);   /* 줄이 줄어 표가 화면 밖으로 나가지 않게 */
        }else{   /* v52 사장님 11-04 「저장이 끝나면 이전 불러온 목록 깨끗이 비우고 다음 제품 선택할 수 있게」 */
          clearAll();
          out.className='pslink';out.textContent=done+'건 저장했습니다. 다음 상품을 고르세요.'+skip;
          fn.again();
        }
        renderList();renderNav();renderSum();
      });
    });
  }
  function clearAll(){last='';kNow=null;rows=[];vis=[];showSaved=false;out.hidden=false;tb.replaceChildren();msg.textContent='';fn.parts.hidden=true;fn.guide.hidden=true;fn.guide.replaceChildren();}
  var fn=function(k){
    if(!k&&fn.opening)return;   /* v49 상품검색 틀이 막 열린 것 — 사람이 푼 것이 아님 */
    if(!k){last='';kNow=null;rows=[];vis=[];showSaved=false;out.hidden=false;fn.parts.hidden=true;return;}
    var key=JSON.stringify([k.code,k.criteria,k.rowIndexes]);if(key===last)return;last=key;   /* 같은 알림이 겹쳐 와도 한 번만 */
    if(!PS.data||!form||cur!=='itemflows')return;
    var L=bomFromPick(k),pr=L.prod,bad=0;kNow=k;
    rows=[];showSaved=false;
    var pa=ifAutoProd(k.rowIndexes);
    if(pr)rows.push(Object.assign({lab:'제품',name:pr.name,code:pr.code,spec:pr.spec||'',flow:''},pa));
    else rows.push(Object.assign({lab:'제품',hand:1,name:'',code:'',spec:'',flow:'',why:L.prodWhy,whyHand:L.prodWhy,whyName:'T'+k.code},pa));
    L.groups.forEach(function(g,i){
      var it=g.cands.length===1?g.cands[0]:null,lab='부속 '+(i+1);
      var ga=Object.assign(ifAutoPart(g.idx),{ledger:ifLedger(g.idx)});
      if(it)rows.push(Object.assign({lab:lab,name:it.name,code:it.code,spec:it.spec||'',flow:''},ga));
      else{bad++;rows.push(Object.assign({lab:lab,hand:1,name:'',code:'',spec:'',flow:'',why:g.why,whyHand:g.why,whyName:g.names.join('·')+' '+g.w+'×'+g.d},ga));}
    });
    rows.forEach(preset);
    outBad=!pr||bad>0;
    outText='고른 상품 「'+k.code+'」 → '+(pr?'제품 '+pr.code:'제품 못 이음')+' · 부속 '+L.groups.length+'줄 · 이음 '+(L.groups.length-bad)+(bad?' · 못 이음 '+bad+'(빨간 줄 — 품번을 직접 고르세요)':'')+'. 저장 전에 확인하세요.';
    msg.textContent='';fn.parts.hidden=false;draw();
    guideDraw(fn.guide,{from:'itemflows',k:k,needs:vis.length?ifNeeds(k,L,rows):[]});   /* v54 다 저장된 상품은 알림 한 줄만 */
  };
  fn.refresh=function(){if(!rows.length)return;if(fn.parts.contains(document.activeElement))drawSt();else{if(!busy)rows.forEach(preset);draw();}};   /* busy: 저장 중 스냅샷이 add 응답보다 먼저 와 방금 저장한 줄 값을 지우지 않게 */
  fn.out=out;fn.guide=h('div',{class:'guide',hidden:true});
  fn.seen=h('div',{class:'ifseen',hidden:true},seenTxt,seenBtn);
  fn.table=h('div',{},
    h('div',{class:'sub',style:'margin-top:12px'},'품목별 공정흐름 ',cnt),
    h('div',{class:'tw'},h('table',{},h('thead',{},h('tr',{},['구분','품명','품번','규격','공정흐름유형 · 상태','원장 공정'].map(function(t){return h('th',{},t);}))),tb)),
    h('div',{class:'row'},allBtn,addFlow,msg));
  fn.parts=h('div',{class:'ifbox',hidden:true},fn.seen,fn.table);
  fn.title='제품 고르기 — 조혼가구 상품검색';
  return fn;
}
/* ---------- v55 10 제품별공정별워크센터 = 조혼가구 상품검색 → 제품 + 부속 × 공정 줄 → 줄마다 워크센터 ----------
   고르기·품목 잇기 = v48 8단계와 같은 것(psBox · bomFromPick). 공정 = 8단계에 저장된 그 품목의 흐름 → 6단계 흐름의 공정(영림원도 공정차수의 공정을 보여 줄 뿐 여기서 공정을 만들지 않는다).
   저장된 공정 줄은 표에서 빠지고 건수만 알린다(v54). 저장 뒤 비우고 다음 상품(v52).
   v56 사장님 11-04 「가능성이 있는 모든 걸 등록하는 건가?」: 줄마다 업체 단추를 여러 개 누른다. 누른 순서 = 우선순위(1 = 기본). 저장 = 업체마다 문서 하나. 저장된 공정에 더할 때는 「저장된 줄 보기」에서 누른다(다음 번호부터). */
function iwHadOf(code,seq,proc){return (data.itemwcs||[]).filter(function(x){return String(x.code||'').trim()===code&&String(x.proc||'').trim()===proc&&(isEmpty(x.seq)||String(x.seq)===String(seq));});}
function iwSteps(code){   /* 그 품목의 공정 줄 = 8단계 흐름들의 공정(공정순서·공정이 같으면 한 줄) · gaps = 공정 없는 흐름 */
  var flows=uniq(ifHad(code).filter(function(x){return x.status!=='오류';}).map(function(x){return String(x.flow||'').trim();})).filter(Boolean);
  var seen={},steps=[],gaps=[];
  flows.forEach(function(n){
    var ok=flowDocs(n).filter(function(r){return !flowGap(r);})[0];
    if(!ok){gaps.push(n);return;}
    (ok.rows||[]).filter(function(x){return x&&!isEmpty(x.proc);}).forEach(function(x,i){
      var o={seq:x.seq||i+1,proc:String(x.proc).trim()},k=o.seq+'|'+o.proc;if(!seen[k]){seen[k]=1;steps.push(o);}});
  });
  return {flows:flows,steps:steps,gaps:gaps};
}
function iwWcErr(v,proc){
  if(isEmpty(v))return '';var t=String(v).trim();
  if((LISTS['dl-wcreg']||[]).indexOf(t)<0)return '';   /* v117 목록 밖 워크센터는 막지 않음(「미등록」) · 공정 규칙은 목록 안 업체만 봄 */
  return '';
}
/* 공정과 맞지 않는 줄을 막는다 — 일괄 목록·한 건 입력 공용 */
function iwCheck(v){
  var code=String(v.code==null?'':v.code).trim(),proc=String(v.proc==null?'':v.proc).trim();
  if(!code||!proc)return '';
  var I=iwSteps(code);
  if(!I.flows.length)return '「'+code+'」 은(는) 10 품목별공정흐름유형등록이 없습니다. 먼저 등록하세요.';
  if(!I.steps.some(function(x){return x.proc===proc&&(isEmpty(v.seq)||String(x.seq)===String(v.seq));}))return '「'+code+'」 흐름에 공정 '+proc+(isEmpty(v.seq)?'':'(순서 '+v.seq+')')+' 이(가) 없습니다.';
  return iwWcErr(v.wc,proc);
}
function iwSaveCheck(v,id){
  var o=id?Object.assign({},(data.itemwcs||[]).filter(function(r){return r.id===id;})[0],v):v;   /* 수정 칸에는 공정이 없다 — 문서에서 */
  return iwCheck(o)||iwDup(o,id)||iwRankDup(o,id);   /* v329 */
}
function iwFill(o){   /* 양식에 품번·공정만 적어도 나머지를 채움 */
  var it=ifItem(o.code);if(it){if(isEmpty(o.name))o.name=it.name||'';if(isEmpty(o.spec))o.spec=it.spec||'';}
  if(isEmpty(o.rev))o.rev='00';iwTimeFix(o);if(isEmpty(o.rank))o.rank=1;
  if(isEmpty(o.seq)&&o.code&&o.proc){var m=iwSteps(String(o.code).trim()).steps.filter(function(x){return x.proc===String(o.proc).trim();});if(m.length===1)o.seq=m[0].seq;}
}
/* 처음 값: 원장에 공정별 업체 칸은 없다(11-04 58열 확인). 공급처가 부속 전체에 AMT 로 같으면 AMT 가 할 수 있는 공정에만, 제품 조립은 ing발주처로. 나머지·규칙 밖은 빈칸 */
function iwClue(line,proc){
  var name=line.sup;if(!name)return {clue:line.clue||'',auto:''};
  var g=wcGroup(name),opts=iwOptions(proc),hit=g?opts.filter(function(w){return g.indexOf(w)>=0;})[0]:'';
  return {clue:line.clue,auto:(line.lab==='제품'?proc.replace(/^T/,'')==='조립':true)&&hit?hit:''};
}
function iwPartSup(idx){
  var P=window.발주상품검색,a=uniq(idx.map(function(i){return String(P.part(PS.data,i).공급처||'').trim();})).filter(Boolean);
  return {sup:a.length===1?a[0]:'',clue:a.length?'공급처 '+a.join(' / '):''};
}
function iwNeeds(k,L,rows){
  var needs=guideBom(k,L).filter(function(n){return n.step==='items'||n.step==='classes';}),seen={};
  rows.forEach(function(r){
    if(r.noFlow&&!seen['n'+r.code]){seen['n'+r.code]=1;
      needs.push({step:'itemflows',what:'품목별 공정흐름',name:r.code,st:'미등록',why:'공정을 가져올 흐름이 10단계에 없습니다',vals:{name:r.name,code:r.code,spec:r.spec,flow:(LISTS['dl-flows']||[]).indexOf(r.autoFlow)>=0&&!flowGapName(r.autoFlow)?r.autoFlow:''}});}
    if(r.gap&&!seen['g'+r.gap]){seen['g'+r.gap]=1;var g=flowGapName(r.gap);
      needs.push({step:'flows',what:'공정흐름',name:r.gap,st:g||'공정 없음',gap:1,fix:g==='공정 없음'?r.gap:'',why:flowGapSay(r.gap,g||'공정 없음'),vals:{}});}
    if(r.proc&&!r.wcs.length&&!iwOptions(r.proc).length&&!seen['w'+r.proc]){seen['w'+r.proc]=1;
      needs.push({step:'workcenters',what:'워크센터',name:r.proc+' 공정 업체',st:'미등록',why:'이 공정을 할 워크센터가 4 워크센터등록에 없습니다',vals:{}});}
  });
  return needs;
}
function iwPickFn(){
  var out=h('div',{class:'pslink','aria-live':'polite'}),last='',rows=[],vis=[],showSaved=false,kNow=null,wait=null,sig='',busy=false,outText='',outBad=false;
  var tb=h('tbody',{}),cnt=h('span',{class:'lab'}),msg=h('span',{class:'msg','aria-live':'polite'});
  var allBtn=h('button',{type:'button',class:'btn primary',on:{click:saveAll}});
  var seenTxt=h('span',{}),seenBtn=h('button',{type:'button',class:'btn small',on:{click:function(){showSaved=!showSaved;draw();}}});
  function had(r){return r.proc?iwHadOf(r.code,r.seq,r.proc):[];}
  function live(r){return had(r).filter(function(x){return x.status!=='오류';});}
  function gone(r){return !!r.proc&&!r.saved&&!r.wcs.length&&live(r).length>0;}
  function st(r){
    if(r.saved)return {label:'저장됨',cls:'완료'};
    if(!r.code)return {label:'품목 없음',cls:'오류',why:r.why,red:1};
    if(r.noFlow)return {label:'흐름 없음',cls:'오류',why:'10 품목별공정흐름유형등록이 없어 공정을 모릅니다 — 공정 없는 줄은 저장하지 않습니다',red:1};
    if(r.gap)return {label:flowGapName(r.gap)||'공정 없음',cls:'오류',why:flowGapSay(r.gap,flowGapName(r.gap)||'공정 없음'),red:1};
    if(!r.wcs.length){
      var a=had(r);
      if(a.length){var dead=a.every(function(x){return x.status==='오류';});return {label:dead?'오류':'저장됨',cls:dead?'오류':'완료',red:dead,why:a.map(function(x){return x.wc+' · '+(x.status||'대기');}).join(', ')+(dead?' — 아래 저장한 항목에서 처리하세요':'')};}
      if(!iwOptions(r.proc).length)return {label:'워크센터 없음',cls:'오류',why:'이 공정을 할 워크센터가 4 워크센터등록에 없습니다',wait:1,red:1};
      return {label:'워크센터 고르기',cls:'대기',wait:1};}
    var e=r.wcs.map(function(w){return iwWcErr(w,r.proc);}).filter(Boolean)[0];if(e)return {label:'워크센터 미등록',cls:'오류',why:e,bad:1};
    if(r.fail)return {label:'저장 실패',cls:'오류',why:r.fail,n:r.wcs.length};
    return {label:'저장 준비'+(r.wcs.length>1?' '+r.wcs.length+'곳':''),cls:'대기',n:r.wcs.length};
  }
  function drawSt(){
    var ready=0,wt=0;
    vis.forEach(function(r){var x=st(r);ready+=x.n||0;if(x.wait)wt++;r.chip.className='chip '+x.cls;r.chip.textContent=x.label;r.note.textContent=x.why||'';r.note.hidden=!x.why;r.note.className='ifwhy'+(x.red?' red':'');});
    cnt.textContent=vis.length+'줄 · 저장 준비 '+ready+'건'+(wt?' · 워크센터 안 고름 '+wt:'');
    allBtn.textContent='모두 저장 ('+ready+'건)';allBtn.disabled=!ready||busy;
  }
  function preset(r){if(r.mine||r.saved||!r.proc)return;r.wcs=r.auto&&!had(r).length?[r.auto]:[];}
  function topRank(r){return live(r).reduce(function(m,x){return Math.max(m,Number(x.rank)||1);},0);}
  function wcPick(r){   /* 업체 단추 — 저장된 곳은 잠금, 누른 순서가 우선순위 */
    var box=h('div',{class:'wcpicks',role:'group','aria-label':r.lab+' '+(r.proc||'')+' 워크센터'});
    function paint(){
      var sv=live(r),list=iwOptions(r.proc).slice();
      sv.forEach(function(x){var w=String(x.wc||'').trim();if(list.indexOf(w)<0)list.push(w);});
      box.replaceChildren.apply(box,list.map(function(w){
        var d=sv.filter(function(x){return String(x.wc||'').trim()===w;})[0],i=r.wcs.indexOf(w),on=!!d||i>=0;
        var num=d?(d.rank||1):i>=0?topRank(r)+i+1:0;
        return h('button',{type:'button',class:'btn small wcpick'+(on?' primary':''),disabled:!!d||r.saved||busy,'aria-pressed':on?'true':'false',title:num?'우선순위 '+num:'','aria-label':num?w+' 우선순위 '+num:w,
          on:{click:function(){var k=r.wcs.indexOf(w);if(k>=0)r.wcs.splice(k,1);else r.wcs.push(w);r.mine=true;r.fail='';paint();drawSt();}}},num?h('span',{class:'wcrank'},String(num)):'',w);}));   /* v63 숫자 = 우선순위, 빼면 뒤 번호가 당겨짐 */
    }
    paint();return box;
  }
  function draw(){
    var off=rows.filter(gone).length,all=!!off&&off===rows.length;
    if(!busy)vis=rows.filter(function(r){return showSaved||!gone(r);});
    seenTxt.textContent=all?'이 상품은 모두 저장되어 있습니다':off?'이미 저장 '+off+'건은 뺐습니다':'';
    seenBtn.textContent=showSaved?'저장된 줄 접기':'저장된 줄 보기';
    fn.seen.hidden=!off;fn.table.hidden=!vis.length;
    out.className='pslink'+(outBad?' bad':'');out.textContent=outText;out.hidden=!vis.length;
    tb.replaceChildren.apply(tb,vis.map(function(r){
      r.chip=h('span',{class:'chip'});r.note=h('small',{class:'ifwhy',hidden:true});
      var d=function(l,c,cls){return h('td',{'data-l':l,class:cls||null},c);};
      return h('tr',{class:!r.code||r.noFlow||r.gap?'unlinked':null},[d('구분',r.lab),d('품명',r.name||r.whyName||'','nm'),d('품번',r.code||'—'),d('순서',r.proc?String(r.seq):'—'),d('공정',r.proc||'—'),
        d('워크센터 · 상태',[r.proc?wcPick(r):'',r.chip,r.note]),d('원장 단서',r.clue||'—','ifled')]);
    }));
    drawSt();
  }
  function saveAll(){
    if(!db){msg.textContent='저장소에 연결되지 않아 저장할 수 없습니다.';msg.className='msg bad';return;}
    var todo=vis.filter(function(r){return st(r).n;}),s=BYKEY.itemwcs,done=0;
    if(!todo.length)return;
    busy=true;draw();msg.textContent='저장하는 중입니다.';msg.className='msg';
    freshCheck().then(function(old){
      if(old){busy=false;draw();msg.textContent=old;msg.className='msg bad';return;}
      todo.reduce(function(p,r){r.fail='';return r.wcs.slice().reduce(function(q,w){return q.then(function(){
        var doc=Object.assign(normVals(s,{name:r.name,code:r.code,spec:r.spec,rev:'00',seq:r.seq,proc:r.proc,wc:w,tunit:'분',time:1,rank:topRank(r)+1}),{status:'대기',agentNote:'',createdAt:new Date().toISOString(),route:routeOf(s)});
        return db.collection('erp_itemwcs').add(doc).then(function(){done++;r.wcs.splice(r.wcs.indexOf(w),1);if(!r.wcs.length)r.saved=true;if(data.itemwcs&&!iwDup(doc))data.itemwcs.push(doc);},function(e){r.fail=errText(e);});
      });},p);},Promise.resolve()).then(function(){
        var failed=rows.filter(function(r){return r.fail;}),left=vis.length-vis.filter(function(r){return r.saved||st(r).label==='저장됨';}).length-failed.length;
        var skip=left?' 저장 안 한 줄 '+left+'개는 상품을 다시 고르면 나옵니다.':'';
        busy=false;
        if(failed.length){
          rows=failed;draw();
          msg.textContent=done+'건 저장했습니다. '+failed.length+'줄은 저장하지 못했습니다 — 이유를 보고 다시 저장하세요.'+skip;msg.className='msg bad';
          var bar=document.querySelector('.topbar');window.scrollTo(0,fn.parts.getBoundingClientRect().top+window.scrollY-(bar?bar.offsetHeight:0)-12);
        }else{
          clearAll();
          out.className='pslink';out.textContent=done+'건 저장했습니다. 다음 상품을 고르세요.'+skip;
          fn.again();
        }
        renderList();renderNav();renderSum();
      });
    });
  }
  function clearAll(){last='';kNow=null;wait=null;rows=[];vis=[];showSaved=false;sig='';out.hidden=false;tb.replaceChildren();msg.textContent='';fn.parts.hidden=true;fn.guide.hidden=true;fn.guide.replaceChildren();}
  function ready(){return !!(PS.data&&data.items&&data.classes&&data.flows&&data.itemflows&&data.workcenters&&data.itemwcs&&data.boms&&data.materials);}
  function lineRows(line){   /* 품목 한 줄 → 공정 줄들 */
    if(!line.code)return [{lab:line.lab,name:'',code:'',spec:'',why:line.why,whyName:line.whyName,wcs:[]}];
    var I=iwSteps(line.code),a=[],base={lab:line.lab,name:line.name,code:line.code,spec:line.spec};
    I.steps.forEach(function(x){a.push(Object.assign({},base,{seq:x.seq,proc:x.proc,wcs:[]},iwClue(line,x.proc)));});
    I.gaps.forEach(function(n){a.push(Object.assign({},base,{gap:n,clue:line.clue,wcs:[]}));});
    if(!I.flows.length)a.push(Object.assign({},base,{noFlow:1,autoFlow:line.autoFlow,clue:line.clue,wcs:[]}));
    return a;
  }
  function build(k,keepMsg){
    var L=bomFromPick(k),pr=L.prod,bad=0,lines=[];
    var pa=ifAutoProd(k.rowIndexes).auto,psup=String(k.supplier||'').trim();
    lines.push(pr?{lab:'제품',name:pr.name,code:String(pr.code||'').trim(),spec:pr.spec||'',autoFlow:pa,sup:psup,clue:psup?'발주처 '+psup:''}:{lab:'제품',why:L.prodWhy,whyName:'T'+k.code});
    L.groups.forEach(function(g,i){
      var it=g.cands.length===1?g.cands[0]:null,lab='부속 '+(i+1),ps=iwPartSup(g.idx);
      if(it)lines.push(Object.assign({lab:lab,name:it.name,code:String(it.code||'').trim(),spec:it.spec||'',autoFlow:ifAutoPart(g.idx).auto},ps));
      else{bad++;lines.push({lab:lab,why:g.why,whyName:g.names.join('·')+' '+g.w+'×'+g.d});}
    });
    /* 공통부속은 한 상품 안에서도 한 번만 */
    var seen={},next=[],old={};
    rows.forEach(function(r){if(r.proc)old[r.code+'|'+r.seq+'|'+r.proc]=r;});
    lines.forEach(function(l){if(l.code){if(seen[l.code])return;seen[l.code]=1;}next=next.concat(lineRows(l));});
    next.forEach(function(r){var o=old[r.code+'|'+r.seq+'|'+r.proc];if(o){r.wcs=o.wcs;r.mine=o.mine;r.fail=o.fail;r.saved=o.saved;}});
    rows=next;rows.forEach(preset);
    sig=rows.filter(function(r){return r.code;}).map(function(r){return r.code+'|'+r.seq+'|'+r.proc+'|'+(r.gap||'')+'|'+(r.noFlow||'');}).join(',');
    outBad=!pr||bad>0;
    outText='고른 상품 「'+k.code+'」 → '+(pr?'제품 '+pr.code:'제품 못 이음')+' · 부속 '+L.groups.length+'줄 · 이음 '+(L.groups.length-bad)+(bad?' · 못 이음 '+bad:'')+' · 공정 줄 '+rows.filter(function(r){return r.proc;}).length+'. 저장 전에 확인하세요.';
    if(!keepMsg)msg.textContent='';fn.parts.hidden=false;draw();
    guideDraw(fn.guide,{from:'itemwcs',k:k,needs:vis.length?iwNeeds(k,L,rows):[]});
  }
  var fn=function(k){
    if(!k&&fn.opening)return;
    if(!k){last='';kNow=null;wait=null;rows=[];vis=[];showSaved=false;sig='';out.hidden=false;fn.parts.hidden=true;return;}
    var key=JSON.stringify([k.code,k.criteria,k.rowIndexes]);if(key===last)return;last=key;
    if(!form||cur!=='itemwcs')return;
    rows=[];showSaved=false;kNow=k;sig='';
    if(!ready()){wait=k;out.className='pslink';out.hidden=false;out.textContent='저장소 자료를 불러오는 중입니다.';return;}   /* 돌아와 다시 고를 때 자료가 늦게 온다 */
    wait=null;build(k);
  };
  fn.refresh=function(){
    if(wait&&ready()){var w=wait;wait=null;build(w);return;}
    if(!rows.length||!kNow)return;
    if(fn.parts.contains(document.activeElement)){drawSt();return;}
    if(busy){return;}
    var keep=sig;rows.forEach(preset);
    if(keep!==iwSig())build(kNow,true);else draw();   /* 공정이 바뀌었으면(6·8단계 저장·수정) 줄을 다시 편다 — 고른 값은 남김 */
  };
  function iwSig(){var a=[],seen={};
    rows.forEach(function(r){if(!r.code||seen[r.code])return;seen[r.code]=1;var I=iwSteps(r.code);I.steps.forEach(function(x){a.push(r.code+'|'+x.seq+'|'+x.proc+'||');});I.gaps.forEach(function(n){a.push(r.code+'|undefined|undefined|'+n+'|');});if(!I.flows.length)a.push(r.code+'|undefined|undefined||1');});
    return a.join(',');}
  fn.out=out;fn.guide=h('div',{class:'guide',hidden:true});
  fn.seen=h('div',{class:'ifseen',hidden:true},seenTxt,seenBtn);
  fn.table=h('div',{},
    h('div',{class:'sub',style:'margin-top:12px'},'제품별 공정별 워크센터 ',cnt),
    h('div',{class:'tw'},h('table',{},h('thead',{},h('tr',{},['구분','품명','품번','순서','공정','워크센터 · 상태','원장 단서'].map(function(t){return h('th',{},t);}))),tb)),
    h('div',{class:'row'},allBtn,msg));
  fn.parts=h('div',{class:'ifbox',hidden:true},fn.seen,fn.table);
  fn.title='제품 고르기 — 조혼가구 상품검색';
  return fn;
}
/* ---------- v65 5 자재 — 중간 공정 재공품 = 조혼가구 상품검색 → 제품 + 부속의 중간 공정 줄 → 모두 저장 ----------
   사장님 결정 「공정별 재고가 정확해야 합니다」. 11-05 T-al-p01 시험: 재공품 자재등록 → 500299 공정품 + 우선순위 1 워크센터 → 500865 나머지 업체(화면별-요령.md 「재공품 1건 시험」).
   중간 공정 = 8단계 흐름에서 맨 끝 공정을 뺀 것(공정 1개 품목은 없음). 품번 = 제품번호_공정순서 · 품명 = 부속 이름_공정명 · 나머지 칸 = WIP(시험 건 값). 줄을 고치는 칸은 없다.
   wipOf·wipSeq·wipProc = 입력 작업자가 500299 공정품을 잇는 열쇠. 10단계 문서(이미 대기 85건)는 건드리지 않고, 찾는 쪽은 품번 하나(wipHad)로 — 시험 건처럼 wip 칸 없는 문서·영림원에서 불러온 문서도 잡힌다.
   공통부속은 한 상품 안에서 한 번만, 저장된 줄은 표에서 빼고 건수만(v54), 저장 뒤 비우고 다음 상품(v52). 소요자재의 앞 공정 재공품 줄은 9단계가 만든다(v77 imWipPlan). */
var WIP={asset:'재공품',state:'사용',io:'내자',imp:'A등급',unit:'EA',small:'T재공품 > T재공품 > T재공품'};
function wipPart(n){   /* 「T알렉스 이동선반 761x370 화이트」 → 「T이동선반 761x370」(시험 건 꼴). 이 꼴이 아니면 품목명 그대로 */
  var t=String(n==null?'':n).trim().split(/\s+/),i=-1;
  t.forEach(function(x,j){if(/^\d+[x×*]\d+$/i.test(x))i=j;});
  return i>=2?'T'+t.slice(1,i+1).join(' '):t.join(' ');
}
function wipCode(code,seq){return code+'_'+seq;}
function wipHad(code,seq){var c=wipCode(code,seq);return (data.materials||[]).filter(function(r){return String(r.code||'').trim()===c;});}
function wipSteps(code){   /* 그 품목의 중간 공정 — 흐름이 여럿이면 어느 흐름에서든 끝이 아닌 공정 */
  var I=iwSteps(code),seen={},steps=[];
  I.flows.forEach(function(n){
    var ok=flowDocs(n).filter(function(r){return !flowGap(r);})[0];if(!ok)return;
    (ok.rows||[]).filter(function(x){return x&&!isEmpty(x.proc);}).forEach(function(x,i,a){
      if(i===a.length-1)return;
      var o={seq:x.seq||i+1,proc:String(x.proc).trim()},k=o.seq+'|'+o.proc;if(!seen[k]){seen[k]=1;steps.push(o);}});
  });
  return {flows:I.flows,steps:steps,gaps:I.gaps};
}
function wipPickFn(){
  var out=h('div',{class:'pslink','aria-live':'polite'}),last='',rows=[],vis=[],showSaved=false,kNow=null,wait=null,sig='',busy=false,outText='',outBad=false;
  var tb=h('tbody',{}),cnt=h('span',{class:'lab'}),msg=h('span',{class:'msg','aria-live':'polite'});
  var allBtn=h('button',{type:'button',class:'btn primary',on:{click:saveAll}});
  var seenTxt=h('span',{}),seenBtn=h('button',{type:'button',class:'btn small',on:{click:function(){showSaved=!showSaved;draw();}}});
  function had(r){return r.proc?wipHad(r.code,r.seq):[];}
  function gone(r){return !!r.proc&&!r.saved&&had(r).some(function(x){return x.status!=='오류';});}
  function st(r){
    if(r.saved)return {label:'저장됨',cls:'완료'};
    if(!r.code)return {label:'품목 없음',cls:'오류',why:r.why,red:1};
    if(r.noFlow)return {label:'흐름 없음',cls:'오류',why:'10 품목별공정흐름유형등록이 없어 중간 공정을 모릅니다',red:1};
    if(r.gap)return {label:flowGapName(r.gap)||'공정 없음',cls:'오류',why:flowGapSay(r.gap,flowGapName(r.gap)||'공정 없음'),red:1};
    var a=had(r);
    if(a.length&&gone(r))return {label:'저장됨',cls:'완료',why:a.filter(function(x){return x.status!=='오류';}).map(function(x){return x.status||'대기';}).join(', ')};
    if((data.items||[]).some(function(x){return String(x.code||'').trim()===r.wip&&x.status!=='오류';}))return {label:'품번 겹침',cls:'오류',why:'6 품목등록에 같은 품번이 있습니다',red:1};
    if(clsFind('자재',WIP.small).length!==1)return {label:'분류 없음',cls:'오류',why:'5 품목대중소분류정의에 자재 '+WIP.small+' 이(가) 없습니다',red:1};
    if(r.fail)return {label:'저장 실패',cls:'오류',why:r.fail,n:1};
    return {label:'저장 준비',cls:'대기',n:1,why:a.length?'앞 기록은 오류입니다 — 다시 쌓습니다':''};
  }
  function drawSt(){
    var ready=0;
    vis.forEach(function(r){var x=st(r);ready+=x.n||0;r.chip.className='chip '+x.cls;r.chip.textContent=x.label;r.note.textContent=x.why||'';r.note.hidden=!x.why;r.note.className='ifwhy'+(x.red?' red':'');});
    cnt.textContent=vis.length+'줄 · 저장 준비 '+ready+'건';
    allBtn.textContent='모두 저장 ('+ready+'건)';allBtn.disabled=!ready||busy;
  }
  function draw(){
    var off=rows.filter(gone).length,all=!!off&&off===rows.length;
    if(!busy)vis=rows.filter(function(r){return showSaved||!gone(r);});
    seenTxt.textContent=all?'이 상품은 재공품이 모두 저장되어 있습니다':off?'이미 저장 '+off+'건은 뺐습니다':'';
    seenBtn.textContent=showSaved?'저장된 줄 접기':'저장된 줄 보기';
    fn.seen.hidden=!off;fn.table.hidden=!vis.length;
    out.className='pslink'+(outBad?' bad':'');out.textContent=outText;
    tb.replaceChildren.apply(tb,vis.map(function(r){
      r.chip=h('span',{class:'chip'});r.note=h('small',{class:'ifwhy',hidden:true});
      var d=function(l,c,cls){return h('td',{'data-l':l,class:cls||null},c);};
      return h('tr',{class:!r.code||r.noFlow||r.gap?'unlinked':null},[d('구분',r.lab),d('부속',r.pname||r.whyName||'','nm'),d('순서',r.proc?String(r.seq):'—'),d('공정',r.proc||'—'),
        d('자재명',r.wname||'—','nm'),d('자재번호',r.wip||'—'),d('상태',[r.chip,r.note])]);
    }));
    drawSt();
  }
  function saveAll(){
    if(!db){msg.textContent='저장소에 연결되지 않아 저장할 수 없습니다.';msg.className='msg bad';return;}
    var todo=vis.filter(function(r){return st(r).n;}),s=BYKEY.materials,done=0;
    if(!todo.length)return;
    busy=true;draw();msg.textContent='저장하는 중입니다.';msg.className='msg';
    freshCheck().then(function(old){
      if(old){busy=false;draw();msg.textContent=old;msg.className='msg bad';return;}
      todo.reduce(function(p,r){return p.then(function(){
        r.fail='';
        var doc=Object.assign(normVals(s,Object.assign({name:r.wname,code:r.wip,spec:'',eng:''},WIP)),{wipOf:r.code,wipSeq:r.seq,wipProc:r.proc,status:'대기',agentNote:'',createdAt:new Date().toISOString(),route:routeOf(s)});
        return db.collection('erp_materials').add(doc).then(function(){done++;r.saved=true;if(data.materials&&!wipHad(r.code,r.seq).some(function(x){return x.status!=='오류';}))data.materials.push(doc);},function(e){r.fail=errText(e);});
      });},Promise.resolve()).then(function(){
        var failed=rows.filter(function(r){return r.fail;});
        busy=false;
        if(failed.length){
          rows=failed;draw();
          msg.textContent=done+'건 저장했습니다. '+failed.length+'줄은 저장하지 못했습니다 — 이유를 보고 다시 저장하세요.';msg.className='msg bad';
          var bar=document.querySelector('.topbar');window.scrollTo(0,fn.parts.getBoundingClientRect().top+window.scrollY-(bar?bar.offsetHeight:0)-12);
        }else{
          clearAll();
          out.className='pslink';out.textContent=done+'건 저장했습니다. 다음 상품을 고르세요.';
          fn.again();
        }
        renderList();renderNav();renderSum();
      });
    });
  }
  function clearAll(){last='';kNow=null;wait=null;rows=[];vis=[];showSaved=false;sig='';tb.replaceChildren();msg.textContent='';outText='';fn.parts.hidden=true;fn.guide.hidden=true;fn.guide.replaceChildren();}
  function ready(){return !!(PS.data&&data.items&&data.classes&&data.flows&&data.itemflows&&data.boms&&data.materials);}
  function lineRows(line){   /* 품목 한 줄 → 중간 공정 줄들 */
    if(!line.code)return [{lab:line.lab,why:line.why,whyName:line.whyName,wcs:[]}];
    var I=wipSteps(line.code),a=[],base={lab:line.lab,pname:line.name,name:line.name,code:line.code,spec:line.spec,wcs:[]},part=wipPart(line.name);
    I.steps.forEach(function(x){a.push(Object.assign({},base,{seq:x.seq,proc:x.proc,wip:wipCode(line.code,x.seq),wname:part+'_'+x.proc}));});
    I.gaps.forEach(function(n){a.push(Object.assign({},base,{gap:n}));});
    if(!I.flows.length)a.push(Object.assign({},base,{noFlow:1,autoFlow:line.autoFlow}));
    return a;
  }
  function wipSig(){return rows.filter(function(r){return r.code;}).map(function(r){return r.code+'|'+r.seq+'|'+r.proc+'|'+(r.gap||'')+'|'+(r.noFlow||'');}).join(',');}
  function build(k,keepMsg){
    var L=bomFromPick(k),pr=L.prod,bad=0,lines=[],pa=ifAutoProd(k.rowIndexes).auto;
    lines.push(pr?{lab:'제품',name:pr.name,code:String(pr.code||'').trim(),spec:pr.spec||'',autoFlow:pa}:{lab:'제품',why:L.prodWhy,whyName:'T'+k.code});
    L.groups.forEach(function(g,i){
      var it=g.cands.length===1?g.cands[0]:null,lab='부속 '+(i+1);
      if(it)lines.push({lab:lab,name:it.name,code:String(it.code||'').trim(),spec:it.spec||'',autoFlow:ifAutoPart(g.idx).auto});
      else{bad++;lines.push({lab:lab,why:g.why,whyName:g.names.join('·')+' '+g.w+'×'+g.d});}
    });
    var seen={},next=[],old={};
    rows.forEach(function(r){if(r.proc)old[r.wip]=r;});
    lines.forEach(function(l){if(l.code){if(seen[l.code])return;seen[l.code]=1;}next=next.concat(lineRows(l));});
    next.forEach(function(r){var o=old[r.wip];if(o){r.fail=o.fail;r.saved=o.saved;}});
    rows=next;sig=wipSig();
    var n=rows.filter(function(r){return r.proc;}).length;
    outBad=!pr||bad>0;
    outText='고른 상품 「'+k.code+'」 → '+(pr?'제품 '+pr.code:'제품 못 이음')+' · 부속 '+L.groups.length+'줄 · 이음 '+(L.groups.length-bad)+(bad?' · 못 이음 '+bad:'')+' · 중간 공정 '+n+'줄.'+(rows.some(function(r){return !gone(r);})?' 저장 전에 확인하세요.':'');
    if(!keepMsg)msg.textContent='';fn.parts.hidden=false;draw();
    guideDraw(fn.guide,{from:'materials',k:k,needs:vis.length?iwNeeds(k,L,rows).filter(function(n){return n.step!=='workcenters';}):[]});
  }
  var fn=function(k){
    if(!k&&fn.opening)return;
    if(!k){if(kNow){outText='';out.textContent='';}last='';kNow=null;wait=null;rows=[];vis=[];showSaved=false;sig='';fn.parts.hidden=true;return;}   /* 저장 뒤 검색을 비울 때는 kNow 가 이미 없다 — 「N건 저장」 글은 남긴다 */
    var key=JSON.stringify([k.code,k.criteria,k.rowIndexes]);if(key===last)return;last=key;
    if(!form||cur!=='materials')return;
    rows=[];showSaved=false;kNow=k;sig='';
    if(!ready()){wait=k;outBad=false;outText='저장소 자료를 불러오는 중입니다.';out.className='pslink';out.textContent=outText;return;}
    wait=null;build(k);
  };
  fn.refresh=function(){
    if(wait&&ready()){var w=wait;wait=null;build(w);return;}
    if(!rows.length||!kNow||busy)return;
    var a=rows.filter(function(r){return r.code;}).map(function(r){return r.code;}),same=uniq(a).map(function(c){var I=wipSteps(c);return I.steps.map(function(x){return c+'|'+x.seq+'|'+x.proc+'||';}).concat(I.gaps.map(function(n){return c+'|undefined|undefined|'+n+'|';}),I.flows.length?[]:[c+'|undefined|undefined||1']).join(',');}).filter(Boolean).join(',');
    if(same!==sig)build(kNow,true);else draw();
  };
  fn.out=out;fn.guide=h('div',{class:'guide',hidden:true});
  fn.seen=h('div',{class:'ifseen',hidden:true},seenTxt,seenBtn);
  fn.table=h('div',{},
    h('div',{class:'sub',style:'margin-top:12px'},'중간 공정 재공품 ',cnt),
    h('div',{class:'tw'},h('table',{},h('thead',{},h('tr',{},['구분','부속','순서','공정','자재명','자재번호','상태'].map(function(t){return h('th',{},t);}))),tb)),
    h('div',{class:'row'},allBtn,msg));
  fn.parts=h('div',{class:'ifbox',hidden:true},fn.seen,fn.table);
  fn.title='중간 공정 재공품 — 조혼가구 상품검색';
  return fn;
}
/* ---------- v67 T재단 자동 단가 = 두께별 재단비 ÷ 원장 한 장당 수량(부속 BOM 원장 줄 소요량 1/n 의 n), v70 원 단위 반올림 ----------
   사장님 11-05: 소요된 원장 한 장당 재단비를 책정한다 · 원장 두께 18T 2200원, 2.7T 500원(부가세 별도). 두께 = BOM 원장 줄 하위품명의 「18T」 꼴.
   CUT_FEE = 처음 값. 고친 금액은 새로고침 전까지만 남는다(폼에 설정 저장소가 없다 — 값이 바뀌면 여기를 고친다). 못 정하면 {why} → 빈칸 + 까닭. */
var CUT_FEE={'18':2200,'2.7':500};
function conThick(n){
  var a=uniq((String(n==null?'':n).match(/\d+(?:\.\d+)?\s*T(?![A-Za-z가-힣0-9])/gi)||[]).map(function(x){return String(parseFloat(x));}));
  return a.length===1?a[0]:'';
}
function conCut(c){
  if(!/^T?재단$/.test(c.proc))return null;
  var ds=(data.boms||[]).filter(function(d){return d.status!=='오류'&&String(d.pcode||'').trim()===c.code;});
  var d=ds.filter(function(x){return verPad(String(x.pver==null?'':x.pver).trim())===c.rev;})[0]||(ds.length===1?ds[0]:null);
  if(!d)return {why:'9 BOM등록업로드가 없어 원장 한 장당 수량을 모릅니다'};
  var st=(d.rows||[]).filter(function(x){var cc=String(x.ccode||'').trim();return String(x.proc||'').trim()===c.proc&&(data.materials||[]).some(function(m){return String(m.code||'').trim()===cc&&m.status!=='오류'&&m.asset==='원자재';});});
  if(st.length!==1)return {why:st.length?'BOM 에 '+c.proc+' 원장 줄이 '+st.length+'개입니다':'BOM 에 '+c.proc+' 원장 줄이 없습니다'};
  var x=st[0],qn=Number(x.qn),qd=Number(x.qd),nm=String(x.cname||'').trim();
  if(qn!==1||!(qd>0)||qd%1)return {why:'원장 소요량이 1/n 꼴이 아닙니다('+x.qn+'/'+x.qd+')'};
  var t=conThick(nm);if(!t)return {why:'원장 「'+nm+'」 에서 두께를 못 읽었습니다'};
  var fee=Number(CUT_FEE[t]);
  if(!(t in CUT_FEE))return {why:t+'T 재단비 칸이 없습니다'};
  if(!(fee>0))return {why:t+'T 재단비를 넣으세요'};
  return {t:t,fee:fee,n:qd,raw:Math.round(fee/qd*100)/100,price:Math.round(Math.round(fee/qd*1e6)/1e6)};   /* v70 사장님 「그럼 반올림으로 할까요?」 = 소수 첫째 자리에서 반올림한 원 단위(v68 10원 · v69 올림은 없앰). 먼저 6자리로 맞춰 .5 의 계산 오차를 막는다 */
}
/* ---------- v71 T엣지 자동 단가 = 500원/M × 그 부속 BOM 의 T엣지 필름 줄 소요량(M, 7단계에 저장된 값 그대로 — 다시 계산하지 않는다), v72 사용량 반올림 ----------
   사장님 11-05: 「엣지 사용량(소숫점 셋째자리에서 반올림값) 곱하기 500원 /미터당」. 사용량 M 을 먼저 소수 둘째 자리까지 반올림(6자리로 맞춘 뒤 정수 계산)하고 원/M 을 곱한다. 금액은 다시 반올림하지 않는다(부동소수 찌꺼기만 없앰).
   EDGE_FEE = 처음 값. 고친 금액은 새로고침 전까지만 남는다(CUT_FEE 와 같음). 못 정하면 {why} → 빈칸 + 까닭. */
var EDGE_FEE=500;
function conEdge(c){
  if(c.proc!==EDGE_PROC)return null;
  var ds=(data.boms||[]).filter(function(d){return d.status!=='오류'&&String(d.pcode||'').trim()===c.code;});
  var d=ds.filter(function(x){return verPad(String(x.pver==null?'':x.pver).trim())===c.rev;})[0]||(ds.length===1?ds[0]:null);
  if(!d)return {why:'9 BOM등록업로드가 없어 엣지 사용량을 모릅니다'};
  var st=(d.rows||[]).filter(function(x){var cc=String(x.ccode||'').trim();return String(x.proc||'').trim()===EDGE_PROC&&(data.materials||[]).some(function(m){return String(m.code||'').trim()===cc&&m.status!=='오류'&&edgeIsFilm(m);});});
  if(st.length!==1)return {why:st.length?'BOM 에 '+EDGE_PROC+' 필름 줄이 '+st.length+'개입니다':'BOM 에 '+EDGE_PROC+' 필름 줄이 없습니다'};
  var qn=Number(st[0].qn),qd=Number(st[0].qd),m=qn/qd;
  if(!(qn>0)||!(qd>0)||!isFinite(m))return {why:'엣지 사용량을 못 읽었습니다('+st[0].qn+'/'+st[0].qd+')'};
  var fee=Number(EDGE_FEE);
  if(!(fee>0))return {why:'엣지 단가(원/M)를 넣으세요'};
  var c100=Math.floor((Math.round(m*1e6)+5000)/10000);   /* 반올림한 M × 100 */
  return {edge:1,n:1,fee:fee,m:(c100/100).toFixed(2),price:Math.round(fee*c100/100*1e6)/1e6};
}
/* ---------- v66 11 외주계약 = 업체 고르기 → 그 업체 10단계 줄 → 줄마다 외주단가 → 모두 저장 ----------
   사장님 목표: 업체를 고르면 줄이 채워지고 단가만 넣는다. 영림원 사실 = 화면별-요령.md 「외주계약 1건 시험」.
   줄 = erp_itemwcs(오류 뺌). 적용시작일은 표 위 한 칸, 처음 값은 오늘. 문서 = 「모두 저장」 한 번 = 업체 + 단가 넣은 줄들(rows 는 옛 꼴 그대로, seq = 공정차수 · pseq = 공정순서를 더함).
   단가 빈 줄은 안 쌓는다. 저장된 줄은 빼고 건수만(v54), 저장 뒤 비우고 다음 업체(v52). 단가는 0 보다 크고 소수 4자리까지(v67, 0 저장·소수 자리는 영림원 확인 전). */
function conKey(c){return [c.wc,c.code,c.rev,c.seq,c.proc].join('|');}
function conLines(wc){   /* 10단계 줄 — 품번·공정순서 차례로 */
  var seen={},a=[];
  (data.itemwcs||[]).forEach(function(x){
    if(x.status==='오류')return;var w=String(x.wc||'').trim();if(!w||(wc&&w!==wc))return;
    var c={wc:w,code:String(x.code||'').trim(),name:x.name||'',rev:verPad(String(x.rev==null?'':x.rev).trim())||'00',seq:x.seq,proc:String(x.proc||'').trim()},k=conKey(c);
    if(!seen[k]){seen[k]=1;a.push(c);}
  });
  return a.sort(function(p,q){return p.code<q.code?-1:p.code>q.code?1:(Number(p.seq)||0)-(Number(q.seq)||0);});
}
function conRowOf(d,c){return (d.rows||[]).filter(function(x){return String(x.pcode||'').trim()===c.code&&String(x.proc||'').trim()===c.proc&&verPad(String(x.seq==null?'':x.seq).trim())===c.rev&&(isEmpty(x.pseq)||String(x.pseq)===String(c.seq));})[0];}
function conHad(c){return (data.contracts||[]).filter(function(d){return d.status!=='오류'&&String(d.vendor||'').trim()===c.wc&&!!conRowOf(d,c);});}
function conWip(c){   /* 재공품 공정이면 {mid:1, doc} */
  if(!wipSteps(c.code).steps.some(function(x){return String(x.seq)===String(c.seq)&&x.proc===c.proc;}))return {};
  return {mid:1,doc:wipHad(c.code,c.seq).filter(function(x){return x.status!=='오류';})[0]};
}
function conLineKey(c){return [c.code,c.rev,c.seq,c.proc].join('|');}   /* v73 같은 줄 = 업체만 다름 */
function conToday(){var d=new Date();return d.getFullYear()+'-'+('0'+(d.getMonth()+1)).slice(-2)+'-'+('0'+d.getDate()).slice(-2);}
function conPickFn(){
  var who=h('div',{class:'wcpicks',role:'group','aria-label':'외주거래처'}),out=h('div',{class:'pslink','aria-live':'polite'});
  var dateIn=h('input',{type:'date',id:'con-from',value:conToday(),on:{input:function(){drawSt();},change:function(){drawSt();}}});
  var tb=h('tbody',{}),cnt=h('span',{class:'lab'}),msg=h('span',{class:'msg','aria-live':'polite'});
  var allBtn=h('button',{type:'button',class:'btn primary',on:{click:saveAll}});
  var seenTxt=h('span',{}),seenBtn=h('button',{type:'button',class:'btn small',on:{click:function(){showSaved=!showSaved;draw();}}});
  var planEl=h('p',{class:'hint',hidden:true,'aria-live':'polite'});
  var vendor='',rows=[],vis=[],showSaved=false,busy=false,mem={},link={};   /* v73 link = 받는 업체 줄 conKey → 단가를 주는 줄 conKey. 처음엔 비어 있다 */
  function ready(){return !!(data.itemwcs&&data.contracts&&data.materials&&data.flows&&data.itemflows);}
  function gone(r){return conHad(r).length>0;}
  function mine(r){return Object.prototype.hasOwnProperty.call(mem,conKey(r));}   /* 손으로 고친 줄 — 지운 칸도 사람 뜻(빈 줄은 안 쌓음) */
  function pw(r){return r.cut||r.edge;}   /* 자동 단가 결과 — 재단이면 cut, T엣지면 edge */
  function calcText(r){var c=pw(r);if(!c||!c.n)return '';return mine(r)?'손으로 고침 · 자동 값 '+c.price:c.edge?'T엣지 '+c.fee+'원/M × '+c.m+'M = '+c.price:c.t+'T '+c.fee+' ÷ '+c.n+' = '+c.raw+' → '+c.price;}
  function auto(r){r.cut=conCut(r);r.edge=conEdge(r);if(!mine(r))r.price=pw(r)&&pw(r).n?String(pw(r).price):'';}
  function st(r){
    var a=conHad(r);
    if(a.length)return {label:guideSt(a)==='등록됨'?'완료':'저장됨',cls:guideSt(a)==='등록됨'?'완료':'대기',saved:1};
    var f=link[conKey(r)];if(f)return {label:'동일 단가',cls:'대기',why:f.split('|')[0]+' 표에서 함께 저장합니다. 고르기도 그 표에서 풉니다',same:1};
    if(r.w.mid&&!r.w.doc)return {label:'재공품 없음',cls:'오류',why:'7 자재등록에 재공품 '+wipCode(r.code,r.seq)+' 이(가) 없습니다',red:1};
    var t=String(r.price).trim();
    if(!t)return {label:'단가 넣기',cls:'대기',wait:1,why:pw(r)&&pw(r).why&&!mine(r)?pw(r).why:'',red:!!(pw(r)&&pw(r).why&&!mine(r))};
    if(!/^\d+(\.\d{1,4})?$/.test(t)||!(Number(t)>0))return {label:'단가 확인',cls:'오류',why:'0보다 크고 소수 4자리까지입니다',red:1};
    if(!dateIn.value)return {label:'적용시작일 없음',cls:'오류',red:1};
    return {label:'저장 준비',cls:'대기',n:1};
  }
  function drawSt(){
    var ready=0,wt=0;
    vis.forEach(function(r){var x=st(r);ready+=x.n||0;if(x.wait)wt++;r.chip.className='chip '+x.cls;r.chip.textContent=x.label;r.note.textContent=x.why||'';r.note.hidden=!x.why;r.note.className='ifwhy'+(x.red?' red':'');if(r.calcEl)r.calcEl.textContent=calcText(r);});
    cnt.textContent=vis.length+'줄 · 저장 준비 '+ready+'줄'+(wt?' · 단가 안 넣음 '+wt:'');
    var P=plan(),n=P.reduce(function(x,g){return x+g.items.length;},0);
    planEl.textContent=P.length>1?'저장 대상: '+P.map(function(g){return g.wc+' '+g.items.length+'줄';}).join(' · ')+' · 문서 '+P.length+'건':'';planEl.hidden=P.length<2;
    allBtn.textContent='모두 저장 ('+n+'줄)';allBtn.disabled=!n||busy;
  }
  /* ---------- v73 사장님 「공정별단가 입력시 같은부속에서 거래처 겹치는게 있다면 각부속 단가입력부위에 동일단가 유지되는 거래처들 선택 하게 해서 동일단가가 적용되도록 해줘」 ----------
     같은 줄(품번·공정차수·공정순서·공정)을 맡는 다른 업체를 그 줄 단가 칸에서 고른다. 고른 업체는 값을 따로 안 갖고 저장 때 이 줄 단가를 받는다(바꾸면 같이 바뀜, 풀면 빠짐).
     이미 저장된 업체는 못 고른다. 받는 업체가 또 주거나 주는 업체가 또 받으면(사슬) 못 고른다. 문서는 업체마다 따로, 받는 업체 먼저 쌓는다 — 실패하면 주는 줄이 표에 남아 다시 저장된다. */
  function linkPrune(){
    var byKey={};conLines().forEach(function(c){byKey[conKey(c)]=c;});
    Object.keys(link).forEach(function(k){var a=byKey[k],b=byKey[link[k]];if(!a||!b||conHad(a).length||conHad(b).length)delete link[k];});
  }
  function targets(r,all){var me=conKey(r);return (all||conLines()).filter(function(c){return link[conKey(c)]===me&&!conHad(c).length;});}
  function plan(){   /* 업체별 저장 묶음 — 다른 업체 먼저, 지금 업체 끝 */
    var all=conLines(),by={},own=[];
    vis.forEach(function(r){
      if(!st(r).n)return;own.push({c:r,src:r});
      targets(r,all).forEach(function(c){(by[c.wc]=by[c.wc]||[]).push({c:c,src:r});});
    });
    var P=Object.keys(by).sort().map(function(w){return {wc:w,items:by[w]};});
    return own.length?P.concat([{wc:vendor,items:own}]):P;
  }
  function sameBox(r){   /* 겹치는 업체가 없으면 아무것도 안 보임 */
    var me=conKey(r),lk=conLineKey(r),ps=conLines().filter(function(c){return c.wc!==r.wc&&conLineKey(c)===lk;});
    if(!ps.length)return '';
    var gives={};Object.keys(link).forEach(function(k){gives[link[k]]=1;});
    return h('div',{class:'consame'},h('small',{class:'ifwhy'},'동일 단가 업체'),h('div',{class:'wcpicks',role:'group','aria-label':r.name+' '+r.proc+' 동일 단가 업체'},ps.map(function(c){
      var k=conKey(c),on=link[k]===me,why=conHad(c).length?'저장됨':(link[k]&&!on)?link[k].split('|')[0]+' 단가':gives[k]?'기준 단가':'';
      return h('button',{type:'button',class:'btn small wcpick'+(on?' primary':''),'aria-pressed':on?'true':'false',disabled:!!why||busy,title:why,on:{click:function(){if(on)delete link[k];else link[k]=me;msg.textContent='';draw();}}},c.wc+(why?' · '+why:''));
    })));
  }
  function drawWho(){
    var a=conLines(),names=uniq(a.map(function(c){return c.wc;}));
    who.replaceChildren.apply(who,names.map(function(w){
      var left=a.filter(function(c){return c.wc===w&&!conHad(c).length;}).length,on=w===vendor;
      return h('button',{type:'button',class:'btn small wcpick'+(on?' primary':''),'aria-pressed':on?'true':'false',disabled:busy,on:{click:function(){pick(w);}}},w,h('span',{class:'wcrank'},String(left)));
    }));
    fn.none.hidden=!!names.length;
  }
  function draw(){
    var off=rows.filter(gone).length,all=!!off&&off===rows.length;
    if(!busy)vis=rows.filter(function(r){return showSaved||!gone(r);});
    seenTxt.textContent=all?'이 업체는 모두 저장되어 있습니다':off?'이미 저장 '+off+'줄은 뺐습니다':'';
    seenBtn.textContent=showSaved?'저장된 줄 접기':'저장된 줄 보기';
    fn.seen.hidden=!off;fn.table.hidden=!vis.length;fn.date.hidden=!vendor;if(!vendor){fn.fees.hidden=true;fn.efee.hidden=true;}
    tb.replaceChildren.apply(tb,vis.map(function(r){
      r.chip=h('span',{class:'chip'});r.note=h('small',{class:'ifwhy',hidden:true});
      var d=function(l,c,cls){return h('td',{'data-l':l,class:cls||null},c);},a=conHad(r),row=a.length?conRowOf(a[0],r):null,f=!row&&link[conKey(r)];
      var inp=row?String(row.price==null?'':row.price):f?(linePrice(f)||'—'):h('input',{type:'number',class:'cprice',min:'0',step:'any',inputmode:'decimal','aria-label':r.name+' '+r.proc+' 외주단가',value:r.price,disabled:busy,on:{input:function(e){r.price=e.target.value;mem[conKey(r)]=r.price;msg.textContent='';drawSt();}}});
      r.calcEl=row||f?null:h('small',{class:'ifwhy'});
      return h('tr',{},[d('제품명',r.name,'nm'),d('품번',r.code),d('공정차수',r.rev),d('공정',r.proc),d('공정품',r.w.mid?(r.w.doc?r.w.doc.name+' · '+r.w.doc.code:'—'):'—','nm'),d('외주단가',[inp,r.calcEl||(row&&row.calc?h('small',{class:'ifwhy'},row.calc):''),row||f?'':sameBox(r)]),d('상태',[r.chip,r.note])]);
    }));
    drawSt();
  }
  function linePrice(k){   /* 받는 업체 표에서 보이는, 주는 줄의 지금 단가 */
    if(Object.prototype.hasOwnProperty.call(mem,k))return String(mem[k]);
    var c=conLines().filter(function(x){return conKey(x)===k;})[0],p=c&&(conCut(c)||conEdge(c));
    return p&&p.n?String(p.price):'';
  }
  function build(){
    linkPrune();
    rows=vendor?conLines(vendor).map(function(c){return Object.assign(c,{price:mem[conKey(c)]||'',w:conWip(c)});}):[];
    rows.forEach(auto);fn.fees.hidden=!rows.some(function(r){return r.cut;});fn.efee.hidden=!rows.some(function(r){return r.edge;});
    fn.parts.hidden=!vendor;draw();
  }
  function pick(w){vendor=w===vendor?'':w;showSaved=false;msg.textContent='';out.textContent='';build();drawWho();}
  function saveAll(){
    if(!db){msg.textContent='저장소에 연결되지 않아 저장할 수 없습니다.';msg.className='msg bad';return;}
    var s=BYKEY.contracts,left=vis.filter(function(r){return st(r).wait;}).length,from=dateIn.value,done=[];
    if(!plan().length)return;
    busy=true;draw();drawWho();msg.textContent='저장하는 중입니다.';msg.className='msg';
    function rowOf(x){var r=x.src,w=conWip(x.c).doc;
      var o={prod:x.c.name,pcode:x.c.code,seq:x.c.rev,pseq:x.c.seq,proc:x.c.proc,oname:w?w.name:x.c.name,ocode:w?w.code:x.c.code,unit:'',cur:'KRW',basis:'수량',vat:false,price:Number(r.price),from:from};
      if(r.cut&&r.cut.n&&!mine(r))o.calc=r.cut.t+'T '+r.cut.fee+'÷'+r.cut.n+'='+r.cut.raw+'→'+r.cut.price;
      if(r.edge&&r.edge.n&&!mine(r))o.calc='T엣지 '+r.edge.fee+'원/M×'+r.edge.m+'M='+r.edge.price;
      return o;}
    function one(g){   /* 업체 하나 = 문서 하나. 저장 직전에 다시 보고 그 사이 저장된 줄은 뺀다 */
      var items=g.items.filter(function(x){return !conHad(x.c).length;});
      if(!items.length)return Promise.resolve();
      var doc=Object.assign(normVals(s,{unit:'본사',vendor:g.wc,rows:items.map(rowOf)}),{status:'대기',agentNote:'',createdAt:new Date().toISOString(),route:routeOf(s)});
      return db.collection('erp_contracts').add(doc).then(function(){
        items.forEach(function(x){var k=conKey(x.c);delete mem[k];delete link[k];});
        if(data.contracts&&!conHad(items[0].c).length)data.contracts.push(doc);
        done.push({wc:g.wc,n:items.length});
      });
    }
    function said(){return done.map(function(g){return g.wc+' '+g.n+'줄';}).join(' · ');}
    freshCheck().then(function(old){
      if(old){busy=false;draw();drawWho();msg.textContent=old;msg.className='msg bad';return;}
      return plan().reduce(function(p,g){return p.then(function(){return one(g);});},Promise.resolve()).then(function(){
        linkPrune();
        busy=false;vendor='';rows=[];vis=[];showSaved=false;msg.textContent='';build();drawWho();
        out.className='pslink';out.textContent=(done.length?said()+' 저장했습니다.':'그 사이 모두 저장되어 새로 저장한 줄이 없습니다.')+(left?' 단가를 안 넣은 '+left+'줄은 업체를 다시 고르면 나옵니다.':'')+' 다음 업체를 고르세요.';
        var bar=document.querySelector('.topbar');window.scrollTo(0,fn.box.getBoundingClientRect().top+window.scrollY-(bar?bar.offsetHeight:0)-12);
        renderList();renderNav();renderSum();
      },function(e){busy=false;draw();drawWho();msg.textContent=(done.length?said()+'은 저장했습니다. ':'')+'저장하지 못했습니다. '+errText(e);msg.className='msg bad';if(done.length){renderList();renderNav();renderSum();}});
    });
  }
  var fn={};
  fn.refresh=function(){
    if(!ready()){return;}
    if(busy)return;
    if(fn.parts.contains(document.activeElement)&&document.activeElement.tagName==='INPUT'){drawWho();drawSt();return;}
    if(vendor)build();drawWho();
  };
  fn.none=h('p',{class:'hint',hidden:true},'12 제품별공정별워크센터등록에 저장된 줄이 없습니다.');
  fn.date=h('div',{class:'condate',hidden:true},h('label',{for:'con-from'},'적용시작일 (모든 줄)'),dateIn);
  fn.fees=h('div',{class:'confees',hidden:true},Object.keys(CUT_FEE).sort(function(a,b){return b-a;}).map(function(t){var id='con-fee-'+t.replace('.','_');
    return h('div',{},h('label',{for:id},t+'T 재단비 (원장 한 장, 부가세 별도)'),h('input',{type:'number',id:id,min:'0',step:'any',inputmode:'decimal',value:String(CUT_FEE[t]),on:{input:function(e){CUT_FEE[t]=e.target.value;rows.forEach(auto);draw();}}}));}));
  fn.efee=h('div',{class:'confees',hidden:true},h('div',{},h('label',{for:'con-fee-edge'},'T엣지 단가 (원/M, 부가세 별도)'),h('input',{type:'number',id:'con-fee-edge',min:'0',step:'any',inputmode:'decimal',value:String(EDGE_FEE),on:{input:function(e){EDGE_FEE=e.target.value;rows.forEach(auto);draw();}}})));
  fn.seen=h('div',{class:'ifseen',hidden:true},seenTxt,seenBtn);
  fn.table=h('div',{},
    h('div',{class:'sub',style:'margin-top:12px'},'공정별 단가 ',cnt),
    h('div',{class:'tw'},h('table',{},h('thead',{},h('tr',{},['제품명','품번','공정차수','공정','공정품','외주단가','상태'].map(function(t){return h('th',{},t);}))),tb)),
    planEl,h('div',{class:'row'},allBtn,msg));
  fn.parts=h('div',{class:'ifbox',hidden:true},fn.seen,fn.table);
  fn.box=h('section',{class:'ps inform conwho'},h('h3',{},'업체 고르기'),who,fn.none,out,fn.date,fn.fees,fn.efee,fn.parts);
  return fn;
}
/* ---------- v74 수입 = BL·입고(사장님 11-06, v93 Order 더함) ----------
   수입BL: 보통 입력 폼 + 필름 줄. 품명·규격·단위는 저장 때 5 자재에서 채운다(impblDoc). 수입처 = 완료된 해외매입거래처, 품번 = edgeFilms(자재분류 중분류 T엣지필름).
   수입입고: 입력 폼 없이 B/L 을 골라 입고일·입고창고·수량만 넣는다(impPickFn). B/L 하나에 입고 문서 하나 — 나눠 입고는 시험 전이라 만들지 않았다. */
/* v167 환율 = 영림원 기본 › [기본] 환율정보 › 환율정보등록/환율정보조회 표(erp_rates, 입력 작업자가 읽어 넣음) 매매기준율만.
   사장님 말씀(글자 그대로): 「정해진 환율외에 환율이 입력적용되어서는 안된다는 말이죠, 그렇다면 입력폼 에서도 영림원에 그 기준이 정해지는 곳이 있다면 관련 입력을 할때 이환율이 강제로 적용되도록 조치 해야 합니다」
   문서 날짜·통화로 찾는다. 그날 값만 — 없으면 막는다(⏳ 임시: 영림원 「환율선택」 창은 그 일자 등록이 없으면 0.00, 11-10 입력 작업자 기록). KRW 는 표에 없어 칸을 안 단다. */
function rateDoc(date,cur){date=purTrim(date);cur=purTrim(cur);return (data.rates||[]).filter(function(r){return purTrim(r.date)===date&&purTrim(r.cur)===cur&&impNum(r.base);})[0]||null;}
function rateOf(date,cur){var r=rateDoc(date,cur);return r?Number(r.base):null;}
function rateErr(date,cur){
  date=purTrim(date);cur=purTrim(cur);if(!date||!cur||cur==='KRW')return '';
  if(data.rates==null)return '영림원 환율정보를 아직 못 읽었습니다 — 저장하지 않았습니다.';
  return rateOf(date,cur)==null?'영림원 환율정보에 '+date+' '+cur+' 매매기준율이 없습니다 — 저장하지 않았습니다.':'';
}
function rateRowsErr(rows,date){return (rows||[]).map(function(o){return rateErr(date,o&&o.cur);}).filter(Boolean)[0]||'';}
function rateRowsSet(rows,date){(rows||[]).forEach(function(o){var c=purTrim(o.cur);if(c&&c!=='KRW')o.rate=rateOf(date,c);else delete o.rate;});}
function rateAsk(date,cur){var cs=rateCurs();if(cur&&cs.indexOf(purTrim(cur))<0)cs.push(purTrim(cur));return db.collection('erp_imports').add({stepKey:'rates',stepTitle:'환율정보조회',steps:['rates'],only:'T',curs:cs,mode:'import',date:purTrim(date),cur:purTrim(cur),status:'대기',agentNote:'',createdAt:new Date().toISOString(),specRef:'erp-spec.json#imports'});}
function rateBtn(getDate,getCur,say){   /* 막혔을 때 「영림원 환율 불러오기」 요청 */
  var b=h('button',{type:'button',class:'btn small',hidden:true,on:{click:function(){
    if(!db)return;if(impBusy('rates')){say('환율 불러오기 요청이 이미 대기·진행중입니다.',true);return;}
    b.disabled=true;rateAsk(getDate(),getCur()).then(function(){say('환율 불러오기 요청을 대기로 쌓았습니다.');},function(e){say('요청하지 못했습니다. '+errText(e),true);}).then(function(){b.disabled=false;});}}},'영림원 환율 불러오기');
  b.sync=function(){var d=purTrim(getDate()),c=purTrim(getCur());b.hidden=!(d&&c&&c!=='KRW'&&data.rates!=null&&rateOf(d,c)==null);};
  return b;
}
/* v167 추가(사장님 「조치해줘」, 입력작업자 3-8 「환율 먼저」): Order → Payment → Invoice → (잇기) BL → 입고는 같은 환율 — 앞 문서 rate 를 이어 받는다(앞 문서가 환율정보에서 받은 값).
   앞 문서 rate 가 0보다 큰 숫자가 아니면 그 문서 날짜 환율정보. */
function rateFrom(prev,date){if(!prev)return null;return impNum(prev.rate)?Number(prev.rate):rateOf(date,prev.cur);}
function rateFromErr(prev,date){return !prev||impNum(prev.rate)?'':rateErr(date,prev.cur);}
/* v167 수입입고 환율 ≠ 그 B/L 환율 */
function impinBl(r){return (data.impbls||[]).filter(function(b){return b.id===r.blId;})[0]||(data.impbls||[]).filter(function(b){return b.status!=='오류'&&purTrim(b.blno)===purTrim(r.blno);})[0]||null;}
function rateGap(s,r){
  var pair=function(i,b){return i&&b&&impNum(i.rate)&&impNum(b.rate)&&Number(i.rate)!==Number(b.rate)?'B/L '+show(b.blno)+' 환율 '+Number(b.rate)+' · 수입입고 환율 '+Number(i.rate):'';};
  if(s.key==='impins')return pair(r,impinBl(r));
  if(s.key==='impbls')return (data.impins||[]).filter(function(i){return i.status!=='오류'&&impinBl(i)===r;}).map(function(i){return pair(i,r);}).filter(Boolean)[0]||'';
  return '';
}
function rateCurs(){   /* T 문서(수입처·구매거래처가 T 로 시작)에 쓰인 KRW 아닌 통화 */
  var out=[],t=function(v){return /^T/.test(purTrim(v));},add=function(c){c=purTrim(c);if(c&&c!=='KRW'&&out.indexOf(c)<0)out.push(c);};
  ['imporders','imppays','impinvs','impbls'].forEach(function(k){(data[k]||[]).forEach(function(r){if(t(r.vendor))add(r.cur);});});
  ['purchases','purapprs','purords'].forEach(function(k){(data[k]||[]).forEach(function(r){(r.rows||[]).forEach(function(o){if(o&&t(o.vendor))add(o.cur);});});});
  return out;
}
var RATE_SYNC=[];
function rateSyncAll(){RATE_SYNC.forEach(function(f){if(document.body.contains(f.el))f();});}
function impNum(v){var t=String(v==null?'':v).trim();return /^\d+(\.\d+)?$/.test(t)&&Number(t)>0;}
function impPosErr(label){return function(v){return isEmpty(v)||impNum(v)?'':label+'은(는) 0보다 큰 숫자입니다.';};}
function impVendorErr(v){return '';}   /* v117 */
/* v122 사장님 「현재 수입비엘 목록에 나타나는 엣지필름은 국산엣지 인데 분명 수입엣지 두가지가 등록되어 있을텐데 왜 이게 나왔는지 확인해 주세요」
   수입 화면(수입Order·수입BL 등) 필름 = 자재소분류 중분류 T엣지필름 · 완료 · 영림원에 없음 아님(v105~v108 드롭다운 기준). 영림원에서 불러온 자재도 나온다.
   7 BOM 쪽 edgeFilms(v59 「영림원 기존 엣지필름 자료 안 씀」)는 그대로 — 이 함수는 수입 화면만 쓴다.
   폼에서 만든 문서와 영림원에서 불러온 문서가 영림원 자재코드(ylwCode)가 같고 번호가 다르면 불러온 문서(영림원 지금 번호)만 — 옛 문서는 안 고친다. */
function impFilmsAll(){
  var a=(data.materials||[]).filter(function(r){return edgeIsFilm(r)&&r.status==='완료'&&!ylwGone(r);}),now={};
  a.forEach(function(r){var c=purTrim(r.ylwCode);if(r.source==='영림원'&&c)now[c]=purTrim(r.code);});
  return a.filter(function(r){var c=purTrim(r.ylwCode);return r.source==='영림원'||!c||!now[c]||now[c]===purTrim(r.code);});
}
/* v123 사장님 「그리고 수빙 등록하는 곳인데 내자 제품이 외들어오지?」 · 「수입등록인데 왜 내자 제품이 드롭목록에 계속나오죠?」 — 수입 목록(dl-films·양식 목록) = 내외자구분 외자만.
   직접 적은 내자 품번은 막지 않고 「미등록」만(영림원은 내자 수입도 막지 않음, 11-06 시험). 저장 때 품명 채우기(impFilm)는 내자 필름도 찾는다(impFilmsAll). */
function impFilms(){return impFilmsAll().filter(function(r){return purTrim(r.io)==='외자';});}
function impFilm(code){code=String(code==null?'':code).trim();return impFilmsAll().filter(function(r){return String(r.code||'').trim()===code;})[0]||null;}
function impFilmLab(code){var m=impFilm(code);return m?[m.name,code,m.unit].filter(Boolean).join(' · '):code;}
function impFilmErr(v){return '';}   /* v117 목록 밖 품번도 받는다(「미등록」) */
function impblRows(v){return (v.rows||[]).filter(function(o){return !isEmpty(o.ccode)||!isEmpty(o.qty)||!isEmpty(o.price);});}
function impblCheck(v){   /* 일괄 목록 「모두 저장」은 입력 칸 검사를 안 거친다 */
  return rateErr(v.bldate,v.cur)||impblRows(v).map(function(o){return impFilmErr(o.ccode)||impPosErr('단가')(o.price)||impPosErr('수량')(o.qty);}).filter(Boolean)[0]||'';
}
function impblSaveCheck(v){
  var no=String(v.blno||'').trim();
  if((data.impbls||[]).some(function(r){return r.status!=='오류'&&String(r.blno||'').trim()===no;}))return 'B/L No. 「'+no+'」 이(가) 이미 있습니다 — 저장하지 않았습니다.';
  var re=impblLinked()&&impNum(impblLink.rate)?'':rateErr(v.bldate,v.cur);if(re)return re;   /* v167 이은 BL = Invoice 환율 */
  return impblLinked()?impLinkDiff(v,impblLink):'';
}
/* v95 수입BL ← 수입Invoice 잇기(선택). 안 고르면 전처럼 저장. 빼려면 inFn 의 impLinkFn 과 impblLink·impLinkDiff 쓰는 곳만 지우면 된다 */
var impblLink=null;
function impblLinked(){return !!impblLink&&!bulk;}
function impLinkDiff(v,inv){   /* 영림원에서 넘어오는 값이라 폼에서 다르면 안 된다 */
  var a=impblRows(v),b=inv.rows||[],same=a.length===b.length&&a.every(function(o,i){return purTrim(o.ccode)===purTrim(b[i].ccode)&&Number(o.price)===Number(b[i].price)&&Number(o.qty)===Number(b[i].qty);});
  var diff=[['수입처','vendor'],['가격조건','term'],['통화','cur']].filter(function(x){return purTrim(v[x[1]])!==purTrim(inv[x[1]]);}).map(function(x){return x[0];});
  if(!same)diff.push('필름 줄');
  return diff.length?'Invoice '+inv.invno+' 에서 넘어오는 값과 다릅니다('+diff.join('·')+'). 고치려면 잇기를 풀고 저장하세요 — 저장하지 않았습니다.':'';
}
function impInvBl(inv){var no=purTrim(inv.invno);return (data.impbls||[]).filter(function(r){return r.status!=='오류'&&(r.invId===inv.id||(!!r.invno&&purTrim(r.invno)===no));});}
function impInvOpen(){return (data.impinvs||[]).filter(function(r){return r.id&&r.status!=='오류'&&!impInvBl(r).length;});}
/* v95 수입Payment·수입Invoice = 앞 문서를 골라 날짜·번호만 넣는다(수입입고 impPickFn 꼴). 앞 문서 하나에 뒤 문서 하나 — 나눠서는 시험 전 */
var IMP_CHAIN={imppays:{prev:'imporders',idK:'poId',noK:'pono',noLab:'P/O No.',dateK:'paydate',myK:'payno',head:[['P/O No.','pono'],['수입처','vendor'],['가격조건','term'],['통화','cur']],none:'이을 수입Order 가 없습니다. 수입Order 를 먼저 저장하세요.',pickT:'수입Order 고르기'},
  impinvs:{prev:'imppays',idK:'payId',noK:'payno',noLab:'Payment No.',dateK:'invdate',myK:'invno',head:[['Payment No.','payno'],['P/O No.','pono'],['수입처','vendor'],['가격조건','term'],['통화','cur']],none:'이을 수입Payment 가 없습니다. 수입Payment 를 먼저 저장하세요.',pickT:'수입Payment 고르기'}};
function impNextOf(key,r){var c=IMP_CHAIN[key],no=purTrim(r[c.noK]);return (data[key]||[]).filter(function(x){return x.status!=='오류'&&(x[c.idK]===r.id||purTrim(x[c.noK])===no);});}
function impChainOpen(key){return (data[IMP_CHAIN[key].prev]||[]).filter(function(r){return r.id&&r.status!=='오류'&&!impNextOf(key,r).length;});}
function impRowTable(rows){
  var cols=[['품명','cname'],['품번','ccode'],['규격','cspec'],['단위','unit'],['단가','price'],['수량','qty'],['제조사','maker'],['선적예정일','shipdue'],['특이사항','memo']];
  return h('div',{class:'tw'},h('table',{},h('thead',{},h('tr',{},cols.map(function(c){return h('th',{},c[0]);}))),h('tbody',{},rows.map(function(r){return h('tr',{},cols.map(function(c,i){return h('td',{'data-l':c[0],class:i?null:'nm'},show(r[c[1]]));}));}))));
}
function impChainFn(key){
  var s=BYKEY[key],c=IMP_CHAIN[key],prev=null,busy=false;
  var fOf=function(k){return makeField(s.fields.filter(function(f){return f.k===k;})[0]);},fDate=fOf(c.dateK),fNo=fOf(c.myK),fRate=fOf('rate');   /* v167 환율 = 영림원 환율정보(날짜·통화), 못 고침 */
  var who=h('div',{class:'wcpicks',role:'group','aria-label':c.pickT}),none=h('p',{class:'hint',hidden:true},c.none);
  var out=h('p',{class:'pslink','aria-live':'polite'}),msg=h('span',{class:'msg','aria-live':'polite'}),come=h('div',{});
  var btn=h('button',{type:'button',class:'btn primary',on:{click:saveIt}},'저장');
  var say=function(t,bad){msg.textContent=t;msg.className='msg'+(bad?' bad':'');};
  var rb=rateBtn(function(){return fDate.get();},function(){return prev?prev.cur:'';},say);
  function rateSync(){var v=rateFrom(prev,fDate.get());fRate.set(v==null?'':String(v));fRate.setError(rateFromErr(prev,fDate.get()).replace(/ — 저장하지 않았습니다\.$/,''));rb.sync();if(prev&&impNum(prev.rate))rb.hidden=true;}
  rateSync.el=fRate.el;RATE_SYNC.push(rateSync);
  fDate.el.addEventListener('change',rateSync);fDate.el.addEventListener('input',rateSync);
  var parts=h('div',{class:'ifbox',hidden:true},h('div',{class:'grid',style:'margin-top:12px'},fDate.el,fNo.el,fRate.el),
    h('div',{class:'sub',style:'margin-top:12px'},'넘어오는 값'),come,h('div',{class:'row'},btn,msg,rb));
  function drawWho(){
    var a=impChainOpen(key);none.hidden=!!a.length;
    who.replaceChildren.apply(who,a.map(function(r){var on=!!prev&&r.id===prev.id;
      return h('button',{type:'button',class:'btn small wcpick'+(on?' primary':''),'aria-pressed':on?'true':'false',disabled:busy,on:{click:function(){pick(on?null:r);}}},r[c.noK]+' · '+(r.vendor||''));}));
  }
  function draw(){
    parts.hidden=!prev;btn.disabled=busy;
    if(prev)come.replaceChildren(h('p',{class:'hint',style:'margin:4px 0 0'},c.head.map(function(x){return x[0]+' '+show(prev[x[1]]);}).join(' · ')),impRowTable(prev.rows||[]));
  }
  function pick(r){
    prev=r;msg.textContent='';if(r)out.textContent='';
    if(r){fDate.reset();fDate.set(conToday());fNo.reset();}
    rateSync();draw();drawWho();
  }
  function saveIt(){
    if(!db){msg.textContent='저장소에 연결되지 않아 저장할 수 없습니다.';msg.className='msg bad';return;}
    var date=fDate.get(),no=purTrim(fNo.get()),rateBad=date?rateFromErr(prev,date):'';
    fDate.setError(date?'':'필수 항목입니다.');fNo.setError(no?'':'필수 항목입니다.');rateSync();
    if(!date||!no||rateBad){msg.textContent=rateBad&&date&&no?rateBad:'필수 항목이 비어 있습니다.';msg.className='msg bad';return;}
    var noLab=s.fields.filter(function(f){return f.k===c.myK;})[0].label;
    if((data[key]||[]).some(function(r){return r.status!=='오류'&&purTrim(r[c.myK])===no;})){msg.textContent=noLab+' 「'+no+'」 이(가) 이미 있습니다 — 저장하지 않았습니다.';msg.className='msg bad';return;}
    var p=prev;busy=true;draw();drawWho();msg.textContent='저장하는 중입니다.';msg.className='msg';
    function stop(t){busy=false;draw();drawWho();msg.textContent=t;msg.className='msg bad';}
    freshCheck().then(function(old){
      if(old){stop(old);return;}
      if(impNextOf(key,p).length){stop('이 '+c.noLab+' 은(는) 그 사이 저장되었습니다. 저장하지 않았습니다.');return;}
      var rt=rateFrom(p,date);if(rt==null){stop(rateFromErr(p,date));return;}
      var doc={pono:p.pono,vendor:p.vendor,term:p.term,cur:p.cur,rate:rt,rows:(p.rows||[]).map(function(o){return Object.assign({},o);}),status:'대기',agentNote:'',createdAt:new Date().toISOString(),route:routeOf(s)};
      doc[c.idK]=p.id;if(c.noK!=='pono')doc[c.noK]=p[c.noK];doc[c.dateK]=date;doc[c.myK]=no;
      return db.collection('erp_'+key).add(doc).then(function(ref){
        dataPut(key,doc,ref);
        busy=false;pick(null);out.textContent=no+' 을(를) 저장했습니다. 대기로 쌓였습니다.';
        refreshLists();renderList();renderNav();renderSum();
      },function(e){stop('저장하지 못했습니다. '+errText(e));});
    });
  }
  var fn={};
  fn.refresh=function(){
    if(busy)return;
    if(prev&&!impChainOpen(key).some(function(r){return r.id===prev.id;}))pick(null);
    drawWho();
  };
  fn.take=function(recs,done){   /* 양식 한 번호 = 한 건 */
    done(xlGroup(recs,c.noK).map(function(g){
      var a=impChainOpen(key).filter(function(r){return purTrim(r[c.noK])===g.no;})[0],used=!a&&(data[c.prev]||[]).some(function(r){return purTrim(r[c.noK])===g.no;}),rc=g.recs[0];
      return {label:[g.no||'('+c.noLab+' 없음)',rc[c.dateK],rc[c.myK]].filter(Boolean).join(' · '),why:a?'':used?'이미 이어진 '+c.noLab+' 입니다':'없는 '+c.noLab+' 입니다',fill:a?function(){
        pick(a);if(rc[c.dateK])fDate.set(rc[c.dateK]);if(!isEmpty(rc[c.myK]))fNo.set(rc[c.myK]);rateSync();
      }:null};
    }));
  };
  fn.box=h('section',{class:'ps inform conwho'},h('h3',{},c.pickT),who,none,out,parts);
  return fn;
}
function impLinkFn(fm){   /* v95 수입BL 위 「Invoice 에서 잇기」 — 고르면 폼에 채운다. 머리·줄은 impLinkDiff 로 대조 */
  var base=fm.reset,who=h('div',{class:'wcpicks',role:'group','aria-label':'Invoice 고르기'}),note='';
  impblLink=null;
  fm.reset=function(){base();impblLink=null;drawWho();};
  function drawWho(){
    var a=impInvOpen();fn.box.hidden=!a.length;
    who.replaceChildren.apply(who,a.map(function(r){var on=!!impblLink&&r.id===impblLink.id;
      return h('button',{type:'button',class:'btn small wcpick'+(on?' primary':''),'aria-pressed':on?'true':'false',on:{click:function(){pick(on?null:r);}}},r.invno+' · '+(r.vendor||''));}));
  }
  function pick(r){
    base();impblLink=r;
    if(r)fm.fill({vendor:r.vendor,term:r.term,cur:r.cur},(r.rows||[]).map(function(o){return {ccode:o.ccode,price:String(o.price),qty:String(o.qty)};}));
    if(fm.rateSync)fm.rateSync();drawWho();
  }
  var fn={};
  fn.box=h('section',{class:'ps inform conwho'},h('h3',{},'Invoice 에서 잇기 (선택)'),note,who);
  fn.refresh=function(){if(impblLink&&!impInvOpen().some(function(r){return r.id===impblLink.id;})){impblLink=null;}drawWho();};
  return fn;
}
function impblDoc(d){
  if(impblLinked()){d.invId=impblLink.id;d.invno=impblLink.invno;d.payno=impblLink.payno;d.pono=impblLink.pono;}   /* v95 선택 */
  d.rate=impblLinked()&&impNum(impblLink.rate)?Number(impblLink.rate):rateOf(d.bldate,d.cur);   /* v167 영림원 환율정보 매매기준율 · 이은 BL = Invoice 환율 */
  d.rows=impblRows(d).map(function(o){var m=impFilm(o.ccode)||{};return {cname:m.name||'',ccode:String(o.ccode).trim(),cspec:m.spec||'',unit:m.unit||'',price:Number(o.price),qty:Number(o.qty)};});
}
/* v93 수입Order. 칸·검사는 수입BL 과 같은 꼴. 금액·원화금액은 영림원이 계산해 문서에 없다. 수입BL 과 잇지 않는다(임시 — 수입Payment 없음) */
function impordRows(v){return (v.rows||[]).filter(function(o){return ['ccode','qty','price','maker','shipdue','memo'].some(function(k){return !isEmpty(o[k]);});});}
function impordCheck(v){return rateErr(v.podate,v.cur)||impordRows(v).map(function(o){return impFilmErr(o.ccode)||impPosErr('단가')(o.price)||impPosErr('수량')(o.qty);}).filter(Boolean)[0]||'';}
function impordSaveCheck(v){
  var no=String(v.pono||'').trim(),re=rateErr(v.podate,v.cur);if(re)return re;   /* v167 */
  return (data.imporders||[]).some(function(r){return r.status!=='오류'&&String(r.pono||'').trim()===no;})?'P/O No. 「'+no+'」 이(가) 이미 있습니다 — 저장하지 않았습니다.':'';
}
function impordDoc(d){
  d.rate=rateOf(d.podate,d.cur);   /* v167 영림원 환율정보 매매기준율 */
  d.rows=impordRows(d).map(function(o){var m=impFilm(o.ccode)||{},x={cname:m.name||'',ccode:String(o.ccode).trim(),cspec:m.spec||'',unit:m.unit||'',price:Number(o.price),qty:Number(o.qty)};['maker','shipdue','memo'].forEach(function(k){if(!isEmpty(o[k]))x[k]=String(o[k]).trim();});return x;});
}
/* v78 구매단가(501868). 원장 = 완료 자재 중 자재소분류 대분류가 보드(clsBoard)이고 엣지필름이 아닌 것. 문서 하나 = 표 한 줄, 열쇠 = 구매거래처|품번|적용시작일.
   품명·규격·단위는 자재 값 — 품번을 고를 때 칸에 보이고 저장 때 purDoc 이 다시 채운다 */
/* v112 구매 품번(사장님 「이곳 구매 입력에는 영림원 규칙에 맞다면 모든 구매 입력이 가능해야 할것 같습니다」) = 영림원 「구매 품번」 코드도움 거르기 자산(입력작업자/화면별-요령.md 687ca58)
   4 품목·5 자재 문서의 품목자산분류 글자로 거른다. 반제품·제품·재공품·세트품은 안 잡힌다. 「소모품」 = 5 자재등록 화면 글자(코드도움에는 「소모자재」) — 둘 다 받는다. 함수 이름 purPlate* 는 옛 「원장만」 때 이름 그대로 둠 */
var PUR_ASSETS=['상품','원자재','부자재','저장품','소모자재','소모품','수탁자재'];
function purIsBuy(m){return !!m&&PUR_ASSETS.indexOf(purTrim(m.asset))>=0;}
function purPlates(){return (data.materials||[]).concat(data.items||[]).filter(function(r){return r.status==='완료'&&!ylwGone(r)&&purIsBuy(r);});}
function purPlate(code){code=String(code==null?'':code).trim();return purPlates().filter(function(r){return String(r.code||'').trim()===code;})[0]||null;}
function purPlateLab(code){var m=purPlate(code);return m?[m.name,code,m.spec,m.unit].filter(Boolean).join(' · '):code;}
function purPlateErr(v){return '';}   /* v117 목록 밖 품번도 받는다(「미등록」) */
function purVendorErr(v){return '';}   /* v117 */
function purNumErr(label){return function(v){return isEmpty(v)||/^\d+(\.\d+)?$/.test(String(v).trim())?'':label+'은(는) 숫자입니다.';};}
function purKey(r){return [r.vendor,r.code,r.from].map(function(x){return String(x==null?'':x).trim();}).join('|');}
/* ---------- v235 세트구성품등록 (setitems) ----------
   벤더피아 자료(벤더피아연동 goods.js 가 올림, 읽기만) = artifacts/vivivic-4b7ef/public/data/
     납품내역_단품목록 문서 단품_N 줄 「단품코드\t단품명\t판매상태\t양품수」 · 납품내역_상품목록 문서 상품_N 줄 「상품코드\t상품명\t판매상태\t단품코드,단품코드,…」(같은 단품 2개면 코드 두 번 = 수량).
   이 메뉴를 열 때 한 번 읽는다(VP). 세트구성품번 = 단품코드 = 영림원 품번(11-14 사장님 결정, 비교는 앞뒤 빈칸·대소문자 무시 vpKey).
   ⚠ 임시(SET_TEMP): 세트품번 = 벤더피아 상품코드 · 단가 비율 처음 값 = 구성품수량 · 구성품단위 EA · 세트품 품목등록(품목자산분류 세트품) 연결 없음. */
var VP_PATH='artifacts/vivivic-4b7ef/public/data/',VP={goods:null,sets:null,busy:null,err:'',byCode:{},byName:{}};
function vpKey(c){return String(c==null?'':c).trim().toLowerCase();}
function vpLines(ds,pre){
  var re=new RegExp('^'+pre+'(\\d+)$'),out=[];
  ds.filter(function(d){return re.test(d.id);}).sort(function(a,b){return Number(re.exec(a.id)[1])-Number(re.exec(b.id)[1]);})
    .forEach(function(d){(d['줄']||[]).forEach(function(l){out.push(String(l).split('\t'));});});
  return out;
}
function vpLoad(){
  if(VP.goods)return Promise.resolve();
  if(VP.busy)return VP.busy;
  if(!db||!db.readCol)return Promise.resolve();
  VP.err='';
  VP.busy=Promise.all([db.readCol(VP_PATH+'납품내역_단품목록'),db.readCol(VP_PATH+'납품내역_상품목록')]).then(function(r){
    VP.goods=vpLines(r[0],'단품_').map(function(a){return {code:String(a[0]||'').trim(),name:String(a[1]||'').trim(),st:String(a[2]||'').trim(),inStock:String(a[3]==null?'':a[3]).trim()!==''};})   /* v265 inStock = 재고조회에 있음(초록 점) — 양품 숫자는 안 씀 */.filter(function(g){return g.code;});
    VP.byCode={};VP.byName={};
    VP.goods.forEach(function(g){VP.byCode[vpKey(g.code)]=g;if(g.name)(VP.byName[g.name]=VP.byName[g.name]||[]).push(g);});
    VP.prods=vpLines(r[1],'상품_').map(function(a){return {code:String(a[0]||'').trim(),name:String(a[1]||'').trim(),st:String(a[2]||'').trim(),
      codes:String(a[3]||'').split(',').map(function(x){return x.trim();}).filter(Boolean)};}).filter(function(x){return x.code;});   /* v263 벤더피아 상품명연결 = 모든 상품 */
    VP.at=[r[0],r[1]].map(function(ds){var i=ds.filter(function(d){return d.id==='_정보';})[0];return i&&i['올린때']||'';});
    VP.sets=vpLines(r[1],'상품_').map(function(a){return {code:String(a[0]||'').trim(),name:String(a[1]||'').trim(),st:String(a[2]||'').trim(),
      codes:String(a[3]||'').split(',').map(function(x){return x.trim();}).filter(Boolean)};}).filter(function(x){return x.code&&x.codes.length>=2;});   /* 단품 2개 이상 = 묶음 */
    var dl=function(id,vals){var e=document.getElementById(id);if(!e){e=h('datalist',{id:id});document.body.append(e);}
      e.replaceChildren.apply(e,vals.map(function(v){return h('option',{value:v});}));};
    dl('dl-vp-code',VP.goods.map(function(g){return g.code;}));
    dl('dl-vp-name',uniq(VP.goods.map(function(g){return g.name;}).filter(Boolean)));
    VP.busy=null;
    if(form&&form.rowsNow&&cur==='setitems')form.rowsNow().forEach(function(x){if(x.vpMark)x.vpMark();});
  },function(e){VP.busy=null;VP.err='벤더피아 상품목록을 읽지 못했습니다: '+errText(e);});
  return VP.busy;
}
function setDup(v,id){var k=vpKey(v.pcode);return k&&(data.setitems||[]).some(function(r){return r.id!==id&&r.status!=='오류'&&vpKey(r.pcode)===k;})?'같은 세트품번이 이미 저장되어 있습니다 — 저장하지 않았습니다.':'';}
function setFillRow(o){   /* 양식·붙여넣기 줄: 세트구성품번 ⇄ 세트구성품명 (벤더피아 단품목록) */
  if(!VP.goods)return;
  if(!isEmpty(o.ccode)&&isEmpty(o.cname)){var g=VP.byCode[vpKey(o.ccode)];if(g)o.cname=g.name;}
  else if(isEmpty(o.ccode)&&!isEmpty(o.cname)){var l=VP.byName[String(o.cname).trim()];if(l&&l.length===1)o.ccode=l[0].code;}
}
function tmpChip(x){if(!x)return;var l=x.el.querySelector('label');if(l)l.append(' ',h('span',{class:'chip tmp'},'임시'));}
/* ---------- v277 보드/엣지 매입현황 보내기 받기 — ⚠ v281 부터 화면은 「구매자재 일괄등록」 메뉴 하나(renderBdReg). 세 메뉴의 단추·상자는 지움. 아래 셈(bdEntries·bdState·bdPlan·bdPushOne)은 그대로 씀 ----------
   사장님 11-17 「새로 불러온 파일에 새로운 명세가 있다면 지금과 같은 논리로 영림원 입력폼 자리에 추가되는 경우가 생길 텐데, 이를 입력폼 쪽에서 감지하여 새로운 등록이 준비되도록 해야 해.」
   읽는 곳(읽기만) = 공개 창고 artifacts/vivivic-4b7ef/public/data/발주역입력_영림원폼/{우리 거래처} 의 `보내기`
     {판,고친때,줄:[{열쇠,상태,지문,고친때,거래처,분류,자재등록,구매단가등록,단가이력}]} — 꼴 = 입력작업자/전달-보드매입현황-기준정보폼.md 7절. 세 메뉴를 열었을 때만 지켜본다(wDefs). 「등록안함」 줄은 뺀다.
   받은 기록 = 대기로 넘긴 폼 문서 자신의 bd 칸 {출처,거래처,열쇠,지문,판,받은때,이력?} — 대기번호 = 문서 id · 결과 = 그 문서 status·agentNote (새 컬렉션·규칙 바꿈 없음).
   새 줄 = 받은 문서가 없음 · 바뀐 줄 = 받은 문서가 있고 지문이 다르며 이 메뉴 칸 값도 다름(지문만 다르면 다른 메뉴 칸이 바뀐 것 → 이 메뉴는 받음).
     분류 = 대·중·소 경로가 3 분류에 없으면 새 줄(바뀐 줄 없음) · 자재 = bd 거래처·열쇠로 맞춤 · 구매단가 = 구매거래처·품번·적용시작일(purKey).
   바뀐 줄 넘기기 = 받은 문서가 대기·오류일 때만 그 문서를 고쳐 다시 대기(updateIf). 진행중은 기다림 · 완료는 그 메뉴 「수정」으로(여기서 안 고침).
   빨간 줄(넘기지 않음) = 빈 필수칸 · 목록 밖 값 · 겹치는 자재번호 · 이상한 분류 이름(숫자 사이 쉼표 「0,15t」 · 앞뒤 빈칸 · 같은 소분류 이름이 두 중분류 밑) · 자재명 끝 * ·
     단가 숫자 아님 · 날짜 꼴 · 구매거래처 미등록 · 앞 단계 없음(분류 → 자재 → 구매단가).
   ⚠ 임시(첫 등록 때 확인, 화면에 「임시」): 단가이력 여러 줄 / 마지막 단가만(처음 = 마지막 단가만) · 부가세포함여부 처음 값(구매단가등록엔 칸 없음 — 기준 = 별도) · 원화 소수 단가 · 지난 날짜 적용시작일. */
var BD_PATH=VP_PATH+'발주역입력_영림원폼',BD_SRC='보드/엣지 매입현황';
/* v338 사장님 11-25 「그럴경우를 지금부터 대비해야 합니다 … 이 첫등록부터 대비해야 하지 않을까요?」 — 영림원품목등록 v2.105.0 보내기 나눔 받기.
   새 자리 = 발주역입력_영림원품목등록_보내기/{이름}(머리 {보내기:{판,고친때,나눔,제품들,(외주계약)머리}, 결과}) + /{이름}/제품/{조각}({줄,차례,(외주계약)선,결과}).
   nwAssemble = 예전 한 문서 꼴({id:'_{이름}_영림원품목등록', 보내기:{판,고친때,줄}, 결과})로 모아 BD.docs 의 옛 문서 자리에 넣음 → yinDoc·iwInDocOf·mixVendors(재공품) 그대로.
   결과 쓰기 = nwPub: 줄 열쇠가 있는 조각 문서(외주계약 = 머리 문서)로. 새 머리가 없으면 옛 문서 그대로(옮기기 전). */
var NW_PATH=VP_PATH+'발주역입력_영림원품목등록_보내기',NW_NAMES=['창고','품목','BOM','품목별공정흐름','소요자재','외주계약','워크센터','재공품','워크센터등록'],NW={main:null,parts:{}};
function nwAssemble(name){
  var M=(NW.main||[]).filter(function(d){return d.id===name;})[0],b=M&&M['보내기'];if(!b||!b['나눔']||!NW.parts[name])return null;
  var P={};NW.parts[name].forEach(function(d){P[d.id]=d;});
  var list=(b['제품들']||[]).map(function(k){return P[k];}).filter(Boolean),res={},skp={},where={},rows;   /* v376 skp = 못넘김 */
  if(name==='외주계약'){var sel=[];list.forEach(function(x){(x['선']||[]).forEach(function(y){sel.push(y);});});sel.sort(function(a,c){return a.i-c.i;});
    rows=(b['머리']||[]).slice().sort(function(a,c){return a['차례']-c['차례'];}).map(function(hd){return {'열쇠':hd['열쇠'],'상태':hd['상태'],'외주계약등록':{'사업단위':hd['사업단위'],'외주거래처':hd['열쇠'],'공정별계약':sel.filter(function(y){return y['열쇠']===hd['열쇠'];}).map(function(y){return y['줄'];})},'임시':hd['임시'],'지문':hd['지문']};});
    var r0=M['결과']||{};Object.keys(r0).forEach(function(k){res[k]=r0[k];});var s0=M['못넘김']||{};Object.keys(s0).forEach(function(k){skp[k]=s0[k];});}
  else{var pr=[];list.forEach(function(x){(x['줄']||[]).forEach(function(r,i){pr.push([(x['차례']||[])[i]||0,r]);where[r['열쇠']]=NW_PATH+'/'+name+'/제품/'+x.id;});var r1=x['결과']||{};Object.keys(r1).forEach(function(k){res[k]=r1[k];});var s1=x['못넘김']||{};Object.keys(s1).forEach(function(k){skp[k]=s1[k];});});
    pr.sort(function(a,c){return a[0]-c[0];});rows=pr.map(function(z){return z[1];});}
  return {id:'_'+name+'_영림원품목등록','보내기':{'판':b['판'],'고친때':b['고친때'],'줄':rows},'결과':res,'못넘김':skp,__nw:{where:where,main:NW_PATH+'/'+name}};
}
/* v536 사장님(12-09, 분배 방 전달) 「영림원품목등록쪽에서 등록저장 버튼을 누르기 전까지는 입력폼쪽에 안나타나도록 해주세요」 —
   영림원품목등록 출처(bd.출처) 등록대기 문서를 입력폼에서 지우면(delMany · delBtn) 그 줄을 공개 보내기(NW_PATH/{이름}/제품/{조각})에서도 뺀다:
   줄·차례에서 그 열쇠 줄(+ 결과·못넘김 칸) · 외주계약 = 지운 계약 문서의 거래처⇥제품번호 선 · 재공품(자재·분류·구매단가 문서, bd.거래처 영림원품목등록) = 그 열쇠 줄.
   → 「입력폼 문서 없는 줄 = 넘길 줄」로 되살아나지 않음. 다음 영림원품목등록 「등록저장」(보내기다쓰기)이 다시 셈해 쓰면 그때 다시 넘길 줄. 완료 문서·다른 줄은 안 건드림. */
var NW_OF={items:'품목',boms:'BOM',itemflows:'품목별공정흐름',itemmats:'소요자재',contracts:'외주계약',itemwcs:'워크센터',materials:'재공품',classes:'재공품',purprices:'재공품'};
function nwDropRows(key,rows){
  var name=NW_OF[key],M=(NW.main||[]).filter(function(d){return d.id===name;})[0];
  if(!name||!db||!db.pubSet||!M||!M['보내기']||!M['보내기']['나눔'])return Promise.resolve(0);
  var mine=(rows||[]).filter(function(r){var b=r&&r.bd;return b&&b['출처']==='영림원품목등록'&&(name!=='재공품'||b['거래처']===WIP_VN);});
  if(!mine.length)return Promise.resolve(0);
  var jobs=[],n=0,pth=function(d){return NW_PATH+'/'+name+'/제품/'+d.id;};
  if(name==='외주계약'){var drop={};mine.forEach(function(r){var vn=ygT(r.bd['열쇠']);(r.rows||[]).forEach(function(x){var c=ygT(x&&x.pcode);if(c)drop[vn+'\t'+c]=1;});});
    (NW.parts[name]||[]).forEach(function(d){var a=d['선']||[],k=a.filter(function(y){return !drop[ygT(y['열쇠'])+'\t'+ygT((y['줄']||{})['제품번호'])];});if(k.length===a.length)return;n+=a.length-k.length;jobs.push(db.pubSet(pth(d),[[['선'],k]]));});}
  else{var ks={};mine.forEach(function(r){[].concat(r.bd['열쇠']==null?[]:r.bd['열쇠']).forEach(function(k){ks[String(k)]=1;});});
    (NW.parts[name]||[]).forEach(function(d){var z=d['줄']||[],c=d['차례']||[],nz=[],nc=[],gone=[];
      z.forEach(function(r,i){if(r&&ks[r['열쇠']])gone.push(r['열쇠']);else{nz.push(r);nc.push(c[i]);}});if(!gone.length)return;n+=gone.length;
      var pairs=[[['줄'],nz],[['차례'],nc]];gone.forEach(function(k){if((d['결과']||{})[k]!==undefined)pairs.push([['결과',k],undefined]);if((d['못넘김']||{})[k]!==undefined)pairs.push([['못넘김',k],undefined]);});
      jobs.push(db.pubSet(pth(d),pairs));});}
  return Promise.all(jobs).then(function(){return n;},function(e){console.warn('보내기 줄 빼기 못 함 '+name,e);flash('지운 줄을 영림원품목등록 보내기에서 빼지 못했습니다 — 입력폼에 다시 넘길 줄로 보이면 분배 방에 알려 주세요. '+errText(e),true);return 0;});
}
function nwMerge(){if(!BD.base){return;}var ids={},add=[];NW_NAMES.forEach(function(n){var a=nwAssemble(n);if(a){ids[a.id]=1;add.push(a);}});BD.docs=BD.base.filter(function(d){return !ids[d.id];}).concat(add);}
function nwPub(id,D,pairs){
  if(!D||!D.__nw)return db.pubSet(BD_PATH+'/'+id,pairs);
  var g={};pairs.forEach(function(x){var pth=D.__nw.where[x[0][1]]||D.__nw.main;(g[pth]=g[pth]||[]).push(x);});
  return Promise.all(Object.keys(g).map(function(pth){return db.pubSet(pth,g[pth]);}));
}
var BD={docs:null,err:'',mode:'last',sent:{},fail:{}};   /* v281 읽은 보내기 · 구매단가 = 마지막 단가만(임시) */
function bdTr(v){return String(v==null?'':v).trim();}
function bdVendors(){return (BD.docs||[]).filter(function(d){return d.id.charAt(0)!=='_'&&d['보내기']&&Array.isArray(d['보내기']['줄']);}).sort(function(a,b){return a.id.localeCompare(b.id,'ko');});}
function bdLive(d){return d['보내기']['줄'].filter(function(r){return r&&r['상태']==='보냄';});}
/* v544 영림원보내기 줄의 문서 = 같은 거래처·열쇠 + 출처 「보드/엣지 매입현황」(출처 없는 옛 문서 포함) — 같은 열쇠의 구매+가공품목 문서(가공 줄 열쇠)는 그 줄 것이 아님 */
function bdOwn(r,vn,k){var b=r&&r.bd;return !!b&&b['거래처']===vn&&(!b['출처']||b['출처']===BD_SRC)&&(k===undefined||b['열쇠']===k);}
/* v309 사장님 11-20 「그러면 거래처가 해외거래처 일때 입력폼으로 가는 방향이 달라져야 하는거 아니야?」 → 「확인해서 이 자리에서 입력폼이 어느방향으로 움직일지 정해줘야지」
   거래처종류 = 폼 1 거래처등록 완료 문서 kinds(영림원 화면 안 엶) · 이름 = 보내기 줄 구매단가등록 구매거래처(없으면 보내기 문서 id).
   '해외' = 해외매입거래처 → 자재 외자 · 구매단가 직수입·외화 / '국내' = 국내매입거래처 → 자재 외자·구매단가 직수입·외화 아님 / '' = 모름·둘 다(막지 않음, 예전대로).
   등록대기 문서 bd.거래처종류 에 남김 — 뒤 월별 매입: 국내 = 구매(구매요청·품의·발주·입고) / 해외 = 수입(수입Order→Payment·Invoice→B/L→수입입고). 옛 문서(칸 없음) = 국내. */
function bdVkind(vn){
  var d=bdVendors().filter(function(x){return x.id===vn;})[0],ns={};ns[bdTr(vn)]=1;
  if(d)bdLive(d).forEach(function(r){var v=bdTr((r['구매단가등록']||{})['구매거래처']);if(v)ns[v]=1;});
  var ks={};(data.vendors||[]).forEach(function(r){if(r.status==='완료'&&!ylwGone(r)&&ns[bdTr(r.name)])(r.kinds||[]).forEach(function(k){ks[k]=1;});});
  return ks['해외매입거래처']&&!ks['국내매입거래처']?'해외':ks['국내매입거래처']&&!ks['해외매입거래처']?'국내':'';
}
function bdPath(c){c=c||{};var a=[c['대분류'],c['중분류'],c['소분류']].map(bdTr);return a.some(Boolean)?a.join(CLS_SEP):'';}
function bdCtx(){   /* 모든 거래처를 한 번에 보는 값 — 소분류 이름 → 대>중 · 자재번호 → 줄 */
  var sm={},codes={},add=function(b,m,s){b=bdTr(b);m=bdTr(m);s=bdTr(s);if(!s)return;(sm[s]=sm[s]||{})[b+CLS_SEP+m]=1;};
  bdVendors().forEach(function(d){bdLive(d).forEach(function(r){var c=r['분류']||{},k=bdTr((r['자재등록']||{})['자재번호']);add(c['대분류'],c['중분류'],c['소분류']);
    if(k)(codes[k]=codes[k]||[]).push(d.id+'|'+r['열쇠']);});});
  (data.classes||[]).forEach(function(r){if(r.kind==='자재'&&r.status!=='오류')add(r.big,r.mid,r.name);});
  return {sm:sm,codes:codes};
}
var BD_CK={'대분류':'big','중분류':'mid','소분류':'name'};
function bdClsErrs(c,sm){   /* [{n:분류 칸 이름, m:까닭}] */
  var e=[];c=c||{};
  Object.keys(BD_CK).forEach(function(n){var v=String(c[n]==null?'':c[n]);
    if(/\d,\d/.test(v))e.push({n:n,m:n+' 「'+v+'」 숫자 사이 쉼표'});
    else if(v&&(v!==v.trim()||/[\t\n]/.test(v)))e.push({n:n,m:n+' 앞뒤 빈칸'});});
  var s=bdTr(c['소분류']),ps=s&&sm[s]?Object.keys(sm[s]):[];
  var fw=clsFormErr('자재',c['대분류'],c['중분류'],c['소분류']);if(fw)e.push({n:/소분류/.test(fw)&&!/중분류/.test(fw)?'소분류':'중분류',m:fw});   /* v366 */
  return e;
}
/* v278 사장님 「같은 소분류 이름 막지 마」 — 같은 소분류 이름이 다른 대>중 밑에 있어도 막지 않고 「임시」만. 자재소분류는 「대 > 중 > 소」 경로로 저장(v26)이라 구분됨. 영림원이 같은 이름을 받는지는 첫 등록 때 확인 */
function bdClsTmp(c,sm){var s=bdTr((c||{})['소분류']),ps=s&&sm[s]?Object.keys(sm[s]):[];return ps.length>1?'같은 소분류 「'+s+'」 '+ps.length+'곳('+ps.join(' · ')+')':'';}
function bdEntries(key,d){   /* 한 거래처 → 이 메뉴에 넣을 줄. 칸 값 = 보내기 칸 이름(영림원 화면 이름) = 폼 칸 label */
  var s=BYKEY[key],out=[];
  if(key==='classes'){var g={},ord=[];
    bdLive(d).forEach(function(r){var c=r['분류']||{},p=bdPath(c);
      if(!g[p]){g[p]={id:'c|'+p,c:c,keys:[],fps:[],vals:{kind:'자재',big:bdTr(c['대분류']),mid:bdTr(c['중분류']),name:bdTr(c['소분류']),use:true}};ord.push(p);}
      g[p].keys.push(r['열쇠']);g[p].fps.push(r['지문']);});
    return ord.map(function(p){return g[p];});}
  bdLive(d).forEach(function(r){
    var c=r['분류']||{},src=r[key==='materials'?'자재등록':'구매단가등록']||{},v={};
    s.fields.forEach(function(f){v[f.k]=f.k==='small'&&key==='materials'?bdPath(c):bdTr(src[f.label]);});
    var e={id:key.charAt(0)+'|'+r['열쇠'],c:c,key:r['열쇠'],fp:r['지문'],vals:v};
    var hs=key==='purprices'&&BD.mode==='hist'&&Array.isArray(r['단가이력'])&&r['단가이력'].length?r['단가이력']:null;
    if(!hs){out.push(e);return;}
    hs.forEach(function(x,i){out.push(Object.assign({},e,{id:e.id+'#'+i,hi:i,vals:Object.assign({},v,{price:bdTr(x['단가']),from:bdTr(x['적용시작일'])})}));});
  });
  return out;
}
function bdDiff(key,a,b){   /* 이 메뉴 칸 중 값이 다른 칸 키(읽기 전용 칸 = 자재에서 채우는 품명·규격·단위는 안 봄) */
  return BYKEY[key].fields.filter(function(f){if(f.ro)return false;if(f.type==='check')return !!a[f.k]!==!!b[f.k];
    var x=bdTr(a[f.k]),y=bdTr(b[f.k]);if(f.type==='number'&&x!==''&&y!=='')return Number(x)!==Number(y);return x!==y;}).map(function(f){return f.k;});
}
function bdOld(a,b){return (a.status==='오류')-(b.status==='오류')||(String(b.createdAt||'')<String(a.createdAt||'')?-1:1);}
function bdDocOf(key,vn,e){
  var a=data[key]||[],mine=function(r){return bdOwn(r,vn,e.key);};   /* v544 출처 */
  if(key==='classes'){var p=clsPath(e.vals),m=a.filter(function(r){return r.kind==='자재'&&clsPath(r)===p;}).sort(bdOld)[0];if(m)return m;
    return a.filter(function(r){return r.kind==='자재'&&r.status==='오류'&&bdOwn(r,vn)&&[].concat(r.bd['열쇠']||[]).some(function(k){return (e.keys||[]).indexOf(k)>=0;});}).sort(bdOld)[0]||null;}   /* v287 오류 분류를 매입현황에서 고쳐 경로가 바뀌면 그 오류 문서를 고쳐 다시 대기 */
  if(key==='materials'){var cd=bdTr(e.vals.code),nm=bdTr(e.vals.name);return a.filter(mine).sort(bdOld)[0]||(cd?a.filter(function(r){return r.status==='완료'&&!ylwGone(r)&&bdTr(r.code)===cd&&bdTr(r.name)===nm;})[0]:null)||null;}   /* v299 폼에 완료로 있는 같은 자재번호·자재명 = 있음 */
  var k=purKey(e.vals),hi=e.hi==null?null:e.hi;return a.filter(function(r){return purKey(r)===k&&(r.status!=='오류'||mine(r));}).sort(bdOld)[0]||
    a.filter(function(r){return mine(r)&&(r.bd['이력']==null?null:r.bd['이력'])===hi;}).sort(bdOld)[0]||null;   /* v312 품번으로 못 찾으면 줄 열쇠(bd.거래처·열쇠·이력)로 — 일괄등록 「수정」으로 품번이 바뀐 문서도 그 줄로 이어짐 */
}
function bdState(key,vn,e,ctx){
  var s=BYKEY[key],d=bdDocOf(key,vn,e),st={t:'new',doc:d,diff:[],errs:[],ok:false,why:'',tmp:'',with:''};
  if(d&&key==='classes'&&d.status!=='오류')st.t='have';
  else if(d&&d.bd&&d.bd['지문']===e.fp&&(d.bd['이력']==null?null:d.bd['이력'])===(e.hi==null?null:e.hi))st.t='have';
  else if(d){st.diff=bdDiff(key,e.vals,d);st.t=st.diff.length||(d.status==='오류'&&d.bd&&key!=='classes')?'chg':'have';}   /* v287 오류 문서 + 지문 바뀜 = 다시 대기 */
  var E=st.errs,add=function(k,m){E.push({k:k,m:m});};
  s.fields.forEach(function(f){var v=bdTr(e.vals[f.k]);
    if(f.type!=='check'&&(f.req||(key==='purprices'&&f.k==='code'))&&!v)add(f.k,f.label+' 빈칸');
    else if(v&&f.opts&&f.opts.indexOf(v)<0)add(f.k,f.label+' 목록 밖 값');});
  var ce=bdClsErrs(e.c,ctx.sm);if(key!=='purprices')st.tmp=bdClsTmp(e.c,ctx.sm);   /* v278 막지 않음 */
  if(key==='classes')ce.forEach(function(x){add(BD_CK[x.n],x.m);});
  if(key==='materials'){
    ce.forEach(function(x){add('small',x.m);});
    if(/\*\s*$/.test(String(e.vals.name||'')))add('name','자재명 끝 *');
    var code=bdTr(e.vals.code);
    if(code){var o=(ctx.codes[code]||[]).filter(function(x){return x!==vn+'|'+e.key;}),od=(data.materials||[]).filter(function(r){return r.status!=='오류'&&r!==st.doc&&bdTr(r.code)===code&&!bdOwn(r,vn,e.key);});
      if(o.length)add('code','자재번호 겹침('+o.map(function(x){return x.replace('\t',' ').trim();}).join(' · ')+')');
      else if(od.length)add('code','자재번호 겹침(저장된 자재 「'+(od[0].name||'')+'」)');}
    if(e.vals.small&&!ce.length&&!clsOf('자재',e.vals.small)&&!(ctx.virt&&ctx.virt.cls[e.vals.small]&&(st.with='분류와 함께')))add('small','분류 없음 — 품목대중소분류정의 먼저');
  }
  var vk=bdVkind(vn),io=bdTr(e.vals.io),cu=bdTr(e.vals.cur);   /* v309 거래처종류로 방향 — 해외 = 외자·직수입·외화 / 국내 = 외자·직수입·외화 아님 */
  if(vk==='해외'){if(key==='materials'&&io!=='외자')add('io','내외자구분 「'+io+'」 — 해외매입거래처');
    if(key==='purprices'){if(io!=='직수입')add('io','내외자구분 「'+io+'」 — 해외매입거래처');if(!cu||cu==='KRW')add('cur','통화 「'+cu+'」 — 해외매입거래처');}}
  else if(vk==='국내'){if(key==='materials'&&io==='외자')add('io','내외자구분 「외자」 — 국내매입거래처');
    if(key==='purprices'){if(io==='직수입')add('io','내외자구분 「직수입」 — 국내매입거래처');if(cu&&cu!=='KRW')add('cur','통화 「'+cu+'」 — 국내매입거래처');}}
  if(key==='purprices'){
    if(e.vals.price&&!impNum(e.vals.price))add('price','단가 숫자 아님');
    if(e.vals.from&&!/^\d{4}-\d{2}-\d{2}$/.test(e.vals.from))add('from','적용시작일 날짜 꼴 아님');
    if(e.vals.vendor&&(LISTS['dl-purvendors']||[]).indexOf(e.vals.vendor)<0)add('vendor','구매거래처 미등록');
    if(e.vals.code){var ms=(data.materials||[]).filter(function(r){return r.status!=='오류'&&bdTr(r.code)===e.vals.code;});
      if(!ms.length){if(!(ctx.virt&&ctx.virt.mat[e.vals.code]&&(st.with='자재등록과 함께')))add('code','자재 없음 — 자재등록 먼저');}
      else if(ms.every(function(r){return r.bd&&!bdOwn(r,vn,e.key);}))add('code','자재번호 겹침(다른 줄 자재 「'+(ms[0].name||'')+'」)');}
  }
  if(st.t==='chg'&&d){if(d.status==='진행중')st.why='진행중 — 끝난 뒤 다시';else if(!(d.status==='대기'||d.status==='오류')||hasEdit(d))st.why='영림원에 있음 — 저장한 항목 「수정」으로';}
  st.ok=st.t!=='have'&&!E.length&&!st.why;
  return st;
}
/* v299 사장님 11-19 「자그럼 입력폼에서 해당 입력이 있는지 먼저 확인하고 선입력 되어야할것부터 순차적으로 입력작업이 되도록 해줘」
   있음 = 폼 erp_* 에 같은 것이 있음(분류 경로 · 자재번호+자재명 완료 · 구매거래처+품번+적용시작일) → 등록에서 빠짐(영림원 조회 안 함, 폼↔영림원 1:1).
   차례 = 분류(대 → 중 → 소) → 자재등록 → 구매단가등록. 자재는 그 자재소분류 분류가 폼에 완료일 때만, 구매단가는 그 품번 자재가 완료일 때만 차례 — 아니면 대기로 남김(기다림).
   분류 문서의 단계 = 폼 완료 분류에 대분류가 없으면 대 · 대>중이 없으면 중 · 그 밖 소. 대기 표 줄 = 차례(파랑) / 기다림(흐림), 까닭은 마우스. */
function bdDoneCls(){return (data.classes||[]).filter(function(r){return r.kind==='자재'&&r.status==='완료'&&!ylwGone(r);});}
function bdClsLv(c,D){var b=bdTr(c.big),m=bdTr(c.mid);D=D||bdDoneCls();
  if(!D.some(function(r){return bdTr(r.big)===b;}))return 0;
  if(!D.some(function(r){return bdTr(r.big)===b&&bdTr(r.mid)===m;}))return 1;return 2;}
var BD_LV=['대분류','중분류','소분류'];
function bdGate(k,dd,D){   /* {ok, lv?, why} — 앞 단계가 폼에 완료인가 */
  if(k==='classes'){var lv=bdClsLv(dd,D);return {ok:true,lv:lv};}
  if(k==='materials'){var p=bdTr(dd.small),ok=!!p&&D.some(function(r){return clsPath(r)===p;});return {ok:ok,why:ok?'':'품목대중소분류정의 완료 전 — '+(p||'자재소분류 빈칸')};}
  var c=bdTr(dd.code),m=(data.materials||[]).some(function(r){return r.status==='완료'&&!ylwGone(r)&&bdTr(r.code)===c;});
  return {ok:m,why:m?'':'자재등록 완료 전 — '+(c||'품번 빈칸')};
}
function bdTurns(rs){   /* rs = 대기 표 줄 [{k,d,st}] → 줄마다 o.g·o.turn, 돌려줌 = {cur:단계 key|'', lv, n:{key:{ok,wait}}, lvn:[대,중,소]} */
  var D=bdDoneCls(),n={},lvs=[{},{},{}];
  BD_ORDER.forEach(function(k){n[k]={ok:0,wait:0};});
  rs.forEach(function(o){o.g=bdGate(o.k,o.d,D);n[o.k][o.g.ok?'ok':'wait']++;
    if(o.k==='classes'){var b=bdTr(o.d.big),m=bdTr(o.d.mid);if(o.g.lv===0)lvs[0][b]=1;if(o.g.lv<=1)lvs[1][b+CLS_SEP+m]=1;lvs[2][o.d.id]=1;}});
  var cur=BD_ORDER.filter(function(k){return n[k].ok;})[0]||'',lv=null;
  if(cur==='classes')lv=Math.min.apply(Math,rs.filter(function(o){return o.k==='classes';}).map(function(o){return o.g.lv;}));
  rs.forEach(function(o){o.turn=o.k===cur&&o.g.ok&&(cur!=='classes'||o.g.lv===lv);
    if(!o.turn&&o.g.ok)o.g.why=o.k===cur?BD_LV[lv]+' 먼저':BYKEY[cur].title+' 먼저';});
  return {cur:cur,lv:lv,n:n,lvn:lvs.map(function(x){return Object.keys(x).length;})};
}
function bdRedraw(){if(머리없음)return;if(bdrDraw&&cur==='bdreg')bdrDraw();if(mixDraw&&cur==='bdmix')mixDraw();if(wipDraw&&cur==='materials')wipDraw();if(iwInDraw&&cur==='itemwcs')iwInDraw();if(yinDraw&&yinCfg(cur))yinDraw();mixResSync();iwResSync();yinResSync();clearTimeout(NW_SKIP_T);NW_SKIP_T=setTimeout(nwSkipSync,2000);bdCopyPub();bdResSync();bdClsPub();bdFlowPub();}   /* v287 결과·분류 목록 올리기 · v305 어느 메뉴에서든(읽힌 단계만) */
/* v279 사장님 「이거 하나 연결로 모두 입력되게 입력폼에 준비해 달라」 — 거래처 하나 → 분류 → 자재등록 → 구매단가등록 대기를 한 번에.
   미리 보기(bdPlan) = 앞 단계에서 넘길 줄을 「있는 것」으로 치고(ctx.virt) 뒤 단계 빨간 줄을 셈 → 앞 단계가 빠진 줄은 뒤 단계에서도 빠짐(분류 없음·자재 없음).
   넘기기(bdRunAll) = 단계마다 실제 자료로 다시 셈해 차례로 넘김(dataPut 으로 앞 단계 문서가 바로 보임). 메뉴별 단추·알림은 그대로. */
var BD_ORDER=['classes','materials','purprices'];
function bdPushOne(key,V,x){   /* 한 줄 → 대기(새 줄 = 새 문서, 바뀐 줄 = 대기·오류 문서 고침). 결과 BD.sent/BD.fail. true = 넘김 */
  var s=BYKEY[key],e=x.e,id=key+'|'+V.vn+'|'+e.id,now=new Date().toISOString(),bd={'출처':BD_SRC,'거래처':V.vn,'판':V.pan,'받은때':now};if(V.kind)bd['거래처종류']=V.kind;
  if(key==='classes'){bd['열쇠']=e.keys;bd['지문']=e.fps;}else{bd['열쇠']=e.key;bd['지문']=e.fp;if(e.hi!=null)bd['이력']=e.hi;}
  var nv=normVals(s,e.vals);delete BD.fail[id];
  if(x.st.t==='new')return stepAdd(s,Object.assign(nv,{bd:bd})).then(function(r){var doc=Object.assign({id:r.id},r.doc);dataPut(key,doc,{id:r.id});BD.sent[id]=1;return true;},function(er){BD.fail[id]='넘기지 못함: '+errText(er);return false;});
  return db.collection('erp_'+key).doc(x.st.doc.id).updateIf(function(cur){
    if(!(cur.status==='대기'||cur.status==='오류')||hasEdit(cur))return null;
    var o=Object.assign({},nv);if(s.fillDoc)s.fillDoc(o);o.status='대기';o.agentNote='';o.bd=bd;return o;
  }).then(function(ok){if(ok){BD.sent[id]=1;return true;}BD.fail[id]='넘기지 못함: 그 사이 입력 작업자가 처리를 시작했습니다';return false;},function(er){BD.fail[id]='넘기지 못함: '+errText(er);return false;});
}
function bdLab(key,e){return key==='classes'?(bdPath(e.c)||'(분류 빈칸)'):[e.vals.name||String(e.key||'').replace('\t',' ').trim(),key==='purprices'&&e.hi!=null?e.vals.from:''].filter(Boolean).join(' · ');}
function bdWhy(st){return st.errs.map(function(q){return q.m;}).concat(st.why?[st.why]:[]).join(' · ');}
function bdDrop(g,bad){   /* 자재등록에서 빠진 줄(열쇠)은 구매단가등록에서도 뺌 */
  if(g.key!=='purprices')return g;
  g.go=g.go.filter(function(x){if(!bad[x.e.key])return true;x.st=Object.assign({},x.st,{ok:false,why:'자재등록에서 빠짐'+(typeof bad[x.e.key]==='string'?' — '+bad[x.e.key]:'')});g.skip.push(x);return false;});return g;
}
function bdPlan(vn,real,only,bad){   /* [{key,go:[{e,st}],skip:[{e,st}],have:N}] — real = 실제 자료만(넘길 때) · only = 그 단계만 · bad = 자재에서 빠진 열쇠 */
  var d=bdVendors().filter(function(x){return x.id===vn;})[0];if(!d)return null;
  var virt={cls:{},mat:{}};bad=bad||{};
  return BD_ORDER.filter(function(k){return !only||k===only;}).map(function(key){
    var ctx=bdCtx();if(!real)ctx.virt=virt;
    var rows=bdEntries(key,d).map(function(e){return {e:e,st:bdState(key,vn,e,ctx)};});
    var go=rows.filter(function(x){return x.st.ok;}),skip=rows.filter(function(x){return x.st.t!=='have'&&!x.st.ok;});
    if(key==='materials')skip.forEach(function(x){bad[x.e.key]=bdWhy(x.st)||'빠짐';});
    if(key==='purprices')skip.forEach(function(x){if(bad[x.e.key])x.st.errs=x.st.errs.map(function(q){return /^자재 없음/.test(q.m)?{k:q.k,m:'자재등록에서 빠짐 — '+bad[x.e.key]}:q;});});   /* v280 진짜 까닭 */
    if(key==='purprices'){var gg=bdDrop({key:key,go:go,skip:skip},bad);go=gg.go;skip=gg.skip;}
    go.forEach(function(x){if(key==='classes')virt.cls[clsPath(x.e.vals)]=1;if(key==='materials')virt.mat[bdTr(x.e.vals.code)]=1;});
    return {key:key,go:go,skip:skip,have:rows.length-go.length-skip.length,rows:rows};
  });
}
/* ---------- v281 구매자재 일괄등록 (기본입력 박스, 5 자재등록 다음) ----------
   사장님 11-17 「입력폼에 구매자재 일괄등록 이라는 메뉴 만들어 이 양식(보드/엣지 매입현황 영림원보내기)을 받아 등록대기 시키게 하세요. 그 외 다른 부분에 세팅된 이 양식 받아주는 부분은 모두 삭제하세요.」
   화면 = ① 거래처 고르기 ② 확인 결과(넘길 N · 못 넘길 N · 못 넘길 줄과 이유) ③ 「등록대기」. 미리 보기 표·새 줄/바뀐 줄 배지 없음(v277~v280 세 메뉴의 단추·상자·「한 번에」 표는 지움).
   셈 = bdPlan(같은 거래처 분류 → 자재등록 → 구매단가등록, 앞 단계에서 함께 넘길 줄은 있는 것으로 봄) · 넘기기 = bdRun(단계마다 실제 자료로 다시 셈 → bdPushOne).
   이미 대기·진행중·완료이고 바뀌지 않은 줄 = 안 넘김(받은 기록 = 문서 bd 칸) · 바뀐 줄 = 대기·오류 문서면 고쳐 다시 대기, 진행중·완료면 못 넘길 줄(이유). 구매단가 = 마지막 단가만(BD.mode 'last', 임시). */
var BDR={vn:'',msg:'',bad:false,busy:false,fail:'',done:false};   /* v306 done = 완료 표 펼침 */
/* v284 사장님 「등록대기는 전부 들어가거나 전부 안 들어가게」(11-17 17:04 v281 로 양지데코 자재 17건만 들어가고 분류·구매단가는 안 들어간 일) —
   넘길 줄(bdPlan 미리 셈 그대로)을 한 트랜잭션(db.updateAll)으로: 새 줄 = 새 문서($set, id 를 미리 만듦) · 바뀐 줄 = 대기·오류 문서 고침.
   하나라도 실패(권한·그 사이 상태 바뀜·저장소 오류)하면 아무것도 안 남는다. createdAt 은 분류 → 자재 → 구매단가 차례로 1ms 씩. */
function bdNewId(){var c='ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789',a=new Uint8Array(20),s='';(window.crypto||window.msCrypto).getRandomValues(a);for(var i=0;i<20;i++)s+=c[a[i]%62];return s;}
/* v287 사장님 「분류 규칙을 공유하고, 결과를 돌려주고, 오류건을 다시 보낼 수 있게」 —
   ① 결과: 공개 창고 발주역입력_영림원폼/{거래처} 의 `결과.{열쇠}` = {분류:{상태,이유,때}, 자재:{상태,이유,때,자재번호}, 구매단가:{상태,이유,때}}
      상태 = 대기·진행중·완료·오류(수정대기 → 대기) · 이유 = 오류일 때 agentNote(300자까지) · 때 = doneAt|updatedAt|createdAt.
      줄마다 이 메뉴의 셈과 같은 문서(bdDocOf)로 · 바뀐 칸만 칸 경로로(db.pubSet) · `보내기`·다른 칸 안 건드림 · 이 메뉴를 열어 둔 동안 자료가 바뀔 때.
   ② 분류 목록: 발주역입력_영림원폼/_분류 의 `영림원` = {줄:[{대분류,중분류,소분류,코드:'대/중/소'}], 올린때, 출처} — 폼 erp_classes 자재·완료(= 영림원에 있는 것, 11-17 1:1 맞춤) · 바뀌었을 때만 · `줄`·`기억` 안 건드림. */
var BD_RES_ST={'대기':'대기','수정대기':'대기','진행중':'진행중','완료':'완료','오류':'오류'},BD_RES_BUSY={},BD_CLS_SIG='';
function bdResOf(dd,mat){if(!dd)return null;var o={'상태':BD_RES_ST[dd.status]||'대기','이유':dd.status==='오류'?String(dd.agentNote||'').slice(0,300):'','때':String(dd.doneAt||dd.updatedAt||dd.createdAt||'')};if(mat)o['자재번호']=bdTr(dd.code);return o;}
/* v305 사장님 11-20 「영림원에서 영림원 등록 대기중 되면 얘도 대기중되고 영림원 입력완료되면 얘도 입력완료되고 이렇게」 —
   이 메뉴를 안 열어도: 보내기를 늘 지켜보고, 어느 메뉴에서든 읽힌 단계(data 있음·읽기 실패 WERR 아님)만 맞춤(안 읽힌 단계 칸은 안 건드림).
   폼 창이 없을 때 = 입력 작업자가 상태를 바꾼 뒤 입력작업자/스크립트/결과맞추기.py(이 셈과 같음 — 바꾸면 둘 다). */
var BD_ST_KEY={'분류':'classes','자재':'materials','구매단가':'purprices'};
function bdSentKeys(vn){   /* v307 등록대기로 넘긴 줄 열쇠 {열쇠:1} = 읽힌 단계의 bd 문서(거래처 같음) 열쇠 */
  var o={};BD_ORDER.forEach(function(k){(data[k]||[]).forEach(function(r){if(!bdOwn(r,vn))return;   /* v544 구매+가공품목 문서 열쇠 = 넘긴 줄 아님 */var x=r.bd['열쇠'];(Array.isArray(x)?x:[x]).forEach(function(y){if(y!=null)o[y]=1;});});});
  return o;
}
function bdResSync(){
  var on={};Object.keys(BD_ST_KEY).forEach(function(st){var k=BD_ST_KEY[st];if(data[k]!=null&&!WERR[k])on[st]=1;});
  if(!db||!db.pubSet||!BD.docs||!Object.keys(on).length)return;
  bdVendors().forEach(function(d){
    if(BD_RES_BUSY[d.id])return;
    /* v307 사장님 11-20 「입력폼 신호는 대기 입력을 했을때 부터 받아오는거야」「고쳐」 — 결과는 이 메뉴에서 등록대기로 넘긴 줄(그 줄 열쇠가 든 bd 문서가 있는 줄)만.
       넘긴 적 없는 줄은 같은 분류·자재가 폼에 완료로 있어도 결과 없음(옛 칸 지움). 세 단계가 다 읽혔을 때만 「안 넘김」으로 가름(아니면 그 줄은 안 건드림) */
    var sent=bdSentKeys(d.id),all=Object.keys(on).length===3;
    var R={},put=function(k,st,v){if(!v||!sent[k])return;(R[k]=R[k]||{})[st]=v;};
    if(on['분류'])bdEntries('classes',d).forEach(function(e){var v=bdResOf(bdDocOf('classes',d.id,e));(e.keys||[]).forEach(function(k){put(k,'분류',v);});});
    if(on['자재'])bdEntries('materials',d).forEach(function(e){put(e.key,'자재',bdResOf(bdDocOf('materials',d.id,e),1));});
    if(on['구매단가'])bdEntries('purprices',d).forEach(function(e){put(e.key,'구매단가',bdResOf(bdDocOf('purprices',d.id,e)));});
    var old=d['결과']||{},pairs=[];
    Object.keys(R).forEach(function(k){Object.keys(R[k]).forEach(function(st){if(JSON.stringify((old[k]||{})[st]||null)!==JSON.stringify(R[k][st]))pairs.push([['결과',k,st],R[k][st]]);});});
    /* v304 사장님 11-20 「고쳐」(양지데코 영림원·폼 문서를 지웠는데 매입현황은 등록완료 14·오류건 3 그대로) — 보낼 줄인데 그 단계 폼 문서가 없으면 옛 결과 칸을 지움(= 아직 안 넣음) */
    bdLive(d).forEach(function(r){var k=r['열쇠'],o=old[k];if(!o||typeof o!=='object')return;if(!sent[k]&&!all)return;   /* v307 안 넘긴 줄 = 세 단계 다 읽혔을 때 모두 지움 */
      ['분류','자재','구매단가'].forEach(function(st){if((on[st]||!sent[k])&&o[st]&&!(R[k]&&R[k][st]))pairs.push([['결과',k,st],undefined]);});});
    if(!pairs.length)return;
    BD_RES_BUSY[d.id]=1;
    db.pubSet(BD_PATH+'/'+d.id,pairs).then(function(){var o=d['결과']=d['결과']||{};pairs.forEach(function(x){var q=o[x[0][1]]=o[x[0][1]]||{};if(x[1]===undefined)delete q[x[0][2]];else q[x[0][2]]=x[1];});BD_RES_BUSY[d.id]=0;},function(e){BD_RES_BUSY[d.id]=0;console.warn('결과 못 씀',d.id,e);});
  });
}
function bdClsPub(){
  if(!db||!db.pubSet||data.classes==null||WERR.classes)return;
  var cd=(BD.docs||[]).filter(function(x){return x.id==='_분류';})[0];if(!cd)return;
  var rows=(data.classes||[]).filter(function(r){return r.kind==='자재'&&r.status==='완료'&&!ylwGone(r);}).map(function(r){var c=r.ylwCode;return {'대분류':bdTr(r.big),'중분류':bdTr(r.mid),'소분류':bdTr(r.name),'코드':Array.isArray(c)?c.join('/'):bdTr(c)};})
    .sort(function(a,b){return (a['대분류']+'\t'+a['중분류']+'\t'+a['소분류']).localeCompare(b['대분류']+'\t'+b['중분류']+'\t'+b['소분류'],'ko');});
  var sig=JSON.stringify(rows),old=cd['영림원']&&cd['영림원']['줄'];
  if(sig===BD_CLS_SIG||(old&&JSON.stringify(old)===sig))return;
  BD_CLS_SIG=sig;
  db.pubSet(BD_PATH+'/_분류',[[['영림원'],{'줄':rows,'올린때':new Date().toISOString(),'출처':'입력폼 품목대중소분류정의(자재·완료)'}]]).catch(function(e){BD_CLS_SIG='';console.warn('분류 목록 못 씀',e);});
}
/* v313 사장님 11-20 「입력폼에 있는지 확인하고 확인된것들 드롭선택하게 해줘 중요한건 이번 한번이 아니라 이걸 계속 유지 할 수 있는 장치를 만들어야 한다는거야 …」
   공개 사본 BD_PATH/_공정흐름 = {줄:[흐름 이름], 올린때, 출처} — 공정흐름(erp_flows) status 완료·ylwGone 아님, 처음 저장한 차례(createdAt).
   발주역입력/영림원품목등록.html 공정흐름 드롭이 로그인 없을 때 이것을 onSnapshot 으로 읽음. 흐름이 바뀔 때마다(어느 메뉴에서든 refreshAll → bdRedraw) 다르면 씀.
   ⚠ 입력 작업자가 흐름 status 를 바꾸면 입력작업자/스크립트/결과맞추기.py 가 같은 셈으로 맞춤 — 셈을 바꾸면 거기도. 이름만(민감정보 없음). */
var BD_FLOW_SIG='';
function bdFlowRows(fl){var seen={};return (fl||[]).filter(function(r){return r.status==='완료'&&!ylwGone(r)&&bdTr(r.name);})
  .sort(function(a,b){return String(a.createdAt||'').localeCompare(String(b.createdAt||''))||bdTr(a.name).localeCompare(bdTr(b.name),'ko');})
  .map(function(r){return bdTr(r.name);}).filter(function(n){if(seen[n])return false;seen[n]=1;return true;});}
function bdFlowPub(){
  if(!db||!db.pubPut||data.flows==null||WERR.flows||!BD.docs)return;
  var rows=bdFlowRows(data.flows),sig=JSON.stringify(rows),cd=BD.docs.filter(function(x){return x.id==='_공정흐름';})[0];
  if((cd&&JSON.stringify(cd['줄'])===sig)||sig===BD_FLOW_SIG)return;   /* 사본과 같음 · 같은 값을 쓰는 중 */
  BD_FLOW_SIG=sig;
  db.pubPut(BD_PATH+'/_공정흐름',{'줄':rows,'올린때':new Date().toISOString(),'출처':'입력폼 공정흐름유형등록(완료)'}).then(function(){BD_FLOW_SIG='';},function(e){BD_FLOW_SIG='';console.warn('공정흐름 사본 못 씀',e);});
}
function bdNoPerm(){   /* 등록대기를 누를 수 없는 단계(쓰기 권한 없음) 이름들 */
  return BD_ORDER.filter(function(k){return window.ERP_CAN&&!window.ERP_CAN('erp_'+k,'w');}).map(function(k){return BYKEY[k].title;});
}
/* v550 bdDocs = bdRun 의 문서 만들기(받기 상자 「등록대기」 와 영림원품목등록 「등록저장」(rcvWrite) 이 같이 씀) */
function bdDocs(V,P){
  var items=[],t0=Date.now();
  var used={};P.forEach(function(g){g.go.forEach(function(x){var nw=x.st.t==='new'||used[g.key+x.st.doc.id];var id=nw?bdNewId():x.st.doc.id;used[g.key+id]=1;items.push({k:g.key,x:x,id:id,nw:!!nw});});});   /* v287 한 오류 분류 문서를 두 줄이 고치면 둘째는 새 문서 */
  var docs=items.map(function(it,i){
    var s=BYKEY[it.k],e=it.x.e,now=new Date(t0+i).toISOString(),bd={'출처':V.src||BD_SRC,'거래처':V.vn,'판':V.pan,'받은때':now};if(V.kind)bd['거래처종류']=V.kind;
    if(it.k==='classes'){bd['열쇠']=e.keys;bd['지문']=e.fps;}else{bd['열쇠']=e.key;bd['지문']=e.fp;if(e.hi!=null)bd['이력']=e.hi;}
    if(it.x.stage)bd['단계']=it.x.stage;   /* v315 구매+가공품목 단계(원장분류·원장·공정·공정흐름·분류·자재) */
    var o=Object.assign(normVals(s,e.vals),{bd:bd,status:'대기',agentNote:''});
    if(it.nw){o.createdAt=now;o.route=routeOf(s);}
    if(s.fillDoc)s.fillDoc(o);
    return o;});
  return {items:items,docs:docs};
}
function bdCurWhy(items,cur){   /* 쓰기 직전 문서 확인 — 새 문서 있음 · 고칠 문서가 대기·오류 아님 = 까닭 글 */
  for(var i=0;i<items.length;i++){var it=items[i],c=cur[i];
    if(it.nw){if(c)return BYKEY[it.k].title+' 「'+bdLab(it.k,it.x.e)+'」 문서가 이미 있습니다';}
    else if(!c||!(c.status==='대기'||c.status==='오류')||hasEdit(c))return BYKEY[it.k].title+' 「'+bdLab(it.k,it.x.e)+'」 을(를) 그 사이 입력 작업자가 처리하기 시작했습니다';}
  return '';
}
function bdRun(V,P){   /* 돌려줌 = {n} · 실패면 reject(아무것도 안 씀) */
  var why={msg:''},B=bdDocs(V,P),items=B.items,docs=B.docs;
  if(!items.length)return Promise.resolve({n:0});
  return db.updateAll(items.map(function(it){return {c:'erp_'+it.k,id:it.id};}),function(cur){
    why.msg=bdCurWhy(items,cur);if(why.msg)return null;
    return items.map(function(it,i){return it.nw?{$set:docs[i]}:docs[i];});
  }).then(function(ok){
    if(!ok)return Promise.reject(new Error(why.msg||'저장하지 못했습니다'));
    items.forEach(function(it,i){if(it.nw)dataPut(it.k,Object.assign({id:it.id},docs[i]),{id:it.id});});
    return {n:items.length};
  });
}
var bdrDraw=null;
/* v310 사장님 11-20 「아 그러지말고 일괄등록에서 일어난 일이니까 일괄등록에서 수정 할 수 있게 해줘」(MDF3T_N!26 오타) — 등록 상태 표(대기·오류·완료) 줄 「수정」.
   완료 = 저장한 항목 「수정」과 같은 길(editOpen → editSave: 분류 clsEditSave · 자재번호 matEditSave · 그 밖 editPatch → 수정대기 · edit · editLog) — 구매단가도 이 길(품번 잠금).
   대기·오류 = 이 메뉴 bdPushOne 의 대기·오류 문서 고침과 같은 값 고침(normVals · fillDoc · status 대기 · agentNote 비움, bd 칸 그대로) · 진행중·수정대기·수정 오류는 못 고침(까닭 = 마우스).
   열린 수정 칸 = EDITING(저장한 항목과 같은 자리) — 저장·닫기 뒤 renderList 가 이 화면을 다시 그림. */
function bdEdWhy(k,dd){var st=dd.status||'대기';
  if(ylwGone(dd))return '영림원에 없음';
  if(!canCol('erp_'+k,'w'))return '수정 권한 없음';
  if(hasEdit(dd))return st==='오류'?'수정 오류 — 저장한 항목에서 되돌리기·취소':'수정대기 — 입력 작업자 처리 전';
  if(st==='진행중')return '진행중 — 입력 작업자가 넣는 중';
  return st==='완료'||st==='대기'||st==='오류'?'':st;}
/* v311 사장님(분배 방 전달) — 일괄등록 「수정」으로 자재번호·품번을 고치면 매입현황 원본 줄도 같이: 공개 `발주역입력_영림원폼/{bd.거래처}`
   ① `보내기.줄`(열쇠 = bd.열쇠) 자재등록.자재번호(자재만)·구매단가등록.품번 = 옛 번호면 새 번호 → 그 줄 지문(보드매입현황 지문셈과 같은 셈, 11-20 140줄 모두 같음 확인)·고친때 · 보내기 판 +1·고친때
   ② `줄`(보드매입현황 고친 칸, 품목\t규격) 값.m_code = 새 번호(자재만 — 그쪽 품번은 자재번호를 따름) — 안 하면 보드매입현황이 다음 저장 때 옛 번호로 다시 셈.
   옛 번호와 다른 값이 이미 들어 있으면 안 건드림 · 한 트랜잭션(db.pubTx) · 수정 취소 때는 되돌리지 않음. 실패해도 폼 저장은 그대로(알림만). */
var BD_FP_M=['자재명','자재번호','규격','영문명','품목자산분류','자재상태','내외자구분','중요도','기준단위','자재소분류'],
    BD_FP_P=['구매거래처','품명','품번','규격','단위','내외자구분','통화','단가','구매최소수량','구매간격수량','적용시작일','특이사항','제조사','조달일수'];
function bdFpOrd(o,ks){o=o||{};var r={};ks.forEach(function(k){if(k in o)r[k]=o[k];});Object.keys(o).forEach(function(k){if(!(k in r))r[k]=o[k];});return r;}
function bdFp(z){
  var g=z['거래처']||{},c=z['분류']||{};
  var v={'열쇠':z['열쇠'],'상태':z['상태'],'거래처':{'영림원거래처명':g['영림원거래처명']},'분류':{'대분류':c['대분류'],'중분류':c['중분류'],'소분류':c['소분류']},
    '자재등록':bdFpOrd(z['자재등록'],BD_FP_M),'구매단가등록':bdFpOrd(z['구매단가등록'],BD_FP_P),
    '단가이력':(z['단가이력']||[]).map(function(x){return bdFpOrd(x,['단가','적용시작일','첫달','끝달']);})};
  var t=JSON.stringify(v),h1=0xdeadbeef,h2=0x41c6ce57;
  for(var i=0;i<t.length;i++){var ch=t.charCodeAt(i);h1=Math.imul(h1^ch,2654435761);h2=Math.imul(h2^ch,1597334677);}
  h1=Math.imul(h1^(h1>>>16),2246822507)^Math.imul(h2^(h2>>>13),3266489909);
  h2=Math.imul(h2^(h2>>>16),2246822507)^Math.imul(h1^(h1>>>13),3266489909);
  return (4294967296*(2097151&h2)+(h1>>>0)).toString(16).padStart(14,'0');
}
function bdSrcCode(k,dd,nv){
  var b=dd&&dd.bd,vn=b&&b['거래처'],key=b&&b['열쇠'],oc=bdTr(dd&&dd.code),nc=bdTr(nv&&nv.code);
  if(!db||!db.pubTx||!vn||typeof key!=='string'||(k!=='materials'&&k!=='purprices')||!oc||!nc||oc===nc)return;
  var now=new Date().toISOString();
  db.pubTx(BD_PATH+'/'+vn,function(D){
    var B=D['보내기'];if(!B||!Array.isArray(B['줄']))return null;var hit=false;
    var zs=B['줄'].map(function(z){if(!z||z['열쇠']!==key)return z;var c=JSON.parse(JSON.stringify(z)),m=c['자재등록']||{},p=c['구매단가등록']||{},on=false;
      if(k==='materials'&&bdTr(m['자재번호'])===oc){m['자재번호']=nc;on=true;}
      if(bdTr(p['품번'])===oc){p['품번']=nc;on=true;}
      if(!on)return z;hit=true;c['지문']=bdFp(c);c['고친때']=now;return c;});
    if(!hit)return null;
    var o={'보내기':Object.assign({},B,{'줄':zs,'판':(Number(B['판'])||0)+1,'고친때':now})};
    if(k==='materials'){var i=key.indexOf('\t'),pm=i<0?key:key.slice(0,i),gy=i<0?'':key.slice(i+1),J=(D['줄']||[]).map(function(z){return JSON.parse(JSON.stringify(z));});
      var r=J.filter(function(z){return z&&z['품목']+'\t'+z['규격']===pm+'\t'+gy;})[0];
      if(!r){r={'품목':pm,'규격':gy,'값':{}};J.push(r);}r['값']=r['값']||{};
      if(!('m_code' in r['값'])||bdTr(r['값'].m_code)===oc){r['값'].m_code=nc;o['줄']=J;o['고친때']=now;}}
    return o;
  }).then(function(ok){if(ok)flash('매입현황 영림원보내기 그 줄도 '+nc+' 로 맞췄습니다.');},function(e){flash('매입현황 영림원보내기 줄은 못 맞췄습니다. '+errText(e),true);});
}
function bdEdOpen(k,dd){
  var s=BYKEY[k],key=k+'/'+dd.id;
  if(EDITING[key]){delete EDITING[key];renderList();return;}
  if(dd.status==='완료'){editOpen(s,dd);if(EDITING[key])EDITING[key].onSaved=function(nv){bdSrcCode(k,dd,nv);};}
  else{var fm=buildForm(s),head={};fm._bdw=1;fm.submit.textContent='수정 저장';
    s.fields.forEach(function(f){if(f.k in dd)head[f.k]=dd[f.k];});fm.fill(head,[]);
    fm.el.classList.add('editform');
    fm.submit.after(h('button',{type:'button',class:'btn',on:{click:function(){delete EDITING[key];renderList();}}},'닫기'));
    fm.el.addEventListener('submit',function(e){e.preventDefault();bdWaitSave(s,dd.id,fm,dd);});
    EDITING[key]=fm;renderList();}
  var f=EDITING[key];if(f)setTimeout(function(){if(f.el.isConnected)f.el.scrollIntoView({block:'nearest'});},0);
}
function bdWaitSave(s,id,fm,od){
  var say=function(t,bad){fm.msg.textContent=t;fm.msg.className='msg'+(bad?' bad':'');};
  if(!db){say('저장소에 연결되지 않아 저장할 수 없습니다.',true);return;}
  var res=fm.collect();
  if(!res.ok){say(res.fmt?res.fmt:'필수 항목 '+res.count+'곳이 비어 있습니다.',true);if(res.first)res.first.focus();return;}
  var nv=normVals(s,res.value);
  var dupM=s.saveCheck?s.saveCheck(nv,id):'';if(dupM){say(dupM,true);return;}
  fm.submit.disabled=true;
  db.collection('erp_'+s.key).doc(id).updateIf(function(cur){
    if(!(cur.status==='대기'||cur.status==='오류')||hasEdit(cur))return null;
    var o=Object.assign({},nv);if(s.fillDoc)s.fillDoc(o);o.status='대기';o.agentNote='';return o;
  }).then(function(ok){
    fm.submit.disabled=false;
    if(!ok){say('그 사이 입력 작업자가 처리를 시작해 저장하지 않았습니다.',true);return;}
    if(od)bdSrcCode(s.key,od,nv);   /* v311 옛 번호 = 연 때 문서 */
    delete EDITING[s.key+'/'+id];renderList();flash('저장했습니다. 대기 상태로 쌓였습니다.');
  },function(e){fm.submit.disabled=false;say('저장하지 못했습니다. '+errText(e),true);});
}
function renderBdReg(){
  BDR.done=false;   /* v306 화면 다시 열면 완료 접힘 */
  bulk=null;listBox=null;listBox2=null;sheetDraw=null;ifRefresh=null;form=null;
  var vRow=h('div',{class:'wcpicks bdvn',role:'group','aria-label':'거래처'}),res=h('div',{}),msg=h('span',{class:'msg','aria-live':'polite'});
  var goBtn=h('button',{type:'button',class:'btn primary'},'등록대기');
  function draw(){
    if(BD.err){vRow.replaceChildren();res.replaceChildren(BD.err);goBtn.hidden=true;return;}
    if(!BD.docs){vRow.replaceChildren();res.replaceChildren('불러오는 중');goBtn.hidden=true;return;}
    var vs=bdVendors();
    vRow.replaceChildren.apply(vRow,vs.map(function(d){var on=d.id===BDR.vn;
      return h('button',{type:'button',class:'btn small wcpick'+(on?' primary':''),'aria-pressed':on?'true':'false',disabled:BDR.busy,on:{click:function(){BDR.vn=on?'':d.id;BDR.msg='';BDR.fail='';BDR.done=false;draw();}}},d.id);}));
    var d=vs.filter(function(x){return x.id===BDR.vn;})[0];
    msg.textContent=BDR.msg;msg.className='msg'+(BDR.bad?' bad':'');
    if(!d){res.replaceChildren();goBtn.hidden=true;return;}
    var P=bdPlan(d.id),go=0,skip=[],have=0;
    P.forEach(function(g){go+=g.go.length;have+=g.have;g.skip.forEach(function(x){skip.push({k:g.key,x:x});});});
    var hv=P.map(function(g){return g.rows.filter(function(x){return x.st.t==='have'&&x.st.doc&&x.st.doc.status==='완료';}).length;});hv.n=hv.reduce(function(a,b){return a+b;},0);
    var vk=bdVkind(d.id);   /* v309 거래처종류(폼 거래처등록) */
    var cnt=h('div',{class:'lsinfo bdrcnt'},vk?h('span',{},vk+'매입거래처'):'',h('span',{},'넘길 '+go),h('span',{class:skip.length?'bdbad':''},'못 넘길 '+skip.length));   /* v299 폼에 완료로 있음 = 등록에서 빠짐(대기·오류로 넘긴 줄은 아래 표) */
    /* v282 사장님 「아니 양지데코 누르면 뭐가 등록될지는 보여줘야 될거아냐」 — 등록될 줄을 단계별로(영림원 칸 이름 그대로) · 못 넘길 줄과 이유 · 이미 넘김은 접어 둠. 표는 .tw 안 가로 스크롤 + 위 스크롤 줄(hbarFor) */
    var tbl=function(heads,rows){var tw=h('div',{class:'tw'},h('table',{},h('thead',{},h('tr',{},heads.map(function(x){return h('th',{},x);}))),h('tbody',{},rows)));return [hbarFor(tw),tw];};
    var F=function(k,ks){return ks.map(function(c){return (BYKEY[k].fields.filter(function(f){return f.k===c;})[0]||{}).label||c;});};
    var BDR_COLS={classes:['big','mid','name'],materials:['name','code','spec','unit','small'],purprices:['code','name','price','from']};
    var parts=[cnt];
    P.forEach(function(g,i){if(!g.go.length)return;var ks=BDR_COLS[g.key];
      parts.push(h('h3',{class:'bdrh'},(i+1)+'. '+BYKEY[g.key].title+' '+g.go.length));
      var D0=g.key==='classes'?bdDoneCls():null;   /* v299 대·중분류가 폼 완료 분류에 있으면 그 칸 = 있음(초록) */
      parts=parts.concat(tbl(F(g.key,ks),g.go.map(function(x){var lv=D0?bdClsLv(x.e.vals,D0):3;
        return h('tr',{},ks.map(function(c,j){var hv=D0&&j<2&&j<lv;return h('td',hv?{class:'bdhave',title:BD_LV[j]+' 있음(등록완료)'}:{},bdTr(x.e.vals[c]));}));})));});
    if(skip.length){parts.push(h('h3',{class:'bdrh bdbad'},'못 넘길 줄 '+skip.length));
      parts=parts.concat(tbl(['단계','줄','이유'],skip.map(function(o){return h('tr',{},h('td',{},BYKEY[o.k].title),h('td',{},bdLab(o.k,o.x.e)),h('td',{class:'bdwhy bad'},bdWhy(o.x.st)));})));}
    /* v285 사장님 「입력폼에 구매자재 일괄등록 등록대기 상태 시 어떤 것들이 등록대기 상태인지 보여야 함」 — v283 「이미 있음」 접힘을 이 표 하나로 합침.
       그 거래처 문서 = 넘긴 기록(bd.거래처)이 있는 것 + 보내기 줄과 같은 것으로 맞춘 문서(다른 곳에서 저장한 것 포함) · 대기·진행중·완료·오류·수정대기 모두 · 단계 차례 */
    var STC={classes:['big','mid','name'],materials:['code','name','spec','unit','small'],purprices:['code','name','price','from']},sr=[],seen={};
    P.forEach(function(g){var ds=[];
      g.rows.forEach(function(x){var dd=x.st.doc;if(dd&&dd.id&&!seen[g.key+dd.id]){seen[g.key+dd.id]=1;ds.push(dd);}});
      (data[g.key]||[]).forEach(function(dd){if(dd.id&&((dd.bd&&dd.bd['거래처']===d.id)||(!dd.bd&&g.key==='purprices'&&dd.status==='완료'&&bdTr(dd.vendor)===d.id))&&!seen[g.key+dd.id]){seen[g.key+dd.id]=1;ds.push(dd);}});   /* v549 손으로 넣은 완료 구매단가(bd 없음 · 구매거래처 = 이 거래처)도 완료 묶음에 */
      ds.sort(function(x,y){return String(x.createdAt||'')<String(y.createdAt||'')?-1:1;});
      ds.forEach(function(dd){sr.push({k:g.key,d:dd,st:dd.status||'대기'});});});
    /* v286 사장님 「입력폼 구매자재 일괄등록에서 업체별로 입력완료된 건은 완료 목록으로, 오류 건은 오류로, 대기 건은 대기로 따로 관리되게 해줘」
       — 위 「등록 상태」 표 하나를 status 그대로 셋으로 나눔: 대기(대기·진행중·수정대기) · 오류(이유 = agentNote) · 완료 */
    var SG=[{n:'대기',f:function(st){return st!=='오류'&&st!=='완료';}},{n:'오류',f:function(st){return st==='오류';}},{n:'완료',f:function(st){return st==='완료';}}];   /* v349 완료 뺌 → v548(12-09) 사장님 「구매+가공품 34건: 이거 완료상태 어디서 볼 수 있는데」 · 「이게 구매자재 일괄등록 에 있어야 되는거 아니야?」 — 완료 묶음 다시(v306 처럼 처음 접힘 · 보기만, 수정 단추 없음) */
    if(sr.length){
      parts.push(h('div',{class:'lsinfo bdrcnt'},SG.map(function(G){var n=sr.filter(function(o){return G.f(o.st);}).length;return h('span',{class:G.n==='오류'&&n?'bdbad':''},G.n+' '+n);})));
      SG.forEach(function(G){var rs=sr.filter(function(o){return G.f(o.st);});if(!rs.length)return;var bad=G.n==='오류',wt=G.n==='대기';
        /* v306 사장님 「구매자재 일괄등록   완료건은 눌렀을때 보이게 해줘 펼쳐놓지 말라고」 — 완료 표는 처음 접힘, 머리 누르면 펼침/접힘(거래처 바꿈·화면 다시 열면 접힘) */
        if(G.n==='완료'){var op=BDR.done,tg=function(){BDR.done=!BDR.done;draw();};
          parts.push(h('h3',{class:'bdrh bdfold',role:'button',tabindex:'0','aria-expanded':op?'true':'false',on:{click:tg,keydown:function(e){if(e.key==='Enter'||e.key===' '){e.preventDefault();tg();}}}},(op?'▾ ':'▸ ')+G.n+' '+rs.length));
          if(!op)return;}
        else parts.push(h('h3',{class:'bdrh'+(bad?' bdbad':'')},G.n+' '+rs.length));
        if(wt){var T=bdTurns(rs);   /* v299 차례 = 분류(대 → 중 → 소) → 자재등록 → 구매단가등록 */
          rs.sort(function(x,y){return BD_ORDER.indexOf(x.k)-BD_ORDER.indexOf(y.k)||(y.turn-x.turn)||((x.g.lv||0)-(y.g.lv||0));});
          parts.push(h('div',{class:'bdstep'},BD_ORDER.map(function(k,i){var on=T.cur===k,c=T.n[k];
            return h('span',{class:on?'on':'',title:'차례 '+c.ok+' · 기다림 '+c.wait},(i+1)+'. '+BYKEY[k].title+' '+c.ok,
              k==='classes'&&c.ok?h('small',{},BD_LV.map(function(n,j){return h('b',{class:on&&T.lv===j?'on':''},n+' '+T.lvn[j]);})):'');})));}
        var eds=[];   /* v310 이 묶음에서 열린 수정 칸(표 아래) */
        var dn=G.n==='완료';   /* v548 완료 = 보기만 */
        parts=parts.concat(tbl((bad?['단계','내용','이유']:['단계','내용','상태']).concat(dn?[]:['']),rs.map(function(o){var dd=o.d;
          var ta=wt?{class:o.turn?'bdturn':'bdwait','data-turn':o.turn?'1':'0',title:o.turn?'차례'+(o.k==='classes'?' — '+BD_LV[o.g.lv]:''):(o.g.why||'기다림')}:{};
          var ek=o.k+'/'+dd.id,why=bdEdWhy(o.k,dd),fm=EDITING[ek];
          if(fm&&(why||!!fm._bdw!==(dd.status!=='완료'))){delete EDITING[ek];fm=null;}   /* 그 사이 상태가 바뀌면 수정 칸을 닫는다 */
          if(fm){eds.push(fm.el);ta=Object.assign({},ta,{class:((ta.class||'')+' bded').trim()});}
          return h('tr',ta,h('td',{},BYKEY[o.k].title),h('td',{},STC[o.k].map(function(c){return bdTr(dd[c]);}).filter(Boolean).join(' · ')),
            bad?h('td',{class:'bdwhy bad'},dd.agentNote||''):h('td',{},h('span',{class:'chip '+o.st},o.st)),
            dn?'':h('td',{class:'bdedc',title:why||null},h('button',{type:'button',class:'btn small'+(fm?' primary':''),disabled:!!why,'aria-pressed':fm?'true':'false',on:{click:function(){bdEdOpen(o.k,dd);}}},'수정')));})));
        parts=parts.concat(eds);});}
    parts=parts.concat(bdMixView(d.id,tbl));   /* v547 구매+가공품목 조합·관련 자재 상태(완료 포함, 보기만) */
    res.replaceChildren.apply(res,parts);
    var noPerm=bdNoPerm();   /* v284 권한 없는 단계가 있으면 누르기 전에 막음 */
    if(noPerm.length)res.prepend(h('div',{class:'bdrfail'},'이 계정은 '+noPerm.join(' · ')+' 등록 권한이 없음 — 등록대기를 할 수 없습니다(담당자 관리에서 권한).'));
    if(BDR.fail)res.prepend(h('div',{class:'bdrfail'},BDR.fail));
    goBtn.hidden=false;goBtn.disabled=!go||BDR.busy||noPerm.length>0||regBlocked();goBtn.textContent=go?'등록대기 '+go+'건':'등록대기';goBtn.title=regBlocked()?REGB_T:null;
    goBtn.onclick=function(){
      if(BDR.busy||!go)return;
      if(!db){BDR.msg='저장소에 연결되지 않아 넘기지 못했습니다.';BDR.bad=true;draw();return;}
      if(data.classes==null||data.materials==null||data.purprices==null||data.vendors==null){BDR.msg='분류·자재·구매단가 자료를 읽는 중입니다. 잠시 뒤 다시 눌러 주세요.';BDR.bad=true;draw();return;}
      if(noPerm.length){draw();return;}
      BDR.busy=true;BDR.msg='넘기는 중';BDR.bad=false;BDR.fail='';draw();
      var b=d['보내기'],P2=bdPlan(d.id);   /* 누른 때 다시 셈(보이는 표와 같은 셈) */
      freshCheck().then(function(old){
        if(old)return {old:old};
        return bdRun({vn:d.id,pan:b['판'],kind:bdVkind(d.id)},P2);   /* v309 거래처종류 */
      }).then(function(r){
        BDR.busy=false;
        if(r.old){BDR.msg=r.old;BDR.bad=true;}else{BDR.msg=r.n+'건 등록대기 (분류 → 자재등록 → 구매단가등록 모두 들어감)';BDR.bad=false;}
        draw();renderNav();renderSum();
      },function(e){BDR.busy=false;BDR.msg='';BDR.fail='하나도 등록대기되지 않았습니다 — '+errText(e)+(e&&(e.code==='erp-perm'||/permission/i.test(e.code||e.message||''))?' (쓰기 권한 없음)':'');draw();});
    };
  }
  bdrDraw=function(){if(!BDR.busy)draw();};
  setTimeout(function(){bdResSync();bdClsPub();},0);
  mainEl.replaceChildren(h('section',{class:'card bdreg'},
    h('h2',{},'구매자재 일괄등록'),
    vRow,res,h('div',{class:'row'},goBtn,msg)));
  draw();
}
/* v547(12-09) 사장님 「구매+가공품 34건: 이거 완료상태 어디서 볼 수 있는데」 · 「이게 구매자재 일괄등록 에 있어야 되는거 아니야?」 · 「34건뿐만 아니라 관련 기등록 자재들도 보여야지」 —
   구매자재 일괄등록 거래처 화면 아래 = 그 거래처 구매+가공품목 조합(_가공품목_{거래처} 보내기 줄)마다 단계 상태(품목대중소분류정의·자재등록·구매단가등록 — mixState 그대로, 완료 포함)
   + 관련 자재(원장 · 가공품 · 같은 열쇠로 영림원보내기에서 넘긴 일반가공 자재) = 입력폼 자재등록 문서(영림원 불러옴 포함) 상태. 보기만 · 저장값·등록 흐름 안 바꿈 · 모든 거래처 같은 코드 */
function bdMixView(vn,tbl){
  var V=mixVendors().filter(function(x){return x.vn===vn;})[0];if(!V)return [];
  var rows=mixRows(V.d);if(!rows.length)return [];
  var ST=['분류','자재','구매단가'],chip=function(t){t=BD_RES_ST[t]||t;return t?h('span',{class:'chip '+t},t):'';};
  var comb=function(r){var ts=ST.map(function(st){return BD_RES_ST[mixState(st,vn,r).t]||'';});
    return ts.indexOf('오류')>=0?'오류':ts.every(function(t){return t==='완료';})?'완료':ts.some(function(t){return t==='진행중';})?'진행중':ts.some(Boolean)?'대기':'';};
  var cs=rows.map(comb),out=[];
  out.push(h('h3',{class:'bdrh'},'구매+가공품목 '+rows.length));
  out.push(h('div',{class:'lsinfo bdrcnt'},['대기','진행중','완료','오류'].map(function(n){var c=cs.filter(function(t){return t===n;}).length;return h('span',{class:n==='오류'&&c?'bdbad':''},n+' '+c);})));
  var c0=function(r){var c=r['분류']||{};return [c['대분류'],c['중분류'],c['소분류']].map(bdTr).filter(Boolean).join(' > ');};
  var pp=function(r){var p=mixPP(vn,r)||{};return [bdTr(p['품번']),bdTr(p['단가'])].filter(Boolean).join(' · ');};
  var cell=function(txt,st){return h('td',{},txt,txt&&st?' ':'',chip(st));};
  out=out.concat(tbl(['가공','원장','품목대중소분류정의','자재등록','구매단가등록','상태'],rows.map(function(r,i){var g=r['가공']||{},o=r['원장']||{},m=r['자재등록']||{};
    var S=function(st){return mixState(st,vn,r).t;};
    return h('tr',{},h('td',{},[g['납품제품명'],g['규격']].filter(Boolean).join(' ')),h('td',{},[o['자재번호'],o['자재명']].map(bdTr).filter(Boolean).join(' · ')),
      cell(c0(r),S('분류')),cell([m['자재번호'],m['자재명']].map(bdTr).filter(Boolean).join(' · '),S('자재')),cell(pp(r),S('구매단가')),h('td',{},chip(cs[i])));})));
  /* 관련 자재 — 자재번호마다 한 줄(입력폼 자재등록 문서: 완료 먼저 · 영림원에서 지운 것 뺌) */
  var rel=[],seen={},add=function(kind,code,doc){code=bdTr(code||(doc&&doc.code));if(!code||seen[code])return;seen[code]=1;
    var d=doc||(data.materials||[]).filter(function(x){return !ylwGone(x)&&bdTr(x.code)===code;}).sort(function(a,b){return (b.status==='완료')-(a.status==='완료')||bdOld(a,b);})[0]||null;rel.push({kind:kind,code:code,d:d});};
  rows.forEach(function(r){add('원장',(r['원장']||{})['자재번호']);});
  rows.forEach(function(r){add('가공품',(r['자재등록']||{})['자재번호']);});
  var ks={};rows.forEach(function(r){ks[r['열쇠']]=1;});
  (data.materials||[]).forEach(function(x){if(!ylwGone(x)&&bdOwn(x,vn)&&ks[x.bd['열쇠']])add('일반가공',x.code,x);});
  if(!rel.length)return out;
  out.push(h('h3',{class:'bdrh'},'관련 자재 '+rel.length));
  return out.concat(tbl(['구분','자재번호','자재명','규격','기준단위','품목자산분류','상태'],rel.map(function(x){var d=x.d||{};
    return h('tr',{},h('td',{},x.kind),h('td',{},x.code),h('td',{},bdTr(d.name)),h('td',{},bdTr(d.spec)),h('td',{},bdTr(d.unit)),h('td',{},bdTr(d.asset)),h('td',{},chip(d.status||'')));})));
}
/* ---------- v314 「구매+가공품목」 (기본입력 · 구매자재 일괄등록 다음) · v315 신규 받기 · 상태 돌려줌 · 완료 사본 ----------
   v314 사장님 11-21 「좋아 그럼 구매+가공품목이라는 등록을 각 거래처에 따로 두고, 이곳에서 출발한 발주는 그렇게 처리되도록 현재 가공품목등록의 제목을 바꾸고 페이지를 개선해봐. 입력폼에도 지금 내용을 받아줄 수 있게 해주고」.
   v315 사장님 11-21(분배 방에서 맞춘 것): 원장·분류·공정·공정흐름 칸이 입력폼 완료가 아니면 노랑(신규) → 입력폼이 「등록해야 할 것」으로 알아서 받음 · 상태(등록대기·진행중·등록완료·오류)를 매입현황에 똑같이 · 완료 정보는 늘 실시간.
   구매+가공품목 = 거래처가 원장(민판 등)을 스스로 대고 가공(예: 백색코)해서 납품 · 명세서엔 원장 줄·가공 줄이 따로 · 가공품 = 재공품(11-21 영림원 시험).
   읽는 곳(읽기만) = 공개 창고 BD_PATH/_가공품목_{거래처} 의 `보내기` {판,고친때,줄:[{열쇠,상태,지문,가공{납품제품명,규격,구매거래처,단가},
     원장{자재번호,자재명,규격,기준단위,대분류,중분류,소분류,단가,구매거래처,신규},공정{공정명,신규},공정흐름{이름,신규},
     분류{품목구분,대분류,중분류,소분류,신규},자재등록{자재명,자재번호,규격,품목자산분류,자재상태,기준단위,자재소분류},임시[]}]} — 보드/엣지 매입현황 v1.45.0 이 씀.
   ① 「등록대기」 = 신규만 차례로 한 트랜잭션(bdRun): 원장분류 → 원장(자재 원자재) → 공정 → 공정흐름(이름을 「-」로 나눈 공정 — 흐름 칸 규칙 그대로) → 분류 → 자재(재공품). 문서 bd = {출처 「구매+가공품목」, 거래처, 판, 열쇠, 지문, 단계}.
   ② 결과 = 공개 _가공품목_{거래처}.결과.{열쇠}.{원장분류|원장|공정|공정흐름|분류|자재} = {상태,이유,때} (mixResSync — 어느 메뉴에서든, 결과맞추기.py 도 같은 셈).
   ③ 완료 사본(매입현황이 로그인 없을 때 실시간으로 받음): _자재 {줄:[{자재번호,자재명,규격,기준단위,품목자산분류,대분류,중분류,소분류}]} · _공정 {줄:[공정명]} (· 이미 있는 _분류.영림원 · _공정흐름).
   ④ 「묶음 발주」 = 같은 날 이 순서: 1 원장 구매발주·구매납품(그 거래처 창고) → 2 가공 외주발주·외주납품(가공품 재공품 생김) → 3 자재이동(재단업체 창고).
      폼 문서 = erp_purchases 대기 한 장 + `mix` 칸 — 입력 작업자가 이 문서에서 1→2→3 을 같은 날 넣음(AGENTS 3-10 · 사장님-규칙). 새 컬렉션·규칙 바꿈 없음.
      ⚠ 임시: 원장 창고 = 거래처 이름(등록 방법 1단계 「같은 이름의 창고」) · 재단업체 창고 = PUR_WHS · 반제품 품번 = 손으로 · 원장·가공 수량 따로. */
var MIX_PRE='_가공품목_',MIX_SRC='구매+가공품목';
var MIX={vn:'',busy:false,msg:'',bad:false,fail:'',open:'',f:{}};
var MIX_ST=['원장분류','원장','공정','공정흐름','분류','자재','구매단가'],MIX_KEY={'원장분류':'classes','원장':'materials','공정':'processes','공정흐름':'flows','분류':'classes','자재':'materials','구매단가':'purprices'};   /* v365 구매단가 단계(가공 자재) */
var mixDraw=null;
/* v328 영림원품목등록(발주역입력) 재공품 보내기 = 같은 꼴 줄(공개 _재공품_영림원품목등록.보내기) — 거래처 대신 WIP_VN, 출처 WIP_SRC. 6 자재등록 화면에서 받음(wipInBox) · 구매+가공품목 거래처·발주 박스엔 안 나옴 */
var WIP_ID='_재공품_영림원품목등록',WIP_VN='영림원품목등록',WIP_SRC='영림원품목등록';
function mixSrcOf(vn){return vn===WIP_VN?WIP_SRC:MIX_SRC;}
function mixIdOf(vn){return vn===WIP_VN?WIP_ID:MIX_PRE+vn;}
/* v399(12-03) 사장님 「이곳은 이제 구매품 등록하는곳이 아닌 …」 — 진아산업 단가표는 구매품 보내기가 없어짐: 옛 보내기 줄(창고에 남음)을 구매+가공품목 받기·결과·발주에서 뺌 */
function mixVendors(all){var ok=function(d){return d['보내기']&&Array.isArray(d['보내기']['줄']);};
  var a=(BD.docs||[]).filter(function(d){return d.id.indexOf(MIX_PRE)===0&&d.id!==MIX_PRE+'진아산업'&&ok(d);}).map(function(d){return {vn:d.id.slice(MIX_PRE.length),d:d};}).sort(function(a,b){return a.vn.localeCompare(b.vn,'ko');});
  if(all)(BD.docs||[]).forEach(function(d){if(d.id===WIP_ID&&ok(d))a.push({vn:WIP_VN,d:d});});
  return a;}
function mixRows(d){return d['보내기']['줄'].filter(function(r){return r&&r['상태']==='보냄';});}
function mixDoc(st,vn,k){var src=mixSrcOf(vn);return (data[MIX_KEY[st]]||[]).filter(function(x){var b=x.bd;if(!b||b['출처']!==src||b['거래처']!==vn||(b['단계']||'')!==st)return false;var y=b['열쇠'];return Array.isArray(y)?y.indexOf(k)>=0:y===k;}).sort(bdOld)[0]||null;}
/* 단계 문서 — 이 줄이 넘긴 문서, 없으면 같은 값(분류 경로·자재번호·공정·흐름 이름)의 문서(오류 뺌 — 다른 줄·다른 곳에서 넘긴 것) */
function mixStageDoc(st,vn,r){return mixDoc(st,vn,r['열쇠']);}   /* v316 사장님 「아까 구매+가공품 화면에서 내가 고치라고 했던 것만 고쳐」 — 결과 = 이 줄이 넘긴 문서만(같은 값 다른 문서로 채우던 것 뺌) */
function mixPP(vn,r){var p=r['구매단가등록'];if(!p)return null;p=Object.assign({},p);if(!bdTr(p['구매거래처']))p['구매거래처']=vn;return p;}   /* v365 */
function mixPurHand(vn,r){var pp=mixPP(vn,r),d=pp&&mixPurDone(pp);return d&&!d.bd?d:null;}   /* v391 손으로 넣은 완료 구매단가(bd 없음) = 구매거래처+품번 */
function mixPurDone(pp){var v=bdTr(pp['구매거래처']),cd=bdTr(pp['품번']);return v&&cd?(data.purprices||[]).filter(function(x){return x.status==='완료'&&!ylwGone(x)&&bdTr(x.vendor)===v&&bdTr(x.code)===cd;})[0]||null:null;}
function mixPurOf(code){code=bdTr(code);return code?(data.purprices||[]).filter(function(x){return x.status==='완료'&&!ylwGone(x)&&bdTr(x.code)===code;}).sort(function(a,b){return String(b.from||'').localeCompare(String(a.from||''));})[0]||null:null;}   /* v365 원장 매입처 = 그 원장 완료 구매단가(적용시작일 늦은 것) */
function mixMatDone(code){code=bdTr(code);return code?(data.materials||[]).filter(function(x){return x.status==='완료'&&!ylwGone(x)&&bdTr(x.code)===code;})[0]||null:null;}
function mixNameDone(key,n){n=bdTr(n);return n?(data[key]||[]).filter(function(x){return x.status==='완료'&&!ylwGone(x)&&bdTr(x.name)===n;})[0]||null:null;}
function mixClsHave(c){var v={big:bdTr(c['대분류']),mid:bdTr(c['중분류']),name:bdTr(c['소분류'])},p=clsPath(v);if(!v.big||!v.mid||!v.name)return null;return (data.classes||[]).filter(function(x){return x.kind==='자재'&&x.status!=='오류'&&!ylwGone(x)&&clsPath(x)===p;}).sort(function(a,b){return (b.status==='완료')-(a.status==='완료');})[0]||null;}
/* 한 줄 → {go:[{st,k,e,x}], have:{단계:문서}, why:[]} — 신규 단계만 넘김. 이미 넘긴 문서: 대기·오류 + 지문 다름 = 고쳐 다시 대기 · 완료·진행중 = 그대로 */
function mixPlan(vn,r){
  var why=[],go=[],have={},tmp=r['임시']||[],o=r['원장']||{},pc=r['공정']||{},fl=r['공정흐름']||{},c=r['분류']||{},m=r['자재등록']||{};
  if(tmp.length)why.push('임시 빈칸 — '+tmp.join(' · '));
  var add=function(st,vals,e){var cur=mixDoc(st,vn,r['열쇠']),t;
    if(!cur)t={t:'new'};else if(cur.bd['지문']===r['지문']||!(cur.status==='대기'||cur.status==='오류')){have[st]=cur;return;}else t={t:'old',doc:cur};
    go.push({st:st,k:MIX_KEY[st],x:{e:Object.assign({id:st+'|'+r['열쇠'],key:r['열쇠'],keys:[r['열쇠']],fp:r['지문'],fps:[r['지문']],vals:vals},e||{}),st:t,stage:st}});};
  var clsV=function(x){return {kind:'자재',big:bdTr(x['대분류']),mid:bdTr(x['중분류']),name:bdTr(x['소분류']),use:true};};
  var matV=function(x,asset,state){var v={};BYKEY.materials.fields.forEach(function(f){v[f.k]=fieldDef(f);});
    return Object.assign(v,{name:bdTr(x['자재명']),code:bdTr(x['자재번호']),spec:bdTr(x['규격']),asset:asset,state:state,unit:bdTr(x['기준단위']),small:bdPath(x)});};
  /* v368 사장님 「이걸 바꿔야 하는 거 아니야? 원장이 외부 원장이라고」 — 원장분류·원장은 이 길로 안 넘김(원장 = 그 업체 영림원보내기에서 등록 · 이 줄은 짝만 — 보드매입현황 v1.59.2 는 입력폼 완료 원장만 보냄) */
  /* v365 사장님(11-28) 「한 장의 BOM 아래에 … ① 원장 한 장 … ② 가공 한 장 = 현진 명세의 가공 줄 품목」 · 「재단으로 바꾸세요」 — 구매+가공 = 원장 + 가공 자재(둘 다 원자재) · 재공품 공정·공정흐름은 더 안 넘김(영림원품목등록 재공품 받기는 원래 공정·공정흐름 없음) · 가공 자재 구매단가(보내기 구매단가등록 · 구매거래처 빈칸 = 이 거래처) */
  if(!mixClsHave(c)){add('분류',clsV(c));var fc=clsFormErr('자재',c['대분류'],c['중분류'],c['소분류']);if(fc)why.push('분류 '+fc);}   /* v366 */
  if(!mixMatDone(m['자재번호']))add('자재',matV(Object.assign({},m,{'대분류':c['대분류'],'중분류':c['중분류'],'소분류':c['소분류']}),bdTr(m['품목자산분류'])||'재공품',bdTr(m['자재상태'])||'사용'));
  var pp=mixPP(vn,r);if(pp&&!mixPurDone(pp)){var pv={};BYKEY.purprices.fields.forEach(function(f){pv[f.k]=bdTr(pp[f.label]);});add('구매단가',pv);}
  go.forEach(function(g){if(g.k!=='materials'||g.x.st.t!=='new')return;var cd=g.x.e.vals.code,d=cd&&(data.materials||[]).filter(function(x){return x.status!=='오류'&&bdTr(x.code)===cd;})[0];
    if(d)why.push(g.st+' 자재번호 「'+cd+'」 가 이미 있음');});
  return {go:why.length?[]:go,have:have,why:why};
}
/* 단계 상태 — 완료 자료에 있으면 완료 · 넘긴 문서 상태 · 아니면 '' */
function mixState(st,vn,r){
  var o=r['원장']||{},c=r['분류']||{},m=r['자재등록']||{},done=false;
  if(st==='원장')done=!!mixMatDone(o['자재번호']);else if(st==='원장분류'){var h0=mixClsHave(o);done=!o['신규']||(!!h0&&h0.status==='완료');}
  else if(st==='공정')done=!!mixNameDone('processes',(r['공정']||{})['공정명']);else if(st==='공정흐름')done=!!mixNameDone('flows',(r['공정흐름']||{})['이름']);
  else if(st==='분류'){var h=mixClsHave(c);done=!!h&&h.status==='완료';}else if(st==='자재')done=!!mixMatDone(m['자재번호']);
  else if(st==='구매단가'){var pp=mixPP(vn,r);done=!!(pp&&mixPurDone(pp));}   /* v365 */
  if(done)return {t:'완료'};var d=mixStageDoc(st,vn,r);return d?{t:d.status||'대기',doc:d}:{t:''};
}
/* 결과 돌려줌 — 공개 _가공품목_{거래처}.결과.{열쇠}.{단계} = {상태,이유,때} (바뀐 칸만) */
var MIX_RES_BUSY={};
function mixResSync(){
  if(!db||!db.pubSet||!BD.docs||['classes','materials','processes','flows'].some(function(k){return data[k]==null||WERR[k];}))return;
  mixVendors(1).forEach(function(V){var id=mixIdOf(V.vn);if(MIX_RES_BUSY[id])return;
    var old=V.d['결과']||{},pairs=[];
    mixRows(V.d).forEach(function(r){var k=r['열쇠'];MIX_ST.forEach(function(st){if(st==='구매단가'&&(data.purprices==null||WERR.purprices))return;var d=mixStageDoc(st,V.vn,r)||(st==='구매단가'?mixPurHand(V.vn,r):null),v=d?bdResOf(d):null,ov=(old[k]||{})[st]||null;   /* v391 */
      if(JSON.stringify(ov)!==JSON.stringify(v))pairs.push([['결과',k,st],v||undefined]);});});
    if(!pairs.length)return;
    MIX_RES_BUSY[id]=1;
    nwPub(id,V.d,pairs).then(function(){var o=V.d['결과']=V.d['결과']||{};pairs.forEach(function(x){var q=o[x[0][1]]=o[x[0][1]]||{};if(x[1]===undefined)delete q[x[0][2]];else q[x[0][2]]=x[1];});MIX_RES_BUSY[id]=0;},function(e){MIX_RES_BUSY[id]=0;console.warn('구매+가공품목 결과 못 씀',id,e);});
  });
}
/* 완료 사본 — _자재 · _공정 (다를 때만 통째) · 결과맞추기.py 도 같은 셈 */
var BD_MAT_SIG='',BD_PROC_SIG='';
function bdMatRows(a){var seen={};return (a||[]).filter(function(r){return r.status==='완료'&&!ylwGone(r)&&bdTr(r.code);})
  .map(function(r){var p=String(r.small||'').split(CLS_SEP).map(bdTr);return {'자재번호':bdTr(r.code),'자재명':bdTr(r.name),'규격':bdTr(r.spec),'기준단위':bdTr(r.unit),'품목자산분류':bdTr(r.asset),'대분류':p.length===3?p[0]:'','중분류':p.length===3?p[1]:'','소분류':p.length===3?p[2]:bdTr(r.small)};})
  .sort(function(a,b){return a['자재번호']<b['자재번호']?-1:a['자재번호']>b['자재번호']?1:0;}).filter(function(x){if(seen[x['자재번호']])return false;seen[x['자재번호']]=1;return true;});}
function bdProcRows(a){var seen={},cp=function(x,y){return x<y?-1:x>y?1:0;};return (a||[]).filter(function(r){return r.status==='완료'&&!ylwGone(r)&&bdTr(r.name);})
  .sort(function(a,b){return cp(String(a.createdAt||''),String(b.createdAt||''))||cp(bdTr(a.name),bdTr(b.name));})   /* v317 차례 = 글자 코드(결과맞추기.py 와 같음 — 전엔 한국어 차례라 둘이 번갈아 덮어씀) */
  .map(function(r){return bdTr(r.name);}).filter(function(n){if(seen[n])return false;seen[n]=1;return true;});}
function bdCopyPub(){
  if(!db||!db.pubPut||!BD.docs)return;
  [['materials','_자재',bdMatRows,'입력폼 자재등록(완료)','m'],['processes','_공정',bdProcRows,'입력폼 공정등록(완료)','p']].forEach(function(x){
    if(data[x[0]]==null||WERR[x[0]])return;
    var rows=x[2](data[x[0]]),sig=JSON.stringify(rows),cd=BD.docs.filter(function(d){return d.id===x[1];})[0],cur=x[4]==='m'?BD_MAT_SIG:BD_PROC_SIG;
    if((cd&&JSON.stringify(cd['줄'])===sig)||sig===cur)return;
    if(x[4]==='m')BD_MAT_SIG=sig;else BD_PROC_SIG=sig;
    db.pubPut(BD_PATH+'/'+x[1],{'줄':rows,'올린때':new Date().toISOString(),'출처':x[3]}).then(function(){},function(e){if(x[4]==='m')BD_MAT_SIG='';else BD_PROC_SIG='';console.warn(x[1]+' 사본 못 씀',e);});});
}
/* 묶음 발주를 누를 수 있나 — 못 누르면 까닭 */
/* v365 사장님 「발주·입고는 현진 명세 그대로 원장 줄·가공 줄 두 줄」 · 「원장은 현진에서 또는 다른 업체에서 살 수 있어」 — 묶음 발주 = 구매발주 두 줄(원장 = 그 원장 매입처 · 가공 = 이 거래처, 수량 1:1) */
function mixOrdWhy(vn,r){
  var w=[];['원장','자재','구매단가'].forEach(function(st){if(mixState(st,vn,r).t!=='완료')w.push(st+' 등록완료 아님');});
  if(!mixPurOf((r['원장']||{})['자재번호']))w.push('원장 구매단가 등록완료 아님 — 원장 매입처를 모름');
  if(!canCol('erp_purchases','w'))w.push('구매 입력 쓰기 권한 없음');
  return w;
}
/* v318 사장님 11-21 「그래 그 구조를 진작에 맞춰놔야하고 난 지금 이 구매+가공품목의 이 표가 맞는거냐고 묻고있잖아」 — 구매자재 일괄등록(renderBdReg)과 같은 구조:
   거래처 → 숫자 줄(넘길 · 못 넘길 · 있음) → 영림원 화면별 등록될 줄 표(1. 품목대중소분류정의 · 2. 자재등록 · 공정등록 · 공정흐름유형등록 — 넘길 것만, 이미 입력폼에 있는 원장·공정은 안 나옴)
   → 못 넘길 줄(단계·줄·이유) → 대기·오류·완료 표(이 메뉴로 넘긴 문서, 완료 접힘) → 「등록대기 N건」. 묶음 발주는 그 아래 따로(v314 그대로). */
var MIX_SCR=[{k:'classes',t:'품목대중소분류정의',st:['원장분류','분류'],cols:['big','mid','name']},{k:'materials',t:'자재등록',st:['원장','자재'],cols:['name','code','spec','unit','small']},{k:'processes',t:'공정등록',st:['공정'],cols:['name']},{k:'flows',t:'공정흐름유형등록',st:['공정흐름'],cols:['name']},{k:'purprices',t:'구매단가등록',st:['구매단가'],cols:['vendor','code','name','spec','unit','price']}];   /* v391 사장님 「고쳐 주세요」 — 구매단가도 넘김(분류 → 자재 → 구매단가) */
function mixScrT(k){return (MIX_SCR.filter(function(x){return x.k===k;})[0]||{}).t||k;}
function renderMix(){
  bulk=null;listBox=null;listBox2=null;sheetDraw=null;ifRefresh=null;form=null;MIX.open='';MIX.done=false;
  var vRow=h('div',{class:'wcpicks bdvn',role:'group','aria-label':'거래처'}),res=h('div',{}),msg=h('span',{class:'msg','aria-live':'polite'});
  var goBtn=h('button',{type:'button',class:'btn primary'},'등록대기');
  var tbl=function(heads,rows){var tw=h('div',{class:'tw'},h('table',{},h('thead',{},h('tr',{},heads.map(function(x){return h('th',{},x);}))),h('tbody',{},rows)));return [hbarFor(tw),tw];};
  var lab=function(k,c){return (BYKEY[k].fields.filter(function(f){return f.k===c;})[0]||{}).label||c;};
  var rowLab=function(r){var g=r['가공']||{};return [g['납품제품명'],g['규격']].filter(Boolean).join(' ');};
  function draw(){
    if(BD.err){vRow.replaceChildren();res.replaceChildren(BD.err);goBtn.hidden=true;return;}
    if(!BD.docs){vRow.replaceChildren();res.replaceChildren('불러오는 중');goBtn.hidden=true;return;}
    var vs=mixVendors();
    vRow.replaceChildren.apply(vRow,vs.map(function(x){var on=x.vn===MIX.vn;
      return h('button',{type:'button',class:'btn small wcpick'+(on?' primary':''),'aria-pressed':on?'true':'false',disabled:MIX.busy,on:{click:function(){MIX.vn=on?'':x.vn;MIX.msg='';MIX.fail='';MIX.open='';MIX.done=false;draw();}}},x.vn);}));
    msg.textContent=MIX.msg;msg.className='msg'+(MIX.bad?' bad':'');
    var V=vs.filter(function(x){return x.vn===MIX.vn;})[0];
    if(!V){res.replaceChildren();goBtn.hidden=true;return;}
    var rows=mixRows(V.d),parts=[],skip=[],P=[],seen={};
    var pls=rows.map(function(r){var pl=mixPlan(V.vn,r);if(pl.why.length)skip.push({r:r,why:pl.why});return pl;});
    /* 넘길 것 — 영림원 화면별(같은 값 한 문서, 줄 열쇠는 모두 담음) */
    MIX_SCR.forEach(function(S){var g={key:S.k,go:[]};
      S.st.forEach(function(st){pls.forEach(function(pl){pl.go.forEach(function(x){if(x.st!==st)return;var v=x.x.e.vals,id=x.k+'|'+(x.k==='classes'?clsPath(v):x.k==='materials'?v.code:x.k==='purprices'?bdTr(v.vendor)+'|'+bdTr(v.code):v.name);
        if(x.x.st.t==='new'&&seen[id]){var f=seen[id].e;if(x.k==='classes')f.keys=f.keys.concat(x.x.e.keys);else f.key=[].concat(f.key,x.x.e.key);return;}seen[id]=x.x;g.go.push(x.x);});});});
      if(g.go.length)P.push(g);});
    var go=P.reduce(function(a,g){return a+g.go.length;},0);
    /* v337 사장님 11-25 「구매 가공품목 등록완료건 - 구매+가공품에 대한 완료가 보이게 해주고 나머지 대중소 분류 공정은 해당 폼쪽으로 완료 가 나타나게 해주세요」 — 완료 = 구매+가공품 한 줄(원장+가공 = 재공품) 단위: 그 줄 단계(원장분류·원장·공정·분류·자재)가 모두 폼 완료. 단계 문서 완료는 이 메뉴에 따로 안 늘어놓음(분류·자재·공정 메뉴 쪽) */
    var MIX_DONE_ST=['원장분류','원장','공정','분류','자재'],doneRows=rows.filter(function(r){return MIX_DONE_ST.every(function(st){return mixState(st,V.vn,r).t==='완료';});});
    var have=doneRows.length;
    parts.push(h('div',{class:'lsinfo bdrcnt'},h('span',{},'넘길 '+go),h('span',{class:skip.length?'bdbad':''},'못 넘길 '+skip.length)));
    P.forEach(function(g,i){var S=MIX_SCR.filter(function(x){return x.k===g.key;})[0];
      parts.push(h('h3',{class:'bdrh'},(i+1)+'. '+S.t+' '+g.go.length));
      var D0=g.key==='classes'?bdDoneCls():null;
      parts=parts.concat(tbl(S.cols.map(function(c){return lab(g.key,c);}).concat(g.key==='materials'?['품목자산분류']:[]),g.go.map(function(x){var v=x.e.vals,lv=D0?bdClsLv(v,D0):3;
        return h('tr',{},S.cols.map(function(c,j){var hv=D0&&j<2&&j<lv;return h('td',hv?{class:'bdhave',title:BD_LV[j]+' 있음(등록완료)'}:{},bdTr(v[c]));}).concat(g.key==='materials'?[h('td',{},bdTr(v.asset))]:[]));})));});
    if(skip.length){parts.push(h('h3',{class:'bdrh bdbad'},'못 넘길 줄 '+skip.length));
      parts=parts.concat(tbl(['줄','이유'],skip.map(function(o){return h('tr',{},h('td',{},rowLab(o.r)),h('td',{class:'bdwhy bad'},o.why.join(' · ')));})));}
    /* 대기·오류·완료 — 이 메뉴로 넘긴 문서(bd.출처 구매+가공품목 · 거래처) */
    var STC={classes:['big','mid','name'],materials:['code','name','spec','unit','small'],processes:['name'],flows:['name'],purprices:['vendor','code','name']},sr=[];
    MIX_SCR.forEach(function(S){(data[S.k]||[]).forEach(function(dd){var b=dd.bd;if(b&&b['출처']===MIX_SRC&&b['거래처']===V.vn&&dd.status!=='완료')sr.push({k:S.k,d:dd,st:dd.status||'대기'});});});   /* v337 완료 문서는 줄 단위(아래) */
    sr.sort(function(x,y){return String(x.d.createdAt||'')<String(y.d.createdAt||'')?-1:1;});
    var SG=[{n:'대기',f:function(st){return st!=='오류'&&st!=='완료';}},{n:'오류',f:function(st){return st==='오류';}}];   /* v349 사장님 「근데 왜 구매자재 일괄등록에 엘데코 품목대중소분류정의 완료 건이 보이냐」 — 묶음 화면 = 아직 안 끝난 것만(완료 건·「있음」 수는 그 메뉴·시트로 보기에서만) */
    if(sr.length){
      parts.push(h('div',{class:'lsinfo bdrcnt'},SG.map(function(G){var n=G.n==='완료'?doneRows.length:sr.filter(function(o){return G.f(o.st);}).length;return h('span',{class:G.n==='오류'&&n?'bdbad':''},G.n+' '+n);})));
      SG.forEach(function(G){var rs=sr.filter(function(o){return G.f(o.st);});var bad=G.n==='오류';
        if(G.n==='완료'){if(!doneRows.length)return;var op=MIX.done,tg=function(){MIX.done=!MIX.done;draw();};
          parts.push(h('h3',{class:'bdrh bdfold',role:'button',tabindex:'0','aria-expanded':op?'true':'false',on:{click:tg,keydown:function(e){if(e.key==='Enter'||e.key===' '){e.preventDefault();tg();}}}},(op?'▾ ':'▸ ')+G.n+' '+doneRows.length));
          if(op)parts=parts.concat(tbl(['가공','원장','공정','재공품','상태'],doneRows.map(function(r){var o=r['원장']||{},m=r['자재등록']||{};
            return h('tr',{},h('td',{},rowLab(r)),h('td',{},[o['자재번호'],o['자재명']].filter(Boolean).join(' · ')),h('td',{},bdTr((r['공정']||{})['공정명'])),h('td',{},[m['자재번호'],m['자재명']].filter(Boolean).join(' · ')),h('td',{},h('span',{class:'chip 완료'},'완료')));})));
          return;}
        if(!rs.length)return;
        parts.push(h('h3',{class:'bdrh'+(bad?' bdbad':'')},G.n+' '+rs.length));
        parts=parts.concat(tbl(bad?['단계','내용','이유']:['단계','내용','상태'],rs.map(function(o){var dd=o.d;
          return h('tr',{},h('td',{},mixScrT(o.k)),h('td',{},STC[o.k].map(function(c){return bdTr(dd[c]);}).filter(Boolean).join(' · ')),
            bad?h('td',{class:'bdwhy bad'},dd.agentNote||''):h('td',{},h('span',{class:'chip '+o.st},o.st)));})));});}
    /* v559 사장님 12-13 「입력폼 - 구매+가공품목에 발주목록에 생성되는것들 현진박스로 옮기고 이곳에서 등록완료된 자재로 남아있게 해 꼭 등록저장해야될 목록처럼 보이잖아」 — 묶음 발주 줄·발주 칸·발주 내역 표 뺌 → 거래처 구매 박스(vbPurList: 가공 줄 구매거래처 박스, 5 자재등록 완료 자재만) */
    res.replaceChildren.apply(res,parts);
    if(MIX.fail)res.prepend(h('div',{class:'bdrfail'},MIX.fail));
    var noPerm=P.map(function(g){return g.key;}).filter(function(k){return !canCol('erp_'+k,'w');});
    if(noPerm.length)res.prepend(h('div',{class:'bdrfail'},'이 계정은 '+noPerm.map(function(k){return BYKEY[k].title;}).join(' · ')+' 등록 권한이 없음 — 등록대기를 할 수 없습니다(담당자 관리에서 권한).'));
    goBtn.hidden=false;goBtn.disabled=!go||MIX.busy||noPerm.length>0||regBlocked();goBtn.textContent=go?'등록대기 '+go+'건':'등록대기';goBtn.title=regBlocked()?REGB_T:null;
    goBtn.onclick=function(){
      if(MIX.busy||!go)return;
      if(!db){MIX.msg='저장소에 연결되지 않아 넘기지 못했습니다.';MIX.bad=true;draw();return;}
      if(['classes','materials','processes','flows'].concat(P.some(function(g){return g.key==='purprices';})?['purprices']:[]).some(function(k){return data[k]==null;})){MIX.msg='분류·자재·공정 자료를 읽는 중입니다. 잠시 뒤 다시 눌러 주세요.';MIX.bad=true;draw();return;}
      MIX.busy=true;MIX.msg='넘기는 중';MIX.bad=false;MIX.fail='';draw();
      freshCheck().then(function(old){if(old)return {old:old};return bdRun({vn:V.vn,pan:V.d['보내기']['판'],src:MIX_SRC},P);}).then(function(r){
        MIX.busy=false;if(r.old){MIX.msg=r.old;MIX.bad=true;}else{MIX.msg=r.n+'건 등록대기';MIX.bad=false;}draw();renderNav();renderSum();mixResSync();
      },function(e){MIX.busy=false;MIX.msg='';MIX.fail='하나도 등록대기되지 않았습니다 — '+errText(e);draw();});
    };
  }
  MIX.redraw=null;mixDraw=function(){var a=document.activeElement;if(MIX.busy||(a&&a.closest&&a.closest('.mixf')))return;draw();};
  mainEl.replaceChildren(h('section',{class:'card bdreg'},h('h2',{},MIX_SRC),vRow,res,h('div',{class:'row'},goBtn,msg)));
  draw();
}
/* v328 6 자재등록 — 영림원품목등록 재공품 받기. 구매+가공품목(renderMix)과 같은 셈(mixPlan · bdRun): 넘길 = 분류 · 자재(재공품) · 못 넘길 = 까닭(임시 빈칸 등) · 대기·오류·완료.
   설명 글 없음 — 숫자·표·색, 까닭은 마우스. */
/* v398 영림원품목등록 받기 = 기존 / 조혼 두 상자 — 보내기 `_흐름` {조혼:[품번], 공용:[품번]}(영림원품목등록 v2.224.0 이 등록저장 때 씀). 조혼 = 조혼∪공용, 기존 = 조혼 아닌 것(공용 품번 = 두 상자). 창고·워크센터등록 = 나누지 않음 */
var NW_FLOWS=['기존','조혼'];
function nwFlow(){var d=(NW.main||[]).filter(function(x){return x.id==='_흐름';})[0]||{},j={},g={};(d['조혼']||[]).forEach(function(c){j[c]=1;});(d['공용']||[]).forEach(function(c){g[c]=1;});return {j:j,g:g};}
function nwIn(F,fl,code){code=bdTr(code);return fl==='조혼'?!!(F.j[code]||F.g[code]):!F.j[code];}
function nwTitle(src,fl){return fl==='조혼'?src+' · 조혼':src;}
function nwPair(one){   /* 두 상자 + 다시 그리기 하나 */
  var a=NW_FLOWS.map(one);
  return {el:h('div',{},a.map(function(x){return x.box;})),draw:function(){a.forEach(function(x){x.draw();});}};
}
function nwMark(box,fl){if(fl){box.dataset['흐']=fl;}}
var wipDraw=null,WIP={busy:false,msg:'',bad:false,done:false};   /* 원래 줄 그대로(위 재공품 `WIP` 와 이름 겹침 — 이번 일 아님) */
var WIPS={'기존':{busy:false,msg:'',bad:false,done:false},'조혼':{busy:false,msg:'',bad:false,done:false}};
function wipInBox(){var p=nwPair(wipInOne);wipDraw=p.draw;return p.el;}
function wipInOne(fl){
  var WIP=WIPS[fl];
  var box=h('div',{class:'card bdreg wipin'}),msg=h('span',{class:'msg','aria-live':'polite'}),goBtn=h('button',{type:'button',class:'btn primary'},'등록대기');
  var tbl=function(heads,rows){var tw=h('div',{class:'tw'},h('table',{},h('thead',{},h('tr',{},heads.map(function(x){return h('th',{},x);}))),h('tbody',{},rows)));return [hbarFor(tw),tw];};
  nwMark(box,fl);
  function draw(){
    var W=wipGo(fl);
    if(!W){box.hidden=true;box.dataset['셈']='';return;}
    var V=W.v,F=W.F,rows=W.rows,skip=W.skip,P=W.G,parts=[h('h3',{class:'bdrh'},nwTitle(WIP_SRC,fl))];
    box.hidden=fl==='조혼'&&!rows.length;box.dataset['셈']=W.셈?'1':'';
    var pls=W.pls,go=W.넘;
    var have=pls.reduce(function(a,pl){return a+Object.keys(pl.have).filter(function(k){return pl.have[k].status==='완료';}).length;},0);
    parts.push(h('div',{class:'lsinfo bdrcnt'},h('span',{},'넘길 '+go),h('span',{class:skip.length?'bdbad':''},'못 넘길 '+skip.length)));
    P.forEach(function(g){var S=MIX_SCR.filter(function(x){return x.k===g.key;})[0],lab=function(c){return (BYKEY[g.key].fields.filter(function(f){return f.k===c;})[0]||{}).label||c;};
      parts.push(h('h3',{class:'bdrh'},S.t+' '+g.go.length));
      parts=parts.concat(tbl(S.cols.map(lab).concat(g.key==='materials'?['품목자산분류']:[]),g.go.map(function(x){var v=x.e.vals;
        return h('tr',{},S.cols.map(function(c){return h('td',{},bdTr(v[c]));}).concat(g.key==='materials'?[h('td',{},bdTr(v.asset))]:[]));})));});
    if(skip.length){parts.push(h('h3',{class:'bdrh bdbad'},'못 넘길 줄 '+skip.length));
      parts=parts.concat(tbl(['자재번호','자재명','공정'],skip.map(function(o){var m=o.r['자재등록']||{},b=o.r['반제품']||{};
        return h('tr',{class:'bdbadrow',title:o.why.join(' · ')},h('td',{class:'mono'},bdTr(m['자재번호'])),h('td',{},bdTr(m['자재명'])),h('td',{},bdTr(b['공정'])));})));}
    var sr=[];['classes','materials'].forEach(function(k){(data[k]||[]).forEach(function(dd){var b=dd.bd;if(b&&b['출처']===WIP_SRC&&(k!=='materials'||nwIn(F,fl,dd.code)))sr.push({k:k,d:dd,st:dd.status||'대기'});});});
    sr.sort(function(x,y){return String(x.d.createdAt||'')<String(y.d.createdAt||'')?-1:1;});
    var SG=[{n:'대기',f:function(st){return st!=='오류'&&st!=='완료';}},{n:'오류',f:function(st){return st==='오류';}}];   /* v349 사장님 「근데 왜 구매자재 일괄등록에 엘데코 품목대중소분류정의 완료 건이 보이냐」 — 묶음 화면 = 아직 안 끝난 것만(완료 건·「있음」 수는 그 메뉴·시트로 보기에서만) */
    if(sr.length){
      parts.push(h('div',{class:'lsinfo bdrcnt'},SG.map(function(G){var n=sr.filter(function(o){return G.f(o.st);}).length;return h('span',{class:G.n==='오류'&&n?'bdbad':''},G.n+' '+n);})));
      SG.forEach(function(G){var rs=sr.filter(function(o){return G.f(o.st);});if(!rs.length)return;
        if(G.n==='완료'){var tg=function(){WIP.done=!WIP.done;draw();};
          parts.push(h('h3',{class:'bdrh bdfold',role:'button',tabindex:'0','aria-expanded':WIP.done?'true':'false',on:{click:tg,keydown:function(e){if(e.key==='Enter'||e.key===' '){e.preventDefault();tg();}}}},(WIP.done?'▾ ':'▸ ')+G.n+' '+rs.length));
          if(!WIP.done)return;}
        else parts.push(h('h3',{class:'bdrh'+(G.n==='오류'?' bdbad':'')},G.n+' '+rs.length));
        parts=parts.concat(tbl(['단계','내용','상태'],rs.map(function(o){var dd=o.d,c=o.k==='classes'?['big','mid','name']:['code','name','unit','small'];
          return h('tr',{},h('td',{},mixScrT(o.k)),h('td',{},c.map(function(k){return bdTr(dd[k]);}).filter(Boolean).join(' · ')),h('td',{title:dd.agentNote||null},h('span',{class:'chip '+o.st},o.st)));})));});}
    msg.textContent=WIP.msg;msg.className='msg'+(WIP.bad?' bad':'');
    goBtn.disabled=!go||WIP.busy||!!W.막;goBtn.textContent=go?'등록대기 '+go+'건':'등록대기';
    goBtn.title=W.막||null;
    goBtn.onclick=function(){
      if(WIP.busy||!go||!db)return;
      if(!W.셈)return;
      WIP.busy=true;WIP.msg='';WIP.bad=false;draw();
      freshCheck().then(function(old){if(old)return {old:old};return bdRun(W.V,P);}).then(function(r){
        WIP.busy=false;if(r.old){WIP.msg=r.old;WIP.bad=true;}else{WIP.msg=r.n+'건 등록대기';WIP.bad=false;}draw();renderNav();renderSum();renderList();mixResSync();
      },function(e){WIP.busy=false;WIP.msg=errText(e);WIP.bad=true;draw();});
    };
    parts.push(h('div',{class:'row'},goBtn,msg));
    box.replaceChildren.apply(box,parts);
  }
  draw();
  return {box:box,draw:draw};
}
/* v330 영림원 화면 꼴 입력(5~11 구조) — 머리 + 공정 표 + 고른 공정의 아래 표. 문서 꼴은 그대로(다른 기능이 읽음), 화면만 영림원처럼.
   11 제품별공정별워크센터(500865): 머리 제품명·제품번호·공정차수·규격 → 공정 표(공정순서·공정·후속공정순서·공정검사여부·최종공정여부, 보기) → 고른 공정의 워크센터 표(워크센터·워크센터구분·외주거래처·시간단위·표준 작업시간·우선순위, 여러 줄 · 맨 끝 빈 줄 = 더하기)
   → 「저장」 한 번 = 그 제품의 바뀐 줄(erp_itemwcs: 새 줄 대기 · 대기·오류 줄 고침 · 대기·오류 줄 뺌 = 삭제). 완료·진행중·수정대기 줄은 잠금(보기만). 빨강 = 필수 빈칸 · 같은 공정 같은 우선순위(「중복된 우선순위 (n)이(가) 입력되었습니다.」). */
var YG={iw:{code:'',rev:'00',sel:'',edits:{},adds:{},dels:{},msg:'',bad:false,busy:false},im:{sel:'',all:false,ov:{}}};
function ygT(v){return String(v==null?'':v).trim();}
function ygProds(){return (data.items||[]).filter(function(r){return r.status!=='오류'&&!ylwGone(r)&&IF_ASSETS.indexOf(ygT(r.asset))>=0;}).sort(function(a,b){return ygT(a.name).localeCompare(ygT(b.name),'ko');});}
function ygProcRows(code){   /* 공정 표 — 그 품목 9단계 흐름들의 공정(iwSteps 차례) + 흐름의 후속·최종 · 공정검사여부 = 공정등록 */
  var I=iwSteps(code),meta={};
  I.flows.forEach(function(n){imProcs(n).forEach(function(x){var k=x.seq+'|'+x.proc;if(!meta[k])meta[k]=x;});});
  return I.steps.map(function(x){var m=meta[x.seq+'|'+x.proc]||{},pr=(data.processes||[]).filter(function(d){return d.status!=='오류'&&ygT(d.name)===x.proc;})[0];
    return {seq:String(x.seq),proc:x.proc,next:m.next==null?'':String(m.next),last:!!m.last,inspect:!!(pr&&pr.inspect)};});
}
function ygWcInfo(n){var w=(data.workcenters||[]).filter(function(d){return d.status!=='오류'&&!ylwGone(d)&&ygT(d.name)===ygT(n);})[0];return w?{kind:ygT(w.kind),vendor:ygT(w.vendor)}:{kind:'',vendor:''};}
function ygLocked(d){return !!d.id&&(hasEdit(d)||!(d.status==='대기'||d.status==='오류'));}
/* 그 제품·공정차수·공정의 워크센터 줄 = 저장된 문서(뺀 것 제외, 고친 값 얹음) + 새 줄 */
function ygIwLines(code,rev,seq,proc){
  var Y=YG.iw,pk=[code,verPad(rev)||'00',seq,proc].join('|');
  var a=(data.itemwcs||[]).filter(function(d){return !ylwGone(d)&&iwProcKey(d)===pk&&!Y.dels[d.id];}).map(function(d){return Object.assign({},d,Y.edits[d.id]||{});});
  a.sort(function(x,y){return (Number(iwRank(x))||0)-(Number(iwRank(y))||0);});
  return a.concat((Y.adds[pk]||[]).map(function(x){return x;}));
}
function ygIwBad(l,all){   /* 칸 → 까닭 */
  var o={};if(!ygT(l.wc))o.wc='워크센터 필수';
  ['tunit','time'].forEach(function(k){if(!ygT(l[k]))o[k]=(k==='tunit'?'시간단위':'표준 작업시간')+' 필수';});
  if(ygT(l.wc)){var e=iwWcErr(l.wc,l.proc);if(e)o.wc=e;}
  var rk=iwRank(l);if(all.some(function(x){return x!==l&&x.status!=='오류'&&ygT(x.wc)&&ygT(x.wc)!==ygT(l.wc)&&iwRank(x)===rk;}))o.rank='중복된 우선순위 ('+rk+')이(가) 입력되었습니다.';
  return o;
}
function iwGridBox(){
  var box=h('div',{class:'card yg'}),Y=YG.iw;
  var tbl=function(heads,rows){var tw=h('div',{class:'tw'},h('table',{},h('thead',{},h('tr',{},heads.map(function(x){return h('th',{},x);}))),h('tbody',{},rows)));return [hbarFor(tw),tw];};
  function draw(){
    if(['items','itemflows','flows','workcenters','itemwcs','processes'].some(function(k){return data[k]==null;})){box.replaceChildren(h('p',{},'불러오는 중'));return;}
    var P=ygProds(),it=P.filter(function(r){return ygT(r.code)===Y.code;})[0]||null;
    var pick=h('select',{'aria-label':'제품명',on:{change:function(){Y.code=pick.value;Y.sel='';Y.edits={};Y.adds={};Y.dels={};Y.msg='';draw();}}},
      [h('option',{value:''},'')].concat(P.map(function(r){return h('option',{value:ygT(r.code),selected:ygT(r.code)===Y.code},ygT(r.name));})));
    var revIn=h('input',{type:'text',value:Y.rev,'aria-label':'공정차수',size:4,on:{change:function(){Y.rev=verPad(revIn.value)||'00';Y.sel='';draw();}}});
    var head=h('div',{class:'yghead'},
      h('label',{},h('span',{class:'lab'},'제품명*'),pick),
      h('label',{},h('span',{class:'lab'},'제품번호'),h('input',{type:'text',value:Y.code,readOnly:true,class:'mono',tabindex:-1})),
      h('label',{},h('span',{class:'lab'},'공정차수*'),revIn),
      h('label',{},h('span',{class:'lab'},'규격'),h('input',{type:'text',value:it?ygT(it.spec):'',readOnly:true,tabindex:-1})));
    var parts=[head];
    if(!Y.code){box.replaceChildren.apply(box,parts);return;}
    var PR=ygProcRows(Y.code);
    if(!Y.sel&&PR.length)Y.sel=PR[0].seq+'|'+PR[0].proc;
    var anyBad=false,allLines={};
    PR.forEach(function(x){var L=ygIwLines(Y.code,Y.rev,x.seq,x.proc);allLines[x.seq+'|'+x.proc]=L;L.forEach(function(l){if(!ygLocked(l)&&Object.keys(ygIwBad(l,L)).length)anyBad=true;});});
    parts=parts.concat(tbl(['공정순서','공정','후속공정순서','공정검사여부','최종공정여부'],PR.map(function(x){var k=x.seq+'|'+x.proc,L=allLines[k],bad=L.some(function(l){return !ygLocked(l)&&Object.keys(ygIwBad(l,L)).length;})||!L.length;
      return h('tr',{class:'ygpick'+(Y.sel===k?' on':''),tabindex:0,on:{click:function(){Y.sel=k;draw();},keydown:function(e){if(e.key==='Enter'){Y.sel=k;draw();}}}},
        h('td',{class:'n'},x.seq),h('td',{class:bad?'bad':'',title:!L.length?'워크센터 없음':null},x.proc),h('td',{class:'n'},x.next),h('td',{},x.inspect?'✓':''),h('td',{},x.last?'✓':''));})));
    var sx=PR.filter(function(x){return x.seq+'|'+x.proc===Y.sel;})[0];
    if(sx){
      var pk=[Y.code,verPad(Y.rev)||'00',sx.seq,sx.proc].join('|'),L=allLines[Y.sel];
      var set=function(l,k,v){if(l.id){(Y.edits[l.id]=Y.edits[l.id]||{})[k]=v;}else l[k]=v;Y.msg='';draw();};
      var opts=iwOptions(sx.proc);
      var rows=L.map(function(l){var lk=ygLocked(l),bad=lk?{}:ygIwBad(l,L),wi=ygWcInfo(l.wc),c=function(k,el){return h('td',bad[k]?{class:'bad',title:bad[k]}:{},el);};
        if(lk)return h('tr',{class:'yglock',title:l.status||''},h('td',{},ygT(l.wc)),h('td',{},wi.kind),h('td',{},wi.vendor),h('td',{},ygT(l.tunit)),h('td',{class:'n'},ygT(l.time)),h('td',{class:'n'},iwRank(l)),h('td',{},h('span',{class:'chip '+(l.status||'대기')},l.status||'대기')));
        var wcSel=h('select',{'aria-label':'워크센터',on:{change:function(){if(!wcSel.value){if(l.id)Y.dels[l.id]=1;else{var a=Y.adds[pk];a.splice(a.indexOf(l),1);}Y.msg='';draw();return;}set(l,'wc',wcSel.value);}}},
          [h('option',{value:''},'')].concat(uniq(opts.concat(ygT(l.wc)?[ygT(l.wc)]:[])).map(function(w){return h('option',{value:w,selected:w===ygT(l.wc)},w);})));
        var tuSel=h('span',{title:'사장님 12-01 「분,1 로 모든상황 통일」 — 고정'},IW_TU),tm=h('span',{title:'사장님 12-01 「분,1 로 모든상황 통일」 — 고정'},IW_TM);   /* v395 고정(저장 = normVals 가 분 · 1) */
        var rk=h('input',{type:'number',min:1,step:1,value:ygT(l.rank),'aria-label':'우선순위',on:{change:function(){set(l,'rank',rk.value);}}});
        return h('tr',{},c('wc',wcSel),h('td',{},wi.kind),h('td',{},wi.vendor),c('tunit',tuSel),c('time',tm),c('rank',rk),h('td',{},l.id?h('span',{class:'chip '+(l.status||'대기')},l.status||'대기'):''));});
      var nr=h('select',{'aria-label':'워크센터 더하기',on:{change:function(){if(!nr.value)return;var n=L.length+1,a=Y.adds[pk]=Y.adds[pk]||[];
        a.push({name:it?ygT(it.name):'',code:Y.code,spec:it?ygT(it.spec):'',rev:verPad(Y.rev)||'00',seq:sx.seq,proc:sx.proc,wc:nr.value,tunit:'분',time:'1',rank:String(n),status:''});Y.msg='';draw();}}},
        [h('option',{value:''},'')].concat(opts.map(function(w){return h('option',{value:w},w);})));
      rows.push(h('tr',{class:'ygadd'},h('td',{},nr),h('td',{}),h('td',{}),h('td',{}),h('td',{}),h('td',{}),h('td',{})));
      parts.push(h('h3',{class:'bdrh'},sx.seq+' '+sx.proc));
      parts=parts.concat(tbl(['워크센터*','워크센터구분','외주거래처','시간단위*','표준 작업시간*','우선순위',''],rows));
    }
    var ch=Object.keys(Y.edits).length+Object.keys(Y.dels).length+Object.keys(Y.adds).reduce(function(m,k){return m+Y.adds[k].length;},0);
    var sv=h('button',{type:'button',class:'btn primary',disabled:!ch||anyBad||Y.busy||!canCol('erp_itemwcs','w'),title:anyBad?'빨간 칸':null,on:{click:save}},'저장');
    parts.push(h('div',{class:'row'},sv,h('span',{class:'msg'+(Y.bad?' bad':''),'aria-live':'polite'},Y.msg)));
    box.replaceChildren.apply(box,parts);
  }
  function save(){
    var Y=YG.iw;if(Y.busy||!db)return;Y.busy=true;draw();
    var s=BYKEY.itemwcs,now=Date.now(),jobs=[],n=0;
    Object.keys(Y.adds).forEach(function(pk){Y.adds[pk].forEach(function(l,i){var o=normVals(s,{name:l.name,code:l.code,spec:l.spec,rev:l.rev,seq:l.seq,proc:l.proc,wc:l.wc,tunit:l.tunit,time:l.time,rank:l.rank});
      Object.assign(o,{status:'대기',agentNote:'',createdAt:new Date(now+(n++)).toISOString(),route:routeOf(s)});
      jobs.push(db.collection('erp_itemwcs').add(o).then(function(ref){dataPut('itemwcs',o,ref);return 1;}));});});
    Object.keys(Y.edits).forEach(function(id){var e=Y.edits[id];jobs.push(db.collection('erp_itemwcs').doc(id).updateIf(function(cur){if(!cur||hasEdit(cur)||!(cur.status==='대기'||cur.status==='오류'))return null;return Object.assign({},normVals(s,Object.assign({},cur,e)),{status:'대기',agentNote:'',updatedAt:new Date().toISOString()});}));});
    Object.keys(Y.dels).forEach(function(id){jobs.push(db.collection('erp_itemwcs').doc(id).deleteIf(function(cur){return !hasEdit(cur)&&(cur.status==='대기'||cur.status==='오류');}));});
    Promise.all(jobs).then(function(r){var miss=r.filter(function(x){return x===false;}).length;Y.busy=false;Y.edits={};Y.adds={};Y.dels={};Y.msg=(r.length-miss)+'건 저장'+(miss?' · '+miss+'건 그 사이 처리 시작(남김)':'');Y.bad=!!miss;draw();renderNav();renderSum();renderList();},
      function(e){Y.busy=false;Y.msg=errText(e);Y.bad=true;draw();});
  }
  YG.iw.draw=draw;draw();return box;
}
/* v330 10 제품별공정별소요자재(500299): 머리(위 입력 칸) → 공정 표(공정순서·공정·후속공정순서·워크센터·시간단위·표준 작업시간·공정품명·공정품번·공정검사여부·최종공정여부)
   → 고른 공정의 소요자재 표(표시순서·투입공정·자재명·자재번호·규격·투입단위·소요량(분자)·소요량(분모)·조달구분·반제품공정차수, 「소요자재전체보기」 = 모든 공정).
   공정 표 워크센터 = 11 우선순위 1 줄 · 공정품 = 마지막 공정 = 제품 자신 · 중간 = 재공품 줄(wips). 투입공정만 고침(500299 처럼) → 저장 때 문서 mats[].proc(imDoc, YG.im.ov). */
function ygMatKey(x){return ygT(x.ccode)+'|'+ygT(x.order);}
function ygImOv(code,mats){var ov=YG.im.ov[code]||{};return (mats||[]).map(function(x){var p=ov[ygMatKey(x)];return p?Object.assign({},x,{proc:p}):x;});}
function imGridBox(form){
  var box=h('div',{class:'card yg'});
  var tbl=function(heads,rows){var tw=h('div',{class:'tw'},h('table',{},h('thead',{},h('tr',{},heads.map(function(x){return h('th',{},x);}))),h('tbody',{},rows)));return [hbarFor(tw),tw];};
  function draw(){
    if(['items','boms','itemflows','flows','itemwcs','materials','processes'].some(function(k){return data[k]==null;})){box.replaceChildren();return;}
    var v=form.values(),code=ygT(v.code),flow=ygT(v.flow),M=YG.im;
    if(!code||!flow){box.replaceChildren();return;}
    var P=imProcs(flow),mats=ygImOv(code,imMats(imBom(code))),wp=imWipPlan(code,flow,mats).lines||[],it=ifItem(code),rev=verPad(v.rev)||'00';
    if(!P.length){box.replaceChildren();return;}
    if(!M.sel||!P.some(function(x){return x.seq+'|'+x.proc===M.sel;}))M.sel=P[0].seq+'|'+P[0].proc;
    var parts=[];
    parts=parts.concat(tbl(['공정순서','공정','후속공정순서','워크센터','시간단위','표준 작업시간','공정품명','공정품번','공정검사여부','최종공정여부'],P.map(function(x,i){var k=x.seq+'|'+x.proc,last=i===P.length-1;
      var w=(data.itemwcs||[]).filter(function(d){return d.status!=='오류'&&!ylwGone(d)&&iwProcKey(d)===[code,rev,String(x.seq),x.proc].join('|');}).sort(function(a,b){return Number(iwRank(a))-Number(iwRank(b));})[0];
      var wl=wp.filter(function(l){return String(l.wipSeq)===String(x.seq);})[0],pn=last?(it?ygT(it.name):''):(wl?ygT(wl.cname):''),pc=last?code:(wl?ygT(wl.ccode):'');
      var pr=(data.processes||[]).filter(function(d){return d.status!=='오류'&&ygT(d.name)===x.proc;})[0];
      return h('tr',{class:'ygpick'+(M.sel===k?' on':''),tabindex:0,on:{click:function(){M.sel=k;draw();},keydown:function(e){if(e.key==='Enter'){M.sel=k;draw();}}}},
        h('td',{class:'n'},String(x.seq)),h('td',{},x.proc),h('td',{class:'n'},String(x.next)),h('td',{class:w?'':'bad',title:w?null:'워크센터 필수'},w?ygT(w.wc):''),h('td',{},w?IW_TU:''),h('td',{class:'n'},w?IW_TM:''),
        h('td',{},pn),h('td',{class:'mono'},pc),h('td',{},pr&&pr.inspect?'✓':''),h('td',{},x.last||last?'✓':''));})));
    var sx=P.filter(function(x){return x.seq+'|'+x.proc===M.sel;})[0];
    var allCk=h('input',{type:'checkbox',checked:M.all,on:{change:function(){M.all=allCk.checked;draw();}}});
    parts.push(h('div',{class:'row'},h('label',{},allCk,'소요자재전체보기')));
    var procNames=P.map(function(x){return x.proc;});
    var L=mats.map(function(x){return {x:x,wip:false};}).concat(wp.map(function(l){return {x:l,wip:true};}));
    if(!M.all&&sx)L=L.filter(function(o){return ygT(o.x.proc)===sx.proc;});
    parts=parts.concat(tbl(['표시순서','투입공정*','자재명*','자재번호','규격','투입단위*','소요량(분자)*','소요량(분모)*','조달구분*','반제품공정차수'],L.map(function(o){var x=o.x,bad=procNames.indexOf(ygT(x.proc))<0;
      var sel=o.wip?h('span',{},ygT(x.proc)):h('select',{'aria-label':'투입공정',on:{change:function(){(M.ov[code]=M.ov[code]||{})[ygMatKey(x)]=sel.value;draw();}}},procNames.map(function(n){return h('option',{value:n,selected:n===ygT(x.proc)},n);}).concat(bad?[h('option',{value:ygT(x.proc),selected:true},ygT(x.proc))]:[]));
      return h('tr',{},h('td',{class:'n'},ygT(x.order)),h('td',bad?{class:'bad',title:'흐름에 없는 공정'}:{},sel),h('td',{},ygT(x.cname)),h('td',{class:'mono'},ygT(x.ccode)),h('td',{},ygT(x.cspec)),h('td',{},ygT(x.inunit)),
        h('td',{class:'n'},ygT(x.qn)),h('td',{class:'n'},ygT(x.qd)),h('td',{},ygT(x.supply)),h('td',{},ygT(x.srev)));})));
    box.replaceChildren.apply(box,parts);
  }
  YG.im.draw=draw;form.el.addEventListener('change',function(){setTimeout(draw,0);});draw();return box;
}
/* v331 영림원품목등록 v2.56.0 보내기 받기 — 5 품목 · 8 BOM · 9 품목별공정흐름 · 10 소요자재 · 12 외주계약(공개 _{이름}_영림원품목등록.보내기, 발주역입력/CLAUDE.md 「입력폼으로 넘길 자료」 표).
   줄 = 메뉴 칸 묶음(칸 이름 = 이 메뉴 칸 글자 → 칸 키는 글자로 찾음) → 그 메뉴 대기 한 장(bdRun, bd.출처 「영림원품목등록」·열쇠·지문). 워크센터(11)는 iwInBox, 재공품(6)은 wipInBox.
   이미 넘긴 문서: 대기·오류 + 지문 다름 = 고쳐 다시 대기 · 완료·진행중 = 그대로(상태만) · 다른 길로 같은 건(같은 품번 등)이 있으면 넘기지 않고 그 상태만(완료 = 표시만).
   임시 칸(보내는 쪽이 빈칸으로 보낸 필수 칸) = 이 메뉴 칸 처음 값이 있으면 그 값 + 노랑(마우스), 없으면 필수 빠짐. 못 넘김 = 필수 빠짐 · 그 메뉴 검사(check·saveCheck) — 빨강 줄, 까닭 = 마우스. */
/* v340 사장님 11-26 「현재 완료된 품목을 폐기 상태가 연동되도록 하고 해당 품번이 다시 입력 시도될 때 알아차릴 수 있게 해줘」.
   영림원은 품목상태 「폐기」 품목의 품번을 다시 못 씀(500215·500259 「중복된 품번 ○○이(가) 입력되었습니다.」, 11-26 시험) → 같은 품번 = 못 넘김·저장 막음(빨강, 까닭 = 영림원 문구). */
function itemScrap(code,id){var c=ygT(code);if(!c)return null;return (data.items||[]).filter(function(x){return x.id!==id&&x.status==='완료'&&!ylwGone(x)&&ygT(x.state)==='폐기'&&ygT(x.code)===c;})[0]||null;}
/* v342 사장님 「폐기가 확인된 곳에서 품번을 변경할 수 있게 해줘야지」 — 받기 상세 품번 칸 = 입력 → 영림원품목등록 손 값 _입력/_공통 #품번바꿈 {번@원래 품번: 새 품번}(영림원품목등록 v2.126.0 과 같은 자리) · 그 쪽이 그 줄과 쓰는 곳 모두 새 품번으로 다시 보냄 */
var SCRAP_IN='artifacts/vivivic-4b7ef/public/data/발주역입력_영림원품목등록_입력';
function scrapInput(code){
  var c=ygT(code),inp=h('input',{type:'text',value:c,autocomplete:'off','aria-label':'품번',class:'mono'});
  inp.addEventListener('keydown',function(e){if(e.key==='Enter'){e.preventDefault();inp.blur();}else if(e.key==='Escape'){inp.value=c;inp.blur();}});
  inp.addEventListener('change',function(){var v=ygT(inp.value);if(!v||v===c||!db||!db.readCol){inp.value=c;return;}
    inp.disabled=true;
    db.readCol(SCRAP_IN).then(function(ds){var g=(ds.filter(function(d){return d.id==='_공통';})[0]||{}),m=((g['값']||{})['#품번바꿈'])||{},orig=c;
      Object.keys(m).forEach(function(k){if(ygT(m[k])===c&&k.indexOf('번@')===0)orig=k.slice(2);});
      var d=new Date(),t=new Date(d-d.getTimezoneOffset()*6e4).toISOString().slice(0,16).replace('T',' ');
      return db.pubSet(SCRAP_IN+'/_공통',[[['값','#품번바꿈','번@'+orig],v===orig?'':v]].concat(v!==orig?[[['값','#품번바꿈','기록@'+orig+'\t'+v],t]]:[]));})   /* v343 폐기품번 변경 기록(영림원품목등록 v2.127.0) */
    .then(function(){inp.disabled=false;inp.title='영림원품목등록이 다시 보내면 바뀝니다';},function(e){inp.disabled=false;inp.value=c;YINS.msg=errText(e);YINS.bad=true;if(yinDraw)yinDraw();});});
  return inp;
}
function scrapMsg(code){return '중복된 품번 '+ygT(code)+'이(가) 입력되었습니다.';}
/* v390 사장님 「폐기를 등록대기 후보에 못 올라가게 하라고」 — 6 품목등록 완료·품목상태 폐기 품번(과 그 품번을 쓰는 줄 = BOM 모품목·하위품번 · 소요자재 제품·자재번호 · 외주계약 제품번호 · 나머지 품번)
   = 받기 후보(받은·넘길·못 넘길)에서 뺌 → out.scrap(v341 상세 표 · v342 품번 바꾸기 · 영림원품목등록 못넘김 까닭은 그대로). */
var SCRAP_KEYS=['items','materials','boms','itemflows','itemmats','itemwcs','contracts'];
function scrapCodes(){var m={};(data.items||[]).forEach(function(x){if(x.status==='완료'&&!ylwGone(x)&&ygT(x.state)==='폐기'){var c=ygT(x.code);if(c&&!m[c])m[c]=x;}});return m;}
function scrapHit(key,v,S){if(SCRAP_KEYS.indexOf(key)<0)return null;var cs=[];
  if(key==='boms'){cs.push(v.pcode);(v.rows||[]).forEach(function(x){cs.push(x&&x.ccode);});}
  else if(key==='contracts')(v.rows||[]).forEach(function(x){cs.push(x&&x.pcode);});
  else if(key==='itemmats'){cs.push(v.code);(v.mats||[]).forEach(function(x){cs.push(x&&x.ccode);});}
  else cs.push(v.code);
  for(var i=0;i<cs.length;i++){var c=ygT(cs[i]);if(c&&S[c])return {code:c,doc:S[c]};}return null;}
var YIN=[
 {id:'_창고_영림원품목등록',key:'warehouses',grp:'창고등록',same:function(v){var n=ygT(v.name);return (data.warehouses||[]).filter(function(x){return x.status!=='오류'&&!ylwGone(x)&&ygT(x.name)===n;})[0];}},   /* v332 2 창고등록 ← 영림원품목등록 v2.69.0 본사창고관리 — 같은 창고명(완료·대기·진행중) = 안 넣음 */
 {id:'_워크센터등록_영림원품목등록',key:'workcenters',grp:'워크센터등록',same:function(v){var n=ygT(v.name);return (data.workcenters||[]).filter(function(x){return x.status!=='오류'&&!ylwGone(x)&&ygT(x.name)===n;})[0];}},   /* v350 4 워크센터등록 ← 영림원품목등록 v2.148.0 본사창고관리 워크센터 지정(자체생산) — 같은 워크센터 이름 = 안 넣음 */
 {id:'_품목_영림원품목등록',key:'items',grp:'품목등록',same:function(v){return (data.items||[]).filter(function(x){return x.status!=='오류'&&!ylwGone(x)&&ygT(x.code)===ygT(v.code);})[0];}},
 {id:'_BOM_영림원품목등록',key:'boms',grp:'BOM등록업로드',rows:'하위',same:function(v){var k=BYKEY.boms.dupKey(v);return (data.boms||[]).filter(function(x){return x.status!=='오류'&&!ylwGone(x)&&BYKEY.boms.dupKey(x)===k;})[0];}},
 {id:'_품목별공정흐름_영림원품목등록',key:'itemflows',grp:'품목별공정흐름유형등록',same:function(v){return (data.itemflows||[]).filter(function(x){return x.status!=='오류'&&!ylwGone(x)&&ifKey(x)===ifKey(v);})[0];}},
 {id:'_소요자재_영림원품목등록',key:'itemmats',grp:'제품별공정별소요자재등록',mats:'소요자재',same:function(v){return (data.itemmats||[]).filter(function(x){return x.status!=='오류'&&!ylwGone(x)&&imKey(x)===imKey(v);})[0];}},
 {id:'_외주계약_영림원품목등록',key:'contracts',grp:'외주계약등록',rows:'공정별계약',same:function(){return null;}}];
var YIN_SRC='영림원품목등록',YIN_ST={};
function yinCfg(key){return YIN.filter(function(c){return c.key===key;})[0]||null;}
function yinDoc(c){return (BD.docs||[]).filter(function(d){return d.id===c.id&&d['보내기']&&Array.isArray(d['보내기']['줄']);})[0]||null;}
function yinMine(c,k,ok){return (data[c.key]||[]).filter(function(x){var b=x.bd;return b&&b['출처']===YIN_SRC&&b['열쇠']===k&&(!ok||ok(x));}).sort(bdOld)[0]||null;}
/* v398 외주계약 = 거래처 한 건에 두 흐름 계약 줄이 섞일 수 있음 → 그 흐름 줄만 · 지문 = 일부일 때 그 줄들로 */
function yinHash(rows){var t=JSON.stringify(rows.map(function(x){return Object.keys(x).sort().map(function(k){return k+'='+x[k];});})),n=5381;for(var i=0;i<t.length;i++)n=((n*33)^t.charCodeAt(i))>>>0;return n.toString(16)+':'+t.length;}
function yinFlowRows(c,D,fl){
  var rows=mixRows(D);if(!fl||c.key==='warehouses'||c.key==='workcenters')return rows;
  var F=nwFlow();
  if(c.key!=='contracts')return rows.filter(function(r){return nwIn(F,fl,r['열쇠']);});
  return rows.map(function(r){var src=r[c.grp]||{},all=src[c.rows]||[],mine=all.filter(function(x){return nwIn(F,fl,x['제품번호']);});
    if(!mine.length)return null;if(mine.length===all.length)return r;
    var part={};part[c.rows]=mine;var o=Object.assign({},r,{'지문':fl+':'+yinHash(mine)});o[c.grp]=Object.assign({},src,part);return o;}).filter(Boolean);
}
function yinSameRows(s,a,b){var key=function(x){return s.rowFields.map(function(f){var v=x&&x[f.k];return f.type==='check'?(v?'1':''):bdTr(v);}).join('\t');};
  return (a||[]).map(key).sort().join('\n')===(b||[]).map(key).sort().join('\n');}
function yinChk(t){t=ygT(t);return t==='1'||/^(true|y|yes|✓|예|사용)$/i.test(t);}
function yinVal(f,t){return f.type==='check'?yinChk(t):ygT(t);}
function yinPut(fs,src,o,tmp,tmpL){   /* 칸 글자 → 칸 키 */
  fs.forEach(function(f){if(f.k in o)return;o[f.k]=fieldDef(f);});
  fs.forEach(function(f){if(!(f.label in src))return;var t=src[f.label];if(ygT(t)!==''||f.type==='check')o[f.k]=yinVal(f,t);
    else if(tmp.indexOf(f.label)>=0&&!isEmpty(fieldDef(f))){o[f.k]=fieldDef(f);tmpL.push(f.label);}});
  return o;
}
function yinRowVals(c,r){
  var s=BYKEY[c.key],src=r[c.grp]||{},tmp=r['임시']||[],tl=[],v=yinPut(s.fields,src,{},tmp,tl);
  if(c.key==='items'){var pth=bdPath({'대분류':src['품목대분류'],'중분류':src['품목중분류'],'소분류':src['품목소분류']});if(pth&&ygT(src['품목대분류']))v.small=pth;}
  if(c.key==='itemmats'){v.procs=imGotRows(src['공정'],IM_P);v.mats=imGotRows(src['소요자재'],IM_M);}   /* v345 500299 표 그대로 */
  if(c.rows)v.rows=(src[c.rows]||[]).map(function(x){var o=yinPut(s.rowFields,x||{},{},tmp,tl);if(c.key==='boms'&&!isEmpty(v.proc))o.proc=v.proc;return o;});
  return {v:normVals(s,v),tmp:tl,src:src};
}
/* v392(v393 되돌림 → v394 다시 켬, 분배 방 「추가 받기를 다시 켜 주세요」) — 13 외주계약 받기: 그 외주거래처 erp_contracts 문서(오류·영림원에 없음 뺌, 고칠 대기·오류 추가 문서 뺌)가 이미 있으면
   보낸 공정별계약 중 같은 제품번호+공정이 없는 줄만 = 추가 문서(같은 bd 열쇠, 새 문서 대기 · 완료 문서 안 건드림) · 같은 제품번호+공정+거래처 = 중복이라 안 넘김 · 없으면 null(전처럼 거래처 한 건).
   v394: 후보 = 보낸 줄 「추가:true」(영림원품목등록 v2.203.0)만 — 옛 RL 처럼 보내기에만 남은 줄·표시 없는 줄은 안 넘김. */
function yinAddRows(v,cur,flag,mineDoc){var vn=bdTr(v.vendor),ed=cur&&(cur.status==='대기'||cur.status==='오류')?cur.id:null,base=null,have={};
  (data.contracts||[]).forEach(function(d){if(d.id===ed||d.status==='오류'||ylwGone(d)||bdTr(d.vendor)!==vn||(mineDoc&&!mineDoc(d)))return;base=base&&base.status==='완료'?base:d;(d.rows||[]).forEach(function(x){if(x)have[bdTr(x.pcode)+'\t'+bdTr(x.proc)]=1;});});
  if(!base)return null;
  return {base:base,rows:(v.rows||[]).filter(function(x,i){var k=bdTr(x&&x.pcode)+'\t'+bdTr(x&&x.proc);if(!x||have[k]||!(flag||[])[i])return false;have[k]=1;return true;})};}
/* v556 사장님(12-12, 분배 방 전달) 「야 이거 해깔리니까 등록저장 안누른거 입력폼에 안나오게 해줘 이거 전에도 작업했던건 데 왜 나타는는거야」 —
   입력폼 화면(머리없음 아님)의 영림원품목등록 받기 상자 = 입력폼 문서가 있는 줄만(그 문서 상태) · 넘길·못 넘길·폐기 줄 안 보임 · 등록대기 단추 0.
   까닭: 등록저장이 보내기만 쓰고 멈추면(12-12 11:50Z) 문서 없는 줄이 넘길·못 넘길로 보였음(v536 은 지운 줄만 뺌).
   등록저장(window.등록대기셈 · 머리없음) = 전과 같은 셈 → 그때 바로 들어감. 못넘김 기록(nwSkipSync)은 거르지 않은 셈 그대로. */
function nwUiOnly(out){if(머리없음||!out)return out;
  var keep=function(o){if(o.st)return true;if(o.cur){o.st=o.cur.status||'대기';o.why=[];return true;}return false;};
  out.rows=(out.rows||[]).filter(keep).concat((out.scrap||[]).filter(function(o){return out.rows.indexOf(o)<0&&keep(o);}));
  out.go=[];out.skip=[];out.scrap=[];out.have=out.rows.filter(function(o){return o.st==='완료';}).length;return out;}
function yinPlan(c,fl){
  var D=yinDoc(c);if(!D||data[c.key]==null)return null;
  var s=BYKEY[c.key],out={c:c,D:D,go:[],skip:[],have:0,rows:[],scrap:[]},S=scrapCodes();
  var F=fl&&c.key==='contracts'?nwFlow():null,inF=function(x){return x&&nwIn(F,fl,x.pcode);};
  var someF=F?function(d){return (d.rows||[]).some(inF);}:null,allF=F?function(d){return (d.rows||[]).length>0&&(d.rows||[]).every(inF);}:null;   /* v398 고칠 수 있는 문서 = 줄 모두 이 흐름 · 추가 판단 = 이 흐름 줄이 든 문서만 */
  yinFlowRows(c,D,fl).forEach(function(r){
    var R=yinRowVals(c,r),o={r:r,v:R.v,tmp:R.tmp,cur:yinMine(c,r['열쇠'],allF)},cur=o.cur;
    if(F&&cur&&cur.bd['지문']!==r['지문']&&yinSameRows(s,o.v.rows,cur.rows)){o.st=cur.status||'대기';if(cur.status==='완료')out.have++;out.rows.push(o);return;}
    if(c.key==='contracts'&&!(cur&&cur.bd['지문']===r['지문'])){var ad=yinAddRows(o.v,cur,(R.src[c.rows]||[]).map(function(x){return x&&x['추가']===true;}),someF);   /* v392·v394 이미 있는 거래처 계약 = 없는 줄만 추가 */
      if(ad){if(!ad.rows.length){o.st=(cur||ad.base).status||'대기';if(o.st==='완료')out.have++;out.rows.push(o);return;}o.v=Object.assign({},o.v,{rows:ad.rows});o.add=ad.rows.length;}}
    if(cur&&!o.add&&(cur.bd['지문']===r['지문']||!(cur.status==='대기'||cur.status==='오류'))){o.st=cur.status||'대기';if(cur.status==='완료')out.have++;out.rows.push(o);return;}
    var sh=scrapHit(c.key,o.v,S);if(sh){o.why=[scrapMsg(sh.code)];o.scrap=sh.doc;o.scode=sh.code;out.scrap.push(o);return;}   /* v340 폐기 품번 = 못 넘김 · v390 후보에서 뺌 */
    var other=cur?null:c.same(o.v);
    if(other){o.st=other.status||'대기';if(other.status==='완료')out.have++;out.rows.push(o);return;}
    var why=[],miss=recNeedMiss(s,o.v).map(function(f){return f.label;});if(miss.length)why.push('필수 빠짐: '+miss.join('·'));
    if(s.rowFields&&c.rows){var rm=[];(o.v.rows||[]).forEach(function(x){s.rowFields.forEach(function(f){if(f.req&&isEmpty(x[f.k])&&rm.indexOf(f.label)<0)rm.push(f.label);});});if(!(o.v.rows||[]).length)why.push((s.rowTitle||'줄')+' 없음');else if(rm.length)why.push('필수 빠짐: '+rm.join('·'));}
    if(c.key==='items'){var fi=clsFormErrP('제상품',ygT(o.v.small));if(fi)why.push('품목소분류 '+fi);}   /* v366 */
    var im=c.key==='itemmats',ck=im?imGotErr(o.v):(s.check?s.check(o.v):'');if(ck)why.push(ck);   /* v345 소요자재 = 받은 표로 검사(BOM 차례 안 봄) */
    var sc=im?imDup(o.v,cur?cur.id:null):(s.saveCheck?s.saveCheck(o.v,cur?cur.id:null):'');if(sc&&sc!==ck)why.push(sc);
    o.why=why;out.rows.push(o);
    if(why.length){out.skip.push(o);return;}
    var curEd=cur&&(!o.add||cur.status==='대기'||cur.status==='오류');   /* v392 추가 = 완료 문서는 그대로, 새 문서(대기·오류 추가 문서만 고침) */
    out.go.push({e:{id:c.key+'|'+r['열쇠'],key:r['열쇠'],keys:[r['열쇠']],fp:r['지문'],fps:[r['지문']],vals:o.v},st:curEd?{t:'old',doc:cur}:{t:'new'},src:R.src});
  });
  return out;
}
function yinMatOv(P){   /* 10 소요자재: 보낸 투입공정 → 저장 때 mats[].proc(imDoc 가 YG.im.ov 를 읽음) */
  if(P.c.key!=='itemmats')return;
  P.go.forEach(function(g){var code=ygT(g.e.vals.code),ov=YG.im.ov[code]=YG.im.ov[code]||{};((g.src||{})[P.c.mats]||[]).forEach(function(m){var k=ygT(m['자재번호'])+'|'+ygT(m['표시순서']);if(ygT(m['투입공정']))ov[k]=ygT(m['투입공정']);});});
}
/* v376 사장님(11-28) 「등록가능으로 된 곳은 고칠 곳이 수두룩하고」(분배 방: 받기 상자 「못 넘길」 까닭을 공개 결과에 적게) — 영림원품목등록 받기(6~13 · 12 워크센터 · 7 재공품) 못 넘길 줄 까닭
   = 보내기 문서 `못넘김.{열쇠}` = 까닭 글(· 로 이음, 300자) — 결과와 같은 자리(nwPub: 그 열쇠의 조각 문서 · 외주계약 = 머리) · 바뀐 칸만 · 넘길 수 있게 되면 지움.
   → 영림원품목등록 줄 칩 「못 넘김」(까닭 마우스) · 흐름 단추 「확인필요」 수. 입력폼 창이 로그인해 열려 있는 동안(어느 메뉴든) 따라감. 셈 = 받기 상자와 같은 yinPlan · iwInPlan · mixPlan. */
var NW_SKIP_ST={},NW_SKIP_T=0;   /* 2초 묶음(bdRedraw 마다 셈하지 않게) */
function nwSkipSync(){
  if(!db||!db.pubSet||!BD.docs)return;
  var jobs=[];
  YIN.forEach(function(c){if(WERR[c.key])return;var P=yinPlan(c);if(P)jobs.push([c.id,P.D,P.skip.concat(P.scrap).map(function(o){return [o.r['열쇠'],o.why];})]);});
  if(!WERR.itemwcs){var Q=iwInPlan();if(Q)jobs.push([IWIN_ID,Q.D,Q.skip.concat(Q.scrap).map(function(o){return [o.r['열쇠'],o.why];})]);}
  if(['classes','materials','purprices'].every(function(k){return data[k]!=null&&!WERR[k];})){var V=mixVendors(1).filter(function(x){return x.vn===WIP_VN;})[0];
    if(V)jobs.push([WIP_ID,V.d,mixRows(V.d).map(function(r){return [r['열쇠'],mixPlan(V.vn,r).why];}).filter(function(x){return x[1].length;})]);}
  jobs.forEach(function(j){var id=j[0],D=j[1];if(NW_SKIP_ST[id]||!D)return;
    var m={};j[2].forEach(function(x){if(x[1]&&x[1].length)m[x[0]]=x[1].join(' · ').slice(0,300);});
    var old=D['못넘김']||{},pairs=[];
    mixRows(D).forEach(function(r){var k=r['열쇠'],v=m[k],ov=old[k];if((ov||'')!==(v||''))pairs.push([['못넘김',k],v||undefined]);});
    if(!pairs.length)return;NW_SKIP_ST[id]=1;
    nwPub(id,D,pairs).then(function(){var o=D['못넘김']=D['못넘김']||{};pairs.forEach(function(x){if(x[1]===undefined)delete o[x[0][1]];else o[x[0][1]]=x[1];});NW_SKIP_ST[id]=0;},function(e){NW_SKIP_ST[id]=0;console.warn(id+' 못넘김 못 씀',e);});});
}
function yinResSync(){
  if(!db||!db.pubSet)return;
  YIN.forEach(function(c){if(YIN_ST[c.id]||data[c.key]==null||WERR[c.key])return;var D=yinDoc(c);if(!D)return;
    var old=D['결과']||{},pairs=[];
    mixRows(D).forEach(function(r){var k=r['열쇠'],d=yinMine(c,k),v=d?bdResOf(d):null,ov=old[k]||null;if(JSON.stringify(ov)!==JSON.stringify(v))pairs.push([['결과',k],v||undefined]);});
    if(!pairs.length)return;YIN_ST[c.id]=1;
    nwPub(c.id,D,pairs).then(function(){var o=D['결과']=D['결과']||{};pairs.forEach(function(x){if(x[1]===undefined)delete o[x[0][1]];else o[x[0][1]]=x[1];});YIN_ST[c.id]=0;},function(e){YIN_ST[c.id]=0;console.warn(c.id+' 결과 못 씀',e);});});
}
var yinDraw=null,YINS={busy:false,msg:'',bad:false},YINS_J={busy:false,msg:'',bad:false};
/* v333 창고 받기 — 넘길 창고의 현장부서가 1 부서등록에 없으면(완료·대기·진행중 어디에도) 그 부서명으로 부서등록 대기 한 장을 같이 넣는다(같은 bdRun 한 번).
   부서 칸 = 부서명 · 시작일 오늘 · 사업자번호명·사업단위 = 이 메뉴 처음 값 · 나머지 빈칸. 부서 자료를 아직 못 읽었으면(null) 넘기지 않는다. */
function yinNewDepts(P){
  if(data.depts==null)return null;
  var have={},out=[];(data.depts||[]).forEach(function(r){if(r.status!=='오류'&&!ylwGone(r))have[ygT(r.name)]=1;});
  P.go.forEach(function(g){var n=ygT(g.e.vals.dept);if(n&&!have[n]){have[n]=1;out.push(n);}});
  return out;
}
/* v361 사장님 「이 검사부터 넣자」(품목 35건 분류가 영림원·입력폼에 없었는데 아무 표시 없음) — 6 품목등록 받기: 넘길 품목의 품목소분류(「대 > 중 > 소」)가 5 품목대중소분류정의(제상품)에 없으면(완료·대기·진행중 어디에도 — 오류·영림원에서 지운 것 뺌)
   그 분류 등록대기 한 장을 같이 넣는다(같은 bdRun 한 번 — 창고 → 부서 v333 과 같은 길). 분류 자료를 아직 못 읽었으면(null) 넘기지 않는다. 경로가 「>」 셋이 아니면 안 만듦. 칸 = 품목구분 제상품 · 대·중·소 · 사용여부 켬(이 메뉴 처음 값). */
function yinNewCls(P){
  if(data.classes==null)return null;
  var have={},out=[];(data.classes||[]).forEach(function(r){if(r.kind==='제상품'&&r.status!=='오류'&&!ylwGone(r))have[clsPath(r)]=1;});
  P.go.forEach(function(g){var p=ygT(g.e.vals.small),a=p.split(CLS_SEP);if(a.length===3&&a.every(Boolean)&&!have[p]){have[p]=1;out.push(p);}});
  return out;
}
function yinClsGo(paths){
  var s=BYKEY.classes;
  return paths.map(function(p){var a=p.split(CLS_SEP),v={};s.fields.forEach(function(f){v[f.k]=fieldDef(f);});v.kind='제상품';v.big=a[0];v.mid=a[1];v.name=a[2];v.use=true;
    return {e:{id:'classes|'+p,c:{'대분류':a[0],'중분류':a[1],'소분류':a[2]},key:'품목 분류\t'+p,keys:['품목 분류\t'+p],fp:p,fps:[p],vals:v},st:{t:'new'}};});
}
function yinDeptGo(names){
  var s=BYKEY.depts,today=new Date(Date.now()-new Date().getTimezoneOffset()*6e4).toISOString().slice(0,10);
  return names.map(function(n){var v={};s.fields.forEach(function(f){v[f.k]=fieldDef(f);});v.name=n;v.start=today;
    return {e:{id:'depts|'+n,key:'창고 현장부서\t'+n,keys:['창고 현장부서\t'+n],fp:n,fps:[n],vals:v},st:{t:'new'}};});
}
function yinBox(key){
  if(!yinCfg(key))return '';
  if(key==='warehouses'||key==='workcenters'){var one=yinOne(key,null);yinDraw=one.draw;return one.box;}   /* v398 공통 */
  var p=nwPair(function(fl){return yinOne(key,fl);});yinDraw=p.draw;return p.el;
}
function yinOne(key,fl){
  var c=yinCfg(key),YINS_=fl==='조혼'?YINS_J:YINS;
  var s=BYKEY[key],box=h('div',{class:'card bdreg wipin'}),msg=h('span',{class:'msg','aria-live':'polite'}),goBtn=h('button',{type:'button',class:'btn primary'},'등록대기');
  var cols=s.fields.filter(function(f){return !f.noErp;}).slice(0,8);
  nwMark(box,fl);
  function draw(){
    var P=BD.err||!BD.docs?null:nwUiOnly(yinPlan(c,fl));
    if(!P){box.hidden=true;box.dataset['셈']='';return;}
    box.hidden=fl==='조혼'&&!P.rows.length&&!P.scrap.length;box.dataset['셈']='1';
    var Y=yinGo(key,fl,P),ND=Y.ND,NC=Y.NC;   /* v333 창고 → 새 부서 · v361 품목 → 새 분류 (v550 yinGo) */
    var 보줄=P.rows.filter(function(o){return o.st!=='완료';});   /* v349 사장님 「근데 왜 구매자재 일괄등록에 엘데코 품목대중소분류정의 완료 건이 보이냐」 — 묶음 화면 = 아직 안 끝난 것만(완료 건·「있음」 수는 그 메뉴·시트로 보기에서만) */
    var parts=[h('h3',{class:'bdrh'},nwTitle(YIN_SRC,fl)),h('div',{class:'lsinfo bdrcnt'},[h('span',{},'받은 '+보줄.length),h('span',{},'넘길 '+P.go.length),h('span',{class:P.skip.length?'bdbad':''},'못 넘길 '+P.skip.length)].concat(ND&&ND.length?[h('span',{class:'bdnew',title:ND.join(' · ')},'새 부서 '+ND.length)]:[]).concat(NC&&NC.length?[h('span',{class:'bdnew',title:NC.join(' · ')},'새 분류 '+NC.length)]:[]))];
    var SC=P.scrap;   /* v341 사장님 「못 넘길 — 이런 거 말고 상세 내용을 알려야 대처하지」 — 폐기 품번에 걸린 줄 상세(받은 줄 · 영림원 폐기 품목 · 영림원 문구) */
    if(SC.length)parts.push(h('div',{class:'tw scrapd'},h('table',{},h('thead',{},h('tr',{},h('th',{colspan:2},YIN_SRC),h('th',{colspan:3},'영림원'),h('th',{rowspan:2},'영림원 문구')),
      h('tr',{},['품명','품번','품명','품번','품목상태'].map(function(x){return h('th',{},x);}))),
      h('tbody',{},SC.map(function(o){var d=o.scrap;return h('tr',{class:'bdbadrow'},h('td',{},ygT(o.v.name||o.v.pname||o.v.vendor)),h('td',{class:'mono'},scrapInput(o.scode)),h('td',{},ygT(d.name)),h('td',{class:'mono'},ygT(d.code)),h('td',{},ygT(d.state)),h('td',{},scrapMsg(o.scode)));})))));
    var heads=cols.map(function(f){return f.label;}).concat(c.rows?[s.rowTitle||'줄']:[]).concat(c.mats?['소요자재']:[]).concat(['상태']);
    var tw=h('div',{class:'tw'},h('table',{},h('thead',{},h('tr',{},heads.map(function(x){return h('th',{},x);}))),
      h('tbody',{},보줄.map(function(o){var bad=o.why&&o.why.length,stt=o.st||(bad?'못 넘김':'넘길');
        return h('tr',{class:bad?'bdbadrow':'',title:bad?o.why.join(' · '):null},cols.map(function(f){var t=o.tmp.indexOf(f.label)>=0,v=o.v[f.k];
            return h('td',t?{class:'bdnew',title:'임시 — 영림원품목등록이 빈칸으로 보낸 칸, 이 메뉴 처음 값'}:{},f.type==='check'?(v?'✓':''):bdTr(v));})
          .concat(c.rows?[h('td',o.add?{class:'n bdnew',title:'추가'}:{class:'n'},String((o.v.rows||[]).length))]:[]).concat(c.mats?[h('td',{class:'n'},String(((o.r[c.grp]||{})[c.mats]||[]).length))]:[])
          .concat([h('td',{},STATUS.indexOf(stt)>=0?h('span',{class:'chip '+stt},stt):stt)]));}))));
    parts.push(hbarFor(tw),tw);
    if(key==='contracts'){   /* v358 사장님 「보이게 만들어」 — 등록대기 전 공정별 계약 줄 전부(업체별 · 칸 = 이 메뉴 공정별 계약 칸 글자 그대로) */
      var rf=s.rowFields,vf=s.fields.filter(function(f){return f.k==='vendor';})[0];
      var tw2=h('div',{class:'tw'},h('table',{},h('thead',{},h('tr',{},[vf.label].concat(rf.map(function(f){return f.label;})).map(function(x){return h('th',{},x);}))),
        h('tbody',{},[].concat.apply([],보줄.map(function(o){var bad=o.why&&o.why.length,rs=o.v.rows||[];
          return rs.map(function(x,i){return h('tr',{class:bad?'bdbadrow':'',title:bad?o.why.join(' · '):null},(i===0?[h('td',{rowspan:String(rs.length)},bdTr(o.v.vendor))]:[]).concat(rf.map(function(f){var v=x[f.k];return h('td',f.type==='number'?{class:'n'}:{},f.type==='check'?(v?'✓':''):bdTr(v));})));});})))));
      parts.push(h('h3',{class:'bdrh'},s.rowTitle),hbarFor(tw2),tw2);
    }
    msg.textContent=YINS_.msg;msg.className='msg'+(YINS_.bad?' bad':'');
    goBtn.disabled=!P.go.length||YINS_.busy||!!Y.막;goBtn.textContent=P.go.length?'등록대기 '+P.go.length+'건':'등록대기';goBtn.title=Y.막t||null;
    goBtn.onclick=function(){
      if(YINS_.busy||!P.go.length||!db)return;
      YINS_.busy=true;YINS_.msg='';YINS_.bad=false;draw();Y.pre();
      freshCheck().then(function(old){if(old)return {old:old};return bdRun(Y.V,Y.G);}).then(function(r){
        YINS_.busy=false;if(r.old){YINS_.msg=r.old;YINS_.bad=true;}else{YINS_.msg=r.n+'건 등록대기';YINS_.bad=false;}draw();renderNav();renderSum();renderList();yinResSync();
      },function(e){YINS_.busy=false;YINS_.msg=errText(e);YINS_.bad=true;draw();});
    };
    parts.push(h('div',{class:'row'},goBtn,msg));
    box.replaceChildren.apply(box,parts);
  }
  YINS_.msg='';draw();return {box:box,draw:draw};
}
/* v329 11 제품별공정별워크센터 — 영림원품목등록 v2.53.0 보내기 받기(공개 _워크센터_영림원품목등록.보내기 · 줄 = 품목+공정+워크센터+우선순위, 칸 = 이 메뉴 칸 글자).
   줄 → erp_itemwcs 대기 한 장(bd 출처 영림원품목등록 · 열쇠 · 지문 — 구매+가공품목 받기와 같은 꼴, bdRun). 이미 넘긴 문서: 대기·오류 + 지문 다름 = 고쳐 다시 대기 · 완료·진행중 = 그대로.
   임시 칸(공정차수·시간단위·표준작업시간 — 보내는 쪽 화면에 없음) = 이 메뉴 칸 처음 값(00·분·1) + 노랑(임시, 마우스). 같은 공정 같은 우선순위 = 「중복된 우선순위 (n)이(가) 입력되었습니다.」 못 넘김(빨강).
   결과 = 같은 문서 결과.{열쇠} = {상태,이유,때} (iwResSync). */
var IWIN_ID='_워크센터_영림원품목등록',IWIN_SRC='영림원품목등록',IWIN_K={'제품명':'name','제품번호':'code','공정차수':'rev','규격':'spec','공정순서':'seq','공정':'proc','워크센터':'wc','시간단위':'tunit','표준작업시간':'time','우선순위':'rank'};
var iwInDraw=null,IWINS={'기존':{busy:false,msg:'',bad:false,done:false},'조혼':{busy:false,msg:'',bad:false,done:false}};
function iwInDocOf(){return (BD.docs||[]).filter(function(d){return d.id===IWIN_ID&&d['보내기']&&Array.isArray(d['보내기']['줄']);})[0]||null;}
function iwInMine(k){return (data.itemwcs||[]).filter(function(x){var b=x.bd;return b&&b['출처']===IWIN_SRC&&b['열쇠']===k;}).sort(bdOld)[0]||null;}
function iwInPlan(fl){
  var D=iwInDocOf(),F=fl?nwFlow():null;if(!D||data.itemwcs==null)return null;
  var s=BYKEY.itemwcs,out={D:D,go:[],skip:[],have:0,rows:[],scrap:[]},S=scrapCodes();
  var rows=mixRows(D).filter(function(r){return !F||nwIn(F,fl,String(r['열쇠']).split('\t')[0]);}).map(function(r){var src=r['제품별공정별워크센터등록']||{},v={},tmp=[];
    s.fields.forEach(function(f){v[f.k]=fieldDef(f);});
    Object.keys(IWIN_K).forEach(function(n){var k=IWIN_K[n],t=bdTr(src[n]);if(t!=='')v[k]=t;else if((r['임시']||[]).indexOf(n)>=0&&!isEmpty(v[k]))tmp.push(n);});
    (r['임시']||[]).forEach(function(n){if(tmp.indexOf(n)<0&&bdTr(src[n])===''&&isEmpty(v[IWIN_K[n]]))tmp.push(n);});
    v=normVals(s,v);return {r:r,v:v,tmp:tmp,cur:iwInMine(r['열쇠'])};});
  rows.forEach(function(o){
    var why=[],cur=o.cur;
    if(cur&&(cur.bd['지문']===o.r['지문']||!(cur.status==='대기'||cur.status==='오류'))){o.st=cur.status||'대기';if(cur.status==='완료')out.have++;out.rows.push(o);return;}
    var sh=scrapHit('itemwcs',o.v,S);if(sh){o.why=[scrapMsg(sh.code)];o.scrap=sh.doc;o.scode=sh.code;out.scrap.push(o);return;}   /* v390 */
    var miss=recNeedMiss(s,o.v).map(function(f){return f.label;});if(miss.length)why.push('필수 빠짐: '+miss.join('·'));
    var ck=iwCheck(o.v);if(ck)why.push(ck);
    var other=(data.itemwcs||[]).filter(function(x){return (!cur||x.id!==cur.id)&&x.status!=='오류'&&!ylwGone(x)&&iwKey(x)===iwKey(o.v);})[0];
    if(other&&!cur){o.st=other.status||'대기';if(other.status==='완료')out.have++;out.rows.push(o);return;}   /* 다른 길로 이미 있음 */
    var rd=iwRankDup(o.v,cur?cur.id:null);if(!rd)rows.forEach(function(y){if(y!==o&&iwProcKey(y.v)===iwProcKey(o.v)&&iwRank(y.v)===iwRank(o.v)&&bdTr(y.v.wc)!==bdTr(o.v.wc))rd='중복된 우선순위 ('+iwRank(o.v)+')이(가) 입력되었습니다.';});
    if(rd)why.push(rd);
    o.why=why;out.rows.push(o);
    if(why.length){out.skip.push(o);return;}
    out.go.push({e:{id:'iw|'+o.r['열쇠'],key:o.r['열쇠'],keys:[o.r['열쇠']],fp:o.r['지문'],fps:[o.r['지문']],vals:o.v},st:cur?{t:'old',doc:cur}:{t:'new'}});
  });
  return out;
}
var IWIN_RES_BUSY=0;
function iwResSync(){
  if(!db||!db.pubSet||IWIN_RES_BUSY||data.itemwcs==null||WERR.itemwcs)return;
  var D=iwInDocOf();if(!D)return;
  var old=D['결과']||{},pairs=[];
  mixRows(D).forEach(function(r){var k=r['열쇠'],d=iwInMine(k),v=d?bdResOf(d):null,ov=old[k]||null;if(JSON.stringify(ov)!==JSON.stringify(v))pairs.push([['결과',k],v||undefined]);});
  if(!pairs.length)return;
  IWIN_RES_BUSY=1;
  nwPub(IWIN_ID,D,pairs).then(function(){var o=D['결과']=D['결과']||{};pairs.forEach(function(x){if(x[1]===undefined)delete o[x[0][1]];else o[x[0][1]]=x[1];});IWIN_RES_BUSY=0;},function(e){IWIN_RES_BUSY=0;console.warn('워크센터 결과 못 씀',e);});
}
function iwInBox(){var p=nwPair(iwInOne);iwInDraw=p.draw;return p.el;}
function iwInOne(fl){
  var IWIN=IWINS[fl];
  var box=h('div',{class:'card bdreg wipin'}),msg=h('span',{class:'msg','aria-live':'polite'}),goBtn=h('button',{type:'button',class:'btn primary'},'등록대기');
  var COLS=['name','code','rev','spec','seq','proc','wc','tunit','time','rank'],lab=function(k){return (BYKEY.itemwcs.fields.filter(function(f){return f.k===k;})[0]||{}).label||k;};
  var KN={};Object.keys(IWIN_K).forEach(function(n){KN[IWIN_K[n]]=n;});
  nwMark(box,fl);
  function draw(){
    var P=BD.err||!BD.docs?null:nwUiOnly(iwInPlan(fl));
    if(!P){box.hidden=true;box.dataset['셈']='';return;}
    box.hidden=fl==='조혼'&&!P.rows.length&&!P.scrap.length;box.dataset['셈']='1';
    var parts=[h('h3',{class:'bdrh'},nwTitle(IWIN_SRC,fl)),h('div',{class:'lsinfo bdrcnt'},h('span',{},'넘길 '+P.go.length),h('span',{class:P.skip.length?'bdbad':''},'못 넘길 '+P.skip.length))];
    var tw=h('div',{class:'tw'},h('table',{},h('thead',{},h('tr',{},COLS.map(function(k){return h('th',{},lab(k));}).concat([h('th',{},'상태')]))),
      h('tbody',{},P.rows.filter(function(o){return o.st!=='완료';}).map(function(o){var bad=o.why&&o.why.length,stt=o.st||(bad?'못 넘김':'넘길');   /* v349 완료 줄 뺌 */
        return h('tr',{class:bad?'bdbadrow':'',title:bad?o.why.join(' · '):null},COLS.map(function(k){var t=o.tmp.indexOf(KN[k])>=0;return h('td',t?{class:'bdnew',title:'임시 — 영림원품목등록 화면에 없는 칸, 이 메뉴 처음 값'}:{},bdTr(o.v[k]));})
          .concat([h('td',{},STATUS.indexOf(stt)>=0?h('span',{class:'chip '+stt},stt):stt)]));}))));
    parts.push(hbarFor(tw),tw);
    var Y=iwGo(fl,P);
    msg.textContent=IWIN.msg;msg.className='msg'+(IWIN.bad?' bad':'');
    goBtn.disabled=!P.go.length||IWIN.busy||!!Y.막;goBtn.textContent=P.go.length?'등록대기 '+P.go.length+'건':'등록대기';goBtn.title=Y.막||null;
    goBtn.onclick=function(){
      if(IWIN.busy||!P.go.length||!db)return;
      IWIN.busy=true;IWIN.msg='';IWIN.bad=false;draw();
      freshCheck().then(function(old){if(old)return {old:old};return bdRun(Y.V,Y.G);}).then(function(r){
        IWIN.busy=false;if(r.old){IWIN.msg=r.old;IWIN.bad=true;}else{IWIN.msg=r.n+'건 등록대기';IWIN.bad=false;}draw();renderNav();renderSum();renderList();iwResSync();
      },function(e){IWIN.busy=false;IWIN.msg=errText(e);IWIN.bad=true;draw();});
    };
    parts.push(h('div',{class:'row'},goBtn,msg));
    box.replaceChildren.apply(box,parts);
  }
  draw();
  return {box:box,draw:draw};
}
/* v550 사장님(분배 방 전달) 「등록저장을 누르면 입력폼까지 가는 데 너무 오래 걸린다」 — 받기 상자 「등록대기」 단추가 하는 셈을 함수로(yinGo · iwGo · wipGo) 떼어
   받기 상자 단추와 영림원품목등록 「등록저장」(window.등록대기셈) 이 같은 셈 · 같은 문서(bdDocs)를 씀. 돌려줌 = {V, G(bdRun 묶음), 넘, 못(받기 상자 빨강 줄 수 — 「먼저 등록하세요」 뺌), 막(단추 막는 까닭), pre, after} */
function rcvBad(o){return !!(o.why&&o.why.length)&&o.why.join(' · ').indexOf('먼저 등록하세요')<0;}
function yinGo(key,fl,P){
  var c=yinCfg(key);if(!P)P=BD.err||!BD.docs?null:nwUiOnly(yinPlan(c,fl));if(!P)return null;
  var s=BYKEY[key],ND=key==='warehouses'?yinNewDepts(P):[],NC=key==='items'?yinNewCls(P):[];   /* v333 창고 → 새 부서 · v361 품목 → 새 분류 */
  var np=!canCol('erp_'+key,'w'),npd=!!(ND&&ND.length)&&!canCol('erp_depts','w'),npc=!!(NC&&NC.length)&&!canCol('erp_classes','w');
  var t=regBlocked()?REGB_T:np?s.title+' 쓰기 권한 없음':(npd?BYKEY.depts.title+' 쓰기 권한 없음':(npc?BYKEY.classes.title+' 쓰기 권한 없음':(NC==null?BYKEY.classes.title+' 자료를 읽는 중':'')));
  var 못=P.scrap.length;P.rows.forEach(function(o){if(o.st!=='완료'&&rcvBad(o))못+=1+(key==='contracts'?(o.v.rows||[]).length:0);});
  return {P:P,ND:ND,NC:NC,넘:P.go.length,못:못,막t:t,막:t||(ND==null?BYKEY.depts.title+' 자료를 읽는 중':''),
    V:{vn:YIN_SRC,pan:P.D['보내기']['판'],src:YIN_SRC},
    G:(ND&&ND.length?[{key:'depts',go:yinDeptGo(ND)}]:[]).concat(NC&&NC.length?[{key:'classes',go:yinClsGo(NC)}]:[]).concat([{key:key,go:P.go}]),
    pre:function(){yinMatOv(P);},after:function(){yinResSync();}};
}
function iwGo(fl,P){
  if(!P)P=BD.err||!BD.docs?null:nwUiOnly(iwInPlan(fl));if(!P)return null;
  var np=!canCol('erp_itemwcs','w'),못=P.rows.filter(function(o){return o.st!=='완료'&&rcvBad(o);}).length;
  return {P:P,넘:P.go.length,못:못,막:regBlocked()?REGB_T:(np?'제품별공정별워크센터등록 쓰기 권한 없음':''),
    V:{vn:IWIN_SRC,pan:P.D['보내기']['판'],src:IWIN_SRC},G:[{key:'itemwcs',go:P.go}],pre:function(){},after:function(){iwResSync();}};
}
function wipGo(fl){
  var V=mixVendors(1).filter(function(x){return x.vn===WIP_VN;})[0];
  if(BD.err||!BD.docs||!V)return null;
  var F=nwFlow(),rows=머리없음?mixRows(V.d).filter(function(r){return nwIn(F,fl,r['열쇠']);}):[],skip=[],P=[],seen={};   /* v556 입력폼 화면 = 넘길·못 넘길 안 보임(문서는 아래 대기·오류 목록) */
  var pls=rows.map(function(r){var pl=mixPlan(V.vn,r);if(pl.why.length)skip.push({r:r,why:pl.why});return pl;});
  MIX_SCR.forEach(function(S){var g={key:S.k,go:[]};
    S.st.forEach(function(st){pls.forEach(function(pl){pl.go.forEach(function(x){if(x.st!==st)return;var v=x.x.e.vals,id=x.k+'|'+(x.k==='classes'?clsPath(v):x.k==='materials'?v.code:x.k==='purprices'?bdTr(v.vendor)+'|'+bdTr(v.code):v.name);
      if(x.x.st.t==='new'&&seen[id]){var f=seen[id].e;if(x.k==='classes')f.keys=f.keys.concat(x.x.e.keys);else f.key=[].concat(f.key,x.x.e.key);return;}seen[id]=x.x;g.go.push(x.x);});});});
    if(g.go.length)P.push(g);});
  var noPerm=P.map(function(g){return g.key;}).filter(function(k){return !canCol('erp_'+k,'w');});
  return {v:V,F:F,rows:rows,pls:pls,skip:skip,셈:data.classes!=null&&data.materials!=null,
    넘:P.reduce(function(a,g){return a+g.go.length;},0),못:skip.filter(rcvBad).length,
    막:regBlocked()?REGB_T:(noPerm.length?noPerm.map(function(k){return BYKEY[k].title;}).join(' · ')+' 쓰기 권한 없음':''),
    V:{vn:V.vn,pan:V.d['보내기']['판'],src:WIP_SRC},G:P,pre:function(){},after:function(){mixResSync();}};
}
function rcvGo(key,fl){var cm=key==='warehouses'||key==='workcenters';return key==='materials'?wipGo(fl):key==='itemwcs'?iwGo(fl):yinGo(key,cm?null:fl);}
/* 쓰기 = 받기 상자 「등록대기」 와 같은 문서(bdDocs · 쓰기 직전 확인 bdCurWhy) · db.batchPut(writeBatch, 500쓰기 한도로 나눔) · 묶음마다 cb({컬렉션:[새 문서 id]}) */
function rcvWrite(key,fl,cb){
  var Y=rcvGo(key,fl);
  if(!Y||(key==='materials'&&!Y.셈))return Promise.reject(new Error('입력폼 '+key+' 받기 상자 못 읽음'));
  if(Y.못)return Promise.resolve({n:0,못:Y.못});
  if(!Y.넘)return Promise.resolve({n:0});
  if(Y.막)return Promise.reject(new Error(Y.막));
  return freshCheck().then(function(old){if(old)throw new Error(old);
    Y.pre();var B=bdDocs(Y.V,Y.G),items=B.items,docs=B.docs;
    return db.batchPut(items.map(function(it,i){return {c:'erp_'+it.k,id:it.id,nw:it.nw,doc:docs[i]};}),function(cur){return bdCurWhy(items,cur);},function(ix){
      var m={};ix.forEach(function(i){var it=items[i];
        if(it.nw){dataPut(it.k,Object.assign({id:it.id},docs[i]),{id:it.id});(m[it.k]=m[it.k]||[]).push(it.id);}
        else{var d=(data[it.k]||[]).filter(function(x){return x.id===it.id;})[0];if(d)Object.assign(d,docs[i]);}});
      return cb?cb(m):null;
    }).then(function(){refreshAll();Y.after();return {n:items.length};});
  });
}
var RCV_KEYS=['vendors','warehouses','workcenters','classes','depts','items','materials','boms','itemflows','itemmats','itemwcs','contracts','processes','flows','purprices'];   /* v552 받기 상자 셈이 읽는 자료 */
function 머리쓸(c){if(c===BD_PATH||c===NW_PATH||c.indexOf(NW_PATH+'/')===0)return !머리쉼;return RCV_KEYS.some(function(k){return c==='erp_'+k;});}
function rcvWhy(){   /* v551 기다리는 까닭(빈 글 = 다 읽음) */
  if(!db)return 머리연결끝?'입력폼 로그인 없음'+(머리없음오류?' — '+머리없음오류:''):'입력폼 로그인·연결 기다림';if(!ME)return '내 권한 읽는 중';if(BD.err)return BD.err;if(!BD.docs)return '보내기 자료 읽는 중';if(NW.main==null)return '영림원품목등록 보내기 읽는 중';
  var n=NW_NAMES.filter(function(n){return NW.parts[n]==null;});if(n.length)return '보내기 조각 읽는 중: '+n.join('·');
  var k=RCV_KEYS.filter(function(k){return data[k]==null;});
  return k.length?'입력폼 자료 읽는 중: '+k.map(function(x){return (BYKEY[x]||{}).title||x;}).join('·'):'';
}
window.등록대기셈={
  왜:rcvWhy,
  준비:function(ms,tick){var t0=Date.now();if(머리없음&&(!머리켬||머리쉼)){var 이어=머리켬;머리켬=true;머리쉼=false;wSync();if(이어)refreshLists();}return new Promise(function(ok,no){(function w(){var y=rcvWhy();if(!y)return ok(true);if(머리연결끝&&!db)return no(new Error(y));if(tick)try{tick(y,Date.now()-t0);}catch(e){}if(Date.now()-t0>(ms||60000))return no(new Error('입력폼 여는 중 멈춤 — '+y));setTimeout(w,200);})();});},
  셈:function(key,fl){var Y=rcvGo(key,fl);return Y?{넘:Y.넘,못:Y.못,막:Y.막||'',셈:key!=='materials'||Y.셈}:null;},
  쓰기:rcvWrite,
  끝:function(){if(!머리없음)return;머리쉼=true;wSync();NW.main=null;NW.parts={};BD.docs=null;BD.base=null;},   /* v552 머리없음 지켜보기 끔(다음 준비 = 새로 읽음) · v577 사장님(12-21) 등록저장 느림 → 입력폼 자료 15가지는 창을 닫을 때까지 계속 지켜봄(다음 누름 = 바뀐 문서만 받음) · 보내기(BD·NW)만 끊고 다음 준비 때 새로 읽음 */
  문서:function(key,fl){var Y=rcvGo(key,fl);if(!Y)return null;Y.pre();var B=bdDocs(Y.V,Y.G);return B.items.map(function(it,i){return {k:it.k,id:it.id,nw:it.nw,doc:B.docs[i]};});}};   /* 문서 = 쓰지 않고 셈만(비교 확인용) */
/* 묶음 발주 칸 — 요청일(오늘) · 원장 수량 · 가공 수량 · 반제품 품번 · 재단업체 창고 → erp_purchases 대기 한 장 + mix */
function mixRedo(){if(MIX.redraw)MIX.redraw();else if(mixDraw)mixDraw();}   /* v319 묶음 발주 칸을 그린 화면(구매+가공품목 · 구매발주납품 관리 구매+가공) */
/* v319 사장님 11-21 「그럼 이 묶음발주를 구매발주에 있는 현진산업 박스에 발주가능목록에 넣어줘. 그곳에서 발주할 수 있게」
   구매발주납품 관리 거래처 박스 = PDM_VENDORS + 구매+가공품목이 있는 거래처(가공 줄 구매거래처 = 영림원 연결 거래처 이름, 없으면 매입현황 거래처) — 「현진산업」 박스가 새로 생김.
   그 박스 「구매발주」 묶음 → 「구매발주요청」 칸 구역 넷째 「구매+가공」 = 발주권한(erp_vperms mix[] = 가공 줄 열쇠)으로 고른 구매+가공품목만 · 줄마다 「묶음 발주」(조건·까닭 = mixOrdWhy 그대로) → 같은 mixOrdForm(erp_purchases 대기 + mix). */
function mixRowsOf(v){var out=[];mixVendors().forEach(function(V){mixRows(V.d).forEach(function(r){if((bdTr((r['가공']||{})['구매거래처'])||V.vn)===v)out.push({vn:V.vn,r:r});});});return out;}
function mixBoxVendors(){var a=[];mixVendors().forEach(function(V){mixRows(V.d).forEach(function(r){var n=bdTr((r['가공']||{})['구매거래처'])||V.vn;if(a.indexOf(n)<0)a.push(n);});});return a;}
function pdmBoxes(){var a=pdmVendors();mixBoxVendors().forEach(function(n){if(!/^T/.test(n)&&a.indexOf(n)<0)a.push(n);});return a;}   /* v322 T 뺌 */
function mixBoxView(v,redraw){
  var p=vrPermOf(v),ks=(p&&p.mix)||[],all=mixRowsOf(v),rows=all.filter(function(x){return ks.indexOf(x.r['열쇠'])>=0;});
  MIX.redraw=redraw;
  var lab=function(r){var g=r['가공']||{};return [g['납품제품명'],g['규격']].filter(Boolean).join(' ');};
  var tw=h('div',{class:'tw'},h('table',{},h('thead',{},h('tr',{},['가공','원장','공정','가공 자재',''].map(function(x){return h('th',{},x);}))),   /* v365 재공품 → 가공 자재 */
    h('tbody',{},rows.map(function(x){var r=x.r,o=r['원장']||{},m=r['자재등록']||{},ow=mixOrdWhy(x.vn,r),k=x.vn+'\n'+r['열쇠'];
      return h('tr',{class:MIX.open===k?'bded':''},h('td',{},lab(r)),h('td',{},[o['자재번호'],o['자재명']].filter(Boolean).join(' · ')),h('td',{},bdTr((r['공정']||{})['공정명'])),h('td',{},[m['자재번호'],m['자재명']].filter(Boolean).join(' · ')),
        h('td',{title:ow.join(' · ')||null},h('button',{type:'button',class:'btn small'+(MIX.open===k?' primary':''),disabled:!!ow.length,on:{click:function(){MIX.open=MIX.open===k?'':k;MIX.f={};redraw();}}},'발주')));}))));
  var op=rows.filter(function(x){return MIX.open===x.vn+'\n'+x.r['열쇠'];})[0];
  var vns={};all.forEach(function(x){vns[x.vn]=1;});
  var ords=(data.purchases||[]).filter(function(x){return x.mix&&vns[x.mix['거래처']];}).sort(function(a,b){return String(b.createdAt||'')<String(a.createdAt||'')?-1:1;});
  return h('div',{},rows.length?[hbarFor(tw),tw]:h('div',{class:'empty'},'발주가능 구매+가공품목이 없습니다.'),op?mixOrdForm(op.vn,op.r):null,MIX.msg?h('p',{class:'msg'+(MIX.bad?' bad':'')},MIX.msg):null,MIX.fail?h('div',{class:'bdrfail'},MIX.fail):null,
    h('h3',{class:'asmsub'},'발주',h('span',{},ords.length+'건')),
    ords.length?ords.map(function(x){var a=(x.rows||[])[0]||{},mx=x.mix;return h('div',{class:'pdmpend'},[x.reqdate,String(mx['열쇠']||'').replace('\t',' '),[a.ccode,a.cname].filter(Boolean).join(' · ')+' '+(a.qty==null?'':a.qty),'가공 '+(mx['가공수량']==null?'':mx['가공수량']),mx['이동창고']||''].filter(Boolean).join(' · '),' ',h('span',{class:'chip '+(x.status||'대기'),title:x.agentNote||null},x.status||'대기'));}):h('div',{class:'empty'},'묶음 발주가 없습니다.'));
}
function mixOrdForm(vn,r){
  var f=MIX.f,o=r['원장']||{},today=new Date(Date.now()-new Date().getTimezoneOffset()*6e4).toISOString().slice(0,10);
  if(f.date==null)f.date=today;if(f.due==null)f.due=today;
  var inp=function(k,type,lab,tmp){var el=h('input',{type:type,value:f[k]==null?'':f[k],title:tmp?'임시 — '+tmp:null,on:{input:function(){f[k]=el.value;}}});return h('label',{class:'mixl'+(tmp?' mixtmp':'')},h('span',{},lab),el);};
  var wh=h('select',{title:'임시 — 납품창고 = 재단업체 창고(구매 창고 목록)',on:{change:function(){f.wh=wh.value;}}},[h('option',{value:''},'')].concat(PUR_WHS.map(function(w){return h('option',{value:w,selected:f.wh===w},w);})));
  var save=h('button',{type:'button',class:'btn primary'},'발주 대기');
  save.onclick=function(){
    var q=Number(f.qty),pq=Number(f.pqty),why=[];
    if(!f.date)why.push('요청일');if(!f.due)why.push('납기요청일');if(!(pq>0))why.push('발주 수량');if(!f.wh)why.push('납품창고');   /* v365 원장 수량 = 발주 수량(1:1) */
    if(why.length){MIX.msg='빈칸 — '+why.join(' · ');MIX.bad=true;mixRedo();var m=document.querySelector('.bdreg .msg');if(m){m.textContent=MIX.msg;m.className='msg bad';}return;}
    if(!db||!canCol('erp_purchases','w'))return;
    var m=r['자재등록']||{},op=mixPurOf(o['자재번호']),pp=mixPP(vn,r)||{},gp=mixPurDone(pp)||{},ov=op?bdTr(op.vendor):'',gv=bdTr(pp['구매거래처'])||vn,num=function(x){return Number(String(x==null?'':x).replace(/,/g,''))||0;};   /* v365 두 줄 */
    var v={reqdate:f.date,rows:[{ccode:bdTr(o['자재번호']),qty:pq,duedate:f.due,wh:f.wh,vendor:ov,io:bdTr(op&&op.io)||'내수',cur:bdTr(op&&op.cur)||'KRW',price:num(op&&op.price)},
        {ccode:bdTr(m['자재번호']),qty:pq,duedate:f.due,wh:f.wh,vendor:gv,io:bdTr(gp.io)||'내수',cur:bdTr(gp.cur)||'KRW',price:num(gp.price)}],
      mix:{'출처':MIX_SRC,'거래처':vn,'열쇠':r['열쇠'],'지문':r['지문'],'차례':['원장 구매발주·구매입고(원장 매입처)','가공 구매발주·구매입고(이 거래처) — 수량 = 원장 장수'],
        '같은날':f.date,'원장':{'자재번호':bdTr(o['자재번호']),'자재명':o['자재명'],'매입처':ov},'가공':{'자재번호':bdTr(m['자재번호']),'자재명':bdTr(m['자재명']),'매입처':gv},'수량':pq,'납기일':f.due,'입고창고':f.wh,
        '임시':['입고창고(재단업체) = 구매 창고 목록 — 원장·가공 같은 창고']}};
    save.disabled=true;MIX.msg='넘기는 중';MIX.bad=false;
    freshCheck().then(function(old){if(old)return {old:old};return stepAdd(BYKEY.purchases,v);}).then(function(x){
      save.disabled=false;if(x&&x.old){MIX.msg=x.old;MIX.bad=true;}else{if(x&&x.id)dataPut('purchases',Object.assign({id:x.id},x.doc),{id:x.id});MIX.msg='발주 대기 1건 (구매발주 두 줄 — 원장 · 가공)';MIX.bad=false;MIX.open='';MIX.f={};}
      var a=document.activeElement;if(a&&a.blur)a.blur();mixRedo();renderNav();renderSum();
    },function(e){save.disabled=false;MIX.msg='';MIX.fail='발주를 넘기지 못했습니다 — '+errText(e);var a=document.activeElement;if(a&&a.blur)a.blur();mixRedo();});
  };
  return h('div',{class:'mixf'},h('div',{class:'bdrh'},'발주 — '+String(r['열쇠']).replace('\t',' ')+' · 공정 '+(bdTr((r['공정']||{})['공정명'])||'')),
    h('div',{class:'row'},inp('date','date','요청일'),inp('due','date','납기요청일'),inp('pqty','number','발주 수량 (원장 '+bdTr(o['자재번호'])+' · 가공 '+bdTr((r['자재등록']||{})['자재번호'])+' '+bdTr(((r['자재등록']||{})['기준단위'])||'EA')+')'),
      h('label',{class:'mixl mixtmp'},h('span',{},'납품창고'),wh)),
    h('div',{class:'row'},save));
}
function setRowHook(r){   /* 줄 칸: 단품코드 ⇄ 단품명 드롭다운(목록 밖 입력 허용 · 「미등록」만) */
  var by=function(k){return r.fields.filter(function(x){return x.f.k===k;})[0];};
  var fc=by('ccode'),fn=by('cname');if(!fc||!fn)return;
  var ic=fc.el.querySelector('input'),inn=fn.el.querySelector('input');
  ic.setAttribute('list','dl-vp-code');inn.setAttribute('list','dl-vp-name');
  var un=h('div',{class:'unreg',hidden:true},'미등록');fc.el.append(un);
  var mark=function(){var v=fc.get();un.hidden=!(VP.goods&&v&&!VP.byCode[vpKey(v)]);};
  ic.addEventListener('change',function(){var g=VP.byCode[vpKey(fc.get())];if(g&&g.name&&g.name!==fn.get())fn.set(g.name);mark();});
  inn.addEventListener('change',function(){var l=VP.byName[fn.get()];if(l&&l.length===1&&vpKey(fc.get())!==vpKey(l[0].code)){fc.set(l[0].code);mark();}});
  ic.addEventListener('input',mark);r.vpMark=mark;
  tmpChip(by('ratio'));
}
function vpVals(p){   /* 벤더피아 상품 하나 → 세트구성품등록 한 건 */
  var n={},order=[];p.codes.forEach(function(c){var k=vpKey(c);if(!n[k]){n[k]={c:c,q:0};order.push(k);}n[k].q++;});
  return {pname:p.name,pcode:p.code,pspec:'',unit:'EA',autoin:true,
    rows:order.map(function(k){var g=VP.byCode[k],q=String(n[k].q);return {cname:g?g.name:'',ccode:n[k].c,cspec:'',cunit:'EA',qty:q,ratio:q,wh:''};})};
}
function vpBoxFn(s,say){   /* 「벤더피아에서 불러오기」 — 묶음 상품 찾기 · 고르기 → 폼(1건) 또는 일괄 목록(여러 건) */
  var pick={},MAX=100;
  var qIn=h('input',{type:'search',placeholder:'상품코드 · 상품명 · 단품코드',autocomplete:'off','aria-label':'벤더피아 상품 찾기'});
  var info=h('div',{class:'lsinfo'}),list=h('div',{class:'vplist'});
  var goBtn=h('button',{type:'button',class:'btn primary small'},'채우기');
  var box=h('div',{class:'vpbox',hidden:true},h('div',{class:'oldrow'},qIn,goBtn),info,list);
  var have=function(){var m={};(data.setitems||[]).forEach(function(r){if(r.status!=='오류')m[vpKey(r.pcode)]=1;});return m;};
  var draw=function(){
    if(VP.err){info.replaceChildren(VP.err);list.replaceChildren();return;}
    if(!VP.sets){info.replaceChildren('불러오는 중');list.replaceChildren();return;}
    var q=qIn.value.trim().toLowerCase(),hv=have();
    var hit=VP.sets.filter(function(p){return !q||p.code.toLowerCase().indexOf(q)>=0||p.name.toLowerCase().indexOf(q)>=0||p.codes.some(function(c){return c.toLowerCase().indexOf(q)>=0;});});
    var np=Object.keys(pick).length;
    info.replaceChildren(h('span',{},'묶음 상품 '+VP.sets.length.toLocaleString()),h('span',{},'찾음 '+hit.length.toLocaleString()),h('span',{},'고름 '+np));
    goBtn.disabled=!np;goBtn.textContent=np>1?'채우기 '+np+'건':'채우기';
    list.replaceChildren.apply(list,hit.slice(0,MAX).map(function(p){
      var k=vpKey(p.code),saved=!!hv[k],cb=h('input',{type:'checkbox',checked:!!pick[k],disabled:saved});
      cb.addEventListener('change',function(){if(cb.checked)pick[k]=p;else delete pick[k];draw();});
      var uq={};p.codes.forEach(function(c){uq[vpKey(c)]=1;});
      return h('label',{class:'vpitem'},cb,h('span',{class:'vpt'},h('code',{},p.code),h('span',{},p.name),
        h('small',{},'단품 '+Object.keys(uq).length+' · 구성품수량 '+p.codes.length)),saved?h('span',{class:'chip'},'저장됨'):'');}));
  };
  qIn.addEventListener('input',draw);
  goBtn.addEventListener('click',function(){
    var ps=Object.keys(pick).map(function(k){return pick[k];});if(!ps.length)return;
    if(ps.length===1){var v=vpVals(ps[0]),rows=v.rows;delete v.rows;form.fill(v,rows);say('벤더피아 상품 '+ps[0].code+' 구성 '+rows.length+'줄을 칸에 채웠습니다. 확인하고 저장을 누르세요.');}
    else{showBulk(s,ps.map(function(p,i){return {line:i+1,vals:vpVals(p)};}),say);say('벤더피아에서 '+ps.length+'건을 읽었습니다 — 아래 일괄 업로드 목록에서 확인하세요.');}
    pick={};box.hidden=true;draw();
  });
  return {box:box,toggle:function(){box.hidden=!box.hidden;if(!box.hidden){draw();vpLoad().then(draw);qIn.focus();}}};
}
function purDup(v,id){return (data.purprices||[]).some(function(r){return r.id!==id&&r.status!=='오류'&&purKey(r)===purKey(v);})?'같은 구매거래처·품번·적용시작일이 이미 저장되어 있습니다 — 저장하지 않았습니다.':'';}
function purFill(v,keep){var m=purPlate(v.code);if(!m&&keep)return;m=m||{};v.name=m.name||'';v.spec=m.spec||'';v.unit=m.unit||'';}   /* v117 keep = 목록 밖 품번이면 사람이 친 품명·규격·단위를 둠 */
function purDoc(d){purFill(d,1);d.price=Number(d.price);['minqty','stepqty','days'].forEach(function(k){if(!isEmpty(d[k]))d[k]=Number(d[k]);});}
/* v80 원장 구매. 구매 입력 = 보통 입력 폼 + 줄. 품번 목록 = 구매단가와 같은 purPlates. 품명·규격·단위는 저장 때 5 자재에서 채운다(purchDoc). 수량 소수 자리는 영림원 구매/자재 2자리에 맞춘다.
   같은 구매거래처·품번을 한 문서에 두 줄 두면 납품 남은 수량(발주·품번 기준)이 갈리지 않아 막는다 — 창고가 다르면 문서를 나눠 저장한다.
   단가 저절로(사장님 결정 5번): erp_purprices 문서 값을 그대로 보여 줄 뿐이다. 영림원 501868 등록·품의 기본단가와 잇지 않았다(저장 시험 전).
   고르는 값 = 오류 건 뺀, 구매거래처·품번이 같고 적용시작일이 요청일 이전인 문서 중 가장 늦은 것. 사람이 고친 값은 덮지 않는다(v31 bomRowHook 과 같은 꼴).
   v119 사장님 「그럼 폼에서 모든 단가 자동으로 불러오게 해」 — 내외자구분과 상관없이 찾고, 찾은 문서의 내외자구분·통화도 그 줄에 채운다. 수입Order 는 통화(cur)가 같은 것만(영림원과 같게). */
function purQtyErr(label){return function(v){if(isEmpty(v))return '';if(!impNum(v))return label+'은(는) 0보다 큰 숫자입니다.';return /\.\d{3,}$/.test(String(v).trim())?label+'은(는) 소수 둘째 자리까지입니다.':'';};}
function purTrim(v){return String(v==null?'':v).trim();}
function purPriceOf(vendor,code,date,cur){
  vendor=purTrim(vendor);code=purTrim(code);if(!vendor||!code)return null;
  return (data.purprices||[]).filter(function(r){return r.status!=='오류'&&purTrim(r.vendor)===vendor&&purTrim(r.code)===code&&!isEmpty(r.price)&&(!date||String(r.from||'')<=date)&&(cur==null||purTrim(r.cur)===purTrim(cur));})
    .sort(function(x,y){return String(y.from||'')<String(x.from||'')?-1:1;})[0]||null;
}
function purRowHook(r,dateF,imp){   /* imp = 수입Order 머리 칸 {vendor,cur,date} (v119) */
  var by=function(k){return r.fields.filter(function(x){return x.f.k===k;})[0];};
  var cc=by('ccode'),vd=imp?imp.vendor:by('vendor'),pr=by('price'),auto=null;
  var also=['io','cur'].map(function(k){return {k:k,f:imp?null:by(k),auto:null};}).filter(function(o){return o.f;});
  var wh=by('wh'),whAuto=null;
  if(wh){   /* v116 엣지필름 품번이면 창고 처음 값 T본사 — 비었거나 저절로 넣은 값일 때만, 사람이 고친 값은 그대로 */
  function whRedo(){var now=wh.get(),mine=whAuto!=null&&now===whAuto;if(now!==''&&!mine)return;
    if(edgeIsFilm(purPlate(cc.get()))){if(now!==PUR_FILM_WH)wh.set(PUR_FILM_WH);whAuto=PUR_FILM_WH;}else if(mine){wh.set('');whAuto=null;}}
  cc.el.addEventListener('change',whRedo);cc.el.addEventListener('input',whRedo);}
  var note=h('div',{class:'hint',hidden:true});pr.el.append(note);
  function redo(){
    var p=imp?purPriceOf(vd.get(),cc.get(),dateF.get(),imp.cur.get()):purPriceOf(vd.get(),cc.get(),dateF.get()),now=pr.get(),mine=auto!=null&&now===auto;
    also.forEach(function(o){var n=o.f.get(),m=o.auto!=null&&n===o.auto,v=p?purTrim(p[o.k]):'';
      if(v&&(m||n==='')){if(n!==v)o.f.set(v);o.auto=v;}else if(!v&&m){o.f.set('');o.auto=null;}});
    if(!p){if(mine)pr.set('');auto=null;note.hidden=true;return;}
    var v=String(p.price);note.hidden=false;
    if(mine||now===''){pr.set(v);auto=v;now=v;}
    note.textContent=now===v?'구매단가등록에 넣어 둔 단가입니다(적용시작일 '+p.from+'). 고칠 수 있습니다.':'구매단가등록에 넣어 둔 단가는 '+show(p.price)+' 입니다(적용시작일 '+p.from+'). 지금 값을 그대로 둡니다.';
  }
  cc.el.addEventListener('change',redo);vd.el.addEventListener('change',redo);
  pr.el.addEventListener('input',function(){if(pr.get()==='')note.hidden=true;else{auto=null;redo();}});   /* 지우는 중에 다시 채우지 않는다 */
  LIVE.push({el:r.el,redo:redo});   /* 구매단가 자료가 늦게 오거나 바뀌면 다시 */
  r.purRedo=redo;
  return r;
}
function purchKey(r){var n=function(v){return isEmpty(v)?'':String(Number(v));};return [purTrim(r.reqdate)].concat((r.rows||[]).map(function(o){return [purTrim(o.vendor),purTrim(o.ccode),n(o.qty),purTrim(o.duedate),purTrim(o.wh),purTrim(o.io),purTrim(o.cur),n(o.price)].join('|');}).sort()).join('\n');}   /* v89 같은 요청을 양식으로 두 번 올린 것을 막는다 · v219 사장님 「같은발주라는건 모든 상황이 같은걸 같은 발주라고 봐야지」 — 요청일 + 줄마다 구매거래처·품번·수량·납기요청일·창고·내외자구분·통화·단가가 모두 같을 때만 같은 발주 */
/* v244 사장님 「창고가 둘인 발주서는 만들어 지지 않게 입력폼에서 제한되게 해줘」 — 발주 한 장 = 구매거래처 하나(영림원 발주생성이 매입처마다 한 장)
   → 같은 구매거래처 줄들의 창고가 다르면 저장하지 않는다. 구매요청·품의·발주 한 화면(입력 칸·양식 일괄 「모두 저장」·수정·복사) · 구매품의·구매발주 나눠 넣기. 이미 저장된 문서는 안 건드림. */
function purWhErr(rows){
  var g={},ord=[];(rows||[]).forEach(function(o,i){if(!o)return;var v=purTrim(o.vendor),w=purTrim(o.wh);if(!w)return;if(!g[v]){g[v]=[];ord.push(v);}g[v].push({n:i+1,w:w});});
  var bad=ord.filter(function(v){return g[v].some(function(x){return x.w!==g[v][0].w;});});
  if(!bad.length)return '';
  return '창고가 다른 줄이 있습니다 — 창고별로 발주를 나눠 주세요: '+bad.map(function(v){return (v||'구매거래처 없음')+' ('+g[v].map(function(x){return x.n+'줄 '+x.w;}).join(', ')+')';}).join(' · ')+'. 저장하지 않았습니다.';
}
function purchCheck(v){   /* v90 일괄 목록 「모두 저장」은 입력 칸 검사를 안 거친다 */
  return purWhErr(v.rows)||rateRowsErr(v.rows,v.reqdate)||(v.rows||[]).map(function(o){return purPlateErr(o.ccode)||purQtyErr('요청수량')(o.qty)||optsErr('창고',PUR_WHS)(o.wh)||purVendorErr(o.vendor)||impPosErr('단가')(o.price);}).filter(Boolean)[0]||'';
}
function purchSaveCheck(v,id){
  var seen={},dup='',k=purchKey(v),no=function(r){return (r.pos||[]).map(function(p){return p.pono;}).filter(Boolean).join(', ');},same=(data.purchases||[]).filter(function(r){return r.id!==id&&purchKey(r)===k;}).sort(function(a,b){return !!no(b)-!!no(a);})[0];   /* v191 사장님 「그럼 우리폼에서 입력완료로 되어 있는 동일한 발주가 대기로 되어 있지 못하게 하면 되잖아」 — 일괄 목록(bulkState)과 같은 기준 purchKey */
  if(same)return '같은 발주가 이미 있습니다('+(no(same)||same.status||'대기')+'). 저장하지 않았습니다.';   /* 발주번호 있는 것(완료)을 먼저 보인다 */
  var we=purWhErr(v.rows);if(we)return we;   /* v244 */
  (v.rows||[]).forEach(function(o){var k=purTrim(o.vendor)+'|'+purTrim(o.ccode);if(seen[k])dup=dup||o.ccode;seen[k]=1;});
  return dup?'같은 구매거래처에 품번 「'+dup+'」 줄이 둘입니다. 한 줄로 합치거나 나눠서 따로 저장하세요. 저장하지 않았습니다.':rateRowsErr(v.rows,v.reqdate)||purCross('purreqs',v);   /* v167 환율 */   /* v121 */
}
/* v157 발주수정 문서: 「발주수정」 단추로 연 그 구매납품을 잇는다(dlvId·purId·purCol) */
var POMOD_PRE=null,POMOD_CTX=null;
function pomodDoc(d){
  d.pono=purTrim(d.pono);d.rows=(d.rows||[]).map(function(o){return {cname:o.cname||'',ccode:purTrim(o.ccode),cspec:o.cspec||'',unit:o.unit||'',curqty:isEmpty(o.curqty)?'':Number(o.curqty),qty:Number(o.qty)};});
  var c=POMOD_CTX&&POMOD_CTX.pono===d.pono?POMOD_CTX:null;d.dlvId=c?c.dlvId:'';d.purId=c?c.purId:'';d.purCol=c?c.purCol:'';
}
/* 발주수량 = 원본 발주 줄 수량, 완료된 발주수정이 있으면 가장 늦은 것(영림원 발주수량) */
function poQtyOf(no,code,base){
  var m=(data.pomods||[]).filter(function(d){return d.status==='완료'&&purTrim(d.pono)===no;}).sort(function(a,b){return String(a.createdAt||'')<String(b.createdAt||'')?1:-1;});
  for(var i=0;i<m.length;i++){var x=(m[i].rows||[]).filter(function(y){return y&&purTrim(y.ccode)===code;})[0];if(x&&isFinite(Number(x.qty)))return Number(x.qty);}
  return Number(base||0);
}
/* 구매납품 문서의 초과: 줄마다 납품수량 − (발주수량 − 다른 납품 합) */
function dlvOver(r){
  var no=purTrim(r.pono),out=[];
  var src=(data[r.purCol==='erp_purords'?'purords':'purchases']||[]).filter(function(d){return d.id===r.purId;})[0];
  (r.rows||[]).forEach(function(x){var c=purTrim(x.ccode),sx=src&&(src.rows||[]).filter(function(y){return y&&purTrim(y.ccode)===c&&purTrim(y.vendor)===purTrim(r.vendor);})[0];
    var base=poQtyOf(no,c,sx?sx.qty:x.poqty),mine=r.status==='오류'?0:Number(x.qty||0),others=purDone(no,c)-mine,over=Math.round((Number(x.qty||0)-(base-others))*100)/100;
    if(over>0)out.push({x:x,base:base,over:over});});
  return out;
}
/* v159 사장님 「현재 수량이 적게 납품되어 발주가 남아있는경우로 납품완료된경우 납품완료 수량과 발주 수량을 비교하여 남은 발주서 삭제 버튼으로 두작업이 동시에 등록대기 되게 하는 경우도 적용해 줘야해」
   (바뀐 지시) 기사 납품완료로 생긴(flow) 구매납품 대기가 남은 수량보다 적으면 「남음 N」 + 「발주수정」(같은 발주번호 발주수정 kind cut 대기, 새 발주수량 = 이미 납품 + 이번 납품 → 남은 0) · 「부분납품」(이 납품만 넘기고 같은 링크로 다음 회차).
   고르기 전에는 구매납품 문서에 choose 「남음」 — 입력 작업자는 choose 가 있으면 넣지 않는다(대기 그대로). */
function dlvUnder(r){
  var no=purTrim(r.pono),out=[],src=(data[r.purCol==='erp_purords'?'purords':'purchases']||[]).filter(function(d){return d.id===r.purId;})[0];
  (r.rows||[]).forEach(function(x){var c=purTrim(x.ccode),sx=src&&(src.rows||[]).filter(function(y){return y&&purTrim(y.ccode)===c&&purTrim(y.vendor)===purTrim(r.vendor);})[0];
    var base=poQtyOf(no,c,sx?sx.qty:x.poqty),mine=r.status==='오류'?0:Number(x.qty||0),others=Math.round((purDone(no,c)-mine)*100)/100,left=Math.round((base-others-Number(x.qty||0))*100)/100;
    if(left>0)out.push({x:x,base:base,left:left,qty:Math.round((others+Number(x.qty||0))*100)/100});});
  return out;
}
function cutRows(un){return un.map(function(o){return {cname:o.x.cname||'',ccode:purTrim(o.x.ccode),cspec:o.x.cspec||'',unit:o.x.unit||'',curqty:o.base,qty:o.qty};});}
function cutMake(r){
  var no=purTrim(r.pono),id='mod_'+no+'_'+r.id,un=dlvUnder(r);if(!un.length||!/^[A-Za-z0-9_-]+$/.test(id))return;
  if(!confirm(no+' 발주수량을 '+un.map(function(o){return podNum(o.qty);}).join(', ')+'(으)로 고치는 발주수정을 대기로 만듭니다.'))return;
  db.collection('erp_pomods').doc(id).create({pono:no,vendor:r.vendor||'',rows:cutRows(un),status:'대기',agentNote:'',createdAt:new Date().toISOString(),route:routeOf(BYKEY.pomods),
    kind:'cut',basis:dlvSig(r),dlvId:r.id,purId:r.purId||'',purCol:r.purCol||'erp_purchases'}).then(function(){return db.collection('erp_purdelvs').doc(r.id).update({choose:''});}).then(function(){flash('발주수정을 대기로 만들었습니다.');},function(e){flash('만들지 못했습니다. '+errText(e),true);});
}
function chooseBox(r,un){   /* v159 남은 발주: 「발주수정」·「부분납품」 */
  un=un||dlvUnder(r);if(!un.length)return null;
  var no0=purTrim(r.pono),m0=(data.pomods||[]).filter(function(d){return purTrim(d.pono)===no0&&(d.status==='대기'||d.status==='진행중');})[0],w=canCol('erp_pomods','w')&&canCol('erp_purdelvs','w');
  var b=function(t,fn){return h('button',{type:'button',class:'btn small',on:{click:function(e){e.stopPropagation();e.preventDefault();var k='b:'+r.id;if(podBusy[k])return;podBusy[k]=1;setTimeout(function(){podBusy[k]=0;},4000);fn();}}},t);};   /* v163 겉에서도 누름 · 두 번 눌림 막음 */
  var undec=!r.partial&&(r.choose||r.status==='완료'||r.status==='대기');   /* v161 대기면 늘 고를 수 있음 */   /* v159 이미 완료된 옛 납품(선택 칸 없던 때)도 고를 수 있게 */
  var st=m0?' · 발주수정 '+m0.status:r.partial?' · 부분납품':undec?' · 선택 전':'';
  return h('div',{class:'dlvover'},h('span',{class:'podwarn'},'남음 '+un.map(function(o){return podNum(o.left);}).join(', ')+st),
    m0?(canMenu(menuOf('pomods'),'r')?b('발주수정 보기',function(){go('pomods');}):null):undec&&w?[b('발주수정',function(){cutMake(r);}),b('부분납품',function(){partialGo(r);})]:null);
}
/* v163 사장님 「저장된 각 납품입력 대기 박스 외부에서도 납품상황을 자세히 알 수 있게…내부까지 들여다보지 않고 발주수정·부분납품 버튼을 누를 수 있게 하고, 누른 후 처리가 완료됨 상태도 박스 외부 상태에서 알려야 합니다」
   접힌 카드 겉(summary)에 한 줄: 발주수량 · 납품수량(회차 합계) · 남은 수량/초과 수량 · 상태 + 같은 단추(dlvOverBox 의 단추를 옮겨 씀) */
function dlvNums(r){var no=purTrim(r.pono),src=(data[r.purCol==='erp_purords'?'purords':'purchases']||[]).filter(function(d){return d.id===r.purId;})[0],po=0,dl=0;
  (r.rows||[]).forEach(function(x){var c=purTrim(x.ccode),sx=src&&(src.rows||[]).filter(function(y){return y&&purTrim(y.ccode)===c&&purTrim(y.vendor)===purTrim(r.vendor);})[0],
    mine=r.status==='오류'?0:Number(x.qty||0),others=purDone(no,c)-mine;po+=poQtyOf(no,c,sx?sx.qty:x.poqty);dl+=others+Number(x.qty||0);});
  po=Math.round(po*100)/100;dl=Math.round(dl*100)/100;return {po:po,dl:dl,diff:Math.round((po-dl)*100)/100};}
function dlvState(r,n){var no=purTrim(r.pono),ms=data.pomods||[],m=ms.filter(function(d){return purTrim(d.pono)===no&&(d.status==='대기'||d.status==='진행중');})[0];
  if(m)return {t:'발주수정 '+m.status,w:true};
  if(r.status==='완료'&&n.diff===0)return {t:'처리 완료'};
  if(r.partial)return {t:'부분납품 중'};
  if(n.diff>0)return {t:'적게 납품',w:true};if(n.diff<0)return {t:'초과 납품',w:true};
  if(ms.some(function(d){return d.dlvId===r.id&&d.status==='완료';})&&r.status!=='완료')return {t:'발주수정 완료'};
  return {t:r.status==='완료'?'처리 완료':'정상'};}
function dlvSum(s,r){var n=dlvNums(r),st=dlvState(r,n),ob=dlvOverBox(s,r),w=h('div',{class:'dlvsum'},
    h('span',{},'발주수량 '+podNum(n.po)),h('span',{},'납품수량 '+podNum(n.dl)),n.diff?h('span',{},(n.diff>0?'남은 수량 ':'초과 수량 ')+podNum(Math.abs(n.diff))):null,
    h('span',{class:'dlvstate'+(st.w?' warn':'')},st.t));
  if(ob)Array.prototype.slice.call(ob.querySelectorAll('button')).forEach(function(b){w.append(b);});return w;}
function dlvOverBox(s,r){   /* v158 「초과 N · 발주수정 대기」 + 「발주수정 보기」(문서는 저절로 생김) · v159 「남음 N」·「발주수정」·「부분납품」 */
  if(r.status!=='대기'&&r.status!=='오류')return null;var ov=dlvOver(r);
  if(!ov.length){
    if(r.status!=='대기')return null;var un=dlvUnder(r);   /* v161 손으로 넣은(flow 아닌) 구매납품 대기도 */
    if(!un.length)return null;return chooseBox(r,un);
  }
  var no=purTrim(r.pono),m=(data.pomods||[]).filter(function(d){return purTrim(d.pono)===no&&(d.status==='대기'||d.status==='진행중');})[0];
  return h('div',{class:'dlvover'},h('span',{class:'podwarn'},'초과 '+ov.map(function(o){return podNum(o.over);}).join(', ')+(m?' · 발주수정 '+m.status:'')),
    m?(canMenu(menuOf('pomods'),'r')?h('button',{type:'button',class:'btn small',on:{click:function(e){e.stopPropagation();e.preventDefault();go('pomods');}}},'발주수정 보기'):null)
      :(canCol('erp_pomods','w')&&canCol('erp_purdelvs','w')?h('button',{type:'button',class:'btn small',on:{click:function(e){e.stopPropagation();e.preventDefault();var k='b:'+r.id;if(podBusy[k])return;podBusy[k]=1;setTimeout(function(){podBusy[k]=0;},4000);overMake(r,ov);}}},'발주수정'):null));
}
/* v161 넘치게 납품: 발주수정 대기가 없을 때(사장님이 지운 뒤 등) 「발주수정」 단추로 다시 만듦 — 새 발주수량 = 지금 발주수량 + 초과 */
function overMake(r,ov){
  var no=purTrim(r.pono),id='mod_'+no+'_'+r.id;if(!ov.length||!/^[A-Za-z0-9_-]+$/.test(id))return;
  var rows=ov.map(function(o){return {cname:o.x.cname||'',ccode:purTrim(o.x.ccode),cspec:o.x.cspec||'',unit:o.x.unit||'',curqty:o.base,qty:Math.round((o.base+o.over)*100)/100};});
  if(!confirm(no+' 발주수량을 '+rows.map(function(o){return podNum(o.qty);}).join(', ')+'(으)로 고치는 발주수정을 대기로 만듭니다.'))return;
  db.collection('erp_pomods').doc(id).create({pono:no,vendor:r.vendor||'',rows:rows,status:'대기',agentNote:'',createdAt:new Date().toISOString(),route:routeOf(BYKEY.pomods),
    auto:true,basis:dlvSig(r),dlvId:r.id,purId:r.purId||'',purCol:r.purCol||'erp_purchases'}).then(function(){return db.collection('erp_purdelvs').doc(r.id).update({modSig:dlvSig(r)});}).then(function(){flash('발주수정을 대기로 만들었습니다.');},function(e){flash('만들지 못했습니다. '+errText(e),true);});
}
/* v158 사장님 「발주수정시 그냥 동일 발주서로 실제 납품완료된 발주서 수량으로 바로 수정대기 폼이 대기중으로 되게 하면 안될까?」
   구매납품 대기(또는 「초과」로 오류난) 문서가 남은 수량보다 많으면 같은 발주번호 발주수정(erp_pomods/mod_<발주번호>_<납품문서 id>, auto)을 대기로 저절로 만든다.
   새 발주수량 = 지금 발주수량 + 초과분. 납품수량이 바뀌면(수정요청) 따라 고치고, 초과가 없어지면 지운다 — 발주수정이 대기일 때만. 진행중·완료는 안 건드림.
   한 발주에 대기·진행중 발주수정은 하나. 사장님이 지우면(같은 납품수량일 때) 다시 안 만든다(납품 문서 modSig). 「초과」로 오류난 납품 문서는 대기로 돌린다. */
function dlvSig(r){return JSON.stringify((r.rows||[]).map(function(x){return [purTrim(x.ccode),Number(x.qty||0)];}));}
function podModSync(){
  if(!db||!db.collection||data.purdelvs==null||data.pomods==null||data.purchases==null||data.purords==null||!canCol('erp_pomods','w')||!canCol('erp_purdelvs','w'))return;
  data.purdelvs.forEach(function(r){
    if(!r.id)return;var err=r.status==='오류'&&/초과/.test(String(r.agentNote||''));if(r.status!=='대기'&&!err)return;
    var no=purTrim(r.pono),ov=dlvOver(r),sig=dlvSig(r),id='mod_'+no+'_'+r.id;if(!/^[A-Za-z0-9_-]+$/.test(id))return;
    var mine=data.pomods.filter(function(d){return d.id===id;})[0];
    if(mine&&mine.kind==='cut'){   /* v159 남은 발주 삭제: 납품수량이 바뀌면 따라감, 남은 수량이 없어지면 지움(대기일 때만) */
      if(mine.status!=='대기'||mine.basis===sig)return;var un=dlvUnder(r),bc='c:'+id,wc=JSON.stringify([cutRows(un),sig]);if(podBusy[bc]===wc)return;podBusy[bc]=wc;
      if(un.length)db.collection('erp_pomods').doc(id).updateIf(function(c){return c.status==='대기'?{rows:cutRows(un),basis:sig}:null;}).catch(function(){podBusy[bc]='';});
      else db.collection('erp_pomods').doc(id).deleteIf(function(c){return c.status==='대기';}).catch(function(){podBusy[bc]='';});
      return;}
    var other=data.pomods.filter(function(d){return d.id!==id&&purTrim(d.pono)===no&&(d.status==='대기'||d.status==='진행중');})[0];
    var rows=ov.map(function(o){return {cname:o.x.cname||'',ccode:purTrim(o.x.ccode),cspec:o.x.cspec||'',unit:o.x.unit||'',curqty:o.base,qty:Math.round((o.base+o.over)*100)/100};});
    var bk='m:'+id,want=JSON.stringify([rows,sig]);if(podBusy[bk]===want)return;
    if(!ov.length){if(mine&&mine.status==='대기'&&mine.auto){podBusy[bk]=want;db.collection('erp_pomods').doc(id).deleteIf(function(c){return c.status==='대기';}).catch(function(){podBusy[bk]='';});}return;}
    if(mine){if(mine.status==='대기'&&mine.basis!==sig){podBusy[bk]=want;
        db.collection('erp_pomods').doc(id).updateIf(function(c){return c.status==='대기'?{rows:rows,basis:sig}:null;}).catch(function(){podBusy[bk]='';});}
      return;}
    if(other||r.modSig===sig)return;   /* 같은 발주 다른 발주수정이 처리 중 · 사장님이 지운 것 */
    podBusy[bk]=want;
    db.collection('erp_pomods').doc(id).create({pono:no,vendor:r.vendor||'',rows:rows,status:'대기',agentNote:'',createdAt:new Date().toISOString(),route:routeOf(BYKEY.pomods),
        auto:true,basis:sig,dlvId:r.id,purId:r.purId||'',purCol:r.purCol||'erp_purchases'})
      .then(function(){var o={modSig:sig};if(err){o.status='대기';o.agentNote='';}return db.collection('erp_purdelvs').doc(r.id).update(o);})
      .catch(function(e){podBusy[bk]='';console.warn('발주수정 못 만듦',no,e);});
  });
}
function purchDoc(d){
  d.rows=(d.rows||[]).map(function(o){var m=purPlate(o.ccode)||{};return {cname:m.name||'',ccode:purTrim(o.ccode),cspec:m.spec||'',unit:m.unit||'',qty:Number(o.qty),duedate:o.duedate,wh:o.wh,vendor:o.vendor,io:purTrim(o.io),cur:purTrim(o.cur),price:Number(o.price)};});
  rateRowsSet(d.rows,d.reqdate);   /* v167 KRW 아닌 줄 = 영림원 환율정보 매매기준율 */
  d.stage='';d.reqno='';d.apprno='';d.pos=[];
}
function purchNos(r){return [['요청번호',r.reqno],['품의번호',r.apprno],['발주번호',(r.pos||[]).map(function(p){return [p.pono,p.vendor].filter(Boolean).join(' · ');}).join(', ')]];}
/* v121 나눠 넣기. 두 길 겹침 = 오류 뺀 문서 중 요청일·품번·수량이 모두 같은 요청(구매거래처는 요청에서 비어 있을 수 있어 안 봄) */
function purReqKey(r){return [r.reqdate].concat((r.rows||[]).map(function(o){return [purTrim(o.ccode),Number(o.qty)].join('|');}).sort()).join('\n');}
function purCross(other,v){
  var k=purReqKey(v);
  return (data[other]||[]).some(function(r){return r.status!=='오류'&&purReqKey(r)===k;})?'같은 요청(요청일·품번·수량)이 「'+BYKEY[other].title+'」 탭에 이미 있습니다. 저장하지 않았습니다.':'';
}
function purreqCheck(v){return (v.rows||[]).map(function(o){return purPlateErr(o.ccode)||purQtyErr('요청수량')(o.qty)||optsErr('창고',PUR_WHS)(o.wh)||purVendorErr(o.vendor);}).filter(Boolean)[0]||'';}
function purreqSaveCheck(v){return purCross('purchases',v);}
function purreqDoc(d){
  d.rows=(d.rows||[]).map(function(o){var m=purPlate(o.ccode)||{};return {cname:m.name||'',ccode:purTrim(o.ccode),cspec:m.spec||'',unit:m.unit||'',qty:Number(o.qty),duedate:o.duedate,wh:o.wh,vendor:purTrim(o.vendor)};});
  d.stage='';d.reqno='';
}
/* 구매품의입력·구매발주입력 = 앞 문서 하나를 골라 저장(수입Payment impChainFn 꼴). 앞 문서 = 완료 + 영림원 번호 있음 + 이어진 뒤 문서 없음(오류 뺌) */
var PUR_LINK={purapprs:{prev:'purreqs',idK:'reqId',noK:'reqno',linkK:'linkReqno',noLab:'요청번호',dateK:'apprdate',pickT:'구매요청 고르기',none:'고를 구매요청이 없습니다.',edit:1},
  purords:{prev:'purapprs',idK:'apprId',noK:'apprno',linkK:'linkApprno',noLab:'품의번호',dateK:'podate',pickT:'구매품의 고르기',none:'고를 구매품의가 없습니다.'}};
function purLinkNext(key,r){var c=PUR_LINK[key],no=purTrim(r[c.noK]);return (data[key]||[]).filter(function(x){return x.status!=='오류'&&(x[c.idK]===r.id||(!!no&&purTrim(x[c.linkK])===no));});}
function purLinkOpen(key){var c=PUR_LINK[key];return (data[c.prev]||[]).filter(function(r){return r.id&&r.status==='완료'&&!ylwGone(r)&&!isEmpty(purTrim(r[c.noK]))&&!purLinkNext(key,r).length;});}
function purLinkFn(key){
  var s=BYKEY[key],c=PUR_LINK[key],prev=null,rows=[],busy=false;
  var fDate=makeField(s.fields.filter(function(f){return f.k===c.dateK;})[0]);
  var who=h('div',{class:'wcpicks',role:'group','aria-label':c.pickT}),none=h('p',{class:'hint',hidden:true},c.none);
  var out=h('p',{class:'pslink','aria-live':'polite'}),msg=h('span',{class:'msg','aria-live':'polite'}),head=h('p',{class:'hint',style:'margin:4px 0 0'}),tb=h('tbody',{});
  var btn=h('button',{type:'button',class:'btn primary',on:{click:saveIt}},'저장');
  var COLS=s.rowFields.map(function(f){return f.label;});
  var parts=h('div',{class:'ifbox',hidden:true},h('div',{class:'grid',style:'margin-top:12px'},fDate.el),head,
    h('div',{class:'sub',style:'margin-top:12px'},'원장'),
    h('div',{class:'tw'},h('table',{},h('thead',{},h('tr',{},COLS.map(function(t){return h('th',{},t);}))),tb)),
    h('div',{class:'row'},btn,msg));
  function lab(r){var a=r.rows||[];return [r[c.noK],key==='purapprs'?r.reqdate:r.apprdate,a.length?(a[0].cname||a[0].ccode)+(a.length>1?' 외 '+(a.length-1)+'줄':''):''].filter(Boolean).join(' · ');}
  function drawWho(){
    var a=purLinkOpen(key);none.hidden=!!a.length;
    who.replaceChildren.apply(who,a.map(function(r){var on=!!prev&&r.id===prev.id;
      return h('button',{type:'button',class:'btn small wcpick'+(on?' primary':''),'aria-pressed':on?'true':'false',disabled:busy,on:{click:function(){pick(on?null:r);}}},lab(r));}));
  }
  function cell(f,r){   /* 품의: 구매거래처·내외자구분·통화·단가 칸 · 나머지는 글자 */
    if(!c.edit||['vendor','io','cur','price'].indexOf(f.k)<0)return show(r.v[f.k]);
    return r.f[f.k].el;
  }
  function draw(){
    parts.hidden=!prev;btn.disabled=busy;
    if(!prev)return;
    head.textContent=key==='purapprs'?'요청번호 '+show(prev.reqno)+' · 요청일 '+show(prev.reqdate):'품의번호 '+show(prev.apprno)+' · 요청번호 '+show(prev.linkReqno)+' · 품의일 '+show(prev.apprdate);
    tb.replaceChildren.apply(tb,rows.map(function(r){
      return h('tr',{},s.rowFields.map(function(f,i){return h('td',{'data-l':f.label,class:i?null:'nm'},cell(f,r));}));}));
    rows.forEach(function(r){Object.keys(r.f||{}).forEach(function(k){Array.prototype.forEach.call(r.f[k].el.querySelectorAll('select,input'),function(x){x.disabled=busy;});});});
  }
  function rowOf(o){
    var r={v:Object.assign({},o),f:{}};
    if(!c.edit)return r;
    ['vendor','io','cur','price'].forEach(function(k){var f=makeField(Object.assign({},s.rowFields.filter(function(x){return x.k===k;})[0]));var l=f.el.querySelector('label,.lab');if(l)l.remove();if(!isEmpty(o[k]))f.set(String(o[k]));r.f[k]=f;});
    var cc={f:{k:'ccode'},el:h('span',{}),get:function(){return r.v.ccode;}};
    var hk={fields:[cc,r.f.vendor,r.f.io,r.f.cur,r.f.price],el:r.f.vendor.el};purRowHook(hk,fDate);r.redo=hk.purRedo;   /* v80·v119 구매단가 저절로 — 구매거래처·품의일이 바뀌면 다시 */
    return r;
  }
  function pick(p){
    prev=p;msg.textContent='';if(p)out.textContent='';
    if(p){fDate.reset();fDate.set(conToday());}
    rows=p?(p.rows||[]).map(rowOf):[];
    draw();drawWho();
    if(c.edit)redoAll();
  }
  function redoAll(){rows.forEach(function(r){if(r.redo)r.redo();});}
  fDate.el.addEventListener('change',function(){if(c.edit)redoAll();});
  function vals(r){var o=Object.assign({},r.v);if(c.edit)['vendor','io','cur','price'].forEach(function(k){o[k]=purTrim(r.f[k].get());});return o;}
  function rowErr(o){
    if(!c.edit)return '';
    if(!o.vendor)return (o.cname||o.ccode)+' 구매거래처를 넣으세요.';
    if(isEmpty(o.price))return (o.cname||o.ccode)+' 단가를 넣으세요.';
    var e=impPosErr('단가')(o.price);return e?(o.cname||o.ccode)+' '+e:'';
  }
  function saveIt(){
    if(!db){msg.textContent='저장소에 연결되지 않아 저장할 수 없습니다.';msg.className='msg bad';return;}
    var date=fDate.get();fDate.setError(date?'':'필수 항목입니다.');
    var vs=rows.map(vals),bad=vs.map(rowErr).filter(Boolean)[0]||'';
    if(c.edit&&!bad){var seen={};vs.forEach(function(o){var k=o.vendor+'|'+purTrim(o.ccode);if(seen[k])bad=bad||'같은 구매거래처에 품번 「'+o.ccode+'」 줄이 둘입니다. 저장하지 않았습니다.';seen[k]=1;});}
    if(!bad&&date)bad=rateRowsErr(vs,date);   /* v167 */
    if(!bad)bad=purWhErr(vs);   /* v244 품의·발주 나눠 넣기도 창고 하나 */
    if(!date||bad){msg.textContent=bad||'필수 항목이 비어 있습니다.';msg.className='msg bad';return;}
    var p=prev;busy=true;draw();drawWho();msg.textContent='저장하는 중입니다.';msg.className='msg';
    function stop(t){busy=false;draw();drawWho();msg.textContent=t;msg.className='msg bad';}
    freshCheck().then(function(old){
      if(old){stop(old);return;}
      if(!purLinkOpen(key).some(function(x){return x.id===p.id;})){stop('이 '+c.noLab+' 은(는) 그 사이 이어졌거나 고를 수 없게 되었습니다. 저장하지 않았습니다.');return;}
      var doc={rows:vs.map(function(o){var x={cname:o.cname||'',ccode:purTrim(o.ccode),cspec:o.cspec||'',unit:o.unit||'',qty:Number(o.qty),duedate:o.duedate,wh:o.wh,vendor:purTrim(o.vendor),io:purTrim(o.io),cur:purTrim(o.cur),price:Number(o.price)};return x;}),
        status:'대기',agentNote:'',createdAt:new Date().toISOString(),route:routeOf(s)};
      rateRowsSet(doc.rows,date);   /* v167 */
      if(key==='purapprs'){doc.reqId=p.id;doc.linkReqno=purTrim(p.reqno);doc.reqdate=p.reqdate;doc.apprdate=date;doc.apprno='';}
      else{doc.apprId=p.id;doc.reqId=p.reqId||'';doc.linkApprno=purTrim(p.apprno);doc.linkReqno=p.linkReqno||'';doc.reqdate=p.reqdate||'';doc.apprdate=p.apprdate||'';doc.podate=date;doc.pos=[];}
      return db.collection('erp_'+key).add(doc).then(function(ref){
        dataPut(key,doc,ref);
        busy=false;pick(null);out.textContent=(p[c.noK])+' 을(를) 저장했습니다. 대기로 쌓였습니다.';
        refreshLists();renderList();renderNav();renderSum();
      },function(e){stop('저장하지 못했습니다. '+errText(e));});
    });
  }
  var fn={};
  fn.refresh=function(){
    if(busy)return;
    if(prev&&!purLinkOpen(key).some(function(r){return r.id===prev.id;}))pick(null);
    drawWho();
  };
  fn.take=function(recs,done){   /* 양식 한 번호 = 한 건 */
    done(xlGroup(recs,c.linkK).map(function(g){
      var a=purLinkOpen(key).filter(function(r){return purTrim(r[c.noK])===g.no;})[0],used=!a&&(data[c.prev]||[]).some(function(r){return purTrim(r[c.noK])===g.no;}),rc=g.recs[0];
      return {label:[g.no||'('+c.noLab+' 없음)',rc[c.dateK]].concat(c.edit?g.recs.map(function(x){return [x.ccode,x.vendor,show(x.price)].filter(Boolean).join(' ');}):[]).filter(Boolean).join(' · '),why:a?'':used?'이미 이어졌거나 영림원 등록 전인 '+c.noLab+' 입니다':'없는 '+c.noLab+' 입니다',fill:a?function(){
        pick(a);if(rc[c.dateK])fDate.set(rc[c.dateK]);
        if(c.edit){var miss=[],usedR={};
          g.recs.forEach(function(x){if(!x.ccode)return;var i=-1;rows.some(function(r,j){if(!usedR[j]&&purTrim(r.v.ccode)===purTrim(x.ccode)){i=j;return true;}return false;});
            if(i<0){miss.push(x.ccode);return;}usedR[i]=1;var r=rows[i];
            ['vendor','io','cur','price'].forEach(function(k){if(!isEmpty(x[k]))r.f[k].set(String(x[k]).trim());});});
          redoAll();msg.textContent=miss.length?'이 요청에 없는 품번(미등록): '+miss.join(', '):'';msg.className='msg bad';}
      }:null};
    }));
  };
  fn.box=h('section',{class:'ps inform conwho'},h('h3',{},c.pickT),who,none,out,parts);
  return fn;
}
/* v80 납품 입고. 남은 수량 = 발주수량 - 그 발주·품번의 앞선 납품 수량(오류 건 뺌, 처리 전 문서 포함). 소수 2자리까지라 빼기 오차만 지운다 */
function purDone(pono,code){return (data.purdelvs||[]).filter(function(r){return r.status!=='오류'&&purTrim(r.pono)===pono;}).reduce(function(n,r){return (r.rows||[]).reduce(function(m,x){return purTrim(x.ccode)===code?m+Number(x.qty||0):m;},n);},0);}
function purOpen(){
  var out=[];
  (data.purchases||[]).map(function(d){return [d,'erp_purchases'];}).concat((data.purords||[]).map(function(d){return [d,'erp_purords'];}))   /* v121 나눠 넣은 발주도 */
   .sort(function(x,y){return String(x[0].createdAt||'')<String(y[0].createdAt||'')?-1:1;}).forEach(function(dc){
    var d=dc[0];if(!d.id||d.status!=='완료')return;
    (d.pos||[]).forEach(function(p){
      var no=purTrim(p.pono),vd=purTrim(p.vendor);if(!no)return;
      var rows=(d.rows||[]).filter(function(x){return purTrim(x.vendor)===vd;}).map(function(x){
        var code=purTrim(x.ccode),po=poQtyOf(no,code,x.qty);   /* v157 완료된 발주수정 반영 */
        return {cname:x.cname||'',ccode:code,cspec:x.cspec||'',unit:x.unit||'',price:x.price,poqty:po,wh:x.wh||'',left:Math.round((po-purDone(no,code))*100)/100};
      }).filter(function(x){return x.left>0;});
      if(rows.length)out.push({id:d.id+'/'+no,purId:d.id,purCol:dc[1],pono:p.pono,vendor:p.vendor,rows:rows});
    });
  });
  return out;
}
function purdPickFn(){
  var s=BYKEY.purdelvs,po=null,rows=[],busy=false;
  var fDate=makeField(s.fields.filter(function(f){return f.k==='dlvdate';})[0]);
  var who=h('div',{class:'wcpicks',role:'group','aria-label':'발주 고르기'}),none=h('p',{class:'hint',hidden:true},'납품할 발주가 없습니다.');
  var out=h('p',{class:'pslink','aria-live':'polite'}),msg=h('span',{class:'msg','aria-live':'polite'}),tb=h('tbody',{});
  var btn=h('button',{type:'button',class:'btn primary',on:{click:saveIt}},'저장');
  var COLS=['품명','품번','규격','단위','단가','발주수량','남은 수량','납품수량','창고'];
  var parts=h('div',{class:'ifbox',hidden:true},h('div',{class:'grid',style:'margin-top:12px'},fDate.el),
    h('div',{class:'sub',style:'margin-top:12px'},'원장'),
    h('div',{class:'tw'},h('table',{},h('thead',{},h('tr',{},COLS.map(function(t){return h('th',{},t);}))),tb)),
    h('div',{class:'row'},btn,msg));
  function drawWho(){
    var a=purOpen();none.hidden=!!a.length;
    who.replaceChildren.apply(who,a.map(function(r){var on=!!po&&r.id===po.id;
      return h('button',{type:'button',class:'btn small wcpick'+(on?' primary':''),'aria-pressed':on?'true':'false',disabled:busy,on:{click:function(){pick(on?null:r);}}},r.pono+' · '+(r.vendor||''));}));
  }
  function draw(){
    parts.hidden=!po;
    tb.replaceChildren.apply(tb,rows.map(function(r){
      var d=function(l,c,cls){return h('td',{'data-l':l,class:cls||null},c);};
      var inp=h('input',{type:'number',class:'cprice',min:'0',step:'any',inputmode:'decimal','aria-label':r.cname+' 납품수량',value:String(r.qty),disabled:busy,on:{input:function(e){r.qty=e.target.value;msg.textContent='';}}});
      var whF=makeField(Object.assign({},BYKEY.purdelvs.rowFields.filter(function(f){return f.k==='wh';})[0],{type:'combo',opts:PUR_WHS,req:0,def:null})),sel=whF.el;   /* v117 목록 밖 창고도 「직접 입력」 · 칸 옆 「미등록」 */
      var wl=sel.querySelector('label');if(wl)wl.remove();whF.set(r.wh);
      var whOn=function(){r.wh=whF.get();msg.textContent='';};sel.addEventListener('change',whOn);sel.addEventListener('input',whOn);
      if(busy)Array.prototype.forEach.call(sel.querySelectorAll('select,input'),function(x){x.disabled=true;});
      return h('tr',{},[d('품명',r.cname,'nm'),d('품번',r.ccode),d('규격',r.cspec),d('단위',r.unit),d('단가',show(r.price)),d('발주수량',show(r.poqty)),d('남은 수량',show(r.left)),d('납품수량',inp),d('창고',sel)]);
    }));
    btn.disabled=busy;
  }
  function pick(r){
    po=r;msg.textContent='';if(r)out.textContent='';
    rows=r?r.rows.map(function(x){return Object.assign({},x,{qty:x.left});}):[];
    if(r){fDate.reset();fDate.set(conToday());}
    draw();drawWho();
  }
  function rowErr(r,left){
    var q=purTrim(r.qty);
    if(q===''||Number(q)===0)return r.cname+' 납품수량을 넣으세요. 이번에 안 온 줄을 빼는 것은 영림원 시험 전이라 아직 저장할 수 없습니다.';
    var e=purQtyErr('납품수량')(q);if(e)return r.cname+' '+e;
    return Number(q)>left?r.cname+' 납품수량이 남은 수량 '+show(left)+' 보다 많습니다.':'';
  }
  function saveIt(){
    if(!db){msg.textContent='저장소에 연결되지 않아 저장할 수 없습니다.';msg.className='msg bad';return;}
    var date=fDate.get();fDate.setError(date?'':'필수 항목입니다.');
    var bad=rows.map(function(r){return rowErr(r,r.left);}).filter(Boolean)[0];
    if(!date||bad){msg.textContent=bad||'필수 항목이 비어 있습니다.';msg.className='msg bad';return;}
    var p=po;busy=true;draw();drawWho();msg.textContent='저장하는 중입니다.';msg.className='msg';
    function stop(t){busy=false;draw();drawWho();msg.textContent=t;msg.className='msg bad';}
    freshCheck().then(function(old){
      if(old){stop(old);return;}
      var now=purOpen().filter(function(x){return x.id===p.id;})[0];   /* 그 사이 다른 납품이 저장되었을 수 있다 */
      var late=!now?'이 발주는 그 사이 남은 수량이 없어졌습니다.':rows.map(function(r){var x=now.rows.filter(function(y){return y.ccode===r.ccode;})[0];return x?rowErr(r,x.left):r.cname+' 은(는) 그 사이 남은 수량이 없어졌습니다.';}).filter(Boolean)[0];
      if(late){stop(late+' 저장하지 않았습니다.');return;}
      var doc={purId:p.purId,purCol:p.purCol,pono:p.pono,vendor:p.vendor,dlvdate:date,rows:rows.map(function(r){return {cname:r.cname,ccode:r.ccode,cspec:r.cspec,unit:r.unit,poqty:r.poqty,qty:Number(r.qty),price:r.price,wh:r.wh};}),dlvno:'',status:'대기',agentNote:'',createdAt:new Date().toISOString(),route:routeOf(s)};
      return db.collection('erp_purdelvs').add(doc).then(function(ref){
        dataPut('purdelvs',doc,ref);
        busy=false;pick(null);out.textContent=p.pono+' 납품을 저장했습니다. 대기로 쌓였습니다.';
        renderList();renderNav();renderSum();
      },function(e){stop('저장하지 못했습니다. '+errText(e));});
    });
  }
  var fn={};
  fn.refresh=function(){
    if(busy)return;
    if(po&&!purOpen().some(function(r){return r.id===po.id;}))pick(null);
    drawWho();
  };
  fn.take=function(recs,done){   /* v91 */
    done(xlGroup(recs,'pono').map(function(g){
      var a=purOpen().filter(function(r){return purTrim(r.pono)===g.no;})[0];
      return {label:[g.no||'(발주번호 없음)',g.recs[0].dlvdate].concat(g.recs.map(function(r){return (r.ccode||'')+' '+show(r.qty);})).filter(Boolean).join(' · '),why:a?'':'없는 발주번호이거나 납품이 끝난 발주입니다',fill:a?function(){
        pick(a);if(g.recs[0].dlvdate)fDate.set(g.recs[0].dlvdate);var miss=[];
        g.recs.forEach(function(rc){if(!rc.ccode)return;var x=rows.filter(function(y){return y.ccode===purTrim(rc.ccode);})[0];if(!x){miss.push(rc.ccode);return;}if(!isEmpty(rc.qty))x.qty=rc.qty;if(rc.wh)x.wh=purTrim(rc.wh);});
        draw();msg.textContent=miss.length?'이 발주에 없는 품번(미등록): '+miss.join(', '):'';msg.className='msg bad';
      }:null};
    }));
  };
  fn.box=h('section',{class:'ps inform conwho'},h('h3',{},'발주 고르기'),who,none,out,parts);
  return fn;
}
/* ---------- v229 구매 정산 ----------
   고를 수 있는 것 = 구매납품 완료(납품번호 있음) 중 정산 문서(오류 뺌)가 없는 것. 문서 id = calc_<구매납품 id>(create — 두 번 안 생김).
   줄 = 구매납품 줄 그대로(보기만). 머리 = 세금계산서일(처음 값 오늘)·증빙·지급방법(처음 값 = 11-13 시험 값, 임시). */
function calcOpen(){
  var done={};(data.purcalcs||[]).forEach(function(c){if(c.status!=='오류'&&c.dlvId)done[c.dlvId]=1;});
  return (data.purdelvs||[]).filter(function(r){return r.id&&r.status==='완료'&&purTrim(r.dlvno)&&!done[r.id];})
   .sort(function(a,b){return String(a.createdAt||'')<String(b.createdAt||'')?-1:1;});
}
function purcPickFn(){
  var s=BYKEY.purcalcs,dv=null,busy=false;
  var fx=function(k){return makeField(Object.assign({},s.fields.filter(function(f){return f.k===k;})[0]));};
  var fDate=fx('taxdate'),fPd=fx('paydate'),fEvid=fx('evid'),fPay=fx('paytype'),fBill=fx('billdate'),fKind=fx('billkind'),billSame=true;
  fDate.el.addEventListener('change',function(){if(billSame)fBill.set(fDate.get());});fBill.el.addEventListener('change',function(){billSame=fBill.get()===fDate.get();});   /* 발행일 처음 값 = 세금계산서일(임시) */
  var who=h('div',{class:'wcpicks',role:'group','aria-label':'구매납품 고르기'}),none=h('p',{class:'hint',hidden:true},'정산할 구매납품이 없습니다.');
  var out=h('p',{class:'pslink','aria-live':'polite'}),msg=h('span',{class:'msg','aria-live':'polite'}),tb=h('tbody',{});
  var btn=h('button',{type:'button',class:'btn primary',on:{click:saveIt}},'저장');
  var COLS=['품명','품번','규격','단위','입고단가','입고수량','창고'];
  var parts=h('div',{class:'ifbox',hidden:true},h('div',{class:'grid',style:'margin-top:12px'},fDate.el,fPd.el,fEvid.el,fPay.el,fBill.el,fKind.el),
    h('div',{class:'sub',style:'margin-top:12px'},'원장'),
    h('div',{class:'tw'},h('table',{},h('thead',{},h('tr',{},COLS.map(function(t){return h('th',{},t);}))),tb)),
    h('div',{class:'row'},btn,msg));
  function drawWho(){
    var a=calcOpen();none.hidden=!!a.length;
    who.replaceChildren.apply(who,a.map(function(r){var on=!!dv&&r.id===dv.id;
      return h('button',{type:'button',class:'btn small wcpick'+(on?' primary':''),'aria-pressed':on?'true':'false',disabled:busy,on:{click:function(){pick(on?null:r);}}},purTrim(r.dlvno)+' · '+(r.vendor||''));}));
  }
  function draw(){
    parts.hidden=!dv;
    tb.replaceChildren.apply(tb,(dv?dv.rows||[]:[]).map(function(r){
      var d=function(l,c,cls){return h('td',{'data-l':l,class:cls||null},c);};
      return h('tr',{},[d('품명',show(r.cname),'nm'),d('품번',show(r.ccode)),d('규격',show(r.cspec)),d('단위',show(r.unit)),d('입고단가',show(r.price)),d('입고수량',show(r.qty)),d('창고',show(r.wh))]);
    }));
    btn.disabled=busy;
  }
  function pick(r){
    dv=r;msg.textContent='';if(r)out.textContent='';
    if(r){var t=conToday();fDate.reset();fDate.set(t);fPd.reset();fEvid.reset();fEvid.set(CALC_EVIDS[0]);fPay.reset();fPay.set(CALC_PAYS[0]);fBill.reset();fBill.set(t);billSame=true;fKind.reset();fKind.set(CALC_KINDS[0]);}
    draw();drawWho();
  }
  function saveIt(){
    if(!db){msg.textContent='저장소에 연결되지 않아 저장할 수 없습니다.';msg.className='msg bad';return;}
    var date=fDate.get(),ev=purTrim(fEvid.get()),pay=purTrim(fPay.get()),bd=fBill.get(),bk=purTrim(fKind.get()),pd=fPd.get()||'';
    [[fDate,date],[fEvid,ev],[fPay,pay],[fBill,bd],[fKind,bk]].forEach(function(x){x[0].setError(x[1]?'':'필수 항목입니다.');});
    if(!date||!ev||!pay||!bd||!bk){msg.textContent='필수 항목이 비어 있습니다.';msg.className='msg bad';return;}
    var r=dv;busy=true;draw();drawWho();msg.textContent='저장하는 중입니다.';msg.className='msg';
    function stop(t){busy=false;draw();drawWho();msg.textContent=t;msg.className='msg bad';}
    freshCheck().then(function(old){
      if(old){stop(old);return;}
      if(!calcOpen().some(function(x){return x.id===r.id;})){stop('이 구매납품은 그 사이 정산 문서가 생겼습니다. 저장하지 않았습니다.');return;}
      var doc={dlvId:r.id,purId:r.purId||'',purCol:r.purCol||'erp_purchases',dlvno:purTrim(r.dlvno),pono:r.pono||'',vendor:r.vendor||'',dlvdate:r.dlvdate||'',
        inno:'',taxdate:date,paydate:pd,evid:ev,paytype:pay,billdate:bd,billkind:bk,
        rows:(r.rows||[]).map(function(x){return {cname:x.cname||'',ccode:x.ccode||'',cspec:x.cspec||'',unit:x.unit||'',price:x.price,qty:Number(x.qty),wh:x.wh||''};}),
        stage:'',slipno:'',taxno:'',status:'대기',agentNote:'',createdAt:new Date().toISOString(),route:routeOf(s)};
      var id='calc_'+r.id;
      return db.collection('erp_purcalcs').doc(id).create(doc).then(function(){
        dataPut('purcalcs',doc,{id:id});
        busy=false;pick(null);out.textContent=doc.dlvno+' 정산을 저장했습니다. 대기로 쌓였습니다.';
        renderList();renderNav();renderSum();
      },function(e){stop('저장하지 못했습니다. '+errText(e));});
    });
  }
  var fn={};
  fn.refresh=function(){
    if(busy)return;
    if(dv&&!calcOpen().some(function(r){return r.id===dv.id;}))pick(null);
    drawWho();
  };
  fn.take=function(recs,done){   /* 양식 한 번호 = 한 건 */
    done(xlGroup(recs,'dlvno').map(function(g){
      var a=calcOpen().filter(function(r){return purTrim(r.dlvno)===g.no;})[0],v=g.recs[0];
      return {label:[g.no||'(납품번호 없음)',v.taxdate,v.evid,v.paytype].filter(Boolean).join(' · '),why:a?'':'없는 납품번호이거나 정산 문서가 이미 있는 구매납품입니다',fill:a?function(){
        pick(a);if(v.taxdate){fDate.set(v.taxdate);fBill.set(v.taxdate);}if(v.paydate)fPd.set(v.paydate);if(v.evid)fEvid.set(purTrim(v.evid));if(v.paytype)fPay.set(purTrim(v.paytype));
        if(v.billdate){fBill.set(v.billdate);billSame=v.billdate===fDate.get();}if(v.billkind)fKind.set(purTrim(v.billkind));
      }:null};
    }));
  };
  fn.box=h('section',{class:'ps inform conwho'},h('h3',{},'구매납품 고르기'),who,none,out,parts);
  return fn;
}
/* ---------- v81 생산 관리 ----------
   새 생산: 고를 수 있는 품목 = 앞 단계(품목·BOM·흐름·재공품·소요자재·워크센터·외주계약)가 모두 완료된 제품·부속. 제품이면 BOM 의 부속까지 다 봐야 한다.
   공정 줄 = 완료된 9단계 문서의 procs · 업체 = 완료된 10단계 줄 중 완료 계약이 있는 곳, 우선순위 순. 제품 = 부속 줄(BOM 수량 그대로, 재고로 줄이지 않음 — 임시) + 제품 줄(T조립).
   진행 중: 카드 = 생산 한 건. 앞 공정 납품이 있어야 다음 공정 [납품 입력]이 열린다. 재공품 안 보냄·앞 공정보다 많음은 시험 전이라 막지 않고 글만 보인다.
   재공품 보내기 = 앞 공정 납품 합 - 이미 보낸 합(오류 뺌, 처리 전 문서 포함)을 문서 하나로. 다음 줄이 같은 업체면 단추·문서가 없다(v84 시험 확인: 그 업체 창고에 이미 있음).
   v84 완성 부속 보내기 = 재공품 보내기와 같은 틀, 부속 마지막 공정 → 제품 첫 공정(조립) 업체. 문서 kind 로 가른다. 영림원 출고는 시험 전. */
function prodNum(v){return Math.round(Number(v||0)*100)/100;}
function prodProcs(code){var d=imHad(code).filter(function(r){return r.status==='완료';})[0];return d?(d.procs||[]).filter(function(p){return p&&!isEmpty(p.proc);}):[];}
function prodWcs(code,seq,proc){
  var a=iwHadOf(code,seq,proc).filter(function(x){return x.status==='완료';}).sort(function(x,y){return (Number(x.rank)||0)-(Number(y.rank)||0);});
  return uniq(a.map(function(x){return String(x.wc||'').trim();})).filter(function(w){
    return w&&conHad({wc:w,code:code,rev:'00',seq:seq,proc:proc}).some(function(d){return d.status==='완료';});});
}
/* v100 11-07 입력 작업자 보고: 영림원이 부속 납기일을 제품 완료일 3일 앞으로 넣고, 501617 은 납기일 > 발주일(처리하는 날)을 요구한다 → 제품 완료일이 오늘 + 4일보다 빠르면 막힌다.
   계산으로 낸 기준이고 저장 시험 전이라 막지 않고 알리기만 한다. 부속만 만들 때의 일자 규칙은 기록이 없어 보지 않는다
   v170 11-10: 영림원 환경설정 「[생산계획] 모제품 생산계획의 하위 반제품 생산계획 완료예정일 설정」을 11-08 사장님 허락으로 3 → 0 으로 바꿈.
   PROD_PART_LEAD = 그 설정값(일). 0 이면 경고·확인창 없음. 영림원 설정을 3 으로 되돌리면 여기만 3 으로 고친다 */
var PROD_PART_LEAD=0;
function prodDueMin(){var d=new Date();d.setDate(d.getDate()+PROD_PART_LEAD+1);return d.getFullYear()+'-'+('0'+(d.getMonth()+1)).slice(-2)+'-'+('0'+d.getDate()).slice(-2);}
function prodDueWarn(kind,date){if(!PROD_PART_LEAD)return '';var m=prodDueMin();return kind==='제품'&&date&&date<m?'완료일이 이릅니다. 부속 납기일이 완료일 '+PROD_PART_LEAD+'일 앞으로 들어가 영림원 외주발주가 막힐 수 있습니다. '+m+' 이후를 권합니다(계산한 값, 저장 시험 전).':'';}
function prodParts(code){   /* BOM 의 부속 — 같은 품번은 합친다. 소요량 = 분자/분모 */
  var b=imBom(code),seen={},out=[];
  (b&&b.rows||[]).forEach(function(x){var c=purTrim(x.ccode);if(!c||!bomIsPart(c))return;var q=Number(x.qn||0)/(Number(x.qd)||1);
    if(seen[c]){seen[c].qty+=q;return;}seen[c]={code:c,qty:q};out.push(seen[c]);});
  return out;
}
function prodItemGap(code){   /* 그 품목 하나의 빠진 앞 단계 */
  var a=[],it=ifItem(code);
  if(!it||it.status!=='완료')a.push('6 품목등록');
  var b=imBom(code);if(!b||b.status!=='완료')a.push('9 BOM등록업로드');
  if(!ifHad(code).some(function(r){return r.status==='완료';}))a.push('10 품목별공정흐름유형등록');
  var d=imHad(code).filter(function(r){return r.status==='완료';})[0];
  if(!d){a.push('11 제품별공정별소요자재등록');return a;}
  if(!imGot(d)&&imWipKey(imWipPlan(code,d.flow,d.mats).lines)!==imWipKey(d.wips))a.push('11 제품별공정별소요자재등록 재공품 줄');
  (d.procs||[]).forEach(function(p){
    if(!p.last&&!wipHad(code,p.seq).some(function(r){return r.status==='완료';}))a.push('5 재공품 '+p.proc);
    if(!iwHadOf(code,p.seq,p.proc).some(function(r){return r.status==='완료';}))a.push('12 제품별공정별워크센터등록 '+p.proc);
    else if(!prodWcs(code,p.seq,p.proc).length)a.push('13 외주계약등록 '+p.proc);
  });
  return a;
}
function prodGap(code){
  var a=prodItemGap(code);
  prodParts(code).forEach(function(x){prodItemGap(x.code).forEach(function(t){a.push(x.code+' '+t);});});
  return a;
}
function prodAll(){return (data.items||[]).filter(function(r){return r.status!=='오류'&&(r.asset==='제품'||r.asset==='반제품');}).sort(function(x,y){
  return (x.asset===y.asset?0:x.asset==='제품'?-1:1)||(String(x.code)<String(y.code)?-1:1);});}
function prodReady(){if(!data.items||!data.itemmats||!data.itemwcs||!data.contracts||!data.boms)return [];return prodAll().filter(function(r){return !prodGap(purTrim(r.code)).length;});}
function prodLab(code){var it=ifItem(code);return it?[code,it.name,it.asset==='제품'?'제품':'부속'].filter(Boolean).join(' · '):code;}
function prodLines(code,qty){
  var out=[],add=function(c,q){var it=ifItem(c)||{};prodProcs(c).forEach(function(p){var o=prodWcs(c,p.seq,p.proc);
    out.push({itemNo:c,itemName:it.name||'',qty:prodNum(q),seq:p.seq,proc:p.proc,last:!!p.last,opts:o,wcFirst:o[0]||'',wc:o[0]||''});});};
  prodParts(code).forEach(function(x){add(x.code,x.qty*qty);});
  add(code,qty);
  return out;
}
/* v214 사장님 11-12 「모든 납품 상황에서 다음공정이 정해진 곳은 따로 출고이동 없는걸로 세팅해줘」 · 11-13 「입력폼에서 다음 공정 업체가 정해지면 이 출고가 다음공정창고로 가는것으로 세팅하면 되지않나요?」
   외주발주(501617) 줄 납품창고 rows.wh = 다음 공정 업체 창고(재단 → 엣지 업체 · 엣지 → 보링 업체 · 부속 마지막 → 조립 줄 업체 · 공통부속 마지막 → 링크 발주 조립업체 asmVendor · 다음 공정 없음·같은 업체 = 자기 업체).
   창고 이름 = 그 업체 워크센터등록(erp_workcenters) 「납품창고」 그대로, 없으면 「확인 못 함」. 저장 때 정하고 업체를 바꾸면 따라 바뀐다.
   rows.wh 가 있는 생산은 공정 사이 자재출고(500938 → 500940)를 만들지 않는다(prodMoveNeed). wh 없는 옛 문서는 옛 그대로. */
function prodWhOf(wc){var w=purTrim(wc);if(!w)return '확인 못 함';
  var x=(data.workcenters||[]).filter(function(r){return r&&r.status!=='오류'&&purTrim(r.name)===w;})[0];return x&&purTrim(x.whDeliv)?purTrim(x.whDeliv):'확인 못 함';}
function prodWhTo(d,r){var nx=prodNext(d,r);if(nx)return nx.wc;if(r.last&&d.kind==='부속')return purTrim(d.asmVendor);return r.wc;}   /* v216 부속 마지막 = 조립처(asmVendor, 없으면 그 부속을 받는 조립업체 발주 링크 박스 erp_asmbox 하나) */
/* v216 11-13 「납품창고 = 다음 공정 업체」 세팅 · 사장님 원칙 「조립업체 링크로 들어온 발주가 입력폼 모든 발주의 시작」 → 공정 발주 때 조립처는 늘 정해져 있다.
   asmVendor 없는 부속(직접 입력) = 그 부속이 박스 parts 에 있는 조립업체 링크 박스가 한 곳이면 그 업체, 아니면 '' → 「확인 못 함」(짓지 않음, 손으로 고침). */
function prodWhList(){var o=[];(data.workcenters||[]).forEach(function(r){var w=r&&r.status!=='오류'?purTrim(r.whDeliv):'';if(w&&o.indexOf(w)<0)o.push(w);});return o.sort(function(a,b){return a.localeCompare(b,'ko');});}
function prodWhDl(){var el=document.getElementById('dl-prodwh');if(!el){el=h('datalist',{id:'dl-prodwh'});document.body.append(el);}el.replaceChildren.apply(el,prodWhList().map(function(w){return h('option',{value:w});}));}   /* v216 납품창고 손으로 고치기 목록(목록 밖 글자도 받음) */
function prodWhSet(d){(d.rows||[]).forEach(function(r){r.wh=prodWhOf(prodWhTo(d,r));});return d;}
function prodMoveNeed(d,r){var nx=prodNext(d,r);return !!(nx&&purTrim(nx.wc)!==purTrim(r.wc)&&!purTrim(r.wh));}
function prodPickFn(){
  var s=BYKEY.prods,busy=false,lines=[],mine={},whMine={},fld={};   /* v216 whMine = 손으로 고친 납품창고 */
  ['itemNo','qty','dueDate'].forEach(function(k){fld[k]=makeField(s.fields.filter(function(f){return f.k===k;})[0]);});
  var msg=h('span',{class:'msg','aria-live':'polite'}),out=h('p',{class:'pslink','aria-live':'polite'}),list=h('div',{}),btn=h('button',{type:'button',class:'btn primary',on:{click:saveIt}},'저장');
  var none=h('p',{class:'hint',hidden:true},'고를 수 있는 품목이 없습니다. 아래에서 빠진 단계를 보세요.'),gap=h('details',{class:'prgap',hidden:true}),parts=h('div',{hidden:true},h('div',{class:'sub',style:'margin-top:12px'},'공정별 업체'),list,h('div',{class:'row'},btn,msg));
  function keyOf(r){return r.itemNo+'|'+r.seq;}
  function redo(){
    var code=purTrim(fld.itemNo.get()),q=Number(fld.qty.get());
    if(!code){lines=[];}else{lines=prodLines(code,q>0?q:1);lines.forEach(function(r){var m=mine[keyOf(r)];if(m&&r.opts.indexOf(m)>=0)r.wc=m;});}
    parts.hidden=!code;draw();
  }
  function draw(){
    var seen='',it0=ifItem(purTrim(fld.itemNo.get()))||{};prodWhSet({kind:it0.asset==='제품'?'제품':'부속',itemNo:purTrim(fld.itemNo.get()),rows:lines});lines.forEach(function(r){var m=whMine[keyOf(r)];if(m)r.wh=m;});prodWhDl();   /* v214 · v216 손으로 고친 값 */
    list.replaceChildren.apply(list,lines.map(function(r){
      var head=r.itemNo!==seen?h('div',{class:'pritem'},r.itemNo+' · '+(r.itemName||'')+' · '+show(r.qty)+'개'):'';seen=r.itemNo;
      var sel=h('select',{'aria-label':r.itemNo+' '+r.proc+' 외주거래처',disabled:busy,on:{change:function(e){r.wc=e.target.value;mine[keyOf(r)]=r.wc;draw();}}},r.opts.map(function(o,i){return h('option',{value:o},o+(i===0?' (우선순위 1)':''));}));
      sel.value=r.wc;
      return h('div',{},head,h('div',{class:'prrow'},h('div',{class:'prline'},h('b',{},r.seq+'. '+r.proc)),sel,h('label',{class:'prwip'},'납품창고 ',h('input',{type:'text',list:'dl-prodwh',value:r.wh,disabled:busy,'aria-label':r.itemNo+' '+r.proc+' 납품창고',on:{change:function(e){var v=purTrim(e.target.value);if(v)whMine[keyOf(r)]=v;else delete whMine[keyOf(r)];draw();}}})),r.wc!==r.wcFirst?h('div',{class:'hint warn'},'우선순위 1 이 아닌 업체입니다.'):''));
    }));
    btn.disabled=busy;
  }
  fld.itemNo.el.addEventListener('change',function(){msg.textContent='';out.textContent='';mine={};whMine={};redo();});
  fld.qty.el.addEventListener('input',function(){msg.textContent='';redo();});
  var dueWarn=h('p',{class:'hint warn',hidden:true});
  function dueText(){var it=ifItem(purTrim(fld.itemNo.get()))||{};return prodDueWarn(it.asset,fld.dueDate.get());}
  function sayDue(){var t=dueText();dueWarn.textContent=t;dueWarn.hidden=!t;}
  fld.dueDate.el.addEventListener('input',sayDue);fld.dueDate.el.addEventListener('change',sayDue);fld.itemNo.el.addEventListener('change',sayDue);
  function drawGap(){
    var ready=prodReady(),miss=prodAll().map(function(r){var c=purTrim(r.code);return {c:c,g:prodGap(c)};}).filter(function(x){return x.g.length;});
    none.hidden=!!ready.length||!data.items;gap.hidden=!miss.length;
    gap.replaceChildren(h('summary',{},'아직 못 고르는 품목 '+miss.length+'개'),h('ul',{},miss.map(function(x){return h('li',{},x.c+': '+x.g.join(', '));})));
  }
  function saveIt(){
    if(!db){msg.textContent='저장소에 연결되지 않아 저장할 수 없습니다.';msg.className='msg bad';return;}
    var code=purTrim(fld.itemNo.get()),q=purTrim(fld.qty.get()),date=fld.dueDate.get();
    var qe=isEmpty(q)||Number(q)===0?'필수 항목입니다.':purQtyErr('생산계획수량')(q);
    fld.itemNo.setError(code?'':'필수 항목입니다.');fld.qty.setError(qe);fld.dueDate.setError(date?'':'필수 항목입니다.');
    if(!code||qe||!date){msg.textContent='필수 항목을 확인하세요.';msg.className='msg bad';return;}
    sayDue();if(dueText()&&!confirm(dueText()+' 그래도 저장합니까?'))return;
    function stop(t){busy=false;draw();msg.textContent=t;msg.className='msg bad';}
    busy=true;draw();msg.textContent='저장하는 중입니다.';msg.className='msg';
    freshCheck().then(function(old){
      if(old){stop(old);return;}
      var g=prodGap(code);if(g.length){stop('그 사이 앞 단계가 바뀌었습니다: '+g.join(', ')+'. 저장하지 않았습니다.');return;}
      var it=ifItem(code)||{},doc={kind:it.asset==='제품'?'제품':'부속',itemNo:code,itemName:it.name||'',qty:Number(q),dueDate:date,
        rows:lines.map(function(r){return {itemNo:r.itemNo,itemName:r.itemName,qty:r.qty,seq:r.seq,proc:r.proc,wc:r.wc,wcFirst:r.wcFirst,last:r.last,workNo:'',orderNo:''};}),
        planNo:'',stage:'',status:'대기',agentNote:'',createdAt:new Date().toISOString(),route:routeOf(s)};prodWhSet(doc);doc.rows.forEach(function(r){var m=whMine[keyOf(r)];if(m)r.wh=m;});   /* v216 */
      if(doc.rows.some(function(r){return !r.wc;})){stop('업체가 없는 공정이 있습니다. 저장하지 않았습니다.');return;}
      return db.collection('erp_prods').add(doc).then(function(){
        busy=false;mine={};whMine={};fld.itemNo.set('');fld.qty.reset();fld.dueDate.reset();fld.itemNo.setError('');lines=[];parts.hidden=true;draw();msg.textContent='';sayDue();
        out.textContent=code+' 생산을 저장했습니다. 대기로 쌓였습니다. 「외주납품입력·자재출고입력」에서 볼 수 있습니다.';
      },function(e){stop('저장하지 못했습니다. '+errText(e));});
    });
  }
  var fn={};
  fn.refresh=function(){if(busy)return;drawGap();if(!lines.length||fn.box.contains(document.activeElement))return;redo();};
  fn.take=function(recs,done){   /* v91 한 줄 = 한 건. 목록 밖 품번은 칸에 「(미등록)」 */
    done(recs.map(function(rc){
      var c=purTrim(rc.itemNo),ok=(LISTS['dl-prods']||[]).indexOf(c)>=0;
      return {label:[c||'(품번 없음)',show(rc.qty)+'개',rc.dueDate].filter(Boolean).join(' · '),why:ok?'':'앞 단계 등록이 끝나지 않았거나 없는 품번입니다',fill:function(){
        mine={};whMine={};msg.textContent='';out.textContent='';fld.itemNo.set(c);fld.qty.reset();fld.dueDate.reset();if(!isEmpty(rc.qty))fld.qty.set(rc.qty);if(rc.dueDate)fld.dueDate.set(rc.dueDate);
        if(ok)redo();else{lines=[];parts.hidden=true;draw();}
      }};
    }));
  };
  fn.bulk=function(recs,box,say){   /* v169 양식 올리기 = 바로 대기 저장(사장님 「일괄업로드 되면 그냥 영림원 등록 대기상태로」). 공정별 업체 = 우선순위 1. 필수 빠짐 = 저장 안 함 · 앞 단계 덜 끝남 = 「미등록」 표시하고 저장(v117) */
    if(!db){say('저장소에 연결되지 않아 저장할 수 없습니다.',true);return;}
    if(busy)return;busy=true;draw();say('저장하는 중입니다.');
    freshCheck().then(function(old){
      if(old){busy=false;draw();say(old,true);return;}
      var seen={},items=recs.map(function(rc){
        var code=purTrim(rc.itemNo),q=purTrim(rc.qty),date=purTrim(rc.dueDate),miss=[];
        if(!code)miss.push('품번');
        var qe=isEmpty(q)||Number(q)===0?'x':purQtyErr('생산계획수량')(q);if(qe)miss.push('생산계획수량');
        if(!date||!/^\d{4}-\d{2}-\d{2}$/.test(date))miss.push('생산계획완료일');
        var it={label:[code||'(품번 없음)',isEmpty(q)?'':show(q)+'개',date].filter(Boolean).join(' · ')};
        if(miss.length){it.chip='필수 빠짐';it.why='필수 빠짐: '+miss.join('·');return it;}
        var ls=prodLines(code,Number(q));
        if(!ls.length){it.chip='필수 빠짐';it.why='필수 빠짐: 공정 없음';return it;}
        var nw=ls.filter(function(r){return !r.wc;}).map(function(r){return r.itemNo+' '+r.proc;});
        if(nw.length){it.chip='필수 빠짐';it.why='필수 빠짐: 외주거래처 ('+nw.join(', ')+')';return it;}
        var k=code+'|'+Number(q)+'|'+date;
        if(seen[k]||(data.prods||[]).some(function(d){return d.status==='대기'&&purTrim(d.itemNo)===code&&Number(d.qty)===Number(q)&&d.dueDate===date;})){it.chip='이미 대기';it.why='같은 품번·수량·완료일 대기가 있습니다';return it;}
        seen[k]=1;
        var ii=ifItem(code)||{},g=(LISTS['dl-prods']||[]).indexOf(code)>=0?[]:prodGap(code);
        it.doc={kind:ii.asset==='제품'?'제품':'부속',itemNo:code,itemName:ii.name||'',qty:Number(q),dueDate:date,
          rows:ls.map(function(r){return {itemNo:r.itemNo,itemName:r.itemName,qty:r.qty,seq:r.seq,proc:r.proc,wc:r.wc,wcFirst:r.wcFirst,last:r.last,workNo:'',orderNo:''};}),
          planNo:'',stage:'',status:'대기',agentNote:'',createdAt:new Date().toISOString(),route:routeOf(s),fromSheet:true};prodWhSet(it.doc);
        if(g.length){it.doc.prodGap=g;it.unreg=1;it.why='미등록: '+g.join(', ');}
        return it;
      });
      var todo=items.filter(function(x){return x.doc;});
      return todo.reduce(function(p,x,i){return p.then(function(){x.doc.createdAt=new Date(Date.now()+i).toISOString();
        return db.collection('erp_prods').add(x.doc).then(function(){x.saved=1;},function(e){x.chip='저장 못 함';x.why=errText(e);});});},Promise.resolve()).then(function(){
        busy=false;draw();
        var ok=items.filter(function(x){return x.saved;}).length,bad=items.length-ok;
        box.replaceChildren.apply(box,items.map(function(x){
          return h('div',{class:'btn bulkbtn'},h('span',{class:'rt'},h('b',{},x.label),h('small',{},x.why||'')),h('span',{class:'chip '+(x.saved?'대기':'오류')},x.saved?(x.unreg?'대기 · 미등록':'대기'):x.chip));}));
        say('대기 '+ok+'건 저장'+(bad?' · 저장 안 함 '+bad+'건':''),bad>0);
      });
    });
  };
  fn.copy=function(d){   /* v109 복사등록: 품번·수량·완료일 + 공정별 업체(목록에 있을 때만) */
    mine={};msg.textContent='';out.textContent='';fld.itemNo.set(purTrim(d.itemNo));fld.qty.reset();fld.dueDate.reset();
    if(!isEmpty(d.qty))fld.qty.set(d.qty);if(d.dueDate)fld.dueDate.set(d.dueDate);
    (d.rows||[]).forEach(function(x){if(x&&x.wc)mine[x.itemNo+'|'+x.seq]=x.wc;});redo();sayDue();
  };
  fn.box=h('section',{class:'ps inform conwho'},h('h3',{},'무엇을 만듭니까'),h('div',{class:'grid prform'},fld.itemNo.el,fld.qty.el,fld.dueDate.el),dueWarn,none,gap,out,parts);
  return fn;
}
/* v171 사장님 「아니다 그냥 발주된 제품만선택해서 각 단계가 남품된것으로 간주하는 입력하는 구조를 만들어줘」.
   새 문서(all:true) = 생산 하나의 모든 공정 납품 한 번(rows = 공정마다). 옛 문서(all 없음) = 공정 하나 납품 한 번. 둘 다 줄 단위로 펴서 센다. */
function prodDlvRows(){
  var a=[];(data.proddlvs||[]).forEach(function(x){
    if(!x.all){a.push(x);return;}
    (x.rows||[]).forEach(function(r){a.push({prodId:x.prodId,itemNo:r.itemNo,seq:r.seq,dlvQty:r.dlvQty,status:x.status,agentNote:'',whole:x});});
  });return a;
}
function prodDlvs(d,r){return prodDlvRows().filter(function(x){return x.prodId===d.id&&x.itemNo===r.itemNo&&String(x.seq)===String(r.seq);});}
function prodWhole(d){return (data.proddlvs||[]).filter(function(x){return x.all&&x.prodId===d.id;});}
function prodLeft(d,r){return prodNum(r.qty-prodMade(d,r));}
function prodDlvOpen(){   /* v171 고를 수 있는 생산 = 모든 공정에 외주발주번호 · 오류 아님 · 남은 수량 있음. v172 공정별 문서라 남은 공정(prodLeft>0)이 하나라도 있으면 나온다 */
  return (data.prods||[]).filter(function(d){
    return d.id&&!ylwGone(d)&&d.status!=='오류'&&(d.rows||[]).length&&d.rows.every(function(r){return purTrim(r.orderNo);})&&
      d.rows.some(function(r){return prodLeft(d,r)>0;});
  }).sort(function(x,y){return String(x.createdAt||'')<String(y.createdAt||'')?-1:1;});
}
function prodDlvDoc(d,date,no,amt){   /* 남은 발주 수량 전부 = 납품. 다음 공정 업체가 다르면 자재출고할 품번·업체를 줄에 적어 둔다(입력 작업자용) */
  var rows=(d.rows||[]).map(function(r){
    var q=prodLeft(d,r);if(q<=0)return null;
    var nx=prodNext(d,r),mv=prodMoveNeed(d,r);   /* v214 납품창고가 정해진 줄은 출고 없음 */
    return {itemNo:r.itemNo,itemName:r.itemName||'',seq:r.seq,proc:r.proc,wc:r.wc,workNo:r.workNo||'',orderNo:r.orderNo||'',dlvQty:q,last:!!r.last,
      moveKind:mv?prodKind(r):'',wipNo:mv?prodMoveNo(r):'',toWc:mv?nx.wc:'',nextProc:mv?nx.proc:'',toWorkNo:mv?(nx.workNo||''):'',dlvNo:'',inNo:'',outNo:'',stock:''};
  }).filter(Boolean);
  return {all:true,prodId:d.id,planNo:d.planNo||'',kind:d.kind||'',itemNo:d.itemNo,itemName:d.itemName||'',qty:d.qty,dlvDate:date,stmtNo:no,stmtAmt:amt===''?'':Number(amt),
    rows:rows,status:'대기',agentNote:'',createdAt:new Date().toISOString(),route:routeOf(BYKEY.proddlvs)};
}
/* v172 사장님 「입력폼 외주납품입력·자재출고입력 발주서를 클릭하면 저장목록이 생성되는데 이것을 각 공정별 분리 등록하게 나눠줄 수 있나요?」
   생산 하나를 고르면 남은 공정마다 문서 하나(all:true, rows 한 줄). 머리에 그 줄의 seq·proc·wc 도 적는다(목록 제목용). 차례 = createdAt(부속 줄 다음 제품 줄). */
function prodDlvDocs(d,date,no,amt){   /* v174 같은 공정·같은 외주거래처 줄을 모아 문서 하나(처음 나온 차례 = 재단·엣지·보링·조립). 사장님 「해당 발주의 재단 엣지 보링 의 납품을 모아 두라는거죠」 */
  var w=prodDlvDoc(d,date,no,amt),t=Date.now(),g=[],at={};
  w.rows.forEach(function(r){var k=r.proc+'|'+r.wc;if(!(k in at)){at[k]=g.length;g.push([]);}g[at[k]].push(r);});
  return g.map(function(rs,i){
    var x={};Object.keys(w).forEach(function(k){x[k]=w[k];});
    x.rows=rs;x.seq=rs[0].seq;x.proc=rs[0].proc;x.wc=rs[0].wc;x.createdAt=new Date(t+i).toISOString();return x;
  });
}
function prodSum(a,k){return prodNum(a.reduce(function(n,x){return n+Number(x[k]||0);},0));}
function prodMade(d,r){return prodSum(prodDlvs(d,r).filter(function(x){return x.status!=='오류';}),'dlvQty');}
function prodMoves(d,r){return (data.prodmoves||[]).filter(function(x){return x.prodId===d.id&&x.itemNo===r.itemNo&&String(x.seq)===String(r.seq);});}
function prodSent(d,r){return prodSum(prodMoves(d,r).filter(function(x){return x.status!=='오류';}),'qty');}
function prodSib(d,r,step){   /* 같은 품목의 앞(-1)·뒤(1) 공정 줄 */
  var a=(d.rows||[]).filter(function(x){return x.itemNo===r.itemNo;}).sort(function(x,y){return Number(x.seq)-Number(y.seq);}),i=a.indexOf(r);
  return a[i+step]||null;
}
function prodNext(d,r){   /* 재공품·완성 부속이 갈 줄. 중간 공정 = 같은 품목 다음 공정 · 제품의 부속 마지막 공정 = 제품 첫 공정(조립) · 부속만 만들 때 마지막 공정 = 없음 */
  if(!r.last)return prodSib(d,r,1);
  if(d.kind!=='제품'||r.itemNo===d.itemNo)return null;
  return (d.rows||[]).filter(function(x){return x.itemNo===d.itemNo;}).sort(function(x,y){return Number(x.seq)-Number(y.seq);})[0]||null;
}
function prodKind(r){return r.last?'완성 부속':'재공품';}
function prodMoveNo(r){return r.last?r.itemNo:wipCode(r.itemNo,r.seq);}
function prodDone(d){return d.status==='완료'&&(d.rows||[]).every(function(r){return prodNum(r.qty-prodSum(prodDlvs(d,r).filter(function(x){return x.status==='완료';}),'dlvQty'))<=0;});}
function prodRunFn(){
  var s=BYKEY.proddlvs,busy=false,open=null,pending=false,kit=null,hd=h('h3',{class:'deltitle'});   /* v103 kit = 대기·오류 생산 지우기 */
  var box=h('div',{}),done=h('details',{class:'prgap',hidden:true}),gone=h('details',{class:'gonebox',hidden:true}),none=h('p',{class:'hint',hidden:true},'진행 중인 생산이 없습니다. 「주간생산계획입력·외주발주입력」에서 넣으면 여기에 보입니다.'),out=h('p',{class:'pslink','aria-live':'polite'});
  function fieldsFor(){var o={};['dlvDate','stmtNo','stmtAmt'].forEach(function(k){o[k]=makeField(s.fields.filter(function(f){return f.k===k;})[0]);});return o;}
  /* v171 외주발주된 제품 고르기 → v174 입력부 하나 + 공정별로 모인 표(재단·엣지·보링…) + 저장 하나 = 공정마다 문서 한 건. 사장님 「이 발주의 이런 부자재들이 이런공정으로 나눠져있다 저장 하려면 해라 이런식으로 보이게」 */
  var sel=null,carry=null,F1=fieldsFor(),who=h('div',{class:'wcpicks',role:'group','aria-label':'외주발주입력까지 등록된 생산'});
  var msg1=h('span',{class:'msg','aria-live':'polite'}),grp=h('div',{});
  var panel=h('div',{class:'ifbox',hidden:true},h('div',{class:'grid',style:'margin-top:12px'},F1.dlvDate.el,F1.stmtNo.el,F1.stmtAmt.el),grp,
    h('div',{class:'row'},msg1));
  function bad(m,t){m.textContent=t;m.className='msg bad';}
  function drawWho(){
    var a=prodDlvOpen();
    if(sel&&!a.some(function(d){return d.id===sel.id;}))sel=null;
    who.hidden=!a.length;
    who.replaceChildren.apply(who,a.map(function(d){var on=sel&&sel.id===d.id;
      return h('button',{type:'button',class:'btn small wcpick'+(on?' primary':''),'aria-pressed':on?'true':'false',disabled:busy,on:{click:function(){pick(on?null:d);}}},d.itemNo,h('span',{class:'wcrank'},show(d.qty)));}));
    panel.hidden=!sel;
    var gs=sel?prodDlvDocs(sel,'','',''):[];
    grp.replaceChildren.apply(grp,gs.map(function(x){
      var c=function(lab,v,cl){return h('td',{'data-l':lab,class:cl||''},show(v));};
      return h('div',{style:'margin-top:14px'},h('h4',{},[x.proc,x.wc,x.rows.length+'줄'].join(' · ')),
        h('div',{class:'tw'},h('table',{},h('thead',{},h('tr',{},['품번','품명','공정','작업지시번호','외주발주번호','납품수량'].map(function(t){return h('th',{},t);}))),
          h('tbody',{},x.rows.map(function(r){return h('tr',{},[c('품번',r.itemNo),c('품명',r.itemName,'nm'),c('공정',r.seq+'. '+r.proc),c('작업지시번호',r.workNo),c('외주발주번호',r.orderNo),c('납품수량',r.dlvQty,'n')]);})))),
        h('div',{class:'row'},h('button',{type:'button',class:'btn primary',disabled:busy,on:{click:function(){saveGrp(x.proc+'|'+x.wc);}}},'저장')));   /* v175 묶음마다 저장 */
    }));
  }
  function pick(d){
    sel=d;msg1.textContent='';if(d)out.textContent='';
    if(d){var c=carry||{};carry=null;F1.dlvDate.reset();F1.stmtNo.reset();F1.stmtAmt.reset();F1.dlvDate.set(c.dlvDate||conToday());if(c.stmtNo)F1.stmtNo.set(c.stmtNo);if(!isEmpty(c.stmtAmt))F1.stmtAmt.set(c.stmtAmt);}
    drawWho();
  }
  function saveGrp(k){   /* v175 공정 묶음 하나만 저장 = 문서 한 건. 입력부(외주납품일·명세서)는 그대로 두고 다음 묶음에 다시 쓴다. 사장님 「각 공정별로 묶인걸 각각 등록대기 저장 하고 싶다는 말」 */
    if(!db){bad(msg1,'저장소에 연결되지 않아 저장할 수 없습니다.');return;}
    var d=sel;if(!d)return;
    var date=F1.dlvDate.get(),no=purTrim(F1.stmtNo.get()),amt=purTrim(F1.stmtAmt.get()),ae=impPosErr('명세서 금액')(amt);
    F1.dlvDate.setError(date?'':'필수 항목입니다.');F1.stmtAmt.setError(ae);
    if(!date||ae){bad(msg1,ae||'필수 항목이 비어 있습니다.');return;}
    busy=true;drawWho();msg1.textContent='저장하는 중입니다.';msg1.className='msg';
    function stop(t){busy=false;drawWho();bad(msg1,t);}
    freshCheck().then(function(old){
      if(old){stop(old);return;}
      var cur=prodDlvOpen().filter(function(x){return x.id===d.id;})[0];
      var doc=cur&&prodDlvDocs(cur,date,no,amt).filter(function(x){return x.proc+'|'+x.wc===k;})[0];
      if(!doc){stop('그 사이 납품이 저장되었거나 발주가 바뀌었습니다. 저장하지 않았습니다.');return;}
      return db.collection('erp_proddlvs').add(doc).then(function(ref){
        dataPut('proddlvs',doc,ref);busy=false;msg1.textContent='';
        out.textContent=d.itemNo+' · '+doc.proc+' 외주납품을 저장했습니다. 대기로 쌓였습니다.';draw();renderList();renderNav();renderSum();
      },function(e){stop('저장하지 못했습니다. '+errText(e));});
    });
  }
  function openDue(d){   /* v100 오류·대기 문서의 완료일만 고친다. planNo·stage·rows 는 그대로 — 입력 작업자가 stage 다음부터 잇는다 */
    var F0=makeField(BYKEY.prods.fields.filter(function(f){return f.k==='dueDate';})[0]),msg=h('span',{class:'msg','aria-live':'polite'}),warn=h('p',{class:'hint warn',hidden:true}),P={key:'due|'+d.id};
    F0.set(d.dueDate||'');
    function sayDue(){var t=prodDueWarn(d.kind,F0.get());warn.textContent=t;warn.hidden=!t;}
    F0.el.addEventListener('input',sayDue);F0.el.addEventListener('change',sayDue);sayDue();
    var save=h('button',{type:'button',class:'btn primary',on:{click:function(){saveDue(d,F0,msg,save);}}},'저장하고 다시 처리');
    var close=h('button',{type:'button',class:'btn',on:{click:function(){open=null;draw();}}},'닫기');
    P.el=h('div',{class:'prpanel'},h('div',{class:'grid'},F0.el),warn,d.stage?h('p',{class:'hint'},'영림원에 '+d.stage+'까지 들어가 있습니다.'):'',h('div',{class:'row'},save,close,msg));
    open=P;draw();
  }
  function saveDue(d,F0,msg,btn){
    if(!db){bad(msg,'저장소에 연결되지 않아 저장할 수 없습니다.');return;}
    var nd=F0.get();F0.setError(nd?'':'필수 항목입니다.');
    if(!nd){bad(msg,'필수 항목이 비어 있습니다.');return;}
    if(nd===d.dueDate){bad(msg,'완료일이 그대로입니다. 저장하지 않았습니다.');return;}
    busy=true;btn.disabled=true;msg.textContent='저장하는 중입니다.';msg.className='msg';
    function stop(t){busy=false;btn.disabled=false;bad(msg,t);}
    freshCheck().then(function(old){
      if(old){stop(old);return;}
      var at=new Date().toISOString();
      return db.collection('erp_prods').doc(d.id).updateIf(function(cur){
        if(cur.status!=='오류'&&cur.status!=='대기')return null;
        return {dueDate:nd,status:'대기',agentNote:'',
          dueEdit:cur.stage?{before:cur.dueEdit&&cur.dueEdit.before||cur.dueDate,after:nd,at:at,stage:cur.stage}:null,
          dueLog:(cur.dueLog||[]).concat([{at:at,before:cur.dueDate,after:nd,status:cur.status,stage:cur.stage||'',note:cur.agentNote||''}])};
      }).then(function(ok){
        if(!ok){stop('그 사이 입력 작업자가 처리를 시작했습니다. 저장하지 않았습니다.');return;}
        busy=false;open=null;out.textContent=d.itemNo+' 완료일을 '+nd+' 로 고쳤습니다. 대기로 돌아갔습니다.';draw();
      },function(e){stop('저장하지 못했습니다. '+errText(e));});
    });
  }
  function noteOf(a){return a.filter(function(x){return x.status==='오류'||(x.agentNote&&x.status!=='완료');}).map(function(x){return x.status==='오류'?h('div',{class:'prbad'},'오류: '+(x.agentNote||'영림원 처리 실패')):h('div',{class:'prnote'},x.agentNote);});}
  function cardEl(d){   /* v190 사장님 「이런 생산외주 2.자재출고 페이지에 각 발주를 펼쳐서 알 수 있는 이런 내용을 미리 정신없이 나열해 놓을 필요가 있냐?」 · 「펼쳐도 안보여도되」 · 「어차피 발주번호별로 확인 되잖아」 — 반자재·공정·업체·발주·납품 줄 없음, 머리 줄만 */
    var chip={'대기':'발주 대기','진행중':'발주 중','완료':'발주 끝','오류':'오류'}[d.status]||d.status,kids=[];
    kids.push(h('div',{class:'prhead'},kit?kit.pk(d):null,h('span',{},d.itemNo),h('span',{},show(d.qty)+'개'),h('span',{class:'chip '+d.status},chip)),
      h('div',{class:'prsub'},[d.itemName,'생산계획완료일 '+d.dueDate,d.planNo?'생산계획 '+d.planNo:''].filter(Boolean).join(' · ')));
    if(d.agentNote&&d.status!=='완료')kids.push(h('div',{class:d.status==='오류'?'prbad':'prnote'},d.agentNote));   /* v100 대기·진행중 메모도 */
    kids=kids.concat(noteOf(prodWhole(d)));   /* v171 전 공정 납품 문서 메모 */
    if(d.dueEdit)kids.push(h('div',{class:'prnote'},'완료일 고침 '+d.dueEdit.before+' → '+d.dueEdit.after+'. 영림원 일자는 입력 작업자가 맞춥니다.'));
    var dueW=(d.status==='오류'||d.status==='대기')?prodDueWarn(d.kind,d.dueDate):'';if(dueW)kids.push(h('div',{class:'hint warn'},dueW));
    var dueKey='due|'+d.id;
    if(open&&open.key===dueKey)kids.push(open.el);
    else if(d.status==='오류'||d.status==='대기')kids.push(h('button',{type:'button',class:'btn small',disabled:busy,on:{click:function(){openDue(d);}}},'생산계획완료일 고치기'));
    return h('div',{class:'prcard'},kids);
  }
  function draw(){
    var a=(data.prods||[]).filter(function(d){return d.id;}).slice().sort(function(x,y){return String(y.createdAt||'')<String(x.createdAt||'')?-1:1;});
    var ga=a.filter(ylwGone);a=a.filter(function(d){return !ylwGone(d);});   /* v104 영림원에 없음 생산은 카드에서 빼고 접힌 칸에만 */
    var live=a.filter(function(d){return !prodDone(d);}),end=a.filter(prodDone);
    var kit0=delKit(BYKEY.prods,a.filter(function(d){return delOk(BYKEY.prods,d);})),dkit=delKit(BYKEY.prods,a.filter(function(d){return delOkDone(BYKEY.prods,d);}),2);   /* v216 */
    kit={bar:kit0.bar,pk:function(d){return kit0.pk(d)||dkit.pk(d);}};
    var gk=delKit(BYKEY.prods,ga.filter(function(d){return delOk(BYKEY.prods,d);}),1);
    gone.hidden=!ga.length;
    gone.replaceChildren.apply(gone,[h('summary',{},'영림원에 없음 '+ga.length+'건')].concat(gk.bar?[gk.bar]:[],ga.map(function(d){   /* 납품·출고 단추 없이 머리만 */
      return h('div',{class:'prcard'},h('div',{class:'prhead'},gk.pk(d),h('span',{},d.itemNo),h('span',{},show(d.qty)+'개'),h('span',{class:'chip gone'},'영림원에 없음')),
        h('div',{class:'prsub'},[d.itemName,'생산계획완료일 '+d.dueDate,d.planNo?'생산계획 '+d.planNo:''].filter(Boolean).join(' · ')));})));
    hd.replaceChildren.apply(hd,[BYKEY.proddlvs.title].concat(kit0.bar?[kit0.bar]:[],dkit.bar?[dkit.bar]:[]));
    none.hidden=!!live.length||!data.prods;
    box.replaceChildren.apply(box,live.map(cardEl));
    done.hidden=!end.length;
    done.replaceChildren.apply(done,[h('summary',{},'끝난 생산 '+end.length+'건')].concat(end.map(cardEl)));
    drawWho();
  }
  var fn={};
  fn.refresh=function(){
    if(busy)return;
    if((open&&open.el.contains(document.activeElement))||(sel&&panel.contains(document.activeElement))){pending=true;return;}   /* 치는 중에 다시 그리면 초점이 날아간다 */
    pending=false;draw();
  };
  function find(rc){   /* v171 생산계획번호가 있으면 그것으로, 없으면 품번(고를 수 있는 생산이 딱 하나일 때) */
    var no=purTrim(rc.planNo),it=purTrim(rc.itemNo),a=prodDlvOpen();
    var m=no?a.filter(function(d){return purTrim(d.planNo)===no;}):it?a.filter(function(d){return purTrim(d.itemNo)===it;}):[];
    return m.length===1?{d:m[0]}:{n:m.length};
  }
  function whyOf(rc,f){
    if(f.d)return '';
    if(f.n>1)return '같은 품번 생산이 여럿입니다 — 생산계획번호를 넣으세요';
    var no=purTrim(rc.planNo),it=purTrim(rc.itemNo);
    if(!no&&!it)return '생산계획번호·품번이 없습니다';
    var any=(data.prods||[]).filter(function(d){return no?purTrim(d.planNo)===no:purTrim(d.itemNo)===it;});
    if(!any.length)return '없는 생산입니다';
    if(any.some(function(d){return prodWhole(d).some(function(x){return x.status!=='오류';});}))return '이미 외주납품을 저장한 생산입니다';
    return '외주발주입력까지 등록되지 않은 생산입니다';
  }
  fn.take=function(recs,done){
    done(recs.map(function(rc){
      var f=find(rc),why=whyOf(rc,f);
      return {label:[rc.planNo,rc.itemNo,rc.dlvDate].filter(Boolean).join(' · ')||'(빈 줄)',why:why,chip:why?'확인':'',fill:f.d?function(){
        carry={dlvDate:rc.dlvDate,stmtNo:rc.stmtNo,stmtAmt:rc.stmtAmt};pick(f.d);
      }:null};
    }));
  };
  fn.bulk=function(recs,box,say){   /* v171 양식 올리기 = 바로 대기 저장(v169 와 같은 길). 한 줄 = 한 생산 · v172 문서는 공정마다 */
    if(!db){say('저장소에 연결되지 않아 저장할 수 없습니다.',true);return;}
    if(busy)return;busy=true;drawWho();say('저장하는 중입니다.');
    freshCheck().then(function(old){
      if(old){busy=false;drawWho();say(old,true);return;}
      var seen={},items=recs.map(function(rc){
        var date=purTrim(rc.dlvDate),amt=purTrim(rc.stmtAmt),f=find(rc),it={label:[rc.planNo,rc.itemNo,date].filter(Boolean).join(' · ')||'(빈 줄)'};
        var miss=[];if(!purTrim(rc.planNo)&&!purTrim(rc.itemNo))miss.push('생산계획번호·품번');if(!date||!/^\d{4}-\d{2}-\d{2}$/.test(date))miss.push('외주납품일');
        if(miss.length){it.chip='필수 빠짐';it.why='필수 빠짐: '+miss.join('·');return it;}
        var ae=impPosErr('명세서 금액')(amt);if(ae){it.chip='필수 빠짐';it.why=ae;return it;}
        var why=whyOf(rc,f);if(why){it.chip=/이미/.test(why)?'이미 저장':'미등록';it.why=why;return it;}
        if(seen[f.d.id]){it.chip='이미 저장';it.why='파일 안에 같은 생산이 두 번 있습니다';return it;}
        seen[f.d.id]=1;it.docs=prodDlvDocs(f.d,date,purTrim(rc.stmtNo),amt);return it;   /* v172 한 줄 = 그 생산 남은 공정마다 한 건 */
      });
      var todo=items.filter(function(x){return x.docs;});
      return todo.reduce(function(p,x){return p.then(function(){
        return x.docs.reduce(function(q,doc){return q.then(function(){doc.createdAt=new Date().toISOString();
          return db.collection('erp_proddlvs').add(doc).then(function(ref){x.saved=(x.saved||0)+1;dataPut('proddlvs',doc,ref);});});},Promise.resolve())
          .then(function(){x.why='공정 '+x.saved+'건';},function(e){x.chip='저장 못 함';x.why=(x.saved?'공정 '+x.saved+'건 저장 뒤 ':'')+errText(e);x.saved=0;});});},Promise.resolve()).then(function(){
        busy=false;sel=null;draw();renderList();renderNav();renderSum();
        var ok=items.filter(function(x){return x.saved;}).length,bad=items.length-ok;
        box.replaceChildren.apply(box,items.map(function(x){
          return h('div',{class:'btn bulkbtn'},h('span',{class:'rt'},h('b',{},x.label),h('small',{},x.why||'')),h('span',{class:'chip '+(x.saved?'대기':'오류')},x.saved?'대기':x.chip));}));
        say('대기 '+ok+'건 저장'+(bad?' · 저장 안 함 '+bad+'건':''),bad>0);
      });
    });
  };
  fn.copyAny=function(r){   /* v171 복사등록: 외주납품일·명세서 값을 넣고 다른 생산을 고른다(고를 생산이 하나면 바로) */
    var a=prodDlvOpen();if(!a.length)return null;
    return {box:fn.box,fill:function(){carry={dlvDate:r.dlvDate,stmtNo:r.stmtNo,stmtAmt:r.stmtAmt};if(a.length===1)pick(a[0]);else{F1.dlvDate.set(r.dlvDate||conToday());drawWho();}}};
  };
  fn.box=h('section',{class:'ps inform conwho',on:{focusout:function(){setTimeout(function(){if(pending)fn.refresh();},0);}}},hd,who,panel,none,out,box,done,gone);
  return fn;
}
/* v125 사장님 「현재 수입비엘 입고 화면에서 하나의 비엘을 선택하고 저장 했으나 아래 저장된 항목에는 동일한 비엘넘버로 두개의 저장된항목이 생성되었습니다.」
   파이어스토어는 add 가 끝나기 전에 스냅샷을 먼저 보낸다(새 문서가 이미 data 에 들어옴). 그 뒤 같은 문서를 또 push 하면 목록에 id 없는 두 번째 카드가 남았다.
   방금 저장한 문서를 data 에 넣을 때는 이 함수로 — 같은 id(없으면 같은 createdAt)가 이미 있으면 안 넣는다. */
function dataPut(key,doc,ref){var a=data[key];if(!a)return;var id=ref&&ref.id;if(id&&!doc.id)doc.id=id;
  if(a.some(function(r){return r===doc||(id?r.id===id:(!!doc.createdAt&&r.createdAt===doc.createdAt));}))return;a.push(doc);}
function impinOf(bl){var no=String(bl.blno||'').trim();return (data.impins||[]).filter(function(r){return r.status!=='오류'&&(r.blId===bl.id||String(r.blno||'').trim()===no);});}
function impblOpen(){return (data.impbls||[]).filter(function(r){return r.id&&r.status!=='오류'&&!impinOf(r).length;});}
function impPickFn(){
  var s=BYKEY.impins,bl=null,rows=[],busy=false;
  var fOf=function(k){return makeField(s.fields.filter(function(f){return f.k===k;})[0]);},fDate=fOf('indate'),fWh=fOf('wh'),fRate=fOf('rate');   /* v167 환율 = 영림원 환율정보(입고일·B/L 통화) */
  var who=h('div',{class:'wcpicks',role:'group','aria-label':'B/L 고르기'}),none=h('p',{class:'hint',hidden:true},'입고할 B/L 이 없습니다. 수입BL입력을 먼저 저장하세요.');
  var out=h('p',{class:'pslink','aria-live':'polite'}),msg=h('span',{class:'msg','aria-live':'polite'}),tb=h('tbody',{});
  var btn=h('button',{type:'button',class:'btn primary',on:{click:saveIt}},'저장');
  var say=function(t,bad){msg.textContent=t;msg.className='msg'+(bad?' bad':'');};
  var rb=rateBtn(function(){return fDate.get();},function(){return bl?bl.cur:'';},say);
  function rateSync(){var v=rateFrom(bl,fDate.get());fRate.set(v==null?'':String(v));fRate.setError(rateFromErr(bl,fDate.get()).replace(/ — 저장하지 않았습니다\.$/,''));rb.sync();if(bl&&impNum(bl.rate))rb.hidden=true;}
  rateSync.el=fRate.el;RATE_SYNC.push(rateSync);
  fDate.el.addEventListener('change',rateSync);fDate.el.addEventListener('input',rateSync);
  var parts=h('div',{class:'ifbox',hidden:true},h('div',{class:'grid',style:'margin-top:12px'},fDate.el,fWh.el,fRate.el),
    h('div',{class:'sub',style:'margin-top:12px'},'필름'),
    h('div',{class:'tw'},h('table',{},h('thead',{},h('tr',{},['품명','품번','단위','단가','B/L 수량','수량'].map(function(t){return h('th',{},t);}))),tb)),
    h('div',{class:'row'},btn,msg,rb));
  function drawWho(){
    var a=impblOpen();none.hidden=!!a.length;
    who.replaceChildren.apply(who,a.map(function(r){var on=!!bl&&r.id===bl.id;
      return h('button',{type:'button',class:'btn small wcpick'+(on?' primary':''),'aria-pressed':on?'true':'false',disabled:busy,on:{click:function(){pick(on?null:r);}}},r.blno+' · '+(r.vendor||''));}));
  }
  function draw(){
    parts.hidden=!bl;
    tb.replaceChildren.apply(tb,rows.map(function(r){
      var d=function(l,c,cls){return h('td',{'data-l':l,class:cls||null},c);};
      var inp=h('input',{type:'number',class:'cprice',min:'0',step:'any',inputmode:'decimal','aria-label':r.cname+' 수량',value:String(r.qty),disabled:busy,on:{input:function(e){r.qty=e.target.value;msg.textContent='';}}});
      return h('tr',{},[d('품명',r.cname,'nm'),d('품번',r.ccode),d('단위',r.unit),d('단가',show(r.price)),d('B/L 수량',show(r.blqty)),d('수량',inp)]);
    }));
    btn.disabled=busy;
  }
  function pick(r){
    bl=r;msg.textContent='';if(r)out.textContent='';
    rows=r?(r.rows||[]).map(function(x){return {cname:x.cname||'',ccode:x.ccode||'',cspec:x.cspec||'',unit:x.unit||'',price:x.price,blqty:x.qty,qty:x.qty};}):[];
    if(r){fDate.reset();fDate.set(conToday());fWh.reset();}
    rateSync();draw();drawWho();
  }
  function saveIt(){
    if(!db){msg.textContent='저장소에 연결되지 않아 저장할 수 없습니다.';msg.className='msg bad';return;}
    var date=fDate.get(),wh=fWh.get();
    fDate.setError(date?'':'필수 항목입니다.');fWh.setError(wh?'':'필수 항목입니다.');
    var bad=rows.filter(function(r){return !impNum(r.qty);})[0],rateBad=date?rateFromErr(bl,date):'';rateSync();
    if(!date||!wh||bad||rateBad){msg.textContent=bad?'수량은 0보다 큰 숫자입니다.':date&&wh?rateBad:'필수 항목이 비어 있습니다.';msg.className='msg bad';return;}
    var b=bl;busy=true;draw();drawWho();msg.textContent='저장하는 중입니다.';msg.className='msg';
    function stop(t){busy=false;draw();drawWho();msg.textContent=t;msg.className='msg bad';}
    freshCheck().then(function(old){
      if(old){stop(old);return;}
      if(impinOf(b).length){stop('이 B/L 은 그 사이 입고가 저장되었습니다. 저장하지 않았습니다.');return;}
      var rt=rateFrom(b,date);if(rt==null){stop(rateFromErr(b,date));return;}   /* B/L 환율 그대로 */
      var doc={blId:b.id,blno:b.blno,vendor:b.vendor,cur:b.cur,rate:rt,indate:date,wh:wh,rows:rows.map(function(r){return {cname:r.cname,ccode:r.ccode,cspec:r.cspec,unit:r.unit,price:r.price,blqty:r.blqty,qty:Number(r.qty)};}),status:'대기',agentNote:'',createdAt:new Date().toISOString(),route:routeOf(s)};
      return db.collection('erp_impins').add(doc).then(function(ref){
        dataPut('impins',doc,ref);
        busy=false;pick(null);out.textContent=b.blno+' 입고를 저장했습니다. 대기로 쌓였습니다.';
        renderList();renderNav();renderSum();
      },function(e){stop('저장하지 못했습니다. '+errText(e));});
    });
  }
  var fn={};
  fn.refresh=function(){
    if(busy)return;
    if(bl&&!impblOpen().some(function(r){return r.id===bl.id;}))pick(null);
    drawWho();
  };
  fn.take=function(recs,done){   /* v91 */
    done(xlGroup(recs,'blno').map(function(g){
      var a=impblOpen().filter(function(r){return purTrim(r.blno)===g.no;})[0],used=!a&&(data.impbls||[]).some(function(r){return purTrim(r.blno)===g.no;});
      return {label:[g.no||'(B/L No. 없음)',g.recs[0].indate].concat(g.recs.map(function(r){return (r.ccode||'')+' '+show(r.qty);})).filter(Boolean).join(' · '),why:a?'':used?'이미 입고한 B/L 입니다':'없는 B/L No. 입니다',fill:a?function(){
        pick(a);if(g.recs[0].indate)fDate.set(g.recs[0].indate);if(g.recs[0].wh)fWh.set(g.recs[0].wh);rateSync();var miss=[];
        g.recs.forEach(function(rc){if(!rc.ccode)return;var x=rows.filter(function(y){return y.ccode===purTrim(rc.ccode);})[0];if(!x){miss.push(rc.ccode);return;}if(!isEmpty(rc.qty))x.qty=rc.qty;});
        draw();msg.textContent=miss.length?'이 B/L 에 없는 품번(미등록): '+miss.join(', '):'';msg.className='msg bad';
      }:null};
    }));
  };
  fn.box=h('section',{class:'ps inform conwho'},h('h3',{},'B/L 고르기'),who,none,out,parts);
  return fn;
}
/* ---------- v57 9 제품별공정별소요자재 = 조혼가구 상품검색 → 제품 + 부속 한 줄씩 → 확인 → 모두 저장 ----------
   영림원 500299(건별)·525162(일괄등록, 11-04 화면·도움말 확인). 공정차수(00)가 여기서 생기고, 10단계 워크센터(500865)의 공정은 그 공정차수에서 나온다.
   사장님이 입력할 칸이 없다: 공정 = 8단계 흐름 → 6단계 공정, 소요자재 = 7단계 BOM 그대로. 문서 한 건 = 품목 하나 + 공정차수 하나. 흐름이 둘 이상인 품목만 줄에서 고른다(공정차수 하나에 흐름 하나).
   저장된 품목은 표에서 빠지고 건수만 알린다(v54). 저장 뒤 비우고 다음 상품(v52). 저장 순서는 부속 → 제품(제품의 반제품공정차수가 부속 공정차수를 가리킴). */
function imHad(code){return (data.itemmats||[]).filter(function(r){return String(r.code||'').trim()===code;});}
function imBom(code){   /* 오류 건 뺀 그 품목 BOM 중 차수가 가장 낮은 것(T 모두 00) */
  var a=(data.boms||[]).filter(function(r){return r.status!=='오류'&&String(r.pcode||'').trim()===code;});
  a.sort(function(x,y){return verPad(x.pver)<verPad(y.pver)?-1:1;});
  return a[0]||null;
}
function imSupply(code){   /* 조달구분 — 기존 자료(11-04): 반제품 = 제작, 판재·필름 = 구매. 5단계 자재 = 구매, 4단계 품목 = 제작 */
  var ok=function(r){return r.status!=='오류'&&String(r.code||'').trim()===code;};
  return (data.materials||[]).some(ok)?'구매':(data.items||[]).some(ok)?'제작':'';
}
function imMats(bom){
  return (bom&&bom.rows||[]).filter(function(x){return x&&!isEmpty(x.ccode);}).map(function(x){
    var code=String(x.ccode).trim(),sup=imSupply(code);
    return {proc:String(x.proc||'').trim(),order:x.order==null?'':String(x.order),cname:x.cname||'',ccode:code,cspec:x.cspec||'',inunit:x.inunit||'',qn:String(x.qn==null?'':x.qn),qd:String(x.qd==null?'':x.qd),supply:sup,srev:sup==='제작'?(verPad(x.cver)||'00'):''};
  });
}
function imFlows(code){return uniq(ifHad(code).filter(function(x){return x.status!=='오류';}).map(function(x){return String(x.flow||'').trim();})).filter(Boolean);}
function imProcs(name){
  var ok=flowDocs(name).filter(function(r){return !flowGap(r);})[0];
  return ok?(ok.rows||[]).filter(function(x){return x&&!isEmpty(x.proc);}).map(function(x,i){return {seq:x.seq||i+1,proc:String(x.proc).trim(),next:x.next==null?'':x.next,last:!!x.last};}):[];
}
/* v77 앞 공정 재공품 줄. 11-06 T-al-p01 시험: 다음 공정 소요자재에 재공품 1/1 이 있어야 납품 때 투입되고, 없으면 재공품이 재고로 남는다.
   중간 공정 = wipSteps(5단계와 같음) · 다음 공정 = 그 흐름 줄의 후속공정순서(next) · 품번 = 5 자재 문서 그대로. 문서가 없으면 줄을 만들지 않고 까닭만.
   mats = BOM 줄 그대로(대조 스크립트가 줄 수를 맞춘다), 재공품 줄은 문서의 wips 에 따로. */
function imWipPlan(code,flow,mats){
  var P=imProcs(flow),mid=wipSteps(code).steps,lines=[],why=[],miss=[];
  var top=(mats||[]).reduce(function(m,x){return Math.max(m,Number(x.order)||0);},0);
  P.forEach(function(x,i){
    if(i===P.length-1||!mid.some(function(m){return String(m.seq)===String(x.seq)&&m.proc===x.proc;}))return;   /* wipSteps 는 흐름 전부를 합친다 — 이 흐름의 끝 공정은 뺀다 */
    var c=wipCode(code,x.seq),d=wipHad(code,x.seq).filter(function(r){return r.status!=='오류';})[0];
    var nx=P.filter(function(y){return String(y.seq)===String(x.next)&&String(y.seq)!==String(x.seq);})[0];
    if(!nx){why.push('「'+c+'」 의 다음 공정을 흐름 「'+flow+'」 에서 찾지 못했습니다');return;}
    if(!d){miss.push(c);why.push('7 자재등록에 재공품 「'+c+'」 이(가) 없습니다. 먼저 등록하세요');return;}
    if(!isEmpty(d.wipProc)&&String(d.wipProc).trim()!==x.proc){why.push('재공품 「'+c+'」 은(는) 공정 「'+d.wipProc+'」 것인데 흐름의 '+x.seq+'번 공정은 「'+x.proc+'」 입니다');return;}
    lines.push({proc:nx.proc,pseq:nx.seq,order:String(top+lines.length+1),cname:d.name||'',ccode:c,cspec:d.spec||'',inunit:WIP.unit,qn:'1',qd:'1',supply:'제작',srev:'',wipSeq:x.seq,wipProc:x.proc});
  });
  return {lines:lines,why:why,miss:miss};
}
function imWipKey(a){return (a||[]).map(function(x){return x.ccode+'|'+x.pseq+'|'+x.proc;}).sort().join(',');}
function imErr(v){   /* 앞 단계에 맞지 않으면 까닭 한 줄 — 표·한 건·일괄·수정 공용 */
  var code=String(v.code==null?'':v.code).trim(),flow=String(v.flow==null?'':v.flow).trim();
  if(!code)return '';
  var bom=imBom(code);
  if(!bom)return '「'+code+'」 은(는) 9 BOM등록업로드가 없어 소요자재를 모릅니다. 먼저 등록하세요.';
  var fl=imFlows(code);
  if(!fl.length)return '「'+code+'」 은(는) 10 품목별공정흐름유형등록이 없어 공정을 모릅니다. 먼저 등록하세요.';
  if(!flow)return '';
  if(fl.indexOf(flow)<0)return '「'+code+'」 의 10 품목별공정흐름유형등록에 「'+flow+'」 이(가) 없습니다.';
  var g=flowGapName(flow);if(g)return flowGapSay(flow,g);
  var P=imProcs(flow).map(function(x){return x.proc;}),m=imMats(bom),e=[];
  if(!m.length)return '「'+code+'」 BOM 에 하위 품목이 없습니다.';
  m.forEach(function(x){if(!x.supply)e.push('「'+x.ccode+'」 이(가) 6 품목등록·7 자재등록에 없습니다');else if(P.indexOf(x.proc)<0)e.push('투입공정 「'+x.proc+'」 이(가) 흐름 「'+flow+'」 에 없습니다');});
  e=e.concat(imWipPlan(code,flow,m).why);
  return uniq(e).join(' · ');
}
function imCheck(v){return imErr(v);}
function imSaveCheck(v,id){
  var o=id?Object.assign({},(data.itemmats||[]).filter(function(r){return r.id===id;})[0],v):v;   /* 수정 칸에는 차수가 없다 — 문서에서 */
  return imErr(o)||imDup(o,id);
}
function imFill(o){   /* 양식·한 건: 품번만 적어도 나머지를 채움. 흐름은 그 품목에 하나일 때만 */
  var it=ifItem(o.code);if(it){if(isEmpty(o.name))o.name=it.name||'';if(isEmpty(o.spec))o.spec=it.spec||'';}
  if(isEmpty(o.rev))o.rev='00';
  var code=String(o.code==null?'':o.code).trim(),b=imBom(code);if(isEmpty(o.bomRev))o.bomRev=b?verPad(b.pver)||'00':'00';
  if(isEmpty(o.flow)&&code){var fl=imFlows(code);if(fl.length===1)o.flow=fl[0];}
}
/* v345 영림원품목등록이 보낸 500299 공정 표·소요자재 표(재공품 1/1 줄 포함) = 그대로 씀 — BOM 으로 다시 짜지 않음 */
function imGot(d){return !!(d&&d.bd&&d.bd['출처']==='영림원품목등록'&&Array.isArray(d.mats));}
var IM_P=[['seq','공정순서'],['proc','공정'],['next','후속공정순서'],['wc','워크센터'],['tunit','시간단위'],['time','표준작업시간'],['pname','공정품명'],['pcode','공정품번'],['pspec','규격'],['punit','단위'],['insp','공정검사여부'],['last','최종공정여부'],['method','제조방법등록여부']];
var IM_M=[['order','표시순서'],['proc','투입공정'],['cname','자재명'],['ccode','자재번호'],['cspec','규격'],['inunit','투입단위'],['qn','소요량(분자)'],['qd','소요량(분모)'],['supply','조달구분'],['asset','품목자산분류'],['srev','반제품공정차수'],['inLoss','내부Loss율'],['outLoss','외부Loss율'],['pos','조립위치'],['note','특이사항']];
function imGotRows(a,map){return (a||[]).map(function(x){var o={};map.forEach(function(m){o[m[0]]=ygT((x||{})[m[1]]);});if('last' in o)o.last=yinChk(o.last);if('tunit' in o)iwTimeFix(o);return o;});}   /* v395 공정 표 = 분 · 1 */
function imGotErr(v){var P=(v.procs||[]).map(function(x){return x.proc;}),e=[];
  if(!P.length)e.push('공정 표 없음');if(!(v.mats||[]).length)e.push('소요자재 표 없음');
  (v.mats||[]).forEach(function(x){if(P.indexOf(x.proc)<0)e.push('투입공정 「'+x.proc+'」 이(가) 공정 표에 없습니다');});
  return uniq(e).join(' · ');}
function imDoc(o){   /* 저장 직전: 공정 표·소요자재 표를 앞 단계에서 만들어 문서에 담는다(입력 작업자 대조용) */
  if(imGot(o)){o.wips=[];return o;}   /* v345 받은 표 그대로 */
  var code=String(o.code==null?'':o.code).trim();
  o.procs=imProcs(o.flow);o.mats=ygImOv(code,imMats(imBom(code)));o.wips=imWipPlan(code,o.flow,o.mats).lines;return o;   /* v330 투입공정 고침(YG.im.ov) */
}
function imEditFill(nv,cur){   /* v77 재공품 줄도 흐름을 따른다. 저장소가 칸 순서를 바꿔 돌려줘도 같은 줄이면 그대로 둔다 */
  var c=cur||nv,w=imWipPlan(String(c.code==null?'':c.code).trim(),nv.flow,c.mats).lines;
  nv.procs=String(nv.flow)===String(c.flow)&&c.procs?c.procs:imProcs(nv.flow);nv.wips=imWipKey(w)===imWipKey(c.wips)?c.wips:w;return nv;
}
function imEditMark(e){   /* 수정대기 문서에 더할 줄·뺄 줄 — 입력 작업자가 보는 곳(v58 BOM 줄 edit.added 꼴) */
  if(e.changed.indexOf('wips')<0)return;
  var b=e.before.wips||[],a=e.after.wips||[],k=function(x){return imWipKey([x]);},has=function(l,x){return l.some(function(y){return k(y)===k(x);});};
  e.added=a.filter(function(x){return !has(b,x);});e.removed=b.filter(function(x){return !has(a,x);});
}
/* v77 이미 저장된 문서에 재공품 줄 맞추기. 완료 = 수정대기(입력 작업자가 500299 에 넣음) · 대기 = 줄만 고침 · 처리 중은 끝난 뒤 다시 */
function imWipTodo(){
  var T={ready:[],hold:[],bad:[],lines:0};
  if(!data.itemmats||!data.materials||!data.flows||!data.itemflows||!data.boms)return T;
  data.itemmats.forEach(function(r){
    if(r.status==='오류'||imGot(r))return;   /* v345 받은 500299 표 = 재공품 줄이 표 안에 */
    var code=String(r.code==null?'':r.code).trim(),P=imWipPlan(code,r.flow,r.mats),e=imErr(r);
    if(e&&(P.why.length||!r.flow)){T.bad.push(code+': '+e);return;}
    if(imWipKey(P.lines)===imWipKey(r.wips))return;
    if((r.status==='완료'||r.status==='대기')&&!hasEdit(r)){T.ready.push(r);T.lines+=P.lines.length;}else T.hold.push(r);
  });
  return T;
}
function imWipPatch(cur,out){
  if(cur.status==='대기'&&!hasEdit(cur))return {wips:imWipPlan(String(cur.code==null?'':cur.code).trim(),cur.flow,cur.mats).lines};
  return editPatch(BYKEY.itemmats,cur,{code:cur.code,flow:cur.flow},out);
}
function imWipAll(rows,btn){
  if(!db){flash('저장소에 연결되지 않아 저장할 수 없습니다.',true);return;}
  if(!confirm(rows.length+'건에 재공품 줄을 넣습니다.\n완료 문서는 수정대기가 되고, 입력 작업자가 영림원 500299 에 넣습니다.'))return;
  btn.disabled=true;
  freshCheck().then(function(old){
    if(old){btn.disabled=false;flash(old,true);return;}
    var done=0,skip=[];
    rows.reduce(function(p,r){return p.then(function(){
      var out={};
      return db.collection('erp_itemmats').doc(r.id).updateIf(function(cur){return imWipPatch(cur,out);}).then(function(ok){if(ok)done++;else skip.push(r.code+' '+(out.why||''));},function(e){skip.push(r.code+' '+errText(e));});
    });},Promise.resolve()).then(function(){
      btn.disabled=false;
      flash(done+'건에 재공품 줄을 넣었습니다.'+(skip.length?' '+skip.length+'건은 못 했습니다: '+skip.join(' · '):''),!!skip.length);
      renderList();renderNav();renderSum();
    });
  });
}
function imWipBar(){
  var T=imWipTodo();if(!T.ready.length&&!T.hold.length&&!T.bad.length)return null;
  var btn=h('button',{type:'button',class:'btn primary',on:{click:function(){imWipAll(T.ready,btn);}}},T.ready.length+'건 모두 재공품 줄 넣기');
  return h('div',{class:'wipbar'},
    T.ready.length?h('div',{},'저장된 문서 '+T.ready.length+'건에 앞 공정 재공품 줄 '+T.lines+'줄이 빠져 있습니다.'):'',
    T.hold.length?h('div',{},'처리 중 '+T.hold.length+'건'):'',
    T.bad.map(function(x){return h('div',{class:'bad'},x);}),
    T.ready.length?btn:'');
}
function imNeeds(k,L,rows){
  var needs=guideBom(k,L).filter(function(n){return n.step==='items'||n.step==='classes';}),seen={};
  var b=rows.filter(function(r){return r.code&&!r.bom;}).map(function(r){return r.code;}),f=rows.filter(function(r){return r.code&&!r.fl.length;}).map(function(r){return r.code;});
  var w=[];rows.forEach(function(r){if(r.code&&r.flow&&r.bom&&!imHad(r.code).length)w=w.concat(imWipPlan(r.code,r.flow,imMats(r.bom)).miss);});   /* v78 */
  if(b.length)needs.push({step:'boms',what:'BOM',name:b.join(', '),st:'미등록',why:'소요자재를 가져올 BOM 이 9단계에 없습니다 — 같은 상품으로 BOM 화면이 열립니다',pick:1,vals:{}});
  if(w.length)needs.push({step:'materials',what:'재공품',name:w.join(', '),st:'미등록',why:'다음 공정 소요자재에 넣을 재공품이 7단계에 없습니다 — 같은 상품으로 7단계 화면이 열립니다',pick:1,vals:{}});
  if(f.length)needs.push({step:'itemflows',what:'품목별 공정흐름',name:f.join(', '),st:'미등록',why:'공정을 가져올 흐름이 10단계에 없습니다 — 같은 상품으로 10단계 화면이 열립니다',pick:1,vals:{}});
  rows.forEach(function(r){(r.gaps||[]).forEach(function(n){if(seen[n])return;seen[n]=1;var g=flowGapName(n);
    needs.push({step:'flows',what:'공정흐름',name:n,st:g||'공정 없음',gap:1,fix:g==='공정 없음'?n:'',why:flowGapSay(n,g||'공정 없음'),vals:{}});});});
  return needs;
}
function imPickFn(){
  var out=h('div',{class:'pslink','aria-live':'polite'}),last='',rows=[],vis=[],showSaved=false,kNow=null,wait=null,sig='',busy=false,outText='',outBad=false;
  var tb=h('tbody',{}),cnt=h('span',{class:'lab'}),msg=h('span',{class:'msg','aria-live':'polite'});
  var allBtn=h('button',{type:'button',class:'btn primary',on:{click:saveAll}});
  var seenTxt=h('span',{}),seenBtn=h('button',{type:'button',class:'btn small',on:{click:function(){showSaved=!showSaved;draw();}}});
  function live(r){return imHad(r.code).filter(function(x){return x.status!=='오류';});}
  function gone(r){return !!r.code&&!r.saved&&live(r).length>0;}
  function st(r){
    if(r.saved)return {label:'저장됨',cls:'완료'};
    if(!r.code)return {label:'품목 없음',cls:'오류',why:r.why,red:1};
    var a=imHad(r.code);
    if(a.length){var dead=a.every(function(x){return x.status==='오류';});return {label:dead?'오류':'저장됨',cls:dead?'오류':'완료',red:dead,why:a.map(function(x){return (x.flow||'공정차수 '+(x.rev||'00'))+' · '+(x.status||'대기');}).join(', ')+(dead?' — 아래 저장한 항목에서 처리하세요':'')};}
    if(!r.bom)return {label:'BOM 없음',cls:'오류',why:imErr(r),red:1};
    if(!r.fl.length)return {label:'흐름 없음',cls:'오류',why:imErr(r),red:1};
    if(!r.flow){
      if(r.gaps.length===r.fl.length)return {label:flowGapName(r.gaps[0])||'공정 없음',cls:'오류',why:flowGapSay(r.gaps[0],flowGapName(r.gaps[0])||'공정 없음'),red:1};
      return {label:'흐름 고르기',cls:'대기',why:'공정차수 하나에 흐름 하나입니다 — 쓸 흐름을 고르세요',wait:1};}
    var e=imErr(r);if(e)return {label:'확인 필요',cls:'오류',why:e,red:1};
    if(r.fail)return {label:'저장 실패',cls:'오류',why:r.fail,ok:1};
    return {label:'저장 준비',cls:'대기',ok:1};
  }
  function drawSt(){
    var ready=0,wt=0;
    vis.forEach(function(r){var x=st(r);if(x.ok)ready++;if(x.wait)wt++;r.chip.className='chip '+x.cls;r.chip.textContent=x.label;r.note.textContent=x.why||'';r.note.hidden=!x.why;r.note.className='ifwhy'+(x.red?' red':'');});
    cnt.textContent=vis.length+'줄 · 저장 준비 '+ready+'건'+(wt?' · 흐름 안 고름 '+wt:'');
    allBtn.textContent='모두 저장 ('+ready+'건)';allBtn.disabled=!ready||busy;
  }
  function flowCell(r){
    var a=live(r);if(a.length&&!r.saved)r.flow=String(a[0].flow||'').trim();
    if(r.fl.length<2||r.saved||a.length)return h('div',{},r.flow||(r.fl[0]||'—'));
    var ok=r.fl.filter(function(n){return !flowGapName(n);});
    var sel=h('select',{'aria-label':(r.lab+' 공정흐름유형'),disabled:busy,on:{change:function(){r.flow=sel.value;r.mine=true;r.fail='';draw();}}},
      h('option',{value:''},'선택'),r.fl.map(function(n){return h('option',{value:n,disabled:ok.indexOf(n)<0},n);}));
    sel.value=r.flow||'';return sel;
  }
  function procCell(r){var p=r.flow?imProcs(r.flow):[];return p.length?p.map(function(x){return x.seq+' '+x.proc;}).join(' → '):'—';}
  function matCell(r){
    if(!r.bom)return '—';
    return h('div',{class:'imats'},imMats(r.bom).map(function(m){return h('div',{},h('span',{class:'mono'},m.ccode),' '+m.qn+'/'+m.qd+' '+(m.inunit||'')+' · '+(m.supply||'미등록')+(m.proc?' · '+m.proc:''));}),
      (r.flow?imWipPlan(r.code,r.flow,imMats(r.bom)).lines:[]).map(function(w){return h('div',{class:'imwip'},h('span',{class:'tag'},'재공품'),h('span',{class:'mono'},w.ccode),' '+w.qn+'/'+w.qd+' '+w.inunit+' · '+w.supply+' · '+w.proc+' ← '+w.wipProc);}));
  }
  function draw(){
    var off=rows.filter(gone).length,all=!!off&&off===rows.length;
    if(!busy)vis=rows.filter(function(r){return showSaved||!gone(r);});
    seenTxt.textContent=all?'이 상품은 모두 저장되어 있습니다':off?'이미 저장 '+off+'건은 뺐습니다':'';
    seenBtn.textContent=showSaved?'저장된 줄 접기':'저장된 줄 보기';
    fn.seen.hidden=!off;fn.table.hidden=!vis.length;
    out.className='pslink'+(outBad?' bad':'');out.textContent=outText;out.hidden=!vis.length;
    tb.replaceChildren.apply(tb,vis.map(function(r){
      r.chip=h('span',{class:'chip'});r.note=h('small',{class:'ifwhy',hidden:true});
      var d=function(l,c,cls){return h('td',{'data-l':l,class:cls||null},c);};
      return h('tr',{class:!r.code||!r.bom||!r.fl.length?'unlinked':null},[d('구분',r.lab),d('품명',r.name||r.whyName||'','nm'),d('품번',r.code||'—'),d('공정흐름유형',r.code?flowCell(r):'—'),d('공정',procCell(r),'ifled'),d('소요자재',matCell(r)),d('상태',[r.chip,r.note])]);
    }));
    drawSt();
  }
  function saveAll(){
    if(!db){msg.textContent='저장소에 연결되지 않아 저장할 수 없습니다.';msg.className='msg bad';return;}
    var todo=vis.filter(function(r){return st(r).ok;}),s=BYKEY.itemmats,done=0;
    todo=todo.filter(function(r){return r.lab!=='제품';}).concat(todo.filter(function(r){return r.lab==='제품';}));   /* 부속 먼저(createdAt 순서 = 처리 순서) */
    if(!todo.length)return;
    busy=true;draw();msg.textContent='저장하는 중입니다.';msg.className='msg';
    freshCheck().then(function(old){
      if(old){busy=false;draw();msg.textContent=old;msg.className='msg bad';return;}
      todo.reduce(function(p,r){return p.then(function(){
        r.fail='';
        var doc=Object.assign(imDoc(normVals(s,{name:r.name,code:r.code,spec:r.spec,rev:'00',bomRev:verPad(r.bom.pver)||'00',flow:r.flow})),{status:'대기',agentNote:'',createdAt:new Date().toISOString(),route:routeOf(s)});
        return db.collection('erp_itemmats').add(doc).then(function(){done++;r.saved=true;if(data.itemmats&&!imDup(doc))data.itemmats.push(doc);},function(e){r.fail=errText(e);});
      });},Promise.resolve()).then(function(){
        var failed=rows.filter(function(r){return r.fail;}),left=vis.filter(function(r){return !r.saved&&!r.fail&&!st(r).label.match(/^저장됨$/);}).length;
        var skip=left?' 저장 안 한 줄 '+left+'개는 상품을 다시 고르면 나옵니다.':'';
        busy=false;
        if(failed.length){
          rows=failed;draw();
          msg.textContent=done+'건 저장했습니다. '+failed.length+'줄은 저장하지 못했습니다 — 이유를 보고 다시 저장하세요.'+skip;msg.className='msg bad';
          var bar=document.querySelector('.topbar');window.scrollTo(0,fn.parts.getBoundingClientRect().top+window.scrollY-(bar?bar.offsetHeight:0)-12);
        }else{
          clearAll();
          out.className='pslink';out.textContent=done+'건 저장했습니다. 다음 상품을 고르세요.'+skip;
          fn.again();
        }
        renderList();renderNav();renderSum();
      });
    });
  }
  function clearAll(){last='';kNow=null;wait=null;rows=[];vis=[];showSaved=false;sig='';out.hidden=false;tb.replaceChildren();msg.textContent='';fn.parts.hidden=true;fn.guide.hidden=true;fn.guide.replaceChildren();}
  function ready(){return !!(PS.data&&data.items&&data.classes&&data.flows&&data.itemflows&&data.itemmats&&data.boms&&data.materials);}
  function lineRow(l){
    if(!l.code)return {lab:l.lab,name:'',code:'',spec:'',why:l.why,whyName:l.whyName,fl:[],gaps:[]};
    var fl=imFlows(l.code),gaps=fl.filter(function(n){return !!flowGapName(n);}),ok=fl.filter(function(n){return gaps.indexOf(n)<0;});
    return {lab:l.lab,name:l.name,code:l.code,spec:l.spec,fl:fl,gaps:gaps,bom:imBom(l.code),flow:fl.length===1&&ok.length===1?ok[0]:''};
  }
  function build(k,keepMsg){
    var L=bomFromPick(k),pr=L.prod,bad=0,lines=[];
    lines.push(pr?{lab:'제품',name:pr.name,code:String(pr.code||'').trim(),spec:pr.spec||''}:{lab:'제품',why:L.prodWhy,whyName:'T'+k.code});
    L.groups.forEach(function(g,i){
      var it=g.cands.length===1?g.cands[0]:null,lab='부속 '+(i+1);
      if(it)lines.push({lab:lab,name:it.name,code:String(it.code||'').trim(),spec:it.spec||''});
      else{bad++;lines.push({lab:lab,why:g.why,whyName:g.names.join('·')+' '+g.w+'×'+g.d});}
    });
    var seen={},next=[],old={};
    rows.forEach(function(r){if(r.code)old[r.code]=r;});
    lines.forEach(function(l){if(l.code){if(seen[l.code])return;seen[l.code]=1;}next.push(lineRow(l));});   /* 공통부속은 한 상품 안에서도 한 번 */
    next.forEach(function(r){var o=old[r.code];if(o){if(o.mine&&r.fl.indexOf(o.flow)>=0){r.flow=o.flow;r.mine=1;}r.fail=o.fail;r.saved=o.saved;}});
    rows=next;sig=imSig();
    outBad=!pr||bad>0;
    outText='고른 상품 「'+k.code+'」 → '+(pr?'제품 '+pr.code:'제품 못 이음')+' · 부속 '+L.groups.length+'줄 · 이음 '+(L.groups.length-bad)+(bad?' · 못 이음 '+bad:'')+'. 저장 전에 공정과 소요자재를 확인하세요.';
    if(!keepMsg)msg.textContent='';fn.parts.hidden=false;draw();
    guideDraw(fn.guide,{from:'itemmats',k:k,needs:vis.length?imNeeds(k,L,rows):[]});
  }
  function imSig(){return rows.filter(function(r){return r.code;}).map(function(r){var b=imBom(r.code);return [r.code,imFlows(r.code).map(function(n){return n+':'+(flowGapName(n)||'')+imProcs(n).length;}).join('/'),b?(b.rows||[]).length:'x',wipSteps(r.code).steps.filter(function(x){return wipHad(r.code,x.seq).some(function(d){return d.status!=='오류';});}).length].join('|');}).join(',');}
  var fn=function(k){
    if(!k&&fn.opening)return;
    if(!k){last='';kNow=null;wait=null;rows=[];vis=[];showSaved=false;sig='';out.hidden=false;fn.parts.hidden=true;return;}
    var key=JSON.stringify([k.code,k.criteria,k.rowIndexes]);if(key===last)return;last=key;
    if(!form||cur!=='itemmats')return;
    rows=[];showSaved=false;kNow=k;sig='';
    if(!ready()){wait=k;out.className='pslink';out.hidden=false;out.textContent='저장소 자료를 불러오는 중입니다.';return;}
    wait=null;build(k);
  };
  fn.refresh=function(){
    if(wait&&ready()){var w=wait;wait=null;build(w);return;}
    if(!rows.length||!kNow)return;
    if(fn.parts.contains(document.activeElement)){drawSt();return;}
    if(busy)return;
    if(sig!==imSig())build(kNow,true);else draw();   /* 6·7·8단계 저장·수정으로 바뀌었으면 줄을 다시 편다 */
  };
  fn.out=out;fn.guide=h('div',{class:'guide',hidden:true});
  fn.seen=h('div',{class:'ifseen',hidden:true},seenTxt,seenBtn);
  fn.table=h('div',{},
    h('div',{class:'sub',style:'margin-top:12px'},'제품별 공정별 소요자재 ',cnt),
    h('div',{class:'tw'},h('table',{},h('thead',{},h('tr',{},['구분','품명','품번','공정흐름유형','공정','소요자재','상태'].map(function(t){return h('th',{},t);}))),tb)),
    h('div',{class:'row'},allBtn,msg));
  fn.parts=h('div',{class:'ifbox',hidden:true},fn.seen,fn.table);
  fn.title='제품 고르기 — 조혼가구 상품검색';
  return fn;
}
/* ---------- v102 물류 · [물류] 재고현황 — 창고별 재고조회(501179) 보기 ----------
   조회만 한다(영림원 저장 없음). 이름·분류·열 = 입력작업자/화면별-요령.md 「재고 화면 조사」(11-08) 글자 그대로.
   자료 = erp_stocks 문서 하나 = 재고기준 × 품목자산분류(id 「실재고_원자재」), rows = 「품목 × 창고」 한 줄씩(재고-읽기.js ylw.stock.read(501179,{wh:true}) 결과).
   표는 영림원처럼 품목마다 한 줄 + 창고마다 재고수량·추정재고금액 두 칸. 창고를 고르면 그 창고 칸만, 합계도 그 창고 값. */
var STK_CLS=['상품','제품','반제품','원자재','부자재','재공품','저장품','세트품','소모품'];
var STK_BASIS=['실재고','자산재고'];
var STK_COLS=['재고자산종류','품목자산분류','품목대분류','품목중분류','품목소분류','중요도','품명','품번','규격','단위','품목상태','제조사'];
var STK_Q='재고수량',STK_A='추정재고금액',STK_QT='재고수량(합계)',STK_AT='추정재고금액(합계)';
var STK_DRIVE='https://drive.google.com/drive/folders/1Gq4Ya9Pd5mfN9YzGdcPrl6QISc1rE24a';   /* 「영림원외주입력 양식」 폴더 */
var STOCK={key:'stocks',n:'',title:'창고별 재고조회',screen:'창고별 재고조회',extra:function(){return {basis:STK.basis,date:conToday()};}};BYKEY.stocks=STOCK;
var STK={cls:STK_CLS[0],basis:STK_BASIS[0],wh:''},STOCKS=null,stkDraw=null;
function stkNum(v){var n=Number(String(v==null?'':v).replace(/,/g,''));return isFinite(n)?n:0;}
function stkFmt(n){return n?n.toLocaleString('ko-KR',{maximumFractionDigits:4}):'0';}
function stkTime(t){var d=new Date(t);return isNaN(d)?'':pad2(d.getMonth()+1)+'-'+pad2(d.getDate())+' '+pad2(d.getHours())+':'+pad2(d.getMinutes());}
function stkDoc(basis,cls){return (STOCKS||[]).filter(function(x){return x.basis===basis&&x.cls===cls;})[0]||null;}
function stkLast(){var t='';(STOCKS||[]).forEach(function(x){if((x.importedAt||'')>t)t=x.importedAt;});return t;}
/* 지금 고른 분류·재고기준·창고의 표: {d, whs(그 문서 창고 전부), cols(보일 창고), items:[{base, tq, ta, wh:{창고:{q,a}}}]} */
function stkView(){
  var d=stkDoc(STK.basis,STK.cls),rows=d&&d.rows||[];
  var whs=d&&d.whs&&d.whs.length?d.whs.slice():uniq(rows.map(function(r){return r['창고'];}).filter(Boolean));
  var by={},items=[];
  rows.forEach(function(r){
    var k=String(r['품번']||'')+'|'+String(r['품목내부코드']||'');
    var it=by[k];if(!it){it=by[k]={base:r,wh:{},tq:null,ta:null};items.push(it);}
    if(it.tq==null&&r[STK_QT]!=null){it.tq=stkNum(r[STK_QT]);it.ta=stkNum(r[STK_AT]);}
    var w=r['창고'];if(!w)return;var o=it.wh[w]||(it.wh[w]={q:0,a:0});o.q+=stkNum(r[STK_Q]);o.a+=stkNum(r[STK_A]);
  });
  var cols=STK.wh?[STK.wh]:whs;
  items.forEach(function(it){
    var q=0,a=0;Object.keys(it.wh).forEach(function(w){q+=it.wh[w].q;a+=it.wh[w].a;});
    if(STK.wh){var o=it.wh[STK.wh]||{q:0,a:0};it.sq=o.q;it.sa=o.a;}
    else{it.sq=it.tq!=null?it.tq:q;it.sa=it.ta!=null?it.ta:a;}
  });
  if(STK.wh)items=items.filter(function(it){var o=it.wh[STK.wh];return o&&(o.q||o.a);});
  return {d:d,whs:whs,cols:cols,items:items};
}
function stkAoa(V){
  var h1=STK_COLS.concat([STK_QT,STK_AT]),h2=h1.map(function(){return '';});
  V.cols.forEach(function(w){h1.push(w,'');h2.push(STK_Q,STK_A);});
  var out=[h1,h2];
  V.items.forEach(function(it){
    var r=STK_COLS.map(function(c){var v=it.base[c];return v==null?'':v;}).concat([it.sq,it.sa]);
    V.cols.forEach(function(w){var o=it.wh[w]||{q:0,a:0};r.push(o.q,o.a);});
    out.push(r);
  });
  return out;
}
function stkSave(V,toDrive,say){
  if(!V.d){say('불러온 자료가 없습니다.',true);return;}
  loadXlsx().then(function(X){
    var aoa=stkAoa(V),ws=X.utils.aoa_to_sheet(aoa),n=STK_COLS.length+2,m=[];
    for(var i=0;i<n;i++)m.push({s:{r:0,c:i},e:{r:1,c:i}});
    V.cols.forEach(function(w,j){m.push({s:{r:0,c:n+j*2},e:{r:0,c:n+j*2+1}});});
    ws['!merges']=m;
    var wb=X.utils.book_new();X.utils.book_append_sheet(wb,ws,STK.cls);
    var name='창고별재고_'+STK.basis+'_'+STK.cls+(STK.wh?'_'+STK.wh:'')+'_'+(V.d.date||conToday())+'.xlsx';
    saveFile(new Blob([X.write(wb,{bookType:'xlsx',type:'array'})],{type:'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'}),name.replace(/[\\\/:*?"<>|]/g,'_'));
    if(toDrive){window.open(STK_DRIVE,'_blank','noopener');say('「'+name+'」 → 「영림원외주입력 양식」 폴더');}
    else say('「'+name+'」');
  },function(){say(XLSX_FAIL,true);});
}
function renderStock(){
  bulk=null;listBox=null;listBox2=null;sheetDraw=null;ifRefresh=null;
  var s=STOCK,imp=impBox(s);
  var msg=h('span',{class:'msg','aria-live':'polite'});
  var say=function(t,bad){msg.textContent=t;msg.className='msg'+(bad?' bad':'');};
  var impBtn=h('button',{type:'button',class:'btn imp','aria-expanded':'false',on:{click:function(){imp.hidden=!imp.hidden;impBtn.setAttribute('aria-expanded',String(!imp.hidden));}}},ico('import'),'영림원에서 불러오기');
  var dl=pick(ico('download'),'양식 다운로드',[['엑셀',function(){stkSave(stkView(),false,say);}],['구글 스프레드시트',function(){stkSave(stkView(),true,say);}]]);
  var basisSel=h('select',{'aria-label':'재고기준',on:{change:function(){STK.basis=basisSel.value;draw();}}},STK_BASIS.map(function(b){return h('option',{value:b},b);}));
  var whSel=h('select',{'aria-label':'창고',on:{change:function(){STK.wh=whSel.value;draw();}}});
  var tabs=h('div',{class:'wcpicks stktabs',role:'tablist','aria-label':'품목자산분류'});
  var info=h('div',{class:'lsinfo'}),tw=h('div',{class:'tw stkbox'});
  function draw(){
    if(cur!=='stocks')return;
    basisSel.value=STK.basis;
    tabs.replaceChildren.apply(tabs,STK_CLS.map(function(c){var on=c===STK.cls;
      return h('button',{type:'button',role:'tab',class:'btn small wcpick'+(on?' primary':''),'aria-selected':on?'true':'false',on:{click:function(){if(!on){STK.cls=c;draw();}}}},c);}));
    var V=stkView();
    var all=uniq(STK_CLS.reduce(function(a,c){var d=stkDoc(STK.basis,c);return a.concat(d&&d.whs||[]);},[]));
    if(STK.wh&&all.indexOf(STK.wh)<0)all.push(STK.wh);
    whSel.replaceChildren.apply(whSel,[h('option',{value:''},'')].concat(all.map(function(w){return h('option',{value:w},w);})));whSel.value=STK.wh;
    if(STOCKS==null){info.replaceChildren(h('span',{},'불러오는 중'));tw.replaceChildren();return;}
    info.replaceChildren(
      h('span',{},'불러온 일시 '+(V.d&&V.d.importedAt?stkTime(V.d.importedAt):'—')),
      V.d&&V.d.date?h('span',{},'기준일 '+V.d.date):'',
      h('span',{},V.items.length+'줄'));
    var hr1=STK_COLS.concat([STK_QT,STK_AT]).map(function(c){return h('th',{rowspan:'2'},c);});
    V.cols.forEach(function(w){hr1.push(h('th',{colspan:'2'},w));});
    var hr2=[];V.cols.forEach(function(){hr2.push(h('th',{},STK_Q),h('th',{},STK_A));});
    var tb=h('tbody',{},V.items.map(function(it){
      var tds=STK_COLS.map(function(c){return h('td',{},show(it.base[c]));});
      tds.push(h('td',{class:'n'},stkFmt(it.sq)),h('td',{class:'n'},stkFmt(it.sa)));
      V.cols.forEach(function(w){var o=it.wh[w]||{q:0,a:0};tds.push(h('td',{class:'n'},stkFmt(o.q)),h('td',{class:'n'},stkFmt(o.a)));});
      return h('tr',{},tds);}));
    tw.replaceChildren(h('table',{},h('thead',{},h('tr',{},hr1),hr2.length?h('tr',{},hr2):''),tb));
  }
  stkDraw=draw;
  mainEl.replaceChildren(h('section',{class:'card'},
    h('div',{class:'stephead'},
      h('p',{class:'path'},'ERP 경로',['물류','[물류] 재고현황','창고별 재고현황','창고별재고'].map(function(p){return h('code',{},p);}),h('span',{},'화면: '+s.screen)),
      h('h2',{},s.title)),
    h('div',{class:'actions'},dl,impBtn,msg,imp),
    h('div',{class:'stkbar'},h('label',{},'재고기준',basisSel),h('label',{},'창고',whSel)),
    tabs,info,tw));
  draw();
}
/* ---------- v263 물류 · [물류] 기본정보 › 2. 벤더피아 상품명연결 ----------
   사장님 11-15 「물류기본정보 메뉴에 2.벤더피아 상품명연결 메뉴를 만들어 벤더피아 상품관리에 나타나는 상품명 기준으로 연결된 단품이 보이게 해주세요 이는 영림원등록 자료로 사용 됩니다.」
   보기만 한다(쓰기 없음). 자료 = 벤더피아연동이 올린 납품내역_상품목록(상품코드·상품명·판매상태·단품코드 — 상품관리 화면 열 글자 그대로) + 납품내역_단품목록(단품명). vpLoad 가 같이 읽음.
   단품코드 「a+a+b」 = 같은 단품 두 번(구성 수량) → 펼치면 한 줄씩. 영림원 품번 = 단품코드(11-14 사장님 결정) → 폼 4 품목·5 자재 기록과 견줌(vpKey).
   ⚠ 저장 자료에 없는 것: 매출처명·매입처명·옵션상품유무·금액 칸(벤더피아연동이 네 칸만 올림). */
var VPN={q:'',st:'',open:{},max:100,all:false},vpnDraw=null;
/* v265 사장님 「벤더피아 상품명 연결의 상품명과 연결된 단품명이 해당 표기의 앞열에 나타나도록 하며 해당 상품명과 단품명은 벤더피아 연동과 동일한 버튼형태가 되어야 합니다. 단 해당 양품수량은 불러올 필요가 없으나 모든 기능 동일하게 작동되게 해주세요.」
   벤더피아연동 goods.js 를 그대로 옮김: 이름 하나에 표 줄 하나(상품명으로 묶음, 단추에 상품코드 작게 · 여럿이면 모두) · 누르는 글자 + 아래 연동 점(labelButton) ·
   상품명 누름 = 다른 이름의 .on 떼고 이것에 .on + 오른쪽 상세 창(show) · 상세 단품명 칸 = 단품 단추(partChips, 같은 단품이 여럿이면 그 수만큼) ·
   단품 단추 누름 = 단품 팝업(popup) + 「단품관리로 가기」(벤더피아 goods.aspx#vp-q=단품코드, 새 탭) · 바깥 누름·× · Esc = 맨 위 것 하나 닫힘 · (사용안함) 단품은 단추 안 만듦.
   점: 초록 = 재고조회에 있음(단품목록 넷째 칸 양품수가 빈칸 아님 — 숫자는 안 보임). 빨강(조혼가구)·주황(카탈로그)·파랑(서류관리)은 확장 저장소·다른 자료라 폼에 없음 → 안 켜짐.
   매출처 알약·전체속성/금액속성 보기·inghome 링크는 저장 자료에 그 칸이 없어 없음. */
function vpnErp(code){   /* 단품코드 → 폼 4 품목·5 자재 기록 (영림원 품번 = 단품코드) */
  var k=vpKey(code),hit=(data.items||[]).concat(data.materials||[]).filter(function(r){return !ylwGone(r)&&vpKey(r.code)===k;});
  if(!hit.length)return null;
  var ok=hit.filter(function(r){return r.status==='완료';})[0];return ok||hit[0];
}
function vpnUnused(n){return /\(\s*사용\s*안\s*함\s*\)/.test(n||'');}
function vpnGroups(){   /* 상품명 하나 = 줄 하나 (벤더피아연동 「이름 하나에 표 줄 하나」) */
  var q=VPN.q.trim().toLowerCase(),words=q?q.split(/\s+/):[],by={},out=[];
  var hit=function(p){
    if(!words.length)return true;
    var t=[p.code,p.name].concat(p.codes.map(function(c){var g=VP.byCode[vpKey(c)];return c+' '+(g?g.name:'');})).join(' ').toLowerCase();
    return words.every(function(w){return t.indexOf(w)>=0;});
  };
  (VP.prods||[]).forEach(function(p){
    if(VPN.st&&p.st!==VPN.st)return;if(!hit(p))return;
    var g=by[p.name];if(!g){g=by[p.name]={name:p.name,items:[]};out.push(g);}g.items.push(p);
  });
  return out;
}
var VPN_COLS=['상품명','단품명','상품코드','판매상태','단품코드','영림원 품번','상태'];
function vpnSave(toDrive,say){
  if(!VP.prods){say('불러온 자료가 없습니다.',true);return;}
  loadXlsx().then(function(X){
    var aoa=[VPN_COLS];
    vpnGroups().forEach(function(G){G.items.forEach(function(p){
      if(!p.codes.length){aoa.push([p.name,'',p.code,p.st,'','','']);return;}
      p.codes.forEach(function(c){var g=VP.byCode[vpKey(c)],e=vpnErp(c);aoa.push([p.name,g?g.name:'',p.code,p.st,c,e?e.code:'',e?e.status:'']);});
    });});
    var wb=X.utils.book_new();X.utils.book_append_sheet(wb,X.utils.aoa_to_sheet(aoa),'벤더피아 상품명연결');
    var name=('벤더피아상품명연결_'+conToday()+'.xlsx').replace(/[\\\/:*?"<>|]/g,'_');
    saveFile(new Blob([X.write(wb,{bookType:'xlsx',type:'array'})],{type:'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'}),name);
    if(toDrive){window.open(STK_DRIVE,'_blank','noopener');say('「'+name+'」 → 「영림원외주입력 양식」 폴더');}
    else say('「'+name+'」');
  },function(){say(XLSX_FAIL,true);});
}
/* 단추 글자(labelButton): 이름 + 작은 코드(같은 이름에 코드가 여럿이면 모두) + 아래 점 넷. 양품 숫자는 안 붙임 */
function vpnLabel(b,name,codes,inStock){
  var shown=uniq(codes.map(function(c){return String(c).trim();}).filter(Boolean));
  b.replaceChildren(name);
  if(shown.length)b.append(h('small',{class:'vp-code'},shown.join(', ')));
  b.classList.toggle('vp-instock',!!inStock);
  var d=h('span',{class:'vp-점'});d.innerHTML='<i class="g"></i><i class="r"></i><i class="o"></i><i class="b"></i>';b.append(d);
}
var vpnPanel=null,vpnModal=null;
function vpnShut(){if(vpnModal&&!vpnModal.hidden){vpnModal.hidden=true;return true;}if(vpnPanel&&!vpnPanel.hidden){vpnPanel.hidden=true;return true;}return false;}
function vpnPop(){   /* 상세 창(오른쪽) · 단품 팝업(가운데) — 벤더피아연동 .vp-goods-panel · .vp-modal 꼴 */
  if(vpnPanel&&vpnPanel.isConnected)return;
  var head=function(){var t=h('strong',{}),x=h('button',{type:'button','aria-label':'닫기'},'×');return {el:h('div',{class:'vpn-head'},t,x),t:t,x:x};};
  var ph=head(),pb=h('div',{class:'vpn-pbody'});
  vpnPanel=h('div',{class:'vpn-panel',hidden:true},ph.el,pb);vpnPanel._t=ph.t;vpnPanel._b=pb;
  ph.x.addEventListener('click',function(){vpnPanel.hidden=true;});
  var mh=head(),mb=h('div',{class:'vpn-mbody'}),go=h('a',{class:'vpn-goto',target:'_blank',rel:'noopener'},'단품관리로 가기');
  var card=h('div',{class:'vpn-card'},mh.el,mb,h('div',{class:'vpn-foot'},go));
  vpnModal=h('div',{class:'vpn-modal',hidden:true},card);vpnModal._t=mh.t;vpnModal._b=mb;vpnModal._go=go;
  mh.x.addEventListener('click',function(){vpnModal.hidden=true;});
  vpnModal.addEventListener('click',function(e){if(e.target===vpnModal)vpnModal.hidden=true;});
  document.body.append(vpnPanel,vpnModal);
  var downOut=false;
  document.addEventListener('mousedown',function(e){downOut=!vpnPanel.hidden&&!vpnPanel.contains(e.target)&&!vpnModal.contains(e.target)&&!(e.target.closest&&e.target.closest('.vpn-gl,.vp-chips'));},true);
  document.addEventListener('mouseup',function(e){if(!downOut)return;downOut=false;if(!vpnPanel.contains(e.target)&&!vpnModal.contains(e.target))vpnPanel.hidden=true;},true);
  document.addEventListener('keydown',function(e){if(e.key==='Escape'&&vpnShut())e.stopPropagation();},true);
}
function vpnDl(pairs){var dl=h('dl',{});pairs.forEach(function(p){if(p[1]==null||p[1]==='')return;dl.append(h('dt',{},p[0]),h('dd',{},p[1]));});return dl;}
function vpnGoodsPop(code){   /* 단품 단추 누름 = 단품 팝업 (popup) */
  vpnPop();var g=VP.byCode[vpKey(code)];
  if(!g){alert(VP.goods?'단품관리에서 '+code+'를 찾지 못했습니다.':'단품 정보를 불러오는 중입니다. 잠시 뒤 다시 눌러 주세요.');return;}
  vpnModal._t.textContent=g.name;
  vpnModal._b.replaceChildren(vpnDl([['단품코드',g.code],['단품명',g.name],['판매상태',g.st]]));
  vpnModal._go.href='https://vendorpia.com/System/Master/goods.aspx#vp-q='+encodeURIComponent(g.code);
  vpnModal.hidden=false;
}
function vpnChips(p){   /* partChips: 단품코드 「a+a+b」 → [a] [a] [b] */
  var box=h('div',{class:'vp-chips'});
  p.codes.forEach(function(c){
    var g=VP.byCode[vpKey(c)],nm=g?g.name:c;if(vpnUnused(nm))return;
    var b=h('button',{type:'button'});vpnLabel(b,nm,[g?g.code:c],g&&g.inStock);
    b.addEventListener('click',function(){vpnGoodsPop(c);});box.append(b);
  });
  return box;
}
function vpnShow(G){   /* 상품 상세 창 (show) — 상품코드마다 한 덩이 */
  vpnPop();vpnModal.hidden=true;
  vpnPanel._t.textContent=G.name;
  vpnPanel._b.replaceChildren.apply(vpnPanel._b,G.items.map(function(p){
    var dl=vpnDl([['상품코드',p.code],['상품명',p.name],['판매상태',p.st],['단품코드',p.codes.join('+')]]);
    dl.append(h('dt',{},'단품명'),h('dd',{},vpnChips(p)));return dl;}));
  vpnPanel.hidden=false;
}
function renderVpNames(){
  bulk=null;listBox=null;listBox2=null;sheetDraw=null;ifRefresh=null;
  var msg=h('span',{class:'msg','aria-live':'polite'});
  var say=function(t,bad){msg.textContent=t;msg.className='msg'+(bad?' bad':'');};
  var dl=pick(ico('download'),'양식 다운로드',[['엑셀',function(){vpnSave(false,say);}],['구글 스프레드시트',function(){vpnSave(true,say);}]]);
  var qIn=h('input',{type:'search',value:VPN.q,placeholder:'상품명 · 단품명 · 상품코드 · 단품코드',autocomplete:'off','aria-label':'찾기',on:{input:function(){VPN.q=qIn.value;VPN.max=100;draw();}}});
  var stSel=h('select',{'aria-label':'판매상태',on:{change:function(){VPN.st=stSel.value;VPN.max=100;draw();}}});
  var allBtn=h('button',{type:'button',class:'btn small',on:{click:function(){VPN.all=!VPN.all;VPN.open={};draw();}}});
  var info=h('div',{class:'lsinfo'}),tw=h('div',{class:'tw vpnbox'}),more=h('div',{});
  function draw(){
    if(cur!=='vpnames')return;
    if(VP.err){info.replaceChildren(VP.err);tw.replaceChildren();more.replaceChildren();return;}
    if(!VP.prods){info.replaceChildren(h('span',{},'불러오는 중'));tw.replaceChildren();more.replaceChildren();return;}
    var sts=uniq(VP.prods.map(function(p){return p.st;}).filter(Boolean));
    stSel.replaceChildren.apply(stSel,[h('option',{value:''},'전체')].concat(sts.map(function(x){return h('option',{value:x},x);})));stSel.value=VPN.st;
    allBtn.textContent=VPN.all?'모두 접기':'모두 펼치기';
    var gs=vpnGroups(),t=VP.at&&VP.at[1],onName=vpnPanel&&!vpnPanel.hidden?vpnPanel._t.textContent:'';
    info.replaceChildren(h('span',{},'상품명 '+uniq(VP.prods.map(function(p){return p.name;})).length.toLocaleString()),h('span',{},'찾음 '+gs.length.toLocaleString()),
      t?h('span',{},'벤더피아에서 올린 일시 '+stkTime(t)):'');
    var rows=[];
    gs.slice(0,VPN.max).forEach(function(G){
      var k=G.name,op=VPN.all?!VPN.open[k]:!!VPN.open[k];
      var arr=h('button',{type:'button',class:'vpn-arr','aria-expanded':op?'true':'false','aria-label':op?'단품 줄 접기':'단품 줄 펼치기',on:{click:function(){if(VPN.open[k])delete VPN.open[k];else VPN.open[k]=1;draw();}}},op?'▾':'▸');
      var b=h('button',{type:'button'});vpnLabel(b,G.name,G.items.map(function(p){return p.code;}),false);
      if(onName===G.name)b.classList.add('on');
      b.addEventListener('click',function(){tw.querySelectorAll('.vpn-gl button.on').forEach(function(x){x.classList.remove('on');});b.classList.add('on');vpnShow(G);});
      var chips=h('div',{class:'vp-chips'});G.items.forEach(function(p){Array.prototype.slice.call(vpnChips(p).childNodes).forEach(function(c){chips.append(c);});});
      rows.push(h('tr',{class:'vpnh'+(op?' open':'')},
        h('td',{class:'vpn-m'},h('div',{class:'vpn-mw'},arr,h('div',{class:'vpn-gl'},b))),h('td',{class:'vpn-c'},chips),
        h('td',{class:'mono'},G.items.map(function(p){return p.code;}).join(', ')),h('td',{},uniq(G.items.map(function(p){return p.st;})).join(', ')),
        h('td',{class:'mono w'},G.items.map(function(p){return p.codes.join('+');}).join(', ')),h('td',{}),h('td',{})));
      if(op)G.items.forEach(function(p){p.codes.forEach(function(c){var e=vpnErp(c),one=vpnChips({codes:[c]});
        rows.push(h('tr',{class:'vpnd'},h('td',{class:'vpn-m'}),h('td',{class:'vpn-c'},one),h('td',{class:'mono'},p.code),h('td',{},p.st),h('td',{class:'mono'},c),
          h('td',{class:'mono'},e?e.code:''),h('td',{},e?h('span',{class:'chip'},e.status):'')));});});
    });
    tw.replaceChildren(h('table',{},h('thead',{},h('tr',{},VPN_COLS.map(function(c,i){return h('th',{class:i===0?'vpn-m':''},c);}))),h('tbody',{},rows)));
    more.replaceChildren(gs.length>VPN.max?h('button',{type:'button',class:'btn small',on:{click:function(){VPN.max+=100;draw();}}},'더 보기 ('+Math.min(VPN.max,gs.length)+' / '+gs.length.toLocaleString()+')'):'');
  }
  vpnDraw=draw;
  mainEl.replaceChildren(h('section',{class:'card'},
    h('div',{class:'stephead'},
      h('p',{class:'path'},'벤더피아 경로',['Master','상품관리'].map(function(p){return h('code',{},p);}),h('span',{},'화면: 상품목록조회')),
      h('h2',{},'벤더피아 상품명연결')),
    h('div',{class:'hint'},'상품명을 누르면 상세(연결된 단품 단추), 단품명을 누르면 단품 상세가 열립니다 — 벤더피아연동과 같습니다(보기만). ▸ 를 누르면 단품마다 줄이 펼쳐집니다. 영림원 품번 = 단품코드(11-14 결정) — 「영림원 품번」·「상태」는 이 폼 4 품목·5 자재 기록입니다.'),
    h('div',{class:'vpn-legend'},h('span',{class:'g'},'재고조회 목록에 있음'),h('span',{class:'r'},'조혼가구와 일치'),h('span',{class:'o'},'카탈로그(inghome)와 맞음'),h('span',{class:'b'},'서류관리 연결')),
    h('div',{class:'actions'},dl,msg),
    h('div',{class:'stkbar'},h('label',{class:'vpnq'},'찾기',qIn),h('label',{},'판매상태',stSel),allBtn),
    info,hbarFor(tw),tw,more));   /* v276 표 위 가로 스크롤 줄 */
  draw();vpLoad().then(draw);
}
/* ---------- v227 업체 링크 코드 뺌 (사장님 「업체링크,페이지 모두삭제」 · 분배 방 11-13 「남은 링크 관련 코드를 폼에서 뺍니다」) ----------
   v126~v222 의 발주서관리·발주서(조립업체 발주 링크)·업체별 링크 세 화면과, 폼이 열릴 때 링크 자료(erp_pobox·asmbox 내용·podocs·podocs_pub·pointok·poconfirm·poship·poin·podlv·prodconfirm·asmpo)를
   읽고 맞추던 코드(podSync·podBoxSync·podTokSync·podShipInSync·podFlowSync·asmConvSync·asmBoxSync·pcDlvSync·vlSync 등)를 모두 뺐다 — git 기록 v226(ea56004)에 있음. 저장 자료는 그대로.
   v228(11-14 사장님 「납품확인된건 두고 연결된 링크폼을 다 지우라고」) — 남았던 erp_asmbox 읽기·prodAsmOf(조립처는 생산 문서 asmVendor 만)·PODOCS·POSHIP·podFinal·링크 배송(flow) 갈래도 뺌.
   남긴 것 = 구매납품 카드(「발주수정」·「부분납품」, dlvOverBox·chooseBox·dlvState)가 쓰는 podNum·podBusy·partialGo. */
var podBusy={};   /* v228 링크 자료 변수(PODOCS·POSHIP·ASMBOX)·podFinal 뺌 */
function podNum(v){if(isEmpty(v))return '';var n=Number(v);return isFinite(n)&&String(v).trim()!==''?n.toLocaleString('ko-KR',{maximumFractionDigits:6}):String(v);}
function partialGo(r){   /* v159 「부분납품」: 이 구매납품만 대기로 넘기고(choose 지움·partial) 남은 발주는 열어 둠 — v227 배송기사 링크 잇기 뺌 */
  var no=purTrim(r.pono);
  if(!confirm(no+' 부분납품으로 넘기고 남은 발주를 계속 받습니다.'))return;
  db.collection('erp_purdelvs').doc(r.id).update({choose:'',partial:true}).then(function(){flash('부분납품으로 넘겼습니다. 남은 발주는 그대로 열려 있습니다.');},function(e){flash('넘기지 못했습니다. '+errText(e),true);});
}
/* ---------- v38 앞 단계 미등록 안내 ----------
   사장님 11-02: 「모든 입력 조혼가구 검색으로 상품을 찾았는데 영림원 이전단계 미등록으로 입력이 안될때 해당 상품을 등록하기 위한 절차를 안내하면서 이전절차를 등록할 수 있도록 유도해줘」
   상품검색(psBox)으로 고른 뒤, 그 입력에 필요한데 앞 단계(폼 기록)에 없는 것을 모아 한 상자에 보인다.
   폼 기록 기준: 완료 = 영림원에 있음 · 대기·진행중·수정대기 = 「등록 중」 · 오류만 있거나 없음 = 미등록.
   「○ 단계에서 등록하기」 = 그 단계로 가서 알 수 있는 값만 칸에 채운다(여럿이면 「등록할 목록」). 저장은 사람이 누른다.
   GUIDE = {from:돌아갈 단계, k:고른 상품, step:채울 단계, needs, applied} — 돌아가면 같은 상품으로 다시 고른다. */
var GUIDE=null;
var GUIDE_NUM='①②③④⑤⑥⑦⑧⑨';
function guideSt(recs){   /* 같은 것의 기록들 → 상태 */
  var a=(recs||[]).filter(function(r){return r.status!=='오류';});
  if(!a.length)return recs&&recs.length?'오류':'미등록';
  return a.some(function(r){return r.status==='완료';})?'등록됨':'등록 중';
}
function guideCanReg(n){return !!n.vals&&(n.st==='미등록'||n.st==='오류'||!!n.gap);}
function guideCls(col,ser){   /* 제품 소분류 = T + 상품색상(사장님 규칙). 영림원에서 불러온 이름은 「T리빙룸_T수납장_T올화이트」 꼴 → 이름이 같거나 「_T색상」으로 끝나는 제상품 분류.
                                  ser 를 주면(부속: T + 마감색상) 이름에 「T시리즈」도 들어 있는 것만(예 T반자재_T알렉스_T화이트) */
  var nm='T'+String(col||'').trim(),sr=ser?'T'+String(ser).trim():'';
  return {name:nm,recs:col?(data.classes||[]).filter(function(r){var n=String(r.name||'').trim();
    return r.kind==='제상품'&&(n===nm||n.slice(-(nm.length+1))==='_'+nm)&&(!sr||n.indexOf(sr)>=0);}):[]};
}
function guideClsPath(c){   /* 경로가 딱 하나일 때만 품목소분류 칸에 채운다 */
  var ok=c.recs.filter(function(r){return r.status!=='오류';}).map(clsPath).filter(function(v,i,a){return a.indexOf(v)===i;});
  return ok.length===1?ok[0]:'';
}
function guideProdNeeds(k){   /* 제품 품목이 없을 때: 소분류(3 분류) + 제품(4 품목) */
  var out=[],c=guideCls(k.criteria&&k.criteria[3]),cs=guideSt(c.recs);
  if(cs!=='등록됨')out.push({step:'classes',what:'소분류',name:c.name,st:cs,
    why:cs==='등록 중'?'5 품목대중소분류정의에 저장됨(영림원 등록 대기)':'제품 품목소분류(T + 상품색상)',
    vals:{kind:'제상품',name:c.name,use:true}});
  out.push({step:'items',what:'제품',name:'T'+String(k.code),st:'미등록',why:'품명 = T + 원장 단품명 그대로',
    vals:{name:'T'+String(k.code),asset:'제품',small:guideClsPath(c)}});
  return out;
}
function guidePartName(k,g){   /* 부속 품명 = T + 시리즈 + 부속명 + W x D + 마감색상(테스트제품4-부속표 규칙). 한 이름이 다른 이름을 품으면 짧은 쪽, 아니면 「·」 */
  var ns=g.names.filter(function(n){return !g.names.some(function(m){return m!==n&&n.indexOf(m)>=0;});});
  return ['T'+String(k.criteria&&k.criteria[0]||'').trim(),ns.join('·'),g.w+'x'+g.d,String(g.color||'').trim()].filter(Boolean).join(' ');
}
function guideBom(k,L){
  var needs=[],items=data.items||[];
  if(L.prod){var ps=guideSt([L.prod]);if(ps!=='등록됨')needs.push({step:'items',what:'제품',name:L.prod.name,st:ps,why:'모품목'});}
  else if(/^같은 품명/.test(L.prodWhy))needs.push({step:'items',what:'제품',name:'T'+k.code,st:'후보 여럿',why:L.prodWhy+' — 모품목을 직접 고르세요'});
  else{
    var oe=items.filter(function(it){return it.status==='오류'&&bomNorm(String(it.name||'').replace(/^\s*T/,'').replace(/^\s*\([^)]*\)\s*/,''))===bomNorm(String(k.code).replace(/^\s*\([^)]*\)\s*/,''));});
    needs=needs.concat(guideProdNeeds(k));if(oe.length)needs[needs.length-1].st='오류';
  }
  var stocks=[];
  L.groups.forEach(function(g){
    var nm=g.names.join('·')+' '+g.w+'×'+g.d;
    if(g.cands.length===1){var st=guideSt([g.cands[0]]);if(st!=='등록됨')needs.push({step:'items',what:'부속',name:g.cands[0].name,st:st,why:nm});}
    else if(g.cands.length>1)needs.push({step:'items',what:'부속',name:nm,st:'후보 여럿',why:g.why+' — 빨간 줄에서 직접 고르세요'});
    else if(!(g.w>0&&g.d>0))needs.push({step:'items',what:'부속',name:nm,st:'크기 없음',why:g.why+' — 빨간 줄에서 직접 고르세요'});
    else needs.push({step:'items',what:'부속',name:guidePartName(k,g),st:'미등록',why:'원장 부속 '+nm+' · 수량 '+g.qty,
      vals:{name:guidePartName(k,g),spec:g.w+'*'+g.d,asset:'반제품',small:guideClsPath(guideCls(g.color,k.criteria&&k.criteria[0]))}});
    var sk=String(g.stock||'').trim();if(sk&&sk!=='원장정보없음'&&stocks.indexOf(sk)<0)stocks.push(sk);
  });
  /* 공정: 하위 줄은 T조립으로 채운다 */
  var pst=guideSt((data.processes||[]).filter(function(r){return String(r.name||'').trim()==='T조립';}));
  if(pst!=='등록됨')needs.push({step:'flows',what:'공정',name:'T조립',st:pst,why:'하위 줄 공정',vals:{name:'T조립',memo:'',rows:[{proc:'T조립',isNew:true}]}});
  /* 원장: 부속 BOM(부속 → 원장)에 쓸 자재. 이 BOM 저장은 막지 않는다(later) */
  var sq=function(v){return String(v==null?'':v).replace(/\s+/g,'').toLowerCase();};
  stocks.forEach(function(sk){
    var st=guideSt((data.materials||[]).filter(function(r){var a=sq(r.name).replace(/^t/,'');return a&&(a===sq(sk)||a.indexOf(sq(sk))>=0);}));
    if(st!=='등록됨')needs.push({step:'materials',what:'원장',name:sk,st:st,later:1,why:'부속 BOM(부속 → 원장)에 씀',vals:{name:'T'+sk}});
  });
  /* v58 엣지필름: 엣지 부속이 있는데 5 자재에 필름이 하나도 없을 때. 이름은 원장 값 그대로, 번호·소분류는 사람이 */
  if(!edgeFilms().length){var eks=[];L.groups.forEach(function(g){var e=edgeInfo(g);if(e)e.kinds.forEach(function(x){if(eks.indexOf(x)<0)eks.push(x);});});
    eks.forEach(function(x){var nm='T엣지필름 '+x.replace(' · ',' ');needs.push({step:'materials',what:'엣지필름',name:nm,st:guideSt((data.materials||[]).filter(edgeNew)),later:1,why:'부속 BOM T엣지 줄에 씀 · 원장 두께·색상 '+x,vals:{name:nm,unit:'M'}});});}
  return needs;
}
function guideItem(k,nm){   /* 4 품목 품명 고르기: 이미 같은 품목이 있는지 · 품목소분류(3 분류)가 있는지 */
  var needs=[],pn=bomNorm(String(k.code).replace(/^\s*\([^)]*\)\s*/,''));
  var same=(data.items||[]).filter(function(it){return bomNorm(String(it.name||'').replace(/^\s*T/,'').replace(/^\s*\([^)]*\)\s*/,''))===pn;});
  var ss=guideSt(same);
  if(ss==='등록됨'||ss==='등록 중')needs.push({step:'items',what:'제품',name:same.filter(function(r){return r.status!=='오류';}).map(function(r){return r.name+(r.code?' ('+r.code+')':'');}).join(', '),st:ss==='등록됨'?'이미 있음':ss,why:'6 품목등록에 이미 있습니다 — 새로 저장하면 겹칩니다'});
  var c=guideCls(k.criteria&&k.criteria[3]),cs=guideSt(c.recs);
  if(cs!=='등록됨')needs.push({step:'classes',what:'소분류',name:c.name,st:cs,why:cs==='등록 중'?'5 품목대중소분류정의에 저장됨(영림원 등록 대기) — 품목소분류에서 고를 수 있습니다':'품목소분류(T + 상품색상)를 고르려면 5 품목대중소분류정의에 있어야 합니다',
    vals:{kind:'제상품',name:c.name,use:true}});
  return needs;
}
function eun(t){var c=String(t).charCodeAt(String(t).length-1);return c>=0xAC00&&c<=0xD7A3&&(c-0xAC00)%28===0?'는':'은';}   /* 받침 없으면 는(BOM·품목 = 은) */
var GUIDE_CHIP={'미등록':'오류','오류':'오류','공정 없음':'오류','공정 모름':'오류','등록 중':'진행중','후보 여럿':'진행중','크기 없음':'진행중','이미 있음':'완료'};
function guideDraw(box,ctx){
  var needs=ctx.needs,from=BYKEY[ctx.from];
  var reg=needs.filter(guideCanReg),now=reg.filter(function(n){return !n.later;});
  var hand=needs.filter(function(n){return n.st==='후보 여럿'||n.st==='크기 없음';});
  var block=ctx.from==='boms'?(now.some(function(n){return n.step==='items';})||hand.length):now.length;
  box.hidden=!needs.length;box.className='guide'+(block?' bad':'');
  if(!needs.length){box.replaceChildren();return;}
  var steps=[];reg.forEach(function(n){if(steps.indexOf(n.step)<0)steps.push(n.step);});
  steps.sort(function(a,b){return BYKEY[a].n-BYKEY[b].n;});
  var head=block?'앞 단계에 없는 것이 있어 이 '+from.title+' 입력이 막힙니다 — 아래 순서로 등록하세요.':
    (now.length?'저장은 할 수 있지만 앞 단계에 없는 것이 있습니다 — 영림원에 넣으려면 먼저 등록하세요.':
    (reg.length?'이 '+from.title+eun(from.title)+' 저장할 수 있습니다. 다음 단계에 필요한 것만 남았습니다.':'이 '+from.title+eun(from.title)+' 저장할 수 있습니다. 확인할 것:'));
  var order=steps.map(function(k,i){return GUIDE_NUM[i]+' '+BYKEY[k].n+' '+BYKEY[k].title+(needs.some(function(n){return n.step===k&&n.later&&guideCanReg(n);})&&ctx.from==='boms'?'(부속 BOM 용)':'');});
  if(now.length)order.push(GUIDE_NUM[steps.length]+' 이 '+from.title+' 다시 고르기(「돌아가기」를 누르면 저절로)');   /* 다음 단계용(원장)만 남았으면 안 붙임 */
  var line=function(n,btn){return h('li',{},h('span',{class:'chip '+(GUIDE_CHIP[n.st]||'대기')},n.st),h('span',{class:'nm'},n.what+' '+n.name),btn||'',n.why?h('small',{},n.why):'');};
  var groups=steps.map(function(k,i){
    var a=reg.filter(function(n){return n.step===k;}),S=BYKEY[k];
    var cnt={};a.forEach(function(n){cnt[n.what]=(cnt[n.what]||0)+1;});
    return h('div',{class:'gstep'},
      h('div',{class:'ghead'},h('span',{},GUIDE_NUM[i]+' '+S.n+' '+S.title+' — '+Object.keys(cnt).map(function(w){return w+' '+cnt[w];}).join(' · ')),
        h('button',{type:'button',class:'btn small primary',on:{click:function(){guideGo(ctx,k,a);}}},S.n+' '+S.title+'에서 등록하기'+(a.length>1?' ('+a.length+'개 한꺼번에 채움)':''))),
      h('ul',{},a.map(function(n){return line(n,a.length>1?h('button',{type:'button',class:'btn small',on:{click:function(){guideGo(ctx,k,[n]);}}},'이것만'):'');})));
  });
  var rest=needs.filter(function(n){return !guideCanReg(n);});
  box.replaceChildren(
    h('h4',{},head),
    order.length?h('p',{class:'order'},order.join(' → ')):'',
    h('div',{},groups),   /* replaceChildren 은 배열을 못 펼친다 */
    rest.length?h('div',{class:'gstep'},h('div',{class:'ghead'},h('span',{},'확인할 것 '+rest.length)),h('ul',{},rest.map(function(n){return line(n);}))):'');
}
function guideGo(ctx,step,needs){
  GUIDE={from:ctx.from,k:ctx.k,step:step,needs:needs,applied:false,pick:!!ctx.pick||needs.some(function(n){return n.pick;})};   /* v53 pick = 도착한 단계에서 같은 상품을 고른 채로(점검표 → 7·8단계) */
  go(step);
}
function guideBack(){if(GUIDE)go(GUIDE.from);}
function guideStep(s,say,fn,ip){
  var G=GUIDE;if(!G)return;
  if(s.key===G.from){
    GUIDE=null;   /* 「돌아가기」든 단계 줄이든 돌아오면 같은 상품으로 이어 간다 */
    var n=0;(function t(){   /* 원장·앞 단계 자료가 온 뒤 같은 상품으로 다시 고른다 */
      if(BYKEY[cur]!==s)return;
      if(PS.data&&data.items&&data.classes&&data.processes&&data.materials){
        if(ip)ip.open();fn(G.k);
        if(s.key==='items'){var c=guideClsPath(guideCls(G.k.criteria&&G.k.criteria[3]));if(c&&!form.values().small)form.fill({small:c},[]);}
        return;}
      if(PS.err)return;
      if(n++<200)setTimeout(t,150);
    })();
    psLoad();
    return;
  }
  var F=BYKEY[G.from],FL=(F.n?F.n+' ':'')+F.title;
  var back=h('div',{class:'guideback'},
    h('span',{},FL+' 「'+G.k.code+'」'),
    h('button',{type:'button',class:'btn small primary',on:{click:guideBack}},FL+'(으)로 돌아가기'),
    h('button',{type:'button',class:'btn small',on:{click:function(){GUIDE=null;back.remove();}}},'닫기'));
  form.el.parentNode.querySelector('.stephead').after(back);
  if(s.key!==G.step||G.applied)return;
  G.applied=true;
  if(G.pick&&fn){var m=0;(function t(){if(BYKEY[cur]!==s)return;
    if(PS.data&&data.items&&data.classes&&data.processes&&data.materials&&data.flows&&data.itemflows){fn(G.k);return;}   /* 9·10단계는 fn 이 나머지 자료를 기다린다 */
    if(PS.err)return;if(m++<200)setTimeout(t,150);})();psLoad();}
  if(G.needs.some(function(n){return n.pick;}))return;   /* v57 같은 상품을 고른 채로 — 채울 칸 없음 */
  if(G.needs.some(function(n){return n.gap;})){   /* v53 공정 없는 흐름: 새로 만들지 않고 목록의 그 줄 「공정 채우기」를 연다 */
    G.needs.forEach(function(n){if(n.fix)flowFixOpen(n.fix);});
    say(G.needs.some(function(n){return n.fix;})?'아래 목록에서 공정을 확인하고 「수정 저장」을 누르세요(자동 저장 안 함).':'위 「영림원에서 불러오기」를 다시 눌러 주세요 — 공정을 읽어야 고를 수 있습니다.');
    return;
  }
  var vs=G.needs.map(function(n){return n.vals;}).filter(Boolean);
  if(vs.length>1)showBulk(s,vs.map(function(v,i){return {line:i+1,vals:v};}),say,true);
  else if(vs.length){form.fill(vs[0],vs[0].rows||[]);say('안내로 칸을 채웠습니다. 빈 칸을 채우고 저장을 누르세요(자동 저장 안 함).');}
}
/* v369 사장님(11-28) 「4 페이지를 만들자」 — 질문(공용 ../shared/질문.js, 파이어스토어 erp_questions 질문 하나 = 문서 하나).
   메뉴를 열면 그 메뉴 질문만 main 위(#qna) · 머리 「답 없는 질문 N」 = 모든 대기 모음(다시 누르면 닫음). 자리 = '입력폼/<메뉴 키>' · '발주역입력/<파일 이름>', 자리이름 = 메뉴 박스 › 메뉴 이름(화면 글자). */
var qnaEl=document.getElementById('qna');   /* v553(12-12) 사장님 「답없는질문 질문트리 코드삭제하고 그곳에 위치시켜주세요」 — 머리 「답 없는 질문」·「질문 트리」 단추·모음·나무 지움(그 자리 = 「할일관리」 링크, html) */
function qnaName(k){var s=BYKEY[k]||{},m={staff:'담당자 관리',vperm:'거래처별 발주권한관리',ids:'아이디관리',vpnames:'벤더피아 상품명연결',vappr:'구매/발주 품의',bdreg:'구매자재 일괄등록',bdmix:MIX_SRC,pdm:'생산/구매발주납품관리',stocks:'물류 · [물류] 재고현황'};
  return m[k]||((s.n&&!s.page?s.n+'. ':'')+(s.title||k));}
function qnaTree(){var out=[];
  NAV_BOXES.forEach(function(b){b.items().forEach(function(k){var nm=qnaName(k);out.push({자리:'입력폼/'+k,자리이름:'입력폼 › '+(b.title===nm?nm:b.title+' › '+nm),감:function(){go(k);}});});});
  Array.prototype.forEach.call(document.querySelectorAll('#topnav a[href]'),function(a){var f=decodeURIComponent(a.getAttribute('href')).replace(/^.*\//,'').replace(/\.html$/,'');
    out.push({자리:'발주역입력/'+f,자리이름:'발주역입력 › '+a.textContent.trim(),감:function(){location.href=a.getAttribute('href');}});});
  return out;}
function qnaDraw(){if(!qnaEl||!window.질문)return;
  if(!cur){질문.놓기(qnaEl);return;}
  var t=qnaTree().filter(function(x){return x.자리==='입력폼/'+cur;})[0];질문.달기(qnaEl,'입력폼/'+cur,t?t.자리이름:'입력폼 › '+qnaName(cur));}
function qnaReady(){qnaDraw();}
window.qnaReady=qnaReady;   /* 로그인 길(connectDb)은 이 묶음 밖 */
function renderStep(){
  wSync();   /* v225 메뉴별 읽기 */
  document.body.setAttribute('data-step',cur);   /* v208 지금 단계 = 모양(CSS)만 가르는 표지 */
  qnaDraw();   /* v369 질문 */
  if(!cur){erpClear();staffDraw=null;form=null;mainEl.replaceChildren();return;}   /* v256 펼친 메뉴 없음 = 메뉴만 */
  if(cur==='staff'){renderStaff();return;}   /* v115 */
  if(cur==='vperm'){renderVperm();return;}if(cur==='ids'){renderIds();return;}   /* v255 관리자 메뉴 */
  if(!ME){erpWait();return;}
  if(!canMenu(menuOf(cur),'r')){renderNoPerm();return;}
  if(cur==='vappr'){renderVappr();return;}   /* v266 */
  if(cur==='samei'){erpClear();staffDraw=null;mainEl.replaceChildren(h('section',{class:'card'},window.동일품.판({db:db,누가:pdmWho,품목:sameiItems,거래처품목:stmtItemCodes})));return;}   /* v506 */
  if(cur==='stocks'){renderStock();return;}   /* v102 */
  if(cur==='vpnames'){renderVpNames();return;}   /* v263 */
  if(cur==='bdreg'){renderBdReg();return;}   /* v281 구매자재 일괄등록 */
  if(cur==='bdmix'){renderMix();return;}   /* v314 구매+가공품목 */
  if(cur==='pdm'){renderPdm();return;}   /* v230 */
  if(cur==='pgb'){renderPgb();return;}   /* v382 */
  var s=BYKEY[cur];bulk=null;wipDraw=null;iwInDraw=null;yinDraw=null;YG.iw.draw=null;YG.im.draw=null;
  form=buildForm(s);
  if(s.key==='pomods'&&POMOD_PRE){var pp=POMOD_PRE;POMOD_PRE=null;POMOD_CTX=pp.ctx;setTimeout(function(){if(BYKEY[cur]===s)form.fill(pp.vals,pp.rows);},0);}   /* v157 「발주수정」으로 연 때 채움 */
  form.el.addEventListener('submit',function(e){e.preventDefault();save(s);});
  /* v46 BOM: 엑셀·구글시트에서 여러 줄(탭)을 복사해 입력 칸에 붙이면 양식 올리기와 같은 길(takeSheet) — 모품목마다 한 건으로 나뉜다 */
  if(s.key==='boms'||s.key==='setitems')form.el.addEventListener('paste',function(e){   /* v235 세트구성품등록도 — 머리줄 없이 자료 줄만(양식 열 차례) */
    var txt=(e.clipboardData||window.clipboardData).getData('text/plain')||'';
    if(txt.indexOf('\t')<0||(s.key==='boms'&&!/\n\s*\S/.test(txt.replace(/\s+$/,''))))return;   /* 한 줄·한 칸은 보통 붙여넣기 */
    e.preventDefault();
    loadXlsx().then(function(X){takeSheet(X,s,parseTsv(txt.replace(/\s+$/,'')),say);},function(){say(XLSX_FAIL,true);});
  });
  var bsync=function(){if(bulk&&bulk.cur){bulk.cur.vals=form.values();bulkDraw();}};form.el.addEventListener('input',bsync);form.el.addEventListener('change',bsync);
  var nk=s.needs.map(function(k){return BYKEY[k].shownIn||k;}).filter(function(k,i,a){return k!==s.key&&a.indexOf(k)===i;});   /* v20: 숨은 단계(공정)는 보이는 단계로 */
  var needs=nk.length?h('p',{class:'needs'},'먼저 필요한 단계',nk.map(function(k){return h('button',{type:'button',on:{click:function(){go(k);}}},(BYKEY[k].page?'':BYKEY[k].n+'. ')+BYKEY[k].title);})):null;
  listBox=h('div',{class:'list'});
  listBox2=s.alsoList?h('div',{class:'list'}):null;   /* v20: 공정·공정흐름 화면 아래 「저장한 공정」 */
  var xlMsg=h('span',{class:'msg','aria-live':'polite'});
  var say=function(t,bad){xlMsg.textContent=t;xlMsg.className='msg'+(bad?' bad':'');};
  var fileIn=h('input',{type:'file',accept:'.xlsx,.xls,.csv',hidden:true,on:{change:function(){
    var file=fileIn.files[0];fileIn.value='';if(file)uploadSheet(s,file,say);}}});
  /* 구글 스프레드시트 — 받기는 누를 때 새 시트를 만들어 열고(v113 openGsTemplate), 올리기는 붙여 넣은 시트 링크를 CSV 로 읽는다(v8) */
  var gsIn=h('input',{type:'url',placeholder:'구글시트 링크를 붙여 넣으세요',autocomplete:'off',on:{keydown:function(e){if(e.key==='Enter'){e.preventDefault();gsGo();}}}});
  var gsGo=function(){var u=gsIn.value.trim();if(u)uploadGsheet(s,u,say);else gsIn.focus();};
  var gsRow=h('div',{class:'gsrow',hidden:true},gsIn,h('button',{type:'button',class:'btn',on:{click:gsGo}},'읽기'));
  /* 단추 둘 (v10) — 누르면 엑셀 / 구글 스프레드시트 를 고른다. 고른 뒤 동작은 v2(엑셀)·v8(구글시트) 그대로 */
  var xlBar=h('div',{class:'actions'},
    pick(ico('download'),'양식 다운로드',[
      ['엑셀',function(){downloadTemplate(s,say);}],
      ['구글 스프레드시트',function(){openGsTemplate(s,say);}]]),
    pick(ico('fileup'),'일괄 업로드',[
      ['엑셀',function(){fileIn.click();}],
      ['구글 스프레드시트',function(){gsRow.hidden=false;gsIn.focus();}]]),
    fileIn);
  if(s.key==='vendors'){
    var certIn=h('input',{type:'file',accept:'application/pdf,.pdf,image/*,.heic,.heif',hidden:true,on:{change:function(){
      var file=certIn.files[0];certIn.value='';if(file)uploadCert(s,file,say);}}});
    xlBar.append(h('button',{type:'button',class:'btn cert',on:{click:function(){certIn.click();}}},ico('scan'),'사업자등록증 업로드'),certIn);
  }
  var imp=impBox(s);   /* v23 영림원에서 불러오기 */
  var bomFn=s.key==='boms'?bomPickFn():null;
  var ifFn=s.key==='itemflows'?ifPickFn():null;   /* v48 */
  var iwFn=null;   /* v55 고르기 → v330 영림원 꼴 표(iwGridBox) */
  var imFn=null;   /* v57 고르기 → v330 영림원 꼴 표(imGridBox) */
  var wpFn=s.key==='materials'?wipPickFn():null;   /* v65 */
  var cnFn=s.key==='contracts'?conPickFn():null;   /* v66 */
  var inFn=s.key==='impins'?impPickFn():s.key==='imppays'||s.key==='impinvs'?impChainFn(s.key):s.key==='impbls'?impLinkFn(form):null;   /* v74 · v95 */
  var pdFn=s.key==='purdelvs'?purdPickFn():s.key==='purcalcs'?purcPickFn():s.key==='purapprs'||s.key==='purords'?purLinkFn(s.key):null;   /* v80 · v121 */
  var prFn=s.key==='prods'?prodPickFn():null,pnFn=s.key==='proddlvs'?prodRunFn():null;   /* v81 */
  if(s.key==='purchases'||s.key==='purreqs'){var puDay=form.field('reqdate'),puReset=form.reset;puDay.set(conToday());form.reset=function(){puReset();puDay.set(conToday());};}   /* v80 요청일 처음 값 오늘 */
  ifRefresh=prFn?prFn.refresh:pnFn?pnFn.refresh:pdFn?pdFn.refresh:inFn?inFn.refresh:cnFn?cnFn.refresh:ifFn?ifFn.refresh:iwFn?iwFn.refresh:imFn?imFn.refresh:bomFn?bomFn.refresh:wpFn?wpFn.refresh:null;
  if(ifFn){var ifCode=form.field('code');ifCode.el.addEventListener('change',function(){var it=ifItem(ifCode.get());if(it)form.fill({name:it.name||'',spec:it.spec||''},[]);});}   /* 사람이 품번을 고를 때만(fill 은 input 만 보냄) */
  if(s.key==='itemmats'){var imCode=form.field('code');imCode.el.addEventListener('change',function(){var v={code:imCode.get()};imFill(v);form.fill({name:v.name||'',spec:v.spec||'',bomRev:v.bomRev,flow:v.flow||''},[]);});}   /* 사람이 고를 때만 */
  if(iwFn){var iwCode=form.field('code'),iwProc=form.field('proc');   /* 사람이 고를 때만 */
    iwCode.el.addEventListener('change',function(){var it=ifItem(iwCode.get());if(it)form.fill({name:it.name||'',spec:it.spec||''},[]);});
    iwProc.el.addEventListener('change',function(){var v={code:iwCode.get(),proc:iwProc.get()};iwFill(v);if(!isEmpty(v.seq))form.fill({seq:v.seq},[]);});}
  if(s.key==='purprices'){var puCode=form.field('code');var puRo=function(){var m=!!purPlate(puCode.get());['name','spec','unit'].forEach(function(k){var i=form.field(k).el.querySelector('input');if(i){i.readOnly=m;i.tabIndex=m?-1:0;}});};   /* v117 목록 밖 품번 = 품명·규격·단위를 직접 */
    puCode.el.addEventListener('change',function(){var v={code:puCode.get()};purFill(v);puRo();if(purPlate(v.code)||!isEmpty(v.code))form.fill({name:v.name,spec:v.spec,unit:v.unit},[]);});puCode.el.addEventListener('input',puRo);}   /* v78 */
  var impBtn=h('button',{type:'button',class:'btn imp','aria-expanded':'false',on:{click:function(){imp.hidden=!imp.hidden;impBtn.setAttribute('aria-expanded',String(!imp.hidden));}}},ico('import'),'영림원에서 불러오기');
  var noBar=(s.noForm&&!s.xlCols)||s.noXl,xlQ=h('div',{class:'bulklist',style:'flex-basis:100%'});   /* v91 앞 문서를 고르는 메뉴: 양식 줄을 건별 단추로 */
  var impBar=IMPORT_BTN[s.key]&&noBar?h('div',{class:'actions'},impBtn,imp):null;   /* v85 양식 단추 줄이 없는 메뉴는 불러오기만 한 줄 */
  xlBar.append(IMPORT_BTN[s.key]&&!impBar?impBtn:'',gsRow,xlMsg,IMPORT_BTN[s.key]&&!impBar?imp:'',xlQ);
  if(s.key==='setitems'){var vpFn=vpBoxFn(s,say);tmpChip(form.field('pcode'));   /* v235 벤더피아에서 불러오기 · 임시 = 세트품번 규칙 */
    var vpBtn=h('button',{type:'button',class:'btn imp',on:{click:function(){vpFn.toggle();vpBtn.setAttribute('aria-expanded',String(!vpFn.box.hidden));}}},ico('import'),'벤더피아에서 불러오기');
    impBtn.after(vpBtn);xlQ.before(vpFn.box);vpLoad();}
  xlPick=s.xlCols?{fn:inFn||pdFn||prFn||pnFn,box:xlQ}:null;
  sheetDraw=null;
  if(SHEET_STEPS[s.key]){   /* v35 완료 품목 셀 표 */
    var sb=sheetBox(s);
    var sheetBtn=h('button',{type:'button',class:'btn imp','aria-expanded':String(SHEET.open),on:{click:function(){SHEET.open=sb.hidden;sb.hidden=!SHEET.open;sheetBtn.setAttribute('aria-expanded',String(SHEET.open));if(SHEET.open&&sheetDraw)sheetDraw();}}},ico('sheet'),'완료 품목 불러오기');
    impBtn.after(sheetBtn);xlBar.append(sb);
  }
  mainEl.replaceChildren(
    h('section',{class:'card'},
      h('div',{class:'stephead'},
        h('p',{class:'path'},'ERP 경로',s.path.map(function(p,i){return h('code',{},p);}),h('span',{},'화면: '+s.screen)),
        s.page?h('div',{class:'wcpicks',role:'group','aria-label':PAGE_NAMES[s.page]},STEPS.filter(function(x){return x.page===s.page&&!x.hidden&&canMenu(menuOf(x.key),'r');}).map(function(x){var on=x===s;   /* v75 페이지 안 전환 · v121 볼 수 있는 화면만 */
          return h('button',{type:'button',class:'btn small wcpick'+(on?' primary':''),'aria-pressed':on?'true':'false',on:{click:function(){if(!on)go(x.key);}}},x.title);})):'',
        h('h2',{},(s.page?'':s.n+'. ')+s.title),
        s.lead?h('p',{class:'lead'},s.lead):'',   /* v115 사장님이 넣으라고 하신 한 줄만(v101 예외) */
        needs),
      noBar?(impBar||''):xlBar,
      bomFn||ifFn||iwFn||imFn||wpFn?psBox(bomFn||ifFn||iwFn||imFn||wpFn):'',
      cnFn?cnFn.box:'',
      inFn?inFn.box:'',
      pdFn?pdFn.box:'',
      prFn?prFn.box:'',
      pnFn?pnFn.box:'',
      bomFn?bomFn.edge.box:'',
      bomFn?bomFn.swap.box:'',   /* v97 엣지필름 바꾸기 */   /* v32 모품목 고르기 = 조혼가구 상품검색 → 부속 줄 채우기 · v48 제품 고르기 → 줄마다 흐름 */
      s.key==='itemwcs'?iwGridBox():'',
      s.noForm||s.key==='itemwcs'?'':form.el,
      s.key==='itemmats'?imGridBox(form):''),   /* v330 */
    s.key==='materials'?wipInBox():s.key==='itemwcs'?iwInBox():yinBox(s.key),   /* v331 */   /* v328 영림원품목등록 재공품 받기 · v329 워크센터 받기 */
    listBox,listBox2||'');   /* v24: 「저장한 공정」 목록이 없는 단계에서 「null」 글자가 찍히던 것 */
  var ip=s.key==='items'?itemPicker():null;   /* v33 품명 = 조혼가구 상품검색 */
  if(cnFn)cnFn.refresh();
  if(inFn)inFn.refresh();
  if(pdFn)pdFn.refresh();
  if(prFn)prFn.refresh();
  if(pnFn)pnFn.refresh();
  guideStep(s,say,bomFn||ifFn||iwFn||imFn||wpFn||(ip&&ip.fn),ip);   /* v38 미등록 안내: 등록할 단계면 칸 채움·돌아가기 줄, 돌아온 단계면 다시 고르기 */
  if(sheetDraw)sheetDraw();
  renderList();
}
/* ---------- 엑셀 양식 받기 · 올리기 (SheetJS, 브라우저 안에서만. 누를 때 불러온다) ----------
   양식 열 = 단계의 머리 칸 + 행 칸, 열 이름 = 화면 칸 이름. 행이 있는 단계는 엑셀 한 줄이 행 하나다. */
var XLSX_URL='https://cdn.sheetjs.com/xlsx-0.20.3/package/dist/xlsx.full.min.js',xlsxP=null;
function loadXlsx(){
  if(window.XLSX)return Promise.resolve(window.XLSX);
  if(!xlsxP)xlsxP=new Promise(function(ok,no){
    var sc=h('script',{src:XLSX_URL});
    sc.onload=function(){ok(window.XLSX);};sc.onerror=function(){xlsxP=null;sc.remove();no(new Error('xlsx'));};
    document.head.append(sc);
  });
  return xlsxP;
}
var XLSX_FAIL='엑셀 도구를 불러오지 못했습니다. 인터넷 연결을 확인해 주세요.';
function xlF(step,k,o){return Object.assign({},step.fields.concat(step.rowFields||[]).filter(function(f){return f.k===k;})[0],o||{});}   /* v91 앞 문서를 고르는 메뉴의 양식 칸 — 폼 칸 그대로 */
function sheetCols(s){
  if(s.xlCols)return s.xlCols(s);
  /* v19 공정흐름유형: 한 줄 = 흐름 하나. 공정1~공정10 열에 공정을 순서대로 적는다(공정순서 등은 폼이 채우니 열 없음) */
  if(s.flowCols){
    var pf=s.rowFields.filter(function(f){return f.k==='proc';})[0],a=[];
    for(var i=1;i<=FLOW_N;i++)a.push(Object.assign({},pf,{label:'공정'+i,req:0,flowPos:i-1,dl:null,type:'text',strictNew:0,newLab:null,   /* v22: 수식 칸(이름에서 나눔) — 드롭다운·별표 없음 */
      hint:'수식 칸 — 공정흐름유형 이름을 「-」로 나눠 저절로 채웁니다. 직접 적지 마세요(올릴 때는 이름 기준으로 읽습니다). 빨간 칸 = 저장된 공정 목록에 없는 이름 — 올리면 막힙니다. 새 공정은 입력폼의 「새 공정 추가」로 넣습니다. 공정 이름에는 「-」를 쓸 수 없습니다.'+(i===1?' 공정순서·후속공정순서·최종공정여부는 폼이 채웁니다.':'')}));   /* 목록 출처는 colNote 가 DL_SRC 로 적으니 hint 에 되풀이하지 않는다 */
    return s.fields.concat(a);
  }
  var all=s.fields.filter(function(f){return !f.ro;}).concat((s.rowFields||[]).filter(function(f){return !f.auto;}));   /* v74 폼이 채우는 칸(수입BL 품명·규격·단위)은 양식 열 없음 */
  /* v42 자재: 맨 오른쪽에 대분류·중분류·소분류 세 열(이어지는 드롭다운, 자재소분류 칸은 수식으로 채움 — cls3Book). 올릴 때 자재소분류가 비었으면 세 열로 경로를 만든다(takeSheet) */
  all.filter(function(f){return f.cls3;}).forEach(function(f){
    ['대분류','중분류','소분류'].forEach(function(l,i){all.push({k:'_cls3',label:l,type:'text',cls3Of:f,cls3Pos:i,
      hint:[f.label+'을(를) 대·중·소로 나눠 고르는 칸입니다. 대분류를 고르면 중분류 드롭다운에 그 아래 것만, 중분류를 고르면 소분류에 그 아래 것만 나옵니다. 셋을 고르면 '+f.label+' 칸(수식)이 영림원 경로로 저절로 채워집니다. 이름은 짧은 이름(예: T보드 / T엘피엠 / T201양면). 목록은 양식을 받을 때 5단계 품목대중소분류정의에 저장된 '+f.clsKind+' 분류(오류 건 뺌). 드롭다운·수식은 2~'+(CLS3_ROWS+1)+'행.',
        '대분류를 먼저 고르면 그 아래 중분류만 나옵니다.','중분류를 먼저 고르면 그 아래 소분류만 나옵니다. 셋을 고르면 '+f.label+'이(가) 저절로 채워집니다.'][i]});});
  });
  return all;
}
/* 여럿 고르는 칸(거래처종류)은 엑셀에서 「거래처종류1」~「거래처종류4」 네 열로 나눈다(v9). 올리면 네 열 값을 모두 합친다. */
var MULTI_N=4;
function multiLabs(f){var a=[];for(var i=1;i<=MULTI_N;i++)a.push(f.label+i);return a;}
/* v47 영림원 BOM등록업로드(500302) 「양식다운로드」 실제 양식(RptWPDBOMMulti.xlsx, 11-03 받아 확인) — 시트 BOM일괄업로드 · 1행 영어 칸 코드(영림원이 이것으로 열을 찾음)
   · 2행 한글 칸 이름 · 3행부터 자료 · 37열. [코드, 한글, 폼 칸 키]. 폼 칸이 없는 열은 영림원 칸(올려도 폼은 안 읽음). 하위유무 칸은 영림원 양식에 없다.
   맨 끝 FormGrain(결방향 있음)은 폼 전용 — 영림원은 끝에 붙은 모르는 열을 그냥 둔다(11-03 데이터가져오기 38줄 그대로 확인). */
var ACE_BOM=[['IDX_NO','순번'],['ItemName','모품목명','pname'],['ItemNo','모품목번호','pcode'],['ItemSpec','모품목규격','pspec'],['ItemBomRevName','모품목BOM차수','pver'],
  ['ItemUnitName','모품목단위'],['ProcName','공정','proc'],['UserSeq','표시순서','order'],['SubItemName','하위품명','cname'],['SubItemNo','하위품번','ccode'],['SubItemSpec','하위규격','cspec'],
  ['SubItemBomRevName','하위BOM차수','cver'],['SubUnitName','투입단위','inunit'],['NeedQtyNumerator','소요량(분자)','qn'],['NeedQtyDenominator','소요량(분모)','qd'],
  ['IsBOMOnly','BOM조회용'],['IsIncludeProcMat','하위공정소요자재포함'],['InLossRate','사내Loss율'],['OutLossRate','사외Loss율'],['FrApplyDate','적용시작일'],['ToApplyDate','적용종료일'],
  ['Location','조립위치'],['Remark','비고'],['Remark1','비고1'],['Remark2','비고2'],['Remark3','비고3'],['Remark4','비고4'],['Remark5','비고5'],['Remark6','비고6'],['Remark7','비고7'],
  ['Remark8','비고8'],['Remark9','비고9'],['Remark10','비고10'],['StkUnitName','기준단위'],['AssetName','품목자산분류'],['GoodSeq','제품코드'],['GoodBomRev','제품BOM차수'],
  ['FormGrain','결방향 있음','grain']];
var ACE_SHEET='BOM일괄업로드',ACE_TEXT=['pver','cver'];   /* 차수 열은 글자(00 이 0 이 되지 않게) */
function aceCols(s){
  var all=s.fields.concat(s.rowFields);
  return ACE_BOM.map(function(a){
    var f=a[2]?all.filter(function(x){return x.k===a[2];})[0]:null;
    return {f:f||{k:'_ace',label:a[1],type:'text',aceOnly:1,hint:a[0]==='IDX_NO'?'영림원 데이터가져오기 정렬 기준 — 1부터 차례로 적습니다(비워도 폼은 받습니다).':'영림원 칸 — 폼에는 없어 올려도 읽지 않습니다. 비워 두면 영림원이 기본값을 씁니다.'},code:a[0],lab:a[1]};
  });
}
/* v113: 양식 만들기(tplBuild)와 받기를 나눴다 — 구글시트 양식(gsMake)도 같은 파일을 쓴다 */
function downloadTemplate(s,say){
  loadXlsx().then(function(X){
    var t=tplBuild(X,s);
    saveFile(new Blob([t.bytes],{type:'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'}),t.name+'.xlsx');
    say(t.msg);
  }).catch(function(){say(XLSX_FAIL,true);});
}
function tplBuild(X,s){
    var cols=[],ace=s.key==='boms';
    /* 필수 칸은 화면과 같이 이름 뒤에 * 를 붙인다(req·reqIf). 올릴 때 normHead 가 * 를 떼고 맞춘다.
       여럿 고르는 칸은 첫 열(거래처종류1)에만 * — 네 열 중 하나 이상이면 채워진 것이다. */
    if(ace)cols=aceCols(s);   /* v47 BOM = 영림원 양식 그대로(머리 두 줄) */
    else sheetCols(s).forEach(function(f){
      if(f.type==='multi')multiLabs(f).forEach(function(l,i){cols.push({f:f,mi:i,lab:l+(i===0&&(f.req||f.reqIf)?'*':'')});});
      else cols.push({f:f,lab:f.label+(f.req||(f.reqIf&&!f.noTplStar)?'*':'')});   /* noTplStar: 조건부 필수라 머리엔 * 없음(v12 사업자번호) */
    });
    var labs=cols.map(function(c){return c.lab;});
    var ws=X.utils.aoa_to_sheet(ace?[cols.map(function(c){return c.code;}),labs]:[labs]),r0=ace?2:1;   /* r0 = 자료가 시작하는 줄(0부터) */
    /* v18: 머리 칸마다 설명 메모(마우스를 올리면 보임). 셀 메모라 표 값이 아니어서 올리기(takeSheet)는 그대로 읽는다. */
    var notes={};
    cols.forEach(function(cc,c){var t=colNote(cc.f,cc.mi);notes[c]=t;var a=ws[X.utils.encode_cell({r:0,c:c})];a.c=[{a:'설명',t:t}];a.c.hidden=true;});
    ws['!cols']=labs.map(function(t,c){return {wch:Math.max(12,t.length*2+4,ace?cols[c].code.length+2:0)};});
    var txc=[];   /* v47 차수 열: 2행 머리 칸을 글자 서식(@)으로 두어 서식을 만들고, 그 서식을 열 전체에 건다(aceTextCols) — 빈 칸을 만들면 영림원이 줄로 읽을 수 있다 */
    if(ace)cols.forEach(function(cc,c){if(ACE_TEXT.indexOf(cc.f.k)<0)return;txc.push(c);ws[X.utils.encode_cell({r:1,c:c})].z='@';});
    var wb=X.utils.book_new();X.utils.book_append_sheet(wb,ws,ace?ACE_SHEET:s.title);
    /* 목록에서 고르는 칸(v6)은 엑셀에서도 드롭다운(데이터 유효성 검사)으로 고른다.
       목록 값은 숨긴 시트 「목록」에 열마다 적고, 양식 칸이 그 범위를 가리킨다(값에 쉼표가 있어도 된다). */
    var dv=[],lists=[];
    cols.forEach(function(cc,c){
      var f=cc.f,l=pickList(f);if(!l||!l.length)return;
      lists.push(l);
      dv.push({col:X.utils.encode_col(c),src:X.utils.encode_col(lists.length-1),n:l.length,strict:false,f:f,   /* v117 모든 드롭다운 목록 밖 입력 허용 */sqref:r0>1?X.utils.encode_col(c)+(r0+1)+':'+X.utils.encode_col(c)+VMAX:null});
    });
    var c3i=cols.map(function(c){return c.f.cls3Pos;}).indexOf(0),c3ws=c3i>=0?cls3Book(X,s,ws,cols,c3i,lists,dv):null;   /* v42 자재 대·중·소 */
    if(dv.length){
      var rows=[];lists.forEach(function(l,c){l.forEach(function(v,r){(rows[r]=rows[r]||[])[c]=v;});});
      X.utils.book_append_sheet(wb,X.utils.aoa_to_sheet(rows),'목록');
      wb.Workbook={Sheets:[{Hidden:0},{Hidden:1}]};
      if(c3ws){X.utils.book_append_sheet(wb,c3ws,'고르기');wb.Workbook.Sheets.push({Hidden:1});}
    }
    /* v22 공정·공정흐름: 공정1~10 = 이름(A열)을 「-」로 나눈 n번째 조각(수식, FLOW_ROWS 줄). TEXTSPLIT 없는 옛 엑셀·구글시트에서도 되는 SUBSTITUTE/MID 꼴.
       목록(숨긴 시트 A열) = 저장된 공정. 목록에 없는 조각은 조건부 서식으로 빨갛게(addFlowFormat). */
    var flowFmt=null;
    if(s.flowCols){
      var nm=cols.map(function(c){return c.f.k;}).indexOf('name'),A=X.utils.encode_col(nm),pc=[];
      cols.forEach(function(cc,c){if(cc.f.flowPos!=null)pc.push(c);});
      for(var r=1;r<=FLOW_ROWS;r++)pc.forEach(function(c){var n=cols[c].f.flowPos;
        ws[X.utils.encode_cell({r:r,c:c})]={t:'s',v:'',f:'IF($'+A+(r+1)+'="","",TRIM(MID(SUBSTITUTE($'+A+(r+1)+',"-",REPT(" ",200)),'+(n*200+1)+',200)))'};});
      ws['!ref']=X.utils.encode_range({s:{r:0,c:0},e:{r:FLOW_ROWS,c:cols.length-1}});
      var pl=LISTS['dl-procs']||[];
      X.utils.book_append_sheet(wb,X.utils.aoa_to_sheet(pl.length?pl.map(function(v){return [v];}):[['']]),'목록');
      wb.Workbook={Sheets:[{Hidden:0},{Hidden:1}]};
      flowFmt={sq:X.utils.encode_col(pc[0])+'2:'+X.utils.encode_col(pc[pc.length-1])+(FLOW_ROWS+1),c0:X.utils.encode_col(pc[0])};
    }
    var bytes=X.write(wb,{bookType:'xlsx',type:'array'});
    if(dv.length)bytes=addValidation(X,bytes,dv);
    if(flowFmt)bytes=addFlowFormat(X,bytes,flowFmt);
    bytes=sizeNotes(X,bytes,notes);
    if(txc.length)bytes=aceTextCols(X,bytes,txc);
    if(c3ws)bytes=X.CFB.write(X.CFB.read(new Uint8Array(bytes),{type:'array'}),{type:'array',fileType:'zip',compression:true});   /* v42 대·중·소 수식이 많아 압축(1.5MB → 작게) */
    /* 머리에 * 없는 조건부 필수 칸(noTplStar)은 받을 때 안내 문구로 알린다(v12) */
    return {bytes:bytes,name:'외주입력_'+s.n+'_'+s.title+'_양식',
      msg:sheetCols(s).filter(function(f){return f.noTplStar;}).map(function(f){return f.hint?f.label+': '+f.hint:'';}).join(' ')};
}
/* v42 자재 대·중·소 이어지는 드롭다운(엑셀·구글시트 둘 다 되는 옛 함수만 — INDEX·MATCH·COUNTIF, 동적 배열·INDIRECT 이름 없음).
   「목록」 시트 열 더함: 대분류 목록 · 표1(대분류, 중분류 — 대분류끼리 붙음) · 표2(대|중, 소분류) · 표3(대|중|소, 경로).
   숨긴 시트 「고르기」 = 양식 줄마다 그 줄의 중분류 후보(앞 Km 칸)·소분류 후보(뒤 Ks 칸)를 수식으로. 중·소 칸 드롭다운은 줄마다 「고르기」 그 줄을 가리킨다(줄마다 dataValidation 하나 — 구글 변환에서도 그대로 되게).
   자재소분류 칸 = 표3 에서 세 칸으로 찾은 경로(수식). 목록이 비면(자재 분류 0건) 세 열은 드롭다운 없이 둔다. */
var CLS3_ROWS=200;
function cls3Book(X,s,ws,cols,c0,lists,dv){
  var f=cols[c0].f.cls3Of,R=cls3Rows(f.clsKind);if(!R.length)return null;
  var E=X.utils.encode_col,J=E(cols.map(function(c){return c.f;}).indexOf(f)),B=E(c0),M=E(c0+1),S=E(c0+2),Q="'"+s.title+"'!",N=CLS3_ROWS+1;
  var col=function(a){lists.push(a);var c=E(lists.length-1);return "'목록'!$"+c+'$1:$'+c+'$'+a.length;};
  var bs=uniq(R.map(function(r){return r.b;})),t1=uniq(R.map(function(r){return r.b+'|'+r.m;})).map(function(k){return R.filter(function(r){return r.b+'|'+r.m===k;})[0];});
  lists.push(bs);dv.push({col:B,src:E(lists.length-1),n:bs.length,strict:false,f:cols[c0].f,sqref:B+'2:'+B+N});
  var T1b=col(t1.map(function(r){return r.b;})),T1m=col(t1.map(function(r){return r.m;})),
      T2k=col(R.map(function(r){return r.b+'|'+r.m;})),T2s=col(R.map(function(r){return r.s;})),
      T3k=col(R.map(function(r){return r.b+'|'+r.m+'|'+r.s;})),T3p=col(R.map(function(r){return clsName(r.path);}));   /* 경로 대신 영림원 소분류 이름 */
  var most=function(keys){var n={},mx=0;keys.forEach(function(k){n[k]=(n[k]||0)+1;mx=Math.max(mx,n[k]);});return mx;};
  var Km=most(t1.map(function(r){return r.b;})),Ks=most(R.map(function(r){return r.b+'|'+r.m;}));
  var hs={};
  for(var r=2;r<=N;r++){
    var b=Q+'$'+B+r,bm=b+'&"|"&'+Q+'$'+M+r;
    for(var k=1;k<=Km;k++)hs[X.utils.encode_cell({r:r-1,c:k-1})]={t:'s',v:'',f:'IF('+b+'="","",IF(COUNTIF('+T1b+','+b+')<'+k+',"",INDEX('+T1m+',MATCH('+b+','+T1b+',0)+'+(k-1)+')))'};
    for(k=1;k<=Ks;k++)hs[X.utils.encode_cell({r:r-1,c:Km+k-1})]={t:'s',v:'',f:'IF('+Q+'$'+M+r+'="","",IF(COUNTIF('+T2k+','+bm+')<'+k+',"",INDEX('+T2s+',MATCH('+bm+','+T2k+',0)+'+(k-1)+')))'};
    ws[J+r]={t:'s',v:'',f:'IF($'+S+r+'="","",IFERROR(INDEX('+T3p+',MATCH($'+B+r+'&"|"&$'+M+r+'&"|"&$'+S+r+','+T3k+',0)),""))'};
    dv.push({sqref:M+r,formula:"'고르기'!$A$"+r+':$'+E(Km-1)+'$'+r,strict:false,f:{label:'중분류'}});
    dv.push({sqref:S+r,formula:"'고르기'!$"+E(Km)+'$'+r+':$'+E(Km+Ks-1)+'$'+r,strict:false,f:{label:'소분류'}});
  }
  hs['A1']={t:'s',v:''};hs['!ref']=X.utils.encode_range({s:{r:0,c:0},e:{r:N-1,c:Km+Ks-1}});
  ws['!ref']=X.utils.encode_range({s:{r:0,c:0},e:{r:N-1,c:cols.length-1}});
  return hs;
}
var FLOW_ROWS=200;  /* v22 공정 수식을 미리 거는 줄 수(2~201행) */
/* v22: 공정 칸 조건부 서식 — 비어 있지 않은데 「목록」 A열에 없으면 빨간 글씨·바탕. INDIRECT 는 구글시트도 다른 시트를 가리킬 수 있게. */
function addFlowFormat(X,bytes,ff){
  var zip=X.CFB.read(new Uint8Array(bytes),{type:'array'});
  var ent=X.CFB.find(zip,'/xl/worksheets/sheet1.xml');
  var xml=new TextDecoder('utf-8').decode(ent.content);
  var tag='<conditionalFormatting sqref="'+ff.sq+'"><cfRule type="expression" dxfId="0" priority="1"><formula>AND('+ff.c0+'2&lt;&gt;"",COUNTIF(INDIRECT("\'목록\'!$A$1:$A$500"),'+ff.c0+'2)=0)</formula></cfRule></conditionalFormatting>';
  /* conditionalFormatting 은 dataValidations·hyperlinks… 보다 앞(시트 XML 순서) */
  var after=/<(dataValidations|hyperlinks|printOptions|pageMargins|pageSetup|headerFooter|rowBreaks|colBreaks|customProperties|cellWatches|ignoredErrors|smartTags|drawing|legacyDrawing|legacyDrawingHF|picture|oleObjects|controls|webPublishItems|tableParts|extLst)[\s>\/]/.exec(xml);
  xml=after?xml.slice(0,after.index)+tag+xml.slice(after.index):xml.replace('</worksheet>',tag+'</worksheet>');
  ent.content=new TextEncoder().encode(xml);ent.size=ent.content.length;
  var st=X.CFB.find(zip,'/xl/styles.xml'),sx=new TextDecoder('utf-8').decode(st.content);
  var dxf='<dxfs count="1"><dxf><font><color rgb="FFDC2626"/></font><fill><patternFill patternType="solid"><bgColor rgb="FFFEF2F2"/></patternFill></fill></dxf></dxfs>';
  if(/<dxfs[^>]*\/>/.test(sx))sx=sx.replace(/<dxfs[^>]*\/>/,dxf);
  else if(/<dxfs[\s\S]*?<\/dxfs>/.test(sx))sx=sx.replace(/<dxfs[\s\S]*?<\/dxfs>/,dxf);
  else{var m=/<(tableStyles|colors|extLst)[\s>\/]/.exec(sx);sx=m?sx.slice(0,m.index)+dxf+sx.slice(m.index):sx.replace('</styleSheet>',dxf+'</styleSheet>');}
  st.content=new TextEncoder().encode(sx);st.size=st.content.length;
  return X.CFB.write(zip,{type:'array',fileType:'zip'});
}
/* 칸의 고르기 목록: 정해진 목록(opts) · 앞 단계 자료 목록(LISTS) · 체크 칸은 O/X(올릴 때 O 면 체크) */
function pickList(f){
  if(f.type==='check')return ['O','X'];
  if(f.cls3)return uniq((LISTS[f.dl]||[]).map(clsName));   /* v42 자재소분류 = 영림원 소분류 이름 */
  if(f.dl)return LISTS[f.dl]||[];
  return f.opts?optVals(f):null;   /* v106 */
}
/* 양식 머리 칸 설명(v18) — 사장님 「업로드 양식 다운되면 각 입력부 명칭쪽에 해당 입력부가 무엇인지 설명이 나타나게…」
   칸 정의(req·reqIf·type·opts·dl·ph·hint)와 목록 출처(refreshLists)에서만 만든다. 영림원 화면에서 확인 안 된 뜻은 넣지 않는다. */
var DL_SRC={'dl-impopenpos':'Payment 가 없는 수입Order','dl-impopenpays':'Invoice 가 없는 수입Payment','dl-prods':'1~13단계 등록이 모두 끝난 제품·부속','dl-openbls':'입고가 없는 수입BL','dl-openpos':'납품이 남은 발주','dl-calcdlvs':'정산 문서가 없는 구매납품 완료','dl-prodorders':'진행 중인 생산의 외주발주',
  'dl-purvendors':'2단계 거래처등록 중 영림원 등록이 끝난 국내매입거래처·해외매입거래처',   /* v109 목록 글 = 폼 목록 조건 그대로(v105~v108), 괄호 없음 */
  'dl-plates':'6단계 품목등록·7단계 자재등록 중 등록이 끝난 품번, 품목자산분류 상품·원자재·부자재·저장품·소모자재·수탁자재','dl-impvendors':'2단계 거래처등록 중 영림원 등록이 끝난 해외매입거래처 + 영림원 불러오기로 확인된 거래처',
  'dl-films':'7단계 자재등록 중 자재소분류 중분류가 T엣지필름이고 내외자구분 외자인 완료 자재의 번호 · 영림원에서 불러온 자재 포함','dl-wcreg':'4단계 워크센터등록, 오류 건 뺌 + 영림원에서 불러온 외주계약·생산의 워크센터',
  'dl-itemcodes':'6단계 품목등록의 제품·반제품 품번, 오류·영림원에 없음 뺌','dl-flows':'8단계 공정흐름, 오류 건 뺌','dl-vendors':'2단계 거래처등록 중 영림원 등록이 끝난 외주가공거래처 + 영림원 불러오기로 확인된 거래처',
  'dl-wc':'서버의 외주 워크센터 + 4단계 사외외주 워크센터 + 영림원에서 불러온 외주계약·생산의 업체','dl-proc':'서버의 공정 조립·가공 + 8단계 공정 + 영림원에서 불러온 BOM·공정흐름·외주계약·소요자재·생산의 공정',
  'dl-codes':'6단계 품목등록의 품번 + 7단계 자재등록의 자재번호 + 영림원에서 불러온 BOM·소요자재·외주계약의 품번','dl-cls-item':'5단계 품목대중소분류정의에 저장된 제상품 소분류, 오류 건 뺌',
  'dl-cls-mat':'5단계 품목대중소분류정의에 저장된 자재 소분류, 오류 건 뺌','dl-cls-big':'이미 저장된 대분류','dl-cls-mid':'이미 저장된 중분류',
  'dl-procs':'이미 저장된 공정, 오류 건 뺌 + 영림원에서 불러온 BOM·공정흐름·외주계약·소요자재·생산의 공정'};
function colNote(f,mi){
  if(f.aceOnly)return f.hint;   /* v47 영림원 BOM 양식의 폼에 없는 칸 */
  var t=[];
  if(f.type==='multi')t.push(f.req?'필수 — '+f.label+'1~'+MULTI_N+' 중 하나 이상 채웁니다.':'선택 입력');
  else if(f.flowPos!=null)t.push('자동(수식)');   /* v22 공정·공정흐름 공정1~10 */
  else t.push(f.req?'필수':f.reqIf?'조건부 필수(아래 설명)':'선택 입력(비워도 됩니다)');
  if(f.type==='multi')t.push('한 칸에 하나씩 고릅니다. 여럿이면 '+f.label+'1~'+MULTI_N+' 에 나눠 고릅니다.');
  if(f.type==='check')t.push('O = 체크함, X 또는 빈 칸 = 체크 안 함.');
  else if(f.dl)t.push((pickList(f).length?'드롭다운에서 고르거나 직접 적습니다.':'양식을 받을 때 목록이 비어 있어 드롭다운이 없습니다. 직접 적습니다.')+' 목록: '+DL_SRC[f.dl]+'.');
  else if(f.opts)t.push('드롭다운에서 고르거나 직접 적습니다. 목록: '+optVals(f).join(' / '));   /* v109 드롭다운과 같은 목록 */
  if(f.type==='date')t.push('날짜 꼴: 2026-01-01 (연-월-일).');
  if(f.type==='number')t.push('숫자로 적습니다.');
  if(f.ph)t.push(/^예:/.test(f.ph)?'입력 '+f.ph:'칸 안내: '+f.ph);
  if(f.hint)t.push(f.hint);
  return t.join('\n');
}
/* SheetJS 메모 상자는 작아서(2칸×4줄) 긴 설명이 잘린다 → 그림 VML 의 상자 자리(Anchor)를 넓히고 설명 길이만큼 늘린다 */
function sizeNotes(X,bytes,notes){
  var zip=X.CFB.read(new Uint8Array(bytes),{type:'array'});
  var ent=X.CFB.find(zip,'/xl/drawings/vmlDrawing1.vml');if(!ent)return bytes;
  var xml=new TextDecoder('utf-8').decode(ent.content);
  xml=xml.replace(/<v:shape [\s\S]*?<\/v:shape>/g,function(sh){
    var c=+((/<x:Column>(\d+)/.exec(sh)||[])[1]),t=notes[c]||'';
    var lines=t.split('\n').reduce(function(n,l){return n+Math.max(1,Math.ceil(l.length/16));},0);
    var h=Math.min(30,lines+3);
    return sh.replace(/<x:Anchor>[^<]*/,'<x:Anchor>'+(c+1)+',10,0,10,'+(c+4)+',0,'+h+',0')
             .replace(/width:[\d.]+pt;height:[\d.]+pt/,'width:260pt;height:'+(h*15)+'pt');
  });
  ent.content=new TextEncoder().encode(xml);ent.size=ent.content.length;
  return X.CFB.write(zip,{type:'array',fileType:'zip'});
}
var VMAX=1000;  /* 드롭다운을 거는 줄 수(2~1000행) */
function xmlEsc(t){return String(t).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');}
/* SheetJS 무료판은 데이터 유효성 검사를 쓰지 못한다 → 만든 xlsx(zip)의 첫 시트 XML 에 dataValidations 를 직접 넣는다(SheetJS 안의 CFB 로 zip 을 열고 닫는다). */
function addValidation(X,bytes,dv){
  var zip=X.CFB.read(new Uint8Array(bytes),{type:'array'});
  var ent=X.CFB.find(zip,'/xl/worksheets/sheet1.xml');
  var xml=new TextDecoder('utf-8').decode(ent.content);
  var body=dv.map(function(d){
    var multi=d.f.type==='multi';
    return '<dataValidation type="list" allowBlank="1" showInputMessage="1" showErrorMessage="'+(d.strict?1:0)+'"'+
      (d.strict?' errorTitle="'+xmlEsc(d.f.label)+'" error="목록에서 고르세요."':'')+
      (multi?' promptTitle="'+xmlEsc(d.f.label)+'" prompt="한 칸에 하나씩 고릅니다. 여럿이면 '+xmlEsc(d.f.label)+'1~'+MULTI_N+' 에 나눠 고릅니다."':'')+
      ' sqref="'+(d.sqref||d.col+'2:'+d.col+VMAX)+'"><formula1>'+xmlEsc(d.formula||"'목록'!$"+d.src+'$1:$'+d.src+'$'+d.n)+'</formula1></dataValidation>';   /* v42 sqref·formula = 자재 대·중·소 줄마다 */
  }).join('');
  var tag='<dataValidations count="'+dv.length+'">'+body+'</dataValidations>';
  /* 시트 XML 은 순서가 정해져 있다(sheetData … dataValidations → hyperlinks … ignoredErrors …). 뒤에 와야 할 첫 태그 앞에 넣는다.
     SheetJS 가 ignoredErrors 를 쓰므로 맨 뒤에 붙이면 엑셀이 「손상된 파일」로 본다. */
  var after=/<(hyperlinks|printOptions|pageMargins|pageSetup|headerFooter|rowBreaks|colBreaks|customProperties|cellWatches|ignoredErrors|smartTags|drawing|legacyDrawing|legacyDrawingHF|picture|oleObjects|controls|webPublishItems|tableParts|extLst)[\s>\/]/.exec(xml);
  xml=after?xml.slice(0,after.index)+tag+xml.slice(after.index):xml.replace('</worksheet>',tag+'</worksheet>');
  ent.content=new TextEncoder().encode(xml);ent.size=ent.content.length;
  return X.CFB.write(zip,{type:'array',fileType:'zip'});
}
/* v47 BOM 양식: 차수 열(<col>)에 글자 서식을 건다 — 엑셀에 00 을 쳐도 0 이 되지 않게(영림원 양식도 열 서식). 서식 번호는 2행 그 열 머리 칸(z '@')의 것 */
function aceTextCols(X,bytes,idx){
  var zip=X.CFB.read(new Uint8Array(bytes),{type:'array'}),ent=X.CFB.find(zip,'/xl/worksheets/sheet1.xml');
  var xml=new TextDecoder('utf-8').decode(ent.content);
  var sm=new RegExp('<c r="'+X.utils.encode_col(idx[0])+'2" s="(\\d+)"').exec(xml);if(!sm)return bytes;
  xml=xml.replace(/<col min="(\d+)" max="(\d+)"/g,function(m,a,b){return a===b&&idx.indexOf(+a-1)>=0?m+' style="'+sm[1]+'"':m;});
  ent.content=new TextEncoder().encode(xml);ent.size=ent.content.length;
  return X.CFB.write(zip,{type:'array',fileType:'zip'});
}
function saveFile(blob,name){
  var url=URL.createObjectURL(blob),a=h('a',{href:url,download:name,hidden:true});
  document.body.append(a);a.click();a.remove();
  setTimeout(function(){URL.revokeObjectURL(url);},4000);
}
function normHead(t){return String(t==null?'':t).replace(/\s+/g,'').replace(/^\*+|\*+$/g,'');}
function pad2(n){return (n<10?'0':'')+n;}
/* v46 BOM차수 = 2자리: 엑셀·구글시트에 00 을 붙이면 숫자 0 이 된다 → 「0」·「 0」·0 → 「00」, 「1」 → 「01」 */
function verPad(v){var t=String(v==null?'':v).trim();return /^\d$/.test(t)?'0'+t:t;}
/* 날짜 칸(시작일·종료일·적용시작일)은 엑셀이 날짜 숫자로 바꿔 두므로 yyyy-mm-dd 로 되돌린다 */
function cellVal(X,f,v){
  var isDate=f.type==='date'||/일$/.test(f.label);
  if(isDate&&typeof v==='number'){var d=X.SSF.parse_date_code(v);if(d)return d.y+'-'+pad2(d.m)+'-'+pad2(d.d);}
  var t=v==null?'':String(v).trim();
  if(isDate){var m=t.match(/^(\d{4})[.\/-]\s*(\d{1,2})[.\/-]\s*(\d{1,2})\.?$/);if(m)t=m[1]+'-'+pad2(+m[2])+'-'+pad2(+m[3]);}
  if(f.type==='check')return /^(o|v|y|yes|예|true|1|○|●|✓|✔)$/i.test(t);
  if(f.type==='multi')return t.split(/\s*[,，\n]\s*/).filter(Boolean);
  if(f.ver)return verPad(t);
  return t;
}
function readBook(X,file){
  return file.arrayBuffer().then(function(buf){
    if(/\.csv$/i.test(file.name)){
      /* 구글 스프레드시트 CSV 는 UTF-8, 한글 엑셀이 저장한 CSV 는 EUC-KR 인 경우가 있다 */
      var t=new TextDecoder('utf-8').decode(buf);
      if(t.indexOf('�')>=0){try{t=new TextDecoder('euc-kr').decode(buf);}catch(e){}}
      return X.read(t.replace(/^﻿/,''),{type:'string',raw:true});
    }
    return X.read(buf,{type:'array'});
  });
}
function uploadSheet(s,file,say){
  say('읽는 중입니다.');
  loadXlsx().then(function(X){return readBook(X,file).then(function(wb){
    var ws=wb.Sheets[s.title]||(s.key==='boms'&&wb.Sheets[ACE_SHEET])||wb.Sheets[wb.SheetNames[0]];   /* v47 영림원 양식 시트 */
    var aoa=ws?X.utils.sheet_to_json(ws,{header:1,raw:true,defval:''}):[];
    takeSheet(X,s,aoa,say);
  });},function(){say(XLSX_FAIL,true);}).catch(function(){say('파일을 읽지 못했습니다. xlsx · xls · csv 파일인지 확인해 주세요.',true);});
}
/* 표(줄 × 칸 배열)를 단계 칸에 받는다 — 엑셀·CSV 올리기와 다른 경로(구글 스프레드시트 등)가 같이 쓴다.
   행 있는 단계(BOM·외주계약)는 엑셀 한 줄 = 행 하나로 폼을 채운다.
   행 없는 단계(거래처·워크센터·품목·공정)는 한 줄이면 폼을 채우고, 여러 줄이면 줄마다 한 건씩 「여러 건 확인」 목록(showBulk)으로 받는다. */
/* v91 앞 문서를 고르는 메뉴: 양식 건마다 단추 하나. 누르면 화면 칸에 채운다(저장은 사람이). 없는 번호는 값 그대로 「미등록」. */
var xlPick=null;
function xlGroup(recs,k){var a=[],seen={};recs.forEach(function(r){var no=purTrim(r[k]);if(!(no in seen)){seen[no]={no:no,recs:[]};a.push(seen[no]);}seen[no].recs.push(r);});return a;}
function xlQueue(box,say,items){
  box.replaceChildren.apply(box,items.map(function(it){
    var chip=h('span',{class:'chip '+(it.why?'오류':'대기')},it.why?(it.chip||'미등록'):'업로드 준비중');
    it.go=function(){if(it.fill){it.fill();if(!it.why){chip.textContent='칸에 채움';}}if(it.why)say(it.label+': '+it.why,true);else say('값을 칸에 채웠습니다. 확인하고 저장을 누르세요.');};
    return h('button',{type:'button',class:'btn bulkbtn',on:{click:it.go}},h('span',{class:'rt'},h('b',{},it.label),h('small',{},it.why||'')),chip);
  }));
  var bad=items.filter(function(x){return x.why;}).length;
  if(items.length===1){items[0].go();if(!bad)box.replaceChildren();return;}
  say('양식에서 '+items.length+'건을 읽었습니다. 업로드 준비중 '+(items.length-bad)+'건'+(bad?', 확인할 것 '+bad+'건':'')+' — 아래 단추를 눌러 칸에 채우고 저장하세요.',bad>0);
}
function takeSheet(X,s,aoa,say){
    var cols=sheetCols(s),byLabel={};
    cols.forEach(function(f){byLabel[normHead(f.label)]=f;(f.alias||[]).forEach(function(l){byLabel[normHead(l)]=f;});if(f.type==='multi')multiLabs(f).forEach(function(l){byLabel[normHead(l)]=f;});});
    var ac=s.key==='boms'?aceCols(s):null;   /* v47 영림원 양식: 1행 영어 칸 코드 · 2행 한글 이름 */
    if(ac)ac.forEach(function(a){if(!a.f.aceOnly)byLabel[normHead(a.code)]=a.f;});
    var hi=-1,map=[];
    for(var i=0;i<Math.min(aoa.length,10)&&hi<0;i++){
      var m=aoa[i].map(function(c){return byLabel[normHead(c)]||null;});
      if(m.some(Boolean)){hi=i;map=m;}
    }
    /* v46 BOM: 머리 줄 없이 붙인 글도 받는다. v47: A열이 순번(숫자·빈칸)이고 B열이 있으면 영림원 양식 열 순서, 아니면 v46 폼 열 순서(모품목명·모품목번호·…·하위유무) */
    var full=function(l){return l.filter(function(c){return String(c).trim()!=='';}).length>=8;};
    if(hi<0&&ac&&aoa.some(function(l){return full(l)&&/^\d*$/.test(String(l[0]).trim())&&String(l[1]).trim()!=='';})){map=ac.map(function(a){return a.f.aceOnly?null:a.f;});hi=-1;}
    else if(hi<0&&s.key==='boms'&&aoa.some(function(l){return full(l)&&l.length>=cols.length-1;})){map=cols.slice();hi=-1;}
    else if(hi<0&&s.key==='setitems'){map=cols.slice();hi=-1;}   /* v235 머리줄 없는 붙여넣기 = 양식 열 차례 */
    else if(hi<0){say('이 단계 양식의 열 이름을 찾지 못했습니다. 양식 다운로드로 받은 파일에 입력해 올려 주세요.',true);return;}
    /* 머리 칸과 행 칸이 같은 키를 쓰는 단계가 있다(외주계약: 사업단위·단위 모두 unit) — 키가 아니라 칸으로 가른다 */
    var rowFs=s.rowFields||[];
    var head={},rowVals=[],recs=[],lines=0;
    var bomSplit=s.key==='boms'||s.key==='setitems'||s.key==='imporders'||s.key==='impbls'||s.key==='purchases'||s.key==='purreqs',splitK=s.key==='boms'||s.key==='setitems'?'pcode':s.key==='purchases'||s.key==='purreqs'?'reqdate':s.key==='imporders'?'pono':'blno',grps=[],grp=null;   /* v43 BOM: 모품목번호(없으면 모품목명)가 바뀌면 새 BOM — 한 장에 여러 BOM */
    var d0=hi+1;   /* 자료 첫 줄. v47 영림원 양식은 머리가 두 줄(코드 · 한글) — 다음 줄도 칸 이름이면 건너뜀 */
    if(hi>=0&&aoa[d0]&&aoa[d0].filter(function(c){return byLabel[normHead(c)];}).length>=3)d0++;
    if(s.xlCols){   /* v91 앞 문서를 고르는 메뉴 */
      var xr=[];aoa.slice(d0).forEach(function(line){var o={},any=false;map.forEach(function(f,c){if(!f||line[c]===''||line[c]==null)return;o[f.k]=cellVal(X,f,line[c]);any=true;});if(any)xr.push(o);});
      if(!xr.length){say('양식에 입력한 줄이 없습니다.',true);return;}
      if(BYKEY[cur]===s&&xlPick&&xlPick.fn.bulk){xlPick.fn.bulk(xr,xlPick.box,say);return;}   /* v169 생산: 바로 대기 저장 */
      if(BYKEY[cur]===s&&xlPick)xlPick.fn.take(xr,function(items){xlQueue(xlPick.box,say,items);});
      return;
    }
    aoa.slice(d0).forEach(function(line,li){
      var o={},one={},hasRow=false,any=false,c3=['','',''],c3f=null;
      map.forEach(function(f,c){
        if(!f)return;var raw=line[c];if(raw===''||raw==null)return;
        var v=cellVal(X,f,raw);any=true;
        if(f.cls3Pos!=null){c3[f.cls3Pos]=v;c3f=f.cls3Of;return;}   /* v42 대·중·소 세 열 — 아래에서 경로로 */
        /* 여럿 고르는 칸: 거래처종류1~4(또는 예전 쉼표 한 열) 값을 모두 합친다. 겹치는 값은 한 번만. */
        if(f.type==='multi'){var prev=rowFs.indexOf(f)>=0?o[f.k]:one[f.k];v=(prev||[]).concat(v.filter(function(x){return (prev||[]).indexOf(x)<0;}));v=v.filter(function(x,i){return v.indexOf(x)===i;});if(!v.length)return;}
        if(f.flowPos!=null){(one.rows=one.rows||[])[f.flowPos]={proc:v};}   /* v19 공정흐름유형 공정1~10 → 그 건의 행 */
        else if(rowFs.indexOf(f)>=0){o[f.k]=v;hasRow=true;}
        else{one[f.k]=v;if(!(f.k in head))head[f.k]=v;}
      });
      if(!any)return;
      if(s.key==='boms'&&hasRow&&!isEmpty(one.proc))o.proc=one.proc;   /* v328 공정은 머리 칸 — 줄마다 적힌 값도 남겨 모품목 안에서 다르면 「공정 여럿」(bomProcErr) */
      if(c3f&&c3[2]&&(isEmpty(one[c3f.k])||clsFind(c3f.clsKind,one[c3f.k]).length!==1)){one[c3f.k]=cls3Path(c3f.clsKind,c3);if(!(c3f.k in head))head[c3f.k]=one[c3f.k];}   /* v42: 세 칸을 다 골랐고 자재소분류가 비었거나(수식 값 없음) 한 곳으로 안 정해지면 세 칸으로 */
      s.fields.forEach(function(f){if(f.cls3&&!isEmpty(one[f.k])){one[f.k]=clsResolve(f.clsKind,one[f.k]);if(head[f.k]!=null)head[f.k]=clsResolve(f.clsKind,head[f.k]);}});   /* v42: 영림원 소분류 이름·짧은 이름·경로 → 경로 */
      if(s.key==='itemwcs'&&one.code)iwFill(one);   /* v55 */
      if(s.key==='itemmats'&&one.code)imFill(one);   /* v57 */
      if(s.key==='purprices'&&one.code)purFill(one,1);   /* v78 · v117 목록 밖 품번이면 양식 품명 그대로 */
      if(s.key==='itemflows'&&one.code){var ifIt=ifItem(one.code);if(ifIt){if(isEmpty(one.name))one.name=ifIt.name||'';if(isEmpty(one.spec))one.spec=ifIt.spec||'';}}   /* v48 품번만 적어도 품명·규격 채움 */
      lines++;
      if(bomSplit){
        var pc=String(one[splitK]||'').trim(),pn=String(one.pname||'').trim();   /* v74 수입BL 도 B/L No. 마다 한 건 */
        if(!grp||(pc&&pc!==String(grp.vals[splitK]||'').trim())||(!pc&&pn&&pn!==String(grp.vals.pname||'').trim())){grp={line:d0+1+li,vals:{rows:[]}};grps.push(grp);}
        if(s.key==='boms'&&hasRow&&!('hasSub' in o))o.hasSub=bomIsPart(String(o.ccode||'').trim());   /* v47 영림원 양식엔 하위유무 칸이 없다 — 하위가 부속(반제품)이면 켬(v44 손 줄과 같게) */
        Object.keys(one).forEach(function(k){if(!(k in grp.vals))grp.vals[k]=one[k];});
        if(hasRow)grp.vals.rows.push(o);
      }
      if(s.key==='setitems'&&hasRow)setFillRow(o);   /* v235 단품코드 ⇄ 단품명 */
      if(hasRow)rowVals.push(o);
      if(one.rows)one.rows=one.rows.filter(Boolean);
      /* v22: 공정·공정흐름은 이름 기준 — 이름이 있으면 공정 칸(수식 값)은 보지 않고 이름을 「-」로 나눈다(수식 값이 비어 있어도 됨). 이름이 없으면 공정 칸 그대로 */
      if(s.flowCols&&one.name){var sp=splitFlow(one.name);one.rows=sp.map(function(p){return {proc:p};});one.name=sp.join('-');}
      recs.push({line:d0+1+li,vals:one});  /* line = 엑셀 줄 번호(머리 줄 다음부터) */
    });
    if(!lines){say('양식에 입력한 줄이 없습니다.',true);return;}
    if(BYKEY[cur]!==s)return;
    if(bomSplit&&grps.length>1){   /* v43: 모품목이 여럿이면 BOM 마다 한 건(전에는 첫 줄 모품목 하나로 합쳐졌다) */
      if(s.key==='boms')grps.forEach(function(g){g.vals.rows.forEach(function(o){bomAutoQty(g.vals.pcode,o);});});
      if(s.key==='setitems')grps.forEach(function(g){var v=g.vals;if(!('autoin' in v))v.autoin=true;if(isEmpty(v.unit))v.unit='EA';v.rows.forEach(function(o){if(isEmpty(o.cunit))o.cunit='EA';});});   /* v235 빈칸 = 처음 값 */
      if(s.key==='purchases')grps.forEach(function(g){g.vals.rows.forEach(function(o){var p=purPriceOf(o.vendor,o.ccode,g.vals.reqdate);if(!p)return;if(isEmpty(o.price))o.price=String(p.price);['io','cur'].forEach(function(k){if(isEmpty(o[k])&&!isEmpty(p[k]))o[k]=purTrim(p[k]);});});});   /* v89 「모두 저장」은 입력 칸을 안 거친다 · v119 내외자구분·통화도 */
      if(s.key==='imporders'||s.key==='impbls')grps.forEach(function(g){g.vals.rows.forEach(function(o){if(isEmpty(o.price)){var p=purPriceOf(g.vals.vendor,o.ccode,s.key==='impbls'?g.vals.bldate:g.vals.podate,g.vals.cur);if(p)o.price=String(p.price);}});});   /* v119 */
      showBulk(s,grps,say);return;}
    if((!s.rowFields||s.flowCols)&&lines>1){showBulk(s,recs,say);return;}
    if(!s.rowFields||s.flowCols){head=recs[0].vals;if(s.flowCols)rowVals=head.rows||[];}
    if(s.key==='boms'&&bomProcErr({proc:head.proc,rows:rowVals})){say(BOM_PROC_MSG,true);return;}   /* v328 */
    form.fill(head,rowVals);
    if(s.rowFields&&!s.flowCols)say('엑셀에서 '+rowVals.length+'행을 읽어 칸에 채웠습니다. 확인하고 저장을 누르세요.');
    else say('엑셀 값을 칸에 채웠습니다. 확인하고 저장을 누르세요.');
}
/* ---------- 일괄 업로드 목록 (행 없는 단계에 여러 줄을 올렸을 때, v7) ----------
   줄마다 버튼 하나(이름 + 상태: 업로드 준비중 · 필수 빠짐 · 이름 겹침 · 저장됨). 버튼을 누르면 그 건의 값이
   지금의 한 건 입력 칸(form)에 채워지고, 거기서 고쳐 「저장」하면 그 버튼이 「저장됨」이 된다.
   「모두 저장」은 업로드 준비중인 건만 파일 순서대로 저장하는 보조. 필수 빠짐·이름 겹침은 저장하지 않는다(덮어쓰기 없음). */
var bulk=null;  /* {s,items,cur,box,...} — 단계를 옮기면 renderStep 이 버린다 */
function recNeedMiss(s,vals){
  return s.fields.filter(function(f){return (f.req||(f.reqIf&&f.reqIf(vals)))&&isEmpty(vals[f.k]);});
}
/* 모양이 틀린 칸(v12 사업자번호 10자리) — 비어 있으면 검사 안 함(필수는 recNeedMiss 가 본다) */
function recBadFmt(s,vals){
  return s.fields.filter(function(f){return f.valid&&f.valid(vals[f.k]);}).map(function(f){return f.valid(vals[f.k]);});
}
/* 저장할 때 칸 모양을 맞춘다(v12 사업자번호 → 000-00-00000) */
function normVals(s,vals){
  var o=Object.assign({},vals);
  s.fields.forEach(function(f){if(f.norm&&!isEmpty(o[f.k]))o[f.k]=f.norm(o[f.k]);});
  if(s.rowFields&&Array.isArray(o.rows))o.rows=o.rows.map(function(r){return normRow(s,r);});   /* v46 행 칸도(BOM 하위BOM차수) */
  if(s.key==='itemwcs')iwTimeFix(o);   /* v395 비어 있어도 분 · 1 */
  if(s.key==='itemmats'&&Array.isArray(o.procs))o.procs=o.procs.map(function(x){return x?iwTimeFix(Object.assign({},x)):x;});
  return o;
}
function normRow(s,r){var o=Object.assign({},r);s.rowFields.forEach(function(f){if(f.norm&&!isEmpty(o[f.k]))o[f.k]=f.norm(o[f.k]);});return o;}
function fieldDef(f){return f.def!=null?f.def:(f.type==='check'?false:(f.type==='multi'?[]:''));}
function nameOf(v){return String(v.name||'').trim();}
/* 건의 상태: saved · miss(빠진 칸) · dup(겹침 이유) */
function bulkState(b,it){
  if(it.saved)return {label:'저장됨',cls:'완료'};
  var kf=b.s.dupKey||function(v){return nameOf(v);};   /* v26 분류: 대·중·소 경로로 겹침을 본다 */
  var miss=recNeedMiss(b.s,it.vals),nm=b.s.nameK?String(it.vals[b.s.nameK]||'').trim():nameOf(it.vals),dup='';   /* v43 BOM = 모품목번호 */
  if(nm){
    if((data[b.s.key]||[]).some(function(r){return kf(r)===kf(it.vals);}))dup='이미 저장된 '+b.nameLab+'입니다';
    else{var prev=b.items.slice(0,b.items.indexOf(it)).filter(function(o){return !o.saved&&kf(o.vals)===kf(it.vals);})[0];
      if(prev)dup=bulkLab(b,prev)+'과 '+b.nameLab+'이 겹칩니다';}
  }
  if(miss.length)return {label:'필수 빠짐',cls:'오류',why:'필수 빠짐: '+miss.map(function(f){return f.label;}).join('·'),bad:1};
  if(b.s.rowFields&&!b.s.flowCols){   /* v43 BOM: 행 필수 칸도 본다(「모두 저장」은 입력 칸 검사를 안 거침) */
    var rw=bulkRows(b.s,it.vals.rows),rm=[];
    rw.forEach(function(o){b.s.rowFields.forEach(function(f){if(f.req&&isEmpty(o[f.k])&&rm.indexOf(f.label)<0)rm.push(f.label);});});
    if(!rw.length||rm.length)return {label:'필수 빠짐',cls:'오류',why:'필수 빠짐: '+b.s.rowTitle+(rm.length?' '+rm.join('·'):' 없음'),bad:1};
  }
  var ck=b.s.check?b.s.check(it.vals):'';   /* v19 공정흐름: 공정이 하나도 없음 */
  if(ck)return {label:b.s.checkLab||'공정 확인',cls:'오류',why:ck,bad:1};
  var fmt=recBadFmt(b.s,it.vals);
  if(fmt.length){var bf=b.s.fields.filter(function(f){return f.valid&&f.valid(it.vals[f.k]);})[0];
    return {label:(typeof bf.badLab==='function'?bf.badLab(it.vals[bf.k]):bf.badLab)||'번호 틀림',cls:'오류',why:fmt.join(' '),bad:1};}   /* v42 badLab 함수 = 값 따라(소분류 여러 곳) */
  if(dup)return {label:'이름 겹침',cls:'오류',why:dup,bad:1};
  var un=unregLabs(b.s,it.vals);   /* v117 목록 밖 값은 막지 않고 알림만 */
  return {label:'업로드 준비중',cls:'대기',ok:1,why:un.length?'미등록: '+un.join('·'):''};
}
function bulkDraw(){
  var b=bulk;if(!b)return;
  var ready=0,saved=0;
  b.items.forEach(function(it){
    var st=bulkState(b,it);if(st.ok)ready++;if(it.saved)saved++;
    it.name.textContent=bulkLab(b,it)+' · '+(b.s.recTitle(it.vals)||'(이름 없음)');
    it.why.textContent=st.why||'';it.why.hidden=!st.why;
    it.chip.className='chip '+st.cls;it.chip.textContent=st.label;
    it.btn.setAttribute('aria-pressed',b.cur===it?'true':'false');it.btn.disabled=it.saved;
  });
  b.cnt.textContent=b.items.length+'건 · 업로드 준비중 '+ready+' · 저장됨 '+saved;
  b.allBtn.textContent='모두 저장 ('+ready+'건)';b.allBtn.disabled=!ready||b.busy;
}
/* 버튼을 누르면 그 건을 한 건 입력 칸에 연다. 지금 열린 건의 고친 값은 먼저 그 건에 담아 둔다. */
function bulkPick(it){
  var b=bulk;if(!b||it.saved)return;
  if(b.cur)b.cur.vals=form.values();
  b.cur=it;form.reset();form.fill(it.vals,it.vals.rows||[]);form.el.hidden=false;
  b.editing.textContent=bulkLab(b,it)+' · '+(b.s.recTitle(it.vals)||'(이름 없음)')+'';b.editing.hidden=false;
  bulkDraw();
  form.collect();  /* 빠진 필수 칸에 「필수 항목입니다」를 바로 보인다 */
  form.el.scrollIntoView({block:'start',behavior:'smooth'});
}
/* 한 건 칸에서 저장하려 할 때: 겹치는 이름이면 막는다(덮어쓰기 없음) */
function bulkBlock(){
  var b=bulk;if(!b||!b.cur)return '';
  b.cur.vals=form.values();var st=bulkState(b,b.cur);
  return st.cls==='오류'&&!recNeedMiss(b.s,b.cur.vals).length&&!recBadFmt(b.s,b.cur.vals).length&&!(b.s.check&&b.s.check(b.cur.vals))?st.why+' — 저장하지 않았습니다.':'';
}
function bulkSaved(){
  var b=bulk;if(!b||!b.cur)return;
  b.cur.saved=true;b.cur=null;b.editing.hidden=true;form.el.hidden=true;bulkDraw();
}
function bulkLab(b,it){return b.guide==='parts'?(it.line?'부속 '+it.line:'제품'):b.guide?'안내 '+it.line:'엑셀 '+it.line+'행';}   /* v43 부속 BOM 한꺼번에 = 「제품」·「부속 n」 */
/* v43 행 단계(BOM): 값을 하나도 안 넣은 행은 뺀다(입력 칸 collect 와 같은 기준) */
function bulkRows(s,rows){
  return (rows||[]).filter(function(o){return s.rowFields.some(function(f){var v=o[f.k];return !isEmpty(v)&&v!==false&&v!==f.def;});});
}   /* v38 미등록 안내로 채운 목록은 「안내 n」 */
function showBulk(s,recs,say,guide){
  var nameF=s.fields.filter(function(f){return f.k===(s.nameK||'name');})[0];   /* v43 BOM = 모품목번호 */
  var b={s:s,cur:null,busy:false,nameLab:s.dupLab||nameF.label,guide:guide||false};
  b.items=recs.map(function(r){
    var v={};s.fields.forEach(function(f){v[f.k]=f.k in r.vals?r.vals[f.k]:fieldDef(f);});
    if(s.flowCols)v.rows=r.vals.rows||[];
    else if(s.rowFields)v.rows=(r.vals.rows||[]).map(function(o){var x={};s.rowFields.forEach(function(f){x[f.k]=f.k in o?(f.type==='check'?!!o[f.k]:String(o[f.k]==null?'':o[f.k])):fieldDef(f);});return x;});   /* v43 BOM 행 = 입력 칸 저장과 같은 모양(10칸 · 글자 · 하위유무 참/거짓) */
    var it={line:r.line,vals:v,saved:false,name:h('b',{}),why:h('small',{}),chip:h('span',{class:'chip'})};
    it.btn=h('button',{type:'button',class:'btn bulkbtn',on:{click:function(){bulkPick(it);}}},h('span',{class:'rt'},it.name,it.why),it.chip);
    return it;
  });
  b.cnt=h('span',{class:'lab'});
  b.editing=h('p',{class:'stepnote',hidden:true});
  var bmsg=h('span',{class:'msg','aria-live':'polite'});
  b.allBtn=h('button',{type:'button',class:'btn primary',on:{click:saveAll}});
  var closeBtn=h('button',{type:'button',class:'btn',on:{click:close}},'목록 닫기');
  b.box=h('div',{class:'bulk'},
    h('div',{class:'sub'},guide==='parts'?'제품·부속 BOM 목록 ':guide?'등록할 목록 (안내로 채움) ':'일괄 업로드 목록 ',b.cnt),
    h('div',{class:'bulklist'},b.items.map(function(it){return it.btn;})),
    h('div',{class:'actions'},b.allBtn,closeBtn,bmsg),b.editing);
  function close(){b.box.remove();if(bulk===b)bulk=null;form.reset();form.el.hidden=false;}
  function saveAll(){
    if(!db){bmsg.textContent='저장소에 연결되지 않아 저장할 수 없습니다.';bmsg.className='msg bad';return;}
    if(b.cur)b.cur.vals=form.values();
    var todo=b.items.filter(function(it){return bulkState(b,it).ok;});
    if(!todo.length)return;
    b.busy=true;bulkDraw();bmsg.textContent='저장하는 중입니다.';bmsg.className='msg';
    var done=0,err='';
    freshCheck().then(function(old){   /* v46 옛 판 화면이면 막음 */
    if(old){b.busy=false;bulkDraw();bmsg.textContent=old;bmsg.className='msg bad';return;}
    /* 파일 순서대로 하나씩 저장한다(createdAt 순서 = 에이전트 처리 순서) */
    todo.reduce(function(p,it){return p.then(function(){
      var nv=normVals(s,it.vals),doc;if(s.flowCols)nv.rows=flowRows(nv.rows);else if(s.rowFields)nv.rows=bulkRows(s,nv.rows);   /* v43 BOM: 빈 행 뺌 */
      return (s.flowCols?addNewProcs(nv.rows,{}):Promise.resolve()).then(function(){
      doc=Object.assign(nv,{status:'대기',agentNote:'',createdAt:new Date().toISOString(),route:routeOf(s)});if(s.fillDoc)s.fillDoc(doc);
      return db.collection('erp_'+s.key).add(doc);}).then(function(ref){
        done++;it.saved=true;
        if(b.cur===it){b.cur=null;b.editing.hidden=true;form.reset();form.el.hidden=true;}
        /* 방금 저장한 이름은 스냅샷이 오기 전에도 겹침으로 잡히게 바로 넣어 둔다 */
        dataPut(s.key,doc,ref);
      },function(e){err=errText(e);});
    });},Promise.resolve()).then(function(){
      b.busy=false;bulkDraw();
      var left=b.items.filter(function(it){return !it.saved;}).map(function(it){return bulkLab(b,it)+'('+(bulkState(b,it).why||'저장 실패')+')';});
      bmsg.textContent=done+'건 저장했습니다.'+(left.length?' 남은 '+left.length+'건: '+left.join(', ')+(err?' — '+err:'')+'. 버튼을 눌러 고친 뒤 저장하세요.':'');
      bmsg.className='msg'+(left.length?' bad':'');
    });
    });
  }
  if(bulk)bulk.box.remove();
  bulk=b;form.reset();form.el.hidden=true;form.el.before(b.box);
  bulkDraw();
  var ready=b.items.filter(function(it){return bulkState(b,it).ok;}).length;
  if(guide==='parts'){var had=b.items.filter(function(it){return /^이미 저장된/.test(bulkState(b,it).why||'');}).length,chk=b.items.length-ready-had;
    say('제품 BOM 1건 + 부속 BOM '+(b.items.length-1)+'건을 목록에 담았습니다. 저장할 수 있는 것 '+ready+'건'+(had?' · 이미 저장된 것 '+had+'건(다른 제품과 같은 부속)':'')+(chk?' · 확인할 것 '+chk+'건':'')+'. 저장 전에는 아무것도 안 갑니다.',chk>0);return;}
  if(guide){say('안내로 '+b.items.length+'건을 채웠습니다. 아래 목록에서 버튼을 눌러 빈 칸을 채우고 저장하세요(저장 전 영림원·저장소에 아무것도 안 갑니다).');return;}
  say('엑셀에서 '+b.items.length+'건을 읽었습니다. 업로드 준비중 '+ready+'건'+(ready<b.items.length?', 확인할 것 '+(b.items.length-ready)+'건':'')+' — 아래 일괄 업로드 목록에서 버튼을 눌러 확인하세요.',ready<b.items.length);
}
/* ---------- 구글 스프레드시트 양식 받기 · 올리기 ----------
   받기(v113): 누를 때 엑셀 양식과 같은 파일(tplBuild — 폼 칸·드롭다운 목록·머리 메모 그대로)을 만들어
     사장님 구글 계정의 Apps Script 웹앱(GS_MAKER, 코드 = 구글시트양식/양식만들기.gs)에 보내면, 웹앱이 드라이브 「영림원외주입력 양식」 폴더에
     구글시트로 바꿔 만들고 주소를 돌려준다 → 그 시트를 연다. 옛 고정 시트(GS_TEMPLATES, v8~v112)는 더 안 쓴다(드라이브에는 남아 있음).
   올리기(v8 그대로): 붙여 넣은 시트 링크의 /export?format=csv 를 읽어(공유 「링크가 있는 모든 사용자」 필요) 엑셀 올리기와 같은 takeSheet 로 받는다. 탭은 링크의 gid, 없으면 첫 탭. */
var GS_MAKER='https://script.google.com/macros/s/AKfycbzxW9K--tKq_uqHnzNdecOA4YbKosK51XVG1MJVFTVTzB5Kz5o7gN1YeYuthCRI4PshOw/exec';   /* 사장님이 배포한 웹앱 주소(https://script.google.com/macros/s/…/exec). 비어 있으면 연결 전 → 엑셀 안내만 보인다 */
var GS_NOMAKER='구글시트 양식을 만들지 못했습니다. 「양식 다운로드 → 엑셀」로 받아 주세요.';
var GS_SHARE='시트를 읽지 못했습니다. 구글시트 오른쪽 위 「공유」 → 일반 액세스를 「링크가 있는 모든 사용자」로 바꾼 뒤 링크를 다시 붙여 넣어 주세요.';
/* 구글 변환용 정리(v8·v87): 테마·docProps·metadata 를 빼고(빼지 않으면 첫 시트가 빈 채로 바뀐 적 있음) 드롭다운은 목록 밖 입력 허용 */
function gsClean(X,bytes){
  var zip=X.CFB.read(new Uint8Array(bytes),{type:'array'}),dec=new TextDecoder('utf-8'),enc=new TextEncoder();
  var drop=/^(docProps\/|xl\/theme\/|xl\/metadata\.xml$)/;
  zip.FullPaths.slice().forEach(function(fp){var rel=fp.replace(/^[^\/]*\//,'');if(drop.test(rel))X.CFB.utils.cfb_del(zip,fp);});
  var edit=function(path,fn){var e=X.CFB.find(zip,path);if(!e||!e.content)return;e.content=enc.encode(fn(dec.decode(e.content)));e.size=e.content.length;};
  edit('/[Content_Types].xml',function(x){return x.replace(/<Override [^>]*PartName="\/(docProps\/[^"]*|xl\/theme\/[^"]*|xl\/metadata\.xml)"[^>]*\/>/g,'');});
  edit('/_rels/.rels',function(x){return x.replace(/<Relationship [^>]*Target="\/?docProps\/[^"]*"[^>]*\/>/g,'');});
  edit('/xl/_rels/workbook.xml.rels',function(x){return x.replace(/<Relationship [^>]*Target="[^"]*(theme\/[^"]*|metadata\.xml)"[^>]*\/>/g,'');});
  zip.FullPaths.forEach(function(fp){if(/\/xl\/worksheets\/[^\/]+\.xml$/.test('/'+fp.replace(/^[^\/]*\//,'')))edit('/'+fp.replace(/^[^\/]*\//,''),function(x){return x.replace(/showErrorMessage="1"/g,'showErrorMessage="0"');});});
  return X.CFB.write(zip,{type:'array',fileType:'zip',compression:true});
}
function b64(bytes){var u=new Uint8Array(bytes),t='';for(var i=0;i<u.length;i+=0x8000)t+=String.fromCharCode.apply(null,u.subarray(i,i+0x8000));return btoa(t);}
function openGsTemplate(s,say){
  if(!GS_MAKER){say(GS_NOMAKER,true);return;}
  /* 누른 순간 빈 창을 연다 — 다 만든 뒤에 열면 폰 브라우저가 팝업으로 막는다 */
  var w=window.open('','_blank');
  if(w){try{w.opener=null;w.document.title='구글시트 양식';w.document.body.textContent='구글시트 양식을 만드는 중입니다.';}catch(e){}}
  var fail=function(){if(w&&!w.closed)w.close();say(GS_NOMAKER,true);};
  say('구글시트 양식을 만드는 중입니다.');
  loadXlsx().then(function(X){
    var t=tplBuild(X,s);
    return fetch(GS_MAKER,{method:'POST',body:JSON.stringify({name:t.name,data:b64(gsClean(X,t.bytes))}),credentials:'omit'})
      .then(function(r){return r.ok?r.json():Promise.reject(new Error('http'));})
      .then(function(j){
        if(!j||!j.ok||!/^https:\/\/docs\.google\.com\/spreadsheets\/d\/[\w-]{20,}/.test(j.url||''))return Promise.reject(new Error('maker'));
        if(w&&!w.closed)w.location.href=j.url;else window.open(j.url,'_blank','noopener');
        say('구글시트 양식을 새로 만들어 열었습니다. 입력한 뒤 그 시트 링크를 「일괄 업로드 → 구글 스프레드시트」에 붙여 넣으세요.'+(t.msg?' '+t.msg:''));
      });
  }).catch(fail);
}
function gsCsvUrl(u){
  var m=String(u).match(/\/spreadsheets\/d\/([\w-]{20,})/);if(!m)return null;
  var g=String(u).match(/[#?&]gid=(\d+)/);
  return 'https://docs.google.com/spreadsheets/d/'+m[1]+'/export?format=csv'+(g?'&gid='+g[1]:'');
}
function uploadGsheet(s,u,say){
  var url=gsCsvUrl(u);
  if(!url){say('구글시트 링크가 아닙니다. 주소창의 docs.google.com/spreadsheets/d/… 링크를 붙여 넣어 주세요.',true);return;}
  say('구글시트를 읽는 중입니다.');
  loadXlsx().then(function(X){
    return fetch(url,{credentials:'omit'}).then(function(r){return r.ok?r.text():Promise.reject(new Error('http'));},function(){return Promise.reject(new Error('share'));})
      .then(function(t){
        /* 공유가 안 된 시트는 CSV 대신 구글 로그인 화면(HTML)이 온다 */
        if(/^\s*</.test(t))return Promise.reject(new Error('share'));
        var wb=X.read(t.replace(/^\uFEFF/,''),{type:'string',raw:true}),ws=wb.Sheets[wb.SheetNames[0]];
        takeSheet(X,s,ws?X.utils.sheet_to_json(ws,{header:1,raw:true,defval:''}):[],say);
      });
  },function(){return Promise.reject(new Error('xlsx'));}).catch(function(e){say(e&&e.message==='xlsx'?XLSX_FAIL:GS_SHARE,true);});
}
/* ---------- 사업자등록증 읽기 (1단계 거래처만. 브라우저 안에서만 읽고, 파일은 밖으로 안 나간다) ----------
   PDF 에 글자층이 있으면 pdf.js 로 글자를 그대로 꺼내고(정확), 사진·스캔 PDF 는 tesseract.js 한국어로 글자를 읽는다.
   도구는 누를 때만 불러온다. 읽은 글에서 칸 이름(등록번호·법인명·대표자·업태·종목 …)을 찾아 화면 칸에 채운다. */
var PDFJS_URL='https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.min.js',
    PDFJS_WORKER='https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js',
    TESS_URL='https://cdn.jsdelivr.net/npm/tesseract.js@5.1.1/dist/tesseract.min.js',
    HEIC_URL='https://cdn.jsdelivr.net/npm/heic2any@0.0.4/dist/heic2any.min.js',scriptP={};
function loadScript(url,name){
  if(window[name])return Promise.resolve(window[name]);
  if(!scriptP[url])scriptP[url]=new Promise(function(ok,no){
    var sc=h('script',{src:url});
    sc.onload=function(){ok(window[name]);};sc.onerror=function(){delete scriptP[url];sc.remove();no(new Error('script'));};
    document.head.append(sc);
  });
  return scriptP[url];
}
function pdfLines(doc,p){
  return doc.getPage(p).then(function(pg){return pg.getTextContent();}).then(function(tc){
    /* 글자 조각을 줄로 묶는다. 조각 사이가 글자 크기의 1/4 보다 벌어졌을 때만 띄운다(한 글자씩 조각난 PDF 가 있다) */
    var it=tc.items.map(function(i){return {s:i.str.replace(/[\u0000-\u001f]/g,''),x:i.transform[4],y:i.transform[5],w:i.width,fs:Math.hypot(i.transform[0],i.transform[1])||10};})
      .filter(function(i){return i.s.trim();});
    it.sort(function(a,b){return Math.abs(a.y-b.y)>3?b.y-a.y:a.x-b.x;});
    var lines=[],y=null,end=0;
    it.forEach(function(i){
      if(y===null||Math.abs(i.y-y)>3){lines.push('');y=i.y;end=i.x;}
      lines[lines.length-1]+=(i.x-end>i.fs/4?' ':'')+i.s;end=i.x+i.w;});
    return lines;
  });
}
function pdfCanvas(doc,p){
  return doc.getPage(p).then(function(pg){
    var v0=pg.getViewport({scale:1}),v=pg.getViewport({scale:Math.min(4,2400/Math.max(v0.width,v0.height))});
    var c=document.createElement('canvas');c.width=Math.round(v.width);c.height=Math.round(v.height);
    var x=c.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,c.width,c.height);
    /* intent:'print' — 화면용 그리기는 requestAnimationFrame 을 써서 창이 가려지면(폰에서 다른 앱으로 넘어가면) 멈춘다 */
    return pg.render({canvasContext:x,viewport:v,intent:'print'}).promise.then(function(){return c;});
  });
}
function imgCanvas(blob){
  return new Promise(function(ok,no){
    var u=URL.createObjectURL(blob),im=new Image();
    im.onload=function(){
      var k=Math.min(2,2400/Math.max(im.naturalWidth,im.naturalHeight)),c=document.createElement('canvas');
      c.width=Math.round(im.naturalWidth*k);c.height=Math.round(im.naturalHeight*k);
      var x=c.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,c.width,c.height);x.drawImage(im,0,0,c.width,c.height);
      URL.revokeObjectURL(u);ok(c);};
    im.onerror=function(){URL.revokeObjectURL(u);no(new Error('img'));};
    im.src=u;
  });
}
/* 아이폰 사진(HEIC)은 사파리 말고는 못 연다 — 못 열면 그때만 변환 도구를 불러 JPG 로 바꾼다 */
function photoCanvas(file){
  return imgCanvas(file).catch(function(e){
    if(!/\.(heic|heif)$/i.test(file.name)&&!/hei[cf]/i.test(file.type))throw e;
    return loadScript(HEIC_URL,'heic2any').then(function(f){return f({blob:file,toType:'image/jpeg',quality:0.92});})
      .then(function(b){return imgCanvas(Array.isArray(b)?b[0]:b);});
  });
}
function ocrCanvases(cs,say){
  return loadScript(TESS_URL,'Tesseract').then(function(T){
    var n=0;
    return T.createWorker('kor',1,{logger:function(m){
      if(m.status==='recognizing text')say('글자를 읽는 중입니다… '+Math.round(((n+m.progress)/cs.length)*100)+'%');
      else if(/load|initializ/.test(m.status||''))say('글자 읽기 도구를 준비하는 중입니다… (처음 한 번은 오래 걸립니다)');}})
    .then(function(w){
      var out=[];
      return cs.reduce(function(p,c){return p.then(function(){return w.recognize(c).then(function(r){out.push(r.data.text);n++;});});},Promise.resolve())
        .then(function(){w.terminate();return out.join('\n').split('\n');},function(e){w.terminate();throw e;});
    });
  });
}
function certLines(file,say){
  var isPdf=/pdf/i.test(file.type)||/\.pdf$/i.test(file.name);
  if(!isPdf)return photoCanvas(file).then(function(c){return ocrCanvases([c],say);});
  return loadScript(PDFJS_URL,'pdfjsLib').then(function(P){
    P.GlobalWorkerOptions.workerSrc=PDFJS_WORKER;
    return file.arrayBuffer().then(function(b){return P.getDocument({data:b}).promise;}).then(function(doc){
      var pages=[];for(var i=1;i<=Math.min(doc.numPages,2);i++)pages.push(i);
      return Promise.all(pages.map(function(p){return pdfLines(doc,p);})).then(function(ls){
        var lines=[].concat.apply([],ls);
        /* 글자층이 사업자등록증 글이면 그대로 쓰고, 없으면(스캔 PDF) 쪽을 그림으로 떠서 읽는다 */
        if(/\d{3}\s*-\s*\d{2}\s*-\s*\d{5}/.test(lines.join('\n')))return lines;
        say('스캔한 PDF 입니다. 그림에서 글자를 읽습니다.');
        return Promise.all(pages.map(function(p){return pdfCanvas(doc,p);})).then(function(cs){return ocrCanvases(cs,say);});
      });
    });
  });
}
/* 칸 이름 글자 사이에 띄어쓰기가 들어가도(「대 표 자」) 찾도록 */
function sp(w){return w.split('').map(function(c){return c.replace(/[()]/g,'\\$&');}).join('\\s*');}
var CERT_LAB={
  sangho:'(?:'+sp('법인명')+'\\s*(?:[(（]\\s*'+sp('단체명')+'\\s*[)）])?|'+sp('상호')+')',
  rep:'(?:'+sp('대표자')+'(?:\\s*'+sp('성명')+')?|'+sp('성명')+')',
  biztype:sp('업태'),bizitem:sp('종목')};
var CERT_CUT=new RegExp('(?:'+[CERT_LAB.sangho,CERT_LAB.rep,CERT_LAB.biztype,CERT_LAB.bizitem].concat(
  ['생년월일','개업연월일','법인등록번호','주민등록번호','사업장소재지','본점소재지','사업의종류','발급사유','공동사업자','전자우편','등록번호'].map(sp)).join('|')+')');
function certClean(v){
  v=(v||'').split(CERT_CUT)[0].replace(/^[\s:：;.,·|_\-]+|[\s:：;.,·|_\-]+$/g,'');
  if(/^(\S\s)+\S$/.test(v))v=v.replace(/\s/g,'');   /* 「테 스 트」처럼 한 글자씩 띄어 읽힌 것 */
  return v;
}
function certGrab(lines,lab){
  var re=new RegExp(lab+'\\s*[:：;]?\\s*(.*)'),out=[];
  lines.forEach(function(l){var m=l.match(re);if(m){var v=certClean(m[1]);if(v&&out.indexOf(v)<0)out.push(v);}});
  return out;
}
function bizCheck(d){
  var w=[1,3,7,1,3,7,1,3,5],s=0;for(var i=0;i<9;i++)s+=d[i]*w[i];
  s+=Math.floor(d[8]*5/10);return (10-s%10)%10===d[9];
}
function parseCert(lines){
  lines=lines.map(function(l){return l.replace(/[\u0000-\u001f ]/g,' ').replace(/\s+/g,' ').trim();});
  var all=lines.join('\n'),flat=all.replace(/\s+/g,''),o={};
  /* 앞이 숫자가 아닌 자리만(법인등록번호 110111-1234567 속을 집지 않게). 옛 사파리 때문에 (?<!) 는 안 쓴다 */
  var nums=[],re=/(^|\D)(\d{3})\s*[-–—.]?\s*(\d{2})\s*[-–—.]?\s*(\d{5})(?!\d)/g,m;
  while((m=re.exec(all)))nums.push(m[2]+'-'+m[3]+'-'+m[4]);
  var ok=nums.filter(function(n){return bizCheck(n.replace(/-/g,'').split('').map(Number));});
  if(ok.length||nums.length)o.bizno=(ok[0]||nums[0]);
  var bizBad=!ok.length&&nums.length>0;   /* 검증숫자가 안 맞는 번호뿐 — 한 글자를 잘못 읽었을 가능성이 크다 */
  var sh=certGrab(lines,CERT_LAB.sangho)[0];if(sh){o.sangho=sh;o.name=sh;}
  var rp=certGrab(lines,CERT_LAB.rep)[0];if(rp)o.rep=rp;
  var bt=certGrab(lines,CERT_LAB.biztype);if(bt.length)o.biztype=bt.join(', ');
  var bi=certGrab(lines,CERT_LAB.bizitem);if(bi.length)o.bizitem=bi.join(', ');
  if(/법인사업자|법인등록번호|법인명/.test(flat))o.corp='법인';
  else if(/개인사업자|일반과세자|간이과세자|면세사업자|생년월일|주민등록번호/.test(flat))o.corp='개인';
  else if(o.bizno){var mid=+o.bizno.substr(4,2);if(mid>=81&&mid<=88)o.corp='법인';else if(mid<80)o.corp='개인';}
  return {vals:o,bizBad:bizBad};
}
function uploadCert(s,file,say){
  say('사업자등록증을 읽는 중입니다.');
  certLines(file,say).then(function(lines){
    var pc=parseCert(lines),got=pc.vals;
    if(BYKEY[cur]!==s)return;
    var keys=['sangho','name','bizno','rep','corp','biztype','bizitem'];
    var lab=function(k){return s.fields.filter(function(f){return f.k===k;})[0].label;};
    var hit=keys.filter(function(k){return got[k];}),miss=keys.filter(function(k){return !got[k];});
    if(!hit.length){say('사업자등록증 내용을 읽지 못했습니다. 더 밝고 반듯하게 찍은 사진이나 PDF 로 다시 올려 주세요.',true);return;}
    form.fill(got,[]);
    var bizE=got.bizno?bizErr(got.bizno):'';   /* 읽은 번호도 손으로 넣은 번호와 같은 검사(v12) */
    say('사업자등록증에서 '+hit.map(lab).join('·')+' 칸을 채웠습니다.'+(bizE?' '+bizE+' 고쳐 주세요.':'')+(pc.bizBad?' 사업자번호가 틀린 번호로 읽혔습니다 — 꼭 고쳐 주세요.':'')+(miss.length?' 못 읽은 칸('+miss.map(lab).join('·')+')은 직접 입력하세요.':'')+' 잘못 읽은 글자가 있을 수 있으니 확인하고 저장을 누르세요.');
  }).catch(function(e){
    console.warn('사업자등록증 읽기 실패',e);
    say(e&&e.message==='script'?'읽기 도구를 불러오지 못했습니다. 인터넷 연결을 확인해 주세요.':'파일을 읽지 못했습니다. PDF 나 사진(jpg · png · heic) 파일인지 확인해 주세요.',true);
  });
}
function recBody(s,r){
  var dl=h('dl',{});
  var chg=hasEdit(r)?r.edit.changed:[];   /* v34 수정대기: 바뀐 칸은 굵게 + 이전 값 줄긋기 */
  edF(s).forEach(function(f){   /* v40 분류: 순서·비고(수정 칸)도 값이 있으면 보인다 */
    var c=chg.indexOf(f.k)>=0;
    if(c){dl.append(h('dt',{},f.label),h('dd',{class:'chg'},isEmpty(r.edit.before[f.k])?null:h('s',{},show(r.edit.before[f.k])),show(r[f.k])||'(비움)'));return;}
    if(!isEmpty(r[f.k])&&r[f.k]!==false){dl.append(h('dt',{},f.label),h('dd',{},show(r[f.k])));}
  });
  if(s.recNos)s.recNos(r).forEach(function(x){if(!isEmpty(x[1]))dl.append(h('dt',{},x[0]),h('dd',{},show(x[1])));});   /* v80 영림원 번호 */
  var parts=[dl];
  if(s.rowFields&&(r.rows||[]).length){
    var th=h('tr',{},s.rowFields.map(function(f){return h('th',{},f.label);}));
    var trs=r.rows.map(function(row){return h('tr',{},s.rowFields.map(function(f){return h('td',{class:f.type==='number'?'n':''},show(row[f.k]));}));});
    parts.push(h('div',{class:'tw'},h('table',{},h('thead',{},th),h('tbody',{},trs))));
  }
  if(s.key==='itemmats'){   /* v57 앞 단계에서 만든 공정 표·소요자재 표 */
    if((r.procs||[]).length)dl.append(h('dt',{},'공정'),h('dd',{},r.procs.map(function(x){return x.seq+' '+x.proc;}).join(' → ')));
    if((r.mats||[]).length){var mc=[['kind','구분'],['proc','투입공정'],['ccode','자재번호'],['cname','자재명'],['cspec','규격'],['inunit','투입단위'],['qn','소요량(분자)'],['qd','소요량(분모)'],['supply','조달구분'],['srev','반제품공정차수']];
      parts.push(h('div',{class:'tw'},h('table',{},h('thead',{},h('tr',{},mc.map(function(c){return h('th',{},c[1]);}))),h('tbody',{},r.mats.concat(r.wips||[]).map(function(m){return h('tr',{},mc.map(function(c){return h('td',{},c[0]==='kind'?(m.wipProc?h('span',{class:'imwip'},h('span',{class:'tag'},'재공품'),'← '+m.wipProc):'자재'):show(m[c[0]]));}));})))));}
  }
  return parts;
}
/* v13 대기·오류 건 고르기·지우기. 진행중·완료는 영림원에 들어갔거나 들어가는 중이라 대상이 아니다. */
var picked={};   /* 단계 키 → {문서 id → 1}. renderList 가 그 단계의 대기·오류 건만 남긴다 */
function canDel(r){return ((r.status==='대기'||r.status==='오류')&&!r.edit&&!r.stage&&!ylwNoOf(r))||ylwGone(r);}   /* v104 영림원에 없음(완료인데 영림원 조회에 없음)도 지울 수 있다 */
/* v104 불러오기 때 입력 작업자가 단 표시: 읽은 범위 안에서 폼에는 완료로 있는데 영림원 조회에 없음. 다음 불러오기에서 다시 보이면 작업자가 지운다 */
function ylwGone(r){return !!(r&&r.ylwGone&&r.status==='완료');}   /* v80 stage 가 있는 구매 입력은 영림원에 일부 들어간 것 — 지우지 않는다 */   /* v34: 수정 중 오류(edit 있음)는 영림원에 이미 있는 품목 — 지우지 않는다 */
/* v103 영림원이 준 번호가 하나라도 있으면 영림원에 일부 들어간 문서 — 지우지 않는다 */
function ylwNoOf(r){return !!((r.all?'':r.planNo)||r.reqno||r.apprno||(r.pos&&r.pos.length)||r.dlvno||r.dlvNo||r.inNo||r.outNo||(r.rows||[]).some(function(x){return x&&(r.all?(x.dlvNo||x.inNo||x.outNo):(x.workNo||x.orderNo));}));}   /* v171 전 공정 납품 문서 줄의 workNo·orderNo 는 발주에서 옮긴 값 */
/* v103 함께 만든 문서 묶음: 뒤 문서가 앞 문서를 가리키면 앞 문서는 못 지운다(뒤 문서 먼저) */
var DEL_KIDS={imporders:[['imppays','poId']],imppays:[['impinvs','payId']],impinvs:[['impbls','invId']],impbls:[['impins','blId']],purreqs:[['purapprs','reqId']],purapprs:[['purords','apprId']],purords:[['purdelvs','purId']],purchases:[['purdelvs','purId']],purdelvs:[['purcalcs','dlvId']],prods:[['proddlvs','prodId'],['prodmoves','prodId']]};
/* v216 완료 문서 지우기(사장님 11-13 「테스트 관련 모든 기록을 입력폼에서 지웁니다」): 폼 문서만 지운다 — 영림원 기록은 그대로. 뒤 문서(DEL_KIDS)가 남아 있으면 못 지운다 */
var DONE_DEL={purchases:1,purdelvs:1,purcalcs:1,prods:1,proddlvs:1,imporders:1,imppays:1,impinvs:1,impbls:1,impins:1,purreqs:1,purapprs:1,purords:1,purprices:1};   /* v217 수입 5단계 · 구매 나머지 */
function canDelDone(r){return !!(r&&r.status==='완료'&&!ylwGone(r));}
function delOkDone(s,r){
  if(!DONE_DEL[s.key]||!canDelDone(r)||!canCol('erp_'+s.key,'d'))return false;
  if(s.key==='purdelvs'&&r.ship)return false;   /* v269 구매발주납품 관리가 저절로 만든 구매납품(recv_<배송 열쇠>)은 지우면 pdmDlvSync 가 대기로 다시 만들어 영림원에 두 번 들어감 → 완료 삭제·체크 칸 없음(정산이 붙은 예전 완료 건과 같게) */
  return !(DEL_KIDS[s.key]||[]).some(function(k){return (data[k[0]]||[]).some(function(x){return x[k[1]]===r.id;});});
}
function delOk(s,r){
  if(!canDel(r))return false;
  if((DEL_KIDS[s.key]||[]).some(function(k){return (data[k[0]]||[]).some(function(x){return x[k[1]]===r.id;});}))return false;
  if(s.key==='materials'){var c=clsT(r.code);if(c&&['boms','itemmats'].some(function(k){return (data[k]||[]).some(function(x){return hasEdit(x)&&x.edit.swap&&x.edit.swap.to&&clsT(x.edit.swap.to.code)===c;});}))return false;}   /* v97 엣지필름 바꾸기가 기다리는 새 필름 */
  return true;
}
/* v103 모든 등록 메뉴 공용: 「선택 삭제 N건」·「대기·오류 모두 삭제」 단추 줄 + 줄마다 체크 칸. dels = 지울 수 있는 문서 */
function delKit(s,dels,gone){   /* v216 gone===2 = 완료 문서 */   /* v104 gone = 「영림원에 없음」 묶음용(따로 고르고 단추 글자만 다름) */
  if(!canCol('erp_'+s.key,'d'))dels=[];   /* v115 삭제 권한 없으면 단추·체크 칸 없음 */
  var pkk=s.key+(gone===2?'#done':gone?'#gone':''),keep={},pk0=picked[pkk]||{};
  dels.forEach(function(r){if(pk0[r.id])keep[r.id]=1;});picked[pkk]=keep;
  var sel=function(){return dels.filter(function(r){return keep[r.id];});};
  var selBtn=h('button',{type:'button',class:'btn small',on:{click:function(){delMany(s,sel(),gone);}}});
  var drawSel=function(){var n=sel().length;selBtn.hidden=!n;selBtn.textContent=(gone===2?'완료 선택 삭제 ':'선택 삭제 ')+n+'건';};
  drawSel();
  return {bar:dels.length?h('div',{class:'delbar'},selBtn,h('button',{type:'button',class:'btn small',on:{click:function(){delMany(s,dels,gone);}}},gone===2?'완료 모두 삭제':gone?'영림원에 없음 모두 삭제':'대기·오류 모두 삭제')):null,
    pk:function(r){if(dels.indexOf(r)<0)return null;
      var c=h('input',{type:'checkbox',class:'pk','aria-label':'선택',on:{click:function(e){e.stopPropagation();},change:function(){if(c.checked)keep[r.id]=1;else delete keep[r.id];drawSel();}}});
      c.checked=!!keep[r.id];return c;}};
}
function delMany(s,rows,mode){
  var okF=mode===2?canDelDone:canDel;
  if(!db){flash('저장소에 연결되지 않아 지울 수 없습니다.',true);return;}
  if(!rows.length)return;
  if(!confirm(mode===2?s.title+' 완료 '+rows.length+'건을 폼에서 지웁니다. 영림원 기록은 지워지지 않습니다. 되돌릴 수 없습니다.':s.title+' '+rows.length+'건을 지웁니다. 되돌릴 수 없습니다.'))return;
  Array.prototype.forEach.call(document.querySelectorAll('.delbar .btn'),function(b){b.disabled=true;});
  Promise.all(rows.map(function(r){
    return db.collection('erp_'+s.key).doc(r.id).deleteIf(okF).then(function(x){if(x===true&&r.docs)Object.keys(r.docs).forEach(function(k){db.collection('erp_purcalcdocs').doc(r.id+'_'+k).delete().catch(function(e){console.warn('서류 삭제 실패',e);});});return x;}).catch(function(e){console.warn('삭제 실패',e);return null;});   /* v232 정산 서류도 */
  })).then(function(res){
    nwDropRows(s.key,rows.filter(function(x,i){return res[i]===true;}));   /* v536 지운 영림원품목등록 줄 = 보내기에서도 뺌 */
    var done=res.filter(function(x){return x===true;}).length,kept=res.filter(function(x){return x===false;}).length,fail=res.filter(function(x){return x==null;}).length;
    picked[s.key]={};picked[s.key+'#gone']={};picked[s.key+'#done']={};
    if(data[s.key])data[s.key]=data[s.key].filter(function(r){return !rows.some(function(x,i){return x.id===r.id&&res[i]===true;});});
    renderList();renderNav();renderSum();if(impDraw)impDraw();if(ifRefresh)ifRefresh();   /* v103 불러오기 요청·생산 카드도 다시 그림 */
    flash(done+'건을 지웠습니다.'+(kept?' '+kept+'건은 그 사이 '+(mode===2?'바뀌어':'진행중·완료로 바뀌어')+' 남겼습니다.':'')+(fail?' '+fail+'건은 지우지 못했습니다. 잠시 뒤 다시 시도해 주세요.':''),!!fail);
  });
}
/* ---------- v274 거래처 분류 — 워크센터 보내기 ----------
   사장님 11-16 「입력폼 거래처등록에 현재 불러온거래처를 분류하는 기능을 만들어줘 첫번째기능은 워크센터 보내기야 저장된 업체를 체크해서 보내기 버튼 누르면 워크센터등록의 목록이 되도록해줘」.
   거래처등록 저장한 항목(불러온 것 포함) 줄 체크 칸 + 「전체 선택」 + 「워크센터 보내기 N건」 → 체크한 거래처마다 erp_workcenters 대기 문서 하나(stepAdd = 보통 저장 길, 깨우미 신호 포함).
   ⚠ 임시(11-16 erp_workcenters 17건을 보고 정함): 워크센터 = 외주거래처 = 거래처명 그대로 · 창고 6칸 = 거래처명(사장님-규칙 10-31 「창고 6칸 같은 이름」) · 워크센터구분 사외외주 · 나머지 칸 = 워크센터등록 칸 처음 값.
   이미 있음 = 워크센터등록(오류·불러온 것 포함 모든 문서)에 워크센터 또는 외주거래처가 그 거래처명인 문서 → 만들지 않음. 같은 이름 거래처를 두 개 골라도 하나만.
   삭제 체크 칸이 있는 줄(대기·오류)은 그 칸 하나를 같이 쓴다(체크 = 삭제 선택 + 보내기 선택). 영림원에는 안 씀. */
var vwcBusy=false;
function vwcName(r){return String(r&&r.name||'').trim();}
function vwcOf(r){var n=vwcName(r);if(!n)return null;return (data.workcenters||[]).filter(function(w){return String(w.name||'').trim()===n||String(w.vendor||'').trim()===n;})[0]||null;}
function vwcChip(r){var w=vwcOf(r);if(!w)return null;return h('span',{class:'chip vwc',title:'워크센터 '+(w.name||'')+' · '+(w.status||'대기')},w.status==='완료'?'워크센터 있음':'워크센터 보냄');}
function vwcDoc(r){
  var s=BYKEY.workcenters,n=vwcName(r),v={};
  s.fields.forEach(function(f){v[f.k]=fieldDef(f);});
  Object.assign(v,{name:n,vendor:n,kind:'사외외주',whMat:n,whProd:n,whDeliv:n,whSite:n,whIn:n,whSemi:n});
  v=normVals(s,v);v.sentFrom='거래처등록';v.vendorId=r.id||'';v.tmpRule='임시(v274): 워크센터·외주거래처·창고 6칸 = 거래처명, 워크센터구분 = 사외외주';
  return v;
}
function vwcKit(rows){
  if(!canCol('erp_workcenters','w'))return {bar:null,pk:function(r,c){return c;}};
  var keep=picked['vendors#wc']||{},ids={};rows.forEach(function(r){ids[r.id]=1;});
  Object.keys(keep).forEach(function(k){if(!ids[k])delete keep[k];});picked['vendors#wc']=keep;
  var boxes=[];
  var sel=function(){return rows.filter(function(r){return keep[r.id];});};
  var all=h('input',{type:'checkbox',class:'pk','aria-label':'전체 선택',on:{change:function(){var v=all.checked;
    boxes.forEach(function(c){if(c.checked!==v){c.checked=v;c.dispatchEvent(new Event('change'));}});draw();}}});
  var btn=h('button',{type:'button',class:'btn small',on:{click:function(){vwcSend(sel());}}});
  function draw(){var n=sel().length;btn.textContent='워크센터 보내기'+(n?' '+n+'건':'');btn.disabled=!n||vwcBusy;
    all.checked=!!rows.length&&n===rows.length;all.indeterminate=n>0&&n<rows.length;}
  draw();
  return {bar:rows.length?h('div',{class:'delbar vwcbar'},h('label',{class:'vwcall'},all,'전체 선택'),btn):null,
    pk:function(r,c){
      if(!c)c=h('input',{type:'checkbox',class:'pk','aria-label':'선택',on:{click:function(e){e.stopPropagation();}}});
      if(keep[r.id]&&!c.checked){c.checked=true;c.dispatchEvent(new Event('change'));}
      else if(c.checked)keep[r.id]=1;
      c.addEventListener('change',function(){if(c.checked)keep[r.id]=1;else delete keep[r.id];draw();});
      boxes.push(c);draw();return c;}};
}
function vwcSend(rows){
  if(!db){flash('저장소에 연결되지 않아 보낼 수 없습니다.',true);return;}
  if(vwcBusy||!rows.length)return;
  if(data.workcenters==null){flash('워크센터등록 목록을 아직 읽지 못했습니다. 잠시 뒤 다시 눌러 주세요.',true);return;}
  var s=BYKEY.workcenters,made=[],had=[],bad=[],seen={},noOut=0;
  vwcBusy=true;renderList();
  freshCheck().then(function(old){
    if(old){vwcBusy=false;renderList();flash(old,true);return;}
    return rows.reduce(function(p,r){return p.then(function(){
      var n=vwcName(r);
      if(!n){bad.push('(이름 없음)');return;}
      if(seen[n]||vwcOf(r)){had.push(n);return;}
      seen[n]=1;
      return stepAdd(s,vwcDoc(r)).then(function(x){dataPut('workcenters',x.doc,{id:x.id});made.push(n);
        if((r.kinds||[]).indexOf('외주가공거래처')<0)noOut++;},function(e){bad.push(n+'('+errText(e)+')');});
    });},Promise.resolve()).then(function(){
      vwcBusy=false;picked['vendors#wc']={};picked.vendors={};
      renderList();renderNav();renderSum();
      flash('워크센터등록 '+made.length+'건 만듦 · 이미 있음 '+had.length+'건 건너뜀'+(had.length?'('+had.join(', ')+')':'')+'.'+
        (noOut?' 외주가공거래처 아님 '+noOut+'건.':'')+(bad.length?' 못 만듦 '+bad.length+'건: '+bad.join(', ')+'.':''),!!bad.length);
    });
  });
}
/* ---------- v275 저장한 항목 「시트로 보기」(공용) ----------
   사장님 11-16 「거래처등록 저장된 각거래처와 내부내용이 시트로 펼쳐져서 시트형식으로 모든 거래처 내용을 볼 수 있게 해줘」 · 「워크센터도 저장목록 시트로 보이게 해줘」.
   LSHEET_STEPS 에 단계 키를 넣으면 그 메뉴 저장한 항목 머리에 「시트로 보기」 단추 → 카드 대신 표(한 줄 = 문서 하나).
   열 = 체크·첫 칸 recTitle(붙박이) · 그 단계 fields 칸 이름 그대로 · 상태 · 단계별 더한 열(more). 보기만(고치기는 카드 「수정」 그대로).
   찾기 = 모든 열 글자 · 머리 누르면 정렬(오름 → 내림). 표 상자 .tw(높이 60vh 안 · 가로 스크롤은 상자 안만 · 머리 줄 붙박이). 체크 칸 = 카드와 같은 kit.pk(삭제·워크센터 보내기 같이). 영림원에 없음·지난 자료는 표 아래 그대로. */
/* v276 표 위 가로 스크롤 줄(공용) — 폰(아이폰 사파리는 막대 모양을 못 바꿔 늘 숨음)·맥 오버레이 막대에서도 늘 보이는 줄.
   hbarFor(tw) = 표 상자 위에 두는 줄 하나: 손잡이 길이 = 보이는 폭 비율 · 표를 밀면 따라감 · 줄을 끌거나 누르면 표가 감 · 넘침 없으면 감춤. */
function hbarFor(tw){
  var th=h('div',{class:'hbar-t'}),bar=h('div',{class:'hbar','aria-hidden':'true'},th),drag=null;
  function sync(){var sw=tw.scrollWidth,cw=tw.clientWidth;bar.hidden=!(sw>cw+1);if(bar.hidden)return;
    var bw=bar.clientWidth||cw,tw2=Math.max(36,bw*cw/sw);th.style.width=tw2+'px';th.style.transform='translateX('+((bw-tw2)*tw.scrollLeft/(sw-cw))+'px)';}
  function to(x){var sw=tw.scrollWidth,cw=tw.clientWidth,bw=bar.clientWidth,tw2=th.offsetWidth;if(bw<=tw2)return;tw.scrollLeft=Math.max(0,Math.min(1,x/(bw-tw2)))*(sw-cw);}
  tw.addEventListener('scroll',sync,{passive:true});
  bar.addEventListener('pointerdown',function(e){var r=bar.getBoundingClientRect(),tl=th.getBoundingClientRect();
    drag=e.target===th?e.clientX-tl.left:th.offsetWidth/2;to(e.clientX-r.left-drag);try{bar.setPointerCapture(e.pointerId);}catch(x){}e.preventDefault();});
  bar.addEventListener('pointermove',function(e){if(drag==null)return;to(e.clientX-bar.getBoundingClientRect().left-drag);});
  ['pointerup','pointercancel'].forEach(function(n){bar.addEventListener(n,function(){drag=null;});});
  if(window.ResizeObserver)new ResizeObserver(sync).observe(tw);else window.addEventListener('resize',sync);
  requestAnimationFrame(sync);setTimeout(sync,300);bar._sync=sync;
  return bar;
}
var LSHEET={};   /* 단계 키 → {on,q,k,dir,inp} */
/* v347 사장님 「아니 모든 완료 건 시트로 보기 만들어」 — 나머지 메뉴도 완료 건 시트(보기만, 같은 표). 첫 칸 이름 = 그 메뉴 저장 목록 이름(recTitle)이 쓰는 칸 이름(lshFirst) · 많은 메뉴(WIN)는 지금 읽은 범위(이번 기간·미완료 + 「지난 자료 보기」로 고른 달)만 */
function LSH_DONE(r){return r.status==='완료';}
var LSHEET_STEPS={
  materials:{only:LSH_DONE,note:'영림원 등록완료만'},
  processes:{only:LSH_DONE,note:'영림원 등록완료만'},   /* v348 사장님 「구매자재 일괄등록에 있는 각 입력의 완료 값 입력폼의 해당 위치로 보내. 다른 메뉴도 모두 마찬가지로」 — 8 메뉴 아래 「저장한 공정」(구매+가공품목이 넣은 공정 포함)도 시트 */
  flows:{only:LSH_DONE,note:'영림원 등록완료만'},
  boms:{only:LSH_DONE,note:'영림원 등록완료만'},
  itemflows:{only:LSH_DONE,note:'영림원 등록완료만'},
  itemmats:{only:LSH_DONE,note:'영림원 등록완료만'},
  itemwcs:{only:LSH_DONE,note:'영림원 등록완료만'},
  contracts:{only:LSH_DONE,note:'영림원 등록완료만'},
  imporders:{only:LSH_DONE,note:'영림원 등록완료만'},
  imppays:{only:LSH_DONE,note:'영림원 등록완료만'},
  impinvs:{only:LSH_DONE,note:'영림원 등록완료만'},
  impbls:{only:LSH_DONE,note:'영림원 등록완료만'},
  impins:{only:LSH_DONE,note:'영림원 등록완료만'},
  purprices:{only:LSH_DONE,note:'영림원 등록완료만'},
  purreqs:{only:LSH_DONE,note:'영림원 등록완료만'},
  purapprs:{only:LSH_DONE,note:'영림원 등록완료만'},
  purords:{only:LSH_DONE,note:'영림원 등록완료만'},
  purchases:{only:LSH_DONE,note:'영림원 등록완료만'},
  purdelvs:{only:LSH_DONE,note:'영림원 등록완료만'},
  pomods:{only:LSH_DONE,note:'영림원 등록완료만'},
  purcalcs:{only:LSH_DONE,note:'영림원 등록완료만'},
  prods:{only:LSH_DONE,note:'영림원 등록완료만'},
  proddlvs:{only:LSH_DONE,note:'영림원 등록완료만'},
  setitems:{only:LSH_DONE,note:'영림원 등록완료만'},
  depts:{first:'부서명'},   /* v333 */
  items:{first:'품명',only:function(r){return r.status==='완료';},note:'영림원 등록완료만'},   /* v339 사장님 11-26 「입력폼 품목등록 완료된 품목을 시트로 보기 등으로 확인할 수 있게 해」 — 분류(v302)와 같은 완료만 · 보기만 */
  warehouses:{first:'창고명'},   /* v325 */
  vendors:{more:[['워크센터',function(r){var w=vwcOf(r);return w?(w.status==='완료'?'있음':'보냄'):'';}]]},
  classes:{first:'소분류',only:function(r){return r.status==='완료';},note:'영림원 등록완료만'},   /* v294 사장님 「이 완료된 대중소정의를 볼 수 있게 해주세요」 — 분류 저장한 항목을 시트로 · 보기만. v302 사장님 11-20 「실제 영림원에 등록된 실제 대중소 분류만 나오게 해줘 여기는 실제등록완료된것만 보이는 곳이거든」 → 완료만(대기·수정대기·오류 빼고, 영림원에 없음은 원래 빠짐) */
  workcenters:{more:[['보낸 거래처',function(r){if(r.sentFrom!=='거래처등록')return '';var v=(data.vendors||[]).filter(function(x){return x.id===r.vendorId;})[0];return v?(v.name||v.sangho||''):(r.vendor||'');}]]}};
function lsheetOn(s){return !!(LSHEET_STEPS[s.key]&&LSHEET[s.key]&&LSHEET[s.key].on);}
function lsheetBtn(s){
  if(!LSHEET_STEPS[s.key])return null;
  var on=lsheetOn(s);
  return h('div',{class:'delbar'},h('button',{type:'button',class:'btn small','aria-pressed':on?'true':'false',on:{click:function(){var o=LSHEET[s.key]||(LSHEET[s.key]={});o.on=!o.on;renderList();}}},on?'카드로 보기':'시트로 보기'));
}
function lshFirst(s){   /* v347 첫 칸 이름 = recTitle 이 읽는 칸(r.x)의 칸 이름 · recTitle 없으면 첫 칸 · 이미 있던 메뉴(first 있음)는 안 씀 */
  if(!LSHEET_STEPS[s.key]||!LSHEET_STEPS[s.key].only||LSHEET_STEPS[s.key].note!=='영림원 등록완료만'||s.key==='classes'||s.key==='items')return '';
  var all=(s.fields||[]).concat(Array.isArray(s.rowFields)?s.rowFields:[]),lab=function(k){var f=all.filter(function(x){return x.k===k;})[0];return f?f.label:'';};
  if(!s.recTitle)return s.fields[0]?s.fields[0].label:'';
  var ks=[],m,re=/r\.(\w+)/g,t=String(s.recTitle);while((m=re.exec(t))){if(ks.indexOf(m[1])<0&&lab(m[1]))ks.push(m[1]);}
  return ks.map(lab).join(' · ');
}
function lsheetCols(s){
  var c=[{lab:LSHEET_STEPS[s.key].first||lshFirst(s)||(s.fields[0]&&s.recTitle?(s.key==='workcenters'?'워크센터':'거래처명'):'이름'),v:function(r){return (s.recTitle?s.recTitle(r):(s.fields[0]?show(r[s.fields[0].k]):''))||'';},first:1}];
  s.fields.forEach(function(f){if(c[0].lab===f.label)return;c.push({lab:f.label,v:function(r){return show(r[f.k]);}});});
  c.push({lab:'상태',v:function(r){return stOf(r);},st:1});
  (LSHEET_STEPS[s.key].more||[]).forEach(function(m){c.push({lab:m[0],v:m[1]});});
  return c;
}
function lsheetDraw(s,listBox,head,rows,kit,tail){
  var o=LSHEET[s.key],cols=lsheetCols(s);
  var old=listBox.querySelector('.lsheet .tw'),sx=old?old.scrollLeft:0,sy=old?old.scrollTop:0;
  var foc=!!o.inp&&document.activeElement===o.inp,ss=foc?o.inp.selectionStart:0;   /* 칸을 옮기기 전에 봐야 함(옮기면 초점이 풀림) */
  if(!o.inp)o.inp=h('input',{type:'search',autocomplete:'off',placeholder:'찾기','aria-label':s.title+' 시트 찾기',on:{input:function(){o.q=o.inp.value;renderList();}}});
  var q=String(o.q||'').trim().toLowerCase();
  var qw=q.split(/\s+/).filter(Boolean);   /* v565 사장님 「이미등록된 동일한 자재가 왜 등록완료에서 검색이 안되었는지」 — 찾기 = 띄어 친 낱말이 모두 그 줄(어느 칸이든) 안에 있으면(「백색코 재단」 → 백색코/443-72 재단) */
  var vis=rows.filter(function(r){if(!qw.length)return true;var all=cols.map(function(c){return String(c.v(r));}).join(' ').toLowerCase();return qw.every(function(w){return all.indexOf(w)>=0;});});
  if(o.k!=null&&cols[o.k]){var c=cols[o.k],d=o.dir<0?-1:1;
    vis=vis.slice().sort(function(x,y){var a=String(c.v(x)),b=String(c.v(y)),na=Number(a),nb=Number(b);
      if(a!==''&&b!==''&&isFinite(na)&&isFinite(nb))return (na-nb)*d;return a.localeCompare(b,'ko')*d;});}
  var ths=cols.map(function(c,i){
    var srt=o.k===i?(o.dir<0?'descending':'ascending'):'none';
    return h('th',{class:c.first?'lsh-m':'','aria-sort':srt},h('button',{type:'button',class:'lsh-sort',on:{click:function(){if(o.k===i)o.dir=-(o.dir||1);else{o.k=i;o.dir=1;}renderList();}}},c.lab,o.k===i?(o.dir<0?' ▾':' ▴'):''));});
  var trs=vis.map(function(r){
    return h('tr',{},cols.map(function(c,i){var v=c.v(r);
      if(c.first)return h('td',{class:'lsh-m'},h('div',{class:'lsh-mw'},kit.pk(r)||'',h('b',{},v||'(이름 없음)')));
      if(c.st)return h('td',{},h('span',{class:'chip '+v},v));
      return h('td',{class:String(v).length>24?'w':''},v);}));});
  var tw=h('div',{class:'tw lsheetbox'},h('table',{},h('thead',{},h('tr',{},ths)),h('tbody',{},trs.length?trs:[h('tr',{},h('td',{colspan:cols.length},q?'「'+o.q.trim()+'」에 맞는 줄이 없습니다.':'없습니다.'))])));
  var hb=hbarFor(tw);   /* v276 표 위 가로 스크롤 줄 */
  var box=h('div',{class:'lsheet'},h('div',{class:'lsearch'},o.inp),h('div',{class:'lsinfo'},h('span',{},(q?'찾음 '+vis.length+' / ':'')+(LSHEET_STEPS[s.key].note?LSHEET_STEPS[s.key].note+' ':'전체 ')+rows.length+'건')),hb,tw);
  listBox.replaceChildren.apply(listBox,[head,box].concat(tail.filter(Boolean)));
  tw.scrollLeft=sx;tw.scrollTop=sy;
  hb._sync();
  if(foc){o.inp.focus();try{o.inp.setSelectionRange(ss,ss);}catch(e){}}
}
/* v303 사장님 11-20 「완료된 대중소분류가 왜 ㅈ따위 화면구성인지 모르겠다 완료된 대중소 보는 화면구성 좀 상식적으로 바꿔줘」
   → 분류 「시트로 보기」 = 품목구분 탭(제상품·자재, 옆 숫자 = 건수) · 찾기 칸 하나 · 표 대분류 → 중분류 → 소분류(같은 대·중분류는 한 칸으로 묶음, 이름 옆 영림원 코드, 코드 순).
   완료만(v302 only). 코드 = ylwCode 「대/중/소」, 비었으면(11-17 보드매입현황 6건) agentNote 「… 2006008 > … 2005023 > … 2004073」, 대·중 코드는 같은 이름 문서에서 빌림. */
var CLST={kind:'제상품',q:'',inp:null};
function clsCodes(r){var c=clsT(r.ylwCode).split('/');if(c.length===3&&c.every(function(x){return /^\d+$/.test(clsT(x));}))return c.map(clsT);
  var m=String(r.agentNote||'').match(/(\d{7})\s*>[^>]*?(\d{7})\s*>[^>]*?(\d{7})/);return m?[m[1],m[2],m[3]]:['','',''];}
function clsTreeDraw(listBox,head,rows,tail){
  var o=CLST;
  var old=listBox.querySelector('.clstree .tw'),sx=old?old.scrollLeft:0,sy=old?old.scrollTop:0;
  var foc=!!o.inp&&document.activeElement===o.inp,ss=foc?o.inp.selectionStart:0;
  if(!o.inp)o.inp=h('input',{type:'search',autocomplete:'off',placeholder:'찾기','aria-label':'분류 찾기',on:{input:function(){o.q=o.inp.value;renderList();}}});
  var q=String(o.q||'').trim().toLowerCase();
  var L=rows.map(function(r){var c=clsCodes(r);return {k:clsT(r.kind),b:clsT(r.big),m:clsT(r.mid),n:clsT(r.name),c:c};});
  var bc={},mc={};
  L.forEach(function(x){if(x.c[0])bc[x.k+'|'+x.b]=x.c[0];if(x.c[1])mc[x.k+'|'+x.b+'|'+x.m]=x.c[1];});
  L.forEach(function(x){x.cb=x.c[0]||bc[x.k+'|'+x.b]||'';x.cm=x.c[1]||mc[x.k+'|'+x.b+'|'+x.m]||'';x.cs=x.c[2]||'';});
  function hit(x){return !q||[x.b,x.m,x.n,x.cb,x.cm,x.cs].some(function(v){return v.toLowerCase().indexOf(q)>=0;});}
  var tabs=h('div',{class:'wcpicks clstabs',role:'tablist','aria-label':'품목구분'},['제상품','자재'].map(function(k){var on=k===o.kind,n=L.filter(function(x){return x.k===k&&hit(x);}).length;
    return h('button',{type:'button',role:'tab',class:'btn small'+(on?' primary':''),'aria-selected':on?'true':'false',on:{click:function(){if(!on){o.kind=k;renderList();}}}},k+' '+n);}));
  function cc(a,b){return a===b?0:!a?1:!b?-1:a<b?-1:1;}
  var V=L.filter(function(x){return x.k===o.kind&&hit(x);}).sort(function(x,y){
    return cc(x.cb,y.cb)||x.b.localeCompare(y.b,'ko')||cc(x.cm,y.cm)||x.m.localeCompare(y.m,'ko')||cc(x.cs,y.cs)||x.n.localeCompare(y.n,'ko');});
  function cell(cls,name,code,span){return h('td',{class:cls,rowspan:span>1?String(span):null},h('span',{class:'clsn'},name||'(이름 없음)'),code?h('span',{class:'clsc'},code):null);}
  var trs=[];
  V.forEach(function(x,i){var p=V[i-1],nb=!p||p.b!==x.b,nm=nb||p.m!==x.m,tds=[],j;
    if(nb){for(j=i+1;j<V.length&&V[j].b===x.b;j++);tds.push(cell('clsb',x.b,x.cb,j-i));}
    if(nm){for(j=i+1;j<V.length&&V[j].b===x.b&&V[j].m===x.m;j++);tds.push(cell('clsm',x.m,x.cm,j-i));}
    tds.push(cell('clss',x.n,x.cs,1));
    trs.push(h('tr',{class:i&&nb?'clsnb':(i&&nm?'clsnm':null)},tds));});
  var tw=h('div',{class:'tw clstreebox'},h('table',{},h('thead',{},h('tr',{},h('th',{},'대분류'),h('th',{},'중분류'),h('th',{},'소분류'))),
    h('tbody',{},trs.length?trs:[h('tr',{},h('td',{colspan:'3'},q?'「'+o.q.trim()+'」에 맞는 줄이 없습니다.':'없습니다.'))])));
  var hb=hbarFor(tw);
  var box=h('div',{class:'lsheet clstree'},tabs,h('div',{class:'lsearch'},o.inp),hb,tw);
  listBox.replaceChildren.apply(listBox,[head,box].concat(tail.filter(Boolean)));
  tw.scrollLeft=sx;tw.scrollTop=sy;
  hb._sync();
  if(foc){o.inp.focus();try{o.inp.setSelectionRange(ss,ss);}catch(e){}}
}
function renderList(){
  if(wipDraw&&cur==='materials')wipDraw();if(iwInDraw&&cur==='itemwcs')iwInDraw();if(yinDraw&&yinCfg(cur))yinDraw();   /* v328 · v329 · v331 */
  var yga=document.activeElement,ygf=yga&&yga.closest&&yga.closest('.yg');if(!ygf){if(cur==='itemwcs'&&YG.iw.draw&&!YG.iw.busy)YG.iw.draw();if(cur==='itemmats'&&YG.im.draw)YG.im.draw();}   /* v330 */
  if(!listBox){if(cur==='bdreg'&&bdrDraw)bdrDraw();return;}   /* v310 구매자재 일괄등록 줄 수정 — 저장·닫기 뒤 다시 그림 */
  var s=BYKEY[cur];
  renderListIn(s,listBox,'저장한 항목');
  if(s.alsoList&&listBox2)renderListIn(BYKEY[s.alsoList],listBox2,s.alsoTitle||'저장한 공정');
}
function renderListIn(s,listBox,title){
  var a0=data[s.key],a=a0&&a0.filter(function(r){return !ylwGone(r);}),gone=(a0||[]).filter(ylwGone);   /* v104 영림원에 없음은 목록에서 빼고 아래 접힌 칸에만 */
  var head=h('h3',{},title,h('span',{},a?a.length+'건':''));
  var dels=(a||[]).filter(function(r){return delOk(s,r);}),kit=delKit(s,dels);
  var gkit=delKit(s,gone.filter(function(r){return delOk(s,r);}),1);
  var dkit=delKit(s,(a||[]).filter(function(r){return delOkDone(s,r);}),2),kit0=kit;   /* v216 완료 문서 */
  var wk=s.key==='vendors'&&a?vwcKit(a):null;   /* v274 거래처 분류 — 워크센터 보내기(체크 칸은 삭제 체크 칸과 한 칸) */
  kit={bar:kit0.bar,pk:function(r){var c=kit0.pk(r)||dkit.pk(r);return wk?wk.pk(r,c):c;}};
  var shb=lsheetBtn(s);if(shb)head.append(shb);   /* v275 시트로 보기 */
  if(wk&&wk.bar)head.append(wk.bar);
  if(kit0.bar)head.append(kit0.bar);if(dkit.bar)head.append(dkit.bar);
  if(a==null){listBox.replaceChildren(head,h('div',{class:'empty'},'불러오는 중입니다.'));return;}
  var openIds={};
  Array.prototype.forEach.call(listBox.querySelectorAll('details[data-id]'),function(d){if(d.open)openIds[d.getAttribute('data-id')]=1;});
  var gWas=listBox.querySelector('details.gonebox'),gOpen=gWas?gWas.open:false;
  var gbox=gone.length?h('details',{class:'gonebox'},[h('summary',{},'영림원에 없음 '+gone.length+'건')].concat(gkit.bar?[gkit.bar]:[],
    gone.slice().sort(function(x,y){return (y.createdAt||'')<(x.createdAt||'')?-1:1;}).map(function(r){return recCard(s,r,gkit,openIds);}))):null;
  if(gbox)gbox.open=gOpen;
  var obox=WIN[s.key]?oldBox(s):null;   /* v225 지난 자료 보기 */
  if(!a.length){listBox.replaceChildren.apply(listBox,[head,h('div',{class:'empty'},'아직 저장한 '+s.title+' 항목이 없습니다. 위 폼에 입력하고 저장하면 여기에 쌓입니다.')].concat(gbox?[gbox]:[],obox?[obox]:[]));return;}
  var sorted=a.slice().sort(function(x,y){return (y.createdAt||'')<(x.createdAt||'')?-1:1;});
  if(s.flowCols)sorted=sorted.filter(flowGap).concat(sorted.filter(function(r){return !flowGap(r);}));   /* v53 빈 흐름이 맨 위 */
  var ss=SEARCH_STEPS[s.key],sq=ss?String(LISTQ[s.key]||'').trim().toLowerCase():null;   /* v37: 4 품목(v39: 3 분류도)은 검색어에 맞는 기록만 */
  if(sq!=null&&!lsheetOn(s))sorted=sorted.filter(function(r){if(EDITING[s.key+'/'+r.id])return true;if(!sq)return false;var all=ss.keys.map(function(k){return String(r[k]==null?'':r[k]);}).join(' ').toLowerCase();return sq.split(/\s+/).every(function(w){return all.indexOf(w)>=0;});});   /* v565 띄어 친 낱말 모두 */
  if(lsheetOn(s)&&s.key==='classes'){clsTreeDraw(listBox,head,sorted.filter(LSHEET_STEPS.classes.only),[gbox,obox]);return;}   /* v303 분류 = 품목구분 탭 + 대→중→소 층 표 */
  if(lsheetOn(s)){lsheetDraw(s,listBox,head,LSHEET_STEPS[s.key].only?sorted.filter(LSHEET_STEPS[s.key].only):sorted,kit,[gbox,obox]);return;}   /* v275 시트로 보기 = 카드 대신 표 · v302 only = 그 단계 시트에 보일 문서만(분류 = 완료만) */
  var items=sorted.map(function(r){return recCard(s,r,kit,openIds);});
  if(sq!=null){listSearch(s,listBox,head,a,sq,items,gbox);return;}
  var wb=s.key==='itemmats'?imWipBar():null;   /* v78 */
  listBox.replaceChildren.apply(listBox,[head].concat(wb?[wb]:[],items,gbox?[gbox]:[],obox?[obox]:[]));
}
/* v232 사장님 11-14 「이렇게 발행된 서류를 입력폼 해당 저장항목에서도 볼 수 있게 해줘」 — 구매 정산 완료 문서의 영림원 서류.
   erp_purcalcdocs/<정산 문서 id>_<calc|slip|tax> = 입력 작업자가 영림원 화면(501596 · 전표입력(자동전표) · 527278)에서 읽은 칸 값
   {groups:[{t, f:[{k,v}]}], sheets:[{t, cols, rows:[{v:[…]}]}], img(전표 = 오즈 「회계전표」 출력 그림)} — 단추를 누를 때만 한 장 읽는다. 단추는 정산 문서 docs.<종류> 가 있을 때만 */
var CDOC_KINDS=[['calc','정산'],['slip','전표'],['tax','매입세금계산서']];
function cdocOpen(r,k){
  var dlg=h('dialog',{class:'stepdlg cdoc','aria-label':k[1]}),body=h('div',{});
  dlg.append(h('h3',{},k[1]+' · '+(r.dlvno||'')),body,h('div',{class:'actions'},h('button',{type:'button',class:'btn',on:{click:function(){dlg.close();}}},'닫기')));
  dlg.addEventListener('close',function(){dlg.remove();});
  document.body.append(dlg);dlg.showModal();
  if(!db)return;
  db.collection('erp_purcalcdocs').doc(r.id+'_'+k[0]).get().then(function(d){
    if(!d){body.append(h('p',{class:'msg bad'},'없습니다.'));return;}
    var parts=[];
    if(d.img)parts.push(h('img',{src:d.img,alt:d.imgTitle||k[1],class:'cdocimg'}));
    (d.groups||[]).forEach(function(g){var dl=h('dl',{});(g.f||[]).forEach(function(x){dl.append(h('dt',{},x.k),h('dd',{},show(x.v)));});parts.push(g.t?h('h4',{},g.t):null,dl);});
    (d.sheets||[]).forEach(function(t){parts.push(t.t?h('h4',{},t.t):null,h('div',{class:'tw'},h('table',{},h('thead',{},h('tr',{},(t.cols||[]).map(function(c){return h('th',{},c);}))),
      h('tbody',{},(t.rows||[]).map(function(x){return h('tr',{},(x.v||[]).map(function(v){return h('td',{},show(v));}));})))));});
    body.append.apply(body,parts.filter(Boolean));
  },function(e){body.append(h('p',{class:'msg bad'},'읽지 못했습니다. '+errText(e)));});
}
/* 저장한 항목 카드 한 장(v104 renderListIn 에서 떼어 냄 — 「영림원에 없음」 칸도 같이 씀) */
function recCard(s,r,kit,openIds){
    var st=stOf(r);
    var actions=h('div',{class:'recact'}),ed=hasEdit(r);
    if(st==='오류'&&!ed)actions.append(h('button',{type:'button',class:'btn small',on:{click:function(){patch(s,r,{status:'대기',agentNote:''});}}},'대기로 되돌리기'));
    if(st==='오류'&&ed)actions.append(h('button',{type:'button',class:'btn small',on:{click:function(){patch(s,r,{status:'수정대기',agentNote:''});}}},'수정 대기로 되돌리기'));   /* v34 */
    if(ed&&(st==='수정대기'||st==='오류'))actions.append(h('button',{type:'button',class:'btn small',on:{click:function(){editCancel(s,r);}}},'수정 취소'));
    if(canEdit(s,r))actions.append(h('button',{type:'button',class:'btn small',on:{click:function(){editOpen(s,r);}}},s.flowCols?'공정 채우기':'수정'));
    var cp=copyItem(s,r);if(cp)actions.append(h('button',{type:'button',class:'btn small',on:{click:function(){copyGo(s,r);}}},'복사등록'));   /* v109 */
    if(delOk(s,r)&&canCol('erp_'+s.key,'d'))actions.append(delBtn(s,r));   /* v115 */
    if(s.key==='purcalcs'&&st==='완료')CDOC_KINDS.forEach(function(k){if(r.docs&&r.docs[k[0]])actions.append(h('button',{type:'button',class:'btn small',on:{click:function(){cdocOpen(r,k);}}},k[1]));});   /* v232 영림원 서류 보기 */
    var fm=EDITING[s.key+'/'+r.id];if(fm&&!canEdit(s,r)){delete EDITING[s.key+'/'+r.id];fm=null;}   /* 그 사이 상태가 바뀌면 수정 칸을 닫는다 */
    var pk=kit.pk(r);
    var gap=s.flowCols?flowGap(r):'';   /* v53 */
    var d=h('details',{class:'rec'+(gap?' gap':''),'data-id':r.id},
      h('summary',{},pk,h('div',{class:'rt'},h('b',{},s.recTitle(r)||'(이름 없음)'),h('small',{},s.subt(r)+(ed?' · 바뀐 칸: '+editLabs(s,r.edit.changed):'')),s.key==='purdelvs'?dlvSum(s,r):null),
        gap?h('span',{class:'chip 오류',title:flowGapSay(r.name,gap)},gap==='공정 모름'?'공정 모름 — 불러오기 다시':gap):null,
        r.source==='영림원'?h('span',{class:'chip src',title:'영림원에서 불러온 자료'},'영림원'):null,   /* v23 */
        r.ylwDiff?h('span',{class:'chip diff',title:'영림원에 등록된 값과 다릅니다'},'영림원과 다름'):null,
        (function(){var g=rateGap(s,r);return g?h('span',{class:'chip 오류',title:g},'환율 다름'):null;})(),   /* v167 수입입고 ≠ B/L */
        (function(){var u=st!=='완료'?unregLabs(s,r):[];return u.length?h('span',{class:'chip unreg',title:'미등록: '+u.join('·')},'미등록'):null;})(),   /* v117 목록 밖 값 */
        ylwGone(r)?h('span',{class:'chip gone',title:'영림원 불러오기('+r.ylwGone+')에서 영림원에 없음'},'영림원에 없음'):null,   /* v104 */
        s.key==='vendors'?vwcChip(r):null,   /* v274 워크센터 있음/보냄 */
        (function(){var w=s.key==='itemwcs'&&r.status!=='오류'?iwRankDup(r,r.id):'';return w?h('span',{class:'chip 오류',title:w},'우선순위 겹침'):null;})(),   /* v329 같은 공정 같은 우선순위 = 빨강 */
        h('span',{class:'chip '+st},st)),
      h('div',{class:'recbody'},
        gap?h('div',{class:'gapnote'},gap==='공정 없음'?'안에 공정이 없어 10단계에서 고를 수 없습니다. 「공정 채우기」로 공정을 넣고 저장하면 입력 작업자가 영림원 상세를 채웁니다.':'공정을 읽지 못해 10단계에서 고를 수 없습니다. 위 「영림원에서 불러오기」를 다시 눌러 주세요.'):null,
        r.agentNote?h('div',{class:'agentnote'+(st==='완료'?' ok':'')},'에이전트 메모: '+r.agentNote):null,
        (function(){var g=rateGap(s,r);return g?h('div',{class:'ylwdiff ratediff'},'환율 다름: '+g):null;})(),
        r.ylwDiff?h('div',{class:'ylwdiff'},'영림원과 다름'+(r.ylwCheckedAt?' ('+String(r.ylwCheckedAt).slice(5,10)+' 확인)':'')+': '+r.ylwDiff):null,
        ed?editBox(s,r,st):null,
        fm?fm.el:recBody(s,r),editLogBox(s,r),fm?null:actions));
    if(openIds[r.id]||fm)d.open=true;
    return d;
}
/* ---------- v109 복사등록 ----------
   사장님 말씀: 「모든 등록건 저장 완료된 목록에서 복사등록이 가능하게 해주세요. 복사등옥의 개념은 다른 품목 이지만 입력 내용의 미세한 부분을 수정후 복사등록 하는것 입니다」.
   입력 칸이 있는 메뉴 = 그 건의 칸 값(머리 fields · 줄 rowFields)만 위 입력 칸에 채운다 → 고친 뒤 「저장」 = 보통 저장 길(saveCheck 겹침 검사 · 대기).
   칸이 아닌 것(id·status·stage·planNo·reqno·pos·dlvno·agentNote·editLog·source·ylw*·createdAt·줄의 workNo/orderNo)은 칸에 없어 안 넘어간다.
   앞 문서를 고르는 메뉴(xlCols) = 양식 올리기와 같은 fn.take 로 채운다 — 이어 받을 앞 문서가 없으면(이미 이어짐 등) 단추를 안 보인다. 생산 = fn.copy(공정별 업체까지).
   COPY_SKIP = 자기 입력 칸이 없는 목록(공정 = 공정흐름 화면 아래 목록 · 자재출고 = 카드 단추로만 생김). 원본 문서는 안 건드린다. */
var COPY_SKIP={processes:1,prodmoves:1};
function copyVal(v){return Array.isArray(v)?v.slice():v;}
function copyRecs(s,r){   /* xlCols 메뉴: 문서 → 양식 줄 꼴(줄 칸이 있으면 줄마다 한 줄) */
  var ks=s.xlCols(s).map(function(f){return f.k;}),rk=(s.rowFields||[]).map(function(f){return f.k;}).filter(function(k){return ks.indexOf(k)>=0;});
  var hd={};ks.forEach(function(k){if(rk.indexOf(k)<0&&r[k]!=null&&r[k]!=='')hd[k]=r[k];});
  if(!rk.length||!(r.rows||[]).length)return [hd];
  return r.rows.map(function(x){var o=Object.assign({},hd);rk.forEach(function(k){if(x&&x[k]!=null&&x[k]!=='')o[k]=x[k];});return o;});
}
function copyItem(s,r){
  if(COPY_SKIP[s.key]||ylwGone(r)||BYKEY[cur]!==s)return null;
  if(s.xlCols){
    if(xlPick&&xlPick.fn&&xlPick.fn.copyAny)return xlPick.fn.copyAny(r);   /* v171 외주납품: 같은 생산은 다시 못 고르니 값만 옮기고 다른 생산을 고른다 */
    if(!xlPick||!xlPick.fn||!xlPick.fn.take)return null;
    var got=null;xlPick.fn.take(copyRecs(s,r),function(items){got=items[0]||null;});
    if(!got||got.why||!got.fill)return null;
    if(xlPick.fn.copy){var fn=xlPick.fn;return {fill:function(){fn.copy(r);},box:fn.box};}
    return {fill:got.fill,box:xlPick.fn.box};
  }
  if(s.noForm||!form)return null;
  return {fill:function(){copyFill(s,r);},box:form.el};
}
function copyFill(s,r){
  if(bulk&&bulk.cur){bulk.cur.vals=form.values();bulk.cur=null;if(bulk.editing)bulk.editing.hidden=true;}
  form.reset();
  var head={};s.fields.forEach(function(f){if(r[f.k]!=null)head[f.k]=copyVal(r[f.k]);});
  var rows=s.rowFields?(r.rows||[]).map(function(x){var o={};s.rowFields.forEach(function(f){if(x&&x[f.k]!=null)o[f.k]=copyVal(x[f.k]);});return o;}):[];
  form.fill(head,rows);form.el.hidden=false;if(bulk)bulkDraw();
}
function copyGo(s,r){
  var cp=copyItem(s,r);if(!cp){flash('복사할 수 없습니다.',true);return;}
  cp.fill();
  if(cp.box&&cp.box.scrollIntoView)cp.box.scrollIntoView({block:'start'});
  flash('값을 칸에 채웠습니다. 확인하고 저장을 누르세요.');
}
/* ---------- v37 4 품목 저장한 항목 = 검색으로만 보기 ----------
   사장님 말씀: 「일단 품목 입력 페이지에 저장한 항목을 펼쳐놓지말고 검색으로 해당 목록만 보이게 해줘」.
   검색어(품명·품번·규격, 대소문자 무시)가 비면 기록은 안 그리고 안내 + 상태별 건수만. 맞는 기록 카드는 전과 같은 단추(수정·수정 취소·삭제 등).
   검색칸은 목록을 다시 그려도(onSnapshot) 같은 칸을 두어 친 글자·초점이 남는다. 열린 수정 폼이 있는 기록은 검색과 상관없이 보인다. */
var SEARCH_STEPS={   /* 단계 키 → 검색할 칸 · 검색칸 안내 · 이름(「저장된 품목」) */
  items:{keys:['name','code','spec'],ph:'품명·품번·규격 검색 (예: T-al, 도어, 784)',noun:'품목',ga:'이'},
  classes:{keys:['kind','big','mid','name'],ph:'품목구분·대·중·소분류 검색 (예: T반자재, 리빙룸, 자재)',noun:'분류',ga:'가'}};   /* v39 3 분류: 「분류입력에 저잘한 항목 검색으로만 보이게 해줘」 */
var LISTQ={};   /* 단계 키 → 검색어 (단계를 옮겨 다녀도 남음, 새로 열면 빈칸) */
function listSearch(s,listBox,head,a,sq,items,gbox){
  var sb=listBox._sb,ss=SEARCH_STEPS[s.key];
  if(!sb){
    var q=h('input',{type:'text',autocomplete:'off',placeholder:ss.ph,'aria-label':'저장한 '+ss.noun+' 검색',value:LISTQ[s.key]||'',
      on:{input:function(){LISTQ[s.key]=q.value;renderList();},keydown:function(e){if(e.key==='Escape'&&q.value){q.value='';LISTQ[s.key]='';renderList();}}}});
    sb=listBox._sb={row:h('div',{class:'lsearch'},q),info:h('div',{class:'lsinfo','aria-live':'polite'}),out:h('div',{})};
  }
  var c=counts(s.key);
  var cnt='대기 '+c['대기']+' · 진행중 '+c['진행중']+' · 수정대기 '+c['수정대기']+' · 오류 '+c['오류']+' · 완료 '+c['완료'];
  var need=c['대기']+c['오류']+c['수정대기'];
  sb.info.replaceChildren(
    h('span',{},sq?('맞는 '+ss.noun+' '+items.length+'건 / 전체 '+a.length+'건'):('검색어를 넣으면 저장된 '+ss.noun+ss.ga+' 보입니다 (전체 '+a.length+'건)')),
    h('span',{class:'lscnt'+(need?' need':'')},cnt));
  sb.out.replaceChildren.apply(sb.out,(sq&&!items.length?[h('div',{class:'empty'},'「'+String(LISTQ[s.key]).trim()+'」에 맞는 저장한 '+ss.noun+ss.ga+' 없습니다.')]:items).concat(gbox?[gbox]:[]));   /* v104 영림원에 없음 칸은 검색과 상관없이 끝에 */
  if(sb.row.parentNode===listBox&&listBox.firstChild!==sb.row){listBox.firstChild.replaceWith(head);}   /* 검색칸을 떼지 않아야 초점·커서가 남는다 */
  else listBox.replaceChildren(head,sb.row,sb.info,sb.out);
}
/* ---------- v34 4 품목 수정 — 영림원에 이미 있는(완료) 품목을 폼으로 고친다 ----------
   「수정」 → 그 기록 안에 칸이 열림(품번 잠금 — 영림원이 품번으로 찾는다) → 「수정 저장」: 바뀐 칸만 edit{changed,before,after} 에 담고 status 「수정대기」.
   문서 칸 값은 새 값이 된다 → 드롭다운·BOM 이어 붙이기는 새 값 기준(품번은 그대로라 BOM 하위품번은 같은 품목을 가리킨다).
   입력 작업자: 품목등록에서 품번으로 찾아 edit.changed 칸만 after 로 고침 → 저장 전후 대조 → status 완료 · edit null · editLog 에 「완료」.
   「수정 취소」(수정대기·수정 중 오류) = before 값으로 되돌리고 완료(agentNote 도 전 것으로), editLog 에 「취소」. 바뀐 칸이 없으면 저장 안 함. */
var EDIT_STEPS={items:1,materials:1,classes:1,itemflows:1,itemmats:1,itemwcs:1};   /* v92 5 자재도(4 품목과 같은 길, 자재번호 잠금) · v40 3 분류도 — 칸·잠금은 단계의 editFields·editLock, 대·중분류 이름은 나무로 퍼짐(아래 clsPlan) */
var SHEET_STEPS={items:1};   /* v35 셀 표는 4 품목만(분류는 한 줄 고침이 여러 기록에 퍼져 표에서 엇갈린다) */
function edF(s){return s.editFields||s.fields;}
function edLock(s,r){return s.editLockIf?s.editLockIf(r):(s.editLock||'code');}
var EDITING={};   /* 「단계/문서 id」 → 열린 수정 폼. 목록을 다시 그려도 같은 폼을 다시 붙여 친 값이 안 날아간다 */
function hasEdit(r){return !!(r&&r.edit&&r.edit.changed&&r.edit.changed.length);}
function canEdit(s,r){return !!(EDIT_STEPS[s.key]||(s.flowCols&&flowGap(r)==='공정 없음'))&&r.status==='완료'&&!hasEdit(r);}   /* v53 흐름은 공정 없는 것만 */
function flowFixOpen(name){   /* v53 6단계 목록에서 그 흐름의 「공정 채우기」를 연다 */
  var s=BYKEY.flows,r=flowDocs(name).filter(function(x){return canEdit(s,x);})[0];if(!r)return;
  if(!EDITING[s.key+'/'+r.id])editOpen(s,r);
  setTimeout(function(){var d=listBox&&listBox.querySelector('details[data-id="'+r.id+'"]');if(d)d.scrollIntoView({block:'start'});},0);
}
function editLabs(s,ks){return ks.map(function(k){var f=edF(s).filter(function(x){return x.k===k;})[0];return f?f.label:(k==='rows'&&s.rowTitle)||(s.editLabels||{})[k]||k;}).join('·');}
function editSame(a,b){var n=function(v){return typeof v==='boolean'||Array.isArray(v)?JSON.stringify(v):String(v==null?'':v).trim();};
  if(a==null&&b===false||a===false&&b==null)return true;return n(a)===n(b);}
function editShow(v){var t=Array.isArray(v)&&v[0]&&typeof v[0]==='object'?v.map(function(x){return x.wipProc?x.ccode:x.proc;}).join(' → '):show(v);return isEmpty(t)?'(빈칸)':t;}   /* v53 흐름 공정 행 */
function editAt(iso){var d=new Date(iso);if(isNaN(d.getTime()))return '';var p=function(n){return (n<10?'0':'')+n;};return p(d.getMonth()+1)+'-'+p(d.getDate())+' '+p(d.getHours())+':'+p(d.getMinutes());}
function editBox(s,r,st){
  var head=st==='수정대기'?'수정 대기 — 입력 작업자가 영림원에서 이 칸만 고칩니다':st==='진행중'?'영림원에서 고치는 중':st==='오류'?'수정 오류 — 아직 고쳐지지 않았을 수 있습니다':'수정';
  return h('div',{class:'editbox'},h('div',{},head+(r.edit.at?' ('+editAt(r.edit.at)+' 요청)':'')),
    (r.edit.added||[]).map(function(x){return h('div',{},'줄 추가: 공정 '+x.proc+' · '+x.cname+' ('+x.ccode+') · 소요량 '+x.qn+'/'+x.qd+' '+(x.inunit||''));}),   /* v58 BOM 엣지필름 줄 · v77 재공품 줄 */
    (r.edit.removed||[]).map(function(x){return h('div',{},'줄 빼기: 공정 '+x.proc+' · '+x.cname+' ('+x.ccode+')');}),
    r.edit.swap?fsEditLines(r.edit.swap):'',   /* v97 */
    (r.edit.swap?[]:r.edit.added?r.edit.changed.filter(function(k){return k!=='rows'&&k!=='wips';}):r.edit.changed).map(function(k){return h('div',{},editLabs(s,[k])+': '+editShow(r.edit.before[k])+' → '+editShow(r.edit.after[k]));}),
    r.edit.tree?h('div',{},'함께 바뀐 기록: '+clsImpactText(r.edit.tree.n||{})):'',
    r.edit.ref?h('div',{},'함께 바뀐 기록: '+matImpactText(r.edit.ref.n||{})+(r.edit.ref.merged?' · 불러온 문서 1건 합침':'')):'');
}
function fsEditLines(S){   /* v97 수정대기 상자 — 대기 필름은 지금 상태로 「자재 등록 먼저」 */
  var m=(data.materials||[]).filter(function(x){return clsT(x.code)===S.to.code;})[0],w=fsWait(m);
  return [h('div',{},'필름 바꾸기: '+S.from.name+' ('+S.from.code+') → '+S.to.name+' ('+S.to.code+') · 소요량 그대로'),
    h('div',{},'함께 바뀜: BOM 1건 · 소요자재 '+((S.n||{}).mats||0)+'건'),
    w?h('div',{},w==='자재 없음'?'7 자재등록에 「'+S.to.code+'」 이(가) 없습니다.':w+': 7 자재등록 「'+S.to.name+'」 을(를) 끝낸 뒤 이 줄을 바꿉니다.'):''];
}
function editLogBox(s,r){
  var a=(r.editLog||[]).filter(function(x){return x&&x.changed;});if(!a.length)return null;
  return h('div',{class:'editlog'},h('b',{},'수정 이력'),a.map(function(x){
    return h('div',{},[editAt(x.at),x.kind||'',x.swap?'필름 '+x.swap.from.code+' → '+x.swap.to.code:x.changed.map(function(k){return editLabs(s,[k])+' '+editShow((x.before||{})[k])+' → '+editShow((x.after||{})[k]);}).join(', '),x.note||''].filter(Boolean).join(' · '));}));
}
function editOpen(s,r){
  var key=s.key+'/'+r.id,fm=buildForm(s.flowCols?Object.assign({},s,{noSync:1}):s.editFields?Object.assign({},s,{fields:s.editFields,noPick:1}):s);
  fm.submit.textContent='수정 저장';
  var head={};edF(s).forEach(function(f){if(f.k in r)head[f.k]=r[f.k];});
  /* v53 공정 없는 흐름: 이름에서 나눈 공정을 처음 값으로(6단계 v22 이름 → 공정과 같음) — 저장은 사람이 */
  fm.fill(head,s.flowCols?splitFlow(r.name).map(function(p){var v={proc:p};if((LISTS['dl-procs']||[]).indexOf(p)<0)v.isNew=true;return v;}):[]);
  var cf=edLock(s,r)?fm.field(edLock(s,r)):null;
  if(s.flowCols)Array.prototype.forEach.call(fm.field('memo').el.querySelectorAll('input'),function(i){i.disabled=true;});
  if(cf){Array.prototype.forEach.call(cf.el.querySelectorAll('input,select,button'),function(i){i.disabled=true;});}
  if(s.key==='classes')clsImpactBox(s,r,fm);   /* v40 「영향: 하위 분류 n개 · 품목 n개 · 자재 n개」 */
  if(s.key==='materials'&&!edLock(s,r))matImpactBox(s,r,fm);   /* v96 */
  fm.el.classList.add('editform');
  fm.submit.after(h('button',{type:'button',class:'btn',on:{click:function(){delete EDITING[key];renderList();}}},'닫기'));
  fm.el.addEventListener('submit',function(e){e.preventDefault();editSave(s,r.id,fm);});
  EDITING[key]=fm;renderList();
}
/* 수정 한 건(지금 문서 cur → 새 값 nv): 바뀐 칸만 edit·editLog 에 담아 수정대기로 고칠 값. 못 고치면 null + out.why. v35 셀 표 「수정 저장」도 같이 쓴다 */
function editPatch(s,cur,nv,out){
  if(cur.status!=='완료'||hasEdit(cur)){out.why='그 사이 상태가 바뀌어(지금 '+(cur.status||'')+') 저장하지 않았습니다.';return null;}
  if(s.editFill)s.editFill(nv,cur);   /* v57 9단계: 흐름을 바꾸면 공정 표가 따라 바뀜(v77 재공품 줄도) */
  var changed=(s.editOnly?s.editOnly.map(function(k){return {k:k};}):edF(s)).filter(function(f){return f.k!==edLock(s,cur)&&!editSame(cur[f.k],nv[f.k]);}).map(function(f){return f.k;});
  if(!changed.length){out.why='바뀐 칸이 없어 저장하지 않았습니다.';return null;}
  var before={},after={},o={},at=new Date().toISOString();
  changed.forEach(function(k){before[k]=cur[k]==null?'':cur[k];after[k]=nv[k]==null?'':nv[k];o[k]=after[k];});
  o.status='수정대기';o.agentNote='';
  o.edit={changed:changed,before:before,after:after,at:at,prevNote:cur.agentNote||''};
  if(s.editMark)s.editMark(o.edit);   /* v78 */
  o.editLog=(cur.editLog||[]).concat([{at:at,kind:'요청',changed:changed,before:before,after:after}]);
  out.n=changed.length;return o;
}
function editSave(s,id,fm){
  var say=function(t,bad){fm.msg.textContent=t;fm.msg.className='msg'+(bad?' bad':'');};
  if(!db){say('저장소에 연결되지 않아 저장할 수 없습니다.',true);return;}
  var res=fm.collect();
  if(!res.ok){say(res.fmt?res.fmt:'필수 항목 '+res.count+'곳이 비어 있습니다.',true);if(res.first)res.first.focus();return;}
  var nv=res.value,out={};
  var dupM=s.saveCheck?s.saveCheck(nv,id):'';if(dupM){say(dupM,true);return;}   /* v48 */
  if(s.key==='classes'){clsEditSave(s,id,fm,nv,say);return;}   /* v40 분류: 하위 분류·품목·자재와 한 번에 */
  if(s.key==='materials'){var mr=(data.materials||[]).filter(function(x){return x.id===id;})[0];if(mr&&clsT(mr.code)!==clsT(nv.code)){matEditSave(s,mr,fm,nv,say);return;}}   /* v96 자재번호를 고칠 때만 */
  fm.submit.disabled=true;
  (s.flowCols?addNewProcs(nv.rows,res.memos):Promise.resolve()).then(function(){   /* v53 흐름의 새 공정은 v20 과 같이 공정으로 대기 */
    return db.collection('erp_'+s.key).doc(id).updateIf(function(cur){return editPatch(s,cur,nv,out);});
  }).then(function(ok){
    fm.submit.disabled=false;
    if(!ok){say(out.why||'저장하지 못했습니다.',!/바뀐 칸이 없어/.test(out.why||''));return;}
    if(fm.onSaved)fm.onSaved(nv);   /* v311 */
    delete EDITING[s.key+'/'+id];renderList();flash(s.flowCols?'수정 대기로 저장했습니다. 입력 작업자가 영림원 공정흐름유형등록 상세를 채웁니다.':'수정 대기로 저장했습니다. 바뀐 칸 '+out.n+'개.');
  },function(e){fm.submit.disabled=false;say('저장하지 못했습니다. '+errText(e),true);});
}
function editCancel(s,r){
  if(!db){flash('저장소에 연결되지 않았습니다.',true);return;}
  if(!confirm('「'+(s.recTitle(r)||'')+'」 수정을 취소하고 원래 값으로 되돌립니다.'+(r.edit&&r.edit.tree?'\n함께 바뀐 기록도 되돌립니다: '+clsImpactText(r.edit.tree.n||{}):'')+(r.edit&&r.edit.ref?'\n함께 바뀐 기록도 되돌립니다: '+matImpactText(r.edit.ref.n||{})+(r.edit.ref.merged?' · 합친 불러온 문서도 되살립니다':''):'')+(r.edit&&r.edit.swap?'\nBOM·소요자재 필름 줄을 함께 되돌립니다.':'')))return;
  if(r.edit&&r.edit.swap){fsCancel(s,r);return;}   /* v97 엣지필름 바꾸기 */
  if(r.edit&&r.edit.tree){clsEditCancel(s,r);return;}   /* v40 분류 */
  if(r.edit&&r.edit.ref){matEditCancel(s,r);return;}   /* v96 자재번호 */
  db.collection('erp_'+s.key).doc(r.id).updateIf(function(cur){
    if(!hasEdit(cur)||(cur.status!=='수정대기'&&cur.status!=='오류'))return null;
    var e=cur.edit,o=Object.assign({},e.before);
    o.status='완료';o.agentNote=e.prevNote||'';o.edit=null;
    o.editLog=(cur.editLog||[]).concat([{at:new Date().toISOString(),kind:'취소',changed:e.changed,before:e.before,after:e.after}]);
    return o;
  }).then(function(ok){flash(ok?'수정을 취소했습니다. 원래 값으로 돌아갔습니다.':'그 사이 입력 작업자가 처리를 시작해 취소하지 못했습니다.',!ok);},
    function(e){flash('취소하지 못했습니다. '+errText(e),true);});
}
/* ---------- v96 5 자재 자재번호 고치기 — 번호를 쓰는 문서가 따라 바뀌고, 불러온 같은 번호 문서와 합친다 ----------
   사장님 말씀: 「일단 폼에서 수정이 되면 폼 수정 절차를 거치고 싶습니다」. 분류 나무 수정(v40 clsPlan)과 같은 꼴.
   · 고친 문서만 수정대기. 번호를 쓰는 문서(MAT_REFS)는 번호(이름·규격이 옛 값과 같으면 그것도)만 바로 바꾸고 editLog 「따라 바뀜」(상태 그대로).
   · 고칠 번호에 불러온 문서(source 영림원 · 완료 · 수정 중 아님)가 있으면 합친다 = 그 문서를 지운다. 사장님이 수정 저장을 눌렀을 때만. 그 밖의 문서와 겹치면 막는다.
   · 모두 한 트랜잭션(db.updateAll). 고친 문서 edit.ref = {docs:[{c,id,arr,idx}],n,merged:{id,doc}} — 「수정 취소」가 이것으로 되돌리고 합친 문서를 되살린다.
   · 막음: 번호를 쓰는 문서가 처리 중·수정 중 · 한 문서에 옛 번호와 새 번호가 모두 있음. 재공품은 번호를 못 고친다(editLockIf). */
var MAT_REFS=[{key:'boms',arr:'rows',lab:'BOM',show:'BOM등록업로드'},{key:'itemmats',arr:'mats',lab:'소요자재',show:'제품별공정별소요자재등록'},{key:'purprices',lab:'구매단가',show:'구매단가등록'},{key:'purreqs',arr:'rows',lab:'구매요청',show:'구매요청입력'},{key:'purapprs',arr:'rows',lab:'구매품의',show:'구매품의입력'},{key:'purords',arr:'rows',lab:'구매발주',show:'구매발주입력'},{key:'purchases',arr:'rows',lab:'구매 입력',show:'구매요청입력·구매품의입력·구매발주입력'},{key:'purdelvs',arr:'rows',lab:'납품 입고',show:'구매납품입력'},{key:'imporders',arr:'rows',lab:'수입 Order',show:'수입Order입력'},{key:'imppays',arr:'rows',lab:'수입Payment',show:'수입Payment입력'},{key:'impinvs',arr:'rows',lab:'수입Invoice',show:'수입Invoice입력'},{key:'impbls',arr:'rows',lab:'수입BL',show:'수입BL입력'},{key:'impins',arr:'rows',lab:'수입입고',show:'수입입고입력'}];
function matRefIdx(d,x,code){   /* 그 문서에서 번호를 쓰는 줄 번호. 머리 칸 문서는 [-1] */
  if(!x.arr)return clsT(d.code)===code?[-1]:[];
  var a=[];(d[x.arr]||[]).forEach(function(y,i){if(clsT(y.ccode)===code)a.push(i);});return a;
}
function matImpactText(n){var a=MAT_REFS.filter(function(x){return n[x.lab];}).map(function(x){return x.show+' '+n[x.lab]+'건';});return a.length?a.join(' · '):'번호를 쓰는 문서 없음';}
function matPlan(rep,nv){
  var oc=clsT(rep.code),nc=clsT(nv.code),P={on:oc!==nc,docs:[],block:[],clash:'',merge:null,n:{},oc:oc,nc:nc};
  if(!P.on)return P;
  var same=function(r){return r.id!==rep.id&&clsT(r.code)===nc;},ms=(data.materials||[]).filter(same);
  if((data.items||[]).some(same))P.clash='6 품목등록에 같은 번호 「'+nc+'」 이(가) 있습니다.';
  else if(ms.length>1)P.clash='7 자재등록에 같은 번호 「'+nc+'」 문서가 '+ms.length+'건 있습니다.';
  else if(ms.length){var d=ms[0];
    if(d.source==='영림원'&&d.status==='완료'&&!hasEdit(d))P.merge=d;
    else P.clash='같은 번호 「'+nc+'」 문서가 있습니다('+(d.source==='영림원'?'불러온 문서지만 ':'')+(hasEdit(d)?'수정 중':d.status||'대기')+'). 그 문서가 끝난 뒤 다시 하세요.';}
  MAT_REFS.forEach(function(x){
    if(!data[x.key]){P.block.push(x.show+' 불러오는 중');return;}
    data[x.key].forEach(function(d){var idx=matRefIdx(d,x,oc);if(!idx.length)return;
      P.docs.push({c:'erp_'+x.key,id:d.id,key:x.key,arr:x.arr||'',idx:idx});P.n[x.lab]=(P.n[x.lab]||0)+1;
      var nm=x.show+' 「'+clsT(d.pname||d.name||d.code||d.reqdate||d.id)+'」';
      if(d.status==='진행중')P.block.push(nm+' 영림원 처리 중');else if(hasEdit(d))P.block.push(nm+' 수정 중');
      else if(x.arr&&matRefIdx(d,x,nc).length)P.block.push(nm+' 에 옛 번호와 새 번호가 모두 있음');});
  });
  return P;
}
function matRewrite(d,x,fr,to){   /* 그 줄들의 번호·이름·규격을 fr → to 로. 번호가 fr 이 아닌 줄은 건드리지 않는다. 고칠 것이 없으면 null */
  var one=function(y,c,n,sp){var o=Object.assign({},y);if(clsT(y[c])!==fr.code)return null;o[c]=to.code;
    if(clsT(y[n])===clsT(fr.name))o[n]=to.name;if(clsT(y[sp])===clsT(fr.spec))o[sp]=to.spec;return o;};
  if(!x.arr){var h0=one(d,'code','name','spec');if(!h0)return null;var p={code:h0.code};if('name' in d)p.name=h0.name;if('spec' in d)p.spec=h0.spec;return p;}
  var rows=(d[x.arr]||[]).slice(),hit=0;
  x.idx.forEach(function(i){var o=rows[i]&&one(rows[i],'ccode','cname','cspec');if(o){rows[i]=o;hit++;}});
  if(!hit)return null;var q={};q[x.arr]=rows;return q;
}
function matImpactBox(s,r,fm){
  var box=h('div',{class:'editimpact','aria-live':'polite'}),last=null;
  var draw=function(){
    var v=fm.values(),P=matPlan(r,v),bad=P.clash||P.block.length;
    box.hidden=!P.on;if(!P.on){box.replaceChildren();last=null;return;}
    box.classList.toggle('bad',!!bad);
    var diff=P.merge?edF(s).filter(function(f){return f.k!=='code'&&!editSame(P.merge[f.k],v[f.k]);}):[];
    var sig=JSON.stringify([P.nc,P.n,!!P.merge,P.clash,P.block,diff.map(function(f){return [f.k,v[f.k]];})]);if(sig===last)return;last=sig;   /* 칸을 벗어나며 누른 단추가 다시 그려져 사라지지 않게 */
    box.replaceChildren(h('b',{},'영향: '+matImpactText(P.n)),
      P.docs.length?h('div',{},'저장하면 이 기록은 수정대기가 되고, 이 문서들의 번호는 「'+P.oc+'」 → 「'+P.nc+'」 로 바로 바뀝니다(수정 취소 때 함께 되돌림).'):'',
      P.merge?h('div',{},'같은 번호로 불러온 문서 「'+clsT(P.merge.name)+'」 이(가) 있습니다. 수정 저장을 누르면 이 기록에 합쳐지고 그 문서는 없어집니다(수정 취소 때 되살림).'):'',
      diff.length?h('div',{},'불러온 문서와 다른 칸: '+diff.map(function(f){return f.label+' '+editShow(v[f.k])+' / 불러온 값 '+editShow(P.merge[f.k]);}).join(' · ')):'',
      diff.length?h('button',{type:'button',class:'btn small',on:{click:function(){var o={};edF(s).forEach(function(f){o[f.k]=f.k==='code'?P.nc:P.merge[f.k];});fm.fill(o,[]);draw();}}},'불러온 값으로 칸 채우기'):'',
      P.clash?h('div',{},P.clash):'',
      P.block.length?h('div',{},'지금은 저장할 수 없습니다 — '+P.block.slice(0,3).join(', ')+(P.block.length>3?' 외 '+(P.block.length-3)+'건':'')+'.'):'');
  };
  fm.el.addEventListener('input',draw);fm.el.addEventListener('change',draw);
  fm.submit.parentNode.before(box);draw();
}
function matEditSave(s,rep,fm,nv,say){
  var id=rep.id,P=matPlan(rep,nv);
  if(P.clash){say(P.clash,true);return;}
  if(P.block.length){say('지금은 저장할 수 없습니다 — '+P.block[0]+'. 처리가 끝난 뒤 다시 하세요.',true);return;}
  var list=[{c:'erp_materials',id:id}].concat(P.merge?[{c:'erp_materials',id:P.merge.id}]:[],P.docs.map(function(x){return {c:x.c,id:x.id};}));
  if(list.length>450){say('함께 바뀔 기록이 너무 많습니다('+list.length+'건).',true);return;}
  if(!confirm('자재번호 「'+P.oc+'」 → 「'+P.nc+'」\n영향: '+matImpactText(P.n)+(P.merge?'\n같은 번호로 불러온 문서 「'+clsT(P.merge.name)+'」 을(를) 이 기록에 합치고 없앱니다.':'')+'\n저장할까요?'))return;
  nv.code=P.nc;
  var out={},fr={code:P.oc,name:rep.name==null?'':rep.name,spec:rep.spec==null?'':rep.spec},to={code:P.nc,name:nv.name==null?'':nv.name,spec:nv.spec==null?'':nv.spec};
  fm.submit.disabled=true;
  db.updateAll(list,function(curs){
    var o0=editPatch(s,curs[0]||{},nv,out);if(!o0)return null;
    var res=[o0],i=1,bad='',at=o0.edit.at,merged=null;
    if(P.merge){var m=curs[i++];
      if(!m||clsT(m.code)!==P.nc||m.source!=='영림원'||m.status!=='완료'||hasEdit(m)){bad='합칠 문서가 그 사이 바뀌었습니다';}
      else{merged={id:P.merge.id,doc:m};res.push({$delete:1});}}
    P.docs.forEach(function(x){var c=curs[i++];
      var p=c&&c.status!=='진행중'&&!hasEdit(c)?matRewrite(c,x,fr,to):null;
      if(!p){bad=bad||'함께 바뀔 문서가 그 사이 바뀌었습니다';return;}
      p.editLog=(c.editLog||[]).concat([{at:at,kind:'따라 바뀜',changed:['자재번호'],before:{'자재번호':P.oc},after:{'자재번호':P.nc},note:'7 자재등록 「'+clsT(to.name)+'」 수정에 따라'}]);
      res.push(p);});
    if(bad){out.why=bad+'. 다시 열어 고쳐 주세요.';return null;}
    o0.edit.ref={docs:P.docs.map(function(x){return {c:x.c,id:x.id,key:x.key,arr:x.arr,idx:x.idx};}),n:P.n,merged:merged,from:fr,to:to};
    return res;
  }).then(function(ok){
    fm.submit.disabled=false;
    if(!ok){say(out.why||'저장하지 못했습니다.',!/바뀐 칸이 없어/.test(out.why||''));return;}
    if(fm.onSaved)fm.onSaved(nv);   /* v311 */
    delete EDITING[s.key+'/'+id];renderList();flash('수정 대기로 저장했습니다. 바뀐 칸 '+out.n+'개 · 함께 바뀜: '+matImpactText(P.n)+(P.merge?' · 불러온 문서 합침':'')+'.');
  },function(e){fm.submit.disabled=false;say('저장하지 못했습니다. '+errText(e),true);});
}
function matEditCancel(s,r){
  var T=r.edit.ref,at=new Date().toISOString(),mg=T.merged;
  var list=[{c:'erp_materials',id:r.id}].concat(mg?[{c:'erp_materials',id:mg.id}]:[],T.docs.map(function(x){return {c:x.c,id:x.id};}));
  db.updateAll(list,function(curs){
    var cur=curs[0];
    if(!cur||!hasEdit(cur)||(cur.status!=='수정대기'&&cur.status!=='오류'))return null;
    var e=cur.edit,o0=Object.assign({},e.before);
    o0.status='완료';o0.agentNote=e.prevNote||'';o0.edit=null;
    o0.editLog=(cur.editLog||[]).concat([{at:at,kind:'취소',changed:e.changed,before:e.before,after:e.after}]);
    var res=[o0],i=1;
    if(mg){var m=curs[i++];res.push(m?null:{$set:mg.doc});}   /* 그 사이 같은 문서가 다시 생겼으면 그대로 */
    T.docs.forEach(function(x){var c=curs[i++],p=c?matRewrite(c,x,T.to,T.from):null;   /* 그 사이 따로 바뀐 줄은 그대로 */
      if(!p){res.push(null);return;}
      p.editLog=(c.editLog||[]).concat([{at:at,kind:'따라 되돌림',changed:['자재번호'],before:{'자재번호':T.to.code},after:{'자재번호':T.from.code},note:'7 자재등록 수정 취소'}]);
      res.push(p);});
    return res;
  }).then(function(ok){flash(ok?'수정을 취소했습니다. 원래 값으로 돌아갔습니다(함께 바뀐 기록도).':'그 사이 입력 작업자가 처리를 시작해 취소하지 못했습니다.',!ok);},
    function(e){flash('취소하지 못했습니다. '+errText(e),true);});
}
/* ---------- v40 3 분류 「수정」 — 분류는 나무라서 대·중분류 이름을 바꾸면 아래 기록이 따라 바뀐다 ----------
   사장님 말씀: 「분류에는 수정 입력 없나」 → 「분류도 수정할 수 있게 합시다」. 수정 폼·editPatch·수정대기·이력·취소는 v34 품목과 같은 코드.
   한 문서 = 소분류 한 줄(대 > 중 > 소). 대·중분류 이름 고침 = 영림원의 그 대·중분류 하나의 이름 고침(옮기기 아님).
   · 같은 대·중분류 찾기 = 영림원 코드(ylwCode 「대/중/소」)가 둘 다 있으면 코드로, 없으면(아직 대기인 새 분류) 품목구분 + 이름으로.
   · 고친 문서만 수정대기(입력 작업자가 영림원에서 한 번 고침). 같은 대·중분류의 다른 분류 문서는 대·중 이름만 바로 바꾸고 editLog 「따라 바뀜」(상태 그대로).
   · 그 분류를 쓰는 4 품목·5 자재 문서의 소분류 경로(small)도 바로 바꾼다 — 영림원 품목은 분류를 코드로 물고 있어 품목은 영림원에서 고칠 것이 없다.
   · 모두 한 트랜잭션(db.updateAll). 고친 문서 edit.tree = {cls:[{id,before,after}], items:[{id,before,after}], coll, n} — 「수정 취소」가 이것으로 함께 되돌린다.
   · 막음: 같은 이름 대·중분류·경로가 이미 있음(합치기 안 됨) · 함께 바뀔 분류가 처리 중·수정 중 · 함께 바뀔 품목·자재가 처리 중. */
function clsT(v){return String(v==null?'':v).trim();}
function clsSeg(r,i){var c=clsT(r&&r.ylwCode).split('/');return c.length===3?clsT(c[i]):'';}
function clsSame(a,b,lv){   /* lv 0 = 같은 대분류, 1 = 같은 중분류(대분류도 같음) */
  if(a.kind!==b.kind)return false;
  for(var i=0;i<=lv;i++){var ca=clsSeg(a,i),cb=clsSeg(b,i),k=i?'mid':'big';
    if(ca&&cb){if(ca!==cb)return false;}else if(clsT(a[k])!==clsT(b[k]))return false;}
  return true;
}
function clsImpactText(n){return '하위 분류 '+(n.cls||0)+'개 · 품목 '+(n.items||0)+'개 · 자재 '+(n.mats||0)+'개';}
function clsPlan(rep,nv){
  var bigR=clsT(nv.big)!==clsT(rep.big),midR=clsT(nv.mid)!==clsT(rep.mid);
  var others=(data.classes||[]).filter(function(r){return r.id!==rep.id&&r.kind===rep.kind;});
  var P={cls:[],items:[],block:[],clash:'',glued:[],coll:rep.kind==='자재'?'materials':'items'},map={};
  var to=function(r){var b=bigR&&clsSame(r,rep,0),m=midR&&clsSame(r,rep,1);return {b:b,m:m,big:b?clsT(nv.big):clsT(r.big),mid:m?clsT(nv.mid):clsT(r.mid),name:clsT(r.name)};};
  var gl=function(t){if(P.glued.indexOf(t)<0)P.glued.push(t);};
  var glue=function(r,x){   /* 영림원이 위 이름을 이어 붙여 둔 하위 이름(리빙룸_수납장) — 따라 바뀌는지 확인 못 함 */
    if(x.b&&!(r===rep&&midR)&&clsT(r.mid).indexOf(clsT(rep.big)+'_')===0)gl(clsT(r.mid));
    if((x.m||x.b)&&!(r===rep&&clsT(nv.name)!==clsT(rep.name))&&clsT(r.name).indexOf(clsT(x.m?rep.mid:rep.big)+'_')===0)gl(clsT(r.name));};
  others.forEach(function(r){
    var x=to(r);if(!x.b&&!x.m)return;
    var o={id:r.id,before:{},after:{}};
    if(x.b){o.before.big=r.big==null?'':r.big;o.after.big=x.big;}
    if(x.m){o.before.mid=r.mid==null?'':r.mid;o.after.mid=x.mid;}
    P.cls.push(o);glue(r,x);
    if(r.status==='진행중'||hasEdit(r))P.block.push('분류 「'+clsPath(r)+'」 '+(hasEdit(r)?'수정 중':'영림원 처리 중'));
    map[clsPath(r)]=clsPath(x);
  });
  glue(rep,{b:bigR,m:midR});
  var np=clsPath(nv);if(np!==clsPath(rep))map[clsPath(rep)]=np;
  if(bigR&&others.some(function(r){return clsT(r.big)===clsT(nv.big)&&!clsSame(r,rep,0);}))
    P.clash='대분류 「'+clsT(nv.big)+'」 이(가) 이미 있습니다. 다른 대분류로 옮기거나 합치는 수정은 안 됩니다.';
  else if(midR&&others.some(function(r){var x=to(r);return x.big===clsT(nv.big)&&clsT(r.mid)===clsT(nv.mid)&&!clsSame(r,rep,1);}))
    P.clash='대분류 「'+clsT(nv.big)+'」 아래에 중분류 「'+clsT(nv.mid)+'」 이(가) 이미 있습니다. 다른 중분류로 옮기거나 합치는 수정은 안 됩니다.';
  else if(others.some(function(r){return clsPath(to(r))===np;}))
    P.clash='같은 분류 「'+np+'」 이(가) 이미 있습니다.';
  var noun=P.coll==='items'?'품목':'자재';
  (data[P.coll]||[]).forEach(function(r){
    var o=clsT(r.small);if(!(o in map))return;
    P.items.push({id:r.id,before:o,after:map[o]});
    if(r.status==='진행중')P.block.push(noun+' 「'+clsT(r.name)+'」 영림원 처리 중');
  });
  P.n={cls:P.cls.length,items:P.coll==='items'?P.items.length:0,mats:P.coll==='materials'?P.items.length:0};
  return P;
}
function clsImpactBox(s,r,fm){
  var box=h('div',{class:'editimpact','aria-live':'polite'});
  var draw=function(){
    var v=fm.values(),P=clsPlan(r,v),bad=P.clash||P.block.length;
    box.classList.toggle('bad',!!bad);
    box.replaceChildren(h('b',{},'영향: '+clsImpactText(P.n)),
      P.clash?h('div',{},P.clash):'',
      P.block.length?h('div',{},'지금은 저장할 수 없습니다 — '+P.block.slice(0,3).join(', ')+(P.block.length>3?' 외 '+(P.block.length-3)+'건':'')+'.'):'',
      P.glued.length?h('div',{},'이름에 위 분류 이름이 이어 붙은 하위 분류 '+P.glued.length+'개(예 「'+P.glued[0]+'」)는 이름이 그대로입니다 — 바꾸려면 그 분류에서 따로 수정하세요.'):'');
  };
  fm.el.addEventListener('input',draw);fm.el.addEventListener('change',draw);
  fm.submit.parentNode.before(box);draw();
}
function clsEditSave(s,id,fm,nv,say){
  var rep=(data.classes||[]).filter(function(r){return r.id===id;})[0];
  if(!rep){say('기록을 찾지 못했습니다.',true);return;}
  var P=clsPlan(rep,nv);
  if(P.clash){say(P.clash,true);return;}
  if(P.block.length){say('지금은 저장할 수 없습니다 — '+P.block[0]+'. 처리가 끝난 뒤 다시 하세요.',true);return;}
  var list=[{c:'erp_classes',id:id}].concat(P.cls.map(function(x){return {c:'erp_classes',id:x.id};}),P.items.map(function(x){return {c:'erp_'+P.coll,id:x.id};}));
  if(list.length>450){say('함께 바뀔 기록이 너무 많습니다('+list.length+'건). 나눠서 고쳐 주세요.',true);return;}
  if((P.cls.length||P.items.length)&&!confirm('영향: '+clsImpactText(P.n)+'\n「'+clsPath(rep)+'」 → 「'+clsPath(nv)+'」\n이 기록은 수정대기, 함께 바뀌는 기록은 대·중분류 이름·소분류 경로가 바로 바뀝니다. 저장할까요?'))return;
  var out={},at,title=clsPath(rep);
  fm.submit.disabled=true;
  db.updateAll(list,function(curs){
    var o0=editPatch(s,curs[0]||{},nv,out);if(!o0)return null;
    at=o0.edit.at;
    o0.edit.tree={cls:P.cls,items:P.items,coll:P.coll,n:P.n};
    var res=[o0],i=1,bad='';
    P.cls.forEach(function(x){var c=curs[i++];
      if(!c||c.status==='진행중'||hasEdit(c)||Object.keys(x.before).some(function(k){return clsT(c[k])!==clsT(x.before[k]);})){bad=bad||'함께 바뀔 분류가 그 사이 바뀌었습니다';return;}
      var o=Object.assign({},x.after);
      o.editLog=(c.editLog||[]).concat([{at:at,kind:'따라 바뀜',changed:Object.keys(x.after),before:x.before,after:x.after,note:'「'+title+'」 수정에 따라'}]);
      res.push(o);});
    P.items.forEach(function(x){var c=curs[i++];
      if(!c||c.status==='진행중'||clsT(c.small)!==x.before){bad=bad||'함께 바뀔 '+(P.coll==='items'?'품목':'자재')+' 기록이 그 사이 바뀌었습니다';return;}
      var o={small:x.after,editLog:(c.editLog||[]).concat([{at:at,kind:'따라 바뀜',changed:['small'],before:{small:x.before},after:{small:x.after},note:'분류 「'+title+'」 수정에 따라'}])};
      if(hasEdit(c)&&c.edit.after&&clsT(c.edit.after.small)===x.before){o.edit=JSON.parse(JSON.stringify(c.edit));o.edit.after.small=x.after;}   /* 수정대기 품목의 고칠 값도 새 경로로 */
      res.push(o);});
    if(bad){out.why=bad+'. 다시 열어 고쳐 주세요.';return null;}
    return res;
  }).then(function(ok){
    fm.submit.disabled=false;
    if(!ok){say(out.why||'저장하지 못했습니다.',!/바뀐 칸이 없어/.test(out.why||''));return;}
    delete EDITING[s.key+'/'+id];renderList();flash('수정 대기로 저장했습니다. 바뀐 칸 '+out.n+'개'+(P.cls.length||P.items.length?' · 함께 바뀜: '+clsImpactText(P.n):'')+'.');
  },function(e){fm.submit.disabled=false;say('저장하지 못했습니다. '+errText(e),true);});
}
function clsEditCancel(s,r){
  var T=r.edit.tree,at=new Date().toISOString(),title=clsPath(r);
  var list=[{c:'erp_classes',id:r.id}].concat((T.cls||[]).map(function(x){return {c:'erp_classes',id:x.id};}),(T.items||[]).map(function(x){return {c:'erp_'+T.coll,id:x.id};}));
  db.updateAll(list,function(curs){
    var cur=curs[0];
    if(!cur||!hasEdit(cur)||(cur.status!=='수정대기'&&cur.status!=='오류'))return null;
    var e=cur.edit,o0=Object.assign({},e.before);
    o0.status='완료';o0.agentNote=e.prevNote||'';o0.edit=null;
    o0.editLog=(cur.editLog||[]).concat([{at:at,kind:'취소',changed:e.changed,before:e.before,after:e.after}]);
    var res=[o0],i=1;
    (T.cls||[]).forEach(function(x){var c=curs[i++],o={},ks=[];
      if(c)Object.keys(x.after).forEach(function(k){if(clsT(c[k])===clsT(x.after[k])){o[k]=x.before[k];ks.push(k);}});   /* 그 사이 따로 바뀐 칸은 그대로 */
      if(!ks.length){res.push(null);return;}
      var b={},a={};ks.forEach(function(k){b[k]=x.after[k];a[k]=x.before[k];});
      o.editLog=(c.editLog||[]).concat([{at:at,kind:'따라 되돌림',changed:ks,before:b,after:a,note:'「'+title+'」 수정 취소'}]);res.push(o);});
    (T.items||[]).forEach(function(x){var c=curs[i++];
      if(!c||clsT(c.small)!==x.after){res.push(null);return;}
      var o={small:x.before,editLog:(c.editLog||[]).concat([{at:at,kind:'따라 되돌림',changed:['small'],before:{small:x.after},after:{small:x.before},note:'분류 「'+title+'」 수정 취소'}])};
      if(hasEdit(c)&&c.edit.after&&clsT(c.edit.after.small)===x.after){o.edit=JSON.parse(JSON.stringify(c.edit));o.edit.after.small=x.before;}
      res.push(o);});
    return res;
  }).then(function(ok){flash(ok?'수정을 취소했습니다. 원래 값으로 돌아갔습니다(함께 바뀐 기록도).':'그 사이 입력 작업자가 처리를 시작해 취소하지 못했습니다.',!ok);},
    function(e){flash('취소하지 못했습니다. '+errText(e),true);});
}
/* ---------- v35 4 품목 「완료 품목 불러오기」 — 완료 품목을 셀 표로 한 화면에 놓고 바로 고친다 ----------
   줄 = 완료(「영림원」 불러온 것 포함) + 수정 중(수정대기·진행중·오류 — 잠금, 상태·「수정 취소」). 칸 = 4 품목 칸 그대로. 품번 잠금.
   드롭다운 칸은 목록 안 값만(붙여넣기도 목록 밖이면 안 넣음). 엑셀·구글시트에서 여러 칸 복사 → 고른 칸부터 붙여넣기.
   고친 칸 = 노란 바탕, 마우스를 올리면 원래 값. 「수정 저장」 = 바뀐 줄만 v34 와 같은 editPatch(수정대기·edit·editLog). 친 값(SHEET.draft)은 목록을 다시 그려도 남는다. */
var SHEET={open:false,q:'',draft:{}},sheetDraw=null;   /* draft = 문서 id → {칸 키: 새 값} — 원래 값과 같아지면 지운다 */
var SHEET_W={name:260,code:110,spec:120,eng:170,asset:96,state:96,io:84,imp:90,unit:80,small:280,rep:70};
function sheetRows(s){return (data[s.key]||[]).filter(function(r){return r.status==='완료'||hasEdit(r);})
  .sort(function(a,b){return String(a.code||'').localeCompare(String(b.code||''));});}
function sheetLocked(r){return !(r.status==='완료'&&!hasEdit(r));}
function sheetList(f){return f.dl?(LISTS[f.dl]||[]):(f.opts?optVals(f):[]);}
function sheetIsList(f){return f.type==='select'||f.type==='combo'||!!f.dl;}
function sheetVal(r,k){var d=SHEET.draft[r.id];return d&&(k in d)?d[k]:r[k];}
function sheetBad(f,v){if((f.req)&&isEmpty(typeof v==='string'?v.trim():v))return '필수 칸입니다.';return f.valid?f.valid(v):'';}
/* 붙여 넣은 글자 → 칸 값. 목록 칸은 목록 안 값만(아니면 null = 안 넣음) */
function sheetParse(f,t){
  t=String(t==null?'':t).trim();
  if(f.type==='check')return /^(o|v|y|yes|예|true|1|○|●|✓|✔)$/i.test(t);
  if(sheetIsList(f)){if(f.dl)t=t.replace(/\s*>\s*/g,CLS_SEP);return t;}   /* v117 목록 밖 값도 넣음(칸 노란 테두리 · 「미등록」) */
  return t;
}
function sheetSet(r,k,v){
  var d=SHEET.draft[r.id]||(SHEET.draft[r.id]={});
  if(editSame(r[k],v))delete d[k];else d[k]=v;
  if(!Object.keys(d).length)delete SHEET.draft[r.id];
}
/* 엑셀·구글시트가 클립보드에 주는 글(탭 = 칸, 줄바꿈 = 줄, 따옴표 묶음 안의 줄바꿈은 칸 안) */
function parseTsv(t){
  t=String(t).replace(/\r\n?/g,'\n');var rows=[],row=[],cell='',q=false;
  for(var i=0;i<t.length;i++){var c=t[i];
    if(q){if(c==='"'){if(t[i+1]==='"'){cell+='"';i++;}else q=false;}else cell+=c;continue;}
    if(c==='"'&&cell===''){q=true;continue;}
    if(c==='\t'){row.push(cell);cell='';}else if(c==='\n'){row.push(cell);rows.push(row);row=[];cell='';}else cell+=c;}
  if(cell!==''||row.length){row.push(cell);rows.push(row);}
  return rows;
}
function sheetCount(s){
  var n=0,m=0;Object.keys(SHEET.draft).forEach(function(id){var c=Object.keys(SHEET.draft[id]).length;if(c){n++;m+=c;}});return {n:n,m:m};
}
function sheetBox(s){
  var q=h('input',{type:'text',autocomplete:'off',placeholder:'품명·품번 검색 (예: T-al)','aria-label':'품명·품번 검색',value:SHEET.q,on:{input:function(){SHEET.q=q.value;draw();}}});
  var info=h('span',{class:'msg'}),msg=h('span',{class:'msg','aria-live':'polite'});
  var saveBtn=h('button',{type:'button',class:'btn small primary',on:{click:function(){sheetSave(s,say);}}},'수정 저장');
  var cnt=h('span',{class:'msg sheetcnt'});
  var tbody=h('tbody',{});
  var table=h('table',{class:'sheet'},h('thead',{},h('tr',{},h('th',{},'상태'),s.fields.map(function(f){return h('th',{},f.label+(f.k==='code'?' (잠금)':''));}))),tbody);
  var tw=h('div',{class:'tw'},table);
  var box=h('div',{class:'sheetbox',hidden:!SHEET.open},
    h('div',{class:'row'},q,info),tw,h('div',{class:'row'},saveBtn,cnt,msg));
  var vis=[];
  function say(t,bad){msg.textContent=t;msg.className='msg'+(bad?' bad':'');}
  function drawCount(){var c=sheetCount(s);cnt.textContent=c.n?c.n+'줄 · '+c.m+'칸 바뀜':'바뀐 칸 없음';saveBtn.disabled=!c.n||!db;}
  function mark(td,f,r){
    var d=SHEET.draft[r.id],chg=!!d&&(f.k in d),bad=chg?sheetBad(f,d[f.k]):'';
    var un=sheetIsList(f)&&unregF(f,sheetVal(r,f.k));   /* v117 */
    td.classList.toggle('chg',chg);td.classList.toggle('bad',!!bad);td.classList.toggle('unreg',un);
    td.title=(chg?'원래 값: '+editShow(r[f.k])+(bad?'\n'+bad:''):'')+(un?(chg?'\n':'')+'미등록':'');
  }
  function cell(r,f){
    var td=h('td',{'data-k':f.k}),v=sheetVal(r,f.k),ctl;
    if(sheetLocked(r)||f.k==='code'){td.classList.add('lock');td.append(h('span',{},f.type==='check'?(v?'예':''):show(v)));return td;}
    if(f.type==='check')ctl=h('input',{type:'checkbox',checked:!!v,'aria-label':f.label});
    else if(sheetIsList(f)){
      var list=sheetList(f),cur=v==null?'':String(v).trim();
      var dlId='sheetdl-'+f.k;if(!document.getElementById(dlId))document.body.append(h('datalist',{id:dlId}));
      document.getElementById(dlId).replaceChildren.apply(document.getElementById(dlId),list.map(function(o){return h('option',{value:o});}));
      ctl=h('input',{type:'text',autocomplete:'off',list:dlId,'aria-label':f.label,value:cur});   /* v117 목록에서 고르거나 직접 적음 */
      if(f.dl&&upHas(f.dl))(function(c){c._업고르기=function(){upPick(c,f.dl,sheetList(f),null,'',function(v){c.value=v;c.dispatchEvent(new Event('input',{bubbles:true}));c.dispatchEvent(new Event('change',{bubbles:true}));});};})(ctl);   /* v379 ▾ = 고르기 창(드롭끝.js v3) */
    }else ctl=h('input',{type:'text',autocomplete:'off','aria-label':f.label,value:v==null?'':String(v)});
    ctl.setAttribute('data-id',r.id);ctl.setAttribute('data-k',f.k);
    ctl.style.width=(SHEET_W[f.k]||120)+'px';if(f.mono)ctl.style.fontFamily='var(--mono)';
    var on=function(){sheetSet(r,f.k,f.type==='check'?ctl.checked:ctl.value);mark(td,f,r);drawCount();};
    ctl.addEventListener('input',on);ctl.addEventListener('change',on);
    if(ctl.type==='text')ctl.addEventListener('keydown',function(e){   /* Enter·↑↓ = 위아래 줄 같은 칸 */
      var dir=e.key==='Enter'||e.key==='ArrowDown'?1:e.key==='ArrowUp'?-1:0;if(!dir||e.isComposing)return;
      var i=vis.indexOf(r)+dir,nx=vis[i]&&tbody.querySelector('[data-id="'+vis[i].id+'"][data-k="'+f.k+'"]');
      if(nx){e.preventDefault();nx.focus();if(nx.select)nx.select();}});
    td.append(ctl);mark(td,f,r);return td;
  }
  function draw(){
    if(!box.isConnected){sheetDraw=null;return;}
    var a=data[s.key];
    var ae=document.activeElement,fk=ae&&box.contains(ae)&&ae.getAttribute('data-k')?{id:ae.getAttribute('data-id'),k:ae.getAttribute('data-k'),a:ae.selectionStart,b:ae.selectionEnd}:null;
    var all=a?sheetRows(s):[];
    all.forEach(function(r){if(sheetLocked(r))delete SHEET.draft[r.id];});   /* 그 사이 수정 중이 된 줄은 친 값을 버린다 */
    Object.keys(SHEET.draft).forEach(function(id){if(!all.some(function(r){return r.id===id;}))delete SHEET.draft[id];});
    var qq=SHEET.q.trim().toLowerCase();
    vis=all.filter(function(r){return !qq||String(r.name||'').toLowerCase().indexOf(qq)>=0||String(r.code||'').toLowerCase().indexOf(qq)>=0;});
    info.textContent=a==null?'불러오는 중입니다.':(qq?vis.length+'줄 / 전체 '+all.length+'줄':all.length+'줄');
    var span=s.fields.length+1;
    tbody.replaceChildren.apply(tbody,!vis.length?[h('tr',{},h('td',{colspan:span,class:'empty0'},a==null?'불러오는 중입니다.':all.length?'찾는 품목이 없습니다.':'완료된 품목이 없습니다.'))]:
      vis.map(function(r){
        var st=stOf(r),lk=sheetLocked(r);
        var stTd=h('td',{class:'st'},h('span',{class:'chip '+st},st),
          lk&&(st==='수정대기'||st==='오류')?h('button',{type:'button',class:'btn small',on:{click:function(){editCancel(s,r);}}},'수정 취소'):null);
        return h('tr',{class:lk?'locked':''},stTd,s.fields.map(function(f){return cell(r,f);}));
      }));
    if(fk){var el=tbody.querySelector('[data-id="'+fk.id+'"][data-k="'+fk.k+'"]');if(el){el.focus();try{if(fk.a!=null)el.setSelectionRange(fk.a,fk.b);}catch(e){}}}
    drawCount();
  }
  box.addEventListener('paste',function(e){
    var t=e.target,k=t&&t.getAttribute&&t.getAttribute('data-k'),id=t&&t.getAttribute&&t.getAttribute('data-id');if(!k||!id)return;
    var txt=(e.clipboardData||window.clipboardData).getData('text/plain');if(txt==null)return;
    var g=parseTsv(txt);if(!g.length)return;
    if(g.length===1&&g[0].length===1&&t.type==='text')return;   /* 한 칸을 칸 안에 붙이면 보통 붙여넣기 */
    e.preventDefault();
    var r0=vis.map(function(r){return r.id;}).indexOf(id),c0=s.fields.map(function(f){return f.k;}).indexOf(k),put=0,lock=0,out=0,no=[];
    g.forEach(function(line,i){line.forEach(function(v,j){
      var r=vis[r0+i],f=s.fields[c0+j];
      if(!r||!f){out++;return;}
      if(sheetLocked(r)||f.k==='code'){lock++;return;}
      var x=sheetParse(f,v);if(x===null){no.push(f.label+' 「'+String(v).trim()+'」');return;}
      sheetSet(r,f.k,x);put++;
    });});
    draw();
    say(put+'칸 붙여 넣었습니다.'+(no.length?' 목록 밖 값 '+no.length+'칸은 넣지 않았습니다: '+no.slice(0,3).join(', ')+(no.length>3?' 외':'')+'.':'')+(lock?' 잠긴 칸 '+lock+'칸은 건너뛰었습니다.':'')+(out?' 표 밖 '+out+'칸은 버렸습니다.':''),!!no.length);
  });
  sheetDraw=draw;   /* 화면에 붙인 뒤 renderStep 이 그린다 */
  return box;
}
function sheetSave(s,say){
  if(!db){say('저장소에 연결되지 않아 저장할 수 없습니다.',true);return;}
  var rows=sheetRows(s),ids=Object.keys(SHEET.draft).filter(function(id){return rows.some(function(r){return r.id===id&&!sheetLocked(r);});});
  if(!ids.length){say('바뀐 칸이 없어 저장하지 않았습니다.');return;}
  var bad=0;
  ids.forEach(function(id){var d=SHEET.draft[id];s.fields.forEach(function(f){if((f.k in d)&&sheetBad(f,d[f.k]))bad++;});});
  if(bad){say('빨간 칸 '+bad+'곳을 고쳐 주세요(필수 칸이 비었거나 목록 밖 값).',true);return;}
  var c=sheetCount(s);
  if(!confirm(c.n+'줄 · '+c.m+'칸 바뀜\n바뀐 줄만 수정대기로 저장합니다. 입력 작업자가 영림원에서 고칩니다.'))return;
  var res=[];
  Promise.all(ids.map(function(id){
    var d=SHEET.draft[id],out={};
    return db.collection('erp_'+s.key).doc(id).updateIf(function(cur){
      var nv={};s.fields.forEach(function(f){var v=(f.k in d)?d[f.k]:cur[f.k];nv[f.k]=typeof v==='string'?v.trim():v;});
      return editPatch(s,cur,nv,out);
    }).then(function(ok){if(ok)delete SHEET.draft[id];res.push(ok?'':out.why||'저장하지 못했습니다.');},function(e){res.push('저장하지 못했습니다. '+errText(e));});
  })).then(function(){
    var ok=res.filter(function(x){return !x;}).length,fail=res.filter(Boolean);
    if(sheetDraw)sheetDraw();
    say(ok+'줄을 수정 대기로 저장했습니다.'+(fail.length?' '+fail.length+'줄은 저장하지 못했습니다: '+fail[0]:''),!!fail.length);
  });
}
function delBtn(s,r){
  var armed=false,t;
  var b=h('button',{type:'button',class:'btn small',on:{click:function(){
    if(!armed){armed=true;b.textContent='정말 삭제';clearTimeout(t);t=setTimeout(function(){armed=false;b.textContent='삭제';},3000);return;}
    db.collection('erp_'+s.key).doc(r.id).deleteIf(canDel).then(function(ok){if(!ok)flash('그 사이 진행중·완료로 바뀌어 남겼습니다.',true);else nwDropRows(s.key,[r]);},function(e){flash('삭제하지 못했습니다. '+errText(e),true);});   /* v103 지우기 직전 다시 읽음 */
  }}},'삭제');
  return b;
}
function errText(e){
  var c=e&&e.code;
  if(c==='erp-perm'||c==='invalid_argument'||c==='permission-denied'||c==='unauthenticated')return '권한이 없습니다. 담당자 관리에서 이 메뉴의 권한을 받아야 합니다.';   /* v115 */
  if(c==='quota_exceeded')return '저장 한도에 도달했습니다.';
  return '잠시 뒤 다시 시도해 주세요.';
}
var toast=null;
function flash(text,bad){
  var el=form&&document.body.contains(form.msg)?form.msg:null;
  if(!el){if(!toast){toast=h('div',{class:'msg toast',role:'status','aria-live':'polite'});document.body.append(toast);}el=toast;}   /* v103 입력 칸이 없는 화면(생산·불러오기 요청 등)의 알림 */
  el.textContent=text;el.className='msg'+(bad?' bad':'')+(el===toast?' toast':'');
  clearTimeout(msgTimer);if(!bad||el===toast)msgTimer=setTimeout(function(){el.textContent='';},bad?8000:3500);
}
function patch(s,r,o){db.collection('erp_'+s.key).doc(r.id).update(o).catch(function(e){flash('변경하지 못했습니다. '+errText(e),true);});}
/* v46 오래 열어 둔 화면(옛 판)으로 저장하지 않게: 저장 직전 배포판 판 번호를 읽어 더 새 판이면 막는다. 못 읽으면(오프라인·파일로 연 화면) 그냥 저장 */
var VER=+(String((document.querySelector('.ver')||{}).textContent||'').match(/\d+/)||[0])[0];
function freshCheck(){if(머리없음)return Promise.resolve('');
  if(!/^https?:/.test(location.protocol))return Promise.resolve('');
  return fetch(location.href.split('#')[0],{cache:'no-store'}).then(function(r){return r.ok?r.text():'';}).then(function(t){
    var m=String(t).slice(0,400).match(/올린다:\s*v(\d+)/);
    return m&&+m[1]>VER?'새 판(v'+m[1]+')이 나왔습니다. 지금 화면은 v'+VER+' 입니다 — 새로고침(⌘R)한 뒤 다시 올려 주세요. 저장하지 않았습니다.':'';
  },function(){return '';});
}
function save(s){
  if(!db){flash('저장소에 연결되지 않아 저장할 수 없습니다.',true);return;}
  form.submit.disabled=true;
  freshCheck().then(function(old){form.submit.disabled=false;if(old){flash(old,true);return;}save2(s);});
}
function stepAdd(s,v,st){   /* v98 대기 문서 쌓기 — 입력 칸 저장과 공용 팝업이 같이 쓴다 · v460 st = 처음 상태(본사 구매 발주 = 발주대기) */
  var doc=Object.assign({},v,{status:st||'대기',agentNote:'',createdAt:new Date().toISOString(),route:routeOf(s)});if(s.fillDoc)s.fillDoc(doc);
  return db.collection('erp_'+s.key).add(doc).then(function(ref){return {doc:doc,id:ref&&ref.id};});
}
/* ---------- v98 공용 등록 팝업 ----------
   사장님 말씀: 「그런 모든 액션을 이 입력폼에서 할 수 있게 해보자는거야」. 앞 단계가 비어 있을 때 그 단계로 옮겨 가지 않고 그 자리에서 등록한다.
   stepPopup(단계 키,{title,note,fill,check(값→막는 글자),onSaved(문서)}). 칸·검사 = 그 단계 buildForm, 저장 = stepAdd(입력 칸과 같은 길). 지금은 7 BOM 엣지필름 바꾸기만 쓴다. */
function stepPopup(key,o){
  var s=BYKEY[key],fm=buildForm(s),dlg=h('dialog',{class:'stepdlg','aria-label':o.title||s.title});
  var say=function(t,bad){fm.msg.textContent=t;fm.msg.className='msg'+(bad?' bad':'');};
  fm.submit.textContent='등록 저장';
  fm.submit.after(h('button',{type:'button',class:'btn',on:{click:function(){dlg.close();}}},'닫기'));
  fm.el.addEventListener('submit',function(e){
    e.preventDefault();
    if(!db){say('저장소에 연결되지 않아 저장할 수 없습니다.',true);return;}
    var res=fm.collect();
    if(!res.ok){say(res.fmt?res.fmt:'필수 항목 '+res.count+'곳이 비어 있습니다.',true);if(res.first)res.first.focus();return;}
    var why=(s.saveCheck?s.saveCheck(res.value):'')||(o.check?o.check(res.value):'');if(why){say(why,true);return;}
    fm.submit.disabled=true;
    freshCheck().then(function(old){
      if(old){fm.submit.disabled=false;say(old,true);return;}
      return stepAdd(s,res.value).then(function(x){
        var d=Object.assign({id:x.id},x.doc);
        if(data[key]&&!data[key].some(function(r){return r.id===d.id;}))data[key].push(d);   /* 스냅샷이 오기 전에도 바로 고를 수 있게 */
        dlg.close();if(o.onSaved)o.onSaved(d);
      },function(e){fm.submit.disabled=false;say('저장하지 못했습니다. '+errText(e),true);});
    });
  });
  dlg.addEventListener('close',function(){dlg.remove();});
  dlg.append(h('h3',{},o.title||s.title),fm.el);
  document.body.append(dlg);dlg.showModal();   /* 칸이 화면에 붙은 뒤 채운다 */
  if(o.fill)fm.fill(o.fill,[]);
  return dlg;
}
function save2(s){
  var res=form.collect();
  if(!res.ok){flash(res.fmt?res.fmt:'필수 항목 '+res.count+'곳이 비어 있습니다.',true);if(res.first)res.first.focus();return;}
  var blk=bulkBlock();if(blk){flash(blk,true);return;}
  var dupM=s.saveCheck?s.saveCheck(res.value):'';if(dupM){flash(dupM,true);return;}   /* v48 품번 + 흐름 겹침 */
  form.submit.disabled=true;
  var doc,np=[];
  /* v20 공정·공정흐름: 목록에 없는 공정을 먼저 erp_processes 에 대기로 쌓고(입력 작업자가 공정을 먼저 넣는다) 흐름을 쌓는다 */
  (s.flowCols?addNewProcs(res.value.rows,res.memos).then(function(a){np=a;}):Promise.resolve()).then(function(){
    return stepAdd(s,res.value).then(function(x){doc=x.doc;doc.id=doc.id||x.id;});
  }).then(function(){var fromBulk=bulk&&bulk.cur;if(fromBulk)dataPut(s.key,doc);bulkSaved();form.reset();
    var more=np.length?' 새 공정 '+np.length+'개('+np.map(function(x){return x.name;}).join(', ')+')도 공정으로 대기에 쌓였습니다.':'';
    flash((fromBulk?'저장했습니다. 일괄 업로드 목록에서 「저장됨」으로 바뀌었습니다.':'저장했습니다. 대기 상태로 쌓였습니다.')+more);})
   .catch(function(e){flash('저장하지 못했습니다. '+errText(e),true);})
   .then(function(){form.submit.disabled=false;});
}
/* v20: 흐름의 새 공정을 erp_processes 에 「대기」로 쌓는다. 같은 이름(오류 건 빼고)이 이미 있으면 안 쌓는다. 쌓은 것 = [{name,memo}] */
function addNewProcs(rows,memos){
  var todo=newProcsOf(rows,memos),P=BYKEY.processes;
  return todo.reduce(function(p,x){return p.then(function(){
    var d={name:x.name,memo:x.memo,inspect:false,status:'대기',agentNote:'',createdAt:new Date().toISOString(),route:routeOf(P)};
    return db.collection('erp_processes').add(d).then(function(){if(data.processes&&!data.processes.some(function(r){return r.name===d.name&&r.status!=='오류';}))data.processes.push(d);refreshLists();});   /* v53 스냅샷이 먼저 오면 같은 줄이 둘로 보였다 */
  });},Promise.resolve()).then(function(){return todo;});
}
/* ---------- v115 담당자 로그인 · 권한 · 담당자 관리 ----------
   내 권한 = erp_staff/<내 uid> 문서(ME). 관리자(admin)는 모든 메뉴. 메뉴마다 보기(r)·저장(w)·삭제(d).
   화면: 보기 없는 메뉴는 단계 줄에서 빠지고, 저장·삭제는 connectDb 껍데기(erpGuard)가 막는다.
   저장소 규칙(제안 = firestore-rules-제안.rules, 배포 전): 저장·삭제는 컬렉션마다(cols) 막고, 보기는 담당자 전체 허용(드롭다운이 다른 메뉴 자료를 씀). */
var ME=null,STAFF=null,STAFF_ERR=false,staffDraw=null,STAFF_SEL=null,STAFF_DRAFT=null,STAFF_MSG=null;
var ERP_RULES_ON=true;   /* v129 11-09 저장소 규칙 배포됨(firestore-rules-제안.rules) — 되돌리면 false 로 */
BYKEY.staff={key:'staff',n:'',title:'담당자 관리'};
BYKEY.vperm={key:'vperm',n:'',title:'거래처별 발주권한관리'};BYKEY.ids={key:'ids',n:'',title:'아이디관리'};   /* v255 관리자 메뉴 */
function isAdmKey(k){return k==='staff'||k==='vperm'||k==='ids';}
/* ---------- v230 구매발주납품 관리 ----------
   사장님 11-14 「구매발주납품 관리 메뉴를 만들어서 그안에 테스트에 사용된 모든 거래처 박스를 만들어줘」.
   거래처 = 지금까지 테스트에 쓴 거래처 모두(폼 erp_vendors 14곳 = 영림원 T 거래처 14곳, 11-14 읽음). 박스 안은 아직 비움(다음 단계 = 조립처 발주링크, 따로 지시).
   생산외주 발주서 박스 틀(흑백 정사각 .asmtile) · 누른 박스만 보임 · 맨 위 한 줄 경로로 돌아감. 저장·링크 없음. */
BYKEY.pdm={key:'pdm',n:'',title:'생산/구매발주납품관리'};
BYKEY.vappr={key:'vappr',n:'',title:'구매/발주 품의'};   /* v266 */
BYKEY.samei={key:'samei',n:'',title:'동일품'};   /* v506 */
BYKEY.pgb={key:'pgb',n:'',title:'제품별'};   /* v382 */
/* v322 사장님 11-21 「입력폼 구매발주납품관리에 나타나는 T거래처 모두 삭제해주고, 지금 영림원에 등록완료되어 입력폼에 등록완료로 된 T거래처 제외 외주가공·해외매입·국내매입 거래처 모두 나타나게 해줘」
   거래처 박스 = 폼 1 거래처등록(erp_vendors) 완료·영림원에 있음(ylwGone 아님)·거래처종류 외주가공/해외매입/국내매입 중 하나 · 이름이 T 로 시작하면 뺌(화면만, 자료 그대로). 옛 고정 목록(T 14곳) 없앰. */
var PDM_KINDS=['외주가공거래처','해외매입거래처','국내매입거래처'],PDM_ON='';
function pdmVendors(){var a=[];(data.vendors||[]).forEach(function(r){var n=String(r.name||'').trim();
  if(!n||/^T/.test(n)||r.status!=='완료'||ylwGone(r)||!(r.kinds||[]).some(function(k){return PDM_KINDS.indexOf(k)>=0;}))return;if(a.indexOf(n)<0)a.push(n);});
  return a.sort(function(x,y){return x.localeCompare(y,'ko');});}
/* v231 사장님 11-14 「일단 엘데코 현진산업과 같은 구매만 있는 업체박스안에 발주확인 /생산중 /납품완료 박스를 만들어줘」.
   단계 박스 셋은 아직 비움(발주 넣기·단계 넘김·링크는 따로 지시). 저장 없음.
   v233 사장님 11-14 「그럼 이부분이 구매발주 납품박스에 자동으로 적용되게(차후 등록에 따라) 지금 해놓을 수 있나?」·「발주가 없어도 단서가 있으면 해야죠」
   → 고정 목록(PDM_PURONLY) 없앰. 분류 = 폼에 저장된 등록 자료(pdmKind):
     공정 단서 = 제품별공정별워크센터등록(erp_itemwcs wc·proc) · 외주계약등록(erp_contracts vendor·rows.proc) — 워크센터 이름은 워크센터등록(erp_workcenters name→vendor)으로 거래처로 바꿈.
       T조립 = 조립, 다른 공정(T재단·T엣지·T보링 …) = 가공, 둘 다 = 조립·가공.
     구매 단서 = 구매단가등록(erp_purprices vendor) · 구매발주(erp_purords rows.vendor · erp_purchases rows.vendor·pos.vendor). 공정 단서 없이 구매 단서만 = 구매 전용.
     아무 단서 없음 = 미정(박스 안 비움). 오류·영림원에 없음(ylwGone) 문서는 단서로 안 셈. 발주가 없어도 단서면 됨.
   단계 박스(발주확인·생산중·납품완료) = 구매 전용만. 조립·가공은 분류 표시만(단계 박스는 지시 없음). 자료가 바뀌면 refreshAll → pdmDraw 로 다시 그림. */
var PDM_STAGES=['발주확인','생산중','납품대기','납품완료'],   /* v243 납품대기 = 입고수량을 고친 발주 */
  PDM_STG='',PDM_GRP='',pdmDraw=null;   /* v260 PDM_GRP = 묶음(발주서·입고·구매발주·발주·납품) */
var PDM_LAB={asm:'조립업체',proc:'가공업체',both:'조립·가공업체',pur:'구매 전용',none:'미정'};
function pdmKind(v){
  var ok=function(d){return d&&d.status!=='오류'&&!ylwGone(d);},t=function(x){return String(x==null?'':x).trim();};
  var wcV={};(data.workcenters||[]).filter(ok).forEach(function(w){if(t(w.name))wcV[t(w.name)]=t(w.vendor)||t(w.name);});
  var me=function(n){n=t(n);return !!n&&(wcV[n]||n)===v;};
  var asm=false,proc=false,pur=false,seen=function(p){p=t(p);if(!p)return;if(p==='T조립')asm=true;else proc=true;};
  (data.itemwcs||[]).filter(ok).forEach(function(d){if(me(d.wc))seen(d.proc);});
  (data.contracts||[]).filter(ok).forEach(function(d){if(me(d.vendor))(d.rows||[]).forEach(function(r){seen(r&&r.proc);});});
  if(asm&&proc)return 'both';if(asm)return 'asm';if(proc)return 'proc';
  (data.purprices||[]).filter(ok).forEach(function(d){if(t(d.vendor)===v)pur=true;});
  ['purords','purchases'].forEach(function(k){(data[k]||[]).filter(ok).forEach(function(d){(d.rows||[]).concat(d.pos||[]).forEach(function(r){if(r&&t(r.vendor)===v)pur=true;});});});
  return pur?'pur':'none';
}
/* v234 사장님 11-14 「해당업체 공정이 다보여야함」 → 분류 옆에 맡은 공정 모두(pdmKind 와 같은 단서: itemwcs wc·proc·seq · contracts vendor·rows.proc·pseq).
   이름 = 영림원 공정명에서 맨 앞 T 만 뺌(T재단 → 재단) · 겹치면 한 번 · 조립 먼저, 나머지는 공정순서(가장 작은 seq/pseq) 차례, 같으면 먼저 본 차례. 구매 전용·미정은 공정 없음. */
function pdmProcs(v){
  var ok=function(d){return d&&d.status!=='오류'&&!ylwGone(d);},t=function(x){return String(x==null?'':x).trim();};
  var wcV={};(data.workcenters||[]).filter(ok).forEach(function(w){if(t(w.name))wcV[t(w.name)]=t(w.vendor)||t(w.name);});
  var me=function(n){n=t(n);return !!n&&(wcV[n]||n)===v;};
  var seq={},ord=[],seen=function(p,q){p=t(p);if(!p)return;q=parseFloat(q);if(!(p in seq)){seq[p]=isNaN(q)?Infinity:q;ord.push(p);}else if(!isNaN(q)&&q<seq[p])seq[p]=q;};
  (data.itemwcs||[]).filter(ok).forEach(function(d){if(me(d.wc))seen(d.proc,d.seq);});
  (data.contracts||[]).filter(ok).forEach(function(d){if(me(d.vendor))(d.rows||[]).forEach(function(r){if(r)seen(r.proc,r.pseq);});});
  var nm=function(p){return p.length>1&&p.charAt(0)==='T'?p.slice(1):p;},out=[];
  ord.slice().sort(function(a,b){var x=a==='T조립'?0:1,y=b==='T조립'?0:1;return x-y||seq[a]-seq[b]||ord.indexOf(a)-ord.indexOf(b);}).forEach(function(p){var n=nm(p);if(out.indexOf(n)<0)out.push(n);});
  return out;
}
function pdmLab(v){var k=pdmKind(v),p=(k==='pur'||k==='none')?[]:pdmProcs(v);return [PDM_LAB[k]].concat(p).join('\u00a0· ');}   /* 줄은 「·」 뒤에서만 바뀜 */
/* v400 사장님 12-03 「구매발주납품관리박스를 생산/구매발주납품관리 박스로 만들고 내부의 거래처박스를 생산발주와 구매발주로 나눠 관리할 수 있도록 관리 하게 해주세요」
   메인 거래처 박스를 두 묶음으로(화면만, 저장 자료·업체 안 화면 그대로). 나눔 근거 = 이미 있는 분류 pdmKind(v233):
     생산발주 = 공정 단서(제품별공정별워크센터등록 itemwcs · 외주계약등록 contracts) 있는 조립·가공·조립가공 업체.
     구매발주 = 구매 단서만(구매단가 purprices · 구매발주 purords/purchases) 있는 구매 전용 + 단서 없어도 구매+가공품목(v319 구매발주 묶음 mix) 거래처 · 구매 줄 창고 박스(pdmIsWh, 입고 = 구매발주 입고).
     위 단서가 없으면 1 거래처등록(erp_vendors 완료) 거래처종류: 외주가공거래처만 = 생산발주 · 해외매입/국내매입만 = 구매발주.
     그 밖(둘 다·없음) = 미정 묶음(있을 때만) — 어느 쪽인지 확인 안 됨.
   옛 생산/외주 「발주서」 박스 자료(erp_asmbox·erp_asmpo)는 v227·v228 사장님 지시로 뺀 것이라 다시 안 보임. 자주 쓰는 업체·이벤트·모두보기는 묶음마다. */
var PDM_SIDES=[['prod','생산발주','조립·가공 업체 · 외주가공거래처'],['pur','구매발주','구매 전용 · 구매+가공 · 입고 창고 · 매입거래처'],['none','미정','분류 단서 없음']];
/* v402 사장님 12-03 「본사 구매 생산발주 박스도 필요합니다」 → 메인 맨 앞 「본사」 박스(거래처 아님 — 영림원 거래처에 본사 없음) · 안 = 구매발주 · 생산발주(화면만, 읽기만).
   본사 창고 = T본사(PUR_FILM_WH·SHIP_WHS) · 본사(사업단위창고, CLAUDE.md 11-23) · 2 창고등록 창고그룹 「본사」(11-24) → 구매발주 = 완료 구매발주(pdmPurPos all) 중 그 창고로 들어오는 줄.
   본사 생산 = 4 워크센터등록 워크센터구분 「자체생산」(본사-A공장 등, 사장님-규칙 「자체생산은 … 조립 워크센터로 나타낸다」) → 생산발주 = 주간생산계획(erp_prods) 중 그 워크센터 줄이 있는 것. */
var PDM_HQ='본사',PDM_HQ_GRPS=['구매발주','생산발주'];
function pdmHqWhs(){var a=['T본사','본사'];(data.warehouses||[]).forEach(function(w){var n=purTrim(w&&w.name);if(n&&w.status!=='오류'&&!ylwGone(w)&&purTrim(w.group)==='본사'&&a.indexOf(n)<0)a.push(n);});return a;}
function pdmHqPur(){var ws=pdmHqWhs();return pdmPurPos(true).map(function(p){var r=p.rows.filter(function(x){return ws.indexOf(x.wh)>=0;});return r.length?Object.assign({},p,{rows:r}):null;}).filter(Boolean).reverse();}
function pdmSide(v){var k=pdmKind(v);if(k==='asm'||k==='proc'||k==='both')return 'prod';if(k==='pur'||mixRowsOf(v).length||pdmIsWh(v))return 'pur';
  var pk=false,bk=false;(data.vendors||[]).forEach(function(r){if(String(r.name||'').trim()!==v||r.status!=='완료'||ylwGone(r))return;(r.kinds||[]).forEach(function(x){if(x==='외주가공거래처')pk=true;else if(x==='해외매입거래처'||x==='국내매입거래처')bk=true;});});   /* 공정·구매 단서 없으면 1 거래처등록 거래처종류 */
  return pk&&!bk?'prod':bk&&!pk?'pur':'none';}
/* v403 사장님 12-03 「이거래처 박스하나에 발주하고 발주받고 납품받고 ....등등 모든 거래처 관련 모든 상황이 나타나고 입력과 보기를 관점에 따라 제한 할 예정」 · 「(모든 박스를 같은 박스로) 그렇게 해주세요」
   거래처 박스 하나 = vbFace·vbTile·vbOpen(겉: 이름 + 분류 pdmLab + 관점별 내용 body) — 생산/구매발주납품관리 · 본사 › 구매발주·생산발주 · 구매/발주 품의 · 거래처별 발주권한관리가 모두 이것으로 그림.
   거래처 목록 = vbList(관점): 메뉴마다 지금 기준 그대로(합칠 때 빼거나 넣지 않음) — pdm = pdmBoxes · vappr = pdmVendors 중 pdmIsReq · vperm = vrVendors · hqprod = 사장님 지정 4곳 · hqpur = 구매품이 있는 모든 거래처(v406 pdmPurVendors).
   관점별 보기·입력 제한 = 각 메뉴에 있던 것 그대로(새 규칙 없음, 사장님이 뒤에 정함). */
var PDM_HQ_PROD=['진아산업','조혼가구','경기산업','다성씨엔씨산업'],   /* 사장님 「생산발주에는 진아산업 조혼가구 경기산업 다성씨엔시 박스」 — 영림원 거래처 이름 다성씨엔씨산업 */
  PDM_ASMO='조립발주',PDM_VIA='',HQ_ITEMS=null,HQ_IU=null;
/* v422 사장님 12-03 확정(분배 방 「네 작업해 주세요」) — 거래처 박스 뼈대:
   들어가면 거래처 종류별 박스 = 구매/외주발주처(both) 구매·생산·납품 · 구매처(pur) 구매·납품 · 외주생산처(prod) 생산·납품. 납품 = 빈 박스.
   종류(vbKind) = 거래처등록(erp_vendors 완료) 거래처종류(외주가공거래처 = 외주 · 국내매입/해외매입거래처 = 구매) + 완료 구매단가(erp_purprices vendor = 구매)
     + 완료 외주계약(erp_contracts vendor, 워크센터 이름이면 그 거래처) · 완료 워크센터(erp_workcenters vendor) = 외주. 둘 다 = both · 없음 = null(종류 박스 없음).
   박스 목록 = 지금 박스(pdmBoxes) + 위 단서로 종류가 나오는 거래처(T 시험 거래처 뺌) — 미정이어도 등록완료로 조건이 맞으면 자동.
   구매 박스 안 = vbPurPanel(v) · 생산 박스 안 = vbProdPanel(v) (다른 작업자 몫, 없으면 빈 박스) · 본사는 v = '본사'.
   옛 묶음(발주서·입고·구매발주·발주·납품)·할 일 알림·납품 QR·본사 구매발주/생산발주 묶음·조립발주 박스 = VB_OLD=false 로 숨김(코드 그대로, 다시 살릴 때 켬). */
var VB_OLD=false,PDM_HQ_VM='거래처관리';
function vbKind(v){var t=function(x){return String(x==null?'':x).trim();},ok=function(d){return d&&d.status==='완료'&&!ylwGone(d);},pur=false,prod=false;v=t(v);if(!v)return null;
  (data.vendors||[]).forEach(function(r){if(!ok(r)||t(r.name)!==v)return;(r.kinds||[]).forEach(function(x){if(x==='외주가공거래처')prod=true;else if(x==='국내매입거래처'||x==='해외매입거래처')pur=true;});});
  (data.purprices||[]).forEach(function(d){if(ok(d)&&t(d.vendor)===v)pur=true;});
  var wcV={};(data.workcenters||[]).filter(ok).forEach(function(w){if(t(w.name))wcV[t(w.name)]=t(w.vendor)||t(w.name);if(t(w.vendor)===v)prod=true;});
  (data.contracts||[]).forEach(function(d){var n=t(d&&d.vendor);if(ok(d)&&n&&(wcV[n]||n)===v)prod=true;});
  return pur&&prod?'both':pur?'pur':prod?'prod':null;}
window.vbKind=vbKind;   /* v424 묶음(IIFE) 밖에서도 부름 */
function vbAll(){var t=function(x){return String(x==null?'':x).trim();},ok=function(d){return d&&d.status==='완료'&&!ylwGone(d);},a=pdmBoxes().slice(),c=[];
  (data.vendors||[]).forEach(function(r){if(ok(r))c.push(t(r.name));});(data.purprices||[]).forEach(function(d){if(ok(d))c.push(t(d.vendor));});
  var wcV={};(data.workcenters||[]).filter(ok).forEach(function(w){if(t(w.name))wcV[t(w.name)]=t(w.vendor)||t(w.name);c.push(t(w.vendor));});
  (data.contracts||[]).forEach(function(d){var n=t(d&&d.vendor);if(ok(d)&&n)c.push(wcV[n]||n);});
  c.forEach(function(n){if(n&&n!==PDM_HQ&&!/^T/.test(n)&&a.indexOf(n)<0&&vbKind(n))a.push(n);});
  return a.sort(function(x,y){return x.localeCompare(y,'ko');});}
/* v425 사장님 「각 구매 생산 납품 박스는 기존의 정사각 형태이고 박스안으로 들어갔을때 검색 페이지가 나타나야 합니다.」
   → 종류별 박스 = 정사각 vbTile · 누르면 그 박스 안(PDM_GRP = '구매'·'생산'·'납품', 기록 한 단계) = 구매 vbPurPanel(v) · 생산 vbProdPanel(v) · 납품 빈 페이지. 본사도 같음. */
var VB_KB=['구매','생산'];   /* v466 사장님 12-07 「거래처별 박스에 납품박스는 모두 없애 주세요 납품확인박스로 대체」 — 납품 종류 박스·「납품 N」 칩 없앰(본사 포함) · 받을 발주는 발주관리 › 납품확인(vbDcRows) */
function vbKindNames(v){var k=v===PDM_HQ?'both':vbKind(v),a=!k?[]:VB_KB.filter(function(n){return n==='구매'?k!=='prod':n==='생산'?k!=='pur':true;});return (v===PDM_HQ?a:a.concat([VB_STMT])).concat([VB_PO]).concat(v===PDM_HQ?[VB_YW]:[]);}   /* v475 본사만 「영림원등록대기」 맨 끝 */   /* v444 「발주관리」 = 본사·모든 거래처 박스 맨 끝   /* v434 거래처 박스마다 「거래명세서」(본사는 거래처 아님) */
/* v434 사장님 12-04 「거래처명 박스 안에 거래명세서 박스를 만들어서 나스의 서류 명세서를 2026년도분으로 정리」 — 화면 = 거래명세서.js · 자료 형식 = 입력작업자/명세서-자료형식.md */
var VB_STMT='거래명세서';
/* v506 동일품 연결 대상 = 입력폼 등록완료 자재·품목 */
function sameiItems(){if(!data.materials||!data.items)return null;var a=[],seen={};data.materials.concat(data.items).forEach(function(r){var c=String(r.code||'').trim();if(!c||seen[c]||r.status!=='완료'||ylwGone(r))return;seen[c]=1;a.push({code:c,name:String(r.name||''),spec:String(r.spec||'')});});return a;}
/* v531 사장님 12-08 「현진 명세서 품목선택 목록에 나타나는 품목이 현진것만 나와야지」 — 그 거래처 품목 = 박스 「구매」 목록 + 「생산」 목록 */
function stmtItemCodes(v){return vbPurList(v).concat(vbProdItems(v)).map(function(x){return x.code;});}
/* v554(12-12) 사장님 「명세 제품명 있는 곳에 업체별 단품명 연결할 수 있으면」 — 럭스디자인 거래명세서 줄 제품명 드롭 = 업체별 단품명(창고 발주역입력_업체별단품/럭스디자인 단품명, 교체 반영·읽기만). 고르면 그 줄 줄동일(품번 없이 품명만 = 월품, 진아 NC멤브레인 연결과 같은 저장). 목록은 이 업체 것만, 빈칸이 기본. */
var STMT_DAN={};
function stmtDanList(v){if(v!=='럭스디자인')return null;if(STMT_DAN[v]===undefined){STMT_DAN[v]=[];if(db){var P=VP_PATH+'발주역입력_업체별단품',Q=VP_PATH+'발주역입력_업체별단품교체';
  Promise.all([db.readDoc(P+'/'+v),db.readDoc(Q+'/'+v).catch(function(){return null;})]).then(function(r){var rows=r[0]?hqRows(r[0]):[],ch=(r[1]&&r[1].교체)||{},seen={},a=[];
    rows.forEach(function(x){var c=ch[String(x.code).toLowerCase()],n=String(c?c.새이름:x.name).trim();if(!n||seen[n])return;seen[n]=1;a.push({code:'~'+n,name:n,spec:''});});
    STMT_DAN[v]=a;try{vbStmtPanel(v);}catch(e){}}).catch(function(e){console.warn('업체별 단품명(명세 연결) 읽기',e);});}}
  return STMT_DAN[v];}
/* v562(12-13) 낱줄(단일 부속·엣지·재단비)도 — 엣지단가 = 창고 발주역입력_명세서/_엣지단가.경기산업.단가 {엣지두께: M당 원}.
   v560(12-13) 사장님 「경기산업 명세서 … 테스트서버용에 올라가있는 제품중에 … 사이즈의 부속이 입력되게 … 18T라는 표시는 원장의 두께니까 해당 원장중에 선택하게」 — 경기산업만: 거래명세서 묶음 연결(명세묶음.js).
   제품들 = 창고 발주역입력_영림원품목등록 품목등록업로드 조각(_시트목록 조각 수, 읽기만) · 원장(두께) = 5 자재등록 완료 보드(분류 pb·md, 두께 = 분류 끝 숫자, md 27 = 2.7). */
var STMT_BUN={P:undefined};
function stmtBundle(v){if(v!=='경기산업'||!window.명세묶음)return null;
  if(STMT_BUN.P===undefined){STMT_BUN.P=null;if(db){var B=VP_PATH+'발주역입력_영림원품목등록/';db.readDoc(B+'_시트목록').then(function(L){var sh=((L&&L.시트들)||[]).filter(function(x){return x.이름==='품목등록업로드';})[0];if(!sh)throw new Error('품목등록업로드 시트 없음');
    var n=Math.max(1,Number(sh.조각)||1),ps=[];for(var k=1;k<=n;k++)ps.push(db.readDoc(B+'품목등록업로드_'+k));
    ps.push(db.readDoc(VP_PATH+'발주역입력_명세서/_엣지단가').catch(function(){return null;}));   /* v562 엣지 M당 단가(엣지두께 → 원) = 창고 _엣지단가.{거래처} */
    return Promise.all(ps).then(function(ds){var e=ds.pop(),rows=[];ds.forEach(function(d){rows=rows.concat((d&&d.줄)||[]);});STMT_BUN.E=(e&&e[v]&&e[v].단가)||{};STMT_BUN.P=window.명세묶음.제품표(rows,sh.칸);try{vbStmtPanel(v);}catch(e2){}});})
    .catch(function(e){console.warn('테스트서버용 제품(명세 묶음) 읽기',e);STMT_BUN.P=undefined;});}}
  return {제품들:STMT_BUN.P,엣지단가:STMT_BUN.E||{},완료:function(c){c=String(c||'').trim();if(!c||!data.materials)return null;return (data.materials||[]).some(function(r){return String(r.code||'').trim()===c&&r.status==='완료'&&!ylwGone(r);});},업:function(c){return (UP_CODE[String(c||'').trim()]||[]).map(function(v){return v.replace(/유한가구/g,'진아산업');});},   /* v570 원장 고름 = 입력폼 자재 완료 · 거래처 체크(구매단가 완료) */
    원장:function(t){var a=[],seen={};(data.materials||[]).forEach(function(r){var c=String(r.code||'').trim();if(!c||seen[c]||r.status!=='완료'||ylwGone(r))return;if(window.명세묶음.원장두께(r.small)!==t)return;seen[c]=1;a.push({code:c,name:String(r.name||c)});});return a.sort(function(x,y){return x.name.localeCompare(y.name,'ko');});}};}
function vbStmtPanel(v){if(!window.거래명세서)return null;var t=function(x){return String(x==null?'':x).trim();},ok=function(d){return d&&d.status==='완료'&&!ylwGone(d);};
  var nm=function(out){var a=[];(data.vendors||[]).forEach(function(r){var n=t(r.name);if(!n||/^T/.test(n)||!ok(r)||(out&&(r.kinds||[]).indexOf('외주가공거래처')<0))return;if(a.indexOf(n)<0)a.push(n);});return a.sort(function(x,y){return x.localeCompare(y,'ko');});};
  return window.거래명세서.판(v,{db:db,app:window.ERP_APP,누가:pdmWho,품목:sameiItems,거래처품목:stmtItemCodes,연결목록:stmtDanList,묶음:stmtBundle,센터창고:function(){return window.거래명세서.워크센터창고들(data.workcenters);},폼거래처:function(){return nm(false).concat(vbList('pdm'));},가공처:function(){return nm(true);}});}
function vbKindBoxes(v,go){return vbKindNames(v).map(function(n){var w=n===VB_PO?vbPoWaitN(v):n===VB_YW?vbYwN():0;return vbTile(n,{lab:false,go:function(){if(n==='생산')delete VB_PRC[v];go(n);},body:w?h('span',{class:'asmn2 vbwaitn'},String(w)):null});});}   /* v452 발주관리 겉 = 남은 건수 */
function vbKindPage(v,n){var f=n==='구매'?window.vbPurPanel:n==='생산'?window.vbProdPanel:n===VB_STMT?vbStmtPanel:n===VB_PO?vbPoPanel:n===VB_YW?vbYwPanel:null;if(typeof f!=='function')return null;
  try{var el=f(v)||null;
    if(el&&n!==VB_STMT&&window.거래명세서&&window.거래명세서.찾기줄&&el.nodeType===1){   /* v557 모든 박스 목록 표 = 출고내역과 같은 찾기 줄(명세 박스는 안에 이미 있음) */
      var bx=h('div',{class:'vbfind'});bx.appendChild(window.거래명세서.찾기줄(function(){return bx;},{관찰:true}));bx.appendChild(el);return bx;}
    return el;}catch(e){console.warn('거래처 박스 내용',v,e);return null;}}
/* v444 사장님 12-05 「모든 거래처 본사포함 박스에 발주관리 박스를 만들어 주세요. 이렇게 발주된 모든 거래를 관리하는 곳 입니다.」
   vbPoPanel(v) = 「발주관리」 박스 안 = 입력폼 발주 문서 원장·공정 줄 목록(읽기만 · 저장·수정·삭제 없음). 근거 문서 = VB_PO_KEYS(CLAUDE.md v444).
   거래처 박스 = 그 줄의 구매거래처(vendor) · 외주거래처(erp_prods 줄 wc → 4 워크센터등록 거래처) · 창고(wh → 그 창고 이름 = v 이거나 2 창고등록 외주거래처·위탁거래처 = v) 중 하나가 v · 본사 = 전부.
   영림원에 없음(ylwGone) 뺌 · 자료 = 지켜보는 범위(대기·진행중·오류·수정대기 + 최근 RECENT_DAYS 일) · 새로 저장한 것부터. */
var VB_PO='발주관리',VB_PO_KEYS=['purchases','purreqs','purapprs','purords','prods'];
function vbPoRows(v){var t=purTrim,out=[],hq=v===PDM_HQ;
  var wcV={};(data.workcenters||[]).forEach(function(w){if(w&&w.status!=='오류'&&t(w.name))wcV[t(w.name)]=t(w.vendor)||t(w.name);});
  var whV={};(data.warehouses||[]).forEach(function(w){var n=t(w&&w.name);if(!n||w.status==='오류'||ylwGone(w))return;whV[n]=[n,t(w.cust),t(w.consign)].filter(Boolean);});
  var mine=function(o){if(hq)return true;return o.vendor===v||o.wc===v;};   /* v458 사장님 「진아산업은 납품확인만 하면 되기때문에 진아산업쪽 발주에는 표기가 필요없습니다」 — 창고(납품처)로만 걸린 줄은 발주관리에서 뺌 → 납품 박스(vbDlvRows)에만 · 모든 거래처 같음 · 본사 = 전부 그대로 */
  var uM=null,sM=null,unitOf=function(c){if(!c)return '';if(!uM){uM={};sM={};(data.materials||[]).concat(data.items||[]).forEach(function(x){var cc=t(x&&x.code),u=t(x&&x.unit),sp=t(x&&x.spec);if(!cc||x.status==='오류'||ylwGone(x))return;if(u&&!uM[cc])uM[cc]=u;if(sp&&!sM[cc])sM[cc]=sp;});}return uM[c]||'';},specOf=function(c){if(!c)return '';unitOf(c);return sM[c]||'';};
  var poOf=function(d,vn){return (d.pos||[]).filter(function(p){return p&&t(p.vendor)===vn;}).map(function(p){return t(p.pono);}).filter(Boolean)[0]||'';};
  VB_PO_KEYS.forEach(function(k){(data[k]||[]).forEach(function(d){if(!d||ylwGone(d))return;
    (d.rows||[]).forEach(function(r,ri){if(!r)return;var o={k:k,d:d,rk:k+'|'+(d.id||'')+'|'+ri,code:t(r.ccode||r.itemNo),name:t(r.cname||r.itemName),qty:r.qty,wh:t(r.wh),st:d.status||''};o.unit=t(r.unit)||unitOf(o.code);o.spec=t(r.cspec||r.spec)||specOf(o.code);o.due=t(r.duedate);o.due0=t(r.duedateReq);   /* v467 규격 = 줄 cspec·spec · 비면 입력폼 품목 규격 */    /* v461 단위 = 줄 unit · 비면 입력폼 품목(items·materials) 품번의 unit · 없으면 빈칸(짓지 않음) */
      if(k==='prods'){var w=t(r.wc);o.wc=wcV[w]||w;o.vendor='';o.no=t(r.orderNo)||t(r.workNo)||t(d.planNo);if(d.poWait){o.req=t(d.reqdate);o.po=t(r.orderNo)?t(d.reqdate):'';}}   /* v498 본사 생산 발주 = 구매처럼 요청일·발주일 */
      else{o.vendor=t(r.vendor);o.wc='';o.req=k==='purords'?'':t(d.reqdate);
        o.po=k==='purords'?t(d.podate):k==='purchases'&&poOf(d,o.vendor)?t(d.reqdate):'';   /* 구매 입력 = 품의일·발주일도 요청일(필드 hint) — 발주번호가 생긴 줄만 */
        o.no=k==='purreqs'?t(d.reqno):k==='purapprs'?t(d.apprno):poOf(d,o.vendor)||(k==='purchases'?t(d.apprno)||t(d.reqno):'');}
      if(mine(o))out.push(o);});});});
  return out.sort(function(a,b){return String(b.d.createdAt||'').localeCompare(String(a.d.createdAt||''));});}
/* v447 사장님 「그냥 발주 내역을 간략하게 보여주는 부속카드형태가 어떨까요 상세내역은 박스안에서 확인하는」 → 「카드형으로 바꿈」
   발주 한 건(같은 메뉴 문서 · 같은 구매거래처 또는 외주거래처) = 카드 하나(조립발주 부속카드 꼴: 흰 카드 · 굵은 첫 줄 · 회색 작은 줄 · 오른쪽 위 파란 수량 칸).
   카드 = 구매거래처(외주거래처) → 창고 · 대표 품명 외 N줄 · 요청일/발주일 · 상태 · 수량(줄 합). 누르면 박스 안에서 그 발주만 + 상세 표(v444 칸 그대로) · 카드를 다시 누르면 카드 목록. */
var VB_PO_SEL={v:'',key:''},VB_PO_DONE=false;   /* v451 사장님 「발주관리에 완료된 발주는 완료된발주보기 누를시 나타나게 해주세요」 — 처음 = 완료 아닌 발주만 · 단추로 켜고 끔(이 창에서 기억) */
function vbPoGroups(rs){var g={},out=[];rs.forEach(function(o){var key=[o.k,o.d.id||'',o.vendor||o.wc].join('|');if(!g[key]){g[key]={key:key,k:o.k,d:o.d,st:o.st,who:o.vendor||o.wc,rows:[]};out.push(g[key]);}g[key].rows.push(o);});return out;}
function vbPoCard(G,on,go,act){var t=purTrim,r0=G.rows[0],n=G.rows.length,qx=Number(r0.qty),qs=t(r0.qty)===''?'':isFinite(qx)?String(Math.round(qx*1e6)/1e6):t(r0.qty);   /* v459 사장님 「발주카드에 발주수량이 나타나지 않고 있어요」 — 이름 없는 오른쪽 위 파란 칸(줄 합: 다른 품목끼리 더함)을 빼고, 대표 품명 줄의 수량을 「발주수량 N」 줄로 */
  var who=uniq(G.rows.map(function(o){return o.vendor||o.wc;}).filter(Boolean)).join(' · '),wh=uniq(G.rows.map(function(o){return o.wh;}).filter(Boolean)).join(' · ');
  var dl=r0.po?['발주일',r0.po]:r0.req?['요청일',r0.req]:r0.dd?['납품일',r0.dd]:null;   /* v492 dd = 구매납품입력 납품일 */
  var ln=function(lab,val){return h('span',{class:'vbpoln'},lab?h('i',{},lab):null,val);};
  return h('div',{class:'vbpocard'+(on?' on':''),role:'button',tabindex:'0','aria-expanded':on?'true':'false',on:{click:go,keydown:function(e){if(e.key==='Enter'||e.key===' '){e.preventDefault();go();}}}},
    h('div',{class:'vbpotop'},h('b',{},(who||'—')+(wh?' → '+wh:''))),
    ln('',r0.name+(n>1?' 외 '+(n-1)+'줄':'')),ln(VB_YW_QL[G.k]||'발주수량',h('b',{class:'vbpoqn'},qs?qs+(r0.unit?' '+r0.unit:''):'—')),dl?ln(dl[0],dl[1]):null,vbPoLate(G)?ln('납기요청일',vbPoDueEl(G)):null,
    h('div',{class:'vbpost'},vbPoChips(G)));}   /* v464 납품가능일 = 받은 업체가 발주확인 때 달력에서 고른 날 · 상세 화면에서만 달력+발주확인 */   /* v463 사장님 「발주카드 터치후 상세내용 확인후 발주확인 버튼」 — 단추는 카드 목록엔 없고 카드를 눌러 상세 표가 나온 화면(on)에만 · 받는 업체 모두 같은 길 */
/* v460 사장님 12-06 「발주를 받은 발주업체 발주관리에는 발주확인 납품확인 두가지 박스 … 발주확인 버튼 … 본사에 시작된 발주관리의 카드상태는 … 확인 이전까지는 발주대기 … 확인시 발주확정 … 발주확정시 납품을 받을 업체의 납품관리에 이 발주카드가 나타나는 것으로」
   본사 구매 발주(vbPurOrder) 문서 = poWait:true · status 발주대기(입력 작업자는 대기만 집음 → 영림원 입력 안 됨). 받은 업체(구매거래처)가 「발주확인」 = poOk[업체] = {at,by}.
   문서 안 구매거래처가 모두 확인하면 status 대기(= 영림원 구매 입력 대기). 카드 = 발주대기(그 업체 확인 전) / 발주확정(확인 뒤 · 영림원 진행중·완료·오류면 그 칩도). poWait 없는 옛 문서 = 전처럼 상태 칩만(확정으로 봄). */
/* v498 vbPoK = 발주확인~납품완료 흐름을 타는 발주: 구매(erp_purchases) + 본사 생산 발주(erp_prods · poWait 있는 것 — 옛 생산 문서는 전처럼 status 로만) · vbPoCol = 그 컬렉션 · 줄의 받는 업체 = 구매 vendor · 외주 wc → 워크센터 거래처 */
function vbPoK(G){return !!G&&!!G.d&&(G.k==='purchases'||(G.k==='prods'&&!!G.d.poWait));}
function vbPoCol(G){return 'erp_'+G.k;}
function vbDocWho(k,r,wcV){var t=purTrim;if(!r)return '';if(k!=='prods')return t(r.vendor);var w=t(r.wc);return (wcV||vbWcV())[w]||w;}
function vbPoPend(G){return vbPoK(G)&&!!G.d.poWait&&!((G.d.poOk||{})[G.who]);}
function vbRowPend(o){return (o.k==='purchases'||o.k==='prods')&&!!o.d.poWait&&!((o.d.poOk||{})[o.vendor||o.wc]);}
/* v471 사장님 12-07 「발주관리에 발주서가 나타나고 발주확인 버튼누르면 - 발주확정대기 버튼이 되고 - 영림원 입력완료시 납품대기 버튼이 되게 … 발주관리 박스안에 하나의 발주카드로 모든 상황을 변경하여 보여지도록」
   단계 = 발주대기(받은 업체 발주확인 전) → 발주확정대기(확인 뒤 · 영림원 입력 전 = status 완료 아님) → 납품대기(status 완료 = 영림원 입력완료) → 납품완료(그 발주번호의 구매납품입력(purdelvs) 완료 수량이 모든 줄 발주수량 이상 · 「완료된발주보기」 뒤).
   poWait 없는 옛 문서·생산 = 확인 단계 없이 status 로만(완료 = 납품대기). 오류·진행중·수정대기면 그 칩도 옆에. */
var VB_STG=['발주대기','발주확정대기','납품대기','납품준비','납품수량확인중','납품완료대기','납품완료'];   /* v487 납품수량확인중·납품완료대기(poRecv) */   /* v479 납품준비 = 받은 업체가 납품대기 발주서에서 「기사공유」를 누른 뒤(poShip[업체]) */
function vbPoDelivered(G){var t=purTrim,dq={};(data.purdelvs||[]).forEach(function(r){if(!r||r.status!=='완료'||ylwGone(r))return;var pn=t(r.pono);(r.rows||[]).forEach(function(x){var kk=pn+'|'+t(x&&x.ccode);dq[kk]=(dq[kk]||0)+(Number(x&&x.qty)||0);});});
  if(G.k==='prods'&&vbPoK(G)){var pq={};(data.proddlvs||[]).forEach(function(r){if(!r||r.status!=='완료'||ylwGone(r))return;(r.rows||[]).forEach(function(x){var kk=t(x&&x.orderNo)+'|'+t(x&&x.itemNo);pq[kk]=(pq[kk]||0)+(Number(x&&x.dlvQty)||0);});});   /* v498 외주납품입력 완료 수량 */
    return G.rows.every(function(o){var q=Number(o.qty);return o.no&&isFinite(q)&&(pq[o.no+'|'+o.code]||0)>=q;});}
  return G.k==='purchases'&&G.rows.every(function(o){var q=Number(o.qty);return o.no&&o.po&&isFinite(q)&&(dq[o.no+'|'+o.code]||0)>=q;});}
function vbPoStage(G){if(VB_YW_STG[G.k])return VB_YW_STG[G.k];   /* v492 영림원등록대기의 구매납품입력 카드 · v494 발주수정·외주납품·자재출고 */
  if(vbPoPend(G))return '발주대기';if(G.st!=='완료')return '발주확정대기';if(vbPoDelivered(G)||vbRcvDone(G))return '납품완료';var R=vbRcvOf(G);if(R&&R.st==='ok')return '납품완료대기';if(R&&R.st==='check')return '납품수량확인중';return vbPoShipOf(G)?'납품준비':'납품대기';}
/* v479 사장님 12-07 「생산처의 납품대기 상태의 발주서에는 기사공유 버튼이 나타나 해당발주의 납품준비가 시작됩니다. 기사공유 페이지는 해당 발주내용과 이가 포함된 고유 큐알과 바코드가 나타나야 합니다. 해당 페이지는 해당 발주건에 한해 제한적으로 사용되는것입니다」
   v239 배송기사 링크 방식 그대로: erp_purship/<열쇠 32자>(pdmRid) = {pono, vendor, wh, items:[{ccode,cname,cspec,unit,poqty}], at, by, kind:'vb', src, due, due0} — 그 발주 한 건 사본.
   규칙(11-15 배포됨) = 열쇠를 아는 사람만 그 한 장 get(목록 없음 · 다른 컬렉션 못 읽음 · 로그인 없음). 페이지 = 기사공유.html#열쇠 (QR 'VVSHIP:'+열쇠 · 바코드 Code128 = 영림원 발주번호).
   구매 문서 poShip[업체] = {k, at, by} — 있으면 단계 「납품준비」, 다시 누르면 같은 열쇠로 다시 공유. 입고확인(recv)·납품완료(doneAt)는 이 발주관리 흐름에 아직 없음 → 기사 페이지에 단추 안 붙임. */
function vbPoShipOf(G){return vbPoK(G)&&G.st==='완료'?((G.d.poShip||{})[G.who]||null):null;}
function vbPoShipUrl(k){return new URL('기사공유.html#'+k,location.href).href;}
function vbPoShipGo(G,b){var t=purTrim,d=G.d,who=G.who,cur=vbPoShipOf(G);if(!db||!d.id||!who)return;b.disabled=true;
  var wh=uniq(G.rows.map(function(o){return o.wh;}).filter(Boolean)).join(' · '),no=uniq(G.rows.map(function(o){return o.no;}).filter(Boolean)).join(' · ');
  var ns=uniq(G.rows.map(function(o){return o.name;}).filter(Boolean)),nm=ns.length?ns[0]+(ns.length>1?' 외 '+(ns.length-1)+'건':''):'';
  var mk=vbPoShipMk(G);
  mk.then(function(k){var u=vbPoShipUrl(k),z=function(n){return String(n).padStart(2,'0');},dd=new Date(),day=dd.getFullYear()+'-'+z(dd.getMonth()+1)+'-'+z(dd.getDate());
    var all=day+' '+wh+'\n제품 '+nm+'\n발주번호 '+no+'\n'+u;   /* v242 꼴 — 글+링크 한 덩어리 */
    if(typeof pdmDraw==='function')pdmDraw();
    if(navigator.share)return navigator.share({text:all}).then(function(){},function(){});
    return navigator.clipboard.writeText(all).then(function(){flash('기사 링크를 복사했습니다.');},function(){flash(u);});
  }).catch(function(e){console.warn(e);flash('기사 링크를 만들지 못했습니다. '+errText(e),true);}).then(function(){b.disabled=false;});}
function vbPoShipMk(G){var t=purTrim,d=G.d,who=G.who,cur=vbPoShipOf(G);if(cur&&cur.k)return Promise.resolve(cur.k);   /* 발주 한 건 기사공유 문서(없으면 만듦) → 열쇠 */
  var wh=uniq(G.rows.map(function(o){return o.wh;}).filter(Boolean)).join(' · '),no=uniq(G.rows.map(function(o){return o.no;}).filter(Boolean)).join(' · ');
  var k=pdmRid(),now=new Date().toISOString(),L=vbPoLate(G);
  var items=G.rows.map(function(o){return {ccode:o.code,cname:o.name,cspec:o.spec,unit:o.unit,poqty:Number(o.qty||0)};});
  return db.collection('erp_purship').doc(k).create({pono:no,vendor:who,wh:wh,items:items,at:now,by:pdmWho(),kind:'vb',src:vbPoCol(G)+'/'+d.id,due:t(G.rows[0].due),due0:L?L.due0:''})
    .then(function(){var ps=Object.assign({},d.poShip||{});ps[who]={k:k,at:now,by:pdmWho()};return db.collection(vbPoCol(G)).doc(d.id).update({poShip:ps}).then(function(){d.poShip=ps;return k;});});}
/* v504 사장님 12-08 「여러건의 발주를 받은 생산처에서는 기사공유링크 생성된후에 납품처가 같다면 요청 납기일이 다르더라도 한번에 배송이 이뤄질 수 있습니다. 이때 납품할 발주를 여러개 선택하여 납품할 수 있는 링크와 큐알이 나타나야 합니다. 이 묶인 납품의 수량확인을 한번에 확인할 수 있는 기사공유링크를 만들 수 있게 해주세요」
   묶음 = 발주마다 기사공유 문서(erp_purship/<열쇠>, 지금 그대로 · 없으면 만듦)는 그대로 두고, 그 열쇠들을 담은 묶음 문서 erp_purship/<묶음 열쇠> = {kind:'vb', bundle:[열쇠…], pono(· 이음), vendor, wh, items:[], at, by} 를 하나 더.
   QR = 'VVSHIP:'+묶음 열쇠 하나 · 기사공유.html#묶음 열쇠 = 묶인 발주를 모두(v520: 바코드도 하나 = 묶음 열쇠 32자 · QR스캔이 QR·바코드 둘 다 읽음) · 수량확인·기사 확인·생산처 확인·발주수정·구매납품 대기는 발주마다 지금 흐름 그대로(poRecv·recv·doneAt 모두 발주 열쇠에).
   고르기 = 생산처(G.who = 보는 거래처) 발주관리 목록 「묶음 기사공유」 → 납품대기·납품준비 카드만 · 첫 카드를 고르면 같은 납품창고 카드만 남김(요청 납기일 달라도 됨) · 2건 이상이면 「기사공유」. 규칙 안 바꿈(열쇠 아는 사람만 한 장씩 get · 기사는 발주 문서 doneAt 한 칸). */
var VB_BND={v:'',on:false,sel:[]};
function vbBndOk(G,act){return !!act&&act===G.who&&vbPoK(G)&&G.st==='완료'&&/^납품(대기|준비)$/.test(vbPoStage(G));}
function vbBndWh(G){return uniq(G.rows.map(function(o){return o.wh;}).filter(Boolean)).join(' · ');}
function vbBndGo(Gs,b,done){var t=purTrim,who=Gs[0].who,wh=vbBndWh(Gs[0]);if(!db||Gs.length<2||!Gs.every(function(G){return G.who===who&&vbBndWh(G)===wh;}))return;b.disabled=true;
  var ks=[],nos=[],ns=[];Gs.forEach(function(G){G.rows.forEach(function(o){if(o.no&&nos.indexOf(o.no)<0)nos.push(o.no);if(o.name&&ns.indexOf(o.name)<0)ns.push(o.name);});});
  Gs.reduce(function(p,G){return p.then(function(){return vbPoShipMk(G).then(function(k){ks.push(k);});});},Promise.resolve())
    .then(function(){var K=pdmRid();return db.collection('erp_purship').doc(K).create({kind:'vb',bundle:ks,pono:nos.join(' · '),vendor:who,wh:wh,items:[],at:new Date().toISOString(),by:pdmWho()}).then(function(){return K;});})
    .then(function(K){var u=vbPoShipUrl(K),z=function(n){return String(n).padStart(2,'0');},dd=new Date(),day=dd.getFullYear()+'-'+z(dd.getMonth()+1)+'-'+z(dd.getDate());
      var all=day+' '+wh+'\n제품 '+(ns.length?ns[0]+(ns.length>1?' 외 '+(ns.length-1)+'건':''):'')+'\n발주번호 '+nos.join(' · ')+'\n'+u;   /* v242 꼴 */
      if(done)done();
      if(navigator.share)return navigator.share({text:all}).then(function(){},function(){});
      return navigator.clipboard.writeText(all).then(function(){flash('기사 링크를 복사했습니다.');},function(){flash(u);});})
    .catch(function(e){console.warn(e);flash('기사 링크를 만들지 못했습니다. '+errText(e),true);}).then(function(){b.disabled=false;});}
function vbPoShipBtn(G){var b=h('button',{type:'button',class:'btn small primary',disabled:!canCol('erp_purship','w')||!canCol(vbPoCol(G),'w')},'기사공유');
  b.addEventListener('click',function(e){e.stopPropagation();vbPoShipGo(G,b);});return b;}
function vbPoChips(G){var c=function(s,tt){return h('span',{class:'chip '+s,title:tt||null},s);},st=G.st,sg=vbPoStage(G);
  return [c(sg,sg==='발주확정대기'?((G.d.poOk||{})[G.who]||{}).at||null:null),st==='오류'||st==='진행중'||st==='수정대기'?c(st,G.d.agentNote):null];}
/* v464 사장님 12-06 「발주확인시 납품가능일을 달력에서 선택하게 해주세요」 — 상세 화면 달력(date) · 안 고르면 단추 막힘(달력 빨간 테두리, 글자 설명 없음) · poOk[업체].dlv 에 저장.
   영림원: 구매 화면 날짜 칸은 납기요청일(duedate = 본사가 요청한 날)뿐이고 납품가능일에 맞는 칸이 기록·화면에서 확인되지 않아 폼에만 저장(영림원 칸에 안 넣음). */
function vbPoDlv(G){return ((G.d.poOk||{})[G.who]||{}).dlv||'';}
/* v477 납기요청일 비교 — 원래(duedateReq, 본사 요청)보다 늦어졌으면 「원래(줄 긋기) → 바뀐(빨강)」, 같거나 빠르면 바뀐 날짜만 */
function vbPoLate(G){return G.rows.filter(function(o){return o.due0&&o.due&&o.due>o.due0;})[0]||null;}
function vbPoDueEl(G){var L=vbPoLate(G),r0=G.rows[0];return L?h('span',{class:'vbdue'},h('s',{},L.due0),' → ',h('b',{class:'vbdlate'},L.due)):r0.due||'';}
function vbPoOkRow(G){var stop=function(e){e.stopPropagation();},inp=h('input',{type:'date',class:'vbpodlv need','aria-label':'납품가능일',on:{click:stop,keydown:stop,input:function(){sync();},change:function(){sync();}}}),b=vbPoOkBtn(G,inp),
    sync=function(){var v=!!inp.value;inp.classList.toggle('need',!v);b.disabled=!v||!canCol(vbPoCol(G),'w');};sync();
  return h('div',{class:'vbpost'},vbPoChips(G),h('label',{class:'vbpodl',on:{click:stop}},h('i',{},'납품가능일'),inp),b);}
function vbPoOkBtn(G,inp){var b=h('button',{type:'button',class:'btn small primary vbpook',disabled:true,on:{click:function(e){e.stopPropagation();e.preventDefault();if(inp.value)vbPoConfirm(G,b,inp.value);},keydown:function(e){e.stopPropagation();}}},'발주확인');return b;}
function vbPoConfirm(G,b,dlv){var t=purTrim,d=G.d,who=G.who;if(!db||!d.id||!who||!dlv||!vbPoPend(G))return;b.disabled=true;
  var ok=Object.assign({},d.poOk||{}),now=new Date().toISOString();ok[who]={at:now,by:pdmWho(),dlv:dlv};
  var wcV=vbWcV(),vs=uniq((d.rows||[]).map(function(r){return vbDocWho(G.k,r,wcV);}).filter(Boolean)),u={poOk:ok,updatedAt:now};if(d.status!=='완료')u.rows=(d.rows||[]).map(function(r){if(!r||vbDocWho(G.k,r,wcV)!==who)return r;var x=Object.assign({},r);if(!t(x.duedateReq))x.duedateReq=t(x.duedate);x.duedate=dlv;return x;});   /* v477 사장님 「네 변경되게 해주세요. 단 본사발주시 요청했던 날보다 날짜가 미뤄질 때에는 해당 발주서에 변경된 납기일을 비교 표기」 — 받은 업체 줄 duedate(영림원 납기요청일 → 품의 요청납기일 → 발주 납품예정일) = 고른 납품가능일 · 본사가 처음 요청한 날 = duedateReq(한 번만, 폼 기록만) · 영림원 들어간(완료) 문서는 안 바꿈 */
  if(d.status==='발주대기'&&vs.every(function(x){return ok[x];}))u.status='대기';
  db.collection(vbPoCol(G)).doc(d.id).update(u).then(function(){Object.assign(d,u);flash('발주확정');if(typeof pdmDraw==='function')pdmDraw();},function(e){b.disabled=false;flash('발주확인을 저장하지 못했습니다. '+errText(e),true);});}
/* v467 사장님 12-07 「명세서 박스의 상세표기를 박스클릭하면 하나의 발주서 페이지가 나타나도록」 — 카드를 누르면 가로 긴 표(vbPoTable) 대신 발주서 한 장(vbPoSheet).
   위 = 구매거래처(외주거래처)·창고·요청일·발주일·납품가능일·영림원 번호·메뉴 · 아래 = 품목 줄(품명 / 품번·규격 / 발주수량+단위, 수량은 오른쪽 한 줄 · 잘림 없음) · 맨 아래 = 상태 칩, 받는 업체 발주대기면 납품가능일 달력+발주확인.
   v466까지 표의 수량 칸 class 'num' 이 왼쪽 단계 번호 동그라미(.num 28px·50%)와 겹쳐 폰에서 「100 M」이 「10」으로 잘려 보였음 → 발주서에선 vbpsq. 머리(구매거래처 → 창고)를 다시 누르면 카드 목록. 모든 거래처·본사 같음. */
function vbPoSheet(G,back,act){var t=purTrim,r0=G.rows[0],uq=function(a){return uniq(a.filter(Boolean)).join(' · ');},wh=uq(G.rows.map(function(o){return o.wh;})),dlv=vbPoDlv(G),no=uq(G.rows.map(function(o){return o.no;}));
  var qOf=function(o){var x=Number(o.qty),q=t(o.qty)===''?'':isFinite(x)?String(Math.round(x*1e6)/1e6):t(o.qty);return q?q+(o.unit?' '+o.unit:''):'—';};
  var kv=function(k,v,c){return v?h('div',{class:'vbpskv'},h('i',{},k),h('b',{class:c||null},v)):null;},RP=vbRcvSheetParts(G,act);
  return h('div',{class:'vbpsheet'},
    h('div',{class:'vbpshd',role:'button',tabindex:'0','aria-expanded':'true',on:{click:back,keydown:function(e){if(e.key==='Enter'||e.key===' '){e.preventDefault();back();}}}},h('b',{},(G.who||'—')+(wh?' → '+wh:''))),
    h('div',{class:'vbpsgrid'},kv(G.k==='prods'||G.k==='proddlvs'||G.k==='prodmoves'?'외주거래처':'구매거래처',G.who),kv('납품창고',wh),kv('요청일',r0.req),kv('납기요청일',vbPoDueEl(G)),kv('발주일',r0.po),kv('납품일',r0.dd),kv('영림원 번호',no,'mono')),   /* v483 사장님 「요청일보다 납기일이 늦어질때만 비교」 — 발주서·카드의 납품가능일 칸 뺌(발주확인 뒤 납기요청일이 곧 납품가능일, 늦어질 때만 vbPoDueEl 비교) */   /* v469 사장님 「메뉴 … 이 정보가 발주카드에 따라다닐 필요 없습니다」 — 메뉴 줄·마우스 올림 글자 뺌 */
    h('div',{class:'vbpsrows'},G.rows.map(function(o,i){var ln=RP?RP.lines[i]:[];return h('div',{class:'vbpsrow'+(ln.length?' vbrcvrow':'')},h('div',{class:'vbpsnm'},h('b',{},o.name||'—'),h('span',{class:'mono'},[o.code,o.spec].filter(Boolean).join(' · '))),h('b',{class:'vbpsq'},qOf(o)),ln);})),
    RP&&RP.mine?h('div',{class:'vbpost'},RP.btn):null,   /* v487 납품수량 확인 · v490 품목 줄 안으로 */
    act===G.who&&vbPoPend(G)?vbPoOkRow(G):h('div',{class:'vbpost'},vbPoChips(G).slice(1),act===G.who&&vbPoK(G)&&G.st==='완료'&&/^납품(대기|준비|수량확인중)$/.test(vbPoStage(G))?vbPoShipBtn(G):null,h('button',{type:'button',class:'btn small vbpstb '+vbPoStage(G),disabled:true},vbPoStage(G))));}   /* v471 act = 지금 보는 거래처 · 발주확인은 받은 업체(G.who) 화면에서만 · 나머지 단계 = 누를 수 없는 상태 단추 */
function vbPoPanel(v){return vbPoView(v,vbPoAll(v),VB_PO_ST,v);}   /* v471 발주확인·납품확인 박스 없앰 → 발주관리 = 카드 목록 하나(본사·모든 거래처) */
var VB_PO_ST={get sel(){return VB_PO_SEL;},set sel(x){VB_PO_SEL=x;},get done(){return VB_PO_DONE;},set done(x){VB_PO_DONE=x;}};
function vbPoView(v,rows,S,act){if(VB_PO_KEYS.some(function(k){return data[k]==null;}))return h('p',{class:'msg'},'…');   /* v456 발주관리·납품 같은 카드 화면 — S = 고른 카드·완료된발주보기 (박스마다 따로) */
  var gs=vbPoGroups(rows);if(!gs.length)return h('div',{class:'empty'},'없음');
  if(S.sel.v!==v)S.sel={v:v,key:''};var VB_PO_SEL=S.sel;
  var box=h('div',{class:'vbpobox'}),draw=function(){var G=gs.filter(function(x){return x.key===VB_PO_SEL.key;})[0];
    if(!G){VB_PO_SEL.key='';var nd=gs.filter(function(x){return vbPoStage(x)==='납품완료';}).length,vis=gs.filter(function(x){return S.done||vbPoStage(x)!=='납품완료';});   /* v471 완료 = 납품완료 */   /* v451 완료 = 「완료된발주보기」 누를 때만 */
      var bk=gs.filter(function(x){return vbBndOk(x,act);});if(VB_BND.v!==v+'|'+act)VB_BND={v:v+'|'+act,on:false,sel:[]};   /* v504 묶음 기사공유 */
      var BS=VB_BND.on?VB_BND.sel.map(function(k){return bk.filter(function(x){return x.key===k;})[0];}).filter(Boolean):[];
      if(VB_BND.on){var w0=BS.length?vbBndWh(BS[0]):'';vis=bk.filter(function(x){return !w0||vbBndWh(x)===w0;});}
      var bb=null;if(VB_BND.on){bb=h('button',{type:'button',class:'btn small primary',disabled:BS.length<2||!canCol('erp_purship','w')},'기사공유',h('span',{class:'vbpon'},String(BS.length)));bb.addEventListener('click',function(){vbBndGo(BS,bb,function(){VB_BND.on=false;VB_BND.sel=[];if(typeof pdmDraw==='function')pdmDraw();else draw();});});}
      box.replaceChildren(nd||bk.length>1?h('div',{class:'vbpobar'},nd&&!VB_BND.on?h('button',{type:'button',class:'btn small'+(S.done?' on':''),'aria-pressed':S.done?'true':'false',on:{click:function(){S.done=!S.done;draw();}}},'완료된발주보기',h('span',{class:'vbpon'},String(nd))):null,
          bk.length>1?h('button',{type:'button',class:'btn small'+(VB_BND.on?' on':''),'aria-pressed':VB_BND.on?'true':'false',on:{click:function(){VB_BND.on=!VB_BND.on;VB_BND.sel=[];draw();}}},'묶음 기사공유'):null,bb):'',
        vis.length?h('div',{class:'vbpogrid'},vis.map(function(x){if(VB_BND.on)return vbPoCard(x,VB_BND.sel.indexOf(x.key)>=0,function(){var i=VB_BND.sel.indexOf(x.key);if(i>=0)VB_BND.sel.splice(i,1);else VB_BND.sel.push(x.key);draw();},act);
          return vbPoCard(x,false,function(){VB_PO_SEL.key=x.key;draw();},act);})):h('div',{class:'empty'},'없음'));return;}
    box.replaceChildren(vbPoSheet(G,function(){VB_PO_SEL.key='';draw();},act));};   /* v467 고른 카드 = 발주서 한 장 */
  draw();return box;}   /* v462 완료 0건이면 replaceChildren(null) 이 「null」 글자로 찍히던 것 → '' */
/* v456 사장님 12-06 「진아산업의 경우 현재 발주된 제품을 받을 준비를 해야하는 상황이니 현재 발주관리에 있는 발주가 납품박스에 있어야 합니다」
   납품 박스 안 = 발주관리와 같은 자료(vbPoRows, 본사 = 전부) 중 받는 곳이 v 인 줄 = 줄 창고(wh)의 이름 · 2 창고등록 외주거래처(cust) · 위탁거래처(consign) 중 하나가 v.
   본사 = 외주·위탁거래처 없는 창고(본사 창고)로 받는 줄. 화면 = 발주관리 카드 그대로(vbPoView) · 완료는 「완료된발주보기」 뒤 · 고른 카드·단추 상태는 발주관리와 따로(VB_DV_ST). 읽기만. */
function vbRecvRows(v){var t=purTrim,whV={};(data.warehouses||[]).forEach(function(w){var n=t(w&&w.name);if(!n||w.status==='오류'||ylwGone(w))return;whV[n]=[t(w.cust),t(w.consign)].filter(Boolean);});
  return vbPoRows(PDM_HQ).filter(function(o){var wh=t(o.wh);if(!wh)return false;var who=whV[wh]||[];return wh===v||who.indexOf(v)>=0;});}
/* v471 발주관리 카드 = 이 거래처가 받은 발주(구매·외주거래처 = v) + 이 거래처 창고로 납품받을 발주(창고 이름·외주거래처·위탁거래처 = v, 발주대기 포함 · v458 규칙 바꿈) — 같은 줄(rk) 한 번만. 본사 = 전부. */
function vbPoAll(v){var rs=vbPoRows(v);if(v===PDM_HQ)return rs;var seen={};rs.forEach(function(o){seen[o.rk]=1;});return rs.concat(vbRecvRows(v).filter(function(o){return !seen[o.rk];}));}
/* v452 사장님 「생산/구매발주납품관리 박스표면에 현재 영림원 등록 대기 이전의 발주 납품 건들이 있다면 해당 이벤트 남은 박스명 +건수 (발주관리 1) 의 표기를 해주세요」
   남은 건 = 발주관리 카드와 같은 기준: vbPoGroups(vbPoRows(v)) 중 상태가 완료가 아닌 것(대기·진행중·오류·수정대기 · ylwGone 뺌). 0 이면 아무것도 안 그림.
   거래처 박스 겉 = 「발주관리 N」 · 본사 박스 겉 = 박스 이름 줄의 발주관리 옆 N · 종류 박스(발주관리) 겉 = N. 구매·생산·납품 박스는 안에 건 목록이 없어 셀 것 없음(CLAUDE.md v452). */
var VB_WAIT_C=null;
/* v475 사장님 12-07 「본사에 영림원등록대기 박스를 만들어 이렇게 등록대기중인 모든 발주박스가 들어오게 해주세요」
   본사 › 「영림원등록대기」 = 발주관리와 같은 자료(vbPoRows(본사) = VB_PO_KEYS 구매·구매요청·품의·구매발주·생산, 거래처 구분 없음) 중 영림원 등록을 기다리는 발주 카드(vbPoCard → 발주서 vbPoSheet). 읽기만.
   상태 = VB_YW_ST(대기·수정대기·진행중·오류): 입력 작업자 AGENTS 2절 대기 → 진행중(처리 시작) → 완료/오류(오류 = 고쳐 다시 대기), 수정대기 = 완료 건을 고쳐 다시 등록 기다림 — 넷 다 영림원 등록이 끝나지 않은 것(품의 「영림원 입력대기」 ylwAllWait 와 같은 범위). 발주대기(받은 업체 확인 전)·완료 뺌. 진행중·오류는 카드에 그 칩. 겉 N = 카드 수 · 0 이면 칩 없음. */
var VB_YW='영림원등록대기',VB_YW_ST=['대기','수정대기','진행중','오류'],VB_YW_S={sel:{v:'',key:''},done:false};
/* v492 사장님 「근데 본사족에 영림원등록대기에 아무것도 안나타납니다」 — 구매납품입력(erp_purdelvs, 납품수량 확인 일치로 생긴 vbrecv_ 대기 등)의 VB_YW_ST 문서도 같은 카드로. 카드 하나 = 문서 하나(k purdelvs · who = 구매거래처) · 줄 = rows(품명·품번·규격·납품수량·단위·창고) · 번호 = 발주번호 · 날짜 = 납품일 · 단계 칩 = 납품완료대기. */
/* v494 사장님 「영림원등록 대기 관련 모든 상황이 나타나야 합니다」·「단 품목,자재등 기본등록은 제외 입니다. 발주부터 납품완료 상황 까지 관련만 입니다.」
   넣는 것 = 발주~납품완료 흐름의 입력 작업자 대기 문서: VB_PO_KEYS(구매요청 purreqs·품의 purapprs·구매발주 purords·구매 purchases·생산/외주발주 prods) + 발주수정 pomods + 구매납품입력 purdelvs + 외주납품입력 proddlvs + 자재출고입력 prodmoves(외주납품에 딸린 출고).
   뺀 것 = 기본등록(품목·자재·분류·BOM·공정·흐름·워크센터·외주계약·창고·거래처·단가 등) · 수입(imporders~impins, 발주관리 카드 흐름 밖) · 구매입고정산(purcalcs, 납품완료 뒤 정산·세금계산서). prodmoves 는 PER_MENU 라 pdm 에서도 읽게 함.
   카드 = 문서(+거래처) 하나 · 단계 칩 VB_YW_STG · 수량 이름 VB_YW_QL. */
var VB_YW_MORE=['pomods','purdelvs','proddlvs','prodmoves'],VB_YW_STG={pomods:'발주수정',purdelvs:'납품완료대기',proddlvs:'납품완료대기',prodmoves:'자재출고'},VB_YW_QL={purdelvs:'납품수량',proddlvs:'납품수량',prodmoves:'출고수량'};
function vbYwDlvRows(){var t=purTrim,out=[],nm=null,nameOf=function(c){if(!nm){nm={};(data.materials||[]).concat(data.items||[]).forEach(function(x){var cc=t(x&&x.code);if(cc&&!nm[cc]&&x.status!=='오류'&&!ylwGone(x))nm[cc]=t(x.name||x.cname||x.itemName);});}return nm[c]||'';};
  var add=function(k,d,ri,o){out.push(Object.assign({k:k,d:d,rk:k+'|'+(d.id||'')+'|'+ri,st:d.status||'',vendor:'',wc:'',wh:'',unit:'',spec:'',req:'',po:'',dd:'',no:''},o));};
  VB_YW_MORE.forEach(function(k){(data[k]||[]).forEach(function(d){if(!d||ylwGone(d)||VB_YW_ST.indexOf(d.status)<0)return;
    if(k==='prodmoves'){var c=t(d.wipNo);add(k,d,0,{code:c,name:nameOf(c)||t(d.kind)||c,qty:d.qty,wc:t(d.fromWc),wh:t(d.toWc)});return;}
    (d.rows||[]).forEach(function(r,ri){if(!r)return;
      if(k==='proddlvs')add(k,d,ri,{code:t(r.itemNo),name:t(r.itemName)||t(d.itemName),qty:r.dlvQty,wc:t(r.wc)||t(d.wc),spec:t(r.proc),dd:t(d.dlvDate),no:t(r.orderNo)||t(d.planNo)});
      else add(k,d,ri,{code:t(r.ccode),name:t(r.cname),qty:r.qty,unit:t(r.unit),spec:t(r.cspec),wh:t(r.wh),vendor:t(d.vendor),dd:k==='purdelvs'?t(d.dlvdate):'',no:t(d.pono)});});});});
  return out;}
function vbYwRows(){return vbPoRows(PDM_HQ).filter(function(o){return VB_YW_ST.indexOf(o.st)>=0&&!vbRowPend(o);}).concat(vbYwDlvRows()).sort(function(a,b){return String(b.d.createdAt||'').localeCompare(String(a.d.createdAt||''));});}
function vbYwN(){if(VB_PO_KEYS.concat(VB_YW_MORE).some(function(k){return data[k]==null;}))return 0;return vbPoGroups(vbYwRows()).length;}
function vbYwPanel(v){return vbPoView(VB_YW,vbYwRows(),VB_YW_S,PDM_HQ);}
function vbPoWaitN(v){if(VB_PO_KEYS.some(function(k){return data[k]==null;}))return 0;
  var sig=VB_PO_KEYS.map(function(k){return data[k];}).concat([data.workcenters,data.warehouses,data.purdelvs,data.proddlvs]);
  if(!VB_WAIT_C||VB_WAIT_C.sig.length!==sig.length||VB_WAIT_C.sig.some(function(x,i){return x!==sig[i];}))VB_WAIT_C={sig:sig,n:{}};
  var c=VB_WAIT_C.n;if(c[v]==null){c[v]=vbPoGroups(vbPoAll(v)).filter(function(x){return vbPoStage(x)!=='납품완료';}).length;}return c[v];}   /* v471 남은 건 = 납품완료 아닌 카드 */   /* v466 거래처 = 발주확인 남은 것 + 납품확인 남은 것(받을 발주 포함) */
function vbWaitNote(v){var c=[[VB_PO,vbPoWaitN(v)]].concat(v===PDM_HQ?[[VB_YW,vbYwN()]]:[]).filter(function(x){return x[1];});if(!c.length)return null;   /* v455 칩 누름 = 그 거래처 발주관리 안으로 · v456 「납품 N」 칩 = 납품 안으로 */
  return h('div',{class:'pdmtodos'},c.map(function(x){var go=function(e){e.stopPropagation();e.preventDefault();if(typeof PDM_GO==='function')PDM_GO(v,'',x[0]);};
    return h('span',{class:'vbwait',role:'button',tabindex:'0',on:{click:go,keydown:function(e){if(e.key==='Enter'||e.key===' ')go(e);else e.stopPropagation();}}},x[0]+' '+x[1]);}));}
/* v453 사장님 「본사 거래처 관리 거래처 박스 최신 이벤트가 있는 순으로 보이게 해주세요」 — 본사 › 거래처관리 안만.
   이벤트 때 = 발주관리 카드와 같은 문서(vbPoRows(v), 완료 포함)의 doneAt·updatedAt·createdAt 중 가장 늦은 것. 때 있는 거래처 = 늦은 것부터 · 없는 거래처 = 뒤에 원래 순서(가나다) 그대로. */
function vbEvtAt(v){var m='';vbPoAll(v).forEach(function(o){[o.d.doneAt,o.d.updatedAt,o.d.createdAt].forEach(function(x){x=String(x||'');if(x>m)m=x;});});return m;}
function vbEvtSort(vs){if(VB_PO_KEYS.some(function(k){return data[k]==null;}))return vs;var at={};vs.forEach(function(v){at[v]=vbEvtAt(v);});
  var a=vs.filter(function(v){return at[v];}),b=vs.filter(function(v){return !at[v];});
  return a.sort(function(x,y){return at[y].localeCompare(at[x])||vs.indexOf(x)-vs.indexOf(y);}).concat(b);}
function vbFace(v,o){o=o||{};var go=o.go,at=go?{role:'button',tabindex:'0','aria-expanded':o.on?'true':'false',on:{click:function(){go();},keydown:function(e){if(e.key==='Enter'||e.key===' '){e.preventDefault();go();}}}}:{};
  return h('div',Object.assign({class:'asmface'},at),o.lead||null,h('b',{class:'asmtt asmvt'},v),o.lab===false?null:h('small',{class:'pdmpr'},o.lab||pdmLab(v)),o.body||null);}
function vbTile(v,o){o=o||{};return h('div',{class:'asmtile asmv'+(o.cls?' '+o.cls:''),title:o.title||null},vbFace(v,o));}
function vbOpen(v,o,inner){return h('div',{class:'asmtile asmv open'},vbFace(v,Object.assign({on:true},o||{})),inner==null?null:h('div',{class:'asmin'},inner));}
function vbList(view){if(view==='vappr')return pdmVendors().filter(pdmIsReq);if(view==='vperm')return vrVendors();if(view==='hqprod')return PDM_HQ_PROD.slice();
  if(view==='hqpur')return pdmPurVendors();return VB_OLD?pdmBoxes():vbAll();}
/* v406 사장님 12-03 「본사 구매발주에 구매품이 있는 모든 거래처박스가 나타나야 합니다」 → hqpur = 구매 단서(pdmKind 와 같은 근거: 구매단가등록 erp_purprices vendor · 구매발주 erp_purords·erp_purchases rows/pos vendor)가 있는 모든 거래처. 오류·ylwGone 문서 안 셈 · T 시험 거래처 뺌 · 가나다순. */
function pdmPurVendors(){var a=[],ok=function(d){return d&&d.status!=='오류'&&!ylwGone(d);},t=function(x){return String(x==null?'':x).trim();},add=function(n){n=t(n);if(n&&!/^T/.test(n)&&a.indexOf(n)<0)a.push(n);};
  (data.purprices||[]).filter(ok).forEach(function(d){add(d.vendor);});
  ['purords','purchases'].forEach(function(k){(data[k]||[]).filter(ok).forEach(function(d){(d.rows||[]).concat(d.pos||[]).forEach(function(r){if(r)add(r.vendor);});});});
  return a.sort(function(x,y){return x.localeCompare(y,'ko');});}
/* 본사 › 생산발주 › 조립발주 = 업체별 단품명(발주역입력_업체별단품/본사)의 단품 → 조립처 발주 링크(v236 erp_asmlink, 업체 = 본사) 제품 목록 · 들어온 발주 */
function hqRows(D){var c=(D&&D['칸'])||[],out=[],seen={};((D&&D['줄'])||[]).forEach(function(r){var v=(r&&r.v)||[],g=function(n){var i=c.indexOf(n);return i<0?'':String(v[i]==null?'':v[i]).trim();};
  var code=g('단품코드');if(!code||seen[code])return;seen[code]=1;out.push({code:code,name:g('단품명')||code,wc:g('매입처'),cls:g('분류명')});});return out;}
function hqItemStop(){if(HQ_IU){HQ_IU();HQ_IU=null;}HQ_ITEMS=null;}
function hqItemWatch(redraw){hqItemStop();if(!db)return;
  HQ_IU=db.collection(VP_PATH+'발주역입력_업체별단품').onSnapshot(function(sn){var d=sn.docs.filter(function(x){return x.id===PDM_HQ;})[0];HQ_ITEMS=d?hqRows(d.data()):[];HQ_UD={};sn.docs.forEach(function(x){HQ_UD[x.id]=hqRows(x.data());});redraw();},
    function(e){console.warn('업체별 단품명 읽기',e);HQ_ITEMS=[];redraw();});}
/* v404 상태 칩 = 그 단품코드의 입력폼 품목(erp_items) 문서 status(shared/폼결과.js 셈: 오류 아닌 것 → 늦게 만든 것 · 대기/수정대기 = 대기) · 색 = 조혼가구부속명 v1.14.0 등칩 · 문서 없음 = 칩 없음 · 까닭 = 마우스.
   v405 사장님 「깃에배포된 조혼가구의 단품검색 형식을 참고했나요? … 그곳에는 세가지 검색방법이 있습니다.」 → v404 의 단순 검색(조혼가구부속명 것)을 빼고
   조혼가구 제품 발주의 상품검색 세 방법(상품검색 · ING단품명 · 카테고리 4단) 공용 부품 shared/발주상품고르기.html(.js · 조혼가구모양.css)을 iframe 으로 그대로 씀(4 품목·BOM psBox 와 같은 길).
   원장 = psLoad(조혼가구와 같은 원장 엑셀) · 발주처 = 본사(조혼가구 머리 탭 「ING」 = ing발주처 본사, 발주상품검색 SUPPLIERS) — 바꾸는 칸 없음.
   고르면 pick 결과의 ing단품코드 = 업체별 단품명 본사 단품코드인 줄 하나를 보여 줌(+ 상태 칩). 처음엔 아무것도 안 늘어놓음. */
var HQ_PICK=null,HQ_FR=null,HQ_FREADY=false,HQ_FW=null,HQ_ORD=null,HQ_CMN=null;   /* v527 HQ_CMN = 공통부속 발주대기 목록(제품 조립발주와 따로) */   /* v498 HQ_ORD = 본사 생산 발주 목록(vbPurOrder('prod')) */
var HQ_ST={'대기':'대기','수정대기':'대기','진행중':'진행중','완료':'완료','오류':'오류'};
function hqSt(code){var ds=(data.items||[]).filter(function(d){return d&&String(d.code==null?'':d.code).trim()===code;});if(!ds.length)return null;
  ds.sort(function(a,b){return ((a.status==='오류')-(b.status==='오류'))||(String(b.createdAt||'')<String(a.createdAt||'')?-1:1);});var d=ds[0],st=HQ_ST[d.status]||'대기';
  return [st,'입력폼 품목 '+st+(d.status==='오류'&&d.agentNote?' — '+String(d.agentNote).slice(0,300):'')];}
function hqPickRow(){var k=HQ_PICK;if(!k)return null;var c0=String(k.ingCode||'').trim(),x=(HQ_ITEMS||[]).filter(function(y){return y.code===c0;})[0];
  var tb=function(tr){return h('div',{class:'tw'},h('table',{},h('thead',{},h('tr',{},['단품코드','단품명','매입처','분류명'].map(function(t){return h('th',{},t);}))),h('tbody',{},tr)));};
  var cx=x?null:hqCommon().filter(function(y){return y.code===c0;})[0];   /* v497 공통부속 고름 = 단품코드·품명·분류명 */
  if(cx){var cc=hqSt(cx.code);return tb(h('tr',{},h('td',{},cx.code),h('td',{},cx.name,cc?h('span',{class:'등칩','data-등상':cc[0],title:cc[1]},cc[0]):null),h('td',{}),h('td',{},cx.cls)));}
  if(!x)return tb(h('tr',{},h('td',{},c0||'—'),h('td',{},String(k.code||''),h('span',{class:'pdmpend bad',title:'업체별 단품명 본사에 없는 단품코드'},'없음')),h('td',{}),h('td',{})));
  var c=hqSt(x.code);return tb(h('tr',{},h('td',{},x.code),h('td',{title:c?null:'입력폼 품목 없음'},x.name,c?h('span',{class:'등칩','data-등상':c[0],title:c[1]},c[0]):null),h('td',{},x.wc),h('td',{},x.cls)));}
function hqFrame(){   /* 공용 검색칸 iframe — 한 번 만들어 다시 그려도 그대로(옮기면 다시 읽힘) */
  if(HQ_FR)return HQ_FR;HQ_FREADY=false;
  var fr=h('iframe',{class:'psframe',title:'조립발주 상품검색',src:'../shared/'+encodeURIComponent('발주상품고르기')+'.html?v=527'});   /* v522 부속 바 목록 · v523 폰 가로 스크롤 */   /* v420 부속카드 규격 자리 고정 */   /* v411 옛 공용 html 캐시 때문에 v409 칩 목록이 안 뜸 → 주소에 판 번호 */
  fr.addEventListener('load',function(){HQ_FREADY=true;hqPush();});HQ_FR=fr;psLoad().then(hqPush);return fr;}
function hqPush(){var w=HQ_FR&&HQ_FR.contentWindow;if(!HQ_FREADY||!PS.data||!w||!w.발주상품고르기보기||HQ_FW===w)return;HQ_FW=w;
  w.발주상품고르기보기.고르면(function(k){HQ_PICK=k||null;if(HQ_ORD&&HQ_ORD.box.isConnected){var c0=String((k&&k.ingCode)||'').trim();if(c0)hqAdd(c0);return;}var r=document.querySelector('.hqpick');if(r)r.replaceChildren(hqPickRow()||'');});   /* v498 */
  w.발주상품고르기보기.열기(PS.data,PS_HQ_SUP,Object.assign(hqOpt(true,hqCatData(PS.data,PS_HQ_SUP)),{ing목록:hqIngList(),부속:hqParts,바:true}));}
/* v413 사장님 「조립발주로 검색된 단품의 부속정보가 입력폼의것이 아닙니다」 — 조립발주 부속카드 자료 = 원장(psLoad) 대신 입력폼 9 BOM등록업로드(erp_boms):
   모품목번호(pcode) = 고른 단품코드(k.ingCode) 문서(오류·영림원에서 지운 것 뺌, BOM차수·공정 순) 의 하위 품목(rows) 줄마다
   하위품명(cname) · 하위품번(ccode) · 하위규격(cspec) · 공정(줄 proc, 없으면 문서 proc) · 소요량 = 분자(qn)/분모(qd). BOM 없음 = 빈 배열(원장으로 대신 안 함). 공용 html 에는 열기 opt.부속 으로만 넘김. */
function hqParts(k){var c=String((k&&k.ingCode)||'').trim(),t=function(x){return String(x==null?'':x).trim();};if(!c)return [];
  var ds=(data.boms||[]).filter(function(d){return d&&d.status!=='오류'&&!ylwGone(d)&&t(d.pcode)===c;});
  ds.sort(function(a,b){return verPad(t(a.pver))<verPad(t(b.pver))?-1:verPad(t(a.pver))>verPad(t(b.pver))?1:(t(a.proc)<t(b.proc)?-1:1);});
  /* v414 사장님 「입력폼에 등록완료된 해당 제품의 반자제가 부속명으로 나타나야 합니다.」 — 하위 품목 중 4 품목등록(erp_items) 품목자산분류 「반제품」 · status 「완료」(영림원에서 지운 것 뺌) 인 줄만.
     부속명 = 그 품목 문서 품명(name) · 품번 = code · 사이즈 = 그 문서 규격(spec) · 소요량 = BOM 줄 qn/qd. 완료 아닌 반제품·원자재 줄은 안 보임(배포 때 해당 0줄). */
  var semi=function(cc){return (data.items||[]).filter(function(x){return x&&t(x.code)===cc&&t(x.asset)==='반제품'&&x.status==='완료'&&!ylwGone(x);})[0]||null;};
  /* v415 사장님 「부속카드에는 해당부속의 부속명과 소요자재-원장 엣지필름 - 코드, 규격 이 나타나면 됩니다.」 · 「제품명을 중복으로 보여줄 필요없습니다.」
     카드 한 장 = 완료 반자재 하나: 부속명 · 원장[{코드,규격}] · 엣지필름[{코드,규격}] (소요량·사이즈·공정 안 보임).
     소요자재 = 그 반자재의 제품별공정별소요자재(erp_itemmats, 오류·ylwGone 뺌, 공정차수 낮은 것 하나) mats 줄 중 5 자재등록(erp_materials) 「원자재」:
     공정 「재단」 줄 = 원장 · 공정 「엣지」 줄 = 엣지필름(T 시험 공정 T재단·T엣지 같음). 코드 = 줄 ccode · 규격 = 그 자재 문서 spec.
     부속명 표시 = 반자재 품명에서 앞의 제품명(그 단품 품목 품명 · BOM 모품목명 · 고른 이름 중 앞에 붙은 가장 긴 것)과 뒤 구분자(- _ · 빈칸)를 뗀 나머지 — 화면만, 문서 값 그대로. */
  var mat=function(cc){return (data.materials||[]).filter(function(x){return x&&t(x.code)===cc&&x.status!=='오류'&&!ylwGone(x);})[0]||null;};
  var pn=[t(k.code)].concat((data.items||[]).filter(function(x){return x&&t(x.code)===c&&x.status!=='오류';}).map(function(x){return t(x.name);}),ds.map(function(d){return t(d.pname);})).filter(Boolean).sort(function(a,b){return b.length-a.length;});
  var short=function(n){for(var i=0;i<pn.length;i++)if(n.indexOf(pn[i])===0){var r=n.slice(pn[i].length).replace(/^[\s\-_·]+/,'');if(r)return r;}return n;};
  /* v417 사장님 「크림버치_상판     크림버치 이런 정보는 필요없어요」 — 부속명에서 색 이름도 뺌(화면만). 색 = 그 단품 품목(erp_items, 오류 뺌) 품목소분류(small) 소분류 칸의 마지막 「_」 뒤 낱말
     (예 「리빙룸_수납장_발리오크」 → 발리오크 · 「…_색상없음」 = 색 없음). 부속명에 그 색이 있으면 마지막 색 뒤(구분자 - _ · 빈칸 뗌)만, 남는 게 없거나 색이 없으면 위 short 그대로. */
  var cols=(data.items||[]).filter(function(x){return x&&t(x.code)===c&&x.status!=='오류';}).map(function(x){var p=t(x.small).split(CLS_SEP),l=t(p[p.length-1]),i=l.lastIndexOf('_');return i>=0?t(l.slice(i+1)):'';}).filter(function(x){return x&&x!=='색상없음';});
  var noCol=function(n){for(var i=0;i<cols.length;i++){var j=n.lastIndexOf(cols[i]);if(j>=0){var r=n.slice(j+cols[i].length).replace(/^[\s\-_·]+/,'');if(r)return r;}}return short(n);};
  var nmOf=function(o){return {코드:o.코드};};   /* v419 사장님 「소요자재 품명이 아닌 품번이 보이게 해주세요」 */
  var cmn={};hqCommon().forEach(function(x){cmn[x.code]=1;});   /* v527 공통부속(v497 기준) = 공통:true · 품번 */
  var out=[],seen={};ds.forEach(function(d){(d.rows||[]).filter(function(r){return r&&(t(r.ccode)||t(r.cname));}).slice().sort(function(a,b){return (Number(a.order)||0)-(Number(b.order)||0);}).forEach(function(r){
    /* v419 사장님 「각 부속의 조립 소요량이 표기 되어야 합니다.」 — 소요량 = 그 단품 BOM(erp_boms) 하위 품목 줄 소요량(분자 qn / 분모 qd, 분모 빈칸 = 1) · 같은 반자재 줄이 둘 이상이면 더함 · 못 읽으면 빈칸 */
    var qn=Number(r.qn),qd=t(r.qd)===''?1:Number(r.qd),q=(t(r.qn)!==''&&isFinite(qn)&&qd>0)?Math.round(qn/qd*1e6)/1e6:null;
    var it=semi(t(r.ccode));if(!it)return;if(seen[t(it.code)]){var o0=out[seen[t(it.code)]-1];o0.소요량=(o0.소요량==null||q==null)?null:Math.round((o0.소요량+q)*1e6)/1e6;return;}seen[t(it.code)]=out.length+1;
    var im=(data.itemmats||[]).filter(function(x){return x&&t(x.code)===t(it.code)&&x.status!=='오류'&&!ylwGone(x);}).sort(function(a,b){return verPad(t(a.rev))<verPad(t(b.rev))?-1:1;})[0],pl=[],ed=[],ps={};
    ((im&&im.mats)||[]).forEach(function(x){var cc=t(x&&x.ccode),m=mat(cc);if(!m||t(m.asset)!=='원자재')return;var pr=t(x.proc),o={코드:cc,규격:t(m.spec)};
      if(ps[pr+'|'+cc])return;ps[pr+'|'+cc]=1;if(/^T?재단$/.test(pr))pl.push(o);else if(/^T?엣지$/.test(pr))ed.push(o);});
    /* v416 사장님 「소요자재는 최종 구매+가공품만 표기해 주면 됩니다. 소요자재의 규격은 표기할 필요없습니다. 규격은 해당 부속명의 규격만 나오면 됩니다.」
       원장 줄 중 구매+가공품(자재 문서 bd.출처 「구매+가공품목」 · bd.단계 「자재」 — 구매+가공품목 받기 mixPlan 이 넘긴 가공 자재)이 있으면 그것만(그 원장 민판 줄 뺌), 없으면 원장 그대로.
       소요자재 = 코드만 · 규격 = 반자재 품목 spec(부속명 옆) */
    var mx=pl.filter(function(o){var m=mat(o.코드),b=m&&m.bd;return !!b&&b['출처']==='구매+가공품목'&&b['단계']==='자재';});if(mx.length)pl=mx;
    out.push({부속명:noCol(t(it.name)),규격:t(it.spec),소요량:q,원장:pl.map(nmOf),엣지필름:ed.map(nmOf),품번:t(it.code),공통:!!cmn[t(it.code)]});});});   /* v419 원장·엣지필름 = 품번(코드)으로 되돌림(nmOf 이름 안 넘김) · v418 사장님 「부속명 - 부속의규격 최종원장명 엣지필름명」 · 「표기방식은 현재표기방식이면 됩니다」 — 원장·엣지필름 = 자재등록 자재명(name, 없으면 코드), 배치 그대로 */
  return out;}
/* v409 사장님 12-03 「목록에 상태를 붙이고 이곳의 목록은 업체별단품명 목록 입니다.」
   조립발주 「ING단품명」 선택 목록 = 업체별 단품명 본사(HQ_ITEMS, 발주역입력_업체별단품/본사) 단품 — 원장 ING 탭 목록 안 씀 · 각 단품 옆 칩 = hqSt(v404 와 같은 셈·색), 없으면 칩 없음 + 마우스 「입력폼 품목 없음」.
   고르면: 원장(psLoad) 본사 줄 중 ing단품코드 = 그 단품코드가 있으면 그 원장 ing단품명으로 예전 그대로 부속카드 · 없으면 부속카드 없이 고른 줄(hqPickRow)만.
   공용 iframe 에는 열기 opt.ing목록 으로만 넘김(안 넘기는 조혼가구·거래처 박스·발주 상품검색은 그대로). 상태가 바뀌면 hqItemTable 다시 그릴 때 목록만 새로 씀. */
function hqIngList(){var d=PS.data||[],hd=d[0]||[],iS=hd.indexOf('ing발주처'),iC=hd.indexOf('ing단품코드'),nv=function(x){return String(x==null?'':x).trim();},m={};
  if(iS>=0&&iC>=0)for(var j=1;j<d.length;j++){var r=d[j];if(r&&nv(r[iS])===PS_HQ_SUP&&nv(r[iC])&&!m[nv(r[iC])]&&nv(r[0]))m[nv(r[iC])]=nv(r[0]);}
  var cm=hqCommon(),cf=cm.length?{업:[]}:{},cv=cm.length?hqCommonIx():null;   /* v497 공통부속이 있으면 단품 줄 업:[] (공통부속 체크 때 숨김) */
  return (HQ_ITEMS||[]).map(function(x){var c=hqSt(x.code);return Object.assign({v:m[x.code]||'',t:x.name,code:x.code,st:c?c[0]:'',tip:c?c[1]:''},cf);})
    .concat(cm.map(function(x){var c=hqSt(x.code);return {v:'',t:x.name,code:x.code,st:c?c[0]:'',tip:c?c[1]:'',업:[HQ_COMMON],업만:true,업2:hqCommonVs(x.code,cv)};}));}
/* v497 사장님 12-08 「본사 생산 제품검색에 공통자재로 된 부속들을 따로 필터링 하여 해당 부속만 나타나게 해주세요.」
   본사 생산 제품검색(조립발주 공용 검색칸) 제품목록 드롭 맨 위 = 「공통부속」 체크(v428 업줄 꼴 그대로) — 켜면 공통부속만 · 끄면 예전 단품 목록 그대로(공통부속 줄 안 보임 = 업만).
   공통부속 = 4 품목등록(erp_items) status 완료 · ylwGone 아님 · 품목소분류(small) 「대 > 중 > 소」 대분류 = 「공통부속」(영림원 502365 제상품 분류 이름 그대로 — 11-29 공통부속_알렉스 · 12-03 공통부속_킨포/비스켓, 입력작업자/작업일지). 품번마다 하나 · 품명순. */
var HQ_COMMON='공통부속';
/* v527 고른 품번 → 공통부속이면 공통부속 목록(HQ_CMN) · 아니면 제품 목록(HQ_ORD) */
function hqAdd(c,v){var it=vbProdOrdItem(c);if(v&&v!==PDM_HQ){var wv=vbWcV();it.pre=it.vs.filter(function(w){return w===v||wv[w]===v;})[0]||'';}   /* v530 거래처 박스에서 고르면 외주거래처 = 그 거래처(있을 때) */if(HQ_CMN&&hqCommon().some(function(x){return x.code===it.code;}))HQ_CMN.add(it);else if(HQ_ORD)HQ_ORD.add(it);}
/* v527 제품 줄 부속 중 공통부속 → 공통부속 목록 자동 줄: 수량 = Σ 소요량 × 제품 요청수량(소수 첫째 올림) · 납품창고 빈칸이면 = 그 제품 외주거래처(조립처) 창고(창고등록 완료에 같은 이름 있을 때만)
   공통부속만 먼저 발주하면 그 제품 줄은 cmnDone(다시 안 넣음) · 제품만 먼저 발주하면 남은 자동 줄은 손 줄로(fix) */
function hqCmnSync(){if(!HQ_ORD||!HQ_CMN)return;var need={},ord=[],wcV=vbWcV();
  HQ_ORD.rows().forEach(function(r){if(r.cmnDone)return;var q=Number(r.qty),ok=String(r.qty==null?'':r.qty).trim()!==''&&isFinite(q);
    (r.parts||[]).forEach(function(p){if(!p.공통||!p.품번)return;var a=need[p.품번];if(!a){a=need[p.품번]={x:vbProdOrdItem(p.품번),n:0,any:false,wh:''};ord.push(a);}
      if(ok&&p.소요량!=null){a.n+=p.소요량*q;a.any=true;}
      if(!a.wh&&r.vendor){var w=[wcV[r.vendor],r.vendor].filter(function(z){return z&&PUR_WHS.indexOf(z)>=0;})[0];if(w)a.wh=w;}});});
  HQ_CMN.auto(ord.map(function(a){return {x:a.x,qty:a.any?String(Math.ceil(Number((a.n*10).toFixed(6)))/10):'',wh:a.wh};}));}
function hqCommon(){var t=purTrim,seen={},out=[];
  (data.items||[]).forEach(function(d){if(!d||d.status!=='완료'||ylwGone(d))return;var c=t(d.code);if(!c||seen[c])return;if(t(String(d.small||'').split(CLS_SEP)[0])!==HQ_COMMON)return;
    seen[c]=1;out.push({code:c,name:t(d.name)||c,spec:t(d.spec),cls:t(d.small)});});
  return out.sort(function(a,b){return a.name.localeCompare(b.name,'ko')||a.code.localeCompare(b.code);});}
/* v501 사장님 12-08 「공통부속 선택시 외주생산 거래처별 필터링이 되어야 합니다」 — 「공통부속」 켜면 그 아래 둘째 체크 줄 = 외주생산 거래처(줄 업2).
   거래처 근거 = 13 외주계약등록(erp_contracts, 영림원 501605) status 완료 · ylwGone 아님 문서의 외주거래처(vendor) 중 rows 품번(pcode)이
   그 공통부속 품번 또는 그 BOM 아래 품번(9 BOM등록 erp_boms 완료 · pcode → rows.ccode, 공정별 재공품)인 것 — 등록 이름 그대로 · T 시험 거래처 뺌 · 못 찾으면 「확인 안 됨」. */
function hqCommonIx(){var t=purTrim,ok=function(d){return d&&d.status==='완료'&&!ylwGone(d);},dn={},cv={};
  (data.boms||[]).filter(ok).forEach(function(d){var pc=t(d.pcode);if(pc)(d.rows||[]).forEach(function(r){var c=t(r&&r.ccode);if(c&&c!==pc){var a=dn[pc]||(dn[pc]=[]);if(a.indexOf(c)<0)a.push(c);}});});
  (data.contracts||[]).filter(ok).forEach(function(d){var vn=t(d.vendor);if(!vn||/^T/.test(vn))return;(d.rows||[]).forEach(function(r){var c=t(r&&r.pcode);if(!c)return;var a=cv[c]||(cv[c]=[]);if(a.indexOf(vn)<0)a.push(vn);});});
  return {dn:dn,cv:cv};}
function hqCommonVs(code,ix){var out=[],seen={},q=[purTrim(code)];
  while(q.length){var c=q.shift();if(!c||seen[c])continue;seen[c]=1;(ix.cv[c]||[]).forEach(function(v){if(out.indexOf(v)<0)out.push(v);});(ix.dn[c]||[]).forEach(function(x){q.push(x);});}
  return out.length?out.sort(function(a,b){return a.localeCompare(b,'ko');}):['확인 안 됨'];}
var PS_HQ_SUP='본사';
/* v408 사장님 12-03 「본사 발주검색시 ing단품명 버튼의 이름은 조립발주 검색에만 그렇게 표기하고 나머지 박스에서는 제품목록 이라는 이름으로 표기되게 해주세요.
   카테고리검색의 명칭은 대중소분류검색으로변경하고 해당 업체 품목의 대중소분류가 나타나게 해주세요. 그리고 현재의 ing단품명 검색 방식이 기본세팅 검색방식으로 보이게 해주세요」
   본사 박스(조립발주 hqPush · 거래처 박스 hqvPush)만 공용 iframe 열기에 셋째 값(hqOpt)을 넘김 — 안 넘기는 다른 화면(조혼가구·입력폼 발주 상품검색)은 그대로.
   단추 = 조립발주 「ING단품명」 · 거래처 박스 「제품목록」 · 둘 다 「카테고리」→「대중소분류검색」 · 처음 방법 = ing.
   대중소분류검색 목록 = 그 품목 코드(원장 ing단품코드 · ② 입력폼 품번)의 입력폼 6 품목등록 품목소분류(없으면 7 자재등록 자재소분류) 「대 > 중 > 소」(오류·영림원에서 지운 것 뺌).
   분류 없는 품목은 대·중·소 빈칸(「선택없음」, ② 갈래 예전 그대로 — v410 빼던 것 되돌림). 넷째 칸(색상)은 원장 그대로. */
function hqCls(code){var ds=hqvDoc(String(code==null?'':code).trim()).filter(hqvOk),p=String((ds[0]&&ds[0].small)||'').split(CLS_SEP).map(purTrim);
  return p.length===3&&p.every(Boolean)?p:null;}
function hqCatData(d,sup){if(!d||d.length<2)return null;var h=d[0],iS=h.indexOf('ing발주처'),iC=h.indexOf('ing단품코드'),L=['대분류','중분류','소분류'].map(function(n){return h.indexOf(n);});
  if(iS<0||iC<0||L.indexOf(-1)>=0)return null;var nv=function(x){return String(x==null?'':x).trim();},out=[h];
  for(var j=1;j<d.length;j++){var r=d[j];if(!r||nv(r[iS])!==sup)continue;var c=hqCls(r[iC])||['','',''],x=r.slice();L.forEach(function(i,k){x[i]=c[k];});out.push(x);}   /* v410 분류 없는 품목도 빼지 않음(빈칸 = 「선택없음」, ② 갈래 예전 그대로) */
  return out;}
function hqOpt(asm,cat){return {이름:asm?{category:'대중소분류검색'}:{ing:'제품목록',category:'대중소분류검색'},처음:'ing',분류원장:cat};}
function hqItemTable(){if(HQ_ITEMS==null)return h('p',{class:'msg'},'불러오는 중…');if(!HQ_ITEMS.length)return pdmTodoNone();
  if(HQ_FW&&HQ_FW.발주상품고르기보기&&HQ_FW.발주상품고르기보기.ing목록)try{HQ_FW.발주상품고르기보기.ing목록(hqIngList());}catch(e){}   /* v409 */
  return h('div',{},h('div',{class:'hqpick'},hqPickRow()),PS.err?h('p',{class:'msg bad'},PS.err):null,hqFrame());}
/* v407 사장님 12-03 「본사 각 거래처 박스에 조립발주 박스의 검색과 동일한 방식의 거래처별 품목이 나타나게 해주세요 이품목목록또한 영림원입 입력완료 상태를 보여줘야 합니다」
   본사 › 생산발주·구매발주에서 들어온 거래처 박스(PDM_VIA 있을 때 = 본사 관점)에만 — 같은 박스를 다른 메뉴에서 열면 안 보임.
   검색 = 조립발주(v405)와 같은 공용 shared/발주상품고르기.html iframe(상품검색 · ING단품명 · 카테고리) · 처음엔 아무것도 안 늘어놓음.
   거래처별 품목 근거(갈래 둘):
   ① 원장(psLoad, 조혼가구 원장) ing발주처에 그 거래처 줄이 있으면 = 원장 그대로(발주처 = 그 거래처, 진아산업 = 원장·업체별 단품명 「유한가구」 — 발주역입력/업체단품목록.js 짝) ·
      고르면 ing단품코드 = 업체별 단품명(발주역입력_업체별단품/그 문서) 단품코드 줄 + 칩(조립발주와 같음).
   ② 원장에 없으면 = 입력폼 자료: 생산발주 = 13 외주계약등록 외주거래처 줄(pcode·prod) + 12 제품별공정별워크센터 워크센터(→ 외주거래처) 품목 · 구매발주 = 구매단가등록 구매거래처 품목 + 구매발주·구매품의 줄(rows·pos vendor, v406 pdmPurVendors 와 같은 근거) 품번.
      같은 검색칸에 넣는 꼴 = 대·중·소 = 그 품목 6 품목등록·7 자재등록 품목소분류 「대 > 중 > 소」, 상품색상 = 품명(ing단품명 = 품명, 같은 품명 둘이면 품명 + 품번) · 부속 카드 자리는 숨김(원장 부속 아님).
   칩 = hqSt 와 같은 셈, 품목(erp_items) 없으면 자재(erp_materials) 문서 · 둘 다 없음 = 칩 없음(마우스 「입력폼 품목 없음」). 저장 없음. */
var HQ_UD={},HQV={v:'',side:'',fr:null,ready:false,fw:null,pick:null,src:''},HQV_ALIAS={'진아산업':'유한가구'};
function hqvSup(v){return HQV_ALIAS[v]||v;}
function hqvInLedger(v){var d=PS.data,P=window.발주상품검색;if(!d||d.length<2||!P)return false;var i=d[0].indexOf('ing발주처'),s=hqvSup(v);if(i<0)return false;
  for(var j=1;j<d.length;j++)if(d[j]&&P.normalizeValue(d[j][i])===s)return true;return false;}
function hqvOk(d){return d&&d.status!=='오류'&&!ylwGone(d);}
function hqvForm(v,side){   /* ② 입력폼 자료의 그 거래처 품목 [{code,name,spec,src}] */
  var t=purTrim,out=[],seen={},add=function(c,n,sp,src){c=t(c);if(!c||seen[c])return;seen[c]=1;out.push({code:c,name:t(n)||c,spec:t(sp),src:src});};
  if(side==='구매발주'){(data.purprices||[]).filter(hqvOk).forEach(function(d){if(t(d.vendor)===v)add(d.code,d.name,d.spec,'구매단가등록');});   /* v406 pdmPurVendors 와 같은 근거 */
    ['purords','purchases'].forEach(function(k){var lb=(BYKEY[k]&&BYKEY[k].title)||k;(data[k]||[]).filter(hqvOk).forEach(function(d){(d.rows||[]).concat(d.pos||[]).forEach(function(r){if(r&&t(r.vendor)===v)add(r.ccode,r.cname,r.cspec,lb);});});});return out;}
  var wcV={};(data.workcenters||[]).filter(hqvOk).forEach(function(w){if(t(w.name))wcV[t(w.name)]=t(w.vendor)||t(w.name);});
  (data.contracts||[]).filter(hqvOk).forEach(function(d){if(t(d.vendor)===v)(d.rows||[]).forEach(function(r){if(r)add(r.pcode,r.prod,'','외주계약등록');});});
  (data.itemwcs||[]).filter(hqvOk).forEach(function(d){var w=t(d.wc);if(w&&(wcV[w]||w)===v)add(d.code,d.name,d.spec,'제품별공정별워크센터');});
  return out;}
function hqvDoc(code){var ds=(data.items||[]).filter(function(d){return d&&t0(d.code)===code;});if(!ds.length)ds=(data.materials||[]).filter(function(d){return d&&t0(d.code)===code;});return ds;
  function t0(x){return String(x==null?'':x).trim();}}
function hqvSt(code){var ds=hqvDoc(code);if(!ds.length)return null;
  ds.sort(function(a,b){return ((a.status==='오류')-(b.status==='오류'))||(String(b.createdAt||'')<String(a.createdAt||'')?-1:1);});var d=ds[0],st=HQ_ST[d.status]||'대기';
  return [st,'입력폼 품목 '+st+(d.status==='오류'&&d.agentNote?' — '+String(d.agentNote).slice(0,300):'')];}
function hqvData(v,list){   /* ② 를 공용 검색칸 원장 꼴로 */
  var nm={};list.forEach(function(x){nm[x.name]=(nm[x.name]||0)+1;});
  var rows=[['ing단품명','ing발주처','대분류','중분류','소분류','상품색상','ing단품코드']];
  list.forEach(function(x){var d=hqvDoc(x.code)[0],p=String((d&&d.small)||'').split(CLS_SEP).map(purTrim),lab=nm[x.name]>1?x.name+' '+x.code:x.name;
    rows.push([lab,v,p.length===3?p[0]:'',p.length===3?p[1]:'',p.length===3?p[2]:purTrim(d&&d.small),lab,x.code]);});
  return rows;}
function hqvChip(code){var c=hqvSt(code);return c?h('span',{class:'등칩','data-등상':c[0],title:c[1]},c[0]):null;}
function hqvPickRow(){var k=HQV.pick;if(!k)return null;var c0=String(k.ingCode||'').trim();
  var tb=function(hd,tr){return h('div',{class:'tw'},h('table',{},h('thead',{},h('tr',{},hd.map(function(t){return h('th',{},t);}))),h('tbody',{},tr)));};
  if(HQV.src==='form'){var x=hqvForm(HQV.v,HQV.side).filter(function(y){return y.code===c0;})[0]||{code:c0,name:String(k.code||''),spec:'',src:''},c=hqvSt(x.code);
    return tb(['품번','품명','규격','근거'],h('tr',{},h('td',{},x.code),h('td',{title:c?null:'입력폼 품목 없음'},x.name,hqvChip(x.code)),h('td',{},x.spec),h('td',{},x.src)));}
  var ud=HQ_UD[hqvSup(HQV.v)]||[],y=ud.filter(function(z){return z.code===c0;})[0];
  if(!y)return tb(['단품코드','단품명','매입처','분류명'],h('tr',{},h('td',{},c0||'—'),h('td',{},String(k.code||''),h('span',{class:'pdmpend bad',title:'업체별 단품명 '+hqvSup(HQV.v)+'에 없는 단품코드'},'없음')),h('td',{}),h('td',{})));
  var c2=hqvSt(y.code);return tb(['단품코드','단품명','매입처','분류명'],h('tr',{},h('td',{},y.code),h('td',{title:c2?null:'입력폼 품목 없음'},y.name,hqvChip(y.code)),h('td',{},y.wc),h('td',{},y.cls)));}
function hqvPush(){var w=HQV.fr&&HQV.fr.contentWindow;if(!HQV.ready||!w||!w.발주상품고르기보기||HQV.fw===w)return;if(!PS.data&&!PS.err)return;
  var led=hqvInLedger(HQV.v);HQV.src=led?'ledger':'form';HQV.fw=w;
  w.발주상품고르기보기.고르면(function(k){HQV.pick=k||null;var r=document.querySelector('.hqvpick');if(r)r.replaceChildren(hqvPickRow()||'');});
  if(led)w.발주상품고르기보기.열기(PS.data,hqvSup(HQV.v),hqOpt(false,hqCatData(PS.data,hqvSup(HQV.v))));   /* v408 */
  else{var fd=hqvData(HQV.v,hqvForm(HQV.v,HQV.side));w.발주상품고르기보기.열기(fd,HQV.v,hqOpt(false,null));try{var pc=w.document.getElementById('product-name-container');if(pc)pc.style.display='none';}catch(e){}}}
function hqvSection(v,side){   /* 거래처 박스 안 「품목」 — iframe 은 한 번 만들어 다시 그려도 그대로 */
  HQV={v:v,side:side,fr:null,ready:false,fw:null,pick:null,src:''};
  var fr=h('iframe',{class:'psframe',title:v+' 품목 검색',src:'../shared/'+encodeURIComponent('발주상품고르기')+'.html?v=527'});
  fr.addEventListener('load',function(){if(HQV.fr!==fr)return;HQV.ready=true;hqvPush();});HQV.fr=fr;psLoad().then(function(){if(HQV.fr===fr)hqvPush();});
  return h('div',{class:'asmin hqvsec'},h('h3',{class:'asmsub'},'품목'),h('div',{class:'hqvpick'}),fr);}
/* v421 사장님 12-03 「구매 박스에는 해당거래처의 영림원등록 완료된 구매자재가 검색됩니다」 · 본사 「본사창고와 관련없이 모든 등록완료된 구매자재를 보여주세요」 · 「품목을 보여줄때는 현재 본사 생산품 검색 방식이 적용되어야 합니다」
   vbPurPanel(v) = 거래처 「구매 박스」 안 내용(DOM) — 박스 뼈대(종류 판정·배치)는 따로. v = 거래처 이름 · 본사 = '본사'.
   구매자재 = 구매단가등록(erp_purprices) status 완료·영림원에 있음(ylwGone 아님) 줄의 품번 중 5 자재등록(erp_materials)도 완료·영림원에 있음인 것. 거래처 = 그 거래처 줄만 · 본사 = 모든 거래처(T 시험 거래처 뺌).
   검색 = 조립발주와 같은 공용 shared/발주상품고르기.html iframe(hqOpt: 상품검색 · 제품목록 · 대중소분류검색, 처음 ing) · 꼴 = hqvData(v407 ② 와 같음) · 제품목록 칩 = hqvSt(opt.ing목록, v409) · 처음엔 아무것도 안 늘어놓음 · 부속 카드 자리 숨김. 저장 없음. */
function vbPurList(v){var t=purTrim,ok=function(d){return d&&d.status==='완료'&&!ylwGone(d);},mt={},out=[],at={};
  (data.materials||[]).filter(ok).forEach(function(m){if(t(m.code)&&!mt[t(m.code)])mt[t(m.code)]=m;});
  (data.purprices||[]).filter(ok).forEach(function(d){var c=t(d.code),m=mt[c],vn=t(d.vendor);if(!m||!vn||/^T/.test(vn)||(v!==PDM_HQ&&vn!==v))return;
    if(at[c]){if(at[c].vs.indexOf(vn)<0)at[c].vs.push(vn);return;}at[c]={code:c,name:t(m.name)||t(d.name)||c,spec:t(m.spec),vs:[vn]};out.push(at[c]);});
  /* v496 사장님 「본사 구매에서 모두 검색되게 해주세요. 해당 거래처필터링 적용해 주세요」(앞 질문 「구매+가공품 발주 할 수 있나요?」) — 본사 = 구매+가공품목 줄(mixVendors · 보낸 줄)의 가공 자재(자재등록 자재번호, 5 자재등록 완료)도 · 구매처(업) = 가공 줄 구매거래처 · x.mix = 발주 때 원장 줄(vbPurOrder) */
  /* v559 거래처 박스도 = 가공 줄 구매거래처가 그 거래처인 줄만(현진산업 등, 본사·거래처 같은 박스) — 구매단가등록으로 이미 있는 줄도 x.mix(원장 줄 같이 발주) */
  mixVendors().forEach(function(V){mixRows(V.d).forEach(function(r){var c=t((r['자재등록']||{})['자재번호']),m=mt[c],gv=t((r['가공']||{})['구매거래처'])||V.vn;if(!m||/^T/.test(gv)||(v!==PDM_HQ&&gv!==v))return;
    var x=at[c];if(!x){x=at[c]={code:c,name:t(m.name)||c,spec:t(m.spec),vs:[]};out.push(x);}if(x.vs.indexOf(gv)<0)x.vs.push(gv);if(!x.mix)x.mix={vn:V.vn,r:r};});});
  out.forEach(function(x){x.src=v===PDM_HQ?x.vs.join(' · '):x.mix?MIX_SRC:'구매단가등록';});
  return out.sort(function(a,b){return a.name.localeCompare(b.name,'ko')||a.code.localeCompare(b.code);});}
/* v430 사장님 12-04 「구매품 선택목록에 커서를 가져가면 해당품목이 사용된 제품명-부속명 들이 나타나게 해줘」
   vbPurUse() = 구매품 품번 → ['제품명-부속명'…] (입력폼 자료만, 완료·ylwGone 아님만 · 지어내지 않음 — 못 찾으면 빈 배열 → 아무것도 안 띄움).
   부속 = 4 품목등록(erp_items) 품목자산분류 「반제품」 · 그 구매품이 ① 11 제품별공정별소요자재(erp_itemmats) mats 줄 ccode 이거나 ② 9 BOM등록(erp_boms) 하위 줄 ccode 인 모품목.
   제품 = BOM(erp_boms) 하위 줄 ccode = 부속 인 문서의 모품목(pcode) 중 품목자산분류 「제품」 (모품목이 반제품이면 그 위로 더 올라감).
   이름 = 그 품목 문서 품명 · 부속명은 앞에 붙은 제품명과 구분자(- _ · 빈칸)를 뗌(화면만 · 남는 게 없으면 그대로). 마우스 글 = 공용 검색칸 줄 옆 쓰임 칸(opt.ing목록 쓰임, v431 — 기본 title 은 안 뜨는 일이 있어 바꿈). */
function vbPurUse(){var t=purTrim,ok=function(d){return d&&d.status==='완료'&&!ylwGone(d);},it={},up={},pt={},out={};
  (data.items||[]).filter(ok).forEach(function(x){var c=t(x.code);if(c&&!it[c])it[c]={name:t(x.name)||c,asset:t(x.asset)};});
  var isA=function(c,a){return it[c]&&it[c].asset===a;},put=function(o,k,v){var a=o[k]||(o[k]=[]);if(a.indexOf(v)<0)a.push(v);};
  (data.itemmats||[]).filter(ok).forEach(function(d){var c=t(d.code);if(isA(c,'반제품'))(d.mats||[]).forEach(function(r){var m=t(r&&r.ccode);if(m&&m!==c)put(pt,m,c);});});
  (data.boms||[]).filter(ok).forEach(function(d){var pc=t(d.pcode);if(pc)(d.rows||[]).forEach(function(r){var c=t(r&&r.ccode);if(!c||c===pc)return;put(up,c,pc);if(isA(pc,'반제품'))put(pt,c,pc);});});
  var prods=function(p){var r=[],seen={},q=(up[p]||[]).slice();while(q.length){var c=q.shift();if(seen[c])continue;seen[c]=1;if(isA(c,'제품')){if(r.indexOf(c)<0)r.push(c);}else if(isA(c,'반제품'))(up[c]||[]).forEach(function(u){q.push(u);});}return r;};
  var short=function(pn,n){if(pn&&n.indexOf(pn)===0){var r=n.slice(pn.length).replace(/^[\s\-_·]+/,'');if(r)return r;}return n;};
  Object.keys(pt).forEach(function(m){var a=[];pt[m].forEach(function(p){prods(p).forEach(function(c){var pn=it[c].name,s=pn+'-'+short(pn,it[p].name);if(a.indexOf(s)<0)a.push(s);});});
    if(a.length)out[m]=a.sort(function(x,y){return x.localeCompare(y,'ko');});});
  return out;}
/* v437 사장님 12-05 「본사 구매 발주시 선택된 제품의 수량 납품처등을 선택할 수 있어야 합니다」 → 「작업해 주세요」
   vbPurOrder() = 본사 구매 박스 발주 목록. 검색칸에서 고른 품목마다 한 줄(여러 줄 쌓기 · × 줄 삭제).
   칸 = 입력폼 「구매요청입력·구매품의입력·구매발주입력」(erp_purchases) 칸 이름·순서 그대로: 요청일(머리) · 품번·품명·규격·단위·요청수량·납기요청일·창고·구매거래처·내외자구분·통화·단가.
   구매거래처 = 그 품번 구매단가등록 완료 거래처 드롭(하나면 저절로) · 창고 = 창고등록 완료 창고 전체 PUR_WHS(⏳ 임시) · 내외자구분·통화·단가 = 구매단가등록 값(purPriceOf, 고칠 수 있음).
   「발주」 = 창고(납품처)별로 문서를 나눠 erp_purchases 대기 저장(⏳ 임시 — 사장님 「납품처가 다르면 발주는 당연히 나눠야죠」 · 한 문서 안 구매거래처별 발주는 기존 흐름). 검사 = purchCheck·purchSaveCheck 그대로. 오류 = 칸 빨강(까닭 = 마우스). */
/* v498 사장님 「아 이곳에도 구매와 동일한 발주 납품이 이뤄지게 해야 합니다」(본사 생산 제품검색) — vbPurOrder('prod') = 같은 카드·칸·「발주하기」, 구매거래처 → 외주거래처(그 품번 12 제품별공정별워크센터·13 외주계약 완료 업체, T 뺌) · 내외자구분 없음 · 단가·통화 = 외주계약 외주단가(그 업체·품번·공정, 적용시작일 ≤ 요청일 중 늦은 것).
   저장 = 품목 한 줄마다 erp_prods 한 문서(kind 본사발주 · vbDirect = 생산계획·작업지시 없이 501617 외주발주 직접 · rows 한 줄 = 그 업체 공정 · wh 납품창고 · duedate) · status 발주대기 + poWait — 뒤 흐름(발주확인~납품완료)은 구매와 같은 함수(vbPoK). */
function vbProdOrdItem(code){var t=purTrim,ok=function(d){return d&&d.status==='완료'&&!ylwGone(d);},c=t(code);
  var it=(data.items||[]).filter(function(x){return ok(x)&&t(x.code)===c;})[0]||(data.materials||[]).filter(function(x){return ok(x)&&t(x.code)===c;})[0]||{};
  var wcV=vbWcV(),vs=[],pm={},add=function(w,p){w=t(w);if(!w||/^T/.test(wcV[w]||w))return;if(vs.indexOf(w)<0)vs.push(w);if(t(p)||!pm[w])pm[w]=t(p)||pm[w]||'';};
  (data.itemwcs||[]).filter(ok).forEach(function(d){if(t(d.code)===c)add(d.wc,d.proc);});
  (data.contracts||[]).filter(ok).forEach(function(d){(d.rows||[]).forEach(function(r){if(r&&t(r.pcode)===c)add(d.vendor,r.proc);});});
  return {code:c,name:t(it.name)||c,spec:t(it.spec),unit:t(it.unit),vs:vs,pm:pm};}
function vbProdPrice(wc,code,proc,date){var t=purTrim,b=null;wc=t(wc);code=t(code);proc=t(proc);if(!wc||!code)return null;
  (data.contracts||[]).forEach(function(d){if(!d||d.status!=='완료'||ylwGone(d)||t(d.vendor)!==wc)return;(d.rows||[]).forEach(function(r){if(!r||t(r.pcode)!==code||(proc&&t(r.proc)!==proc)||isEmpty(r.price)||(date&&String(r.from||'')>date))return;if(!b||String(r.from||'')>String(b.from||''))b=r;});});
  return b;}
function vbWcV(){var t=purTrim,m={};(data.workcenters||[]).forEach(function(w){if(w&&w.status!=='오류'&&t(w.name))m[t(w.name)]=t(w.vendor)||t(w.name);});return m;}
/* v512 사장님 12-08 「발주대기 시 해당 품목의 소요자재의 생산처 재고량을 표기해줘 그러니 열의 순서는 품명이 있고 틀고정 소요자재명-현생산처 재고와 해당생산시 필요량 ....순으로 표기하여 입력할 수 있게 해줘」
   본사 생산 발주대기 목록(vbPurOrder('prod'))만 — 품명 뒤 세 칸: 소요자재명 · 현 생산처 재고 · 이번 생산 필요량. 한 품목 = 한 줄, 소요자재가 여럿이면 세 칸 안에 자재마다 한 줄씩(같은 높이로 나란히).
   소요자재 = 11 제품별공정별소요자재(erp_itemmats, 영림원 500299) 완료 · ylwGone 아님 · 그 품번 · 공정차수 큰 것 mats(ccode·cname·qn/qd) · 없으면 9 BOM(erp_boms 완료 pcode) rows.
   필요량 = 요청수량 × 소요량(qn/qd) — 수량·외주거래처 바꾸면 바로 다시 셈.
   생산처 재고 = 물류 창고별 재고조회(erp_stocks, 영림원 501179 「실재고」 · 0수량 조회 끔이라 줄 없음 = 0) 중 생산처 창고(2 창고등록 완료 창고 이름·거래처(cust)·위탁(consign) = 외주거래처 또는 그 워크센터 거래처) 합.
   재고 읽은 적 없음(실재고 문서 없음)·생산처 창고 못 찾음 = 「확인 안 됨」(짓지 않음). 재고 < 필요량 = 빨강(글자만). */
function vbMatsOf(code){var t=purTrim,ok=function(d){return d&&d.status==='완료'&&!ylwGone(d);},c=t(code),out=[],seen={};
  var put=function(x){var k=t(x&&x.ccode);if(!k||seen[k])return;seen[k]=1;var qn=Number(x.qn),qd=Number(x.qd);out.push({code:k,name:t(x.cname)||k,per:(isFinite(qn)&&qn>0?qn:1)/(isFinite(qd)&&qd>0?qd:1)});};
  var im=(data.itemmats||[]).filter(function(d){return ok(d)&&t(d.code)===c&&(d.mats||[]).length;}).sort(function(a,b){return String(b.rev||'').localeCompare(String(a.rev||''));})[0];
  if(im)im.mats.forEach(put);else{var bm=(data.boms||[]).filter(function(d){return ok(d)&&t(d.pcode)===c&&(d.rows||[]).length;}).sort(function(a,b){return String(b.pver||'').localeCompare(String(a.pver||''));})[0];if(bm)bm.rows.forEach(put);}
  return out;}
function vbStkOf(code,v){var t=purTrim;v=t(v);if(!v)return null;var ds=(STOCKS||[]).filter(function(x){return x&&x.basis==='실재고';});if(!ds.length)return null;
  var vv=[v,vbWcV()[v]||''].filter(Boolean),whs=(data.warehouses||[]).filter(function(w){return w&&w.status==='완료'&&!ylwGone(w)&&[t(w.name),t(w.cust),t(w.consign)].some(function(x){return x&&vv.indexOf(x)>=0;});}).map(function(w){return t(w.name);});
  if(!whs.length)return null;var n=0;ds.forEach(function(d){(d.rows||[]).forEach(function(r){if(t(r['품번'])===code&&whs.indexOf(t(r['창고']))>=0){var q=Number(String(r[STK_Q]==null?'':r[STK_Q]).replace(/,/g,''));if(isFinite(q))n+=q;}});});
  return Math.round(n*1e6)/1e6;}
/* v516 사장님 「재고표기시 단위까지 표기 합니다」 — 재고·필요량 뒤 = 그 자재 기준단위: 입력폼 4 품목등록·5 자재등록 완료 문서 unit → 없으면 영림원 창고별 재고조회(erp_stocks 실재고) 그 품번 줄 「단위」 · 둘 다 없으면 안 붙임(짓지 않음) */
function vbUnitOf(code){var t=purTrim,c=t(code),u='';(data.materials||[]).concat(data.items||[]).some(function(x){if(x&&x.status==='완료'&&!ylwGone(x)&&t(x.code)===c&&t(x.unit)){u=t(x.unit);return true;}return false;});
  if(!u)(STOCKS||[]).some(function(d){return (d&&d.basis==='실재고'?d.rows||[]:[]).some(function(r){if(t(r['품번'])===c&&t(r['단위'])){u=t(r['단위']);return true;}return false;});});return u;}
function vbMatCells(r){var ms=vbMatsOf(r.code),ln=function(){return ms.map(function(){return h('div',{});});},a=ms.map(function(m){return h('div',{title:m.code},m.name);}),b=ln(),c=ln();
  r.calc=function(){var q=Number(r.qty),hq=String(r.qty==null?'':r.qty).trim()!==''&&isFinite(q);ms.forEach(function(m,j){var s=vbStkOf(m.code,r.vendor),nd=hq?Math.round(q*m.per*1e6)/1e6:null;
    var u=vbUnitOf(m.code),f1=function(x,up){var y=Number((x*10).toFixed(6));return (up?Math.ceil(y):Math.trunc(y))/10;},sd=s==null?null:f1(s,false),ndd=nd==null?null:f1(nd,true);   /* v517 사장님 「필요량은 소수점 1자로 올림으로 표기합니다」 · v518 「생산처 재고는 소수점 1자리 버림으로 표기 합니다」 — 화면만(toFixed(6)로 부동소수 오차 걷음 · 정수는 .0 없이) · 빨강 = 화면에 보이는 버림 재고 < 올림 필요량 */
    b[j].textContent=sd==null?'확인 안 됨':String(sd)+(u?' '+u:'');c[j].textContent=ndd==null?'':String(ndd)+(u?' '+u:'');var low=sd!=null&&ndd!=null&&ndd>sd;b[j].style.color=low?'var(--red)':'';c[j].style.color=low?'var(--red)':'';});};
  r.calc();VB_MATR.push(r);return [h('td',{},a),h('td',{class:'n'},b),h('td',{class:'n'},c)];}
var VB_MATR=[];function vbStkRedo(){VB_MATR=VB_MATR.filter(function(r){return r.calc&&r.el&&r.el.qty&&r.el.qty.isConnected;});VB_MATR.forEach(function(r){r.calc();});}
var VB_FIT=null;function vbFitW(el){if(!el||!el.isConnected||el.type==='date')return;var cs=getComputedStyle(el),x=VB_FIT||(VB_FIT=document.createElement('canvas').getContext('2d'));x.font=cs.font;   /* v508 발주대기 목록 입력칸 넓이 = 든 글자(잘림 없음) */
  var sl=el.tagName==='SELECT',tx=sl?((el.options[el.selectedIndex]||{}).text||''):String(el.value||'');var td=el.parentNode;if(td&&td.tagName==='TD')td.style.minWidth=Math.ceil(Math.max(x.measureText(tx).width+(sl?24:22),sl?40:44)+8)+'px';}
/* v527 사장님 12-08 「조립 발주 부속중 공통 부속이 있다면 따로 발주되어야 합니다. 부속목록이 나타날때 공통부속은 공통부속칸을 나눠 따로 분리하여 보여주시고 발주를 따로 할 수 있게 해주세요.
   기본 선택된 제품명 옆에 발주수량을 입력하게 해여 해당 입력시 부속의 수량이 함께 적용되여 변동합니다. 이곳또한 제품명 여럿 선택이 가능해야 하며 이 대기 목록에서 발주처리가 되어여 합니다.
   제품명별 부속은 토글목록이 되게 해주세요. 제품명 검색칸에 공통부속 필터링 되어 보여지게 해주세요」
   vbPurOrder(mode,opt) — opt 안 넘기면 예전 그대로. 생산(P) 목록 칸 차례 = 품명 · 요청수량(제품명 옆) · 소요자재명…
   opt.asm = 줄마다 부속(hqParts, 입력폼 BOM 완료 반제품) 있으면 품명 앞 ▸/▾ 토글 → 아래 줄 = v524 바 목록(일반 부속 · 「공통부속」 따로), 수량 = 소요량 × 요청수량(소수 첫째 올림 · 단위)
   opt.on = 줄·수량·거래처 바뀔 때(공통부속 목록 맞춤) · opt.done = 발주 저장 뒤 · opt.title = 줄 있을 때 머리 글 · auto(L) = 공통부속 자동 줄 맞춤 · fix() = 자동 줄을 손 줄로 */
function vbPartBar(ps,qty){var t=purTrim,q=Number(qty),hq=String(qty==null?'':qty).trim()!==''&&isFinite(q),cs=[];
  var td=function(st,c){return h('td',{style:'padding:5px 8px;'+(st||'')},c);},lab=function(l,a){return td('',[h('span',{style:'color:#9ca3af'},l)].concat((a||[]).map(function(o,i){return h('span',{style:'color:#787774;font-weight:500'},(i?' · ':' ')+(o.이름||o.코드)+(o.규격?' · '+o.규격:''));})));};
  var val=function(p){if(p.소요량==null)return '';var n=hq?Math.ceil(Number((p.소요량*q*10).toFixed(6)))/10:p.소요량,u=hq?vbUnitOf(p.품번):'';return String(n)+(u?' '+u:'');};
  var tb=function(a){return h('table',{style:'width:auto;min-width:0;border-collapse:collapse;white-space:nowrap;font-size:11px'},h('tbody',{},a.map(function(p){var c=h('span',{style:'display:inline-block;padding:0 4px;border-radius:4px;text-align:center;font-weight:900;color:#2563eb;background:#eff6ff;min-width:2.5rem'},val(p));cs.push([c,p]);
    return h('tr',{style:'border-bottom:1px solid #f1f1ef'},td('font-weight:700;color:#37352f',p.부속명),td('font-weight:500;color:#787774',p.규격||''),lab('원장',p.원장),lab('엣지필름',p.엣지필름),td('text-align:right',c));})));};
  var hd=function(s){return h('div',{style:'font-size:10px;font-weight:700;color:#787774;padding:4px 4px 2px'},s);};
  var g=ps.filter(function(p){return !p.공통;}),c=ps.filter(function(p){return p.공통;});
  var el=h('div',{},hd('기본 발주 부속'),g.length?tb(g):h('div',{style:'color:#9ca3af;font-size:11px;padding:2px 8px'},'없음'),c.length?[hd(HQ_COMMON),tb(c)]:null);
  return {el:el,upd:function(x){q=Number(x);hq=String(x==null?'':x).trim()!==''&&isFinite(q);cs.forEach(function(a){a[0].textContent=val(a[1]);});}};}
function vbPurOrder(mode,opt){opt=opt||{};var t=purTrim,P=mode==='prod',s=P?BYKEY.prods:BYKEY.purchases,O={rows:[],busy:false},box=h('div',{class:'vbord yg'});
  var dateI=h('input',{type:'date',value:conToday()}),btn=h('button',{type:'button',class:'btn primary'},'발주하기');   /* v443 사장님 「구매 입력. 발주하기 버튼 만들어 주세요」 — 옛 「발주」는 필수 칸이 다 찰 때까지 회색(disabled)이라 못 누르는 단추로 보임 → 늘 누름 · 빈 칸이면 저장 않고 그 칸 빨강 + 첫 칸으로 */
  var curs=uniq(PUR_CURS.concat(IMP_CURS)),sel=function(opts,v){var e=h('select',{},h('option',{value:''},''),opts.map(function(o){return h('option',{value:o},o);}));if(v&&opts.indexOf(v)<0)e.append(h('option',{value:v},v));e.value=v||'';return e;};
  var fill=function(r){if(P){var q=vbProdPrice(r.vendor,r.code,(r.pm||{})[r.vendor],dateI.value);if(!q)return;if(t(q.cur))r.cur=t(q.cur);if(!isEmpty(q.price))r.price=String(q.price);return;}var p=purPriceOf(r.vendor,r.code,dateI.value);if(!p)return;['io','cur'].forEach(function(k){if(t(p[k]))r[k]=t(p[k]);});if(!isEmpty(p.price))r.price=String(p.price);};
  /* v496 구매+가공품(r.mix) = 옛 묶음 발주(v365 mixOrdForm)대로 구매발주 두 줄: 가공(이 줄) + 원장(원장 자재번호 · 매입처·단가 = 그 원장 완료 구매단가 mixPurOf · 수량·납기요청일·납품창고 = 이 줄과 같음, 1:1) · 같은 납품창고 문서에 같은 원장·매입처 줄이 있으면 수량 더함 */
  var won=function(r){if(!r.mix)return null;var c=t((r.mix.r['원장']||{})['자재번호']),p=c&&mixPurOf(c),vn=p&&t(p.vendor);if(!vn)return null;var q=purPriceOf(vn,c,dateI.value)||p;
    return {ccode:c,vendor:vn,io:t(q.io)||'내수',cur:t(q.cur)||'KRW',price:isEmpty(q.price)?'':String(q.price)};};
  var errs=function(r){var e={},q=purQtyErr('요청수량')(r.qty);
    if(r.mix&&!won(r))e.vendor='원장 구매단가 등록완료 아님';
    if(P&&r.vendor&&!t((r.pm||{})[r.vendor]))e.vendor='공정 확인 안 됨';
    if(isEmpty(r.qty))e.qty='필수 항목입니다.';else if(q)e.qty=q;
    if(!r.duedate)e.duedate='필수 항목입니다.';if(!r.wh)e.wh='필수 항목입니다.';if(!r.vendor)e.vendor='필수 항목입니다.';
    if(isEmpty(r.price))e.price='필수 항목입니다.';else{var pe=impPosErr('단가')(r.price);if(pe)e.price=pe;}
    var re=rateErr(dateI.value,r.cur);if(re)e.cur=re;return e;};
  var docs=function(){if(P)return O.rows.map(function(r){var pr=t((r.pm||{})[r.vendor]);   /* v498 품목 한 줄 = 외주발주 한 문서 */
      return {wh:r.wh,rows:[r],v:{kind:'본사발주',vbDirect:true,reqdate:dateI.value,itemNo:r.code,itemName:r.name,qty:r.qty,dueDate:r.duedate,
        rows:[{itemNo:r.code,itemName:r.name,qty:r.qty,seq:'',proc:pr,wc:r.vendor,wh:r.wh,duedate:r.duedate,cur:r.cur,price:r.price,last:true}]}};});
    var g={},ord=[];O.rows.forEach(function(r){if(!g[r.wh]){g[r.wh]=[];ord.push(r.wh);}g[r.wh].push(r);});   /* 창고(납품처)별 한 문서 */
    return ord.map(function(w){var rs=[],wn=[],put=function(x,gen){var y=rs.filter(function(z){return z.ccode===x.ccode&&z.vendor===x.vendor&&(gen||wn.indexOf(z)>=0);})[0];
        if(!y){rs.push(x);if(gen)wn.push(x);return;}if(gen&&wn.indexOf(y)<0)wn.push(y);y.qty=String(Math.round((Number(y.qty)+Number(x.qty))*100)/100);if(x.duedate&&(!y.duedate||x.duedate<y.duedate))y.duedate=x.duedate;};
      g[w].forEach(function(r){put({ccode:r.code,qty:r.qty,duedate:r.duedate,wh:r.wh,vendor:r.vendor,io:r.io,cur:r.cur,price:r.price},false);var o=won(r);if(o)put(Object.assign({qty:r.qty,duedate:r.duedate,wh:r.wh},o),true);});
      return {wh:w,rows:g[w],v:{reqdate:dateI.value,rows:rs}};});};
  var mark=function(){   /* 칸 빨강·까닭·발주 단추만 — 표는 다시 그리지 않음(치는 칸 유지) */
    var bad=!dateI.value||!O.rows.length,de=new Map();dateI.classList.toggle('bad',!dateI.value);dateI.title=dateI.value?'':'필수 항목입니다.';
    var es=O.rows.map(errs);if(es.some(function(e){return Object.keys(e).length;}))bad=true;
    else if(dateI.value&&!P)docs().forEach(function(d){var m=purchCheck(d.v)||purchSaveCheck(d.v,null);if(m){bad=true;d.rows.forEach(function(r){de.set(r,m);});}});
    O.rows.forEach(function(r,i){Object.keys(r.td||{}).forEach(function(k){var x=es[i][k]||(k==='wh'&&de.get(r))||'';r.td[k].classList.toggle('bad',!!x);r.td[k].title=x;});});
    O.bad=bad;btn.disabled=O.busy||!O.rows.length;};
  var draw=function(){
    /* v440 사장님 「화면 구성이 시안성이 좋지 않아요 구메하려는 품목이 정확히 보영야 하고 입력칸도 잘리면 안되요」 — 표 → 품목마다 카드: 위 = 품번·품명·규격·단위(잘림 없이 줄바꿈) · 아래 = 입력칸(칸마다 제 이름 머리 · 상자 넓이에 맞춰 줄바꿈 · 가로 밀기 없음) */
    /* v502 사장님 12-08 「발주하기 구조를 변경합니다. 제품선택 되면 수량 납기일 납품창고 외주거래처..등등을 입력 할 수 있는 발주대기 목록으로 이동합니다. 이렇게 여러건의 제품을 선택하여 대기 목록에서 입력내용을 수정하고 기목록안에 하나의 발주하기 버튼으로 일괄 발주하도록 해주세요.」
       v440 품목 카드 → 발주대기 목록 표(.yg 영림원 꼴 표 · .tw 안에서만 가로 밀기 · 칸넓이.js · 드롭끝.js): 고를 때마다 한 줄 · 줄마다 입력칸 그대로 고침 · × = 줄 빼기 · 「발주하기」 하나 = 목록 전부 일괄(문서 묶음은 docs() 그대로: 구매 = 납품창고별 한 문서(발주관리 카드는 문서·거래처별) · 생산 = 줄마다 외주발주 한 문서) · 빈 칸 = 빨간 테(td.bad) */
    var hd=P?['품명','요청수량','소요자재명','재고','필요량','규격','단위','납기요청일','납품창고','외주거래처','통화','단가','']   /* v527 생산 = 요청수량을 품명 옆 */
      :['품명','규격','단위','요청수량','납기요청일','납품창고','구매거래처','내외자구분','통화','단가',''];
    var list=h('div',{class:'tw'},h('table',{},h('thead',{},h('tr',{},hd.map(function(s){return h('th',{},s);}))),
      h('tbody',{},[].concat.apply([],O.rows.map(function(r,i){var m=purPlate(r.code)||{unit:r.unit};r.td={};r.el={};
      var fd=function(k,el,typing){r.el[k]=el;el.addEventListener(typing?'input':'change',function(){r[k]=el.value;
          if(k==='vendor'){fill(r);['io','cur','price'].forEach(function(j){if(r.el[j])r.el[j].value=r[j];});}if(r.calc&&(k==='qty'||k==='vendor'))r.calc();if(k==='qty'&&r.pb)r.pb.upd(r.qty);if(k==='qty'&&r.auto)r.own=true;mark();if(opt.on)opt.on();});
        el.addEventListener(typing?'input':'change',function(){Object.keys(r.el).forEach(function(j){vbFitW(r.el[j]);});});var c=h('td',{},el);r.td[k]=c;return c;};
      var mt=P?vbMatCells(r):[],qc=fd('qty',h('input',{type:'number',step:'any',min:'0',value:r.qty}),1),ps=r.parts||[];
      var tg=ps.length?h('button',{type:'button',class:'btn small',on:{click:function(){r.open=!r.open;draw();}}},r.open?'▾':'▸'):null;   /* v527 제품명별 부속 토글 */
      r.pb=ps.length&&r.open?vbPartBar(ps,r.qty):null;
      var tr=h('tr',{},h('td',{class:'vbnm',title:r.code},tg,r.name,hqvChip(r.code)),P?qc:null,mt,   /* v509 사장님 「품번은 보일필요없어 품명만 보이면 되고」 — 화면에서만 뺌(저장은 r.code 그대로) */
        h('td',{},r.spec),h('td',{},t(m.unit)),
          P?null:qc,
          fd('duedate',h('input',{type:'date',value:r.duedate})),
          fd('wh',sel(PUR_WHS,r.wh)),   /* v476 납품창고(저장 칸 wh) */
          fd('vendor',sel(r.vs,r.vendor)),
          P?null:fd('io',sel(PUR_IOS,r.io)),
          fd('cur',sel(curs,r.cur)),
          fd('price',h('input',{type:'number',step:'any',min:'0',value:r.price}),1),
          h('td',{},h('button',{type:'button',class:'btn small',title:'줄 삭제',disabled:O.busy,on:{click:function(){O.rows.splice(i,1);draw();}}},'×')));
      return r.pb?[tr,h('tr',{},h('td',{colspan:String(hd.length),style:'padding:0 3px 4px'},r.pb.el))]:[tr];})))));
    box.replaceChildren(O.rows.length&&opt.title?h('h3',{class:'asmsub'},opt.title):'',O.rows.length?h('div',{class:'yghead'},h('label',{},'요청일',dateI),h('div',{style:'align-self:flex-end'},btn)):'',O.rows.length?list:'');
    box.querySelectorAll('.tw td input,.tw td select').forEach(vbFitW);mark();if(opt.on)opt.on();};
  dateI.addEventListener('change',function(){O.rows.forEach(fill);draw();});
  btn.addEventListener('click',function(){if(O.busy||btn.disabled)return;mark();if(O.bad){var f=box.querySelector('td.bad input,td.bad select')||(dateI.classList.contains('bad')?dateI:null);if(f){f.scrollIntoView({block:'center'});f.focus();}return;}if(!db){flash('저장소에 연결되지 않아 저장할 수 없습니다.',true);return;}
    var ds=docs(),stop=function(m){var e=new Error(m);e.vb=1;throw e;};O.busy=true;draw();
    freshCheck().then(function(old){if(old)stop(old);
      return ds.reduce(function(p,d){return p.then(function(){var m=P?'':purchCheck(d.v)||purchSaveCheck(d.v,null);if(m)stop(m);
        return stepAdd(s,Object.assign(normVals(s,d.v),{poWait:true}),'발주대기').then(function(x){dataPut(s.key,x.doc,{id:x.id});d.done=true;});   /* v460 발주대기 = 받은 업체 「발주확인」 전(입력 작업자는 대기만 집음) */});},Promise.resolve());})
    .then(function(){O.busy=false;O.rows=[];if(opt.done)opt.done();draw();flash('발주 '+ds.length+'건 발주대기');},
      function(e){O.busy=false;O.rows=O.rows.filter(function(r){return !ds.some(function(d){return d.done&&d.rows.indexOf(r)>=0;});});draw();flash(e&&e.vb?e.message:errText(e),true);});});
  draw();box._docs=function(){return docs().map(function(d){return d.v;});};   /* 콘솔 확인용(화면 없음) */
  var mk=function(x){var r={code:x.code,name:x.name,spec:x.spec,unit:x.unit||'',pm:x.pm||null,vs:x.vs.slice(),mix:x.mix||null,vendor:x.pre&&x.vs.indexOf(x.pre)>=0?x.pre:x.vs.length===1?x.vs[0]:'',qty:'',duedate:'',wh:'',io:'',cur:'',price:''};
    if(opt.asm)r.parts=hqParts({ingCode:x.code,code:x.name});fill(r);return r;};
  return {box:box,rows:function(){return O.rows;},add:function(x){O.rows.push(mk(x));draw();},
    auto:function(L){if(O.busy)return;var sig=function(){return JSON.stringify(O.rows.map(function(r){return [r.code,!!r.auto,r.qty,r.wh];}));},b0=sig(),keep=[];   /* v527 공통부속 자동 줄: L=[{x:품목,qty,wh}] · 손으로 고친 수량(own)은 그대로 */
      L.forEach(function(a){var r=O.rows.filter(function(z){return z.auto&&z.code===a.x.code;})[0];if(!r){r=mk(a.x);r.auto=true;O.rows.push(r);}if(!r.own)r.qty=a.qty;if(!r.wh&&a.wh)r.wh=a.wh;keep.push(r);});
      O.rows=O.rows.filter(function(z){return !z.auto||keep.indexOf(z)>=0;});if(sig()!==b0)draw();},
    fix:function(){O.rows.forEach(function(r){r.auto=false;});}};}
function vbPurPanel(v){var P={pick:null,fw:null,ready:false},list=vbPurList(v),pk=h('div',{class:'vbpurpick'}),ord=vbPurOrder();   /* v530 거래처 구매 박스도 본사와 같은 발주대기 목록 */   /* v437 본사 = 발주 목록 */
  var row=function(){var k=P.pick;if(!k)return null;var c0=String(k.ingCode||'').trim(),x=list.filter(function(y){return y.code===c0;})[0]||{code:c0,name:String(k.code||''),spec:'',src:''},c=hqvSt(x.code);
    return h('div',{class:'tw'},h('table',{},h('thead',{},h('tr',{},['품번','품명','규격',v===PDM_HQ?'구매거래처':'근거'].map(function(s){return h('th',{},s);}))),
      h('tbody',{},h('tr',{},h('td',{},x.code),h('td',{title:c?null:'입력폼 품목 없음'},x.name,hqvChip(x.code)),h('td',{},x.spec),h('td',{},x.src)))));};
  var fr=h('iframe',{class:'psframe',title:v+' 구매자재 검색',src:'../shared/'+encodeURIComponent('발주상품고르기')+'.html?v=527'});   /* v441 폰 고르기 창 */   /* v430 쓰임 마우스 글 · v431 쓰임 칸 · v432 겹침 고침 · v433 긴 줄 줄바꿈 — 공용 html 캐시 */
  var push=function(){var w=fr.contentWindow;if(!P.ready||!w||!w.발주상품고르기보기||P.fw===w)return;P.fw=w;list=vbPurList(v);
    var fd=hqvData(v,list),nm={},use=vbPurUse();list.forEach(function(x){nm[x.name]=(nm[x.name]||0)+1;});
    w.발주상품고르기보기.고르면(function(k){P.pick=k||null;if(ord){if(k){var c0=String(k.ingCode||'').trim(),x=list.filter(function(y){return y.code===c0;})[0];if(x)ord.add(v!==PDM_HQ&&x.vs.indexOf(v)>=0?Object.assign({},x,{pre:v}):x);}return;}pk.replaceChildren(row()||'');});   /* v437 본사 = 고를 때마다 발주 목록에 한 줄 */
    w.발주상품고르기보기.열기(fd,v,Object.assign(hqOpt(false,null),{ing목록:list.map(function(x){var c=hqvSt(x.code);return {v:'',t:nm[x.name]>1?x.name+' '+x.code:x.name,code:x.code,st:c?c[0]:'',tip:c?c[1]:'',업:x.vs.slice(),쓰임:use[x.code]||[]};})}));   /* v429 구매처 체크 = 제품목록 드롭 맨 위(공정 박스 조립업체 체크 v428 과 같은 업줄 · 업 = 구매단가등록 완료 거래처) */
    try{var pc=w.document.getElementById('product-name-container');if(pc)pc.style.display='none';}catch(e){}};
  fr.addEventListener('load',function(){P.ready=true;push();});
  return h('div',{class:'vbpur'},ord?[fr,ord.box]:[pk,fr]);}   /* v509 사장님 「제품검색칸은 항상 상단에 제품선택되더라고 대기목록위에 고정」 — 본사 = 검색칸 위 · 발주대기 목록 아래 */
window.vbPurPanel=vbPurPanel;   /* v421 묶음(IIFE) 밖·콘솔에서도 부름 */
/* v423 사장님 12-03 「생산박스에는 해당거래처의 등록완료된 제품 또는 구매+가공품이 나타납니다」 · 가공업체 「등록완료된 관련품목을 가공단위의 박스를 만들어 보여주세요」
   · 「다른곳의 단서로 언제든 구분할 수 있다면 자료를 중복으로 품고 있을필요는 없습니다」 · 「품목을 보여줄때는 현재 본사 생산품 검색 방식이 적용되어야 합니다」
   vbProdPanel(v) = 거래처 박스 「생산 박스」 안 내용(DOM 하나). 저장 없음 — 입력폼 자료로 그릴 때마다 셈. 박스 뼈대(종류 판정·배치)는 부르는 쪽.
   본사(PDM_HQ) = 조립발주 박스 안 그대로(링크 단추 · 단품 hqItemTable · 들어온 발주).
   거래처 = vbProdItems: 그 거래처의 등록완료 품목
     제품 = 12 제품별공정별워크센터(erp_itemwcs wc → 워크센터등록 거래처) · 13 외주계약(erp_contracts vendor · rows pcode·proc) 문서 status 완료(영림원에서 지운 것 뺌)
            + 그 품번 4 품목등록(없으면 5 자재등록) 문서 완료.
     구매+가공품 = 구매+가공품목 줄(mixRowsOf — 가공 줄 구매거래처) 자재등록 자재번호의 5 자재등록 문서 완료.
   가공업체·조립가공업체(pdmKind proc·both) = 공정(pdmProcs 이름, T 뺌)마다 박스 + 구매+가공품이 있으면 「구매+가공품목」 박스 · 그 밖 = 박스 없이 검색칸 하나.
   검색칸 = 조립발주와 같은 공용 shared/발주상품고르기 iframe(상품검색 · 제품목록 · 대중소분류검색, 처음 ing, 처음 0줄) · 목록 상태 칩(hqvSt) · 부속카드 = hqParts(입력폼 BOM). */
function vbProdItems(v){var t=purTrim,ok=function(d){return d&&d.status==='완료'&&!ylwGone(d);},out=[],at={},sq={},hq=v===PDM_HQ,me=function(n){n=t(n);return hq?!!n&&!/^T/.test(n):n===v;};   /* v526 본사 = 모든 외주 거래처(T 시험 거래처 뺌) · sq = 공정 순서(pdmProcs 와 같은 seq·pseq) */
  var nm=function(p){p=t(p);return p.length>1&&p.charAt(0)==='T'?p.slice(1):p;};
  var add=function(c,p,src){c=t(c);if(!c)return;var d=hqvDoc(c).filter(ok)[0];if(!d)return;
    var x=at[c]||(at[c]={code:c,name:t(d.name)||c,spec:t(d.spec),procs:[],srcs:[]});if(out.indexOf(x)<0)out.push(x);if(p&&x.procs.indexOf(p)<0)x.procs.push(p);if(x.srcs.indexOf(src)<0)x.srcs.push(src);
    var q=parseFloat(arguments[3]);if(p){if(!(p in sq))sq[p]=isNaN(q)?Infinity:q;else if(!isNaN(q)&&q<sq[p])sq[p]=q;}};
  var wcV={};(data.workcenters||[]).filter(hqvOk).forEach(function(w){if(t(w.name))wcV[t(w.name)]=t(w.vendor)||t(w.name);});
  (data.itemwcs||[]).filter(ok).forEach(function(d){var w=t(d.wc);if(w&&me(wcV[w]||w))add(d.code,nm(d.proc),'제품별공정별워크센터',d.seq);});
  (data.contracts||[]).filter(ok).forEach(function(d){if(me(d.vendor))(d.rows||[]).forEach(function(r){if(r)add(r.pcode,nm(r.proc),'외주계약등록',r.pseq);});});
  if(!hq)mixRowsOf(v).forEach(function(x){add(((x.r||{})['자재등록']||{})['자재번호'],'',MIX_SRC);});   /* 본사 구매+가공품 = 구매 박스(v496) */
  out.seq=sq;return out.sort(function(a,b){return a.name.localeCompare(b.name,'ko')||a.code.localeCompare(b.code);});}
/* v426 사장님 12-03 「현재 검색되는 가공 목록의 최종 조립업체를 체크하여 해당 재공품 목록이 필터링되어 나타나면 됩니다」
   공정 박스 검색칸 위 = 그 박스 재공품들의 최종 조립업체 체크 칸 · 체크한 조립업체의 재공품만 제품목록(ing목록) 드롭에 남김 · 하나도 체크 안 함 = 전부.
   최종 조립업체 = 입력폼 완료 자료만(status 완료 · ylwGone 아님): 재공품 품번에서 9 BOM(erp_boms 하위 rows.ccode → 모품목 pcode)을 위로 올라가며
   처음 만나는 「조립」 공정(T조립 포함) 품목의 거래처 — 12 제품별공정별워크센터(itemwcs wc → 워크센터등록 거래처) · 13 외주계약(contracts vendor · rows pcode·proc).
   자기 자신이 조립 품목이면 자기 거래처. 못 찾으면 「확인 안 됨」(지어내지 않음). 공용 shared/발주상품고르기 는 안 고침(열기 opt.ing목록 · 보기.ing목록 그대로 씀). */
var VB_NOASM='확인 안 됨';
function vbAsmIx(){var t=purTrim,ok=function(d){return d&&d.status==='완료'&&!ylwGone(d);},isA=function(p){return /^T?조립$/.test(t(p));},up={},asm={};
  var addA=function(c,vn){c=t(c);vn=t(vn);if(!c||!vn)return;var a=asm[c]||(asm[c]=[]);if(a.indexOf(vn)<0)a.push(vn);};
  /* v427 사장님 「창고그룹이 본사인 워크센터는 - 본사로 통일해 주세요」 — 워크센터의 현장창고(whSite, 빈칸이면 워크센터와 같은 이름 창고)가 2 창고등록 창고그룹 「본사」(완료·오류 아님·ylwGone 아님 → pdmHqWhs 와 같은 근거) 이면 체크 칸 이름 = 본사(PDM_HQ) */
  var whG={};(data.warehouses||[]).filter(hqvOk).forEach(function(w){if(t(w.name))whG[t(w.name)]=t(w.group);});
  var wcV={};(data.workcenters||[]).filter(hqvOk).forEach(function(w){var n=t(w.name);if(n)wcV[n]=whG[t(w.whSite)||n]==='본사'?PDM_HQ:(t(w.vendor)||n);});
  (data.itemwcs||[]).filter(ok).forEach(function(d){var w=t(d.wc);if(w&&isA(d.proc))addA(d.code,wcV[w]||(whG[w]==='본사'?PDM_HQ:w));});
  (data.contracts||[]).filter(ok).forEach(function(d){(d.rows||[]).forEach(function(r){if(r&&isA(r.proc))addA(r.pcode,d.vendor);});});
  (data.boms||[]).filter(ok).forEach(function(d){var pc=t(d.pcode);if(pc)(d.rows||[]).forEach(function(r){var c=t(r&&r.ccode);if(c&&c!==pc){var a=up[c]||(up[c]=[]);if(a.indexOf(pc)<0)a.push(pc);}});});
  return {up:up,asm:asm};}
function vbAsmOf(ix,code){var out=[],seen={},q=[purTrim(code)];
  while(q.length){var c=q.shift();if(!c||seen[c])continue;seen[c]=1;
    if(ix.asm[c]){ix.asm[c].forEach(function(vn){if(out.indexOf(vn)<0)out.push(vn);});continue;}
    (ix.up[c]||[]).forEach(function(p){q.push(p);});}
  return out.length?out.sort(function(a,b){return a.localeCompare(b,'ko');}):[VB_NOASM];}
function vbProdSearch(v,list,ix,onPick,cmn){   /* v530 cmn = 조립 박스: 제품목록 드롭 맨 위 「공통부속」 체크(본사 조립 hqIngList 와 같은 줄) */   /* v526 onPick(품번) 있으면 고른 것 = 발주대기 목록으로(본사) */
   /* 검색칸 하나(이 목록만) — 상태는 이 칸 안에만 · v426 ix 있으면(공정 박스) 최종 조립업체 체크 칸 */
  var S={ready:false,fw:null},pk=h('div',{class:'hqvpick'}),rows=hqvData(v,list),cnt={};list.forEach(function(x){cnt[x.name]=(cnt[x.name]||0)+1;});
  if(ix)list.forEach(function(x){x.asm=vbAsmOf(ix,x.code);});   /* v426 최종 조립업체 · v428 체크 줄 = 공용 검색칸 제품목록 드롭 맨 위(줄마다 업 = 조립업체) */
  var ing=function(){var cm=cmn?hqCommon():[],cv=cm.length?hqCommonIx():null;
    return list.map(function(x){var c=hqvSt(x.code),o={v:'',t:cnt[x.name]>1?x.name+' '+x.code:x.name,code:x.code,st:c?c[0]:'',tip:c?c[1]:''};if(ix)o.업=x.asm;else if(cm.length)o.업=[];return o;})
      .concat(cm.map(function(x){var c=hqSt(x.code);return {v:'',t:x.name,code:x.code,st:c?c[0]:'',tip:c?c[1]:'',업:[HQ_COMMON],업만:true,업2:hqCommonVs(x.code,cv)};}));};
  var row=function(k){if(!k)return null;var c0=purTrim(k.ingCode),x=list.filter(function(y){return y.code===c0;})[0]||{code:c0,name:String(k.code||''),spec:'',procs:[],srcs:[]};
    return h('div',{class:'tw'},h('table',{},h('thead',{},h('tr',{},['품번','품명','규격','근거'].map(function(n){return h('th',{},n);}))),
      h('tbody',{},h('tr',{},h('td',{},x.code),h('td',{title:hqvSt(x.code)?null:'입력폼 품목 없음'},x.name,hqvChip(x.code)),h('td',{},x.spec),h('td',{},x.srcs.join(' · '))))));};
  var fr=h('iframe',{class:'psframe',title:v+' 생산 품목 검색',src:'../shared/'+encodeURIComponent('발주상품고르기')+'.html?v=527'});
  var push=function(){var w=fr.contentWindow;if(!S.ready||!w||!w.발주상품고르기보기||S.fw===w)return;S.fw=w;
    w.발주상품고르기보기.고르면(function(k){if(onPick){var c0=purTrim(k&&k.ingCode);if(c0)onPick(c0);return;}pk.replaceChildren(row(k)||'');});
    w.발주상품고르기보기.열기(rows,v,Object.assign(hqOpt(false,null),{ing목록:ing(),부속:hqParts,바:true}));};   /* v524 거래처 생산 박스도 부속 바 목록 */
  fr.addEventListener('load',function(){S.ready=true;S.fw=null;push();});   /* 옮겨져 다시 읽혀도 다시 넘김 */
  return h('div',{class:'vbpsrch'},pk,fr);}
/* v526 사장님 12-08 「생산- 가공별 박스를 따로 보여주고 - 해당박스클릭시 해당 품목선택만 할 수 있어야 합니다.」
   생산 박스 안 = 가공(공정)별 정사각 박스(vbTile · 겉 = 품목 수, 종류 박스 v425 꼴) · 누르면 그 박스만 펼침(vbOpen, 머리 누르면 박스 목록으로) = 그 공정 품목만 검색(vbProdSearch).
   공정 = v423 그대로(완료 제품별공정별워크센터·외주계약 공정, 이름 = pdmProcs 규칙 맨 앞 T 만 뺌 · 구매+가공품 = 「구매+가공품목」) · 순서 = 조립 먼저, 나머지 공정순서.
   본사 = 「조립」 박스 = 예전 본사 생산 그대로(조립발주 단품·공통부속·발주대기·들어온 발주) + 모든 외주 거래처의 다른 공정 박스 — 고르면 같은 발주대기 목록(HQ_ORD, vbProdOrdItem 그대로).
   거래처 = 공정 박스마다 v426 조립업체 체크 그대로(가공업체·조립가공업체만) · 발주 단추 없음(예전 그대로). 고른 박스 = VB_PRC[거래처](종류 박스 「생산」을 누르면 비움). */
var VB_PRC={};
function vbProdPanel(v){v=purTrim(v);var hq=v===PDM_HQ,k=hq?'both':pdmKind(v),L=vbProdItems(v),g={},ord=hq?['조립']:(k==='proc'||k==='both'?pdmProcs(v):[]),ix=hq||k==='proc'||k==='both'?vbAsmIx():null,wrap=h('div',{class:'vbprod'});
  if(hq){HQ_FW=null;HQ_PICK=null;}if(!(HQ_ORD&&HQ_CMN)){   /* v530 거래처 박스도 같은 두 목록 */HQ_ORD=null;HQ_CMN=vbPurOrder('prod',{title:HQ_COMMON,done:function(){if(HQ_ORD)HQ_ORD.rows().forEach(function(r){r.cmnDone=true;});}});
    HQ_ORD=vbPurOrder('prod',{asm:true,on:hqCmnSync,done:function(){if(HQ_CMN)HQ_CMN.fix();}});}   /* v527 제품(조립) 목록 + 공통부속 목록 · v528 자료가 바뀌어 다시 그려도 같은 두 목록(한 번 만들면 그대로 — 제품 발주 저장 뒤 공통부속 목록이 비던 것) */   /* v498 고른 품목 = 발주 목록(구매와 같음) — 박스를 바꿔도 같은 목록 */
  L.forEach(function(x){(x.procs.length?x.procs:[MIX_SRC]).forEach(function(p){if(hq&&p==='조립')return;(g[p]||(g[p]=[])).push(x);if(ord.indexOf(p)<0)ord.push(p);});});
  if(hq){var sq=L.seq||{},o0=ord.slice(1);ord=['조립'].concat(o0.sort(function(a,b){return ((sq[a]==null?Infinity:sq[a])-(sq[b]==null?Infinity:sq[b]))||o0.indexOf(a)-o0.indexOf(b);}));}
  var n=function(p){return hq&&p==='조립'?(HQ_ITEMS==null?'…':String(HQ_ITEMS.length)):String((g[p]||[]).length);};
  var inner=function(p){if(hq&&p==='조립'){HQ_FR=null;HQ_FW=null;   /* 조립발주 박스 안 그대로 */
      return [pdmLinkBar(PDM_HQ),h('h3',{class:'asmsub'},'단품',h('span',{},HQ_ITEMS==null?'':HQ_ITEMS.length+'건')),hqItemTable(),HQ_ORD.box,HQ_CMN.box,h('h3',{class:'asmsub'},PDM_ASM_STG),h('div',{class:'hqpolist'},pdmPoList(PDM_HQ))];}
    /* v530 사장님 「거래처박스에도 넣어야죠 모든 박스는 하나의 박스여야 합니다 상황별로 박스가 다르면 안됩니다」 — 거래처 생산 박스 = 본사와 같은 화면:
       조립 박스 = 링크 · 단품 N건 · 검색(공통부속 체크) · 제품 발주대기 · 공통부속 발주대기 · 들어온 발주 / 다른 공정 박스 = 검색 · 같은 두 목록. 다른 것은 자료 범위(그 거래처 품목)만. */
    var a=g[p]||[],pick=function(c){hqAdd(c,v);};
    if(p==='조립')return [pdmLinkBar(v),h('h3',{class:'asmsub'},'단품',h('span',{},a.length+'건')),a.length?vbProdSearch(v,a,null,pick,true):pdmTodoNone(),HQ_ORD.box,HQ_CMN.box,h('h3',{class:'asmsub'},PDM_ASM_STG),h('div',{class:'hqpolist'},pdmPoList(v))];
    if(!a.length)return pdmTodoNone();
    return [vbProdSearch(v,a,ix,pick),HQ_ORD.box,HQ_CMN.box];};
  var show=function(){var p=VB_PRC[v];if(p&&ord.indexOf(p)<0)p=VB_PRC[v]=null;
    if(!p){wrap.replaceChildren(ord.length?h('div',{class:'asmgrid asmvg'},ord.map(function(q){return vbTile(q,{lab:false,go:function(){VB_PRC[v]=q;show();},body:h('span',{class:'asmn2'},n(q))});})):pdmTodoNone());return;}
    wrap.replaceChildren(vbOpen(p,{lab:false,body:h('span',{class:'asmn2'},n(p)),go:function(){VB_PRC[v]=null;show();}},inner(p)));};
  show();return wrap;}
window.vbProdPanel=vbProdPanel;   /* 뼈대(다른 화면 코드)에서도 부를 수 있게 */
/* v236 조립처 발주링크(11-15) — 사장님 「조립업체링크로 들어온 발주가 입력폼 모든 발주의 시작 입니다.」
   조립업체(pdmKind asm·both, 등록 자료가 바뀌면 저절로 따라감)마다 링크 하나 = 조립처발주.html#<열쇠 32자>.
   열쇠 문서 erp_asmlink/<열쇠> = {vendor, items, at} — 폼이 「링크 복사」·「공유」를 누를 때 없으면 만들고, 이 화면이 열려 있으면 제품 목록(items)을 등록 자료에 맞춤.
   제품 = 그 업체가 T조립을 맡은 제품(제품별공정별워크센터등록 itemwcs · 외주계약등록 contracts), 이름·규격은 품목등록(items).
   들어온 발주 = erp_asmlink/<열쇠>/po/* (링크가 만듦) → 업체 박스 안 「들어온 발주」 박스(= 주간생산계획 단계). 가공·구매 발주 자동 생성·영림원 등록·납품확인 연결은 아직 없음.
   이 화면이 열려 있을 때만 읽는다(떠나면 끊음). */
var PDM_ASM_STG='들어온 발주',PDM_LINKS=null,PDM_PO={},PDM_POU={},PDM_LU=null,PDM_ITEMSET={};
function pdmIsAsm(v){var k=pdmKind(v);return k==='asm'||k==='both';}
function pdmItems(v){
  if(v===PDM_HQ)return (HQ_ITEMS||[]).map(function(x){return {code:x.code,name:x.name,spec:''};});   /* v403 본사 = 업체별 단품명 본사 단품 */
  var ok=function(d){return d&&d.status!=='오류'&&!ylwGone(d);},t=function(x){return String(x==null?'':x).trim();};
  var wcV={};(data.workcenters||[]).filter(ok).forEach(function(w){if(t(w.name))wcV[t(w.name)]=t(w.vendor)||t(w.name);});
  var me=function(n){n=t(n);return !!n&&(wcV[n]||n)===v;};
  var it={};(data.items||[]).filter(ok).forEach(function(d){if(t(d.code)&&!it[t(d.code)])it[t(d.code)]=d;});
  var out=[],seen={},add=function(code,name,spec){code=t(code);if(!code||seen[code])return;seen[code]=1;var d=it[code];out.push({code:code,name:t(d&&d.name)||t(name)||code,spec:t(d&&d.spec)||t(spec)});};
  (data.itemwcs||[]).filter(ok).forEach(function(d){if(me(d.wc)&&t(d.proc)==='T조립')add(d.code,d.name,d.spec);});
  (data.contracts||[]).filter(ok).forEach(function(d){if(me(d.vendor))(d.rows||[]).forEach(function(r){if(r&&t(r.proc)==='T조립')add(r.pcode,r.prod,'');});});
  return out.sort(function(a,b){return a.name.localeCompare(b.name,'ko')||a.code.localeCompare(b.code);});
}
function pdmLinkOf(v){var ls=(PDM_LINKS||[]).filter(function(d){return d.vendor===v;});ls.sort(function(a,b){return String(a.at||'').localeCompare(String(b.at||''))||a.id.localeCompare(b.id);});return ls[0]||null;}
function pdmRid(){var a='ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789',b=new Uint8Array(32),s='';crypto.getRandomValues(b);for(var i=0;i<32;i++)s+=a.charAt(b[i]%62);return s;}
function pdmUrl(k){return new URL('조립처발주.html#'+k,location.href).href;}
function pdmEnsure(v){   /* 링크 열쇠 — 없으면 만듦 */
  var l=pdmLinkOf(v);if(l)return Promise.resolve(l.id);
  if(v===PDM_HQ&&!(HQ_ITEMS&&HQ_ITEMS.length))return Promise.reject(new Error('단품 목록 없음'));   /* v403 */
  if(!db)return Promise.reject(new Error('저장소 연결 없음'));
  var k=pdmRid();return db.collection('erp_asmlink').doc(k).create({vendor:v,items:pdmItems(v),at:new Date().toISOString()}).then(function(){return k;});
}
function pdmItemSync(){   /* 링크 제품 목록 = 지금 등록 자료(달라졌을 때만 고침) */
  if(!db||!PDM_LINKS||!canCol('erp_asmlink','w'))return;
  pdmVendors().concat(HQ_ITEMS&&HQ_ITEMS.length?[PDM_HQ]:[]).forEach(function(v){var l=pdmLinkOf(v);if(!l||(v!==PDM_HQ&&!pdmIsAsm(v)))return;   /* v403 본사 조립발주도 */
    var it=pdmItems(v),j=JSON.stringify(it);
    if(JSON.stringify(l.items||[])===j||PDM_ITEMSET[l.id]===j)return;PDM_ITEMSET[l.id]=j;
    db.collection('erp_asmlink').doc(l.id).update({items:it}).catch(function(e){console.warn('링크 제품 목록',e);delete PDM_ITEMSET[l.id];});});
}
function pdmStop(){if(PDM_FU){PDM_FU();PDM_FU=null;}PDM_FLOW=null;PDM_RCV=null;   /* v237 발주확인 기록도 끊음 */
  if(PDM_SHU){PDM_SHU();PDM_SHU=null;}PDM_SHIPS=null;pdmScanStop();   /* v239 배송기사 공유·스캔 */
  vrWatchStop();   /* v255 */
  if(PDM_FAVU){PDM_FAVU();PDM_FAVU=null;}PDM_FAV=null;   /* v323 자주 쓰는 업체 */
  hqItemStop();   /* v403 */
  if(PDM_LU){PDM_LU();PDM_LU=null;}Object.keys(PDM_POU).forEach(function(k){PDM_POU[k]();});PDM_POU={};PDM_PO={};PDM_LINKS=null;}
function pdmWatch(redraw){
  pdmStop();if(!db)return;
  PDM_LU=db.collection('erp_asmlink').onSnapshot(function(sn){
    PDM_LINKS=sn.docs.map(function(d){return Object.assign({id:d.id},d.data());});
    PDM_LINKS.forEach(function(l){if(PDM_POU[l.id])return;
      PDM_POU[l.id]=db.collection('erp_asmlink/'+l.id+'/po').onSnapshot(function(s){PDM_PO[l.id]=s.docs.map(function(d){return Object.assign({id:d.id},d.data());});redraw();},
        function(e){console.warn('들어온 발주 읽기',e);PDM_PO[l.id]=null;redraw();});});
    redraw();
  },function(e){console.warn('링크 읽기',e);PDM_LINKS=[];redraw();});
}
function pdmPos(v){var l=pdmLinkOf(v);if(!l)return [];var p=PDM_PO[l.id];if(p===undefined)return undefined;return (p||[]).filter(function(x){return x.vendor===v;}).sort(function(a,b){return String(b.at||'').localeCompare(String(a.at||''));});}
function pdmWhen(iso){var d=new Date(iso);if(isNaN(d))return String(iso||'');var z=function(n){return String(n).padStart(2,'0');};return d.getFullYear()+'-'+z(d.getMonth()+1)+'-'+z(d.getDate())+' '+z(d.getHours())+':'+z(d.getMinutes());}
var PDM_LMSG={v:'',t:'',bad:false};   /* 알림 글 — 링크를 처음 만들면 화면이 다시 그려져도 남게 */
function pdmLinkBar(v){
  var msg=h('span',{class:'msg'+(PDM_LMSG.v===v&&PDM_LMSG.bad?' bad':''),role:'status'},PDM_LMSG.v===v?PDM_LMSG.t:'');
  var say=function(t,bad){PDM_LMSG={v:v,t:t,bad:!!bad};var m=document.querySelector('.podbox.asmq .asmbar .msg');if(m){m.className='msg'+(bad?' bad':'');m.textContent=t;}};
  var run=function(bt,share){bt.disabled=true;say('');
    pdmEnsure(v).then(function(k){var u=pdmUrl(k);
      if(share&&navigator.share)return navigator.share({title:v+' 발주',url:u}).catch(function(){});
      return navigator.clipboard.writeText(u).then(function(){say('링크를 복사했습니다.');},function(){say(u);});
    }).catch(function(e){console.warn(e);say('링크를 만들지 못했습니다.',1);}).then(function(){bt.disabled=false;});};
  var cp=h('button',{type:'button',class:'btn small'},'링크 복사');cp.addEventListener('click',function(){run(cp,false);});
  var sh=navigator.share?h('button',{type:'button',class:'btn small'},'공유'):null;if(sh)sh.addEventListener('click',function(){run(sh,true);});
  return h('div',{class:'asmbar'},cp,sh,msg);
}
function pdmPoList(v){
  var ps=pdmPos(v);
  if(ps===undefined)return h('p',{class:'msg'},'불러오는 중…');
  if(!ps.length)return h('div',{class:'empty'},'들어온 발주가 없습니다.');
  return h('div',{},ps.map(function(p){var t=function(x){return String(x==null?'':x).trim();};
    return h('div',{class:'rowcard pdmpo'},h('div',{class:'nt'},t(p.name),t(p.code)?null:h('span',{class:'chip'},'미등록')),
      h('dl',{},t(p.code)?[h('dt',{},'품번'),h('dd',{},t(p.code))]:null,t(p.spec)?[h('dt',{},'규격'),h('dd',{},t(p.spec))]:null,
        h('dt',{},'수량'),h('dd',{},String(p.qty==null?'':p.qty)),h('dt',{},'납기요청일'),h('dd',{},t(p.need)),
        t(p.memo)?[h('dt',{},'메모'),h('dd',{},t(p.memo))]:null,h('dt',{},'들어온 때'),h('dd',{},pdmWhen(p.at))));}));
}
/* v237 구매발주 발주확인 → 입고대기 → 입고확인(11-15) — 사장님 「구매발주를 받은 현진산업 박스에 발주확인 박스를 만들어 발주된내용을 확인하는 단계가 필요합니다.
   현진산업에서 발주가 확인되면 경기산업 박스에 입고대기 박스가 생겨나고 … 해당 발주에 입고확인 버튼을 만들어 누르면 발주서의 수량과 실수량이 맞는지를 확인하는 단계가 나타나고
   이때 입고된 수량을 수정이 가능해야 합니다.」
   발주 = 영림원 입력이 끝난(status 완료) 구매요청·품의·발주(erp_purchases)·구매발주(erp_purords) 문서의 pos(발주번호·구매거래처) + 그 거래처 줄. 납품이 남은 발주만(구매납품 다 들어온 발주는 뺌).
   「발주확인」(구매거래처 박스, 구매 전용) → 기록 erp_purflow/<발주번호> = {pono, vendor, src, okAt, okBy, okUid} (폼에서 누름, 업체 링크 없음).
   「입고대기」(창고 박스) = 발주확인된 발주 중 줄 「창고」가 그 박스 이름인 줄 — 업체 이름을 박지 않음(창고 이름 = 거래처 박스 이름).
   「입고확인」 → 발주수량·입고수량(고칠 수 있음)·차이 → 「확인」 = 같은 문서 recv 에 {wh, at, by, uid, items:[{ccode,cname,cspec,unit,poqty,qty}]} 한 줄(창고마다 한 번).
   status·rows 칸을 쓰지 않음(입력 작업자 대기로 안 잡힘) · 영림원에 아무것도 안 씀 · 입고확인 뒤 단계·영림원 구매납품 연결은 아직 없음. 이 화면이 열려 있을 때만 읽음. */
var PDM_WH_STG='입고대기',PDM_FLOW=null,PDM_FU=null,PDM_RCV=null,PDM_FMSG={k:'',t:'',bad:false};
function pdmPurPos(all){   /* 납품이 남은 발주 — {pono, vendor, src, date, rows:[{…, poqty, left}]} · v239 all = 남은 수량 안 봄(발주확인 뒤 칸) */
  var out=[],seen={};
  (data.purchases||[]).map(function(d){return [d,'erp_purchases'];}).concat((data.purords||[]).map(function(d){return [d,'erp_purords'];}))
   .sort(function(x,y){return String(x[0].createdAt||'')<String(y[0].createdAt||'')?-1:1;}).forEach(function(dc){
    var d=dc[0];if(!d.id||d.status!=='완료'||ylwGone(d))return;
    (d.pos||[]).forEach(function(p){
      var no=purTrim(p&&p.pono),vd=purTrim(p&&p.vendor);if(!no||seen[no])return;
      var rows=(d.rows||[]).filter(function(x){return x&&purTrim(x.vendor)===vd;}).map(function(x){
        var code=purTrim(x.ccode),po=poQtyOf(no,code,x.qty);
        return {cname:x.cname||'',ccode:code,cspec:x.cspec||'',unit:x.unit||'',poqty:po,duedate:x.duedate||'',wh:purTrim(x.wh),io:x.io||'',cur:x.cur||'',price:x.price,left:Math.round((po-purDone(no,code))*100)/100};});
      if(!all&&!rows.some(function(x){return x.left>0;}))return;
      seen[no]=1;out.push({pono:no,vendor:vd,src:dc[1]+'/'+d.id,date:d.reqdate||d.podate||'',rows:rows});});
  });
  return out;
}
function pdmFlowOf(no){return (PDM_FLOW||[]).filter(function(f){return f.id===no;})[0]||null;}
function pdmRecvOf(f,wh){return ((f&&f.recv)||[]).filter(function(r){return r&&r.wh===wh;})[0]||null;}
function pdmOkList(v){if(PDM_FLOW==null)return undefined;return pdmPurPos().filter(function(p){return p.vendor===v&&!pdmFlowOf(p.pono);});}   /* 발주확인 대기 */
function pdmMakeList(v,mode){if(PDM_FLOW==null||PDM_SHIPS==null)return undefined;   /* v238 생산중 = 발주확인된 발주 · v239 배송기사 납품완료(창고마다)가 다 되면 납품완료 · v243 그중 입고수량을 고친 발주 = 납품대기(mode 'wait'), 같으면 납품완료('done') */
  return pdmPurPos(true).map(function(p){var f=pdmFlowOf(p.pono);if(p.vendor!==v||!f||!f.okAt)return null;var d=pdmDoneAll(p),x=d&&pdmChanged(p)&&!pdmModDone(p.pono);   /* v250 사장님 「구매처 발주수정이 완료되면 납품완료박스로 해당 발주가 이동되게 해주세요」 — 발주수정 완료(입고완료대기와 같은 기준)면 납품완료 */
    return (mode==='done'?d&&!x:mode==='wait'?x:!d)?Object.assign({},p,{flow:f}):null;}).filter(Boolean);}
/* v243 사장님 「발주와 동일하게 납품완료가된 경우는 구매처 납품완료박스안에서 완료처리가 되어 구매납품입력에서 영림원 입력대기로 저장되어야 합니다. 수정된 납품수랴이라면 구매처 납품완료 박스가 아닌 납품대기박스를 만들어 이쪽으로 이동시키고 이곳에서 구매처가 발주수정 버튼을 누르면 구매입고의 발주수정 영림원 등록 저장 완료된 상태가 되어야 합니다.」
   고친 것 = 입고확인 기록(배송 문서 recv.items)의 입고수량 ≠ 그때 발주수량(poqty) 인 줄이 하나라도 있음. 둘 다 배송기사 납품완료(doneAt) 뒤.
   납품완료(같음) = 폼이 저절로(임시) 구매납품입력 대기 erp_purdelvs/recv_<배송 열쇠> 를 만든다(구매납품입력 「저장」과 같은 칸 + ship) — 입력 작업자가 501583 에 넣음.
   납품대기(고침) = 「발주수정」 → 발주수정 대기 erp_pomods/mod_<발주번호>_recv (발주수정 탭과 같은 칸, 새 발주수량 = 앞 납품 + 이번 입고수량) — 입력 작업자가 501576 에 넣음. 그 뒤 납품 등록은 다음 지시. */
function pdmModDone(no){var m=pdmModOf(no);return !!(m&&m.status==='완료');}   /* v250 발주수정 완료 = 영림원 수정 등록까지(입고완료대기 pdmInDoneList 와 같은 기준) */
function pdmChanged(p){return pdmWhs(p).some(function(w){var sh=pdmShipOf(p.pono,w);return !!(sh&&sh.recv&&(sh.recv.items||[]).some(function(x){return Math.round((Number(x.qty)-Number(x.poqty||0))*100)/100!==0;}));});}
function pdmYmd(iso){var d=new Date(iso);if(isNaN(d))return '';var z=function(n){return String(n).padStart(2,'0');};return d.getFullYear()+'-'+z(d.getMonth()+1)+'-'+z(d.getDate());}
function pdmSrc(p){var a=String(p.src||'').split('/');return {col:a[0]||'erp_purchases',id:a[1]||''};}
var PDM_DLVBUSY={};
function pdmDlvSync(){   /* 납품완료(같음) 발주 → 구매납품입력 대기(배송 문서마다 하나, 없을 때만) */
  if(!db||PDM_FLOW==null||PDM_SHIPS==null||data.purdelvs==null||!canCol('erp_purdelvs','w'))return;
  pdmVendors().forEach(function(v){(pdmMakeList(v,'done')||[]).forEach(function(p){var sc=pdmSrc(p);
    pdmWhs(p).forEach(function(w){var sh=pdmShipOf(p.pono,w);if(!sh||!sh.recv||!sh.doneAt)return;var id='recv_'+sh.id;
      if(PDM_DLVBUSY[id]||(data.purdelvs||[]).some(function(d){return d.id===id;}))return;PDM_DLVBUSY[id]=1;
      var rows=(sh.recv.items||[]).map(function(x){var r=p.rows.filter(function(y){return y.ccode===x.ccode&&y.wh===w;})[0]||{};
        return {cname:x.cname||'',ccode:x.ccode,cspec:x.cspec||'',unit:x.unit||'',poqty:poQtyOf(p.pono,x.ccode,x.poqty),qty:Number(x.qty),price:r.price,wh:w};   /* v250 발주수량 = 완료된 발주수정 반영 · 납품수량 = 입고수량(임시) */});
      db.collection('erp_purdelvs').doc(id).create({purId:sc.id,purCol:sc.col,pono:p.pono,vendor:p.vendor,dlvdate:pdmYmd(sh.recv.at),rows:rows,dlvno:'',status:'대기',agentNote:'',createdAt:new Date().toISOString(),route:routeOf(BYKEY.purdelvs),ship:sh.id})
        .catch(function(e){console.warn('구매납품 대기 못 만듦',p.pono,e);delete PDM_DLVBUSY[id];});});});});
}
function pdmModOf(no){var m=(data.pomods||[]).filter(function(d){return purTrim(d.pono)===no&&d.status!=='오류';});m.sort(function(a,b){return String(b.createdAt||'').localeCompare(String(a.createdAt||''));});return m[0]||null;}
function pdmModRows(p){   /* 고친 줄만 — 새 발주수량 = 앞서 들어온 납품 + 이번 입고수량(품번마다 창고 합) */
  var got={},info={};pdmWhs(p).forEach(function(w){var sh=pdmShipOf(p.pono,w);((sh&&sh.recv&&sh.recv.items)||[]).forEach(function(x){got[x.ccode]=(got[x.ccode]||0)+Number(x.qty);if(!info[x.ccode])info[x.ccode]=x;});});
  return Object.keys(got).map(function(c){var x=info[c],base=poQtyOf(p.pono,c,x.poqty),q=Math.round((purDone(p.pono,c)+got[c])*100)/100;
    return q===Math.round(base*100)/100?null:{cname:x.cname||'',ccode:c,cspec:x.cspec||'',unit:x.unit||'',curqty:base,qty:q};}).filter(Boolean);
}
/* v239 배송기사 공유 — erp_purship/<열쇠 32자> = {pono, vendor, wh, items:[{ccode,cname,cspec,unit,poqty}], at, by} (발주·창고마다 하나, 폼이 공유 단추를 누를 때 만듦)
   입고확인 때 폼이 recv {at, by, items(+qty)} 를 함께 적음 → 배송기사 화면이 바뀌고 「납품완료」가 켜짐 → 배송기사가 doneAt 을 적음(규칙이 그 칸만 허락).
   QR = 'VVSHIP:'+열쇠 — 입고처 입고대기 「스캔」이 읽어 같은 발주·창고면 그 발주 「입고확인」을 켬. 모든 납품 완료 = 입고확인 + 배송기사 납품완료. */
var PDM_SHIPS=null,PDM_SHU=null,PDM_SCAN={},PDM_SMSG={w:'',t:'',bad:false},PDM_SCANEL=null,PDM_SCANSTOP=null;
function pdmWhs(p){var o=[];p.rows.forEach(function(x){if(o.indexOf(x.wh)<0)o.push(x.wh);});return o;}
function pdmShipOf(no,wh){var a=(PDM_SHIPS||[]).filter(function(d){return d.pono===no&&d.wh===wh;});a.sort(function(x,y){return String(x.at||'').localeCompare(String(y.at||''))||x.id.localeCompare(y.id);});return a[0]||null;}
function pdmDoneAll(p){var ws=pdmWhs(p);return ws.length>0&&ws.every(function(w){var sh=pdmShipOf(p.pono,w);return !!(sh&&sh.recv&&sh.doneAt);});}
function pdmShipMsg(p,w){   /* v240 사장님 「배송기사링크 공유시 카카오톡 메세지에 입고처 이름과 제품명이 메세지로 보내지도록」 */
  var ns=[];p.rows.forEach(function(x){if(x.wh===w&&x.cname&&ns.indexOf(x.cname)<0)ns.push(x.cname);});
  var nm=ns.length?ns[0]+(ns.length>1?' 외 '+(ns.length-1)+'건':''):'';
  var d=new Date(),z=function(n){return String(n).padStart(2,'0');},day=d.getFullYear()+'-'+z(d.getMonth()+1)+'-'+z(d.getDate());   /* v241 첫 줄 = 공유한 날짜 + 입고처명 */
  return {title:day+' '+w,text:day+' '+w+'\n제품 '+nm+'\n발주번호 '+p.pono};
}
function pdmShipUrl(k,w){return new URL((SHIP_WHS.indexOf(w)>=0?'배송기사-'+w+'.html':'배송기사.html')+'#'+k,location.href).href;}   /* v241 입고처별 파일(카톡 미리보기 제목 「T경기 입고」, 배송기사-입고처파일만들기.py) · 목록 밖 창고 = 공용 */
function pdmShipEnsure(p,w){
  var sh=pdmShipOf(p.pono,w);if(sh)return Promise.resolve(sh.id);
  if(!db)return Promise.reject(new Error('저장소 연결 없음'));
  var k=pdmRid(),items=p.rows.filter(function(x){return x.wh===w;}).map(function(x){return {ccode:x.ccode,cname:x.cname,cspec:x.cspec,unit:x.unit,poqty:Number(x.poqty||0)};});
  return db.collection('erp_purship').doc(k).create({pono:p.pono,vendor:p.vendor,wh:w,items:items,at:new Date().toISOString(),by:pdmWho()}).then(function(){return k;});
}
function pdmShipWatch(redraw){
  if(PDM_SHU){PDM_SHU();PDM_SHU=null;}PDM_SHIPS=null;if(!db)return;
  PDM_SHU=db.collection('erp_purship').onSnapshot(function(sn){PDM_SHIPS=sn.docs.map(function(d){return Object.assign({id:d.id},d.data());});redraw();},
    function(e){console.warn('배송기사 공유 읽기',e);PDM_SHIPS=[];redraw();});
}
/* 라이브러리 — cdnjs(SRI) → 같은 폴더 사본(라이브러리/, v131 사본을 v239 에 되살림) */
var PDM_LIBS={scan:['https://cdnjs.cloudflare.com/ajax/libs/html5-qrcode/2.3.8/html5-qrcode.min.js','sha384-c9d8RFSL+u3exBOJ4Yp3HUJXS4znl9f+z66d1y54ig+ea249SpqR+w1wyvXz/lk+','__Html5QrcodeLibrary__','라이브러리/html5-qrcode.min.js']},PDM_LIBP={};
function pdmLib(k){var L=PDM_LIBS[k];if(window[L[2]])return Promise.resolve(window[L[2]]);if(PDM_LIBP[k])return PDM_LIBP[k];
  var one=function(src,sri){return new Promise(function(ok,no){var sc=document.createElement('script');sc.src=src;
    if(sri){sc.integrity=sri;sc.crossOrigin='anonymous';sc.referrerPolicy='no-referrer';}
    sc.onload=function(){window[L[2]]?ok(window[L[2]]):no(new Error(k));};sc.onerror=function(){sc.remove();no(new Error(k));};document.head.append(sc);});};
  return PDM_LIBP[k]=one(L[0],L[1]).catch(function(){return one(L[3]);}).catch(function(e){PDM_LIBP[k]=null;throw e;});}
function pdmScanStop(){if(PDM_SCANSTOP){var f=PDM_SCANSTOP;PDM_SCANSTOP=null;f();}if(PDM_SCANEL){PDM_SCANEL.remove();PDM_SCANEL=null;}}
function pdmScanStart(w,redraw){   /* 카메라 하나 — 다시 그려도 같은 자리(PDM_SCANEL)를 옮겨 붙임 */
  pdmScanStop();var el=h('div',{class:'pdmscan',id:'pdmscan'+Math.random().toString(36).slice(2,8)}),reader=null,on=false,stopped=false;PDM_SCANEL=el;
  var stop=function(){stopped=true;if(reader&&on){on=false;try{reader.stop().catch(function(){});}catch(e){}}};PDM_SCANSTOP=stop;
  setTimeout(function(){pdmLib('scan').then(function(L){if(stopped)return;var F=L.Html5QrcodeSupportedFormats;
    reader=new L.Html5Qrcode(el.id,{formatsToSupport:[F.QR_CODE],verbose:false});
    return reader.start({facingMode:'environment'},{fps:10,qrbox:function(a,b){var z=Math.floor(Math.min(a,b)*0.8);return {width:z,height:z};}},function(t){if(on){pdmScanStop();pdmScanGot(w,t);redraw();}},function(){}).then(function(){on=true;if(stopped)stop();});
  }).catch(function(e){console.warn('스캔',e);pdmScanStop();PDM_SMSG={w:w,t:'카메라를 열지 못했습니다.',bad:true};redraw();});},0);
}
function pdmScanGot(w,t){
  t=String(t||'').trim();var m=/^VVSHIP:([A-Za-z0-9]{32})$/.exec(t)||/배송기사(?:-[^\/#]+)?\.html#([A-Za-z0-9]{32})$/.exec(t),sh=m?(PDM_SHIPS||[]).filter(function(d){return d.id===m[1];})[0]:null;
  var p=sh&&sh.wh===w?(pdmInList(w)||[]).filter(function(x){return x.pono===sh.pono;})[0]:null;
  if(!p){PDM_SMSG={w:w,t:'이 입고대기에 없는 발주입니다.',bad:true};return;}
  PDM_SCAN[p.pono+'|'+w]=sh.id;PDM_SMSG={w:w,t:p.pono+' 스캔했습니다.',bad:false};
}
function pdmScanBar(w,redraw){
  var bt=h('button',{type:'button',class:'btn small'},PDM_SCANEL?'스캔 닫기':'스캔');
  bt.addEventListener('click',function(){PDM_SMSG={w:'',t:'',bad:false};if(PDM_SCANEL)pdmScanStop();else pdmScanStart(w,redraw);redraw();});
  return h('div',{},h('div',{class:'asmbar'},bt,h('span',{class:'msg'+(PDM_SMSG.w===w&&PDM_SMSG.bad?' bad':''),role:'status'},PDM_SMSG.w===w?PDM_SMSG.t:'')),PDM_SCANEL||null);
}
/* v480 사장님 12-07 「모든 거래처 메인 상단에 큐알스캔 버튼을 만들어 주세요 납풍대기중인 해당 발주의 기사공유 큐알이 스캔되면 해당정보가 나타납니다.」
   v482: 거래처 박스 메인(본사 박스 포함) 뒤로 단추 줄 「QR스캔」(v480·v481 머리띠 단추는 없앰) → 카메라(v239 입고처 스캔과 같은 html5-qrcode · pdmLib('scan')) → 'VVSHIP:'+열쇠(v479 기사공유 QR · 기사공유.html#열쇠 주소도) 읽으면
   erp_purship/<열쇠> 한 장 get(v479 규칙 그대로 · 규칙 바꿈 없음) · kind 'vb' 만 → 그 발주 = 발주관리 발주서 한 장(vbPoSheet, 단추 없음) QR스캔 단추 줄 아래(QRS.box)에. 머리 누르면 닫힘.
   폼 자료에 그 구매 문서(src)가 있으면 실제 발주(G)로 그림 — 단계가 납품대기·납품준비가 아니거나 그 업체 poShip 열쇠가 다르면 아무것도 안 보임. 자료에 없으면(권한 없는 거래처) 기사공유 사본으로 그림.
   엉뚱한 QR = 아무것도 안 보이고 카메라 계속. */
var QRS={stop:null,box:null,bad:{}};   /* v482 사장님 「거래처 박스에 들어가면 메인에 스캔기능」 — 머리띠에서 빼고 거래처 박스 메인(깊이 1) 뒤로 단추 줄에 · 자리 = 다시 그려도 같은 칸(QRS.box)을 옮겨 붙임 */
function qrsEl(){if(!QRS.box){QRS.box=h('div',{});QRS.box.hidden=true;}return QRS.box;}
function qrsBtn(){return h('button',{type:'button',class:'btn pdmnavb',on:{click:function(e){var b=e.currentTarget;b.removeAttribute('title');var box=qrsEl();if(QRS.stop||!box.hidden)qrsClose();else qrsOpen(b);}}},'QR스캔');}
function qrsClose(){if(QRS.stop){var f=QRS.stop;QRS.stop=null;f();}var b=qrsEl();if(b){b.replaceChildren();b.hidden=true;}}
/* v487 사장님 12-07 「납품처에서 실제수량 확인후 실제수량이 변동될수 있도록 확인수량을 작성 … 수량 일치시 납품완료 등록 대기 … 비일치시 해당 생산업체 해당 발주서가 납품처에서 수정한 수량을 확인 입력 일치시 납품등록 대기 비일치시 납품업체에서 다시 수량 입력 … 발주카드 상태가 납품수량 확인중 … 일치로 등록대기시 납품완료대기 상태에서 영림원 등록완료시 납품완료」
   구매 문서 poRecv[생산처(G.who)] = {k(기사공유 열쇠), st:'check'|'ok', turn:'rcv'(납품처 차례)|'sup'(생산처 차례), rcv:[납품처 수량], sup:[생산처 수량], qty:[맞춘 수량], dlv:'vbrecv_'+k, okAt, at, by, log:[{side,vals,at,by}]} — 줄 차례 = G.rows(그 생산처 줄, 문서 rows 순서).
   납품처(QR 팝업·납품받는 발주서) 확인수량 → 기준(처음 = 발주수량, 뒤 = 생산처 마지막 수량)과 모두 같으면 ok, 아니면 check·turn sup. 생산처 발주서 확인수량 → 납품처 마지막 수량과 같으면 ok, 아니면 turn rcv. 차례 아닌 쪽은 보기만(트랜잭션 updateIf 로 차례 다시 확인).
   ok = 단계 「납품완료대기」 + 구매납품입력 대기 erp_purdelvs/vbrecv_<열쇠>(pdmDlvSync 와 같은 칸, 납품수량 = 맞춘 수량) — 그 문서 완료(영림원 등록완료) = 「납품완료」. 문서 못 만들었으면 권한 있는 화면이 vbRcvSync 로 만듦. */
function vbRcvOf(G){return vbPoK(G)?((G.d.poRecv||{})[G.who]||null):null;}
function vbRcvDk(G){return G&&G.k==='prods'?'proddlvs':'purdelvs';}   /* v498 납품 문서 = 구매납품입력 · 외주납품입력 */
function vbRcvDone(G){var R=vbRcvOf(G);return !!(R&&R.st==='ok'&&R.dlv&&(data[vbRcvDk(G)]||[]).some(function(d){return d.id===R.dlv&&d.status==='완료'&&!ylwGone(d);}));}
function vbRcvIsRecv(G,v){return !!(v&&G&&G.d&&v!==G.who&&vbRecvRows(v).some(function(o){return o.d===G.d&&(o.vendor||o.wc)===G.who;}));}   /* v499 외주(본사 생산 발주) = wc */
function vbRcvN(x){var n=Number(x);return isFinite(n)?Math.round(n*1e6)/1e6:NaN;}
function vbRcvQ(n,u){return isFinite(n)?String(n)+(u?' '+u:''):'—';}
var VB_RCV_IN={},VB_RCV_BUSY={};   /* 치던 확인수량(다시 그려도 남김) · 구매납품 대기 만드는 중 */
/* v491 사장님 12-08 「최초 납품상황에서 기사의 큐알을 스캔한 납품처의 수량이 변경되면 기사공유 페이지에 변경상황이 나타나며 해당페이지에서 현장기사가 해당수량을 확인 하면 이 정보가 생산처로 가고 생산처에서 변경수량을 확인해야 납품등록대기 … 이때 부터 생산처 수량 변경시 납품처에서 재확인 … 일치 시킨쪽 확인으로 납품등록대기」
   납품처 첫 입력이 발주수량과 다르면 turn 'drv'(기사 차례, R.drv=1) + 기사공유 문서 erp_purship/<열쇠>.recv = {at, by, items[{ccode,cname,cspec,unit,poqty,qty}]}(v239 꼴) → 기사 페이지에 바뀐 수량 · 「확인」 = doneAt 한 칸(11-15 배포된 규칙 그대로: recv 뒤 doneAt 없을 때만) → 그 뒤 생산처 차례(vbRcvTurn 이 PDM_SHIPS doneAt 으로 봄).
   그 뒤 주고받기는 v487 그대로(기사 없이). recv 를 못 적었으면(erp_purship 쓰기 권한 없는 계정) 권한 있는 화면이 vbRcvShipSync 로 적음. */
function vbRcvShip(k){return (PDM_SHIPS||[]).filter(function(x){return x.id===k;})[0]||null;}
function vbRcvTurn(R){if(!R||R.st!=='check')return '';if(R.turn==='drv'){var sh=vbRcvShip(R.k);return sh&&sh.doneAt&&sh.recv?'sup':'drv';}return R.turn;}
var VB_RCV_SHIPBUSY={};
function vbRcvShipPut(G,R){if(!db||!R||R.turn!=='drv'||!R.k||!canCol('erp_purship','w'))return;var sh=vbRcvShip(R.k);if(PDM_SHIPS==null||(sh&&sh.recv)||VB_RCV_SHIPBUSY[R.k])return;VB_RCV_SHIPBUSY[R.k]=1;
  var items=G.rows.map(function(o,i){return {ccode:o.code,cname:o.name,cspec:o.spec||'',unit:o.unit||'',poqty:vbRcvN(o.qty),qty:vbRcvN((R.rcv||[])[i])};});
  db.collection('erp_purship').doc(R.k).update({recv:{at:R.at||new Date().toISOString(),by:R.by||pdmWho(),items:items}}).catch(function(e){console.warn('기사공유 recv 못 적음',R.k,e);delete VB_RCV_SHIPBUSY[R.k];});}
function vbRcvSave(G,side,vals,b,after){var d=G.d,who=G.who,now=new Date().toISOString(),n=null,k=(vbPoShipOf(G)||{}).k||'';if(!db||!d.id||!k)return Promise.resolve();b.disabled=true;
  return db.collection(vbPoCol(G)).doc(d.id).updateIf(function(cur){var all=Object.assign({},cur.poRecv||{}),R=all[who]||null;
    var tn=vbRcvTurn(R);if(side==='rcv'?!(!R||(R.st==='check'&&tn==='rcv')):!(R&&R.st==='check'&&tn==='sup'))return null;   /* 그 사이 차례가 바뀌었으면 안 씀 · v491 기사 확인 뒤 = 생산처 차례 */
    var base=G.rows.map(function(o){return vbRcvN(o.qty);}),ref=side==='rcv'?(R&&R.sup||base):R.rcv;
    var same=vals.length===ref.length&&vals.every(function(v,i){return v===vbRcvN(ref[i]);});
    n=Object.assign({sup:base},R||{},{k:k,at:now,by:pdmWho()});n[side]=vals;
    if(same){n.st='ok';n.turn='';n.qty=vals;n.dlv='vbrecv_'+k;n.okAt=now;}else{n.st='check';n.turn=side==='rcv'?(R&&R.drv?'sup':'drv'):'rcv';if(side==='rcv')n.drv=1;}   /* v491 납품처 첫 변경 = 기사 차례 */
    n.log=((R&&R.log)||[]).concat([{side:side,vals:vals,at:now,by:pdmWho()}]).slice(-20);all[who]=n;return {poRecv:all};})
  .then(function(ok){if(!ok){flash('다른 쪽에서 먼저 바꿨습니다.',true);}else{var ps=Object.assign({},d.poRecv||{});ps[who]=n;d.poRecv=ps;flash(n.st==='ok'?'납품완료대기':'납품수량확인중');if(n.st==='ok')vbRcvDlv(G,n);if(n.turn==='drv')vbRcvShipPut(G,n);Object.keys(VB_RCV_IN).forEach(function(x){if(x.indexOf(d.id+'|')===0)delete VB_RCV_IN[x];});}
    if(typeof pdmDraw==='function')pdmDraw();if(after)after();},function(e){flash('확인수량을 저장하지 못했습니다. '+errText(e),true);})
  .then(function(){b.disabled=false;});}
/* v495 사장님 12-08 「이렇게 납품확정시 발주와 다른 수량 확정시 발주까지 수정 될 수 있도록 해주시고」 — 옛 v243·v250 길 그대로: 확정수량 ≠ 발주수량이면
   ① erp_pomods/mod_<발주번호>_recv 대기(rows = 다른 품번만 curqty 발주 → qty 확정 · purId·purCol·ships[열쇠]·dlvId) → 입력 작업자가 영림원 발주수량부터 고침
   ② 그 발주수정이 「완료」가 된 뒤에야 짝 구매납품 대기 vbrecv_<열쇠>(poqty = 고친 수량 · qty = 확정수량). 같으면 전처럼 ②만 곧바로. */
function vbRcvModRows(G,R){var by={},od=[];G.rows.forEach(function(o,i){var c=purTrim(o.code);if(!by[c]){by[c]={cname:o.name,ccode:c,cspec:o.spec||'',unit:o.unit||'',curqty:0,qty:0};od.push(c);}by[c].curqty+=vbRcvN(o.qty)||0;by[c].qty+=vbRcvN((R.qty||[])[i])||0;});
  return od.map(function(c){var x=by[c];x.curqty=vbRcvN(x.curqty);x.qty=vbRcvN(x.qty);return x.curqty===x.qty?null:x;}).filter(Boolean);}
function vbRcvModId(G){return 'mod_'+purTrim(G.rows[0].no)+'_recv';}
function vbRcvDlv(G,R){var t=purTrim,d=G.d,dk=vbRcvDk(G),P=G.k==='prods';if(!db||!R||R.st!=='ok'||!R.dlv||!d||!d.id||!canCol('erp_'+dk,'w')||data[dk]==null)return;
  if(VB_RCV_BUSY[R.dlv]||(data[dk]||[]).some(function(x){return x.id===R.dlv;}))return;
  var mr=vbRcvModRows(G,R);
  if(mr.length){if(data.pomods==null)return;var mid=vbRcvModId(G),m=(data.pomods||[]).filter(function(x){return x.id===mid;})[0];
    if(!m){if(VB_RCV_BUSY[mid]||!canCol('erp_pomods','w'))return;VB_RCV_BUSY[mid]=1;
      db.collection('erp_pomods').doc(mid).create({pono:t(G.rows[0].no),vendor:G.who,rows:mr,status:'대기',agentNote:'',createdAt:new Date().toISOString(),route:P?Object.assign({},routeOf(BYKEY.pomods),{step:'생산1',screen:'외주발주입력',menuPath:['생산/외주','외주발주입력(501617)'],method:'외주발주입력에서 외주발주번호로 열어 수량 고치기',dependsOn:['prods']}):routeOf(BYKEY.pomods),basis:'',dlvId:R.dlv,purId:d.id,purCol:vbPoCol(G),ships:[R.k]})   /* v500 외주발주 수정 = 501617 */   /* v498 purCol erp_prods = 외주발주(501617) 수량 수정 */
        .catch(function(e){console.warn('발주수정 대기 못 만듦',mid,e);delete VB_RCV_BUSY[mid];});return;}
    if(m.status!=='완료')return;}
  VB_RCV_BUSY[R.dlv]=1;
  var wcV=vbWcV(),src=(d.rows||[]).filter(function(r){return r&&vbDocWho(G.k,r,wcV)===G.who;});
  if(P){   /* v498 본사 생산 발주 = 외주납품입력(501613) 대기 — 옛 prodDlvDoc 꼴 · 납품수량 = 맞춘 수량 · 발주수정이 있었으면 그 완료 뒤 */
    var prs=G.rows.map(function(o,i){var r=src[i]||{},q=vbRcvN((R.qty||[])[i]);return {itemNo:o.code,itemName:o.name,seq:r.seq||'',proc:t(r.proc),wc:t(r.wc),workNo:t(r.workNo),orderNo:o.no,dlvQty:q,poqty:mr.length?q:vbRcvN(o.qty),last:true,moveKind:'',wipNo:'',toWc:'',nextProc:'',toWorkNo:'',dlvNo:'',inNo:'',outNo:'',stock:'',wh:o.wh};});
    db.collection('erp_proddlvs').doc(R.dlv).create({all:true,prodId:d.id,planNo:t(d.planNo),kind:t(d.kind),vbDirect:true,itemNo:t(d.itemNo),itemName:t(d.itemName),qty:d.qty,dlvDate:pdmYmd(R.okAt||new Date().toISOString()),stmtNo:'',stmtAmt:'',
      rows:prs,status:'대기',agentNote:'',createdAt:new Date().toISOString(),route:routeOf(BYKEY.proddlvs),ship:R.k})
      .catch(function(e){console.warn('외주납품 대기 못 만듦',R.dlv,e);delete VB_RCV_BUSY[R.dlv];});return;}
  var rows=G.rows.map(function(o,i){var q=vbRcvN((R.qty||[])[i]);return {cname:o.name,ccode:o.code,cspec:o.spec||'',unit:o.unit||'',poqty:mr.length?q:vbRcvN(o.qty),qty:q,price:(src[i]||{}).price,wh:o.wh};});
  db.collection('erp_purdelvs').doc(R.dlv).create({purId:d.id,purCol:'erp_purchases',pono:G.rows[0].no,vendor:G.who,dlvdate:pdmYmd(R.okAt||new Date().toISOString()),rows:rows,dlvno:'',status:'대기',agentNote:'',createdAt:new Date().toISOString(),route:routeOf(BYKEY.purdelvs),ship:R.k})
    .catch(function(e){console.warn('구매납품 대기 못 만듦',R.dlv,e);delete VB_RCV_BUSY[R.dlv];});}
function vbRcvSync(){if(!db||(!data.purchases&&!data.prods))return;vbPoGroups(vbPoRows(PDM_HQ)).forEach(function(G){var R=vbRcvOf(G);if(R&&R.st==='ok')vbRcvDlv(G,R);if(R&&R.st==='check'&&R.turn==='drv')vbRcvShipPut(G,R);});}   /* v491 기사 recv 도 */
function vbRcvParts(G,act,big,after,hook){var R=vbRcvOf(G),stg=vbPoStage(G),side=G.d&&G.d.id&&canCol(vbPoCol(G),'w')?(act===G.who?'sup':vbRcvIsRecv(G,act)?'rcv':''):'';   /* 줄마다 (발주수량) + 확인중이면 양쪽 수량 · 맞춘 뒤면 확인수량 · 내 차례면 확인수량 칸 + 「확인」 */
  var tn=vbRcvTurn(R),mine=side==='rcv'?(stg==='납품준비'||(R&&R.st==='check'&&tn==='rcv')):side==='sup'?!!(R&&R.st==='check'&&tn==='sup'):false;
  var ins=[],btn=h('button',{type:'button',class:'btn primary'+(big?'':' small'),disabled:true},'확인');
  var sync=function(){var ok=ins.every(function(x){return x.value.trim()!==''&&isFinite(Number(x.value));});ins.forEach(function(x){x.classList.toggle('need',x.value.trim()===''||!isFinite(Number(x.value)));});btn.disabled=!ok;if(hook)hook();};
  var lines=G.rows.map(function(o,i){var po=vbRcvN(o.qty),u=o.unit,ln=big?[h('div',{class:'vbrcvq'},h('i',{},'발주수량'),h('b',{},vbRcvQ(po,u)))]:[];   /* 발주서는 오른쪽 파란 발주수량이 이미 있음 */
    if(R&&R.st==='check'){var sq=vbRcvN((R.sup||[])[i]),rq=vbRcvN((R.rcv||[])[i]);
      if(R.sup&&sq!==po)ln.push(h('div',{class:'vbrcvq'},h('i',{},'생산처 수량'),h('b',{class:sq!==rq?'dif':null},vbRcvQ(sq,u))));
      ln.push(h('div',{class:'vbrcvq'},h('i',{},'납품처 수량'),h('b',{class:rq!==(R.sup?sq:po)?'dif':null},vbRcvQ(rq,u))));
      if(tn==='drv'&&i===G.rows.length-1)ln.push(h('div',{class:'vbrcvq'},h('i',{},'기사 확인'),h('b',{},'대기')));}   /* v491 */
    if(R&&R.st==='ok')ln.push(h('div',{class:'vbrcvq'},h('i',{},'확인수량'),h('b',{},vbRcvQ(vbRcvN((R.qty||[])[i]),u))));
    if(mine){var ik=(G.d.id||'')+'|'+G.who+'|'+side+'|'+i,inp=h('input',{type:'number',inputmode:'decimal',step:'any',class:'need','aria-label':'확인수량 '+(o.name||''),value:VB_RCV_IN[ik]||'',
        on:{input:function(){VB_RCV_IN[ik]=inp.value;sync();},click:function(e){e.stopPropagation();},keydown:function(e){e.stopPropagation();}}});ins.push(inp);
      ln.push(h('label',{class:'vbrcvq'},h('i',{},'확인수량'),inp,u?h('b',{},u):null));}
    return ln;});
  btn.addEventListener('click',function(e){e.stopPropagation();vbRcvSave(G,side,ins.map(function(x){return vbRcvN(x.value);}),btn,after);});sync();
  return {lines:lines,mine:mine,btn:btn,stg:stg,ins:ins,side:side};}
function vbRcvBody(G,act,big,after){var P=vbRcvParts(G,act,big,after);   /* 현장 팝업 = 품명 + 수량 줄 */
  return h('div',{},h('div',{class:'vbpsrows'},G.rows.map(function(o,i){return h('div',{class:'vbpsrow vbrcvrow'},h('div',{class:'vbpsnm'},h('b',{},o.name||'—')),P.lines[i]);})),
    h('div',{class:'vbpost'},P.mine?P.btn:null,h('button',{type:'button',class:'btn small vbpstb '+P.stg,disabled:true},P.stg)));}
function vbRcvBodyMany(Gs,act,after){   /* v504 묶음 = 발주마다 품명·수량 줄(발주번호로 나눔) + 「확인」 하나(내 차례인 발주 모두 · 발주마다 vbRcvSave 차례로) */
  var btn=h('button',{type:'button',class:'btn primary',disabled:true},'확인'),Ps=[];
  var sync=function(){var my=Ps.filter(function(P){return P.mine;});btn.disabled=!my.length||!my.every(function(P){return P.ins.every(function(x){return x.value.trim()!==''&&isFinite(Number(x.value));});});};
  Gs.forEach(function(G){Ps.push(vbRcvParts(G,act,true,null,sync));});sync();
  btn.addEventListener('click',function(e){e.stopPropagation();btn.disabled=true;
    Ps.reduce(function(p,P,i){return P.mine?p.then(function(){return vbRcvSave(Gs[i],P.side,P.ins.map(function(x){return vbRcvN(x.value);}),btn,null);}):p;},Promise.resolve()).then(function(){if(after)after();});});
  var stg=uniq(Ps.map(function(P){return P.stg;}));
  return h('div',{},Gs.map(function(G,gi){return h('div',{},h('div',{class:'sub'},uniq(G.rows.map(function(o){return o.no;}).filter(Boolean)).join(' · ')),
      h('div',{class:'vbpsrows'},G.rows.map(function(o,i){return h('div',{class:'vbpsrow vbrcvrow'},h('div',{class:'vbpsnm'},h('b',{},o.name||'—')),Ps[gi].lines[i]);})));}),
    h('div',{class:'vbpost'},Ps.some(function(P){return P.mine;})?btn:null,stg.map(function(x){return h('button',{type:'button',class:'btn small vbpstb '+x,disabled:true},x);})));}
function vbRcvSheetParts(G,act){var R=vbRcvOf(G),side=act===G.who?'sup':vbRcvIsRecv(G,act)?'rcv':'';   /* v490 발주서 = 확인 줄을 따로 두지 않고 품목 줄 아래에 붙임(확인중·완료대기이거나 납품처 차례일 때만) */
  if(!vbPoK(G)||G.st!=='완료')return null;if(!R&&side!=='rcv')return null;if(!R&&vbPoStage(G)!=='납품준비')return null;
  return vbRcvParts(G,act,false,null);}
function qrsKey(tx){tx=String(tx||'').trim();var m=/^VVSHIP:([A-Za-z0-9]{32})$/.exec(tx)||/기사공유\.html#([A-Za-z0-9]{32})$/.exec(tx)||/^([A-Za-z0-9]{32})$/.exec(tx);return m?m[1]:'';}   /* v520 묶음 기사공유 바코드(Code128) = 묶음 열쇠 32자 그대로 → 같은 qrsFindAny(묶인 발주 전체) · 발주 한 건 바코드(영림원 발주번호)는 그대로 안 잡음 */
function qrsOpen(btn){qrsClose();var box=qrsEl();if(!box)return;
  var el=h('div',{class:'pdmscan',id:'qrcam'+Math.random().toString(36).slice(2,8)}),reader=null,on=false,stopped=false,busy=false;
  var stop=function(){stopped=true;var p=Promise.resolve();if(reader&&on){on=false;try{p=reader.stop().catch(function(){});}catch(e){}}return p;};QRS.stop=stop;
  /* v484 사장님 12-07 「큐알 스캔시 사진업로드로도 가능 하게 해줘」 — 카메라 위 「사진업로드」(갤러리·파일 고르기) → 카메라 끄고 html5-qrcode scanFile → 같은 qrsFind · 맞지 않는 사진 = 아무것도 안 보이고 카메라 다시 */
  var fi=h('input',{type:'file',accept:'image/*',hidden:true}),fb=h('button',{type:'button',class:'btn small',on:{click:function(){fi.value='';fi.click();}}},'사진업로드');
  fi.addEventListener('change',function(){var f=fi.files&&fi.files[0];if(!f)return;busy=true;fb.disabled=true;
    var tmp=h('div',{id:'qrimg'+Math.random().toString(36).slice(2,8),hidden:true});document.body.append(tmp);
    var again=function(){tmp.remove();if(QRS.stop===stop||QRS.stop===null&&box.isConnected&&!box.hidden)qrsOpen(btn);};
    stop().then(function(){return pdmLib('scan');}).then(function(L){var r2=new L.Html5Qrcode(tmp.id,{formatsToSupport:[L.Html5QrcodeSupportedFormats.QR_CODE,L.Html5QrcodeSupportedFormats.CODE_128],verbose:false});return r2.scanFile(f,false).finally(function(){try{r2.clear();}catch(e){}});})
      .then(function(tx){var k=qrsKey(tx);return k?qrsFindAny(k):null;}).then(function(G){if(G){tmp.remove();qrsShow(G);}else again();},function(e){console.warn('QR사진',e);again();});});
  box.replaceChildren(h('div',{class:'asmbar'},fb,fi),el);box.hidden=false;
  pdmLib('scan').then(function(L){if(stopped)return;var F=L.Html5QrcodeSupportedFormats;
    reader=new L.Html5Qrcode(el.id,{formatsToSupport:[F.QR_CODE,F.CODE_128],verbose:false});
    return reader.start({facingMode:'environment'},{fps:10,qrbox:function(a,b){var z=Math.floor(Math.min(a,b)*0.8);return {width:z,height:z};}},function(tx){
      var k=qrsKey(tx);if(busy||stopped||!k||QRS.bad[k])return;busy=true;
      qrsFindAny(k).then(function(G){if(stopped)return;if(!G){QRS.bad[k]=1;busy=false;return;}qrsShow(G);},function(e){console.warn('QR스캔',e);QRS.bad[k]=1;busy=false;});
    },function(){}).then(function(){on=true;if(stopped)stop();});
  }).catch(function(e){console.warn('QR스캔',e);el.remove();if(btn)btn.title='카메라를 열지 못했습니다';});   /* v484 카메라 없어도 사진업로드는 남김 */
}
function qrsFind(k){if(!db)return Promise.resolve(null);
  return db.collection('erp_purship').doc(k).get().then(function(S){var t=purTrim;if(!S||S.kind!=='vb')return null;   /* 폼 껍데기 get = 문서 값 또는 null */
    var m=/^erp_(purchases|prods)\/(.+)$/.exec(t(S.src))||[],ck=m[1]||'purchases',id=m[2]||'',who=t(S.vendor);   /* v498 본사 생산 발주 = erp_prods */
    var G=data[ck]?vbPoGroups(vbPoRows(PDM_HQ)).filter(function(x){return x.k===ck&&x.d.id===id&&x.who===who;})[0]:null;
    if(!G){var ps={};ps[who]={k:k};
      G={key:'qr|'+k,k:ck,d:{id:id,poShip:ps,poWait:ck==='prods',poOk:ps},st:'완료',who:who,rows:(S.items||[]).map(function(x){return {k:ck,code:t(x.ccode),name:t(x.cname),spec:t(x.cspec),unit:t(x.unit),qty:x.poqty,wh:t(S.wh),no:t(S.pono),vendor:who,wc:'',due:t(S.due),due0:t(S.due0),req:'',po:''};})};
      if(!G.rows.length)return null;}
    else{var sh=vbPoShipOf(G);if(!sh||sh.k!==k)return null;}
    return /^납품(대기|준비|수량확인중|완료대기)$/.test(vbPoStage(G))?G:null;});}
function qrsFindAny(k){if(!db)return Promise.resolve(null);   /* v504 묶음 열쇠 = 묶인 발주 열쇠마다 qrsFind · 발주 한 건 = [G] */
  return db.collection('erp_purship').doc(k).get().then(function(S){if(S&&S.kind==='vb'&&Array.isArray(S.bundle))return Promise.all(S.bundle.map(function(x){return /^[A-Za-z0-9]{32}$/.test(x)?qrsFind(x).catch(function(){return null;}):null;})).then(function(gs){gs=gs.filter(Boolean);return gs.length?{k:k,gs:gs}:null;});
    return qrsFind(k).then(function(G){return G?{k:k,gs:[G]}:null;});});}
function qrsShow(G){if(G&&G.gs)return qrsShowMany(G.gs,G.k);qrsClose();var act=PDM_ON,dlg=h('dialog',{class:'stepdlg qrsdlg','aria-label':'발주'}),key=(vbPoShipOf(G)||{}).k||'';   /* v486 팝업 · v487 사장님 12-07 「노안이 오신 분들이 확인 … 품목 수량 등이 크고 정확하게」 · 「납품처에서 실제수량 확인후 … 확인수량을 작성」 — 품명·수량 크게(qrsdlg) + 납품처면 확인수량 칸(vbRcvBody) · 저장 뒤 다시 읽어 그림 */
  var draw=function(G2){var wh=uniq(G2.rows.map(function(o){return o.wh;}).filter(Boolean)).join(' · ');
    dlg.replaceChildren(h('h3',{},(G2.who||'—')+(wh?' → '+wh:'')),vbRcvBody(G2,act,true,function(){if(!key)return;qrsFind(key).then(function(G3){if(G3&&dlg.isConnected)draw(G3);});}),
      h('div',{class:'actions'},h('button',{type:'button',class:'btn',on:{click:function(){dlg.close();}}},'닫기')));};
  draw(G);dlg.addEventListener('close',function(){dlg.remove();});document.body.append(dlg);dlg.showModal();}
function qrsShowMany(Gs,key){if(Gs.length===1)return qrsShow(Gs[0]);qrsClose();var act=PDM_ON,dlg=h('dialog',{class:'stepdlg qrsdlg','aria-label':'발주'});   /* v504 묶음 팝업 */
  var draw=function(L){var who=uniq(L.map(function(G){return G.who;})).join(' · '),wh=uniq([].concat.apply([],L.map(function(G){return G.rows.map(function(o){return o.wh;});})).filter(Boolean)).join(' · ');
    dlg.replaceChildren(h('h3',{},(who||'—')+(wh?' → '+wh:'')),vbRcvBodyMany(L,act,function(){qrsFindAny(key).then(function(R){if(R&&dlg.isConnected)draw(R.gs);});}),
      h('div',{class:'actions'},h('button',{type:'button',class:'btn',on:{click:function(){dlg.close();}}},'닫기')));};
  draw(Gs);dlg.addEventListener('close',function(){dlg.remove();});document.body.append(dlg);dlg.showModal();}
function pdmRecvRows(r,hl){   /* 입고확인 기록 — 발주수량·입고수량·차이 · v249 hl 'blink' = 고친 줄 입고수량·차이 붉게 깜박임 · 'red' = 붉게만 */
  return h('div',{class:'pdmrows'},(r.items||[]).map(function(x){var d=Math.round((Number(x.qty)-Number(x.poqty||0))*100)/100,rc=d&&hl?(hl==='blink'?' pdmred pdmblink':' pdmred'):'';
    return h('dl',{},h('dt',{},'품명'),h('dd',{},x.cname),h('dt',{},'품번'),h('dd',{},x.ccode),h('dt',{},'발주수량'),h('dd',{},pdmNum(x.poqty)),h('dt',{},'입고수량'),h('dd',{class:rc?rc.trim():null},pdmNum(x.qty)),
      h('dt',{},'차이'),h('dd',{class:((d?'pdmchg':'')+rc).trim()||null},d===0?'0':(d>0?'+':'')+pdmNum(d)));}));
}
function pdmInList(w){if(PDM_FLOW==null)return undefined;   /* 입고대기 = 발주확인 · 그 창고 줄 · 입고확인 전 */
  return pdmPurPos(true).map(function(p){var f=pdmFlowOf(p.pono);if(!f||!f.okAt||pdmRecvOf(f,w))return null;var r=p.rows.filter(function(x){return x.wh===w;});return r.length?Object.assign({},p,{rows:r,flow:f}):null;}).filter(Boolean);}
function pdmIsWh(v){   /* 창고 박스 = 그 이름이 구매 줄 「창고」로 쓰임(목록 PUR_WHS 포함) */
  if(SHIP_WHS.indexOf(v)>=0)return true;   /* v325 옛 고정 4곳 그대로(창고등록 목록으로 바꾸면 같은 이름 거래처 박스에 입고 칸이 새로 생김) */
  return ['purchases','purords'].some(function(k){return (data[k]||[]).some(function(d){return (d.rows||[]).some(function(r){return r&&purTrim(r.wh)===v;});});});
}
function pdmFlowWatch(redraw){
  if(PDM_FU){PDM_FU();PDM_FU=null;}PDM_FLOW=null;if(!db)return;
  PDM_FU=db.collection('erp_purflow').onSnapshot(function(sn){PDM_FLOW=sn.docs.map(function(d){return Object.assign({id:d.id},d.data());});redraw();},
    function(e){console.warn('발주확인 기록 읽기',e);PDM_FLOW=[];redraw();});
}
function pdmWho(){return ERP_USER?(ERP_USER.id||ERP_USER.mail||ERP_USER.uid):'';}
function pdmNum(n){if(n==null||n==='')return '';var x=Number(n);return isFinite(x)?x.toLocaleString('ko-KR',{maximumFractionDigits:4}):String(n);}
function pdmPoHead(p,extra){   /* 발주 카드 머리 = 발주번호 + 구매거래처 */
  return h('div',{},h('div',{class:'nt'},p.pono),h('dl',{},h('dt',{},'구매거래처'),h('dd',{},p.vendor),p.date?[h('dt',{},'요청일'),h('dd',{},p.date)]:null,extra||null));
}
function pdmPoRows(rows){   /* 발주 줄 = 영림원 이름 그대로 */
  return h('div',{class:'pdmrows'},rows.map(function(x){
    return h('dl',{},h('dt',{},'품명'),h('dd',{},x.cname),h('dt',{},'품번'),h('dd',{},x.ccode),x.cspec?[h('dt',{},'규격'),h('dd',{},x.cspec)]:null,x.unit?[h('dt',{},'단위'),h('dd',{},x.unit)]:null,
      h('dt',{},'발주수량'),h('dd',{},pdmNum(x.poqty)),h('dt',{},'납기요청일'),h('dd',{},x.duedate),h('dt',{},'창고'),h('dd',{},x.wh),
      x.io?[h('dt',{},'내외자구분'),h('dd',{},x.io)]:null,x.cur?[h('dt',{},'통화'),h('dd',{},x.cur)]:null,x.price!=null&&x.price!==''?[h('dt',{},'단가'),h('dd',{},pdmNum(x.price))]:null);}));
}
function pdmFMsg(k){return h('span',{class:'msg'+(PDM_FMSG.k===k&&PDM_FMSG.bad?' bad':''),role:'status'},PDM_FMSG.k===k?PDM_FMSG.t:'');}
/* v254 사장님 「네 영림원 입력대기상태도 좋겠ㄴ네요」 (안: 폼에 저장한 순간부터 구매처 박스에 「영림원 입력대기」 표시 · 「발주확인」 은 영림원 등록 뒤에만)
   입력대기 발주 = erp_purchases·erp_purords 문서 중 status 가 완료가 아닌 것(대기·진행중·오류·수정대기, 완료+ylwGone 은 원래 빠짐 · 지운 문서는 자료에 없음) · 그 구매처 줄만.
   발주확인 칸 위쪽에 따로(발주번호 없음 → 저장 시각 + 폼 문서 번호로 구분) · 표 = 「영림원 입력대기」(대기) 또는 폼 상태 이름 그대로 · 「발주확인」 흐리게(누를 수 없음) + 「영림원 등록 후 확인할 수 있습니다」.
   영림원 등록이 끝나 문서가 완료(발주번호 pos)되면 이 목록에서 빠지고 pdmOkList 에 들어가 저절로 누를 수 있게 됨. 겉 알림 건수엔 안 셈 — 흐린 「영림원 입력대기 N건」 만. */
function pdmPendList(v){var t=function(x){return String(x==null?'':x).trim();},out=[];
  ['purchases','purords'].forEach(function(k){(data[k]||[]).forEach(function(d){if(!d||!d.id||d.status==='완료'||STATUS.indexOf(d.status)<0||ylwGone(d))return;
    var rows=(d.rows||[]).filter(function(x){return x&&t(x.vendor)===v;});if(!rows.length)return;
    var po=(d.pos||[]).filter(function(q){return q&&t(q.vendor)===v;})[0];
    out.push({key:'erp_'+k+'/'+d.id,id:d.id,status:d.status,at:d.createdAt||'',vendor:v,pono:po?purTrim(po.pono):'',date:d.reqdate||d.podate||'',
      rows:rows.map(function(x){return {cname:x.cname||'',ccode:purTrim(x.ccode),cspec:x.cspec||'',unit:x.unit||'',poqty:Number(x.qty),duedate:x.duedate||'',wh:purTrim(x.wh)};})});});});
  return out.sort(function(a,b){return String(a.at).localeCompare(String(b.at));});}
function pdmPendTag(st){return st==='대기'?'영림원 입력대기':st;}
function pdmPendNote(v){var n=pdmHasPur(v)?pdmPendList(v).length:0;return n?h('span',{class:'pdmnone'},'영림원 입력대기 '+n+'건'):null;}
function pdmPendCard(q){
  var head=h('div',{},h('div',{class:'nt'},'저장 '+pdmWhen(q.at),h('span',{class:'pdmpend'+(q.status==='오류'?' bad':'')},pdmPendTag(q.status))),
    h('dl',{},h('dt',{},'구매거래처'),h('dd',{},q.vendor),q.date?[h('dt',{},'요청일'),h('dd',{},q.date)]:null,q.pono?[h('dt',{},'발주번호'),h('dd',{},q.pono)]:null,h('dt',{},'폼 문서'),h('dd',{},q.id)));
  return h('div',{class:'rowcard pdmpo pdmpendc'},head,pdmPoRows(q.rows),
    h('div',{class:'asmbar pdmact'},h('button',{type:'button',class:'btn primary small',disabled:true,'aria-disabled':'true'},'발주확인'),h('span',{class:'msg'},'영림원 등록 후 확인할 수 있습니다')));
}
function pdmOkView(v,redraw){
  var ps=pdmOkList(v);
  if(ps===undefined)return h('p',{class:'msg'},'불러오는 중…');
  var pend=pdmPendList(v).map(pdmPendCard);   /* v254 */
  if(!ps.length&&!pend.length)return h('div',{class:'empty'},'발주확인할 발주가 없습니다.');
  return h('div',{},pend,ps.map(function(p){var k='ok|'+p.pono;
    var bt=h('button',{type:'button',class:'btn primary small'},'발주확인');
    bt.addEventListener('click',function(){
      if(!confirm(p.pono+' 발주를 확인합니다.'))return;bt.disabled=true;PDM_FMSG={k:k,t:'',bad:false};
      if(!db){PDM_FMSG={k:k,t:'저장소 연결 없음',bad:true};redraw();return;}
      db.collection('erp_purflow').doc(p.pono).create({pono:p.pono,vendor:p.vendor,src:p.src,okAt:new Date().toISOString(),okBy:pdmWho(),okUid:ERP_USER?ERP_USER.uid:''})
        .then(function(ok){PDM_FMSG={k:k,t:ok?'':'이미 확인된 발주입니다.',bad:!ok};redraw();},function(e){console.warn(e);PDM_FMSG={k:k,t:'저장하지 못했습니다: '+errText(e),bad:true};bt.disabled=false;redraw();});});
    return h('div',{class:'rowcard pdmpo'},pdmPoHead(p),pdmPoRows(p.rows),h('div',{class:'asmbar pdmact'},bt,pdmFMsg(k)));}));
}
function pdmShipDl(p){   /* 창고마다 배송기사 공유·입고확인·납품완료 시각 */
  var ws=pdmWhs(p),one=ws.length===1,out=[];
  ws.forEach(function(w){var sh=pdmShipOf(p.pono,w),sf=one?'':' · '+w;if(!sh)return;
    out.push(h('dt',{},'배송기사 공유'+sf),h('dd',{},pdmWhen(sh.at)));
    if(sh.recv)out.push(h('dt',{},'입고확인'+sf),h('dd',{},pdmWhen(sh.recv.at)+(sh.recv.by?' · '+sh.recv.by:'')));
    if(sh.doneAt)out.push(h('dt',{},'납품완료'+sf),h('dd',{},pdmWhen(sh.doneAt)));});
  return out;
}
function pdmMakeView(v,redraw,done){   /* v238 생산중 — 발주확인 칸과 같은 내용 · v239 「배송기사 공유」(창고마다) · done = 납품완료 칸 */
  var ps=done==='done'?pdmDoneList(v):pdmMakeList(v,done);
  if(ps===undefined)return h('p',{class:'msg'},'불러오는 중…');
  var fb=null;if(done==='done'){ps=pdmFinShow('dl|'+v,ps);fb=pdmFinBar('dl|'+v,ps.length,redraw);}   /* v252 납품완료 = 최근 2주(+구매납품입력 완료 전) · 날짜검색 */
  if(!ps.length)return h('div',{},fb,h('div',{class:'empty'},done==='done'?'납품완료 발주가 없습니다.':done==='wait'?'납품대기 발주가 없습니다.':'생산중 발주가 없습니다.'));
  return h('div',{},fb,ps.map(function(p){var f=p.flow,k='sh|'+p.pono,ws=pdmWhs(p);
    var head=pdmPoHead(p,[h('dt',{},'발주확인'),h('dd',{},pdmWhen(f.okAt)+(f.okBy?' · '+f.okBy:''))].concat(pdmShipDl(p)));
    var recvs=ws.map(function(w){var sh=pdmShipOf(p.pono,w);return sh&&sh.recv?h('div',{},h('div',{class:'sub pdmsub'},'입고확인'+(ws.length>1?' · '+w:'')),pdmRecvRows(sh.recv)):null;}).filter(Boolean);
    if(done==='done'){   /* v243 구매납품입력 대기 상황 */
      var ds=ws.map(function(w){var sh=pdmShipOf(p.pono,w),d=sh&&(data.purdelvs||[]).filter(function(x){return x.id==='recv_'+sh.id;})[0];
        return [h('dt',{},'구매납품입력'+(ws.length>1?' · '+w:'')),h('dd',{},d?[d.status,d.dlvno].filter(Boolean).join(' · '):canCol('erp_purdelvs','w')?'…':'권한 없음')];});
      head.querySelector('dl').append.apply(head.querySelector('dl'),[h('dt',{},'납품완료일'),h('dd',{},p.day||'')].concat([].concat.apply([],ds)));   /* v252 */
      if(p.chg)head.querySelector('.nt').append(h('span',{class:'pdmfintag'},'수정'));
      return h('div',{class:'rowcard pdmpo'},head,recvs.length?recvs:pdmPoRows(p.rows));}
    if(done==='wait'){   /* v243 납품대기 — 발주수정 */
      var m0=pdmModOf(p.pono);   /* v249 사장님 「발주수정 페이지 차이 수량과 입고수량 숫자가 붉은색으로 깜박이게 해주세요」 — 누르기 전 깜박임, 누른 뒤 붉게만(임시) */
      recvs=ws.map(function(w){var sh=pdmShipOf(p.pono,w);return sh&&sh.recv?h('div',{},h('div',{class:'sub pdmsub'},'입고확인'+(ws.length>1?' · '+w:'')),pdmRecvRows(sh.recv,m0?'red':'blink')):null;}).filter(Boolean);
      var m=m0,mr=pdmModRows(p),mk='md|'+p.pono,bt=null;
      if(m)head.querySelector('dl').append(h('dt',{},'발주수정'),h('dd',{},[m.status,m.id.indexOf('mod_'+p.pono+'_recv')===0?'':'다른 발주수정'].filter(Boolean).join(' · ')));
      else if(mr.length){bt=h('button',{type:'button',class:'btn primary small',disabled:!(canCol('erp_pomods','w'))},'발주수정');
        bt.addEventListener('click',function(){
          if(!confirm(p.pono+' 발주수량을 '+mr.map(function(x){return (x.cname||x.ccode)+' '+pdmNum(x.curqty)+' → '+pdmNum(x.qty);}).join(', ')+'(으)로 고치는 발주수정을 저장합니다.'))return;
          bt.disabled=true;var sc=pdmSrc(p);
          db.collection('erp_pomods').doc('mod_'+p.pono+'_recv').create({pono:p.pono,vendor:p.vendor,rows:mr,status:'대기',agentNote:'',createdAt:new Date().toISOString(),route:routeOf(BYKEY.pomods),
            basis:'',dlvId:'',purId:sc.id,purCol:sc.col,ships:ws.map(function(w){var sh=pdmShipOf(p.pono,w);return sh?sh.id:'';}).filter(Boolean)})
            .then(function(ok){PDM_FMSG={k:mk,t:ok?'발주수정을 저장했습니다.':'이미 저장된 발주수정입니다.',bad:!ok};redraw();},function(e){console.warn(e);PDM_FMSG={k:mk,t:'저장하지 못했습니다: '+errText(e),bad:true};bt.disabled=false;redraw();});});}
      return h('div',{class:'rowcard pdmpo'},head,recvs,pdmReqBox(p,m),bt||PDM_FMSG.k===mk?h('div',{class:'asmbar pdmact'},bt,pdmFMsg(mk)):null);}   /* v248 단추 바로 위 수정 요청 글 */
    var bts=ws.map(function(w){var sh=pdmShipOf(p.pono,w);if(sh&&sh.doneAt)return null;
      var bt=h('button',{type:'button',class:'btn small'},'배송기사 공유'+(ws.length>1?' · '+w:''));
      bt.addEventListener('click',function(){bt.disabled=true;PDM_FMSG={k:k,t:'',bad:false};
        pdmShipEnsure(p,w).then(function(id){var u=pdmShipUrl(id,w),m=pdmShipMsg(p,w);   /* v240 공유 글 = 입고처·제품명(카톡 메시지) */
          var all=m.text+'\n'+u;   /* v242 사장님 「링크앞에 메세지가 안보이는데요?」 — url·title 을 따로 넘기면 카톡이 text 를 버림 → 글+링크를 text 한 덩어리로만 */
          if(navigator.share)return navigator.share({text:all}).then(function(){},function(){});
          return navigator.clipboard.writeText(all).then(function(){PDM_FMSG={k:k,t:'링크를 복사했습니다.',bad:false};},function(){PDM_FMSG={k:k,t:u,bad:false};});
        }).catch(function(e){console.warn(e);PDM_FMSG={k:k,t:'링크를 만들지 못했습니다.',bad:true};}).then(function(){bt.disabled=false;redraw();});});
      return bt;});
    return h('div',{class:'rowcard pdmpo'},head,recvs.length?recvs:pdmPoRows(p.rows),h('div',{class:'asmbar pdmact'},bts,pdmFMsg(k)));}));
}
function pdmInView(w,redraw){
  var ps=pdmInList(w);
  if(ps===undefined)return h('p',{class:'msg'},'불러오는 중…');
  if(!ps.length)return h('div',{},pdmScanBar(w,redraw),h('div',{class:'empty'},'입고대기 발주가 없습니다.'));   /* v246 빈 칸이어도 스캔 단추 그대로 */
  return h('div',{},pdmScanBar(w,redraw),ps.map(function(p){var k='in|'+p.pono+'|'+w,open=PDM_RCV&&PDM_RCV.k===k,f=p.flow,sk=PDM_SCAN[p.pono+'|'+w],sh=sk?(PDM_SHIPS||[]).filter(function(d){return d.id===sk;})[0]:null;   /* v239 스캔한 발주만 입고확인 */
    var head=pdmPoHead(p,[h('dt',{},'발주확인'),h('dd',{},pdmWhen(f.okAt)+(f.okBy?' · '+f.okBy:''))]);
    if(!open){
      var bt=h('button',{type:'button',class:'btn primary small',disabled:!sh},'입고확인');
      bt.addEventListener('click',function(){PDM_RCV={k:k,q:p.rows.map(function(x){return String(x.poqty);})};PDM_FMSG={k:'',t:'',bad:false};redraw();});
      return h('div',{class:'rowcard pdmpo'},head,pdmPoRows(p.rows),h('div',{class:'asmbar pdmact'},bt,pdmFMsg(k)));}
    /* 입고확인 단계 — 발주수량 · 입고수량(고침) · 차이 */
    var q=PDM_RCV.q,num=function(s){s=String(s==null?'':s).trim();if(s==='')return NaN;var n=Number(s);return isFinite(n)?n:NaN;};
    var dfOf=function(i){var n=num(q[i]);return isNaN(n)?null:Math.round((n-Number(p.rows[i].poqty||0))*100)/100;};
    var dfTxt=function(d){return d==null?'':d===0?'0':(d>0?'+':'')+pdmNum(d);};
    var sumEl=h('p',{class:'pdmdiff',role:'status'});
    var sumSet=function(){var n=0;p.rows.forEach(function(x,i){var d=dfOf(i);if(d)n++;});sumEl.textContent=n?'차이 '+n+'줄':'차이 없음';};
    var tb=h('tbody',{},p.rows.map(function(x,i){
      var dc=h('td',{'data-l':'차이',class:'pdmn'},dfTxt(dfOf(i)));
      var tr=h('tr',{class:dfOf(i)?'chg':null});
      var inp=h('input',{type:'number',class:'cprice',min:'0',step:'any',inputmode:'decimal','aria-label':x.cname+' 입고수량',value:q[i],'data-pdmi':String(i),
        on:{input:function(e){q[i]=e.target.value;var d=dfOf(i);dc.textContent=dfTxt(d);tr.className=d?'chg':'';sumSet();if(PDM_FMSG.k===k){PDM_FMSG={k:'',t:'',bad:false};var m=card.querySelector('.pdmact .msg');if(m){m.textContent='';m.className='msg';}}}}});
      var d=function(l,c,cls){return h('td',{'data-l':l,class:cls||null},c);};
      tr.append(d('품명',x.cname,'nm'),d('품번',x.ccode),d('규격',x.cspec),d('단위',x.unit),d('발주수량',pdmNum(x.poqty),'pdmn'),d('입고수량',inp),dc);
      return tr;}));
    sumSet();
    var COLS=['품명','품번','규격','단위','발주수량','입고수량','차이'];
    var ok=h('button',{type:'button',class:'btn primary small'},'확인'),no=h('button',{type:'button',class:'btn small'},'취소');
    no.addEventListener('click',function(){PDM_RCV=null;PDM_FMSG={k:'',t:'',bad:false};redraw();});
    ok.addEventListener('click',function(){
      var bad=p.rows.map(function(x,i){var n=num(q[i]);return isNaN(n)||n<0?x.cname||x.ccode:null;}).filter(Boolean);
      if(bad.length){PDM_FMSG={k:k,t:'입고수량을 확인하세요: '+bad.join(', '),bad:true};redraw();return;}
      var items=p.rows.map(function(x,i){return {ccode:x.ccode,cname:x.cname,cspec:x.cspec,unit:x.unit,poqty:Number(x.poqty||0),qty:num(q[i])};});
      var nd=items.filter(function(x){return Math.round((x.qty-x.poqty)*100)/100!==0;}).length;
      if(!confirm(p.pono+' '+w+' 입고확인'+(nd?' — 차이 '+nd+'줄':'')+'\n저장합니다.'))return;
      ok.disabled=no.disabled=true;
      if(!db){PDM_FMSG={k:k,t:'저장소 연결 없음',bad:true};redraw();return;}
      var rec={wh:w,at:new Date().toISOString(),by:pdmWho(),uid:ERP_USER?ERP_USER.uid:'',items:items};
      if(!sh){PDM_FMSG={k:k,t:'스캔한 발주가 아닙니다.',bad:true};redraw();return;}
      rec.ship=sh.id;   /* v239 같은 commit 에서 배송기사 발주서에도 입고수량을 적음 → 배송기사 「납품완료」가 켜짐 */
      db.updateAll([{c:'erp_purflow',id:p.pono},{c:'erp_purship',id:sh.id}],function(ds){var cur=ds[0],s2=ds[1];
          if(!cur||!cur.okAt||pdmRecvOf(cur,w)||!s2||s2.recv||s2.pono!==p.pono||s2.wh!==w)return null;
          return [{recv:(cur.recv||[]).concat([rec])},{recv:{at:rec.at,by:rec.by,items:items}}];})
        .then(function(done){PDM_RCV=null;if(done)delete PDM_SCAN[p.pono+'|'+w];PDM_FMSG={k:k,t:done?'':'이미 입고확인된 발주입니다.',bad:!done};redraw();},
          function(e){console.warn(e);PDM_FMSG={k:k,t:'저장하지 못했습니다: '+errText(e),bad:true};redraw();});});
    var card=h('div',{class:'rowcard pdmpo open'},head,h('div',{class:'sub pdmsub'},'입고확인'),
      h('div',{class:'ifbox pdmrcv'},h('div',{class:'tw'},h('table',{},h('thead',{},h('tr',{},COLS.map(function(t){return h('th',{},t);}))),tb))),
      sumEl,h('div',{class:'asmbar pdmact'},ok,no,pdmFMsg(k)));
    return card;}));
}
/* v245 사장님 「구매처 입고처 모든박스에 확인버튼이 활성화된  누를 대기상태인건이 있으면 각 박스표면 해당확인을 해야한다는 메세지가 보여지게 해주세요 아무확인건이 없는 상태라면 해당 확인이 없다는 메세지가 보이게 해주세요. 확인해야할 메시지 상태에서는 메세지가 하일라이트 되며 해당 확인을 하도록 유도해 주세요.」
   할 일(박스 겉) = 구매처: 「발주확인」 칸 발주(단추 발주확인) · 「납품대기」 칸에서 발주수정을 아직 안 누른 발주(단추 발주수정) / 입고처(창고 박스): 「입고대기」 발주(스캔 → 입고확인).
   건수 = 그 칸 단추가 보이는 발주 수(같은 목록 함수). 강조 = 폼 .podwarn(구매납품 「남음」 알약) · 누르면 그 칸으로. 없으면 흐린 「확인할 건 없음」. 구매처·입고처가 아닌 박스(조립·가공만)는 안 붙임. */
/* v246 사장님 「지금까지 만든 거래처별 박스는 해당 내용이 없어도 계속 빈박스 상태로 유지되게 해주세요. 지금까지 납품 논리로 발생된 모든 박스가 기본적으로 거래처 박스안에서 작업이 없더라도 유지 되어야 합니다.」
   칸 = 업체 분류 기준(자료 건수와 상관없이 늘): 구매처(`pdmHasPur` — 구매 단서가 있으면 조립·가공을 같이 해도) = 발주확인·생산중·납품대기·납품완료 · 입고처(`pdmIsWh` 창고) = 입고대기·입고완료대기 · 조립처(`pdmIsAsm`) = 링크 복사·공유 + 들어온 발주. 미정(단서 없음)만 칸 없음.
   v246 사장님 「입고처 수정된 발주가 있다면 구매처에서 수정확인 되어 완료가 될때까지 입고완료대기 박스에 남겨져 있어야 합니다.」 → 입고처 「입고완료대기」 = 그 창고 입고확인에서 입고수량을 고친 발주 중
   그 발주의 발주수정(erp_pomods)이 「완료」(입력 작업자가 영림원 구매발주 수정까지 넣음 — 임시)가 아닌 것. 입고처 단추 없음. */
function pdmHasPur(v){var ok=function(d){return d&&d.status!=='오류'&&!ylwGone(d);},t=function(x){return String(x==null?'':x).trim();},pur=false;
  (data.purprices||[]).filter(ok).forEach(function(d){if(t(d.vendor)===v)pur=true;});
  ['purords','purchases'].forEach(function(k){(data[k]||[]).filter(ok).forEach(function(d){(d.rows||[]).concat(d.pos||[]).forEach(function(r){if(r&&t(r.vendor)===v)pur=true;});});});
  return pur;}
var PDM_WH_DONE='입고완료대기';
function pdmRecvChanged(r){return !!(r&&(r.items||[]).some(function(x){return Math.round((Number(x.qty)-Number(x.poqty||0))*100)/100!==0;}));}
function pdmInDoneList(w){if(PDM_FLOW==null||PDM_SHIPS==null)return undefined;
  return pdmPurPos(true).map(function(p){var sh=pdmShipOf(p.pono,w);if(!sh||!pdmRecvChanged(sh.recv))return null;if(pdmModDone(p.pono))return null;
    return Object.assign({},p,{rows:p.rows.filter(function(x){return x.wh===w;}),flow:pdmFlowOf(p.pono),ship:sh,mod:pdmModOf(p.pono)});}).filter(Boolean);}
function pdmInDoneView(w){
  var ps=pdmInDoneList(w);
  if(ps===undefined)return h('p',{class:'msg'},'불러오는 중…');
  if(!ps.length)return h('div',{class:'empty'},'입고완료대기 발주가 없습니다.');
  return h('div',{},ps.map(function(p){var sh=p.ship,m=p.mod;
    var head=pdmPoHead(p,[h('dt',{},'입고확인'),h('dd',{},pdmWhen(sh.recv.at)+(sh.recv.by?' · '+sh.recv.by:'')),sh.doneAt?[h('dt',{},'납품완료'),h('dd',{},pdmWhen(sh.doneAt))]:null,
      h('dt',{},'구매처 발주수정'),h('dd',{},m?m.status:'발주수정 전')]);
    return h('div',{class:'rowcard pdmpo'},head,h('div',{class:'sub pdmsub'},'입고확인'),pdmRecvRows(sh.recv));}));
}
/* v251 사장님 「입고처 박스에 입고완료박스를 만들어 최근 2주일간 입고완료가 된건이 나타나게 해주세요. 그 이전건은 날짜검색으로 검색했을때만 나타나게 해주세요」
   입고완료(임시) = 그 창고 입고확인 기록(배송 문서 recv)이 있고 · 수량이 같으면 입고확인 저장 때(recv.at) · 고쳤으면 발주수정 완료(입고완료대기에서 빠진 때) = erp_purflow.modDoneAt
   (발주수정 문서에 완료 시각 칸이 없어 폼이 「완료」를 처음 본 때를 한 번 적음 · 못 적었으면 발주수정 요청 때). 입고완료대기에 있는 동안은 안 넣음.
   기본 = 오늘 포함 14일(오늘-13일 ~ 오늘) 최근 날짜 위 · 「보기」 = 고른 기간(앞뒤 날 포함)만 · 단추 없음. 자료는 폼이 읽는 범위(구매 자료 최근 90일) 안에서만. */
var PDM_WH_FIN='입고완료',PDM_FIN={},PDM_FINBUSY={};   /* v252 PDM_FIN[칸 열쇠] = {on,from,to} · 열쇠 'in|창고' 입고완료 · 'dl|구매처' 납품완료 */
function pdmDayAdd(n){var d=new Date();d.setDate(d.getDate()+n);return pdmYmd(d.toISOString());}
function pdmFinAt(p,sh,ch){   /* v252 완료 때(임시) — 같음 = 입고확인 때 · 고침 = 발주수정 완료 때(modDoneAt → 발주수정 요청 때 → 입고확인 때) */
  if(!ch)return sh.recv.at;var f=pdmFlowOf(p.pono),m=pdmModOf(p.pono);return (f&&f.modDoneAt)||(m&&m.createdAt)||sh.recv.at;}
function pdmFinList(w){if(PDM_FLOW==null||PDM_SHIPS==null)return undefined;
  return pdmPurPos(true).map(function(p){var sh=pdmShipOf(p.pono,w);if(!sh||!sh.recv||!sh.recv.at)return null;var ch=pdmRecvChanged(sh.recv);
    if(ch&&!pdmModDone(p.pono))return null;var at=pdmFinAt(p,sh,ch);
    return Object.assign({},p,{rows:p.rows.filter(function(x){return x.wh===w;}),flow:pdmFlowOf(p.pono),ship:sh,fin:at,day:pdmYmd(at),chg:ch});}).filter(Boolean)
    .sort(function(a,b){return String(b.fin).localeCompare(String(a.fin));});}
function pdmDoneDate(p){   /* v252 납품완료 칸에 들어간 때 = 창고마다 완료 때 중 늦은 것(고친 발주면 발주수정 완료 때) */
  var ch=pdmChanged(p),at='';pdmWhs(p).forEach(function(w){var sh=pdmShipOf(p.pono,w);if(!sh||!sh.recv||!sh.recv.at)return;var t=pdmFinAt(p,sh,ch);if(String(t)>at)at=String(t);});return at;}
function pdmDlvOpen(p){   /* v252 구매납품입력이 아직 「완료」가 아닌 창고가 있음(대기 문서가 아직 없어도) = 기본 목록에서 안 숨김 */
  return pdmWhs(p).some(function(w){var sh=pdmShipOf(p.pono,w),d=sh&&(data.purdelvs||[]).filter(function(x){return x.id==='recv_'+sh.id;})[0];return !d||d.status!=='완료';});}
function pdmDoneList(v){var l=pdmMakeList(v,'done');if(!l)return l;
  return l.map(function(p){var at=pdmDoneDate(p);return Object.assign(p,{fin:at,day:pdmYmd(at),chg:pdmChanged(p),keep:pdmDlvOpen(p)});})
    .sort(function(a,b){return String(b.fin).localeCompare(String(a.fin));});}
function pdmFinSt(k){return PDM_FIN[k]||(PDM_FIN[k]={on:false,from:pdmDayAdd(-13),to:pdmDayAdd(0)});}
function pdmFinShow(k,l){if(!l)return l;var o=pdmFinSt(k),a=o.on?o.from:pdmDayAdd(-13),b=o.on?o.to:pdmDayAdd(0);
  return l.filter(function(p){return (p.day>=a&&p.day<=b)||(!o.on&&p.keep);});}   /* 기본 = 오늘 포함 14일 + 할 일 남은 것 · 검색 = 그 기간만 */
function pdmFinSync(){   /* 고친 발주의 발주수정 완료를 처음 본 때 = erp_purflow.modDoneAt(없을 때만 한 번) */
  if(!db||PDM_FLOW==null||PDM_SHIPS==null||!canCol('erp_purflow','w'))return;
  pdmPurPos(true).forEach(function(p){var f=pdmFlowOf(p.pono);if(!f||f.modDoneAt||PDM_FINBUSY[p.pono]||!pdmChanged(p)||!pdmModDone(p.pono))return;PDM_FINBUSY[p.pono]=1;
    db.collection('erp_purflow').doc(p.pono).updateIf(function(c){return c.modDoneAt?null:{modDoneAt:new Date().toISOString()};})
      .catch(function(e){console.warn('입고완료 시각 못 적음',p.pono,e);delete PDM_FINBUSY[p.pono];});});
}
function pdmFinBar(k,n,redraw){   /* 날짜검색 줄(입고완료·납품완료 같은 모양) */
  var o=pdmFinSt(k),fi=h('input',{type:'date',value:o.from,'aria-label':'시작일'}),ti=h('input',{type:'date',value:o.to,'aria-label':'끝일'});
  var msg=h('span',{class:'msg'}),see=h('button',{type:'button',class:'btn small'},'보기');
  see.addEventListener('click',function(){if(!fi.value||!ti.value||fi.value>ti.value){msg.textContent='기간을 확인해 주세요.';msg.className='msg bad';return;}PDM_FIN[k]={on:true,from:fi.value,to:ti.value};redraw();});
  var back=o.on?h('button',{type:'button',class:'btn small',on:{click:function(){delete PDM_FIN[k];redraw();}}},'최근 2주'):null;
  return [h('div',{class:'oldrow pdmfinbar'},h('div',{class:'pdmfinday'},fi,h('span',{},'~'),ti),see,back,msg),h('div',{class:'lsinfo'},(o.on?o.from+' ~ '+o.to:'최근 2주')+' · '+n+'건')];}
function pdmFinView(w,redraw){
  var all=pdmFinList(w);
  if(all===undefined)return h('p',{class:'msg'},'불러오는 중…');
  var ps=pdmFinShow('in|'+w,all),bar=pdmFinBar('in|'+w,ps.length,redraw);
  if(!ps.length)return h('div',{},bar,h('div',{class:'empty'},'입고완료 발주가 없습니다.'));
  return h('div',{},bar,ps.map(function(p){var its=p.ship.recv.items||[];
    return h('div',{class:'rowcard pdmpo pdmfin'},h('div',{},h('div',{class:'nt'},p.pono,p.chg?h('span',{class:'pdmfintag'},'수정'):null),
      h('dl',{},h('dt',{},'입고완료일'),h('dd',{},p.day),h('dt',{},'구매처'),h('dd',{},p.vendor))),
      h('div',{class:'pdmrows'},its.map(function(x){return h('dl',{},h('dt',{},'품명'),h('dd',{},x.cname||x.ccode),h('dt',{},'발주수량'),h('dd',{},pdmNum(x.poqty)),h('dt',{},'입고수량'),h('dd',{},pdmNum(x.qty)));})));}));
}
/* v248 사장님 「구매처 발주수정 버튼 주변에 수정된 내용에 대해서 간략하게 메세지가 나타나게 해주세요. - 입고처명에 납품 중인 품명+발주수량이 입고수량으로 수정 요청중 입니다. 확인해 주세요. 이렇게」
   줄마다 「{입고처}에 납품 중인 {품명} {발주수량}{단위}이/가 {입고수량}{단위}으로/로 수정 요청중 입니다. 확인해 주세요.」 — 조사는 끝 글자 소리(한글 받침 · 숫자 · 영문 글자 이름)로.
   발주수정을 누른 뒤(임시) = 흐린 칸에 「… 수정 요청을 보냈습니다(발주수정 대기|진행중)」 · 완료면 「… 수정했습니다(발주수정 완료)」. */
function pdmJong(w){   /* 끝 소리 받침: 0 없음 · 1 있음 · 2 ㄹ */
  w=String(w||'').trim();var c=w.charAt(w.length-1);if(!c)return 0;var k=c.charCodeAt(0);
  if(k>=0xAC00&&k<=0xD7A3){var j=(k-0xAC00)%28;return j===0?0:j===8?2:1;}
  if(/[0-9]/.test(c))return {'0':1,'1':2,'2':0,'3':1,'4':0,'5':0,'6':1,'7':2,'8':2,'9':0}[c];
  c=c.toUpperCase();if(c==='L'||c==='R')return 2;if(c==='M'||c==='N')return 1;return 0;
}
function pdmIga(w){return w+(pdmJong(w)?'이':'가');}
function pdmRo(w){var j=pdmJong(w);return w+(j===1?'으로':'로');}
function pdmReqLines(p){var out=[];pdmWhs(p).forEach(function(w){var sh=pdmShipOf(p.pono,w);((sh&&sh.recv&&sh.recv.items)||[]).forEach(function(x){
    if(Math.round((Number(x.qty)-Number(x.poqty||0))*100)/100===0)return;var u=String(x.unit||'').trim();
    out.push({w:w,name:x.cname||x.ccode,a:pdmNum(x.poqty)+u,b:pdmNum(x.qty)+u});});});return out;}
function pdmReqBox(p,m){
  var ls=pdmReqLines(p);if(!ls.length)return null;
  var tail=!m?' 수정 요청중 입니다. 확인해 주세요.':m.status==='완료'?' 수정했습니다(발주수정 완료).':' 수정 요청을 보냈습니다(발주수정 '+m.status+').';
  return h('div',{class:'pdmreq'+(m?' sent':''),role:'status'},ls.map(function(l){return h('p',{},!m?h('span',{class:'pdmdot','aria-hidden':'true'}):null,
    h('span',{},l.w+'에 납품 중인 '+l.name+' '+pdmIga(l.a)+' '+pdmRo(l.b)+tail));}));
}
function pdmModAble(p){return !pdmModOf(p.pono)&&pdmModRows(p).length>0;}
function pdmTodo(v){   /* null = 구매처·입고처 아님 · undefined = 읽는 중 · [{stg,lab,n}] */
  var pur=pdmHasPur(v),wh=pdmIsWh(v),rq=pdmIsReq(v);if(!pur&&!wh&&!rq)return null;   /* v246 구매 단서면 구매처 · v266 가공·조립 = 구매품의 */
  var out=[],ok,wt,il;
  if(pur){ok=pdmOkList(v);wt=pdmMakeList(v,'wait');if(ok===undefined||wt===undefined)return undefined;
    out.push({stg:'발주확인',lab:'발주확인',n:ok.length},{stg:'납품대기',lab:'발주수정',n:wt.filter(pdmModAble).length});}
  if(wh){il=pdmInList(v);if(il===undefined)return undefined;out.push({stg:PDM_WH_STG,lab:'입고확인',n:il.length});}
  if(rq){var aw=vrApprWait(v);if(aw===undefined)return undefined;out.push({stg:PDM_APPR_STG,lab:'품의',n:aw.length});}   /* v266 */
  return out;
}
function pdmTodoMsg(t){return t.lab+' '+t.n+'건 — 확인해 주세요';}
/* v247 사장님 「박스에 확인내용 하일라이트 좀 동적으로…이쁘게좀」 — 파란 알림 점(가운데 점은 가만, 뒤 고리만 퍼짐) + 글 + 「›」, 그 박스는 은은한 파란 테두리 숨쉬기. 움직임 줄이기 설정이면 움직임 끔 */
function pdmCallKids(t){return [h('span',{class:'pdmdot','aria-hidden':'true'}),h('span',{class:'pdmct'},pdmTodoMsg(t)),h('span',{class:'pdmgo','aria-hidden':'true'},'›')];}
function pdmHot(root){Array.prototype.forEach.call(root.querySelectorAll('.pdmtodo'),function(e){var t=e.closest('.asmtile');if(t&&!t.classList.contains('open'))t.classList.add('pdmhot');});}
function pdmTodoNone(){return h('span',{class:'pdmnone'},'확인할 건 없음');}
var PDM_GO=null,PDM_TOP=null;
/* v323 사장님 11-22 「입력폼 구매발주납품 관리 업체중 자주사용하는 업체를 선택해서 메인에 보이게 하고 나머지업체는 모두보기에서 보이거나 어떤이벤트가 발생되었을때 메인에 나타났다가 이벤트 완료후 일주일이 지나면 다시 메인에서 사라지게 해줘」
   자주 쓰는 업체 = erp_pdmfav/<vrId(거래처)> {vendor, on, at, by} (박스 별 단추로 켜기/끄기 — 끄기도 on:false 로 남김, 지우지 않음) → 맥북·맥미니·다른 사람 같음.
   메인 = 자주 쓰는 업체 + 이벤트 업체(pdmEvt). 나머지 = 「모두보기」(누르면 아래에 모두). 업체 안 화면은 그대로.
   이벤트(폼에 이미 있는 자료만) — 진행 중: 발주확인 대기 · 생산중 · 납품대기 · 영림원 입력대기(구매발주 문서 완료 전) · 납품완료인데 구매납품입력 완료 전 · 입고대기 · 입고완료대기 · 구매발주요청·품의 열린 것(pdmReqOpen).
     완료 뒤 7일: 납품완료 때(pdmDoneDate) · 입고완료 때(pdmFinList fin) 중 늦은 것 + 7일 까지 메인. 완료 때 = 기존 v252 임시 기준(입고확인 recv.at, 고친 발주면 발주수정 완료 modDoneAt) 그대로.
     조립처 「들어온 발주」(erp_asmlink po)는 완료 상태 칸이 없어 이벤트로 안 셈(임시). */
var PDM_FAV=null,PDM_FAVU=null,PDM_ALL={},PDM_FAVERR={},PDM_EVT_DAYS=7;
function pdmFavWatch(redraw){if(PDM_FAVU){PDM_FAVU();PDM_FAVU=null;}PDM_FAV=null;if(!db)return;
  PDM_FAVU=db.collection('erp_pdmfav').onSnapshot(function(sn){PDM_FAV=sn.docs.map(function(d){return Object.assign({id:d.id},d.data());});redraw();},
    function(e){console.warn('자주 쓰는 업체 읽기',e);PDM_FAV=[];redraw();});}
function pdmIsFav(v){return (PDM_FAV||[]).some(function(d){return d.vendor===v&&d.on===true;});}
/* v367 사장님 11-28 「구매발주납품관리에 현재 구매 품이 실제 영림원에 등록된 업체 박스는 메인에 나타나게 해줘 현재 원장과 엣지 업체 품목이 등록되어 완료되어 있어」
   메인에 늘 = 구매단가등록(erp_purprices) 완료 문서(영림원에 없음 뺌)의 구매거래처. 11-28 = 신태광·양지데코·엘데코·재하기업·해피코·현준보드·현진산업(그 자재 모두 자재등록 완료). 자주 쓰는 업체·이벤트 규칙 그대로. */
function pdmIsReg(v){var t=function(x){return String(x==null?'':x).trim();};return (data.purprices||[]).some(function(d){return d&&d.status==='완료'&&!ylwGone(d)&&t(d.vendor)===v;});}
function pdmFavSet(v,on,redraw){if(!db)return;delete PDM_FAVERR[v];
  db.updateAll([{c:'erp_pdmfav',id:vrId(v)}],function(){return [{$set:{vendor:v,on:!!on,at:new Date().toISOString(),by:pdmWho()}}];})
    .then(function(){},function(e){PDM_FAVERR[v]=errText(e);redraw();});}
function pdmEvt(v){   /* {on:[이유], fin:'완료 때', until:Date|null} · 읽는 중이면 아는 것만 */
  var on=[],fin='',add=function(l,x){if(x&&x.length)on.push(l+' '+x.length);},late=function(t){t=String(t||'');if(t>fin)fin=t;};
  if(pdmHasPur(v)){add('발주확인',pdmOkList(v));add('생산중',pdmMakeList(v));add('납품대기',pdmMakeList(v,'wait'));add('영림원 입력대기',pdmPendList(v));
    var dl=pdmDoneList(v);(dl||[]).forEach(function(p){late(p.fin);});add('구매납품입력',(dl||[]).filter(function(p){return p.keep;}));}
  if(pdmIsWh(v)){add('입고대기',pdmInList(v));add('입고완료대기',pdmInDoneList(v));(pdmFinList(v)||[]).forEach(function(p){late(p.fin);});}
  add('구매발주요청',pdmReqOpen(v));
  var d=fin?new Date(fin):null,until=d&&!isNaN(d)?new Date(d.getTime()+PDM_EVT_DAYS*864e5):null;
  return {on:on,fin:fin,until:until&&until>new Date()?until:null};}
function pdmEvtTip(e){var a=e.on.slice();if(e.until)a.push('완료 '+pdmWhen(e.fin)+' → '+pdmWhen(e.until.toISOString())+' 까지');return a.join(' · ');}
/* v260 사장님 「거래처 박스를 발주서/ 입고/구매발주  로 나누어 발주서에는 들어온발주/입고에는 입고대기,입고완료대기,입고완료/구매발주에는 구매발주요청 박스가 나타나게 해주세요.」
   묶음 = 발주서(들어온 발주 · 조립처) · 입고(입고대기·입고완료대기·입고완료 · 창고) · 구매발주(구매발주요청 · pdmIsReq) · 발주·납품(발주확인·생산중·납품대기·납품완료 · 구매처 — 말씀에 없어 넷째 묶음, 임시).
   깊이 0 목록 · 1 업체 · 2 묶음 · 3 칸 — 한 단계 = 기록 한 칸(뒤로·거래처 홈·휴대폰 뒤로). */
var PDM_GRPS=['발주서','입고','구매발주','발주·납품'];
function pdmGrpOf(g){if(!g)return '';if(g===PDM_ASMO)return '생산발주';if(PDM_STAGES.indexOf(g)>=0)return '발주·납품';if(g===PDM_ASM_STG)return '발주서';if(g===PDM_WH_STG||g===PDM_WH_DONE||g===PDM_WH_FIN)return '입고';if(g===PDM_REQ_STG||g===PDM_APPR_STG)return '구매발주';return '';}
function pdmDepth(v,g,gr){return v?(g?3:gr?2:1):0;}
function pdmSt(d,v,gr,g){return {pdm:2,d:d,v:d>=1?v:'',gr:d>=2?gr:'',g:d>=3?g:''};}
function pdmHist(){var s=history.state,d=pdmDepth(PDM_ON,PDM_STG,PDM_GRP);return !!(s&&s.pdm===2&&s.d===d&&s.v===PDM_ON&&s.g===PDM_STG&&s.gr===PDM_GRP);}   /* v253 지금 화면 = 기록 맨 위 칸 · v260 묶음 */
function pdmHistSync(){if(pdmHist())return;var u=location.href,d=pdmDepth(PDM_ON,PDM_STG,PDM_GRP);   /* 메뉴에 들어올 때 기록을 지금 화면 깊이에 맞춤 */
  try{history.replaceState(pdmSt(0),'',u);for(var i=1;i<=d;i++)history.pushState(pdmSt(i,PDM_ON,PDM_GRP,PDM_STG),'',u);}catch(e){}}
window.addEventListener('popstate',function(e){var s=e.state;if(!s||!s.pdm)return;   /* v253 휴대폰 뒤로가기 = 한 단계 위 */
  PDM_ON=s.v||'';PDM_STG=s.g||'';PDM_GRP=s.gr||pdmGrpOf(PDM_STG);
  if(cur!=='pdm'){go('pdm');return;}
  if(pdmDraw){pdmDraw();if(PDM_TOP)PDM_TOP();}});
/* ---------- v382 제품별 ----------
   사장님 11-29 「그러지 말고 제품별 박스를 만들어 줘」. 박스 = 6 품목등록 품목자산분류 제품 · 완료 · 영림원에 있음(구매발주납품 관리 박스 꼴).
   박스 겉 = 제품명 · 품번 + 메뉴 7개 상태 색(그 제품 BOM 나무 안 품번의 문서를 모음: 오류 > 수정대기 > 진행중 > 대기 > 완료 · 문서 없음 = 점선). 마우스 = 건수.
   누르면(v385) 메뉴 7개 접힌 박스 — 펼치면 그 메뉴 문서 칸 이름·값 표(카드와 같은 칸 · 줄 있는 메뉴 = 줄마다 · 외주계약 = 이 제품 줄만 · BOM 나무 차례). 보이기만. */
var PGB_ON='',pgbDraw=null;
var PGB_M=[['items','품목',function(r){return [r.code];}],['materials','재공품',function(r){return [r.code];}],['boms','BOM',function(r){return [r.pcode];}],
  ['itemflows','공정흐름',function(r){return [r.code];}],['itemmats','소요자재',function(r){return [r.code];}],['itemwcs','워크센터',function(r){return [r.code];}],
  ['contracts','외주계약',function(r){return (r.rows||[]).map(function(x){return x&&x.pcode;});}]];
function pgbT(v){return String(v==null?'':v).trim();}
function pgbProds(){var seen={};return (data.items||[]).filter(function(x){var c=pgbT(x.code);if(x.status!=='완료'||ylwGone(x)||pgbT(x.asset)!=='제품'||!c||seen[c])return false;seen[c]=1;return true;})
  .sort(function(a,b){return pgbT(a.name||a.code).localeCompare(pgbT(b.name||b.code),'ko');});}
function pgbBom(){var bom={};(data.boms||[]).forEach(function(b){if(b.status==='오류'||ylwGone(b))return;var k=pgbT(b.pcode);(bom[k]=bom[k]||[]).push(b);});return bom;}
function pgbUnder(p,bom){var seen={};(function walk(c,d){if(!c||seen[c]||d>8)return;seen[c]=1;(bom[c]||[]).forEach(function(b){(b.rows||[]).forEach(function(x){walk(pgbT(x&&x.ccode),d+1);});});})(p,0);return seen;}
function pgbSt(m,set){var n={},tot=0;(data[m[0]]||[]).forEach(function(r){if(ylwGone(r)||!m[2](r).some(function(c){return set[pgbT(c)];}))return;var st=r.status||'대기';n[st]=(n[st]||0)+1;tot++;});
  var st=!tot?'없음':n['오류']?'오류':n['수정대기']?'수정대기':n['진행중']?'진행중':n['대기']?'대기':'완료';
  return {st:st,tip:m[1]+' · '+(tot?Object.keys(n).map(function(k){return k+' '+n[k];}).join(' · '):'문서 없음')};}
var PGB_OPEN={};   /* v385 「제품품번|메뉴」 → 펼침 */
var PGB_IMC=[['kind','구분'],['proc','투입공정'],['ccode','자재번호'],['cname','자재명'],['cspec','규격'],['inunit','투입단위'],['qn','소요량(분자)'],['qd','소요량(분모)'],['supply','조달구분'],['srev','반제품공정차수']];   /* 11 소요자재 카드 표와 같은 칸 */
function pgbOrder(p,bom){var o={},n=0;(function walk(c,d){if(!c||c in o||d>8)return;o[c]=n++;(bom[c]||[]).forEach(function(b){(b.rows||[]).forEach(function(x){walk(pgbT(x&&x.ccode),d+1);});});})(p,0);return o;}
function pgbRows(m,set,ord){   /* 그 메뉴 칸 이름·값만 → {cols:[이름], rows:[[값…, 상태]]} */
  var s=BYKEY[m[0]]||{},hf=(s.fields||[]).filter(function(f){return !f.noErp;}),rf=Array.isArray(s.rowFields)?s.rowFields.filter(function(f){return !f.noErp;}):[];
  var docs=(data[m[0]]||[]).filter(function(r){return !ylwGone(r)&&m[2](r).some(function(c){return set[pgbT(c)];});});
  var at=function(r){var a=m[2](r).map(function(c){c=pgbT(c);return c in ord?ord[c]:1e9;});return Math.min.apply(null,a.length?a:[1e9]);};
  docs.sort(function(a,b){return at(a)-at(b)||pgbT(a.proc).localeCompare(pgbT(b.proc),'ko')||(+a.rank||0)-(+b.rank||0);});
  var cols=hf.map(function(f){return f.label;}),out=[],st=function(r){return stOf(r);};
  var hv=function(r){return hf.map(function(f){return show(r[f.k]);});};
  if(m[0]==='itemmats'){cols=cols.concat(PGB_IMC.map(function(c){return c[1];}));
    docs.forEach(function(r){var L=(r.mats||[]).concat(r.wips||[]);if(!L.length)out.push(hv(r).concat(PGB_IMC.map(function(){return '';}),[st(r)]));
      L.forEach(function(x){out.push(hv(r).concat(PGB_IMC.map(function(c){return c[0]==='kind'?(x.wipProc?'재공품 ← '+x.wipProc:'자재'):show(x[c[0]]);}),[st(r)]));});});}
  else if(rf.length){cols=cols.concat(rf.map(function(f){return f.label;}));
    docs.forEach(function(r){(r.rows||[]).forEach(function(x){if(!x||(m[0]==='contracts'&&!set[pgbT(x.pcode)]))return;out.push(hv(r).concat(rf.map(function(f){return show(x[f.k]);}),[st(r)]));});});}
  else docs.forEach(function(r){out.push(hv(r).concat([st(r)]));});
  cols.push('상태');
  var keep=cols.map(function(c,i){return i===cols.length-1||out.some(function(row){return row[i]!=='';});});   /* 값 없는 칸 뺌 */
  return {cols:cols.filter(function(c,i){return keep[i];}),rows:out.map(function(row){return row.filter(function(v,i){return keep[i];});})};}
function pgbMenus(p,bom,set){
  var ord=pgbOrder(p,bom);
  return h('div',{class:'pgms'},PGB_M.map(function(m){var t=pgbSt(m,set),k=p+'|'+m[0];
    var d=h('details',{class:'pgm'},h('summary',{title:t.tip},h('b',{},m[1]),h('span',{class:'chip '+t.st},t.st)));
    var fill=function(){if(d._f)return;d._f=1;var R=pgbRows(m,set,ord);
      if(!R.rows.length){d.append(h('div',{class:'empty'},'없습니다.'));return;}
      var tw=h('div',{class:'tw lsheetbox'},h('table',{},h('thead',{},h('tr',{},R.cols.map(function(c,i){return h('th',{class:i?'':'lsh-m'},c);}))),
        h('tbody',{},R.rows.map(function(row){return h('tr',{},row.map(function(v,i){return i===row.length-1?h('td',{},h('span',{class:'chip '+v},v)):h('td',{class:(i?'':'lsh-m')+(String(v).length>24?' w':'')},v);}));}))));
      var hb=hbarFor(tw);d.append(hb,tw);requestAnimationFrame(function(){hb._sync();});};
    if(PGB_OPEN[k]){d.open=true;fill();}
    d.addEventListener('toggle',function(){PGB_OPEN[k]=d.open;if(d.open)fill();});
    return d;}));}
function renderPgb(){
  erpClear();staffDraw=null;
  var box=h('div',{class:'podbox asmq pgbx'});
  function draw(){
    if(!box.isConnected){if(pgbDraw===draw)pgbDraw=null;return;}
    var ps=pgbProds(),bom=pgbBom();
    if(PGB_ON&&!ps.some(function(x){return pgbT(x.code)===PGB_ON;}))PGB_ON='';
    var row=function(x){var c=pgbT(x.code),on=c===PGB_ON,set=pgbUnder(c,bom),el,sc=pgbT(x.state)==='폐기';   /* v390 폐기 = 회색 + 폐기 칩 */   /* v388 가로 한 줄 */
      var tog=function(){PGB_ON=on?'':c;draw();var r=box.querySelector('.pgrow[data-c="'+c.replace(/"/g,'\\"')+'"]');if(r){var y=r.getBoundingClientRect().top;if(y<0)window.scrollBy(0,y-8);}};
      var face=h('div',{class:'pgface',role:'button',tabindex:'0','aria-expanded':on?'true':'false',on:{click:tog,keydown:function(e){if(e.key==='Enter'||e.key===' '){e.preventDefault();tog();}}}},
        h('span',{class:'pgbt',title:pgbT(x.name)||c},pgbT(x.name)||c),sc?h('span',{class:'chip 폐기'},'폐기'):null,h('small',{class:'pgbc',title:c},c),
        h('span',{class:'pgsts'},PGB_M.map(function(m){var t=pgbSt(m,set);return h('span',{class:'chip '+t.st,title:t.tip},m[1]);})));
      el=h('div',{class:'pgrow'+(on?' open':'')+(sc?' scrap':''),'data-c':c},face,on?h('div',{class:'asmin'},pgbMenus(c,bom,set)):null);return el;};
    var cl=function(x){var v=pgbT(x.small),a=v.split(CLS_SEP).map(pgbT);if(a.length===3&&a[0])return a;   /* v388 6 품목등록 품목소분류 「대 > 중 > 소」 */
      var k=v&&(data.classes||[]).filter(function(r){return r.status!=='오류'&&!ylwGone(r)&&pgbT(r.kind)==='제상품'&&pgbT(r.name)===v;})[0];return k&&pgbT(k.big)?[pgbT(k.big),pgbT(k.mid),v]:null;};   /* v389 소분류 이름만 있으면 = 5 분류의 대·중 */
    var cmp=function(a,b){return a.localeCompare(b,'ko');};
    var withC=ps.filter(cl).sort(function(x,y){var p=cl(x),q=cl(y);return cmp(p[0],q[0])||cmp(p[1],q[1])||cmp(p[2],q[2])||cmp(pgbT(x.name),pgbT(y.name));}),noC=ps.filter(function(x){return !cl(x);});
    var out=[],pb=null,pm=null,psm=null;
    withC.forEach(function(x){var k=cl(x);
      if(k[0]!==pb){out.push(h('div',{class:'pgh pgh1'},k[0]));pb=k[0];pm=psm=null;}
      if(k[1]!==pm){out.push(h('div',{class:'pgh pgh2'},k[1]));pm=k[1];psm=null;}
      if(k[2]!==psm){out.push(h('div',{class:'pgh pgh3'},k[2]));psm=k[2];}
      out.push(row(x));});
    if(noC.length){out.push(h('div',{class:'pgh pgh1'},'분류 없음'));noC.forEach(function(x){out.push(row(x));});}
    box.replaceChildren(ps.length?h('div',{class:'pglist'},out):h('div',{class:'empty'},'등록 완료된 제품이 없습니다.'));}
  mainEl.replaceChildren(h('section',{class:'card'},h('div',{class:'stephead'},h('h2',{},BYKEY.pgb.title)),box));
  draw();pgbDraw=draw;}
function renderPdm(){
  erpClear();staffDraw=null;
  var box=h('div',{class:'podbox asmq'});
  var top1=function(){var y=box.getBoundingClientRect().top;if(y<0)window.scrollBy(0,y-8);};
  var go1=function(v,g,gr){g=g||'';gr=g?pdmGrpOf(g):(gr||'');if(!v)gr=g='';   /* v253 한 단계 = 기록 한 칸 → 휴대폰 뒤로가기도 한 단계 · v260 묶음(gr) 단계 */
    var d0=pdmDepth(PDM_ON,PDM_STG,PDM_GRP),d1=pdmDepth(v,g,gr),hs=pdmHist();
    var pre=d1===0||(v===PDM_ON&&(d1<2||gr===PDM_GRP));   /* 가는 곳이 지금 길의 윗단계 */
    if(hs&&d1<d0&&pre){history.go(d1-d0);return;}   /* 위로 = 기록을 되돌림(popstate 가 그림) */
    var same=d0===0||(v===PDM_ON&&(d0<2||gr===PDM_GRP));   /* 지금 길이 가는 곳의 윗단계 */
    PDM_ON=v;PDM_STG=g;PDM_GRP=gr;if(window.VB_PO_SUB)window.VB_PO_SUB.n='';   /* v460 발주관리 안 두 박스 = 들어올 때마다 처음 */
    try{var u=location.href;if(d1>d0){if(!same)history.replaceState(pdmSt(d0,v,gr,g),'',u);for(var i=d0+1;i<=d1;i++)history.pushState(pdmSt(i,v,gr,g),'',u);}else history.replaceState(pdmSt(d1,v,gr,g),'',u);}catch(e){}
    draw();top1();};
  PDM_GO=go1;PDM_TOP=top1;
  var navBar=function(){   /* v253 사장님 「각 거래처박스 뒤로가기 버튼 또는 각 거래처 홈으로 가기 버튼을 만들어 주세요.」 — 뒤로 = 한 단계 위 · 거래처 홈 = 그 업체 박스 처음(칸 화면에서만) */
    var bk=h('button',{type:'button',class:'btn pdmnavb',on:{click:function(){if(PDM_STG)go1(PDM_ON,'',PDM_GRP);else if(PDM_GRP)go1(PDM_ON);else go1('');}}},h('span',{'aria-hidden':'true'},'←'),'뒤로');   /* v260 칸 → 묶음 → 업체 → 목록 */
    var hm=PDM_STG||PDM_GRP?h('button',{type:'button',class:'btn pdmnavb',on:{click:function(){go1(PDM_ON);}}},h('span',{'aria-hidden':'true'},'⌂'),'거래처 홈'):null;
    var main1=!!PDM_ON&&!PDM_GRP&&!PDM_STG;   /* v482 거래처 박스 메인(본사 박스 포함)만 QR스캔 */
    if(!main1)return h('div',{class:'pdmnav'},bk,hm);var fr=document.createDocumentFragment();fr.append(h('div',{class:'pdmnav'},bk,hm,qrsBtn()),qrsEl());return fr;};   /* replaceChildren 은 배열을 못 받음 → 조각 */
  var viaC=function(){var g=PDM_VIA;return g&&PDM_ON&&PDM_ON!==PDM_HQ?[h('button',{type:'button',on:{click:function(){go1(PDM_HQ);}}},PDM_HQ),h('i',{},'›'),h('button',{type:'button',on:{click:function(){if(g===PDM_HQ_VM)go1(PDM_HQ);else go1(PDM_HQ,'',g);}}},g),h('i',{},'›')]:[];};   /* v422 거래처관리 = 본사 박스 안 */   /* v403 본사에서 들어온 거래처 = 경로에 본사 › 묶음 */
  var face=function(v,on){return vbFace(v,{on:on,go:function(){go1(on?'':v);},lead:favBtn(v),body:todo(v)});};   /* v403 거래처 박스 하나 · v233 분류 · v234 공정 · v245 할 일 */
  var favBtn=function(v){var f=pdmIsFav(v),ok=canCol('erp_pdmfav','w')&&PDM_FAV!=null,er=PDM_FAVERR[v];   /* v323 자주 쓰는 업체 켜기/끄기 */
    return h('button',{type:'button',class:'pdmfav'+(f?' on':'')+(er?' bad':''),'aria-pressed':f?'true':'false','aria-label':'자주 쓰는 업체',title:er||'자주 쓰는 업체',disabled:!ok,
      on:{click:function(e){e.stopPropagation();pdmFavSet(v,!f,redo);},keydown:function(e){e.stopPropagation();}}},f?'★':'☆');};
  var todo=function(v){if(!VB_OLD)return vbWaitNote(v);var t=pdmTodo(v);   /* v422 옛 할 일 알림 숨김 */if(t===null)return null;if(t===undefined)return h('div',{class:'pdmtodos'},h('span',{class:'pdmnone'},'…'));
    var on=t.filter(function(x){return x.n>0;});
    return h('div',{class:'pdmtodos'},on.length?on.map(function(x){return h('button',{type:'button',class:'pdmtodo',
      on:{click:function(e){e.stopPropagation();go1(v,x.stg);},keydown:function(e){e.stopPropagation();}}},pdmCallKids(x));}):pdmTodoNone(),pdmPendNote(v));};   /* v254 흐린 입력대기 */
  var stgTodo=function(v,g){var t=pdmTodo(v);if(!t)return t===undefined?h('span',{class:'pdmnone'},'…'):null;var x=t.filter(function(y){return y.stg===g;})[0];
    return h('div',{class:'pdmtodos'},x&&x.n>0?h('span',{class:'pdmtodo'},pdmCallKids(x)):pdmTodoNone());};   /* 칸 박스 겉 */
  function redo(){if(pdmDraw===draw)draw();}
  function hqDraw(){if(!VB_OLD){hqDraw2();return;}   /* v422 옛 본사 화면(구매발주·생산발주·조립발주) 숨김 */
    hqDrawOld();}
  function hqDraw2(){PDM_STG='';if(vbKindNames(PDM_HQ).indexOf(PDM_GRP)<0)PDM_GRP='';   /* v422 본사 = 구매·생산·납품 + 거래처관리(모든 거래처 박스) */
    if(PDM_GRP){var kn=PDM_GRP;   /* v425 종류 박스 안 */
      box.replaceChildren(navBar(),h('div',{class:'asmcrumb'},h('button',{type:'button',on:{click:function(){go1('');}}},'거래처'),h('i',{},'›'),h('button',{type:'button',on:{click:function(){go1(PDM_HQ);}}},PDM_HQ),h('i',{},'›'),h('b',{},kn)),
        h('div',{class:'asmgrid asmvg vbkp'},vbOpen(kn,{lab:false,go:function(){go1(PDM_HQ);}},vbKindPage(PDM_HQ,kn))));return;}
    var vs=vbEvtSort(vbList('pdm')),vm=vbOpen(PDM_HQ_VM,{lab:false},vs.length?h('div',{class:'asmgrid asmvg'},vs.map(function(v){return vbTile(v,{go:function(){PDM_VIA=PDM_HQ_VM;go1(v);},lead:favBtn(v),body:todo(v)});})):pdmTodoNone());
    box.replaceChildren(navBar(),h('div',{class:'asmcrumb'},h('button',{type:'button',on:{click:function(){go1('');}}},'거래처'),h('i',{},'›'),h('b',{},PDM_HQ)),
      h('div',{class:'asmgrid asmvg'},vbOpen(PDM_HQ,{lab:false,go:function(){go1('');}},h('div',{class:'asmgrid asmvg'},vbKindBoxes(PDM_HQ,function(n){go1(PDM_HQ,'',n);}).concat([vm])))));pdmHot(box);}
  function hqDrawOld(){   /* v402 본사 = 구매발주 · 생산발주 · v403 묶음 안 = 같은 거래처 박스(본사 관점) + 조립발주 */
    if(PDM_STG!==PDM_ASMO)PDM_STG='';if(PDM_STG)PDM_GRP=pdmGrpOf(PDM_STG);if(PDM_HQ_GRPS.indexOf(PDM_GRP)<0){PDM_GRP='';PDM_STG='';}
    var crumb=function(gr,last){var a=[h('button',{type:'button',on:{click:function(){go1('');}}},'거래처'),h('i',{},'›')];
      if(!gr)a.push(h('b',{},PDM_HQ));else{a.push(h('button',{type:'button',on:{click:function(){go1(PDM_HQ);}}},PDM_HQ),h('i',{},'›'));a.push(last?h('button',{type:'button',on:{click:function(){go1(PDM_HQ,'',gr);}}},gr):h('b',{},gr));if(last)a.push(h('i',{},'›'),h('b',{},last));}
      return h('div',{class:'asmcrumb'},a);};
    if(PDM_STG===PDM_ASMO){if(HQ_FR&&box.contains(HQ_FR)){var pk=box.querySelector('.hqpick');if(pk)pk.replaceChildren(hqPickRow()||'');var pl=box.querySelector('.hqpolist');if(pl)pl.replaceChildren(pdmPoList(PDM_HQ));return;}   /* v405 검색칸 iframe 은 그대로 두고 결과만 */
      HQ_FR=null;HQ_FW=null;HQ_PICK=null;
      box.replaceChildren(navBar(),crumb(PDM_GRP,PDM_ASMO),h('div',{class:'asmgrid asmvg'},vbOpen(PDM_ASMO,{lab:PDM_HQ,go:function(){go1(PDM_HQ,'',PDM_GRP);}},
        [pdmLinkBar(PDM_HQ),h('h3',{class:'asmsub'},'단품',h('span',{},HQ_ITEMS==null?'':HQ_ITEMS.length+'건')),hqItemTable(),h('h3',{class:'asmsub'},PDM_ASM_STG),h('div',{class:'hqpolist'},pdmPoList(PDM_HQ))])));return;}
    var tiles=function(gn){var vs=vbList(gn==='생산발주'?'hqprod':'hqpur'),out=[];
      if(gn==='생산발주')out.push(vbTile(PDM_ASMO,{lab:PDM_HQ,go:function(){go1(PDM_HQ,PDM_ASMO);},body:h('div',{class:'pdmtodos'},h('span',{class:'pdmnone'},HQ_ITEMS==null?'…':'단품 '+HQ_ITEMS.length))}));
      vs.forEach(function(v){out.push(vbTile(v,{go:function(){PDM_VIA=gn;go1(v);},lead:favBtn(v),body:todo(v)}));});return out;};
    if(PDM_GRP){var gn=PDM_GRP,ts=tiles(gn);
      box.replaceChildren(navBar(),crumb(gn),h('div',{class:'asmgrid asmvg'},vbOpen(gn,{lab:PDM_HQ,go:function(){go1(PDM_HQ);}},ts.length?h('div',{class:'asmgrid asmvg'},ts):pdmTodoNone())));pdmHot(box);return;}
    var gt=function(gn){var n=(gn==='생산발주'?1:0)+vbList(gn==='생산발주'?'hqprod':'hqpur').length,nm=(gn==='생산발주'?[PDM_ASMO]:[]).concat(vbList(gn==='생산발주'?'hqprod':'hqpur'));
      return h('div',{class:'asmtile pdmgrp'},h('div',{class:'asmface',role:'button',tabindex:'0',on:{click:function(){go1(PDM_HQ,'',gn);},keydown:function(e){if(e.key==='Enter'||e.key===' '){e.preventDefault();go1(PDM_HQ,'',gn);}}}},
        h('b',{class:'asmtt'},gn),h('span',{class:'asmn2'},String(n)),n?h('ul',{class:'asmnames'},nm.map(function(x){return h('li',{},x);})):pdmTodoNone()));};
    box.replaceChildren(navBar(),crumb(''),h('div',{class:'asmgrid asmvg'},vbOpen(PDM_HQ,{lab:false,go:function(){go1('');}},h('div',{class:'asmgrid2 pdmgrps'},PDM_HQ_GRPS.map(gt)))));}
  function draw(){
    if(!box.isConnected){if(pdmDraw===draw)pdmDraw=null;pdmStop();qrsClose();return;}   /* v233 다른 메뉴로 갔으면 그만 · v236 링크 읽기도 끊음 · v482 QR스캔도 닫음 */
    if(!PDM_ON||PDM_GRP||PDM_STG)qrsClose();   /* v482 거래처 박스 메인을 떠나면 카메라·발주서 닫음 */
    if(PDM_ON&&PDM_ON!==PDM_HQ&&vbList('pdm').indexOf(PDM_ON)<0&&PDM_HQ_PROD.indexOf(PDM_ON)<0)PDM_ON='';if(!PDM_ON)PDM_VIA='';
    if(PDM_ON===PDM_HQ){hqDraw();return;}   /* v402 본사 */
    var pur=!!PDM_ON&&pdmHasPur(PDM_ON),asm=!!PDM_ON&&pdmIsAsm(PDM_ON),wh=!!PDM_ON&&pdmIsWh(PDM_ON);   /* v237 창고 박스 = 입고대기 */
    var rq=!!PDM_ON&&(pdmIsReq(PDM_ON)||mixRowsOf(PDM_ON).length>0);
    if(!VB_OLD)pur=asm=wh=rq=false;   /* v422 옛 묶음·단계 숨김 */   /* v319 구매+가공품목 있는 거래처도 */   /* v255 구매발주요청 = 구매 전용·미정 빼고 */
    if(!((pur&&PDM_STAGES.indexOf(PDM_STG)>=0)||(rq&&(PDM_STG===PDM_REQ_STG||PDM_STG===PDM_APPR_STG))||(asm&&PDM_STG===PDM_ASM_STG)||(wh&&(PDM_STG===PDM_WH_STG||PDM_STG===PDM_WH_DONE||PDM_STG===PDM_WH_FIN))))PDM_STG='';
    if(PDM_STG)PDM_GRP=pdmGrpOf(PDM_STG);
    var grs=!VB_OLD?(PDM_ON?vbKindNames(PDM_ON):[]):PDM_ON?PDM_GRPS.filter(function(x){return x==='발주서'?asm:x==='입고'?wh:x==='구매발주'?rq:pur;}):[];   /* v260 업체 분류로 묶음(0건이어도) */
    if(grs.indexOf(PDM_GRP)<0){PDM_GRP='';PDM_STG='';}
    if(PDM_SCANEL&&PDM_STG!==PDM_WH_STG)pdmScanStop();   /* v239 입고대기를 떠나면 카메라 끔 */
    if(PDM_RCV&&PDM_RCV.k.indexOf('in|')===0&&!(PDM_STG===PDM_WH_STG&&PDM_RCV.k.slice(PDM_RCV.k.lastIndexOf('|')+1)===PDM_ON))PDM_RCV=null;   /* 다른 박스로 가면 입고확인 단계 닫음 */
    pdmItemSync();pdmDlvSync();pdmFinSync();vbRcvSync();   /* v487 납품완료대기 → 구매납품입력 대기 */   /* v251 입고완료 시각 */   /* v243 납품완료 → 구매납품입력 대기 */
    if(!PDM_ON){   /* v323 메인 = 자주 쓰는 업체 + 이벤트 업체 · 나머지 = 모두보기 */
      var sd={},ev={};PDM_SIDES.forEach(function(x){sd[x[0]]={mn:[],rs:[]};});vbList('pdm').forEach(function(v){var e=pdmEvt(v);ev[v]=e;var o=sd[pdmSide(v)];(pdmIsFav(v)||pdmIsReg(v)||e.on.length||e.until?o.mn:o.rs).push(v);});   /* v400 생산발주·구매발주 나눔 */
      var tile=function(v){var e=ev[v],x=!pdmIsFav(v)&&(e.on.length||e.until);return vbTile(v,{cls:x?'pdmevt':'',title:pdmEvtTip(e),go:function(){go1(v);},lead:favBtn(v),body:todo(v)});};   /* v403 */
      var side=function(x){var k=x[0],o=sd[k],al=!!PDM_ALL[k];if(k==='none'&&!o.mn.length&&!o.rs.length)return null;   /* 미정 = 있을 때만 */
        var all=o.rs.length?h('button',{type:'button',class:'btn pdmallb','aria-expanded':al?'true':'false',on:{click:function(){PDM_ALL[k]=!al;draw();}}},'모두보기',h('span',{class:'pdmalln'},String(o.rs.length)),h('span',{'aria-hidden':'true'},al?'▴':'▾')):null;
        return h('div',{class:'asmtile asmv open pdmside'},h('div',{class:'asmface',title:x[2]},h('b',{class:'asmtt asmvt'},x[1]),h('span',{class:'asmn2'},String(o.mn.length+o.rs.length))),
          h('div',{class:'asmin'},o.mn.length?h('div',{class:'asmgrid asmvg'},o.mn.map(tile)):'',all||'',al&&o.rs.length?h('div',{class:'asmgrid asmvg pdmrest'},o.rs.map(tile)):''));};
      var hq=h('div',{class:'asmtile asmv open pdmside'},h('div',{class:'asmface'},h('b',{class:'asmtt asmvt'},PDM_HQ)),h('div',{class:'asmin'},h('div',{class:'asmgrid asmvg'},
        vbTile(PDM_HQ,{lab:false,go:function(){go1(PDM_HQ);},body:!VB_OLD?vbWaitNote(PDM_HQ):h('ul',{class:'asmnames'},VB_OLD?PDM_HQ_GRPS.map(function(g){return h('li',{},g+' '+((g==='생산발주'?1:0)+vbList(g==='생산발주'?'hqprod':'hqpur').length));}):['구매','생산','납품',VB_PO,PDM_HQ_VM+' '+vbList('pdm').length].map(function(g){var w=g===VB_PO?vbPoWaitN(PDM_HQ):0;return h('li',{},g,w?h('span',{class:'vbwait'},String(w)):null);}))}))));   /* v422 */   /* v402 본사 박스 */   /* v454 사장님 「본사 박스 표면에 이벤트가 없는 메뉴표기는 삭제하세요」 — 겉 = 이름 + 남은 건(「발주관리 N」, 다른 거래처 박스와 같은 칩)만 */
      box.replaceChildren(h('div',{class:'asmgrid asmvg'},[hq].concat(PDM_SIDES.map(side).filter(Boolean))));pdmHot(box);return;}
    if(PDM_STG){   /* v231 단계 박스를 누르면 그 박스만 */
      var sf=h('div',{class:'asmface',role:'button',tabindex:'0','aria-expanded':'true',on:{click:function(){go1(PDM_ON,'',PDM_GRP);},keydown:function(e){if(e.key==='Enter'||e.key===' '){e.preventDefault();go1(PDM_ON,'',PDM_GRP);}}}},h('b',{class:'asmtt asmvt'},PDM_STG));   /* v260 칸 머리 = 묶음으로 */
      var vn=PDM_ON,inner=PDM_STG===PDM_REQ_STG?h('div',{class:'asmin'},pdmReqView(vn,redo)):PDM_STG===PDM_APPR_STG?h('div',{class:'asmin'},pdmApprView(vn,redo,false)):PDM_STG===PDM_ASM_STG?h('div',{class:'asmin'},pdmPoList(vn)):PDM_STG===PDM_WH_STG?h('div',{class:'asmin'},pdmInView(vn,redo)):PDM_STG===PDM_WH_DONE?h('div',{class:'asmin'},pdmInDoneView(vn)):PDM_STG===PDM_WH_FIN?h('div',{class:'asmin'},pdmFinView(vn,redo)):PDM_STG==='발주확인'?h('div',{class:'asmin'},pdmOkView(vn,redo)):PDM_STG==='생산중'?h('div',{class:'asmin'},pdmMakeView(vn,redo)):PDM_STG==='납품대기'?h('div',{class:'asmin'},pdmMakeView(vn,redo,'wait')):PDM_STG==='납품완료'?h('div',{class:'asmin'},pdmMakeView(vn,redo,'done')):null;   /* v238 생산중 */   /* v236 들어온 발주 · v237 발주확인·입고대기 */
      var fa=document.activeElement,fi=fa&&box.contains(fa)&&fa.getAttribute('data-pdmi'),fs=fi!=null&&fi!==false?[fa.selectionStart,fa.selectionEnd]:null;   /* 다시 그려도 입고수량 칸 커서 그대로 */
      box.replaceChildren(navBar(),h('div',{class:'asmcrumb'},h('button',{type:'button',on:{click:function(){go1('');}}},'거래처'),h('i',{},'›'),viaC(),h('button',{type:'button',on:{click:function(){go1(vn);}}},vn),h('i',{},'›'),h('button',{type:'button',on:{click:function(){go1(vn,'',PDM_GRP);}}},PDM_GRP),h('i',{},'›'),h('b',{},PDM_STG)),
        h('div',{class:'asmgrid asmvg'},h('div',{class:'asmtile open'},sf,inner)));
      if(fi!=null&&fi!==false){var ni=box.querySelector('input[data-pdmi="'+fi+'"]');if(ni){ni.focus();try{ni.setSelectionRange(fs[0],fs[1]);}catch(e){}}}
      return;}
    var T={},N={},put=function(gr,g,n,t){(T[gr]||(T[gr]=[])).push(t);(N[gr]||(N[gr]=[])).push(g+' '+(n===undefined?'…':n));};   /* v260 칸을 묶음마다 모음 */
    if(pur)PDM_STAGES.forEach(function(g){   /* v231 구매 전용 업체 안 단계 박스 셋(비움) */
      var ol=g==='발주확인'?pdmOkList(PDM_ON):g==='생산중'?pdmMakeList(PDM_ON):g==='납품대기'?pdmMakeList(PDM_ON,'wait'):g==='납품완료'?pdmFinShow('dl|'+PDM_ON,pdmDoneList(PDM_ON)):null;   /* v252 겉도 기본 목록(최근 2주 + 할 일 남은 것) */   /* v237 발주확인 대기 건수·품명 · v238 생산중 */
      put('발주·납품',g,ol&&ol.length,h('div',{class:'asmtile'},h('div',{class:'asmface',role:'button',tabindex:'0',on:{click:function(){go1(PDM_ON,g);},keydown:function(e){if(e.key==='Enter'||e.key===' '){e.preventDefault();go1(PDM_ON,g);}}}},h('b',{class:'asmtt'},g),
        g==='발주확인'||g==='생산중'||g==='납품대기'||g==='납품완료'?[h('span',{class:'asmn2'},ol===undefined?'…':String(ol.length)),stgTodo(PDM_ON,g),g==='발주확인'?pdmPendNote(PDM_ON):null,h('ul',{class:'asmnames'},(ol||[]).slice(0,6).map(function(p){return h('li',{},String((p.rows[0]||{}).cname||p.pono));}))]:null)));});
    if(asm){   /* v236 조립업체 = 링크 복사·공유 + 「들어온 발주」 박스 */
      var ps=pdmPos(PDM_ON),g=PDM_ASM_STG;
      var at=h('div',{class:'asmtile'},h('div',{class:'asmface',role:'button',tabindex:'0',
        on:{click:function(){go1(PDM_ON,g);},keydown:function(e){if(e.key==='Enter'||e.key===' '){e.preventDefault();go1(PDM_ON,g);}}}},
        h('b',{class:'asmtt'},g),h('span',{class:'asmn2'},ps===undefined?'…':String(ps.length)),ps&&!ps.length?pdmTodoNone():null,h('ul',{class:'asmnames'},(ps||[]).slice(0,6).map(function(p){return h('li',{},String(p.name||''));}))));
      put('발주서',g,ps&&ps.length,at);   /* v260 링크 단추는 발주서 묶음 안 */
    }
    if(wh){   /* v237 창고 박스 = 「입고대기」(발주확인된 구매발주 중 줄 창고가 이 박스) */
      var il=pdmInList(PDM_ON),wt=h('div',{class:'asmtile'},h('div',{class:'asmface',role:'button',tabindex:'0',
        on:{click:function(){go1(PDM_ON,PDM_WH_STG);},keydown:function(e){if(e.key==='Enter'||e.key===' '){e.preventDefault();go1(PDM_ON,PDM_WH_STG);}}}},
        h('b',{class:'asmtt'},PDM_WH_STG),h('span',{class:'asmn2'},il===undefined?'…':String(il.length)),stgTodo(PDM_ON,PDM_WH_STG),h('ul',{class:'asmnames'},(il||[]).slice(0,6).map(function(p){return h('li',{},String((p.rows[0]||{}).cname||p.pono));}))));
      var dl2=pdmInDoneList(PDM_ON),dt=h('div',{class:'asmtile'},h('div',{class:'asmface',role:'button',tabindex:'0',   /* v246 입고완료대기 */
        on:{click:function(){go1(PDM_ON,PDM_WH_DONE);},keydown:function(e){if(e.key==='Enter'||e.key===' '){e.preventDefault();go1(PDM_ON,PDM_WH_DONE);}}}},
        h('b',{class:'asmtt'},PDM_WH_DONE),h('span',{class:'asmn2'},dl2===undefined?'…':String(dl2.length)),stgTodo(PDM_ON,PDM_WH_DONE),h('ul',{class:'asmnames'},(dl2||[]).slice(0,6).map(function(p){return h('li',{},String((p.rows[0]||{}).cname||p.pono));}))));
      var fl=pdmFinShow('in|'+PDM_ON,pdmFinList(PDM_ON)),ft=h('div',{class:'asmtile'},h('div',{class:'asmface',role:'button',tabindex:'0',   /* v251 입고완료(최근 2주) */
        on:{click:function(){go1(PDM_ON,PDM_WH_FIN);},keydown:function(e){if(e.key==='Enter'||e.key===' '){e.preventDefault();go1(PDM_ON,PDM_WH_FIN);}}}},
        h('b',{class:'asmtt'},PDM_WH_FIN),h('span',{class:'asmn2'},fl===undefined?'…':String(fl.length)),h('div',{class:'pdmtodos'},h('span',{class:'pdmnone'},fl===undefined?'…':'최근 2주 '+fl.length+'건')),h('ul',{class:'asmnames'},(fl||[]).slice(0,6).map(function(p){return h('li',{},String((p.rows[0]||{}).cname||p.pono));}))));
      put('입고',PDM_WH_STG,il&&il.length,wt);put('입고',PDM_WH_DONE,dl2&&dl2.length,dt);put('입고',PDM_WH_FIN,fl&&fl.length,ft);
    }
    if(rq){var rq1=pdmReqOpen(PDM_ON);put('구매발주',PDM_REQ_STG,rq1&&rq1.length,pdmReqTile(PDM_ON,go1));var aw=vrApprWait(PDM_ON);put('구매발주',PDM_APPR_STG,aw&&aw.length,pdmApprTile(PDM_ON,go1));}   /* v266 구매품의 칸 */   /* v255 구매발주요청 칸(빈 칸도 늘) */
    if(!VB_OLD&&PDM_GRP){var kn=PDM_GRP;   /* v425 종류 박스 안 = 검색 페이지 */
      box.replaceChildren(navBar(),h('div',{class:'asmcrumb'},h('button',{type:'button',on:{click:function(){go1('');}}},'거래처'),h('i',{},'›'),viaC(),h('button',{type:'button',on:{click:function(){go1(PDM_ON);}}},PDM_ON),h('i',{},'›'),h('b',{},kn)),
        h('div',{class:'asmgrid asmvg vbkp'},vbOpen(kn,{lab:false,go:function(){go1(PDM_ON);}},vbKindPage(PDM_ON,kn))));return;}
    if(PDM_GRP){var gn=PDM_GRP,gf=h('div',{class:'asmface',role:'button',tabindex:'0','aria-expanded':'true',on:{click:function(){go1(PDM_ON);},keydown:function(e){if(e.key==='Enter'||e.key===' '){e.preventDefault();go1(PDM_ON);}}}},h('b',{class:'asmtt asmvt'},gn));   /* v260 묶음 화면 */
      box.replaceChildren(navBar(),h('div',{class:'asmcrumb'},h('button',{type:'button',on:{click:function(){go1('');}}},'거래처'),h('i',{},'›'),viaC(),h('button',{type:'button',on:{click:function(){go1(PDM_ON);}}},PDM_ON),h('i',{},'›'),h('b',{},gn)),
        h('div',{class:'asmgrid asmvg'},h('div',{class:'asmtile asmv open'},gf,h('div',{class:'asmin'},gn==='발주서'?pdmLinkBar(PDM_ON):null,h('div',{class:'asmgrid2'},T[gn]||[])))));
      pdmHot(box);return;}
    var gt=function(gn){   /* 묶음 박스 겉 = 칸 이름·건수 + 그 묶음 칸 할 일 알림(v245·v247 모양) */
      var t=pdmTodo(PDM_ON),mine=t?t.filter(function(x){return pdmGrpOf(x.stg)===gn;}):[],on=mine.filter(function(x){return x.n>0;});
      var td=t===undefined&&(gn==='입고'||gn==='발주·납품')?h('div',{class:'pdmtodos'},h('span',{class:'pdmnone'},'…')):mine.length?h('div',{class:'pdmtodos'},on.length?on.map(function(x){return h('button',{type:'button',class:'pdmtodo',
        on:{click:function(e){e.stopPropagation();go1(PDM_ON,x.stg);},keydown:function(e){e.stopPropagation();}},title:pdmTodoMsg(x)},h('span',{class:'pdmdot','aria-hidden':'true'}),h('span',{class:'pdmct'},x.lab+' '+x.n+'건'),h('span',{class:'pdmgo','aria-hidden':'true'},'›'));}):pdmTodoNone(),gn==='발주·납품'?pdmPendNote(PDM_ON):null):null;   /* v260 좁은 묶음 박스 = 짧은 알림 글 */
      return h('div',{class:'asmtile pdmgrp'},h('div',{class:'asmface',role:'button',tabindex:'0',on:{click:function(){go1(PDM_ON,'',gn);},keydown:function(e){if(e.key==='Enter'||e.key===' '){e.preventDefault();go1(PDM_ON,'',gn);}}}},
        h('b',{class:'asmtt'},gn),td,h('ul',{class:'asmnames'},(N[gn]||[]).map(function(x){return h('li',{},x);}))));};
    var stg=VB_OLD&&grs.length?h('div',{class:'asmin'},h('div',{class:'asmgrid2 pdmgrps'},grs.map(gt))):'';
    if(VB_OLD&&PDM_VIA&&PDM_HQ_GRPS.indexOf(PDM_VIA)>=0){   /* v407 본사 관점 = 거래처별 품목 검색 · iframe 은 그대로 두고 겉·묶음·결과만 다시 */
      var vt=box.querySelector('.hqvtile');
      if(vt&&HQV.fr&&HQV.v===PDM_ON&&HQV.side===PDM_VIA&&vt.contains(HQV.fr)){vt.replaceChild(face(PDM_ON,true),vt.children[0]);vt.replaceChild(stg||h('span',{hidden:true}),vt.children[1]);
        var vp=vt.querySelector('.hqvpick');if(vp)vp.replaceChildren(hqvPickRow()||'');pdmHot(box);return;}
      box.replaceChildren(navBar(),h('div',{class:'asmcrumb'},h('button',{type:'button',on:{click:function(){go1('');}}},'거래처'),h('i',{},'›'),viaC(),h('b',{},PDM_ON)),
        h('div',{class:'asmgrid asmvg'},h('div',{class:'asmtile asmv open hqvtile'},face(PDM_ON,true),stg||h('span',{hidden:true}),hqvSection(PDM_ON,PDM_VIA))));
      pdmHot(box);return;}
    box.replaceChildren(navBar(),h('div',{class:'asmcrumb'},h('button',{type:'button',on:{click:function(){go1('');}}},'거래처'),h('i',{},'›'),viaC(),h('b',{},PDM_ON)),
      h('div',{class:'asmgrid asmvg'},h('div',{class:'asmtile asmv open'},face(PDM_ON,true),VB_OLD?stg:h('div',{class:'asmin'},h('div',{class:'asmgrid asmvg'},vbKindBoxes(PDM_ON,function(n){go1(PDM_ON,'',n);}))))));   /* v422 종류별 박스 */
    pdmHot(box);   /* v247 */
  }
  mainEl.replaceChildren(h('section',{class:'card'},h('div',{class:'stephead'},h('h2',{},BYKEY.pdm.title)),box));
  pdmHistSync();   /* v253 */
  draw();pdmDraw=draw;   /* v233 등록 자료가 바뀌면 분류·단계 박스 다시 */
  pdmWatch(function(){if(pdmDraw===draw)draw();});   /* v236 링크·들어온 발주 */
  pdmShipWatch(redo);   /* v239 배송기사 공유 */
  pdmFlowWatch(redo);   /* v237 발주확인·입고확인 기록(pdmWatch 가 pdmStop 을 부르므로 그 뒤에) */
  pdmFavWatch(redo);   /* v323 자주 쓰는 업체 */
  hqItemWatch(redo);   /* v403 본사 조립발주 단품 */
  vrWatch(redo,true);   /* v255 발주권한·구매발주요청 */
}
/* ---------- v255 구매발주요청 · 거래처별 발주권한관리 · 아이디관리 ----------
   사장님 11-15 「…실제 그 자재를 사용하는 업체에서 실제사용량을 보고 요청하는경우가 있습니다. 주로 구매업체를 제외한 나머지 가공 조립 업체가 이에 해당합니다.
   각 거래처박스에 구매발주요청메뉴를 만들어 보드/엣지필름/기타부자재 각섹션별 발주요청을 드롭다운으로 가능하게 해주세요. 거래처별 발주가능 품목을 따로 지정할 수 있도록 입력폼에 관리자메뉴를 만들어
   이곳에서 현재의 담당자관리/거래처별 발주권한관리/아이디관리 를 할 수 있도록 해주세요.」
   구역(임시 기준, vrSecOf) = 구매 품번 목록(purPlates = 4 품목등록·5 자재등록 완료 + 품목자산분류 구매용)의 소분류 경로 「대 > 중 > 소」:
     중분류(맨 앞 T 뺌) 엣지필름 = 엣지필름 · 대분류(맨 앞 T 뺌) 보드 = 보드 · 그 밖 = 기타부자재.
   발주권한 = erp_vperms/<거래처> {vendor, board[], edge[], etc[] (품번), at, by} — 관리자만 저장(관리자 메뉴).
   요청 = erp_vreqs/<자동> {vendor, sec, secName, rows[{ccode,cname,cspec,unit,qty,duedate,memo}], at, by, uid} — status 칸 없음(입력 작업자 대기가 아님).
     담당자가 「구매요청 저장」 → erp_purreqs/vreq_<요청 id> 대기(구매요청입력과 같은 칸, 요청일 = 누른 날, 창고 = 고른 창고, vreq{id,vendor,sec}) + 요청 문서 reqId.
     상태 = 요청됨 → 구매요청입력·구매품의입력·구매발주입력 문서 상태(폼 이름 그대로, PUR_LINK 로 이어 찾음). 영림원에 바로 넣지 않음. */
var VR_SECS=[['board','보드'],['edge','엣지필름'],['etc','기타부자재'],['mix','구매+가공']],   /* v319 구매+가공 = 구매+가공품목(묶음 발주) */
  VPERMS=null,VREQS=null,VR_U=[],VR_RD=null,PDM_REQ_STG='구매발주요청',PDM_RQD={},PDM_RQMSG={k:'',t:'',bad:false};
function vrT(x){return String(x==null?'':x).trim();}
function vrNoT(x){x=vrT(x);return x.length>1&&x.charAt(0)==='T'?x.slice(1):x;}
function vrSecOf(m){var p=vrT(m&&m.small).split('>').map(vrT);if(p.length===3&&vrNoT(p[1])==='엣지필름')return 'edge';if(p.length===3&&vrNoT(p[0])==='보드')return 'board';return 'etc';}
function vrItems(sec){var seen={},out=[];purPlates().forEach(function(m){var c=vrT(m.code);if(!c||seen[c]||vrSecOf(m)!==sec)return;seen[c]=1;out.push({code:c,name:vrT(m.name)||c,spec:vrT(m.spec),unit:vrT(m.unit)});});
  return out.sort(function(a,b){return a.name.localeCompare(b.name,'ko')||a.code.localeCompare(b.code);});}
function vrId(v){return vrT(v).replace(/\//g,'_')||'_';}
function vrPermOf(v){return (VPERMS||[]).filter(function(d){return d.vendor===v;})[0]||null;}
function vrAllowed(v,sec){var p=vrPermOf(v),cs=(p&&p[sec])||[];return cs.map(function(c){var m=purPlate(c);return m?{code:vrT(c),name:vrT(m.name)||vrT(c),spec:vrT(m.spec),unit:vrT(m.unit)}:{code:vrT(c),name:vrT(c),spec:'',unit:'',gone:true};});}
function pdmIsReq(v){var k=pdmKind(v);return k==='asm'||k==='proc'||k==='both';}   /* 구매 전용·미정 빼고 */
function vrVendors(){var a=pdmVendors().filter(pdmIsReq);mixBoxVendors().forEach(function(n){if(!/^T/.test(n)&&a.indexOf(n)<0)a.push(n);});   /* v319 */
  (VPERMS||[]).forEach(function(d){if(d.vendor&&a.indexOf(d.vendor)<0)a.push(d.vendor);});return a;}
function vrWatchStop(){VR_U.forEach(function(u){u();});VR_U=[];VPERMS=null;VREQS=null;VR_RD=null;}
function vrWatch(redraw,withReqs){
  vrWatchStop();if(!db)return;VR_RD=redraw;
  var L=function(sn){return sn.docs.map(function(d){return Object.assign({id:d.id},d.data());});};
  VR_U.push(db.collection('erp_vperms').onSnapshot(function(sn){VPERMS=L(sn);if(VR_RD)VR_RD();},function(e){console.warn('발주권한 읽기',e);VPERMS=[];if(VR_RD)VR_RD();}));
  if(withReqs)VR_U.push(db.collection('erp_vreqs').onSnapshot(function(sn){VREQS=L(sn);if(VR_RD)VR_RD();},function(e){console.warn('구매발주요청 읽기',e);VREQS=[];if(VR_RD)VR_RD();}));
}
function pdmReqList(v){if(VREQS==null)return undefined;return VREQS.filter(function(r){return r.vendor===v;}).sort(function(a,b){return String(b.at||'').localeCompare(String(a.at||''));});}
function pdmReqState(r){   /* 폼에 있는 이름 그대로: 요청됨 · <단계 화면 이름> <상태> */
  if(!r.reqId)return vrApprState(r);   /* v266 품의 대기 → 발주 영림원 입력대기 → 완료 */
  if(data.purreqs==null)return {lab:'…',nos:[],open:true};
  var rq=(data.purreqs||[]).filter(function(x){return x.id===r.reqId;})[0];
  if(!rq)return {lab:'구매요청 저장',nos:[],open:true};
  var nos=[['요청번호',rq.reqno]],ap=purLinkNext('purapprs',rq)[0];
  if(!ap)return {lab:BYKEY.purreqs.title+' '+rq.status,bad:rq.status==='오류',nos:nos,open:true};
  nos.push(['품의번호',ap.apprno]);var od=purLinkNext('purords',ap)[0];
  if(!od)return {lab:BYKEY.purapprs.title+' '+ap.status,bad:ap.status==='오류',nos:nos,open:true};
  nos.push(['발주번호',(od.pos||[]).map(function(p){return p.pono;}).filter(Boolean).join(', ')]);
  return {lab:BYKEY.purords.title+' '+od.status,bad:od.status==='오류',nos:nos,open:od.status!=='완료'};
}
function pdmReqOpen(v){var l=pdmReqList(v);return l===undefined?undefined:l.filter(function(r){return pdmReqState(r).open;});}
function pdmReqMsg(k){return h('span',{class:'msg'+(PDM_RQMSG.k===k&&PDM_RQMSG.bad?' bad':''),role:'status'},PDM_RQMSG.k===k?PDM_RQMSG.t:'');}
/* v258 사장님 「구매발주요청 페이지 보드/엣지필름/기타부자재 시트별로 입력화면 나오게 해주고 각 입력부 입력폼에 구매요청부랑 동일해야 영림원에 등록 자료하고 매칭되서 발주요청 되는거 아닌가?」
   → 시트(보드·엣지필름·기타부자재)를 누르면 그 시트 입력화면만 · 칸 = 폼 구매요청입력(purreqs STEPS) 그대로: 머리 요청일 / 줄 품번·품명·규격·단위·요청수량·납기요청일·창고·구매거래처(같은 이름·같은 차례).
   품번 = 그 업체에 허락한 품목만(select), 품명·규격·단위 = 품목 자료에서 저절로(고칠 수 없음). 「구매요청 저장」 = 같은 칸 1:1(메모 칸 없앰 — 구매요청입력에 없음). */
var PDM_RQSH={};
function vrToday(){var d=new Date(),z=function(n){return String(n).padStart(2,'0');};return d.getFullYear()+'-'+z(d.getMonth()+1)+'-'+z(d.getDate());}
function vrToReq(r,whFb){   /* 구매요청입력 대기 한 건 — 요청 칸 그대로(1:1), 영림원 입력은 입력 작업자가 평소처럼 */
  var src=r.rows||[];
  var doc={reqdate:r.reqdate||vrToday(),rows:src.map(function(x){return {ccode:x.ccode,qty:x.qty,duedate:x.duedate,wh:x.wh||whFb||'',vendor:x.vendor||''};})};
  purreqDoc(doc);
  doc.rows.forEach(function(o,i){var x=src[i]||{};['cname','cspec','unit'].forEach(function(f){if(!o[f]&&x[f])o[f]=x[f];});});   /* 품목 자료에서 못 찾으면 요청 때 값 */
  var k=purReqKey(doc);
  if((data.purreqs||[]).concat(data.purchases||[]).some(function(x){return x.status!=='오류'&&purReqKey(x)===k;}))return Promise.reject(new Error('같은 요청(요청일·품번·수량)이 이미 있습니다.'));
  Object.assign(doc,{status:'대기',agentNote:'',createdAt:new Date().toISOString(),route:routeOf(BYKEY.purreqs),vreq:{id:r.id,vendor:r.vendor,sec:r.secName||''}});
  var id='vreq_'+r.id;
  return db.collection('erp_purreqs').doc(id).create(doc).then(function(){return db.collection('erp_vreqs').doc(r.id).update({reqId:id,reqAt:new Date().toISOString(),reqBy:pdmWho()});});
}
function vrPvOf(code){   /* v261 품번 → 관련 구매거래처 = 구매단가등록(erp_purprices) 완료·영림원에 있는 줄의 구매거래처(영림원 501868, 품의 단가도 여기서 옴)
   v262 확정(사장님 11-15 「그럼 해당 구매단가가 입력됩 업체가 나타나는것으로 정해서 프로그램에 기록하세요」): 구매거래처 목록 = 그 품번 구매단가등록 업체(오류·영림원에 없음 뺌) · 하나면 저절로 · 없으면 비움 + 「관련 거래처 단서 없음」. 폼 구매요청입력·구매품의입력·한 번에 탭(구매요청입력·구매품의입력·구매발주입력) 줄 구매거래처도 같은 목록(pvBy), 목록 밖 값은 받고 「미등록(구매단가 없음)」. */
  code=vrT(code);if(!code)return [];var out=[];
  (data.purprices||[]).forEach(function(d){if(d&&d.status==='완료'&&!ylwGone(d)&&vrT(d.code)===code){var v=vrT(d.vendor);if(v&&out.indexOf(v)<0)out.push(v);}});
  return out.sort(function(a,b){return a.localeCompare(b,'ko');});
}
function vrNewRow(v){return {code:'',qty:'',due:'',wh:PUR_WHS.indexOf(v)>=0?v:'',pv:''};}
function pdmReqForm(v,sec,name,redraw){
  var k='rq|'+v+'|'+sec,al=vrAllowed(v,sec),can=canCol('erp_vreqs','w'),off=!al.length||!can;
  var D=PDM_RQD[k]||(PDM_RQD[k]={reqdate:vrToday(),rows:[vrNewRow(v)]}),rows=D.rows;
  var info=function(c){return al.filter(function(x){return x.code===c;})[0]||null;};
  var lab=function(t,el,wide){return h('label',{class:'vrf'+(wide?' vrwide':'')},t,el);};
  var sel=function(opts,val,aria,first,on){var s=h('select',{'aria-label':aria,disabled:off,on:{change:function(){on(s.value);}}},h('option',{value:''},first),opts.map(function(o){return h('option',{value:o},o);}));s.value=val;return s;};
  var rd=h('input',{type:'date',value:D.reqdate,'aria-label':'요청일',disabled:off,on:{input:function(e){D.reqdate=e.target.value;}}});
  var body=rows.map(function(o,i){
    var m=info(o.code),ro=function(f,t){return lab(t,h('input',{type:'text',value:m?m[f]:'',readOnly:true,tabindex:'-1','aria-label':(i+1)+'줄 '+t}),f==='name');};
    var num=function(f,type,t){return lab(t,h('input',{type:type,value:o[f],'data-pdmi':k+'|'+i+'|'+f,step:type==='number'?'any':null,min:type==='number'?'0':null,inputmode:type==='number'?'decimal':null,disabled:off,on:{input:function(e){o[f]=e.target.value;}}}));};
    var pc=h('select',{'aria-label':(i+1)+'줄 품명',disabled:off,on:{change:function(){var x=pc.value;o.code=x;var pv=vrPvOf(x);o.pv=pv.length===1?pv[0]:pv.indexOf(o.pv)>=0?o.pv:'';redraw();}}},h('option',{value:''},al.length?'품명 고르기':'품목 없음'),al.map(function(x){return h('option',{value:x.code},x.name+(x.spec?' · '+x.spec:''));}));pc.value=o.code;if(pc.value!==o.code)o.code='';   /* v261 품번 따라 구매거래처(하나면 저절로) · v267 사장님 「거래처 구매발주요청에서 품명으로 구매품목을 고를 수 있게 해줘 품번은 거래처에서 알아보기가 어려워」 — 고르는 칸 = 품명(「품명 · 규격」, 값 = 품번 그대로) */
    var full=m?h('small',{class:'vrmeta'},m.name+(m.spec?' · '+m.spec:'')):null;   /* 375px 에서 드롭다운 글이 잘려도 고른 품명 전체 */
    var pvs=vrPvOf(o.code);if(o.pv&&pvs.indexOf(o.pv)<0)o.pv='';
    var rm=rows.length>1?h('button',{type:'button',class:'btn small',on:{click:function(){rows.splice(i,1);redraw();}}},'줄 빼기'):null;
    return h('div',{class:'vrrow'},lab('품명',[pc,full],true),ro('code','품번'),ro('spec','규격'),ro('unit','단위'),num('qty','number','요청수량'),num('due','date','납기요청일'),
      lab('창고',sel(PUR_WHS,o.wh,(i+1)+'줄 창고','창고',function(x){o.wh=x;})),lab('구매거래처',[sel(pvs,o.pv,(i+1)+'줄 구매거래처','',function(x){o.pv=x;}),o.code&&!pvs.length?h('small',{class:'vrclue'},'관련 거래처 단서 없음'):null]),rm?h('div',{class:'vrwide'},rm):null);});
  var add=h('button',{type:'button',class:'btn small',disabled:off,on:{click:function(){rows.push(vrNewRow(v));redraw();}}},'줄 더하기');
  var send=h('button',{type:'button',class:'btn primary small',disabled:off},'요청');
  send.addEventListener('click',function(){
    var use=rows.filter(function(o){return o.code||vrT(o.qty)||o.due;}),err=D.reqdate?'':'요청일을 넣어 주세요.';
    if(!err&&!use.length)err='요청할 줄이 없습니다.';
    use.forEach(function(o){var n=rows.indexOf(o)+1;if(err)return;if(!o.code)err=n+'줄 품번을 골라 주세요.';else if(!(Number(o.qty)>0)||purQtyErr('요청수량')(o.qty))err=n+'줄 '+(purQtyErr('요청수량')(o.qty)||'요청수량은 0보다 큰 숫자입니다.');else if(!o.due)err=n+'줄 납기요청일을 넣어 주세요.';else if(!o.wh)err=n+'줄 창고를 골라 주세요.';});
    if(err){PDM_RQMSG={k:k,t:err,bad:true};redraw();return;}
    if(!confirm(v+' '+name+' '+use.length+'줄을 요청합니다.'))return;
    if(!db){PDM_RQMSG={k:k,t:'저장소 연결 없음',bad:true};redraw();return;}
    send.disabled=true;
    db.collection('erp_vreqs').add({vendor:v,sec:sec,secName:name,reqdate:D.reqdate,rows:use.map(function(o){var m=info(o.code)||{};return {ccode:o.code,cname:m.name||'',cspec:m.spec||'',unit:m.unit||'',qty:Number(o.qty),duedate:o.due,wh:o.wh,vendor:o.pv||''};}),
      at:new Date().toISOString(),by:pdmWho(),uid:ERP_USER?ERP_USER.uid:''})
      .then(function(){PDM_RQD[k]={reqdate:vrToday(),rows:[vrNewRow(v)]};PDM_RQMSG={k:k,t:'요청했습니다.',bad:false};redraw();},function(e){console.warn(e);PDM_RQMSG={k:k,t:'저장하지 못했습니다: '+errText(e),bad:true};send.disabled=false;redraw();});});
  return h('div',{class:'vrsec'},h('h3',{class:'asmsub'},name,h('span',{},al.length+'품목')),h('div',{class:'vrrow vrhead'},lab('요청일',rd)),body,h('div',{class:'asmbar pdmact'},add,send,pdmReqMsg(k)));
}
function pdmReqCard(r,redraw){
  var st=pdmReqState(r),k='rc|'+r.id,acts=[],noWh=(r.rows||[]).some(function(x){return !x.wh;});
  if(false&&!r.reqId&&canCol('erp_purreqs','w')){   /* v266 「구매요청 저장」 단추 없앰(임시) — 품의는 구매/발주 품의 메뉴에서 */
    var wh=noWh?h('select',{'aria-label':'창고'},h('option',{value:''},'창고'),PUR_WHS.map(function(w){return h('option',{value:w},w);})):null;if(wh)wh.value=PUR_WHS.indexOf(r.vendor)>=0?r.vendor:'';   /* v255 때 요청(창고 없음)만 */
    var go2=h('button',{type:'button',class:'btn primary small'},'구매요청 저장');
    go2.addEventListener('click',function(){
      if(wh&&!wh.value){PDM_RQMSG={k:k,t:'창고를 골라 주세요.',bad:true};redraw();return;}
      if(!confirm(BYKEY.purreqs.title+' 대기로 저장합니다. ('+r.vendor+' · '+(r.secName||'')+' · '+(r.rows||[]).length+'줄)'))return;
      if(!db){PDM_RQMSG={k:k,t:'저장소 연결 없음',bad:true};redraw();return;}
      go2.disabled=true;vrToReq(r,wh?wh.value:'').then(function(){PDM_RQMSG={k:k,t:'',bad:false};redraw();},function(e){console.warn(e);PDM_RQMSG={k:k,t:'저장하지 못했습니다: '+(e&&e.message&&!e.code?e.message:errText(e)),bad:true};go2.disabled=false;redraw();});});
    if(wh)acts.push(wh);acts.push(go2);}
  if(!r.reqId&&!r.purId&&canCol('erp_vreqs','d'))acts.push(h('button',{type:'button',class:'btn small',on:{click:function(){
    if(!confirm('이 요청 1건을 삭제합니다.'))return;
    db.collection('erp_vreqs').doc(r.id).deleteIf(function(d){return !d.reqId;}).then(function(ok){PDM_RQMSG={k:k,t:ok?'':'이미 구매요청으로 저장된 요청입니다.',bad:!ok};redraw();},function(e){PDM_RQMSG={k:k,t:'삭제하지 못했습니다: '+errText(e),bad:true};redraw();});}}},'삭제'));
  var head=h('div',{},h('div',{class:'nt'},'요청 '+pdmWhen(r.at),h('span',{class:'pdmpend'+(st.bad?' bad':'')},st.lab)),
    h('dl',{},r.reqdate?[h('dt',{},'요청일'),h('dd',{},r.reqdate)]:null,r.by?[h('dt',{},'요청한 사람'),h('dd',{},r.by)]:null,r.reqAt?[h('dt',{},'구매요청 저장'),h('dd',{},pdmWhen(r.reqAt)+(r.reqBy?' · '+r.reqBy:''))]:null,
      st.nos.filter(function(n){return n[1];}).reduce(function(o,n){return o.concat([h('dt',{},n[0]),h('dd',{},n[1])]);},[])));
  var dd=function(t,x){return x==null||x===''?null:[h('dt',{},t),h('dd',{},String(x))];};
  var rows=h('div',{class:'pdmrows'},(r.rows||[]).map(function(x){return h('dl',{},dd('품명',x.cname),dd('품번',x.ccode),dd('규격',x.cspec),dd('단위',x.unit),dd('요청수량',pdmNum(x.qty)),dd('납기요청일',x.duedate),dd('창고',x.wh),dd('구매거래처',x.vendor),dd('메모',x.memo));}));
  return h('div',{class:'rowcard pdmpo'},head,rows,acts.length||PDM_RQMSG.k===k?h('div',{class:'asmbar pdmact'},acts,pdmReqMsg(k)):null);
}
function pdmReqView(v,redraw){
  if(VPERMS==null)return h('p',{class:'msg'},'불러오는 중…');
  var sh=PDM_RQSH[v]||VR_SECS[0][0],cur1=VR_SECS.filter(function(s){return s[0]===sh;})[0]||VR_SECS[0];
  var tabs=h('div',{class:'vrtabs',role:'tablist'},VR_SECS.map(function(s){var on=s[0]===cur1[0];
    return h('button',{type:'button',role:'tab','aria-selected':on?'true':'false',class:'btn small'+(on?' primary':''),on:{click:function(){PDM_RQSH[v]=s[0];redraw();}}},s[1]);}));
  var l=pdmReqList(v),ls=l&&l.filter(function(r){return r.sec===cur1[0];});
  if(cur1[0]==='mix')return h('div',{},tabs,mixBoxView(v,redraw));   /* v319 */
  return h('div',{},tabs,pdmReqForm(v,cur1[0],cur1[1],redraw),
    h('h3',{class:'asmsub'},'보낸 요청',h('span',{},ls===undefined?'…':ls.length+'건')),
    ls===undefined?h('p',{class:'msg'},'불러오는 중…'):ls.length?ls.map(function(r){return pdmReqCard(r,redraw);}):h('div',{class:'empty'},'보낸 요청이 없습니다.'));
}
/* v266 사장님 11-15 「구매발주가 있는 거래처 구매발주 박스에 구매품의 박스를 생성하여  요청된구매의 품의를 기다리는 상태를 만들어주세요.  이런 형태의 모든 구매요청이 품의를 기다리는 구매/발주 품의 메뉴가 입력폼에 새로운 메뉴로 만들어주어, 각거래처별 박스를 만들어 담당자가 해당요청의 품의 확인을 하게 해주세요. 이곳에서 품의 확인시  구매입력의 5.구매발주에 해당 요청의 구매발주등록 저장되어 영림원 입력 저장단계까지 만들어 주세요.」
   품의 대기 = 구매발주요청(erp_vreqs) 중 purId·reqId 없는 것(보내면 곧바로). 「구매요청 저장」 단추 없앰(임시).
   「품의 확인」 = 구매·수입 5번 「구매요청입력·구매품의입력·구매발주입력」(erp_purchases, 한 번에 저장 길: purchDoc·purchCheck·purchSaveCheck = 같은 발주·창고 둘·같은 줄·환율·나눠 넣기 겹침 막음)에
     erp_purchases/vreq_<요청 id> 대기(요청일·줄 품번·요청수량·납기요청일·창고 = 요청 그대로, 구매거래처·내외자구분·통화·단가 = 담당자가 확인, vreq 표시) → 입력 작업자가 평소 한 번에처럼 요청 → 품의 → 발주.
     요청 문서 purId·apprAt·apprBy. id 고정 + create 라 두 번 안 생김.
   상태 = 품의 대기 → 발주 영림원 입력대기(대기) · 발주 영림원 입력중(진행중) · 오류 → 완료(발주번호) — 발주번호가 생기면 그 구매처 「발주확인」(v237·v254)에 저절로. */
var PDM_APPR_STG='구매품의',PDM_AD={},PDM_ADMSG={k:'',t:'',bad:false},VAP_ON='',vapDraw=null;
function vrApprWait(v){if(VREQS==null)return undefined;return VREQS.filter(function(r){return r.vendor===v&&!r.purId&&!r.reqId;}).sort(function(a,b){return String(a.at||'').localeCompare(String(b.at||''));});}
function vrApprAll(v){if(VREQS==null)return undefined;return VREQS.filter(function(r){return r.vendor===v&&!r.reqId;}).sort(function(a,b){var x=!a.purId,y=!b.purId;return (y-x)||(x?String(a.at||'').localeCompare(String(b.at||'')):String(b.at||'').localeCompare(String(a.at||'')));});}   /* 품의 대기 = 오래된 것부터 · 확인한 것 = 최근 위 */
function vrApprState(r){
  if(!r.purId)return {lab:'품의 대기',nos:[],open:true};
  if(data.purchases==null)return {lab:'…',nos:[],open:true};
  var pd=(data.purchases||[]).filter(function(x){return x.id===r.purId;})[0];
  if(!pd)return {lab:'품의 확인',nos:[],open:true};
  var nos=[['요청번호',pd.reqno],['품의번호',pd.apprno],['발주번호',(pd.pos||[]).map(function(p){return p.pono;}).filter(Boolean).join(', ')]];
  if(pd.status==='완료')return {lab:'완료',nos:nos,open:false};
  if(pd.status==='오류')return {lab:'오류',bad:true,nos:nos,open:true};
  return {lab:pd.status==='진행중'?'발주 영림원 입력중':'발주 영림원 입력대기',nos:nos,open:true};
}
function vrApprDraft(r){   /* 줄마다 구매거래처·내외자구분·통화·단가 — 처음 = 요청 구매거래처(없으면 그 품번 구매단가등록 업체가 하나일 때) + 그 구매단가 */
  var d=PDM_AD[r.id];if(d)return d;
  d=PDM_AD[r.id]=(r.rows||[]).map(function(x){var pv=vrPvOf(x.ccode),v=x.vendor||(pv.length===1?pv[0]:''),p=purPriceOf(v,x.ccode,r.reqdate);
    return {vendor:v,io:p?purTrim(p.io):'',cur:p?purTrim(p.cur):'KRW',price:p&&!isEmpty(p.price)?String(p.price):''};});
  return d;
}
/* v268 사장님 11-15 「이게 뭔발이야 구매품의 확인단계야」 — 품의 확인이 「같은 발주가 이미 있습니다(PUPO202611150001)」로 막힘.
   원인: v219 같은 발주(purchKey = 요청일 + 줄마다 구매거래처·품번·수량·납기요청일·창고·내외자구분·통화·단가)가 모두 같은 사람 입력 발주가 있었음(요청 출처는 안 봄).
   품의 확인 = 거래처 요청 하나로 만드는 새 발주 → 같은 요청 문서(erp_purchases vreq_<id> 또는 vreq.id)만 막고, 창고 둘(v244)·같은 구매거래처·품번 두 줄·환율은 그대로. */
function vrApprDup(v,r,id){
  var same=(data.purchases||[]).filter(function(x){return x.id===id||(x.vreq&&x.vreq.id===r.id);})[0];
  if(same)return '이 요청은 이미 품의 확인되어 저장되었습니다('+((same.pos||[]).map(function(p){return p.pono;}).filter(Boolean).join(', ')||same.status||'대기')+') — 구매·수입 「'+BYKEY.purchases.title+'」 목록 '+same.id+' 에서 확인하세요.';
  var we=purWhErr(v.rows);if(we)return we;
  var seen={},dup='';(v.rows||[]).forEach(function(o){var k=purTrim(o.vendor)+'|'+purTrim(o.ccode);if(seen[k])dup=dup||o.ccode;seen[k]=1;});
  if(dup)return '같은 구매거래처에 품번 「'+dup+'」 줄이 둘입니다 — 요청 줄을 확인하세요. 저장하지 않았습니다.';
  return rateRowsErr(v.rows,v.reqdate)||'';
}
function vrApprGo(r){   /* 품의 확인 → 한 번에 입력(erp_purchases) 대기 */
  var D=vrApprDraft(r),v={reqdate:r.reqdate,rows:(r.rows||[]).map(function(x,i){var o=D[i]||{};return {ccode:x.ccode,qty:x.qty,duedate:x.duedate,wh:x.wh,vendor:purTrim(o.vendor),io:purTrim(o.io),cur:purTrim(o.cur)||'KRW',price:o.price};})};
  var miss='';v.rows.forEach(function(o,i){if(miss)return;if(!o.vendor)miss=(i+1)+'줄 구매거래처를 골라 주세요.';else if(isEmpty(o.price))miss=(i+1)+'줄 단가를 넣어 주세요.';});
  if(!r.reqdate)miss=miss||'요청일이 없습니다.';
  var id='vreq_'+r.id,err=miss||purchCheck(v)||vrApprDup(v,r,id);   /* v268 같은 발주 = 같은 요청(요청 문서 번호)만 — 사람 입력용 v219 purchSaveCheck 는 안 씀 */
  if(err)return Promise.reject(new Error(err));
  var doc={reqdate:v.reqdate,rows:v.rows};purchDoc(doc);
  doc.rows.forEach(function(o,i){var x=(r.rows||[])[i]||{};['cname','cspec','unit'].forEach(function(f){if(!o[f]&&x[f])o[f]=x[f];});});
  Object.assign(doc,{status:'대기',agentNote:'',createdAt:new Date().toISOString(),route:routeOf(BYKEY.purchases),vreq:{id:r.id,vendor:r.vendor,sec:r.secName||''}});
  return db.collection('erp_purchases').doc(id).create(doc).then(function(){return db.collection('erp_vreqs').doc(r.id).update({purId:id,apprAt:new Date().toISOString(),apprBy:pdmWho()});});
}
function pdmApprCard(r,redraw,act){
  var st=r.reqId?pdmReqState(r):vrApprState(r),k='ap|'+r.id,wait=!r.purId&&!r.reqId,can=act&&wait&&canCol('erp_purchases','w')&&canCol('erp_vreqs','w');
  var dd=function(t,x){return x==null||x===''?null:[h('dt',{},t),h('dd',{},String(x))];};
  var head=h('div',{},h('div',{class:'nt'},'요청 '+pdmWhen(r.at),h('span',{class:'pdmpend'+(st.bad?' bad':'')},st.lab)),
    h('dl',{},dd('시트',r.secName),dd('요청일',r.reqdate),dd('요청한 사람',r.by),r.apprAt?dd('품의 확인',pdmWhen(r.apprAt)+(r.apprBy?' · '+r.apprBy:'')):null,
      (st.nos||[]).filter(function(n){return n[1];}).reduce(function(o,n){return o.concat([h('dt',{},n[0]),h('dd',{},n[1])]);},[])));
  var D=can?vrApprDraft(r):null;
  var rows=h('div',{class:'pdmrows'},(r.rows||[]).map(function(x,i){
    var base=[].concat.apply([],[dd('품명',x.cname),dd('품번',x.ccode),dd('규격',x.cspec),dd('단위',x.unit),dd('요청수량',pdmNum(x.qty)),dd('납기요청일',x.duedate),dd('창고',x.wh)].filter(Boolean));   /* h() 는 한 겹만 폄 */
    if(!can)return h('dl',{},base,dd('구매거래처',x.vendor));
    var o=D[i],pvs=vrPvOf(x.ccode),opts=pvs.slice();if(o.vendor&&opts.indexOf(o.vendor)<0)opts.push(o.vendor);
    var sel=function(list,val,aria,first,on){var s=h('select',{'aria-label':aria,on:{change:function(){on(s.value);}}},first!=null?h('option',{value:''},first):null,list.map(function(t){return h('option',{value:t},t);}));s.value=val;return s;};
    var vs=sel(opts,o.vendor,(i+1)+'줄 구매거래처','',function(t){o.vendor=t;if(PDM_ADMSG.k===k)PDM_ADMSG={k:'',t:'',bad:false};var p=purPriceOf(t,x.ccode,r.reqdate);o.io=p?purTrim(p.io):'';o.cur=p?purTrim(p.cur):'KRW';o.price=p&&!isEmpty(p.price)?String(p.price):'';redraw();});
    var pi=h('input',{type:'number',step:'any',min:'0',inputmode:'decimal',value:o.price,'data-pdmi':k+'|'+i+'|price','aria-label':(i+1)+'줄 단가',on:{input:function(e){o.price=e.target.value;}}});
    var un=o.vendor&&pvs.indexOf(o.vendor)<0?h('small',{class:'vrclue'},'미등록(구매단가 없음)'):!pvs.length?h('small',{class:'vrclue'},'관련 거래처 단서 없음'):null;
    return h('dl',{},base,h('dt',{},'구매거래처'),h('dd',{},vs,un),h('dt',{},'내외자구분'),h('dd',{},sel(PUR_IOS,o.io,(i+1)+'줄 내외자구분','',function(t){o.io=t;})),
      h('dt',{},'통화'),h('dd',{},sel(uniq(PUR_CURS.concat(IMP_CURS)),o.cur||'KRW',(i+1)+'줄 통화',null,function(t){o.cur=t;})),h('dt',{},'단가'),h('dd',{},pi));}));
  var acts=[];
  if(can){var bt=h('button',{type:'button',class:'btn primary small'},'품의 확인');
    bt.addEventListener('click',function(){
      if(!confirm(r.vendor+' · '+(r.secName||'')+' '+(r.rows||[]).length+'줄을 품의 확인합니다. 「'+BYKEY.purchases.title+'」 영림원 입력대기로 저장됩니다.'))return;
      if(!db){PDM_ADMSG={k:k,t:'저장소 연결 없음',bad:true};redraw();return;}
      bt.disabled=true;vrApprGo(r).then(function(){PDM_ADMSG={k:k,t:'',bad:false};redraw();},function(e){console.warn(e);PDM_ADMSG={k:k,t:(e&&e.message&&!e.code?e.message:'저장하지 못했습니다: '+errText(e)),bad:true};bt.disabled=false;redraw();});});
    acts.push(bt);}
  var msg=h('span',{class:'msg'+(PDM_ADMSG.k===k&&PDM_ADMSG.bad?' bad':''),role:'status'},PDM_ADMSG.k===k?PDM_ADMSG.t:'');
  return h('div',{class:'rowcard pdmpo'+(can?' vrappr':'')},head,rows,acts.length||PDM_ADMSG.k===k?h('div',{class:'asmbar pdmact'},acts,msg):null);
}
function pdmApprView(v,redraw,act){
  var l=vrApprAll(v);if(l===undefined)return h('p',{class:'msg'},'불러오는 중…');
  var w=l.filter(function(r){return !r.purId;});
  /* v270 사장님 「구매발주 품의 품의완료 건은 품의 완료목록에서 최근 2주간만 보이며 나머지는 날짜 검색시 보이게 해주세요」 — 품의 완료 = 품의 확인 날(apprAt) 기준 오늘 포함 14일, 최근 위 ·
     날짜검색 = 입고완료·납품완료 칸과 같은 pdmFinBar(열쇠 'ap|거래처') · 영림원 입력이 안 끝난 것(대기·진행중·오류)은 날짜 상관없이 늘(v252 「할 일 남은 건은 숨기지 않음」) */
  var d=l.filter(function(r){return !!r.purId;}).map(function(r){var st=vrApprState(r);return Object.assign({},r,{day:pdmYmd(r.apprAt||r.at),keep:st.open&&st.lab!=='품의 확인'&&st.lab!=='…'});})
    .sort(function(a,b){return String(b.apprAt||'').localeCompare(String(a.apprAt||''));});
  var ds=pdmFinShow('ap|'+v,d),bar=pdmFinBar('ap|'+v,ds.length,redraw);
  return h('div',{},h('h3',{class:'asmsub'},'품의 대기',h('span',{},w.length+'건')),w.length?w.map(function(r){return pdmApprCard(r,redraw,act);}):h('div',{class:'empty'},'품의 대기 요청이 없습니다.'),
    h('h3',{class:'asmsub'},'품의 완료',h('span',{},ds.length+'건')),bar,ds.length?ds.map(function(r){return pdmApprCard(r,redraw,act);}):h('div',{class:'empty'},'품의 완료 요청이 없습니다.'));
}
function pdmApprChip(n){return n===undefined?h('div',{class:'pdmtodos'},h('span',{class:'pdmnone'},'…')):h('div',{class:'pdmtodos'},n>0?h('span',{class:'pdmtodo'},pdmCallKids({lab:'품의',n:n})):pdmTodoNone());}
function pdmApprTile(v,go1){
  var wl=vrApprWait(v);
  return h('div',{class:'asmtile'},h('div',{class:'asmface',role:'button',tabindex:'0',on:{click:function(){go1(v,PDM_APPR_STG);},keydown:function(e){if(e.key==='Enter'||e.key===' '){e.preventDefault();go1(v,PDM_APPR_STG);}}}},
    h('b',{class:'asmtt'},PDM_APPR_STG),h('span',{class:'asmn2'},wl===undefined?'…':String(wl.length)),pdmApprChip(wl&&wl.length),h('ul',{class:'asmnames'},(wl||[]).slice(0,6).map(function(r){var x=(r.rows||[])[0]||{};return h('li',{},String(x.cname||x.ccode||''));}))));
}
/* v271 사장님 「구매발주 품의메뉴에 영림원 입력대기 를 만들어 현재 입력대기중인 모든 건이 나타나게 해주세요」
   영림원 입력대기 = 품의 확인한 요청(purId 있음, erp_vreqs) 중 그 구매·수입 문서(erp_purchases vreq_<id>)가 아직 완료가 아닌 것(대기·진행중·오류) — 모든 거래처 한곳에.
   품의 대기(아직 품의 안 함)·완료는 안 넣음. 품의 확인 오래된 것부터. 카드는 거래처별 품의 칸과 같은 카드(읽기만) + 거래처 이름. */
var VAP_WAIT=false;
function vrYlwWait(){if(VREQS==null||data.purchases==null)return undefined;
  return VREQS.filter(function(r){if(!r.purId||r.reqId)return false;var st=vrApprState(r);return st.open&&st.lab!=='품의 확인'&&st.lab!=='…';})
    .sort(function(a,b){return String(a.apprAt||a.at||'').localeCompare(String(b.apprAt||b.at||''));});}
/* v272 사장님 「품의확인 뿐 아니라 현재 입력폼에 영림원등록 대기로 저장되어 에이아이입력자 등록완료 전인 모든건」
   = 위 품의 확인 건 + 폼 모든 등록 메뉴(STEPS 의 erp_<key>) 문서 중 status 가 대기·진행중·오류·수정대기(OPEN_ST)이고 영림원에 없음(ylwGone) 아닌 것.
   품의 확인으로 만든 구매·수입 문서(erp_purchases, 그 요청이 있음)는 품의 카드로만(두 번 안 셈). 메뉴(화면)별 묶음, 저장 오래된 것부터. 아직 안 읽힌 메뉴가 있으면 「…」. */
var YLW_TAG={'대기':'영림원 입력대기','진행중':'영림원 입력중','오류':'오류','수정대기':'수정대기'};
function ylwAllWait(){var q=vrYlwWait();if(q===undefined)return undefined;
  var vp={};q.forEach(function(r){vp[r.purId]=1;});
  var g=[{t:'구매/발주 품의 › 품의 확인',vreq:true,l:q}],miss=false;
  STEPS.forEach(function(st){var a=data[st.key];if(a==null){miss=true;return;}
    var l=a.filter(function(r){return r&&OPEN_ST.indexOf(r.status)>=0&&r.status!=='발주대기'&&!ylwGone(r)&&!(st.key==='purchases'&&vp[r.id]);})
      .sort(function(x,y){return String(x.createdAt||'').localeCompare(String(y.createdAt||''));});
    if(l.length){var bx=NAV_BOXES.filter(function(b){return b.id===navBoxOf(st.key);})[0];g.push({t:(bx?bx.title+' › ':'')+st.title,s:st,l:l});}});
  if(miss)return undefined;
  var n=0;g.forEach(function(x){n+=x.l.length;});return {g:g.filter(function(x){return x.l.length;}),n:n};}
function ylwCard(st,r){
  var dd=function(t,x){return x==null||x===''?null:[h('dt',{},t),h('dd',{},String(x))];};
  var tt='',sb='';try{tt=st.recTitle(r)||'';}catch(e){}try{sb=st.subt?st.subt(r)||'':'';}catch(e){}
  return h('div',{class:'rowcard pdmpo'},h('div',{class:'nt'},'저장 '+pdmWhen(r.createdAt),h('span',{class:'pdmpend'+(r.status==='오류'?' bad':'')},YLW_TAG[r.status]||r.status)),
    h('dl',{},dd('항목',tt||'(이름 없음)'),dd('내용',sb),r.agentNote?dd('메모',r.agentNote):null,dd('폼 문서',r.id)),
    h('div',{class:'asmbar pdmact'},h('button',{type:'button',class:'btn small',on:{click:function(){go(st.key);}}},'그 화면 열기')));
}
function vrYlwChip(n){return n===undefined?h('div',{class:'pdmtodos'},h('span',{class:'pdmnone'},'…')):h('div',{class:'pdmtodos'},h('span',{class:'pdmnone'},n?'입력 기다림 '+n+'건':'없음'));}
function vrYlwView(redraw){
  var A=ylwAllWait();if(A===undefined)return h('p',{class:'msg'},'불러오는 중…');
  if(!A.n)return h('div',{class:'empty'},'영림원 입력대기 건이 없습니다.');
  return h('div',{class:'vrylwv'},A.g.map(function(x){return h('div',{},h('h3',{class:'asmsub'},x.t,h('span',{},x.l.length+'건')),
    x.l.map(function(r){if(!x.vreq)return ylwCard(x.s,r);var c=pdmApprCard(r,redraw,false);c.insertBefore(h('div',{class:'vrwv'},h('b',{},r.vendor||'')),c.firstChild);return c;}));}));
}
/* 새 메뉴 「구매/발주 품의」 — 거래처 박스(pdmIsReq, 0건도) → 그 거래처 품의 대기 요청 → 「품의 확인」 */
function renderVappr(){
  erpClear();staffDraw=null;
  var box=h('div',{class:'podbox asmq'});
  var top1=function(){var y=box.getBoundingClientRect().top;if(y<0)window.scrollBy(0,y-8);};
  var go=function(v){VAP_ON=v;VAP_WAIT=false;draw();top1();};
  var goW=function(){VAP_ON='';VAP_WAIT=true;draw();top1();};   /* v271 */
  function draw(){
    if(!box.isConnected){if(vapDraw===draw)vapDraw=null;return;}
    var vs=vbList('vappr');if(VAP_ON&&vs.indexOf(VAP_ON)<0)VAP_ON='';   /* v403 */
    if(VAP_WAIT){var yl=ylwAllWait();   /* v271 영림원 입력대기 · v272 모든 메뉴 */
      box.replaceChildren(h('div',{class:'pdmnav'},h('button',{type:'button',class:'btn pdmnavb',on:{click:function(){go('');}}},h('span',{'aria-hidden':'true'},'←'),'뒤로')),
        h('div',{class:'asmcrumb'},h('button',{type:'button',on:{click:function(){go('');}}},'거래처'),h('i',{},'›'),h('b',{},'영림원 입력대기')),
        h('h3',{class:'asmsub'},'영림원 입력대기',h('span',{},yl===undefined?'':yl.n+'건')),vrYlwView(function(){if(vapDraw===draw)draw();}));return;}
    if(!VAP_ON){var yw=ylwAllWait();yw=yw&&yw.n;box.replaceChildren(h('div',{class:'asmgrid asmvg'},[h('div',{class:'asmtile asmv vrylw'},h('div',{class:'asmface',role:'button',tabindex:'0',on:{click:goW,keydown:function(e){if(e.key==='Enter'||e.key===' '){e.preventDefault();goW();}}}},
        h('b',{class:'asmtt asmvt'},'영림원 입력대기'),h('span',{class:'asmn2'},yw===undefined?'…':String(yw)),vrYlwChip(yw)))].concat(vs.map(function(v){var wl=vrApprWait(v);
      return vbTile(v,{go:function(){go(v);},body:pdmApprChip(wl&&wl.length)});}))));   /* v403 같은 거래처 박스 */pdmHot(box);return;}
    var v=VAP_ON;
    box.replaceChildren(h('div',{class:'pdmnav'},h('button',{type:'button',class:'btn pdmnavb',on:{click:function(){go('');}}},h('span',{'aria-hidden':'true'},'←'),'뒤로')),
      h('div',{class:'asmcrumb'},h('button',{type:'button',on:{click:function(){go('');}}},'거래처'),h('i',{},'›'),h('b',{},v)),
      h('div',{class:'asmgrid asmvg'},vbOpen(v,{go:function(){go('');}},pdmApprView(v,function(){if(vapDraw===draw)draw();},true))));
  }
  mainEl.replaceChildren(h('section',{class:'card'},h('div',{class:'stephead'},h('h2',{},BYKEY.vappr.title)),box));
  vapDraw=draw;draw();vrWatch(function(){if(vapDraw===draw)draw();},true);
}
function pdmReqTile(v,go1){
  var ol=pdmReqOpen(v);
  return h('div',{class:'asmtile'},h('div',{class:'asmface',role:'button',tabindex:'0',on:{click:function(){go1(v,PDM_REQ_STG);},keydown:function(e){if(e.key==='Enter'||e.key===' '){e.preventDefault();go1(v,PDM_REQ_STG);}}}},
    h('b',{class:'asmtt'},PDM_REQ_STG),h('span',{class:'asmn2'},ol===undefined?'…':String(ol.length)),h('ul',{class:'asmnames'},(ol||[]).slice(0,6).map(function(r){var x=(r.rows||[])[0]||{};return h('li',{},String(x.cname||x.ccode||''));}))));
}
/* 관리자 › 거래처별 발주권한관리 — 거래처 박스 → 보드·엣지필름·기타부자재 품목 체크 → 저장(관리자만) */
var VPM_ON='',VPM_D=null,VPM_MSG=null,vpmDraw=null;
/* v257 단서(흐린 표, 읽기만) — 소요자재 = 그 업체가 맡은 제품·공정(제품별공정별워크센터 itemwcs · 외주계약 contracts)의 같은 공정 소요자재(itemmats mats)·BOM 줄(boms rows.proc) · 구매창고 = 구매 입력·구매납품 줄 창고가 그 업체 */
function vrClues(v){
  var ok=function(d){return d&&d.status!=='오류'&&!ylwGone(d);},out={},put=function(c,l){c=vrT(c);if(!c)return;var a=out[c]||(out[c]=[]);if(a.indexOf(l)<0)a.push(l);};
  var wcV={};(data.workcenters||[]).filter(ok).forEach(function(w){if(vrT(w.name))wcV[vrT(w.name)]=vrT(w.vendor)||vrT(w.name);});
  var pp={};(data.itemwcs||[]).filter(ok).forEach(function(d){var n=vrT(d.wc);if(n&&(wcV[n]||n)===v)pp[vrT(d.code)+'|'+vrT(d.proc)]=1;});
  (data.contracts||[]).filter(ok).forEach(function(d){if(vrT(d.vendor)===v)(d.rows||[]).forEach(function(r){if(r)pp[vrT(r.pcode)+'|'+vrT(r.proc)]=1;});});
  (data.itemmats||[]).filter(ok).forEach(function(d){(d.mats||[]).forEach(function(r){if(r&&pp[vrT(d.code)+'|'+vrT(r.proc)])put(r.ccode,'소요자재');});});
  (data.boms||[]).filter(ok).forEach(function(d){(d.rows||[]).forEach(function(r){if(r&&pp[vrT(d.pcode)+'|'+vrT(r.proc)])put(r.ccode,'소요자재');});});
  ['purchases','purords','purdelvs'].forEach(function(k){(data[k]||[]).filter(ok).forEach(function(d){(d.rows||[]).forEach(function(r){if(r&&vrT(r.wh)===v)put(r.ccode,'구매창고');});});});
  return out;
}
function vpmDraftOf(v){var p=vrPermOf(v)||{},o={};VR_SECS.forEach(function(s){o[s[0]]=(p[s[0]]||[]).map(vrT).filter(Boolean);});return o;}
function renderVperm(){
  erpClear();staffDraw=null;
  if(!ME||ME.admin!==true){if(!ME)erpWait();else renderNoPerm();return;}
  var box=h('div',{class:'podbox asmq'});
  var draw=function(){
    if(!box.isConnected){if(vpmDraw===draw)vpmDraw=null;return;}   /* v257 다른 메뉴(구매발주납품 관리)의 읽기는 끊지 않음 */
    if(VPERMS==null){box.replaceChildren(h('p',{class:'msg'},'불러오는 중…'));return;}
    var vs=vbList('vperm');if(VPM_ON&&vs.indexOf(VPM_ON)<0)VPM_ON='';   /* v403 */
    if(!VPM_ON){box.replaceChildren(vs.length?h('div',{class:'asmgrid asmvg'},vs.map(function(v){var p=vrPermOf(v)||{};
      return vbTile(v,{go:function(){VPM_ON=v;VPM_D=vpmDraftOf(v);VPM_MSG=null;draw();},body:h('div',{class:'pdmtodos'},h('span',{class:'pdmnone'},VR_SECS.map(function(s){return s[1]+' '+(p[s[0]]||[]).length;}).join(' · ')))});})):   /* v403 같은 거래처 박스 */h('div',{class:'empty'},'거래처가 없습니다.'));return;}
    var v=VPM_ON,D=VPM_D||(VPM_D=vpmDraftOf(v)),msg=h('span',{class:'msg'+(VPM_MSG&&VPM_MSG[1]?' bad':''),role:'status'},VPM_MSG?VPM_MSG[0]:'');
    var secs=VR_SECS.map(function(s){
      var mx=s[0]==='mix',its=mx?mixRowsOf(v).map(function(x){var r=x.r,g=r['가공']||{},m=r['자재등록']||{},o=r['원장']||{};return {code:r['열쇠'],name:[g['납품제품명'],g['규격']].filter(Boolean).join(' '),c2:[m['자재번호'],m['자재명']].filter(Boolean).join(' · '),spec:[o['자재번호'],o['자재명']].filter(Boolean).join(' · '),unit:bdTr((r['공정']||{})['공정명'])};}):vrItems(s[0]),have={},cl=mx?{}:vrClues(v);its.forEach(function(m){have[m.code]=1;});   /* v319 구매+가공 = 가공 줄(열쇠) · 칸 = 가공 · 재공품 · 원장 · 공정 */
      (D[s[0]]||[]).forEach(function(c){if(!have[c]){its.push({code:c,name:c,spec:'',unit:'',gone:true});have[c]=1;}});
      var on=function(c){return D[s[0]].indexOf(c)>=0;},set=function(c,y){var a=D[s[0]];var i=a.indexOf(c);if(y&&i<0)a.push(c);if(!y&&i>=0)a.splice(i,1);};
      var all=h('input',{type:'checkbox','aria-label':s[1]+' 모두',checked:its.length>0&&its.every(function(m){return on(m.code);}),disabled:!its.length,on:{change:function(){its.forEach(function(m){set(m.code,all.checked);});VPM_MSG=null;draw();}}});
      return h('div',{class:'vrsec'},h('h3',{class:'asmsub'},s[1],h('span',{},D[s[0]].length+' / '+its.length)),
        its.length?h('div',{class:'tw'},h('table',{},h('thead',{},h('tr',{},h('th',{class:'c'},all),(mx?['가공','재공품','원장','공정']:['품명','품번','규격','단위']).map(function(t){return h('th',{},t);}))),
          h('tbody',{},its.map(function(m){var c=h('input',{type:'checkbox','aria-label':m.name+' 발주 가능',checked:on(m.code),on:{change:function(){set(m.code,c.checked);VPM_MSG=null;draw();}}});
            return h('tr',{},h('td',{class:'c'},c),h('td',{},String(m.name).replace('\t',' '),m.gone?h('span',{class:'pdmpend bad'},'미등록'):null,cl[m.code]?h('small',{class:'vrclue'},'단서 '+cl[m.code].join(' · ')):null),h('td',{},mx?(m.c2||''):m.code),h('td',{},m.spec),h('td',{},m.unit));})))):h('div',{class:'empty'},'품목이 없습니다.'));});
    var save=h('button',{type:'button',class:'btn primary',on:{click:function(){
      if(!confirm(v+' 발주권한을 저장합니다. ('+VR_SECS.map(function(s){return s[1]+' '+D[s[0]].length;}).join(' · ')+')'))return;
      if(!db){VPM_MSG=['저장소 연결 없음',1];draw();return;}
      save.disabled=true;var o={vendor:v,at:new Date().toISOString(),by:pdmWho()};VR_SECS.forEach(function(s){o[s[0]]=D[s[0]].slice();});
      db.updateAll([{c:'erp_vperms',id:vrId(v)}],function(){return [{$set:o}];}).then(function(){VPM_MSG=['저장했습니다.',0];draw();},function(e){VPM_MSG=['저장하지 못했습니다. '+errText(e),1];save.disabled=false;draw();});}}},'저장');
    var undo=h('button',{type:'button',class:'btn',on:{click:function(){VPM_D=vpmDraftOf(v);VPM_MSG=null;draw();}}},'되돌리기');
    box.replaceChildren(h('div',{class:'pdmnav'},h('button',{type:'button',class:'btn pdmnavb',on:{click:function(){VPM_ON='';VPM_D=null;VPM_MSG=null;draw();}}},h('span',{'aria-hidden':'true'},'←'),'뒤로')),
      h('div',{class:'asmcrumb'},h('button',{type:'button',on:{click:function(){VPM_ON='';VPM_D=null;VPM_MSG=null;draw();}}},'거래처'),h('i',{},'›'),h('b',{},v)),
      h('div',{class:'asmgrid asmvg'},vbOpen(v,{},secs.concat([h('div',{class:'actions'},save,undo,msg)]))));   /* v403 */
  };
  var imp=impBox(BYKEY.materials);   /* v257 사장님 「거래처 발주권한관리 품목을 영림원에서 불러오기로 리스트가작성되도록 해주세요」 — 5 자재등록과 같은 요청(erp_imports stepKey materials → 입력 작업자가 자재조회 500261 읽어 erp_materials) */
  var impBtn=h('button',{type:'button',class:'btn imp','aria-expanded':'false',on:{click:function(){imp.hidden=!imp.hidden;impBtn.setAttribute('aria-expanded',String(!imp.hidden));}}},ico('import'),'영림원에서 불러오기');
  mainEl.replaceChildren(h('section',{class:'card'},h('div',{class:'stephead'},h('h2',{},BYKEY.vperm.title)),h('div',{class:'actions'},impBtn,imp),box));
  vpmDraw=draw;draw();vrWatch(function(){if(vpmDraw===draw)draw();},false);
}
/* 관리자 › 아이디관리 — 폼에 있는 아이디 기능을 모음: 로그인한 아이디 목록(erp_staff vpId·입력 작업자 uid 끝 4자리 · 첫/마지막 로그인 · 관리자 · 보기 메뉴)과 내 아이디 로그아웃.
   아이디 만들기 = 벤더피아연동 확장(벤더피아 로그인 때 만듦) · 아이디 지우기·비밀번호 바꾸기·멈추기 = 폼에 없음(만들지 않음). 비밀번호는 보이지도 저장하지도 않는다. */
var idsDraw=null;
/* v572 사장님 「누가 몇시에 로그인했는지 기록해줘 로그인 기록은 다년간 아이디 클릭시 나타나게 해줘 -벤더피아 연동 로그인 포함」 — 아이디 누름 = 그 아이디 기록(해마다 읽음). 기록 시작 = 2026 */
function loginShow(uid,id){
  var box=h('div',{class:'staffbox'}),now=new Date().getFullYear(),ys=[],y;for(y=now;y>=2026;y--)ys.push(y);
  var sel=h('select',{'aria-label':'연도',style:'width:auto',on:{change:function(){draw();}}},ys.map(function(v){return h('option',{value:String(v)},v+'년');}));
  var dlg=h('dialog',{class:'stepdlg','aria-label':'로그인 기록'},h('div',{class:'stephead'},h('h2',{},id)),h('div',{class:'staffbar'},sel,h('button',{type:'button',class:'btn small',on:{click:function(){dlg.close();}}},'닫기')),box);
  var draw=function(){var v=+sel.value;box.replaceChildren(h('p',{class:'msg'},'불러오는 중'));
    db.range('erp_logins/'+uid+'/log','at',new Date(v,0,1),new Date(v+1,0,1)).then(function(l){if(+sel.value!==v)return;
      l.sort(function(a,b){return b.at.toMillis()-a.at.toMillis();});
      /* v573 old = 기록 시작(12-16 규칙 배포) 전에 서버·자료에 실제로 남아 있던 시각(로그인 횟수 아님) — 로그인 셈에 안 넣고 따로 보임 */
      var tbl=function(r,t2){return r.length?h('div',{class:'tw'},h('table',{},h('thead',{},h('tr',{},h('th',{},'시각'),h('th',{},t2))),
        h('tbody',{},r.map(function(x){return h('tr',{},h('td',{},v+'-'+staffTime(x.at.toDate())),h('td',{},x.src));})))):'';};
      var nw=l.filter(function(x){return !x.old;}),od=l.filter(function(x){return x.old;});
      box.replaceChildren(l.length?tbl(nw,'프로그램'):h('p',{class:'msg'},'기록 없음'));if(od.length)box.append(h('h3',{},'방문기록'),tbl(od,'남은 곳'));
    },function(e){if(+sel.value===v)box.replaceChildren(h('p',{class:'msg bad'},'로그인 기록을 읽지 못했습니다. '+errText(e)));});};
  dlg.addEventListener('close',function(){dlg.remove();});document.body.append(dlg);dlg.showModal();draw();
}
function renderIds(){
  erpClear();staffDraw=null;
  if(!ME||ME.admin!==true){if(!ME)erpWait();else renderNoPerm();return;}
  var box=h('div',{class:'staffbox'});
  idsDraw=function(){if(cur!=='ids')return;
    var list=(STAFF||[]).slice().sort(function(a,b){return String(a.firstAt||'').localeCompare(String(b.firstAt||''));});
    var me=h('div',{class:'staffbar'},h('span',{},'내 아이디 '+(ERP_USER&&ERP_USER.id||'')),h('button',{type:'button',class:'btn small',on:{click:function(){if(window.erpOut)window.erpOut();}}},'로그아웃'));
    box.replaceChildren(me,h('h3',{},'아이디 '+list.length+'개'),!STAFF?h('p',{class:'msg'+(STAFF_ERR?' bad':'')},STAFF_ERR?'아이디 목록을 읽지 못했습니다.':'불러오는 중'):
      h('div',{class:'tw'},h('table',{},h('thead',{},h('tr',{},['아이디','이름','구분','관리자','보기 메뉴','첫 로그인','마지막 로그인'].map(function(t,i){return h('th',{class:i===3||i===4?'c':null},t);}))),
        h('tbody',{},list.map(function(x){var nr=MENUS.filter(function(m){return (permOf(x.perms,m.k)||{}).r;}).length;
          return h('tr',{class:ERP_USER&&x.uid===ERP_USER.uid?'sel':null},h('td',{},x.agent===true?'uid 끝 '+String(x.uid).slice(-4):h('button',{type:'button',class:'btn small',on:{click:function(){loginShow(x.uid,x.vpId||x.email||'—');}}},x.vpId||x.email||'—')),h('td',{},x.name||'—'),h('td',{},x.agent===true?'입력 작업자':x.vpId?'담당자(벤더피아 아이디)':'담당자'),
            h('td',{class:'c'},x.admin===true?'관리자':'—'),h('td',{class:'c'},x.admin===true?'전체':nr+' / '+MENUS.length),h('td',{},staffTime(x.firstAt)),h('td',{},staffTime(x.lastAt)));})))));};
  var gbox=h('div',{class:'staffbox'});
  mainEl.replaceChildren(h('section',{class:'card'},h('div',{class:'stephead'},h('h2',{},BYKEY.ids.title)),box,gbox));
  idsDraw();
  gokView(gbox);
}
/* v259 구글 계정 승인 명단 — erp_gok/<이메일 소문자> {on,name,at,by}. 명단에 있고 「사용」 인 구글 계정만 로그인 뒤 쓸 수 있다(저장소 규칙이 막음).
   추가 = 이메일·이름 · 사용중지/다시 사용 = on 만 바꿈(지우지 않음). 사용중지는 그 사람이 다음에 자료를 읽거나 쓸 때부터 막힌다. */
var GOK=null,gokUn=null;
function gokView(box){
  if(gokUn){gokUn();gokUn=null;}
  var msg=h('p',{class:'msg','aria-live':'polite'}),emIn=h('input',{type:'email',placeholder:'구글 이메일',autocomplete:'off',autocapitalize:'off',style:'flex:1 1 240px;width:auto;min-width:0'}),nmIn=h('input',{type:'text',placeholder:'이름',style:'flex:0 1 140px;width:auto;min-width:0'});
  var say=function(t,bad){msg.textContent=t||'';msg.className='msg'+(bad?' bad':'');};
  var add=h('button',{type:'button',class:'btn small primary',on:{click:function(){var em=emIn.value.trim().toLowerCase();
    if(!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(em)){say('이메일을 확인하세요.',true);return;}
    add.disabled=true;db.gokSet(em,{on:true,name:nmIn.value.trim(),at:new Date().toISOString(),by:ERP_USER&&ERP_USER.mail||''}).then(function(){emIn.value='';nmIn.value='';say('추가했습니다.');},function(e){say('저장하지 못했습니다. ('+(e&&e.code||e)+')',true);}).then(function(){add.disabled=false;});}}},'추가');
  var tb=h('div');
  var draw=function(){if(cur!=='ids')return;
    var list=(GOK||[]).slice().sort(function(a,b){return String(a.at||'').localeCompare(String(b.at||''));});
    tb.replaceChildren(!GOK?h('p',{class:'msg'},'불러오는 중'):!list.length?h('p',{class:'msg'},'명단이 비어 있습니다.'):
      h('div',{class:'tw'},h('table',{},h('thead',{},h('tr',{},['구글 이메일','이름','상태','추가한 때',''].map(function(t,i){return h('th',{class:i===2||i===4?'c':null},t);}))),
        h('tbody',{},list.map(function(x){var on=x.on===true;
          return h('tr',{class:ERP_USER&&x.email===ERP_USER.id?'sel':null},h('td',{},x.email),h('td',{},x.name||'—'),h('td',{class:'c'},h('span',{class:'pill'+(on?' ok':' err')},on?'사용':'사용중지')),h('td',{},staffTime(x.at)),
            h('td',{class:'c'},h('button',{type:'button',class:'btn small',on:{click:function(ev){var b=ev.currentTarget;
              if(on&&ERP_USER&&x.email===ERP_USER.id&&!confirm('내 계정을 사용중지하면 이 폼을 더는 못 씁니다. 그래도 할까요?'))return;
              b.disabled=true;db.gokSet(x.email,{on:!on}).then(function(){say(on?'사용중지했습니다.':'다시 사용으로 바꿨습니다.');},function(e){b.disabled=false;say('바꾸지 못했습니다. ('+(e&&e.code||e)+')',true);});}}},on?'사용중지':'다시 사용')));})))));};
  box.replaceChildren(h('h3',{},'구글 계정 승인 명단'),h('p',{class:'msg'},'명단에 있고 「사용」 인 구글 계정만 로그인해 쓸 수 있습니다.'),
    h('div',{class:'staffbar'},emIn,nmIn,add),msg,tb);
  draw();
  if(db&&db.gokAll)gokUn=db.gokAll(function(l){GOK=l;draw();},function(e){GOK=[];draw();say('명단을 읽지 못했습니다. ('+(e&&e.code||e)+')',true);});
}
var PERM_SPLIT={'구매':1};   /* v121 사장님 「요청 품의 발주 단계가 있는 폼을 각각 분리 통합」 — 구매 화면마다 따로 권한(요청만·품의만). 옛 'p:구매' 권한은 permOf 가 구매 화면 모두로 읽는다(담당자 관리에서 다시 저장하면 화면별로 바뀜) */
function permOf(perms,k){perms=perms||{};if(perms[k])return perms[k];var s=BYKEY[k];return s&&s.page&&PERM_SPLIT[s.page]?perms['p:'+s.page]||null:null;}
function erpMenus(){
  var out=[];
  ['수입','구매','생산','물류'].forEach(function(pg){
    if(PERM_SPLIT[pg]){STEPS.filter(function(s){return s.page===pg&&!s.hidden;}).forEach(function(s){out.push({k:s.key,t:PAGE_NAMES[pg]+' · '+s.title,cols:['erp_'+s.key].concat(s.moreCols||[])});});
      /* v227 「발주서관리」 권한 뺌(화면 없음) */
      return;}   /* v121 구매는 화면마다 권한 */
    out.push({k:'p:'+pg,t:PAGE_NAMES[pg],cols:STEPS.filter(function(s){return s.page===pg;}).map(function(s){return 'erp_'+s.key;})});});
  /* v227 「발주서」(조립업체 발주 링크) 권한 뺌(화면 없음) */
  out.push({k:'vappr',t:'구매/발주 품의',cols:['erp_vreqs','erp_purchases']});   /* v266 품의 확인 = 요청 문서 + 한 번에 입력 저장 */
  out.push({k:'pdm',t:'생산/구매발주납품관리',cols:['erp_asmlink','erp_purflow','erp_purship','erp_vreqs','erp_pdmfav']});   /* v323 자주 쓰는 업체(erp_pdmfav) */   /* v255 구매발주요청(erp_vreqs) */   /* v237 발주확인·입고확인 기록(erp_purflow) */
  //   /* v230 거래처 박스만 · v236 조립처 발주링크 열쇠 문서(erp_asmlink) 쓰기 */
  out.push({k:'stocks',t:'물류 · [물류] 재고현황',cols:['erp_stocks']});
  STEPS.filter(function(s){return !s.hidden&&!s.page;}).forEach(function(s){
    out.push({k:s.key,t:s.n+'. '+s.title,cols:['erp_'+s.key].concat(STEPS.filter(function(x){return x.shownIn===s.key&&!x.page;}).map(function(x){return 'erp_'+x.key;}))});});
  return out;
}
var MENUS=erpMenus();
function menuOf(k){if(k==='vpnames')return 'p:물류';if(k==='pgb')return 'items';if(k==='bdreg'||k==='bdmix')return 'materials';if(k==='stocks'||isAdmKey(k)||k==='pdm'||k==='vappr')return k;if(k==='samei')return 'pdm';var s=BYKEY[k];if(!s)return k;if(s.page)return PERM_SPLIT[s.page]?k:'p:'+s.page;return s.shownIn||k;}
function canMenu(k,op){if(!ME)return false;if(ME.admin===true)return true;
  var p=permOf(ME.perms,k);return !!(p&&p[op]);}
/* 컬렉션 권한 = 그 컬렉션을 가진 메뉴 중 하나라도. erp_imports(불러오기 요청)는 어느 메뉴든 · v167 erp_rates(영림원 환율정보)는 수입·구매 메뉴 보기·저장 */
function colPerms(perms){
  var cols={},put=function(c,op){(cols[c]=cols[c]||{r:false,w:false,d:false})[op]=true;};
  MENUS.forEach(function(m){var p=permOf(perms,m.k)||{};['r','w','d'].forEach(function(op){if(p[op]){m.cols.forEach(function(c){put(c,op);});put('erp_imports',op);put('erp_questions',op);/* v369 질문 = 어느 메뉴든 */if(op!=='d')put('erp_agentq',op);if(op!=='d'&&/^p:수입$|^imp|^pur/.test(m.k))put('erp_rates',op);}});});
  return cols;
}
function canCol(col,op){if(!ME)return false;if(ME.admin===true)return true;var c=colPerms(ME.perms||{})[col];return !!(c&&c[op]);}
window.ERP_CAN=canCol;
function anyPerm(perms){return Object.keys(perms||{}).some(function(k){var p=perms[k]||{};return p.r||p.w||p.d;});}
function erpClear(){bulk=null;listBox=null;listBox2=null;sheetDraw=null;impDraw=null;ifRefresh=null;stkDraw=null;pdmDraw=null;pgbDraw=null;pdmStop();}   /* v236 pdmStop = 링크 읽기 끊음 */
function erpWait(){erpClear();staffDraw=null;mainEl.replaceChildren(h('section',{class:'card'},h('p',{class:'msg'},'불러오는 중')));}
/* 지금 메뉴를 못 보면 볼 수 있는 첫 메뉴로 */
function erpFixCur(){
  if(!cur)return;   /* v256 펼친 메뉴 없음은 그대로 */
  if(isAdmKey(cur)?ME&&ME.admin:canMenu(menuOf(cur),'r'))return;
  var m=MENUS.filter(function(x){return canMenu(x.k,'r');})[0];if(!m)return;
  var k=m.k.indexOf('p:')===0?STEPS.filter(function(s){return s.page===m.k.slice(2);})[0].key:m.k;
  cur=k;try{history.replaceState(null,'','#'+k);}catch(e){}
}
function renderNoPerm(){
  erpClear();staffDraw=null;
  var noAdmin=STAFF&&!STAFF.some(function(x){return x.admin===true;});
  var msg=h('p',{class:'msg','aria-live':'polite'});
  var boot=noAdmin?h('button',{type:'button',class:'btn primary',on:{click:function(){
    if(!confirm('이 계정('+(ERP_USER&&ERP_USER.id||'')+')을 관리자로 지정합니다.'))return;
    db.staffSet(ERP_USER.uid,{admin:true,permAt:new Date().toISOString(),permBy:ERP_USER.id}).then(function(){go('staff');},function(e){msg.textContent='지정하지 못했습니다. '+errText(e);msg.className='msg bad';});}}},'관리자로 지정'):'';
  mainEl.replaceChildren(h('section',{class:'card'},h('div',{class:'stephead'},h('h2',{},'권한이 없습니다')),
    h('p',{class:'msg bad'},'담당자 관리에서 권한을 받아야 합니다.'),h('div',{class:'actions'},boot,msg)));
}
/* 머리띠 오른쪽: 누구 · 로그아웃 */
function erpTop(){
  var bar=document.querySelector('.topbar-in');if(!bar||!ERP_USER)return;
  var w=document.getElementById('erp-who');
  if(!w){w=h('div',{id:'erp-who',class:'who'},h('span',{}),h('button',{type:'button',class:'btn small',on:{click:function(){if(window.erpOut)window.erpOut();}}},'로그아웃'));bar.append(w);}
  w.firstChild.textContent=(ME&&ME.name?ME.name+' · ':'')+ERP_USER.id;
}
function staffTime(t){var d=new Date(t);return isNaN(d)?'—':pad2(d.getMonth()+1)+'-'+pad2(d.getDate())+' '+pad2(d.getHours())+':'+pad2(d.getMinutes());}
var REGB_T='등록 버튼 막음 권한';function regBlocked(){return !!(typeof ME!=='undefined'&&ME&&ME.regBlock===true);}
function staffDraftOf(x){var p={};MENUS.forEach(function(m){var o=permOf(x.perms,m.k)||{};p[m.k]={r:!!o.r,w:!!o.w,d:!!o.d};});return {uid:x.uid,name:x.name||'',admin:x.admin===true,regBlock:x.regBlock===true,perms:p};}
function renderStaff(){
  erpClear();
  if(!ME||ME.admin!==true){if(!ME)erpWait();else renderNoPerm();return;}
  var box=h('div',{class:'staffbox'});
  staffDraw=function(){if(cur!=='staff')return;box.replaceChildren.apply(box,staffParts());};
  mainEl.replaceChildren(h('section',{class:'card'},h('div',{class:'stephead'},h('h2',{},'담당자 관리')),box));
  staffDraw();
}
function staffParts(){
  var list=(STAFF||[]).slice().sort(function(a,b){return String(a.firstAt||'').localeCompare(String(b.firstAt||''));});
  if(STAFF_SEL&&!list.some(function(x){return x.uid===STAFF_SEL;})){STAFF_SEL=null;STAFF_DRAFT=null;}
  var out=[h('h3',{},'담당자 '+list.length+'명')];
  if(!STAFF)out.push(h('p',{class:'msg'+(STAFF_ERR?' bad':'')},STAFF_ERR?'담당자 목록을 읽지 못했습니다.':'불러오는 중'));
  else out.push(h('div',{class:'tw'},h('table',{},
    h('thead',{},h('tr',{},['이름','벤더피아 아이디','관리자','보기 메뉴','공유 폴더','첫 로그인','마지막 로그인',''].map(function(t,i){return h('th',{class:i===2||i===3?'c':null},t);}))),
    h('tbody',{},list.map(function(x){
      var nr=MENUS.filter(function(m){return (permOf(x.perms,m.k)||{}).r;}).length;
      return h('tr',{class:x.uid===STAFF_SEL?'sel':null},
        h('td',{},x.name||'—'),h('td',{},x.agent===true?'uid 끝 '+String(x.uid).slice(-4):(x.vpId||x.email||'—')),   /* v127 입력 작업자 줄 = 아이디 대신 uid 끝 4자리 */h('td',{class:'c'},x.admin===true?'관리자':'—'),
        h('td',{class:'c'},x.admin===true?'전체':nr+' / '+MENUS.length),
        h('td',{},h('button',{type:'button',class:'btn small',on:{click:function(){staffFolder(x);}}},ico('link'),x.folder&&x.folder.url?'지정됨':'공유 폴더')),
        h('td',{},staffTime(x.firstAt)),h('td',{},staffTime(x.lastAt)),
        h('td',{},h('button',{type:'button',class:'btn small'+(x.uid===STAFF_SEL?' primary':''),on:{click:function(){STAFF_SEL=x.uid;STAFF_DRAFT=staffDraftOf(x);STAFF_MSG=null;staffDraw();}}},'권한')));
    })))));
  if(STAFF_SEL&&STAFF_DRAFT)out=out.concat(staffEditor(list.filter(function(x){return x.uid===STAFF_SEL;})[0]));
  return out.concat(staffRulesTable(),staffRepoTable());
}
function staffEditor(x){
  var D=STAFF_DRAFT,self=ERP_USER&&x.uid===ERP_USER.uid,msg=h('span',{class:'msg','aria-live':'polite'});
  var nameIn=h('input',{type:'text',value:D.name,'aria-label':'이름',on:{input:function(){D.name=nameIn.value;}}});
  var adm=h('input',{type:'checkbox',checked:D.admin,disabled:self,on:{change:function(){D.admin=adm.checked;staffDraw();}}});
  var rb=h('input',{type:'checkbox',checked:!!D.regBlock,on:{change:function(){D.regBlock=rb.checked;}}});
  var OPS=[['r','보기'],['w','저장'],['d','삭제']];
  var setOp=function(k,op,v){var p=D.perms[k];p[op]=v;if(op!=='r'&&v)p.r=true;if(op==='r'&&!v){p.w=false;p.d=false;}};
  var allOn=function(op){return MENUS.every(function(m){return D.perms[m.k][op];});};
  var head=h('tr',{},h('th',{},'메뉴'),OPS.map(function(o){
    var c=h('input',{type:'checkbox',checked:allOn(o[0]),disabled:D.admin,'aria-label':o[1]+' 모두',on:{change:function(){MENUS.forEach(function(m){setOp(m.k,o[0],c.checked);});staffDraw();}}});
    return h('th',{class:'c'},h('label',{},o[1]+' ',c));}));
  var body=MENUS.map(function(m){return h('tr',{},h('td',{},m.t),OPS.map(function(o){
    var c=h('input',{type:'checkbox',checked:D.admin||D.perms[m.k][o[0]],disabled:D.admin,'aria-label':m.t+' '+o[1],on:{change:function(){setOp(m.k,o[0],c.checked);staffDraw();}}});
    return h('td',{class:'c'},c);}));});
  var save=h('button',{type:'button',class:'btn primary',on:{click:function(){
    var name=D.name.trim(),who=name||x.vpId||x.email||'';
    if(!confirm(who+' 권한을 저장합니다.'))return;
    save.disabled=true;
    var perms=D.admin?{}:D.perms,o={name:name,admin:self?true:D.admin,regBlock:!!D.regBlock,perms:perms,cols:colPerms(perms),ok:D.admin||anyPerm(perms),permAt:new Date().toISOString(),permBy:ERP_USER?ERP_USER.id:''};
    db.staffSet(x.uid,o).then(function(){STAFF_MSG=['저장했습니다.',''];},function(e){STAFF_MSG=['저장하지 못했습니다. '+errText(e),' bad'];})
      .then(function(){save.disabled=false;staffDraw();});}}},'저장');
  if(STAFF_MSG){msg.textContent=STAFF_MSG[0];msg.className='msg'+STAFF_MSG[1];}
  var undo=h('button',{type:'button',class:'btn',on:{click:function(){STAFF_DRAFT=staffDraftOf(x);staffDraw();}}},'되돌리기');
  return [h('h3',{},(x.name||x.vpId||x.email||'')+' 권한'),
    h('div',{class:'staffbar'},h('label',{},'이름',nameIn),h('label',{},adm,'관리자'),h('label',{},rb,'등록 버튼 막음')),
    h('div',{class:'tw'},h('table',{},h('thead',{},head),h('tbody',{},body))),
    h('div',{class:'actions'},save,undo,msg)];
}
/* 공유 폴더 — 지정(저장)만 된다. 실제 드라이브 공유는 폼이 사장님 구글 드라이브 권한을 갖지 않아 못 한다(단추만 둠, 쓸지는 나중에 판단) */
function staffFolder(x){
  var f=x.folder||{},msg=h('p',{class:'msg','aria-live':'polite'});
  var url=h('input',{type:'url',value:f.url||'',placeholder:'https://drive.google.com/drive/folders/…'});
  var mail=h('input',{type:'email',value:f.email||'',placeholder:'구글 계정',autocomplete:'off'});
  var dlg=h('dialog',{class:'stepdlg','aria-label':'공유 폴더'});
  var save=h('button',{type:'button',class:'btn primary',on:{click:function(){
    var u=url.value.trim(),m=mail.value.trim();
    if(u&&!/^https:\/\/drive\.google\.com\/(drive\/(u\/\d+\/)?folders\/|open\?id=)[\w-]+/.test(u)){msg.textContent='드라이브 폴더 링크가 아닙니다.';msg.className='msg bad';return;}
    if(m&&!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(m)){msg.textContent='구글 계정 꼴이 아닙니다.';msg.className='msg bad';return;}
    save.disabled=true;
    db.staffSet(x.uid,{folder:u||m?{url:u,email:m,at:new Date().toISOString(),state:'공유 전'}:null}).then(function(){dlg.close();},function(e){save.disabled=false;msg.textContent='저장하지 못했습니다. '+errText(e);msg.className='msg bad';});}}},'저장');
  var share=h('button',{type:'button',class:'btn',disabled:true},'공유하기');
  dlg.append(h('h3',{},'공유 폴더 · '+(x.name||x.vpId||x.email||'')),
    h('div',{class:'f'},h('label',{},'폴더 링크'),url),h('div',{class:'f'},h('label',{},'구글 계정'),mail),
    h('div',{class:'actions'},save,share,h('button',{type:'button',class:'btn',on:{click:function(){dlg.close();}}},'닫기')),
    h('p',{class:'msg bad'},'공유하기 불가: 폼에는 사장님 구글 드라이브 공유 권한이 없습니다(확인 못 함 · 차후 판단).'),msg);
  dlg.addEventListener('close',function(){dlg.remove();});
  document.body.append(dlg);dlg.showModal();
}
function staffTable(title,head,rows,pill){
  return [h('h3',{},title,pill||''),h('div',{class:'tw'},h('table',{},h('thead',{},h('tr',{},head.map(function(t){return h('th',{},t);}))),
    h('tbody',{},rows.map(function(r){return h('tr',{},r.map(function(c,i){return h('td',{class:i?'w':null},c);}));}))))];
}
function staffRulesTable(){
  return staffTable('저장소 규칙',['권한','화면','저장소 규칙(배포 뒤)'],[
    ['로그인 안 함','폼 못 씀','erp_ 읽기·쓰기 막힘(익명 로그인 막힘)'],
    ['보기','메뉴 숨김','막지 않음 — 권한 받은 담당자는 erp_ 모두 읽음(드롭다운이 다른 메뉴 자료를 씀)'],
    ['저장','막힘','막힘 — 메뉴의 컬렉션마다'],
    ['삭제','막힘','막힘 — 메뉴의 컬렉션마다'],
    ['담당자 관리','관리자만','관리자만'],
    ['입력 작업자(AI)','—','「입력 작업자」 줄(uid 끝 4자리)에 모든 메뉴 권한을 주면 읽고 씀 — 비밀번호 없음'],
    ['다른 앱(조혼가구 등)','—','그대로(erp_ 밖은 안 바꿈)']],
    h('span',{class:'pill'+(ERP_RULES_ON?' ok':' err'),style:'margin-left:8px'},ERP_RULES_ON?'배포됨':'배포 전 — 지금은 화면에서만 막힘'));
}
function staffRepoTable(){
  return staffTable('비공개 저장소로 바꾸면',['항목','생기는 일','고칠 곳'],[
    ['GitHub Pages 주소 (vivivic-cloud.github.io/vivivic-apps/…)','무료 계정이면 Pages 가 꺼져 이 폼·모든 앱 주소가 안 열림. 유료(Pro)면 열리지만 화면은 누구나 봄','요금제 확인 못 함 · Firebase Hosting(vivivic-4b7ef)으로 옮기면 주소가 바뀜'],
    ['벤더피아연동 화면 글','확장이 github.io 에서 글을 받지 못해 확장 안 옛 글로 돎','벤더피아연동/불러오기.js 14줄 「깃」 · bg.js 깃글'],
    ['벤더피아연동 설치 안내','안 열림','벤더피아연동/index.html 주소'],
    ['확장이 붙는 주소','조혼가구 읽기·설치 표시가 vivivic-apps 주소에만 붙어, 주소가 바뀌면 끊김','벤더피아연동/manifest.json matches (덮어쓰기 필요)'],
    ['짚어서 지시하기','조혼가구·작업지시서 등이 ../shared/viggle.js 를 Pages 에서 받아 같이 안 뜸','shared/viggle.js · 각 앱 <script src>'],
    ['입력 작업자 git pull','이 맥은 됨(GitHub 로그인). 클라우드·다른 컴퓨터는 GitHub 권한이 있어야 함','작업자 세션 GitHub 연결'],
    ['다른 저장소·바깥 링크 (vivivic-docs, 북마크, 시트 안 링크)','확인 못 함','—'],
    ['구글시트 양식 웹앱(Apps Script)','영향 없음(드라이브만 씀)','—'],
    ['자료 보호','늘지 않음 — 파이어베이스 키는 원래 공개 값, 자료는 저장소 규칙이 지킴','저장소 규칙 배포(위)']]);
}
function go(k){if(BYKEY[k]&&BYKEY[k].shownIn)k=BYKEY[k].shownIn;cur=k;wSync();navOpen=NARROW()?'':null;try{history.replaceState(null,'','#'+k);}catch(e){location.hash=k;}renderNav();renderSum();renderStep();}
function refreshAll(){if(머리없음){if(!머리쉼)refreshLists();return;}   /* v577 쉬는 동안(등록저장 사이) = 목록 다시 안 만듦 · 다음 준비 때 한 번 */   /* v552 머리없음 = 화면 없음 */if(cur==='samei'&&window.동일품)window.동일품.다시();rateSyncAll();renderNav();renderSum();renderList();refreshLists();if(impDraw)impDraw();if(sheetDraw)sheetDraw();if(ifRefresh)ifRefresh();if(stkDraw)stkDraw();if(vpnDraw&&cur==='vpnames')vpnDraw();if(pdmDraw)pdmDraw();if(pgbDraw)pgbDraw();if(vpmDraw)vpmDraw();if(vapDraw)vapDraw();bdRedraw();podModSync();}   /* v257 불러온 자재가 들어오면 발주권한 후보 다시 */   /* v227 링크 맞추기 뺌 — 발주수정 자동(구매)만 */

/* ---------- boot ---------- */

/* v256 사장님 「입력폼 기본화면에 선택된 입력페이지가 기본으로 펼쳐져 있지 않도록 해주세요.」 — 처음 열면 메뉴만. 주소 #메뉴(메뉴를 고를 때마다 폼이 적음)도 펼치지 않고 뺌(임시: 폼 밖에서 #… 로 여는 링크 없음) */
/* v372 사장님(11-28) 「질문에 해당 부분 링크도 걸어 줄 수 있냐. 지금은 새로고침하면 메인 페이지로 돌아와서…」 — 주소 #메뉴 가 메뉴 박스에 있는 메뉴면 그 메뉴로 엶(새로고침·질문 링크). 그 밖 # 는 전처럼 뺌. 첫 화면 = 메뉴만(v256)은 # 없을 때 그대로 */
var BOOT_K=(function(){var k='';try{k=decodeURIComponent(location.hash.slice(1));}catch(e){}var ok=NAV_BOXES.some(function(b){return b.items().indexOf(k)>=0;})||(BYKEY[k]&&BYKEY[k].shownIn);return ok?k:'';})();
if(!머리없음)try{if(location.hash&&!BOOT_K)history.replaceState(history.state,'',location.pathname+location.search);}catch(e){}
dbP=connectDb();   /* v28: 발주 상품검색이 첫 화면부터 기다릴 수 있게 먼저 */
if(!머리없음){renderNav();renderSum();renderStep();refreshLists();}
if(BOOT_K&&!머리없음)go(BOOT_K);   /* v372 */


dbP.then(function(d){
  if(머리없음){db=d;머리연결끝=true;if(db){db.staffMe(function(me){ME=me||{};},function(){ME={};});if(머리켬)wSync();}return;}   /* v552 머리없음 = 내 권한만 · 자료는 준비() 때 */
  db=d;
  if(db){   /* v115 내 권한 → 화면, 담당자 목록(관리자·첫 관리자 지정) */
    db.staffSeen().then(function(){if(ERP_USER&&ERP_USER.boss)return db.staffSet(ERP_USER.uid,{admin:true});}).catch(function(e){console.warn('담당자 기록 못 함',e);});   /* v259 첫 관리자(규칙의 사장님 이메일) = 관리자 */
    db.loginLog().catch(function(e){console.warn('로그인 기록 못 함',e);});   /* v572 */
    db.staffMe(function(me){var was=ME?JSON.stringify([ME.admin,ME.perms,ME.regBlock]):null;ME=me||{};erpTop();
      if(was!==JSON.stringify([ME.admin,ME.perms,ME.regBlock])){erpFixCur();renderNav();renderSum();renderStep();}},function(e){console.warn('내 권한 못 읽음',e);ME={};erpTop();renderNav();renderStep();});
    db.staffAll(function(list){STAFF=list;renderNav();if(cur==='staff'&&staffDraw)staffDraw();else if(cur==='ids'&&idsDraw)idsDraw();else if(ME&&!canMenu(menuOf(cur),'r'))renderStep();},function(){STAFF=null;STAFF_ERR=true;});
  }
  if(!db){ME={admin:true};   /* 연결 못 함 — 예전처럼 화면은 보이고 저장은 안 됨 */
    renderNav();renderStep();
    bannerEl.append(h('div',{class:'banner'},'파이어베이스에 연결하지 못했습니다. 인터넷 연결을 확인하고 다시 열어 주세요. 지금은 입력해도 저장되지 않습니다.'));
    STEPS.forEach(function(s){data[s.key]=[];});IMPORTS=[];STOCKS=[];refreshAll();return;
  }
  wSync();   /* v225 읽기 줄이기 — 무엇을 어떻게 지켜보는지는 wDefs(늘·메뉴별·조건) */
});
})();

})();
