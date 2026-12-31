/* 이카운트 API 연결 — 이 맥미니에서만 돌림 (12-30 사장님 「기존 입력 내용부터 처리해야지 에이피아이연결은 언제해」)
   node 이카운트API.mjs 확인   인증키로 로그인만 해 봄(저장 없음)
   node 이카운트API.mjs 자료   보낼 거래처·품목을 만들어 ~/.vivivic/이카운트보낼자료/ 에 둠(보내지 않음)
   node 이카운트API.mjs 보내기 거래처|품목 <이카운트 코드>   1건 등록 · 코드 자리에 「전부」 = 막힌 것·보낸 것 빼고 한 번에 300건까지(실제로 등록됨 · 사장님 허락 뒤에만 · 먼저 이카운트 거래처리스트 [사용중단포함] > [Excel] 로 새 목록을 받아 ~/.vivivic/이카운트목록/거래처.xlsx 로 둠)
     한 번 보낸 코드는 ~/.vivivic/이카운트보낸것.json 에 남아 다시 안 보냄. 답을 못 받았으면 다시 보내지 말고 화면에서 확인.
   인증키 = ~/.vivivic/이카운트.json {회사코드,아이디,인증키,종류:'테스트'|'실제',ZONE?} — 저장소·채팅·출력에 적지 않는다.
   공식 설명서(이카운트 로그인 > API인증키발급 > API매뉴얼, 12-31 확인):
   ⚠ zone·login 실패가 같은 IP 에서 10번 넘으면 그 IP 의 API 뿐 아니라 이카운트 로그인까지 막힐 수 있음 → 저절로 되풀이하지 말 것. 연속 3번 실패하면 여기서 멈춤.
   ⚠ 테스트 키로 보내도 실제로 등록됨 · API 로는 새 등록만 되고 고치기·지우기는 안 됨 → 허락받은 것만 보낸다.
   한도 = 저장 10초 1회, 한 번에 300건, 하루 5,000건(메뉴별) · 실서버 zone·login 10분 1회(테스트 10초) · 시간당 연속 오류 30건.
   테스트 키로 한 번 성공한 API 만 실제 키로 쓸 수 있음. 등록화면 기본탭에 없는 칸은 보내도 저장 안 됨. */
