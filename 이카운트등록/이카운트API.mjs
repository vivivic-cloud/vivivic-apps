/* 이카운트 API 연결 — 이 맥미니에서만 돌림 (12-30 사장님 「기존 입력 내용부터 처리해야지 에이피아이연결은 언제해」)
   node 이카운트API.mjs 확인   인증키로 로그인만 해 봄(저장 없음)
   node 이카운트API.mjs 자료   보낼 거래처·품목을 만들어 ~/.vivivic/이카운트보낼자료/ 에 둠(보내지 않음)
   인증키 = ~/.vivivic/이카운트.json {회사코드,아이디,인증키,종류:'테스트'|'실제',ZONE?} — 저장소·채팅·출력에 적지 않는다.
   공식 설명서(이카운트 로그인 > API인증키발급 > API매뉴얼, 12-31 확인):
   ⚠ zone·login 실패가 같은 IP 에서 10번 넘으면 그 IP 의 API 뿐 아니라 이카운트 로그인까지 막힐 수 있음 → 저절로 되풀이하지 말 것. 연속 3번 실패하면 여기서 멈춤.
   ⚠ 테스트 키로 보내도 실제로 등록됨 · API 로는 새 등록만 되고 고치기·지우기는 안 됨 → 등록(보내기)은 사장님 허락 뒤에 붙인다.
   한도 = 저장 10초 1회, 한 번에 300건, 하루 5,000건(메뉴별) · 실서버 zone·login 10분 1회(테스트 10초) · 시간당 연속 오류 30건.
   테스트 키로 한 번 성공한 API 만 실제 키로 쓸 수 있음. 등록화면 기본탭에 없는 칸은 보내도 저장 안 됨. */
import {createRequire} from 'node:module';
import {readFileSync,writeFileSync,mkdirSync} from 'node:fs';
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
  const 거래처=할('cust').map(z=>{const r=z.rows[0];return 끝(z.k,{BUSINESS_NO:r['거래처코드'],CUST_NAME:r['거래처명'],BOSS_NAME:r['대표자명'],UPTAE:r['업태'],JONGMOK:r['종목'],TEL:r['전화번호']},
    [E.cust.at?'':'이카운트 거래처 목록을 아직 안 올림',r['거래처코드']?'':'거래처코드 없음'].filter(Boolean));});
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
  const o=보낼것(D,D.ecount),곳=path.join(집,'이카운트보낼자료');mkdirSync(곳,{recursive:true,mode:0o700});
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
async function 확인(){
  const 셈길=path.join(집,'이카운트실패.json');let n=0;try{n=JSON.parse(readFileSync(셈길,'utf8')).연속;}catch{}
  const 적=x=>writeFileSync(셈길,JSON.stringify({연속:x,때:new Date().toISOString()}),{mode:0o600});
  if(n>=3&&process.argv[3]?.normalize('NFC')!=='다시')throw Error('연속 '+n+'번 실패해 멈춤. 까닭을 고친 뒤에만 「확인 다시」로 한 번.');
  let s;try{s=JSON.parse(readFileSync(path.join(집,'이카운트.json'),'utf8'));}catch{throw Error('인증키가 아직 없습니다. 바탕화면 「이카운트 키 넣기」를 먼저.');}
  적(n+1);   /* 끊겨도 세어지게 먼저 적고, 되면 0 */
  const 앞=s.종류==='테스트'?'sboapi':'oapi';let z=s.ZONE;
  if(!z){const a=await 부름(`https://${앞}.ecount.com/OAPI/V2/Zone`,{COM_CODE:s.회사코드});z=a.Data?.ZONE;if(!z)throw Error('Zone 을 못 받음: '+(a.Error?.Message||a.Status)+' — 로그인한 이카운트 주소에서 보고 이카운트.json 의 ZONE 에 적기');}
  if(!/^[A-Za-z]{1,2}$/.test(z))throw Error('ZONE 모양이 이상함');
  const b=await 부름(`https://${앞}${z.toLowerCase()}.ecount.com/OAPI/V2/OAPILogin`,{COM_CODE:s.회사코드,USER_ID:s.아이디,API_CERT_KEY:s.인증키,LAN_TYPE:'ko-KR',ZONE:z});
  if(b.Data?.Datas?.SESSION_ID){적(0);console.log('로그인 됨 ·',s.종류,'· ZONE',z);}
  else throw Error('로그인 안 됨: '+(b.Error?.Message||b.Data?.Message||b.Data?.message||b.Status));
}
if(process.argv[1]&&path.resolve(process.argv[1])===fileURLToPath(import.meta.url)){
  const f={확인,자료}[(process.argv[2]||'').normalize('NFC')];
  if(!f){console.log('node 이카운트API.mjs 확인 | 자료');process.exit(1);}
  try{await f();}catch(e){console.error(e.message);process.exit(1);}
}
