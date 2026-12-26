/* 칸 하나 고치기 시험 — 올리기 전에 돌림: node 발주역입력/tools/칸속도시험.mjs [제품수]
   지어낸 자료 + 가짜 파이어베이스(바깥 통신 모두 막음)로 진짜 화면을 크롬에 띄워 한 칸씩 고침 → 새로 만든 줄 0 · 쓴 문서 1 · 표를 새로 그린 것과 같음 · 오류 0.
   걸린 시간은 보여 주기만 함(기계마다 다름). Playwright 자리 = PLAYWRIGHT, 크롬 자리 = CHROME 로 바꿀 수 있음. */
import { createRequire } from 'node:module'; import { fileURLToPath } from 'node:url'; import fs from 'node:fs'; import path from 'node:path'; import assert from 'node:assert/strict';
const PW = process.env.PLAYWRIGHT || '/Applications/ChatGPT.app/Contents/Resources/cua_node/lib/node_modules/playwright', CHROME = process.env.CHROME || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
if(!fs.existsSync(PW) || !fs.existsSync(CHROME)){ console.log('안 돌림 — Playwright 나 크롬이 이 기계에 없음'); process.exit(2); }
const { chromium } = createRequire(import.meta.url)(PW);
const R = fileURLToPath(new URL('../../', import.meta.url)), P = +process.argv[2] || 14;
const FB=`
const W=window;W.__S=W.__S||{};W.__L=W.__L||[];W.__writes=W.__writes||[];W.__fires=0;
const j=x=>x.join('/');export const getFirestore=()=>({});export const initializeApp=(c,n)=>({name:n||'d'});export const getApps=()=>[];export const getApp=()=>({});
export const getAuth=a=>({app:a||{},currentUser:{uid:'t',isAnonymous:false}});export const signInAnonymously=async()=>({user:{uid:'t'}});
export const onAuthStateChanged=(a,f)=>{setTimeout(()=>f({uid:'t',email:'t',isAnonymous:false}),1);return()=>{}};export const signOut=async()=>{};
export const collection=(db,...p)=>({k:'c',path:j(p)});export const doc=(db,...p)=>db&&db.k==='c'?({k:'d',path:db.path+'/'+p[0],id:p[0]}):({k:'d',path:j(p),id:p[p.length-1]});
export const query=c=>c;export const where=()=>0,orderBy=()=>0,limit=()=>0,documentId=()=>'id';export const deleteField=()=>({__del:1}),serverTimestamp=()=>1,increment=n=>n,arrayUnion=(...a)=>a;
const c1=x=>x===undefined?undefined:JSON.parse(JSON.stringify(x));
const ds=(p,pend)=>({id:p.split('/').pop(),exists:()=>p in W.__S,data:()=>c1(W.__S[p]),metadata:{hasPendingWrites:!!pend,fromCache:false},ref:{path:p}});
const qs=(p,ch)=>{const ks=Object.keys(W.__S).filter(k=>k.startsWith(p+'/')&&!k.slice(p.length+1).includes('/')).sort();const docs=ks.map(k=>ds(k,ch&&ch.includes(k)));return{docs,size:docs.length,empty:!docs.length,forEach:f=>docs.forEach(f),metadata:{fromCache:false,hasPendingWrites:!!ch},docChanges:()=>docs.filter(d=>!ch||ch.includes(p+'/'+d.id)).map(d=>({type:ch?'modified':'added',doc:d}))}};
export const onSnapshot=(q,...a)=>{const f=a.find(x=>typeof x==='function');const l={q,f};W.__L.push(l);setTimeout(()=>f(q.k==='d'?ds(q.path):qs(q.path)),2);return()=>{const i=W.__L.indexOf(l);if(i>=0)W.__L.splice(i,1)}};
export const getDoc=async d=>ds(d.path),getDocs=async q=>qs(q.path),getDocFromServer=getDoc,getDocsFromServer=getDocs;
const mg=(a,b)=>{for(const k in b){const v=b[k];if(v&&v.__del)delete a[k];else if(v&&typeof v==='object'&&!Array.isArray(v)){if(!a[k]||typeof a[k]!=='object')a[k]={};mg(a[k],v)}else a[k]=v}return a};
const wr=(d,v,m)=>{W.__writes.push(d.path);W.__S[d.path]=m?mg(W.__S[d.path]||{},v):c1(v);for(const l of [...W.__L]){if(l.q.path===d.path){W.__fires++;l.f(ds(d.path,1))}else if(l.q.k==='c'&&d.path.startsWith(l.q.path+'/')&&!d.path.slice(l.q.path.length+1).includes('/')){W.__fires++;l.f(qs(l.q.path,[d.path]))}}};
export const setDoc=async(d,v,o)=>{wr(d,v,o&&o.merge);await new Promise(r=>setTimeout(r,60))},updateDoc=async(d,v)=>{wr(d,v,1)},addDoc=async()=>({}),deleteDoc=async()=>{};
export const writeBatch=()=>{const q=[];return{set:(d,v,o)=>q.push([d,v,o&&o.merge]),update:(d,v)=>q.push([d,v,1]),delete(){},commit:async()=>{q.forEach(x=>wr(...x));await new Promise(r=>setTimeout(r,60))}}};
export const runTransaction=async(db,f)=>f({get:async d=>ds(d.path),set:(d,v,o)=>wr(d,v,o&&o.merge),update:(d,v)=>wr(d,v,1),delete(){}});
export const getCountFromServer=async()=>({data:()=>({count:0})});export const getStorage=()=>({}),ref=()=>({}),getDownloadURL=async()=>{throw 1},getBytes=async()=>{throw 1},uploadBytes=async()=>{};export class FieldPath{};export const connectFirestoreEmulator=()=>{};`;
const T={'.html':'text/html','.js':'text/javascript','.css':'text/css','.json':'application/json'};
(async()=>{const b=await chromium.launch({executablePath:CHROME,headless:true,args:['--no-sandbox']});const p=await b.newPage({viewport:{width:1600,height:900}});
const errs={};p.on('pageerror',e=>{const k=e.message.slice(0,150);errs[k]=(errs[k]||0)+1});p.on('dialog',d=>d.accept('새분류'));
await p.route('**/*',r=>{const u=new URL(r.request().url());if(u.host.includes('gstatic')&&u.pathname.includes('firebase'))return r.fulfill({contentType:'text/javascript; charset=utf-8',body:FB});
 if(u.host!=='localhost')return r.abort();const f=R+decodeURIComponent(u.pathname);if(!fs.existsSync(f)||fs.statSync(f).isDirectory())return r.fulfill({status:404,body:''});
 let body=fs.readFileSync(f);
 r.fulfill({contentType:(T[path.extname(f)]||'application/octet-stream')+'; charset=utf-8',body});});
await p.addInitScript(P=>{const S=window.__S={},B='artifacts/vivivic-4b7ef/public/data/',C=B+'발주역입력_영림원품목등록/';
 const K=['품번','품명','규격','기준단위','품목자산분류','내외자구분','품목대분류','품목중분류','품목소분류','모품목(상위 품번)','투입수량','공정흐름','색상','결보호','보링수량','보드두께','엣지두께','합판코드','필름코드','엣지W','엣지D','재단률','필름 소요량(M)','기본구매처'];
 const parts=['상판','지판','측판L','측판R','도어L','도어R','이동선반','백판넬(2.7t)','걸레받이','마이다'];const row=[];let n=1;const mk=o=>({행:n++,v:K.map(k=>o[k]??'')});const ps=[];
 for(let i=0;i<P;i++){const c='T'+i;ps.push(c);row.push(mk({품번:c,품명:'시험제품 '+i,기준단위:'EA',품목자산분류:'제품',내외자구분:'내자'}));
  parts.forEach((q,x)=>row.push(mk({품번:c+'-'+x,품명:'시험제품 '+i+'_'+q,규격:(400+i*3+x)+'*'+(300+x*7+i),기준단위:'EA',품목자산분류:'반제품',내외자구분:'내자','모품목(상위 품번)':c,투입수량:'1',공정흐름:x===7?'재단':'재단-엣지-보링',결보호:'O',보링수량:'4',보드두께:'18',엣지두께:'1',합판코드:'mat1',필름코드:'mat2',엣지W:'2',엣지D:'2'})));}
 S[C+'_시트목록']={시트들:[{이름:'품목등록업로드',칸:K,조각:1},{이름:'BOM등록업로드',칸:['모품목번호','하위품번'],조각:1}]};S[C+'품목등록업로드_1']={줄:row};S[C+'_고른제품']={제품:ps};
 S[B+'발주역입력_업체별단품/_업체목록']={업체들:['시험가구']};S[B+'발주역입력_업체별단품/시험가구']={칸:['단품코드'],줄:ps.map(x=>({v:[x]}))};
 S[B+'발주역입력_영림원품목등록_입력/_x']={값:{}};
 {const V=S[B+'발주역입력_영림원품목등록_입력/_x'].값,m={합판코드:'mat1'};for(let i=0;i<P;i++){V['T'+i+'-0']={...m,...(i<4&&{결보호:'O'})};V['T'+i+'-1']={...m,...(i<6&&{결보호:'X'})};V['T'+i+'-2']={...m,...(i<6&&{결보호:i<4?'X':'O'})};}   /* 추천 시험: 상판 4제품(적음) · 지판 6제품 모두 X · 측판L 갈림 */
  const 오={합판코드:'pb-00-xx-no'};V['T5-7']={...오,결보호:'O'};V['T6-7']=오;V['T6-8']=오;
  if(P>10){const 흐='재단-엣지-보링';for(let i=0;i<7;i++)V['T'+i+'-6']=V['T'+i+'-4']={...m,공정흐름:흐};V['T7-4']={합판코드:'mat2',공정흐름:'재단'};V['T8-4']=m;V['T7-6']={합판코드:'mat2',공정흐름:'재단'};V['T8-6']=m;   /* 이동선반 = 부속명만으로는 갈림 · 자재까지 보면 하나 */
   for(const x of [3,9]){for(let i=0;i<6;i++)V['T'+i+'-'+x]={합판코드:'pb-18-aa',공정흐름:'재단'};V['T6-'+x]={합판코드:'pb-15-bb',공정흐름:흐};V['T7-'+x]={합판코드:'pb-18-cc'};}}}   /* 측판R · 마이다 = 처음 보는 자재 → 두께로 · 측판은 안 냄 */
 for(let i=0;i<40;i++)S['erp_classes/c'+i]={kind:'제상품',big:'대'+i%2,mid:'대'+i%2+'_중'+i%4,name:'대'+i%2+'_중'+i%4+'_소'+i,status:'완료'};
 ['재단','엣지','보링','조립'].forEach((x,i)=>S['erp_processes/p'+i]={name:x,status:'완료'});S['erp_flows/f1']={name:'재단-엣지-보링',status:'완료'};S['erp_flows/f2']={name:'재단',status:'완료'};S['erp_vendors/v']={name:'시험가구',sangho:'시험가구',status:'완료',kinds:['외주가공거래처']};
 ['mat1','mat2','pb-00-xx-no','pb-18-aa','pb-15-bb','pb-18-cc'].forEach(x=>S['erp_materials/'+x]={code:x,name:x,status:'완료',asset:'원자재'});
 window.__long=[];new PerformanceObserver(l=>l.getEntries().forEach(e=>window.__long.push([e.startTime,e.duration]))).observe({type:'longtask'});
},P);
await p.goto('http://localhost/발주역입력/영림원품목등록.html');await p.waitForTimeout(9000);
const st=await p.evaluate(()=>({rows:document.querySelectorAll('#속 tbody tr').length,ed:document.querySelectorAll('#속 td.편').length,state:document.getElementById('목상태').innerText.slice(0,80),txt:document.getElementById('속').innerText.slice(0,120),L:window.__L.length,ks:[...new Set([...document.querySelectorAll('#속 td[data-k]')].map(t=>t.dataset.k))].slice(0,40).join(',')}));
assert(st.rows>P,'표가 안 뜸');
const run=(name,k,v,row)=>p.evaluate(async([name,k,v,row])=>{const td=[...document.querySelectorAll(`#속 td[data-k="${k}"]`)].filter(t=>t.classList.contains('편'))[row];if(!td)return name+': 칸 없음';const pp=td.parentNode.dataset.p;
 const cnt={};const fs=['표만들기','칸칠','연동칠','흐름상태','공통적용','고른제품바뀜','모두보내기','BOM다시','계산그리기'];const org={};for(const f of fs){org[f]=window[f];if(!org[f])continue;window[f]=function(){const t=performance.now();try{return org[f].apply(this,arguments)}finally{const c=cnt[f]=cnt[f]||[0,0];c[0]++;c[1]+=performance.now()-t}}}
 const old=new Set(document.querySelectorAll('#속 tbody tr'));window.__writes.length=0;window.__fires=0;window.__long.length=0;const t0=performance.now();바꿈([{p:pp,k,v}]);const sync=performance.now()-t0;
 await new Promise(r=>setTimeout(r,6000));const now=[...document.querySelectorAll('#속 tbody tr')];const nw=now.filter(r=>!old.has(r)).length;for(const f of fs)if(org[f])window[f]=org[f];
 return {name,p:pp,새로만든줄:nw+'/'+now.length,쓴문서:window.__writes.length,쓴곳:[...new Set(window.__writes.map(x=>x.split('/').slice(4).join('/').slice(0,40)))].slice(0,6),알림:window.__fires,바로ms:Math.round(sync),멈춤합ms:Math.round(window.__long.reduce((a,x)=>a+x[1],0)),멈춤:window.__long.map(x=>Math.round(x[0]-t0)+':'+Math.round(x[1])),함수:Object.fromEntries(Object.entries(cnt).map(([f,c])=>[f,c[0]+'회 '+Math.round(c[1])+'ms']))}},[name,k,v,row]);
for(const a of [['보통칸(결보호)','결보호','X',6],['대분류','품목대분류','대1',0],['중분류','품목중분류','대1_중1',0],['소분류','품목소분류','대1_중1_소1',0],['대분류 다른줄','품목대분류','대1',1]]){const z=await run(...a);assert(z&&typeof z==='object',String(z));console.log(z.name,'· 새로 만든 줄',z.새로만든줄,'· 쓴 문서',z.쓴문서,'· 멈춤',z.멈춤합ms+'ms');
 assert(z.새로만든줄.startsWith('0/')&&z.새로만든줄!=='0/0',z.name+' — 줄을 새로 만듦 '+z.새로만든줄);assert.equal(z.쓴문서,1,z.name+' — 쓴 문서 '+z.쓴곳);}
const 견=await p.evaluate(async()=>{const 찍=()=>[...받은[품목시트].querySelectorAll('tbody tr')].map(tr=>[...tr.cells].map(td=>[td.textContent,[...td.classList].filter(c=>!/^(고름|표입력|세모)/.test(c)).sort().join(' '),td.title].join('|')));const 단=()=>[...document.querySelectorAll('#고름 .흐름표')].map(x=>x.textContent+x.className).join('/');const a=찍(),c=단();const rows=new Set(받은[품목시트].querySelectorAll('tbody tr'));공통판='';캐시비움();연동칠();칸칠();연동칠();await new Promise(r=>setTimeout(r,2500));const b=찍(),d=단();const 다=[];a.forEach((r,i)=>r.forEach((x,j)=>{if(!b[i]||x!==b[i][j])다.push(i+','+j+': '+x+' => '+(b[i]||[])[j])}));return{칸:a.flat().length,다름:다.length,예:다.slice(0,5),단추같음:c===d,새로만듦:[...받은[품목시트].querySelectorAll('tbody tr')].filter(r=>!rows.has(r)).length}});assert(견.칸>1000);assert.equal(견.다름,0,'표를 새로 그린 것과 다름 '+견.예.join(' / '));assert(견.단추같음,'메뉴 단추 셈이 다름');console.log('칸',견.칸,'다름 0');
/* 추천(선택추천.js) — 보일 곳에만 보임 · 드롭에서 고르면 손 값 + 그때 추천(같은 문서) · 그대로 고른 값은 다시 안 셈 · 다르게 고르면 셈 */
if(P>10){const 봄=()=>p.evaluate(()=>{추천칠(받은[품목시트]);return Object.fromEntries([...document.querySelectorAll('#속 td[data-k="결보호"][data-반="1"]')].map(t=>[t.parentNode.dataset.p,{글:t.textContent,추:t.dataset.추천||''}]))});
 const 고름=async(q,v)=>{const td=p.locator(`#속 tr[data-p="${q}"] td[data-k="결보호"]`);await p.evaluate(()=>{window.__writes.length=0});await td.scrollIntoViewIfNeeded();await td.click();await p.keyboard.press('Alt+ArrowDown');await p.waitForTimeout(300);const 드=await p.evaluate(()=>[...document.querySelectorAll('body *')].filter(e=>!e.children.length&&/제품 중/.test(e.textContent)&&!e.closest('#속')&&e.offsetParent).map(e=>e.textContent).join('|'));
  if(process.env.SHOT)await p.screenshot({path:process.env.SHOT+'-'+q+'.png'});await p.keyboard.type(v);await p.keyboard.press('Enter');await p.waitForTimeout(1500);return{드,쓴:await p.evaluate(q=>{const o=Object.entries(window.__S).find(([k,v])=>k.includes('등록_입력/')&&v.값&&v.값[q]&&v.값[q].결보호);return{수:window.__writes.length,값:o&&o[1].값[q]}},q)}};
 let s=await 봄();assert.equal(s['T6-1'].추,'추천 X · 6제품 중 6');assert.equal(s['T6-1'].글,'','칸 글은 그대로 빈칸');assert.equal(s['T0-1'].추,'','손 값 있는 칸');assert.equal(s['T6-0'].추,'','자료 적음');assert.equal(s['T6-2'].추,'','갈림');
 assert.deepEqual([s['T5-7'],s['T6-7'],s['T6-8']],[{글:'O',추:''},{글:'X',추:''},{글:'O',추:''}],'내추럴오크 규칙 = 새 자동 칸만');
 await p.evaluate(()=>{등록잠긴.set('T7-1','완료');조혼값.set('T8-1',{})});s=await 봄();assert.equal(s['T7-1'].추+s['T8-1'].추,'','등록된 줄 · 조혼 줄');await p.evaluate(()=>{등록잠긴.delete('T7-1');조혼값.delete('T8-1');추천칠(받은[품목시트])});
 let z=await 고름('T6-1','X');assert(z.드.includes('추천 X · 6제품 중 6'),'드롭 머리 '+z.드);assert.equal(z.쓴.수,1);assert.equal(z.쓴.값.결보호,'X');assert.equal(z.쓴.값['추천@결보호'],'X');
 s=await 봄();assert.equal(s['T6-1'].추,'');assert.equal(s['T9-1'].추,'추천 X · 6제품 중 6','추천대로 고른 값은 다시 세지 않음');
 z=await 고름('T9-1','O');assert(z.드.includes('1번 중 1번'),z.드);assert.equal(z.쓴.값.결보호,'O');assert.equal(z.쓴.값['추천@결보호'],'X');s=await 봄();assert.equal(s['T10-1'].추,'','다르게 고른 값은 세어져 갈림');
 {const td=p.locator('#속 tr[data-p="T9-1"] td[data-k="결보호"]');await td.click();await p.keyboard.press('Delete');await p.waitForTimeout(1500);const v=await p.evaluate(()=>[입력['T9-1'].결보호,입력['T9-1']['추천@결보호']]);assert.deepEqual(v,['',''],'값을 지우면 추천 표시도 지움');assert.equal((await 봄())['T10-1'].추,'추천 X · 6제품 중 6');}
 {const 흐=await p.evaluate(()=>Object.fromEntries([...document.querySelectorAll('#속 td[data-k="공정흐름"]')].map(t=>[t.parentNode.dataset.p,t.dataset.추천||''])));assert.equal(흐['T8-6'],'추천 재단-엣지-보링 · 7제품 중 7');assert.equal(흐['T8-4'],'','도어는 안 냄');assert.equal(흐['T7-9'],'추천 재단 · 6제품 중 6','자재가 처음이면 두께로');assert.equal(흐['T7-3'],'','측판은 두께만으로 안 냄');assert.equal(흐['T9-7']+흐['T9-6'],'','2.7T 백판넬 · 단서 없음');
  const td=p.locator('#속 tr[data-p="T8-6"] td[data-k="공정흐름"]');await td.click();await p.keyboard.press('Alt+ArrowDown');await p.waitForTimeout(300);if(process.env.SHOT)await p.screenshot({path:process.env.SHOT+'-흐름.png'});await p.keyboard.press('ArrowDown');await p.keyboard.press('Enter');await p.waitForTimeout(1500);assert.deepEqual(await p.evaluate(()=>[입력['T8-6'].공정흐름,입력['T8-6']['추천@공정흐름']]),['재단-엣지-보링','재단-엣지-보링'],'맨 위 = 추천');}
 const t0=await p.evaluate(()=>{const a=performance.now();for(let i=0;i<20;i++)추천칠(받은[품목시트]);return (performance.now()-a)/20});console.log('추천 시험 통과 · 다시 칠',t0.toFixed(1)+'ms');}
assert.deepEqual(errs,{});console.log('통과');await b.close();})().catch(e=>{console.error(e);process.exit(1)});