import {createRequire} from 'node:module';
import {readFileSync,writeFileSync,mkdirSync,existsSync,statSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
import {homedir} from 'node:os';
import path from 'node:path';
const 연=createRequire(import.meta.url)('../영림원외주입력/이카운트연동.js');
const 여기=path.dirname(fileURLToPath(import.meta.url)),집=path.join(homedir(),'.vivivic');
const 구분={'원재료':'0','제품':'1','반제품':'2','상품':'3','부재료':'4'};
const 길이={BUSINESS_NO:30,CUST_NAME:100,BOSS_NAME:50,UPTAE:50,JONGMOK:50,TEL:50,PROD_CD:20,PROD_DES:100,SIZE_DES:100,UNIT:6,WH_CD:5,CLASS_CD:5,CLASS_CD2:5,CLASS_CD3:5,CUST:30};

/* D = 입력폼 자료 · docs = erp_ecount 문서 → {거래처:[{k,몸,막}], 품목:[…]} · 이미 이카운트에 있는 거래처는 빠짐 */
export function 보낼것(D,docs){
  const M=연.만들기(D,r=>!!r.ylwGone,연.이음(docs).m),E={};연.TABS.forEach(x=>{E[x.id]=연.풀기(docs,x.id);});
  연.거래처맞춤(M,E.cust.E);
  const 코=(id,k)=>(E[id].E[k]||{}).c||'',할=id=>M[id].filter(z=>연.견줌(연.TABS.find(x=>x.id===id),z,E[id].E).s==='입력할 것');
  const 끝=(k,몸,막)=>{Object.keys(몸).forEach(c=>{if(몸[c]===''||몸[c]==null)delete 몸[c];else{몸[c]=String(몸[c]);if(길이[c]&&몸[c].length>길이[c])막.push(c+' '+길이[c]+'자 넘음');}});return {k,몸,막};};
  /* 이름은 같은데 코드가 다른 거래처가 이미 있으면 겹쳐 등록되므로 막음(12-31 영경유리·아인가구 = 이카운트 코드에 한 자리가 빠져 있음) */
  const 이름=s=>String(s||'').replace(/주식회사|유한회사|㈜|\([^)]*\)|\s/g,''),있=new Map(Object.values(E.cust.E).map(e=>[이름(e.v&&e.v['거래처명']),e.c]));
  const 거래처=할('cust').map(z=>{const r=z.rows[0];return 끝(z.k,{BUSINESS_NO:r['거래처코드'],CUST_NAME:r['거래처명'],BOSS_NAME:r['대표자명'],UPTAE:r['업태'],JONGMOK:r['종목'],TEL:r['전화번호']},
    [E.cust.at?'':'이카운트 거래처 목록을 아직 안 올림',r['거래처코드']?'':'거래처코드 없음',있.has(이름(r['거래처명']))?'이름 같은 거래처가 다른 코드로 있음':'',/^T/.test(r['거래처명'])?'시험용 T 거래처':''].filter(Boolean));});
  const 품목=할('item').map(z=>{const r=z.rows[0],막=[];
    const 찾=(id,k,이름)=>{if(!이름)return '';const c=코(id,k);if(!c)막.push((id==='proc'?'공정':'품목그룹')+' 코드 모름');return c;};
    const 몸={PROD_CD:r['품목코드'],PROD_DES:r['품목명'],SIZE_FLAG:r['규격']?'1':'',SIZE_DES:r['규격'],UNIT:r['단위'],PROD_TYPE:구분[r['품목구분']],WH_CD:찾('proc','n:'+r['생산공정'],r['생산공정']),IN_PRICE:r['입고단가'],OUTSIDE_PRICE:r['외주비단가'],OUTSIDE_PRICE_VAT:r['외주비단가']===''?'':r['외주비단가 부가세포함']==='Y'?'1':'0',CUST:r['구매처코드']};
    ['CLASS_CD','CLASS_CD2','CLASS_CD3'].forEach((c,i)=>{const g=r['품목그룹'+(i+1)];몸[c]=찾('grp','n:품목그룹'+(i+1)+'|'+g,g);});
    if(r['구매처']&&!r['구매처코드'])막.push('구매처 코드 모름');
    return 끝(z.k,몸,[...new Set(막)]);});
  return {거래처,품목};
}
function 자료(){
  const 파=path.join(여기,'../영림원외주입력/입력작업자/스크립트');
  const ks='vendors warehouses workcenters items materials processes boms contracts purprices ecount'.split(' ');
  const D=JSON.parse(execFileSync('python3',['-c','import sys,json\nsys.path.insert(0,sys.argv[1])\nimport 결과맞추기 as R\njson.dump({k:R.col("erp_"+k) for k in sys.argv[2:]},sys.stdout,default=str)',파,...ks],{maxBuffer:1<<30,encoding:'utf8'}));
  /* 이카운트에서 내려받은 거래처 목록(사용중단포함)을 ~/.vivivic/이카운트목록/거래처.xlsx 로 두면 있는 거래처를 뺌 */
  const 목=path.join(집,'이카운트목록/거래처.xlsx');let docs=D.ecount;
  if(existsSync(목)){
    const A=JSON.parse(execFileSync('python3',['-I','-c','import sys,json,site,warnings\nwarnings.simplefilter("ignore")\nsys.path.append(site.getusersitepackages())\nimport openpyxl\njson.dump([[("" if v is None else str(v)) for v in r] for r in openpyxl.load_workbook(sys.argv[1],data_only=True).active.values],sys.stdout)',목],{maxBuffer:1<<28,encoding:'utf8'}));
    const tab=연.TABS.find(x=>x.id==='cust'),R=연.목록읽기(tab,A,연.만들기(D,r=>!!r.ylwGone,연.이음(docs).m).cust);if(R.err)throw Error(R.err);
    docs=docs.filter(d=>d.t!=='cust').concat(연.묶기('cust',R.ent,statSync(목).mtime.toISOString(),'').map(x=>x.doc));
  }
  const o=보낼것(D,docs),곳=path.join(집,'이카운트보낼자료');mkdirSync(곳,{recursive:true,mode:0o700});
  for(const n of ['거래처','품목']){
    const 셈={};o[n].forEach(x=>x.막.forEach(w=>{셈[w]=(셈[w]||0)+1;}));
    writeFileSync(path.join(곳,n+'.json'),JSON.stringify(o[n],null,1),{mode:0o600});
    console.log(n,o[n].length+'건 · 바로 보낼 수 있음',o[n].filter(x=>!x.막.length).length+'건 · 막힌 까닭',셈);
  }
}
async function 부름(u,몸){
  const r=await fetch(u,{method:'POST',redirect:'manual',headers:{'Content-Type':'application/json'},body:JSON.stringify(몸),signal:AbortSignal.timeout(30000)});
  if(r.status===302||r.status===412)throw Error('호출 횟수를 넘음('+r.status+'). 10분 뒤 한 번만 다시.');
  return r.json();
}
async function 로그인(){
  const 셈길=path.join(집,'이카운트실패.json');let n=0;try{n=JSON.parse(readFileSync(셈길,'utf8')).연속;}catch{}
  const 적=x=>writeFileSync(셈길,JSON.stringify({연속:x,때:new Date().toISOString()}),{mode:0o600});
  if(n>=3&&!process.argv.some(a=>a.normalize('NFC')==='다시'))throw Error('연속 '+n+'번 실패해 멈춤. 까닭을 고친 뒤에만 「확인 다시」로 한 번.');
  let s;try{s=JSON.parse(readFileSync(path.join(집,'이카운트.json'),'utf8'));}catch{throw Error('인증키가 아직 없습니다. 바탕화면 「이카운트 키 넣기」를 먼저.');}
  적(n+1);   /* 끊겨도 세어지게 먼저 적고, 되면 0 */
  const 앞=s.종류==='테스트'?'sboapi':'oapi';let z=s.ZONE;
  if(!z){const a=await 부름(`https://${앞}.ecount.com/OAPI/V2/Zone`,{COM_CODE:s.회사코드});z=a.Data?.ZONE;if(!z)throw Error('Zone 을 못 받음: '+(a.Error?.Message||a.Status)+' — 로그인한 이카운트 주소에서 보고 이카운트.json 의 ZONE 에 적기');}
  if(!/^[A-Za-z]{1,2}$/.test(z))throw Error('ZONE 모양이 이상함');
  const b=await 부름(`https://${앞}${z.toLowerCase()}.ecount.com/OAPI/V2/OAPILogin`,{COM_CODE:s.회사코드,USER_ID:s.아이디,API_CERT_KEY:s.인증키,LAN_TYPE:'ko-KR',ZONE:z});
  if(b.Data?.Datas?.SESSION_ID){적(0);console.log('로그인 됨 ·',s.종류,'· ZONE',z);return {곳:`https://${앞}${z.toLowerCase()}.ecount.com/OAPI/V2/`,세션:b.Data.Datas.SESSION_ID};}
  else throw Error('로그인 안 됨: '+(b.Error?.Message||b.Data?.Message||b.Data?.message||b.Status));
}
/* 답의 줄마다 성공인지 — 줄 수가 안 맞으면 어느 줄인지 몰라 null */
export function 줄결과(b,n){
  let d=b.Data?.ResultDetails;if(typeof d==='string'){try{d=JSON.parse(d);}catch{d=null;}}
  return String(b.Status)==='200'&&!b.Error&&Array.isArray(d)&&d.length===n&&d.filter(x=>x.IsSuccess).length===Number(b.Data.SuccessCnt)?d.map(x=>({됨:!!x.IsSuccess,글:x.TotalError})):null;
}
export function 고르기(줄들,칸,코드,보낸={}){
  if(코드==='전부')return 줄들.filter(x=>!x.막.length&&!(보낸[x.몸[칸]]&&보낸[x.몸[칸]].결과!=='실패')).slice(0,300).map(x=>x.몸);
  const z=줄들.filter(x=>x.몸[칸]===코드);if(z.length!==1)throw Error('보낼 것에서 '+코드+' 를 '+z.length+'건 찾음');
  if(z[0].막.length)throw Error('아직 못 보냄: '+z[0].막.join(', '));
  if(보낸[코드]&&보낸[코드].결과!=='실패')throw Error('이미 보낸 적 있음('+보낸[코드].결과+'). 이카운트 화면에서 확인.');
  return [z[0].몸];
}
async function 보내기(){
  const [무,코드]=process.argv.slice(3).map(a=>a.normalize('NFC')),T={거래처:['AccountBasic/SaveBasicCust','CustList','BUSINESS_NO'],품목:['InventoryBasic/SaveBasicProduct','ProductList','PROD_CD']}[무];
  if(!T||!코드)throw Error('보내기 거래처|품목 <이카운트 코드>|전부');
  자료();
  const 길=path.join(집,'이카운트보낸것.json'),다=existsSync(길)?JSON.parse(readFileSync(길,'utf8')):{},앞=무+' ';
  const 보낸=Object.fromEntries(Object.entries(다).filter(([k])=>k.startsWith(앞)).map(([k,v])=>[k.slice(앞.length),v]));
  const 몸들=고르기(JSON.parse(readFileSync(path.join(집,'이카운트보낼자료',무+'.json'),'utf8')),T[2],코드,보낸);
  if(!몸들.length)throw Error('보낼 것이 없음');
  const 적=(f)=>{몸들.forEach((몸,i)=>{다[앞+몸[T[2]]]={...f(i),때:new Date().toISOString(),몸};});writeFileSync(길,JSON.stringify(다,null,1),{mode:0o600});};
  const {곳,세션}=await 로그인();
  적(()=>({결과:'답 못 받음'}));   /* 끊기면 이대로 남아 두 번 안 보냄 */
  const b=await 부름(곳+T[0]+'?SESSION_ID='+encodeURIComponent(세션),{[T[1]]:몸들.map(몸=>({BulkDatas:몸}))}),줄=줄결과(b,몸들.length);
  적(i=>줄?{결과:줄[i].됨?'등록됨':'실패',답:줄[i].글}:{결과:'확인 필요',답:{Status:b.Status,Error:b.Error,Data:b.Data}});
  const 안=몸들.filter(m=>다[앞+m[T[2]]].결과!=='등록됨');
  console.log(무,몸들.length+'건 보냄 · 등록됨',몸들.length-안.length,'· 안 됨',안.length,b.Data?.QUANTITY_INFO||'');
  안.forEach(m=>console.log(' ',m[T[2]],다[앞+m[T[2]]].결과,JSON.stringify(다[앞+m[T[2]]].답)));if(안.length)process.exitCode=1;
}
if(process.argv[1]&&path.resolve(process.argv[1])===fileURLToPath(import.meta.url)){
  const f={확인:로그인,자료,보내기}[(process.argv[2]||'').normalize('NFC')];
  if(!f){console.log('node 이카운트API.mjs 확인 | 자료 | 보내기');process.exit(1);}
  try{await f();}catch(e){console.error(e.message);process.exit(1);}
}
