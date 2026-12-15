/* 발주역입력 / 단품자동.js v28 — 로앤·이룸 출고내역 제품명 「단품 추가」 자동 선택(한 벌, 두 쪽 같이)
   v1(12-13, 로앤 v1.12.0 · 이룸산업 v1.10.0): 사장님(그대로) 「업체별단품명과 연결된 테스트서버용의 품명의 부속 사이즈를 확인하여 부속명과 사이즈 일치시 로앤이룸출고명세의 제품명에 선택되게 해주세요」
     · 「유사사이즈 는 선택목록에 최상단에 나타나제품명을 선택할 수 있게 해주세요」 · 「같은 부속명·사이즈가 똑같은 제품이 여럿이면 - 네 모두 선택되게 해주세요」
     · 「사람이 이미 고른 칸은 - 제품명을 추가할 수 있습니다. 사람이 고른것을 유지하고 추가해 주세요」
   셈(제품명 p 하나 = 그 제품명의 9달 모든 줄):
     ① 줄마다 출고업체 → 업체별 단품명 거래처(업체단품.맞춤) · 품목명(첫 사이즈 앞) → 손 확정 부속명(창고 {부속자리}/_전체 부속[품목명], 나뉘면 부속[품목명\t위]·[\t아래])
        — 자동 품목명(부속명통일 자동)은 안 씀(단품에서 나오는 값이라 돌고 돎) · 손 확정 없는 줄은 안 봄. 사이즈 = 품목 글자 첫 숫자*숫자.
     ② 그 거래처 단품마다 테스트서버용 제품(품번 = 단품코드, 대소문자 무시) 아래 품번 있는 반제품 줄의 부속명(품명 마지막 「_」 뒤 — 부속명통일 자동·영림원품목등록 공모꼬리와 같은 자리)·규격.
     ③ (부속명, 사이즈) 짝마다: 부속명 같음 + 규격 두 수가 차례까지 똑같음 = 「같음」 · 부속명 같음 + ±2mm(돌린 것 포함, 같음 아님) = 「비슷」.
     ④ v2(12-13, 로앤 v1.12.1 · 이룸산업 v1.10.1): 자동 = 그 제품명의 그 거래처 확정 짝(부속명·사이즈)이 **모두** 그 단품 부속과 「같음」인 단품(여럿이면 모두). 한 짝이라도 비슷·다름이면 자동 아님.
        — 사장님 「야 이건 사이즈가 다른데 상판사이즈가 다른데 어재 이러니」: v1(맞는 짝이 가장 많은 단품, 같은 수면 모두)은 로앤 「킨포크 하부장/28T(W)」 확정 짝 2개(상판 1200*400 · 800*400) 중 하나만 맞는 단품 16개가 1:1 동점으로 15개 자동이 됨.
     ④(v1, 지난 규칙) 자동 = 맞는 짝(같음 + 비슷)이 가장 많은 단품 중 그 짝이 모두 「같음」인 단품(같은 수면 모두).
        — 줄마다 붙이면 공통 부속(선반·뒷판 등) 하나로 다른 제품이 무더기로 붙음(12-13 로앤 522개) → 제품 단위로 셈.
        — 「같음」 수만 보면 1mm 다른 진짜 제품을 두고 다른 제품이 붙음(예 이룸 토리5단(GIV): tor_5d 비슷 5 · 킨포5단 같음 3) → 비슷도 같이 셈, 그런 줄은 목록 맨 위에만.
        사람이 고른 단품·사람이 뺀 단품(뺀단품들)은 자동에 안 넣음.
     ⑤ 추천(「단품 추가」 목록 맨 위) = 같음이나 비슷 짝이 하나라도 있는 단품 — 맞는 짝 수 · 같음 수 많은 차례.
   저장 = 창고 {연결자리}/{제품명} 문서의 `자동단품들:[{단품코드,단품명}]` · `자동때` — 사람 칸 `단품들`·`단품코드`·`단품명` 은 안 건드림. 뺀 것 = `뺀단품들:[코드]`(쪽이 씀).
     자료가 다 온 뒤(테스트서버용·손 확정·9달·업체별 단품명·연결) 바뀐 문서만 writeBatch 한 번. 영림원품목등록 보링 찾기(로앤)는 단품들 ∪ 자동단품들 을 봄.
   v3(12-13, 로앤 v1.13.0 · 이룸산업 v1.11.0 · 영림원품목등록 v2.300.0): 사장님(그대로) 「자재매칭 메뉴에 자재번호 옆에 색상구분열 … 같은 색상구분인 것들만 로앤이룸출고내역에 제품명으로 선택되게 … 자재두께열 … (pb_18_ld_bo = 18 … md_27_rd_bo = 2.7). 이렇게 두가지 요소와 부속명 사이즈가 동일할때 제품명이 선택(사이즈유사시 -선택목록최상단)」
     · 「로앤이룸쪽 부속명 앞에 자재매칭 목록에 있는 테스트서버용 합판코드를 선택 할 수 있게 … 두께 18 우선, 코드에 wt포함이 최상단」 · 「사람이 먼저 고른 것이 있다면 그 제품명의 색상구분이 우선선택 … 18 이 우선」
     ⑥ 줄 합판코드 = 제품명+품목명(누계 한 줄)마다 하나 — 손 고름 = 창고 {합판자리}/_전체 합판["제품명\t품목명"] · 없으면 미리 고름(회색):
        사람이 고른 단품이 있으면 그 단품 테스트서버용 부속(같은 부속명 먼저, 없으면 가장 많은) 합판코드의 색상구분 → 그 색상구분 코드 중 두께 18 먼저 · 사람 단품 없으면 미리 고름 없음.
        드롭 차례 = (사람 단품 색상구분 코드, 18 먼저) → wt 든 코드(18 먼저) → 두께 18 → 나머지(줄 수 많은 차례). 목록 = 자재매칭과 같은 시트 반제품 합판코드(조혼 줄 뺌).
     ⑦ 색상구분 = 영림원품목등록 _입력/_공통 값['#자재매칭']['색상구분@합판코드'] · 자재두께 = 합판코드 (pb|md)_NN_ 의 NN(27 = 2.7).
        「같음」·「비슷」 = ③ + 그 줄 합판코드 색상구분 = 그 부속 합판코드 색상구분(빈칸 아님) + 두께 같음. 줄 코드 없음·색상구분 빈칸 = 그 짝 「다름」(자동·추천 안 됨).
   v4(12-13, 로앤 v1.14.0 · 이룸산업 v1.12.0): 사장님(그대로) 「로앤이룸출고내역- 자재매칭에서 매칭된 자재번호가 선택되게해야 하고 기존 매칭된거 변경해주고 같은제품명 같은부속이면 상단에서 매칭시 자동적용되게 해줘」
     ⑧ 칸 값 = 영림원 자재번호 — 테스트서버용 합판코드 c 의 짝 = 자재매칭 저장 「합판코드@c」(빈칸 저장 = 짝 없음) · 저장 없으면 영림원품목등록.js 시트짝표 합판코드(아래 기본짝 = 그 사본, 자재매칭 화면 회색 값과 같음).
        드롭 = 차례(⑥ 그대로, 테스트서버용 코드로 셈)대로 짝 자재번호(중복 없이) · 짝 없는 코드는 목록에 없음. 자재번호의 색상구분·두께 = 그 자재번호와 짝인 테스트서버용 코드들의 값(색은 그중 하나라도 같으면 같음).
        옛 값(테스트서버용 코드)이 남아 있으면 짝 자재번호로 읽음 · 짝 없으면 그대로(주황 · 마우스 = 까닭).
     ⑨ 같은 제품명 + 같은 부속명(손 확정)인 다른 품목명 줄에서 사람이 고른 자재번호 = 이 줄 자동(점선 회색) · 사람이 고른 줄은 그대로 · 여럿이면 나중에 고른 것.
        차례 = 손 고름 → 같은 부속 따름 → 사람 단품 색 미리 고름(⑥).
   v5(12-13, 로앤 v1.15.0 · 이룸산업 v1.13.0): 사장님(그대로) 「로앤/이룸출고내역 합판코드랑 색상 구분이랑 나눠서 표기해 -합판코드에서 선택하면 생상구분은 그옆열에」
     — 드롭 글 = 자재번호만 · 「색상구분」 열(합판코드 바로 오른쪽, 보기만) = 그 줄 자재번호 짝의 자재매칭 색상구분(여럿이면 「 · 」) · 손 고름 = 검정 · 미리 고름·따름 = 회색. 자단.색칸(p, 품) = <td>.
   v6(12-14, 로앤 v1.16.0 · 이룸산업 v1.14.0): 부속명통일 v6 줄 열쇠 — 손 확정 부속명 = 그 줄(고른 단품 + 품목명 + 사이즈) 줄부속 먼저, 없으면 옛 부속[품목명](부속통일.줄찾기 같은 셈).
     단품 차례 = 사람 단품 → 보이는 자동 단품 → 「제품:제품명」(페이지 단들 과 같음) · 사이즈 안 보는 자리(⑥ 미리 고름 · ⑨ 따름) = 그 제품명·품목명 모든 사이즈 줄 값.
   v7(12-14, 로앤 v1.17.0 · 이룸산업 v1.15.0): 부속명통일 v7 줄자동(단품에서 셈한 부속명)은 손 확정으로 안 봄(줄찾기 자뺌) — 단품 → 부속 → 단품 돌고 돎 막음.
   v8(12-14, 로앤 v1.18.0 · 이룸산업 v1.16.0): 사장님(그대로) 「로앤이룸출고내역 합판코드 선택시 동일 제품 같이 선택 기능 없나요? 없다면 만들어 주세요」
     — ⑨ 따름 넓힘(화면만, 저장 없음): 같은 제품 = 같은 제품명 글자 또는 고른 단품이 겹침(사람 단품, 없으면 보이는 자동 단품) · 같은 부속 = 보이는 부속명(줄부속 → 줄자동 → 옛 값, 모든 사이즈)이 겹침.
       그 중 사람이 고른 합판코드(나중 것) = 회색 따름 · 마우스 = 따른 「제품명 · 품목명」. 사람이 고른 줄은 그대로.
       자동 단품 셈(만듦)은 전 ⑨ 그대로(같은 제품명 글자 · 손 확정 부속명만) — 단품 → 합판 → 단품 돌고 돎 막음.
   v9(12-14, 로앤 v1.19.0 · 이룸산업 v1.17.0): 분배 방 사장님 「로앤이룸 합판코드 선택에 나타나는 자재들이 영림원 등록완료품이 맞나요?」「선택목록에 등록완료된 거래처필터링으로 필터링되게 해주세요 이와관련 모든 선택목록 거래처 필터링은 기본 입니다.」
     — 합판코드 칸 = <select> 대신 칸(글 끝 ▾) → 공용 고르기 창(표입력.js 표입력.창: 찾기 · 업체 체크 · 줄 옆 거래처) · 후보 = 차례(⑥ 그대로)의 짝 자재번호 중 입력폼 자재등록 완료만(shared/구매처.js v2 구매처.완료) ·
       업체 = 그 자재 입력폼 구매단가 완료 거래처(구매처.업) · 기억 = 이 기기 localStorage 표입력_업체끔:로앤이룸:합판(로앤·이룸 같이, 기본 모두 체크).
       보이는 값(손 고름·따름·미리 고름)이 완료 자재 아님 = 지우지 않고 빨강(.등록아님) · 마우스 첫 줄 = 까닭. 차례·자동 규칙·저장 꼴 그대로. 로그인 없음 = 후보 없음(빨강 안 칠함).
   v10(12-14, 로앤 v1.20.0 · 이룸산업 v1.18.0): 사장님 「드롭 칸 하나를 고를 때마다 화면이 잠시 멈춥니다」 — 셈·값·저장 그대로, 빠르게만:
     만듦(자동 단품 표) 한 번 동안 같은 제품명·품목명 줄판(셈용, 사이즈 안 봄)·같은 부들 결과를 기억(셈기억 — 끝나면 버림. 2.5초 → 0.4초) ·
     만들기({…, 메아리거름:true}) = 부속명 _전체·합판 _전체 onSnapshot 값이 지금 값과 같으면(방금 이 창이 쓴 값이 되돌아옴) 바뀜 안 부름 ·
     합판만 바뀜(판고름·합판 onSnapshot) = 보캐(보이는 부속명 — 합판 안 봄)는 그대로 · 칸다시 = 새 칸이 지금 칸과 같으면 안 바꿈.
   v11(12-14, 로앤 v1.21.0 · 이룸산업 v1.19.0): 분배 방 「이룸 누계 부속명 드롭 하나 고를 때 아직 6.1초 멈춤 — 자동 단품을 다시 셈해 1.5초 뒤 쓰고 그 메아리로 다시 그림」 — 셈·값·저장 그대로, 빠르게만:
     줄판(셈용 아님 — 합판코드·색상구분 칸) 결과를 바뀜 때까지 기억(판기억 — 칸 하나에 두 번(판칸·색칸)·다시 그릴 때마다 다시 세던 것. 누계 한 번 그림 1.1초 중 0.9초) ·
     바뀜('연결', [제품명…]) = 그 제품 연결(단품들·자동단품들·뺀단품들)만 바뀜 → 자동 단품 표에서 그 제품 줄만 다시 셈(그 제품 짝·차례·부속명은 그 제품 연결만 봄 — 같은 값) · 그 밖(바뀜() · '합') = 전과 같이 통째.
   v12(12-14, 로앤 v1.24.0 · 이룸산업 v1.22.0): 사장님(그대로) 「안되것다 로앤이룸 제품명선택 검색에 업체별 단품명에 나타나는 제품만 나타나게 해줘. 지금 선택된 제품들도 업체별단품명에 없는거면 빼고 연결된 부속명이 매칭 안되는 제품명도 선택목록에 나타나지 않게 해줘」
     — 자단.맞음(p) = 그 제품명 줄의 손 확정 부속명(부들 — 줄자동 안 봄) + 사이즈 짝 중 하나라도 테스트서버용 그 단품 부속과 부속명 같음 + 사이즈 ±2mm(돌림 포함)인 단품코드(소문자) Set · 자료 덜 옴 = null.
       색상구분·두께는 안 봄(자동·추천 ③⑦ 규칙은 그대로). 「단품 추가」 목록 = 업체별 단품명 ∩ 맞음(쪽이 거름). 바뀜 때 비움.
   v13(12-14, 로앤 v1.25.0 · 이룸산업 v1.23.0): 부속명통일 v9 제품별 — 손 확정 부속명의 분할·옛 부속 = _전체 제분할·제부속[「제품명⇥품목명」](옛 분할·부속[품목명] 안 봄) · 줄부속 그대로.
   v14(12-15, 로앤 v1.26.0 · 이룸산업 v1.24.0): 사장님(그대로) 「사람이 선택한 부분도 논리에 맞지 않으면 자동으로 변경되게 해주세요.」
     — 사람이 고른 단품(단품들) 판정 = v12 「단품 추가」 목록 거름과 같은 기준(맞음): 그 제품명 줄의 손 확정 부속명(부들 — 줄자동 안 봄) + 사이즈 짝 중
       하나도 테스트서버용 그 단품 반제품 부속과 「부속명 같음 + ±2mm(돌림 포함)」이 아니면 틀림(지금 목록에 안 나오는 단품 = 사람이 다시 고를 수 없는 단품).
       판단 안 함(그대로) = 그 제품명에 손 확정 짝(부속명+사이즈)이 하나도 없음 · 그 단품이 테스트서버용에 없음(부속을 몰라 견줄 수 없음 — 12-15 로앤 49개 대부분 1900옷장→gro_clAb ·
       플레인 책장→PbW164 · 브로디→bro400 처럼 이름이 맞는 단품이라 「틀림」으로 볼 근거가 없음. 이 단품들은 목록 거름(맞음)엔 계속 안 나옴).
       색상구분·두께는 안 봄(합판 미리 고름이 사람 단품 색에서 나와 돌고 돎 · ③⑦ 자동·추천 규칙은 그대로).
     — 고침(맞추기, 자료가 다 온 뒤 · writeBatch 한 번): 틀린 단품을 단품들에서 뺌(단품코드·단품명 = 남은 첫 단품) · 뺀 것 = 같은 문서 `논리뺀단품들:{코드:{단품명, 때, 짝}}`(되돌릴 기록).
       자동 단품은 다음 셈(연결 바뀜 → 1.5초 뒤 맞추기)이 그대로 채움(=「자동 결과로 바뀜」).
     — 사람 부속명(줄부속) 지킴: 그 제품명 줄(품목명·사이즈[·위/아래])에서 보이던 사람 값이 뺄 단품 열쇠(단품⇥품목명⇥사이즈)에서 온 것이면
       같은 값을 「제품:제품명⇥품목명⇥사이즈」 열쇠에도 씀(옛 열쇠는 안 지움 — 다른 제품명이 같은 단품을 쓸 수 있음). 그 열쇠는 단들 끝이라
       남은 사람 단품·자동 단품 열쇠에 값이 있으면 그 값이 보임(=충돌, 고침계획().충돌 로 셈).
     자단.고침계획() = [{p, 뺄:[{코드,이름,짝}], 남:[…], 옮김:{줄 열쇠:값}, 충돌:[…]}] (쓰지 않음 — 시험·백업용) · 만들기({…, 자동고침:true}) 켠 쪽(로앤·이룸)만 씀.
   v15(12-15, 로앤 v1.28.0 · 이룸산업 v1.26.0): 사장님(그대로) 「로앤/이룸 양쪽이 제품명 /부속명이 동일한 부분은 선택이 동일하게 연동되게 해주세요」
     — 만들기({…, 짝합판자리, 짝연결자리, 짝부속자리}) = 합판코드 손 고름(판고름 · 열쇠 「제품명⇥품목명」 · 합판때 같이)과 v14 사람 단품 고침(단품들·논리뺀단품들 · 줄부속 옮김)을
       다른 쪽 창고에도 같은 값으로 씀. 자동단품들(그 쪽 줄로 셈한 값)은 안 씀.
   v16(12-15, 로앤 v1.29.0 · 이룸산업 v1.27.0): 사장님 답(분배 방) 「테스트서버용에 없는 사람 단품 — 빼」 — v14 판단 안 함 중 「테스트서버용에 없는 단품」을 없앰:
     부속이 없으니 맞는 짝도 없음 = 틀림(목록 거름과 같음). 손 확정 짝이 없는 제품명만 그대로. 자단.맞음상세(p) = {셋, 짝수, 짝들} 내보냄(시험·합침용).
   v17(12-15, 로앤 v1.30.0 · 이룸산업 v1.28.0): 사장님(그대로) 「…분할도 이논리로 퍼지게 해주세요」 — 손 확정 부속명 셈의 분할 = 줄분할[단품⇥품목명⇥사이즈](단들 차례 · 부속명통일 v11과 같음) · 옛 제분할 안 봄.
   v18(12-15, 로앤 v1.31.0 · 이룸산업 v1.29.0): 사장님(그대로) 「제품명 선택시 해당 부속명이 있더라도 사이즈가 맞지 않으면 선택목록에 나타나지 않게 해주세요」 — 맞음(목록 거름·사람 단품 논리 같은 셈)에 하나 더:
     그 제품명 줄의 손 확정 부속명 b 가 단품 부속에도 있는데, b 의 단품 사이즈 중 어느 것도 그 제품명 b 줄 사이즈 중 어느 것과도 ±2mm(돌림) 안 맞음 = 그 단품 뺌. 맞는 짝 하나 이상 = 전과 같음. 맞음상세(p).틀들 = 단품 → 안 맞은 부속명.
   v19(12-15, 로앤 v1.32.0 · 이룸산업 v1.30.0): 사장님 「현재 단품명 선택시 선택된 제품명이 다시 사라집니다」 — 원칙: 목록에 나와 고를 수 있는 단품은 검사로 안 빠짐.
     ① 맞음(목록 거름 = 사람 단품 검사)이 두 쪽(로앤+이룸) 줄을 같이 봄 — 만들기({…, 짝달자리:[다른 쪽 달 창고]}) · 다른 쪽 줄을 다 읽기 전엔 null(목록 「읽는 중」·검사 안 함). 전엔 쪽마다 줄이 달라 한 쪽 목록에 나온 단품을 다른 쪽 창이 빼고 연동으로 같이 지움.
     ② 페이지: 목록 맨 위 추천 줄도 맞음으로 거름(전엔 안 거쳐 추천에서 고른 단품이 바로 빠짐).
   v28(12-15, 로앤 v1.41.0 · 이룸산업 v1.40.0): 부속명통일 v12 단품셈(고른 단품에서 셈한 회색 부속명) = 보부들(합판 따름이 보는 화면 글자)에만. 목록·사람 단품 검사·자동 셈(줄값)엔 안 넣음(단품 목록이 달라지지 않게 · 돌고 돎 막음).
   v27(12-15, 로앤 v1.40.0 · 이룸산업 v1.39.0): 사장님(그대로) 「거래처에 의한 선택목록 필터링을 없애 주세요」 — 자동·추천 후보 = 업체별 단품명 모든 거래처 단품(출고업체 거래처로 거르지 않음) · 짝도 거래처 구분 없이 그 제품명 모든 줄(출고업체 있는 줄).
   v26(12-15, 로앤 v1.39.0 · 이룸산업 v1.37.0): 사람 단품 검사는 손 확정 부속명(파랑) 짝이 있는 제품명만 — 회색 자동 이름만 있으면 판단 안 함(예 ALEX1200 렌지대(W) A1-aw12b · 플레인800책장(W) PbW8-B 를 회색 이름 하나로 빼려던 것). 목록은 그대로 보이는 이름.
   v25(12-15, 로앤 v1.38.0 · 이룸산업 v1.36.0): 부속 값에 줄자동(회색 보이는 부속명) 칸을 읽음 — v24 보이는 부속명 셈이 화면 글자와 같게(전엔 칸을 안 읽어 회색 이름 대신 화면 자동/빈칸으로 셈).
   v24(12-15, 로앤 v1.37.0 · 이룸산업 v1.35.0): 사장님(그대로) 「이건 잘못된논리 입니다. 같은부속명을 사용하면 부속의 사이즈확인후 맞으면 목록에 나타나야 합니다.」 — v18 되돌림(다른 부속이 어긋나도 빼지 않음).
     맞음(제품명 · 사람 단품 검사) = 보이는 부속명(손 확정 + 줄자동 회색, 두 쪽 줄)과 같은 부속명 + 사이즈 ±2mm 짝이 하나라도. 줄맞음(p, 품목명, 사이즈들) = 고르는 줄의 보이는 부속명과 같은 부속명 + 그 줄 사이즈 ±2mm 인 단품(맞음 안) — 페이지 「단품 추가」 목록은 줄에서 열면 줄맞음.
     「골랐다고 치고」 셈에 줄자동 열쇠도.
   v23(12-15, 로앤 v1.36.0 · 이룸산업 v1.34.0): 「골랐다고 치고」 셈 대상에 줄분할 열쇠 단품도(고르면 분할이 퍼져 위·아래 부속명이 바뀜 — 예 hgro_clw 측판L/R).
   v22(12-15, 로앤 v1.35.0 · 이룸산업 v1.33.0): 「골랐다고 치고」 셈 — 고르면 그 단품의 줄부속 열쇠가 손 확정 부속명을 바꿀 수 있어(예 베이비옷장(W)+블랙필름 hgro_clw: 다른 제품이 hgro_clw 열쇠로 저장한 측판 1062*480 → 단품 1015*480 안 맞음) 그런 단품은 넣고 다시 셈해 맞을 때만 목록. 사람 단품 검사와 같은 셈.
   v21(12-15, 로앤 v1.34.0 · 이룸산업 v1.32.0): 다른 쪽 줄의 단품 차례(단들)도 다른 쪽 _단품(짝연결자리 — 사람·자동·뺀) — 한 쪽에만 있는 제품명은 자동 단품도 그 쪽에만 있어 갈리던 것.
   v20(12-15, 로앤 v1.33.0 · 이룸산업 v1.31.0): v19 에 더해 다른 쪽 줄의 손 확정 부속명은 다른 쪽 _전체(짝부속자리) 값으로 셈 — 두 쪽 맞음이 같은 답(한 쪽 부속 값만 있던 줄 때문에 갈리던 것).
   쓰는 법: const 자단 = 단품자동.만들기({ 부속자리, 연결자리, 줄들:()=>null|[[p, 품목명, 사이즈글, 업체문서]], 연결:()=>{p:{단품들,자동들,뺀들}}, 문이름, 다시 })
     자단.듣기(db, fb) · 자단.셈(p) → {자동:[{코드,이름,말}], 추천:[{코드,이름,말}]} | null · 자단.바뀜() (줄들·연결·업체별이 바뀌면 · v11 연결만 바뀐 제품 = 자단.바뀜('연결', [p…])) */
(function(){
  const 테자리 = ['artifacts','vivivic-4b7ef','public','data','발주역입력_영림원품목등록'];
  const 꼬리 = n => { n = String(n || ''); const i = n.lastIndexOf('_'); return i >= 0 ? n.slice(i+1).trim() : ''; };
  const 두수 = s => { const m = String(s ?? '').match(/(\d+(?:\.\d+)?)\s*\*\s*(\d+(?:\.\d+)?)/); return m ? [+m[1], +m[2]] : null; };
  const 입자리 = ['artifacts','vivivic-4b7ef','public','data','발주역입력_영림원품목등록_입력'];
  const 두께 = c => { const m = String(c || '').match(/^(?:pb|md)_(\d+)_/i); return m ? (m[1] === '27' ? '2.7' : m[1]) : ''; };
  const 글 = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;' })[c]);
  if(!document.getElementById('단품자동합판')){ const st = document.createElement('style'); st.id = '단품자동합판';
    st.textContent = 'span.합판{display:block;box-sizing:border-box;min-width:90px;height:18px;margin:2px 0 1px;padding:0 5px;font:inherit;font-size:11px;line-height:16px;border:1px dashed #C7C7C3;border-radius:4px;background-color:var(--vg-bg);color:var(--vg-muted);cursor:pointer;white-space:nowrap}span.합판.on{border-style:solid;color:#1565c0;font-weight:700}span.합판.없음{background-color:#FFF1E0}span.합판 i{font-style:normal;font-weight:400;font-size:9px;margin-left:3px;color:var(--vg-muted)}td.합판색.자{color:var(--vg-muted)}';   /* v9 select → 칸(▾ = 글 끝 뒤) */   /* 부속명통일 .속명(자동 = 점선 회색 · 손 = 실선 파랑)과 같은 모양 */
    document.head.appendChild(st); }
  /* 영림원품목등록.js 시트짝표.합판코드 사본(v2.263.0) — 자재매칭 저장 짝이 없을 때의 기본 */
  const 기본짝 = { pb_18_ld_wt:'PB18T_201', pb_18_od_wta:'pb-18-or-wto', pb_18_ld_bo:'PB18T_BO', pb_18_rd_bo:'pb-18-ra-boc', pb_18_ld_iv:'pb-18LPM-giv', pb_18_ld_no:'PB18T_NO',
    pb_12_mo_be:'pb-12-oc-beoc', pb_28_ld_wt:'PB28T_201', pb_28_ld_no:'PB28T_NO', md_27_rd_wt:'md-2.7-ra-wtc', md_27_rd_bo:'md-2.7-ra-boc', md_27_rd_iv:'md-2.7-ra-ivc', md_27_rd_be:'md-2.7-ra-bec' };
  const 정글 = v => JSON.stringify(v, (k, x) => x && typeof x === 'object' && !Array.isArray(x) ? Object.fromEntries(Object.keys(x).sort().map(n => [n, x[n]])) : x);   /* v10 */
  const 사차 = (a, b) => Math.min(Math.max(Math.abs(a[0]-b[0]), Math.abs(a[1]-b[1])), Math.max(Math.abs(a[1]-b[0]), Math.abs(a[0]-b[1])));
  function 만들기(o){
    let 짝줄 = null, 건너부 = null, 건너연 = null, 건너 = false, 덧 = null, 키표 = null, 키표부 = null, 키표건 = null, 맞기억 = new Map(), 테 = null, 부 = null, 매 = null, 합 = null, 합때 = null, db = null, fb = null, 표 = null, 예약 = 0, 쓰는중 = false, 칸예약 = 0, 셈기억 = null, 판기억 = new Map(), 다시셀 = null;   /* v10 셈기억 = 만듦 한 번 동안만(같은 제품명·품목명 줄판 · 같은 부들) */
    function 테셈(칸, 줄){
      const I = k => 칸.indexOf(k), 트 = (r, k) => { const i = I(k); return i < 0 ? '' : String(r.v[i] ?? '').trim(); };
      const 아래 = new Map(), 번제 = new Map(), 판수 = new Map();
      for(const r of 줄) if(트(r, '품목자산분류') === '제품' && 트(r, '품번')) 번제.set(트(r, '품번').toLowerCase(), 트(r, '품명'));
      for(const r of 줄){ if(트(r, '품목자산분류') !== '반제품') continue;
        const 판 = 트(r, '합판코드'); if(판 && !r.조혼) 판수.set(판, (판수.get(판) || 0) + 1);   /* 자재매칭 목록과 같은 줄 */
        if(!트(r, '품번')) continue;
        const b = 꼬리(트(r, '품명')), 규 = 두수(트(r, '규격')); if(!b || !규) continue;
        const m = 트(r, '모품목(상위 품번)').toLowerCase(); (아래.get(m) || 아래.set(m, []).get(m)).push({ 부:b, 규, 규글:트(r, '규격'), 판 }); }
      테 = { 아래, 번제, 판들:[...판수].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0])).map(x => x[0]) }; 바뀜();
    }
    function 듣기(d, f){ db = d; fb = f; let 끊 = [];
      if(o.짝달자리) f.onSnapshot(f.collection(d, ...o.짝달자리), q => {   /* v19 다른 쪽(로앤↔이룸) 9달 줄 — 맞음은 두 쪽 줄을 같이 봄 */
        const 품 = s => { s = String(s ?? ''); const m = s.match(/\d+(?:\.\d+)?\s*\*\s*\d/); return (m ? s.slice(0, m.index) : s).trim(); }, 새 = [];
        q.docs.forEach(x => { if(x.id.startsWith('_')) return; const v = x.data() || {}, 칸 = v.칸 || [], pi = 칸.indexOf('제품명'), qi = 칸.indexOf('품목'); if(pi < 0 || qi < 0) return;
          for(const r of v.줄 || []) 새.push([String(r.v[pi] ?? '').trim(), 품(r.v[qi]), String(r.v[qi] ?? '')]); });
        짝줄 = 새; 맞기억 = new Map(); clearTimeout(예약); 예약 = setTimeout(맞추기, 1500); if(o.다시) o.다시(); }, () => {});
      if(o.짝달자리 && o.짝연결자리) f.onSnapshot(f.collection(d, ...o.짝연결자리), q => {   /* v20 다른 쪽 줄의 단품 차례 = 그 쪽 단품(사람·자동) */
        const 들 = l => Array.isArray(l) ? l.filter(z => z && z.단품코드).map(z => ({ 코드:String(z.단품코드), 이름:String(z.단품명 || '') })) : [], 새 = {};
        q.docs.forEach(x => { const v = x.data() || {}, p = v.제품명; if(!p) return; 새[p] = { 단품들: Array.isArray(v.단품들) ? 들(v.단품들) : v.단품코드 ? [{ 코드:String(v.단품코드), 이름:String(v.단품명 || '') }] : [], 자동들:들(v.자동단품들), 뺀들: Array.isArray(v.뺀단품들) ? v.뺀단품들.map(String) : [] }; });
        건너연 = 새; 맞기억 = new Map(); clearTimeout(예약); 예약 = setTimeout(맞추기, 1500); if(o.다시) o.다시(); }, () => {});
      if(o.짝달자리 && o.짝부속자리) f.onSnapshot(f.doc(d, ...o.짝부속자리, '_전체'), s => { const x = (s.exists() && s.data()) || {}, 판 = k => (x[k] && typeof x[k] === 'object') ? x[k] : {};   /* v19 다른 쪽 줄의 손 확정 부속명은 그 쪽 값으로 */
        const 새 = { 분할:판('분할'), 부속:판('부속'), 줄부속:판('줄부속'), 제분할:판('제분할'), 제부속:판('제부속'), 줄분할:판('줄분할'), 줄자동:판('줄자동') };
        if(건너부 && 정글(새) === 정글(건너부)) return; 건너부 = 새; 맞기억 = new Map(); clearTimeout(예약); 예약 = setTimeout(맞추기, 1500); if(o.다시) o.다시(); }, () => {});
      f.onSnapshot(f.doc(d, ...테자리, '_시트목록'), m => {
        const s = ((m.exists() && m.data().시트들) || []).find(x => x.이름 === '품목등록업로드');
        끊.forEach(g => g()); 끊 = []; if(!s) return;
        const 칸 = s.칸 || [], 조 = new Array(s.조각 || 1).fill(null);
        for(let k = 0; k < 조.length; k++) 끊.push(f.onSnapshot(f.doc(d, ...테자리, `품목등록업로드_${k+1}`), x => { 조[k] = (x.exists() && x.data().줄) || []; if(조.every(Boolean)) 테셈(칸, [].concat(...조)); }, () => {}));
      }, () => {});
      f.onSnapshot(f.doc(d, ...o.부속자리, '_전체'), s => { const x = (s.exists() && s.data()) || {};
        const 새 = { 분할:(x.분할 && typeof x.분할 === 'object') ? x.분할 : {}, 부속:(x.부속 && typeof x.부속 === 'object') ? x.부속 : {}, 줄부속:(x.줄부속 && typeof x.줄부속 === 'object') ? x.줄부속 : {}, 제분할:(x.제분할 && typeof x.제분할 === 'object') ? x.제분할 : {}, 제부속:(x.제부속 && typeof x.제부속 === 'object') ? x.제부속 : {}, 줄분할:(x.줄분할 && typeof x.줄분할 === 'object') ? x.줄분할 : {}, 줄자동:(x.줄자동 && typeof x.줄자동 === 'object') ? x.줄자동 : {} };   /* v13 · v17 줄분할 · v25 줄자동(보이는 회색 부속명) */
        if(o.메아리거름 && 부 && 정글(새) === 정글(부)){ 부 = 새; return; } 부 = 새; 바뀜(); }, () => {});   /* v10 같은 값 = 안 셈 */
      f.onSnapshot(f.doc(d, ...입자리, '_공통'), s => { const v = (s.exists() && s.data().값) || {}; 매 = (v['#자재매칭'] && typeof v['#자재매칭'] === 'object') ? v['#자재매칭'] : {}; 바뀜(); }, () => {});
      if(o.합판자리) f.onSnapshot(f.doc(d, ...o.합판자리, '_전체'), s => { const x = (s.exists() && s.data().합판) || {}, 새 = typeof x === 'object' ? x : {}, 새때 = (s.exists() && s.data().합판때) || {};
        if(o.메아리거름 && 합 && 정글([새, 새때]) === 정글([합, 합때 || {}])){ 합 = 새; 합때 = 새때; return; } const 처음 = !합; 합 = 새; 합때 = 새때; 바뀜(처음 ? undefined : '합'); }, () => {});   /* v10 */
    }
    const 색 = c => c && 매 ? String(매['색상구분@' + c] ?? '').trim() : '';
    /* ⑧ 테스트서버용 코드 → 자재번호 · 자재번호 → 테스트서버용 코드들 */
    const 짝 = c => { if(!c) return ''; if(매 && ('합판코드@' + c) in 매) return String(매['합판코드@' + c] ?? '').trim(); return 기본짝[c] || ''; };
    const 시코들 = n => 테 ? 테.판들.filter(c => 짝(c) === n) : [];
    const 번 = v => { v = String(v || '').trim(); if(!v) return ''; if(테 && 테.판들.includes(v)){ const n = 짝(v); return n || v; } return v; };   /* 옛 값 = 시트 코드 */
    const 짝없음 = v => !!v && !!테 && !시코들(v).length;
    const 번색들 = v => { const l = 시코들(v); return l.length ? l.map(색).filter(Boolean) : [색(v)].filter(Boolean); };
    const 번두께 = v => { const l = 시코들(v); return l.length ? 두께(l[0]) : 두께(v); };
    const 사람들 = p => { const 연 = o.연결(); return ((연 && 연[p] && 연[p].단품들) || []).map(d => String(d.코드).toLowerCase()); };
    /* ⑥ 사람 단품 색상구분 — 같은 부속명·사이즈 부속 먼저, 없으면 그 단품 부속에 가장 많은 색 */
    function 사람색(p, 품, 사글){
      if(!테 || !매) return null; const 코들 = 사람들(p); if(!코들.length) return null;
      const bs = 부들(품, p), 수 = new Map(); let 맞 = null;   /* 사이즈는 안 봄 — 누계 한 줄(제품명+품목명)에 미리 고름 하나 */
      for(const c of 코들) for(const y of 테.아래.get(c) || []){ const k = 색(y.판); if(!k) continue; 수.set(k, (수.get(k) || 0) + 1);
        if(!맞 && bs.includes(y.부)) 맞 = { 색:k, 판:y.판, 단:c }; }
      if(맞) return 맞; const 큰 = [...수].sort((a, b) => b[1] - a[1])[0]; return 큰 ? { 색:큰[0], 판:'', 단:코들[0] } : null; }
    function 차례(p, 품, 사글){
      if(!테) return { 들:[], 번들:[], 사:null }; const 사 = 사람색(p, 품, 사글), 점 = c => { const t = 두께(c);
        if(사 && 색(c) === 사.색) return t === '18' ? (c === 사.판 ? 0 : 1) : (c === 사.판 ? 2 : 3);
        return /wt/i.test(c) ? (t === '18' ? 4 : 5) : t === '18' ? 6 : 7; };
      const 들 = 테.판들.map((c, i) => [c, 점(c), i]).sort((a, b) => a[1] - b[1] || a[2] - b[2]).map(x => x[0]);
      return { 들, 번들:[...new Set(들.map(짝).filter(Boolean))], 사 }; }
    /* 줄 합판코드 — {코드, 손} | null */
    const 끝 = x => x ? Object.assign(x, { 색들:번색들(x.코드), 두:번두께(x.코드) }) : null;
    function 줄판(p, 품, 사글, 셈용){ if(셈용 === true && 셈기억){ const mk = p + '\t' + 품; if(셈기억.판.has(mk)) return 셈기억.판.get(mk); const x = 줄판속(p, 품, 사글, 셈용); 셈기억.판.set(mk, x); return x; }
      if(셈용 === true) return 줄판속(p, 품, 사글, 셈용);
      const mk = p + '\t' + 품 + '\t' + (사글 == null ? '\u0000' : 사글) + '\t' + (셈용 || ''); if(판기억.has(mk)) return 판기억.get(mk); const x = 줄판속(p, 품, 사글, 셈용); 판기억.set(mk, x); return x; }   /* v11 판기억 = 바뀜 때까지 */   /* v10 셈용 = 사이즈 안 봄 */
    function 줄판속(p, 품, 사글, 셈용){ const k = p + '\t' + 품;
      if(합 && k in 합 && 셈용 !== '따름'){ const c = 번(합[k]); return c ? 끝({ 코드:c, 손:true }) : null; }   /* v8 '따름' = 손 고름 빼고 따를 값만(셈·확인용) */
      if(합 && (!셈용 || 셈용 === '따름')){ const bs = 보부들(품, p), 내단 = new Set(같은제품단(p)); let 따 = null;   /* v8 ⑨ 같은 제품(제품명 글자 · 고른 단품) · 같은 부속명(보이는 값) 다른 줄의 손 고름 */
        if(bs.length) for(const [kk, v] of Object.entries(합)){ const i = kk.indexOf('\t'), p2 = kk.slice(0, i), q = kk.slice(i + 1), c = 번(v); if(!c || kk === k) continue;
          const 단같 = p2 === p ? '' : 같은제품단(p2).find(x => 내단.has(x)); if(p2 !== p && !단같) continue;
          if(!보부들(q, p2).some(b => bs.includes(b))) continue;
          const 때 = (합때 && 합때[kk]) || ''; if(!따 || 때 > 따.때) 따 = { 코드:c, 손:false, 따름:q, 따제:p2, 단같, 때 }; }
        if(따) return 끝(따); }
      else if(합){ const bs = 부들(품, p); let 따 = null;   /* ⑨ 같은 제품명·같은 부속명 다른 줄의 손 고름 */
        if(bs.length) for(const [kk, v] of Object.entries(합)){ const i = kk.indexOf('\t'); if(kk.slice(0, i) !== p) continue; const q = kk.slice(i + 1), c = 번(v); if(q === 품 || !c || !부들(q, p).some(b => bs.includes(b))) continue;
          const 때 = (합때 && 합때[kk]) || ''; if(!따 || 때 > 따.때) 따 = { 코드:c, 손:false, 따름:q, 때 }; }
        if(따) return 끝(따); }
      const r = 차례(p, 품, 사글); if(!r.사) return null; const c = r.들.find(x => 색(x) === r.사.색 && 짝(x)); return c ? 끝({ 코드:짝(c), 손:false, 사:r.사 }) : null; }
    function 판말(x){ if(!x) return ''; const 시 = 시코들(x.코드);
      return (x.손 ? '고른 자재번호 ' : x.따름 ? (x.따제 && x.단같 ? '같은 단품 ' + x.단같 + ' · 같은 부속 「' + x.따제 + ' · ' + x.따름 + '」 줄에서 고름\n' : '같은 제품명·부속 「' + x.따름 + '」 줄에서 고름\n') : '미리 고름 — 사람이 고른 단품 ' + ((테 && 테.번제.get(x.사.단)) || x.사.단) + ' 색상구분\n') + x.코드
        + (시.length ? '\n테스트서버용 ' + 시.join(', ') : '\n자재매칭 짝 없음') + '\n색상구분 ' + (x.색들.join(', ') || '빈칸') + ' · 자재두께 ' + (x.두 || '빈칸'); }
    /* 칸 = <select> 하나(부속명 앞 열) — 쪽은 <td> 안에 넣음 */
    function 판칸(p, 품, 사글){
      const x = 줄판(p, 품, 사글), 고 = x ? x.코드 : '', 왜 = window.구매처 && 고 ? 구매처.왜(고) : '';   /* v9 보이는 값이 완료 자재 아님 = 빨강 */
      return `<span class="합판${x && x.손 ? ' on' : ''}${짝없음(고) ? ' 없음' : ''}${왜 ? ' 등록아님' : ''}" tabindex="0" data-p="${글(p)}" data-q="${글(품)}" data-s="${글(사글 || '')}" title="${글((왜 ? 왜 + '\n' : '') + 판말(x))}">${글(고)}<i>▾</i></span>`; }
    /* v9 고르기 창 줄 = 차례 짝 자재번호 중 입력폼 자재등록 완료만 · 업 = 구매단가 완료 거래처 */
    const 빈표 = '\u0000빈';
    function 판줄들(p, 품, 사글){ const { 번들 } = 차례(p, 품, 사글), 구 = window.구매처;
      const 줄 = (구 ? 구.거름(번들) : []).map(c => { const m = 구.자재(c); return 구.줄(c, { 글:m ? m.name : '', 찾:m ? [m.spec, m.sm] : [] }); });
      return [{ v:빈표, 표:'\u00a0' }].concat(줄); }
    function 판열기(el){ if(!window.표입력 || !표입력.창) return; el.classList.add('열림');
      표입력.창(el, 판줄들(el.dataset.p, el.dataset.q, el.dataset.s), '로앤이룸:합판', v => { el.classList.remove('열림'); if(window.단품자동판) 단품자동판(el.dataset.p, el.dataset.q, v === 빈표 ? '' : v); }); }
    /* v5 색상구분 열 — 보기만 */
    const 색글 = x => x ? [...new Set(x.색들)].join(' · ') : '';
    function 색칸(p, 품){ const x = 줄판(p, 품, ''); return `<td class="합판색${x && !x.손 ? ' 자' : ''}" data-p="${글(p)}" data-q="${글(품)}">${글(색글(x))}</td>`; }
    function 칸다시(){ cancelAnimationFrame(칸예약); 칸예약 = requestAnimationFrame(() => {
      const 창 = document.querySelector('.표입력창'), 열 = !!창 && 창.style.display === 'block';
      document.querySelectorAll('span.합판').forEach(el => { if(el.classList.contains('열림')){ if(열) return; el.classList.remove('열림'); } const t = document.createElement('div'); t.innerHTML = 판칸(el.dataset.p, el.dataset.q, el.dataset.s); if(!el.isEqualNode(t.firstChild)) el.replaceWith(t.firstChild); });   /* v10 같으면 그대로 */
      document.querySelectorAll('td.합판색').forEach(td => { const x = 줄판(td.dataset.p, td.dataset.q, ''); td.textContent = 색글(x); td.classList.toggle('자', !!x && !x.손); }); }); }
    async function 판고름(p, 품, c){
      if(!db || !fb || !o.합판자리) return; const 때 = new Date().toISOString(); 합 = 합 || {}; 합[p + '\t' + 품] = c; 합때 = 합때 || {}; 합때[p + '\t' + 품] = 때; 바뀜('합');
      try{ const 값 = { 합판:{ [p + '\t' + 품]:c }, 합판때:{ [p + '\t' + 품]:때 }, 고친때:때 };
        await Promise.all([fb.setDoc(fb.doc(db, ...o.합판자리, '_전체'), 값, { merge:true }), ...(o.짝합판자리 ? [fb.setDoc(fb.doc(db, ...o.짝합판자리, '_전체'), 값, { merge:true })] : [])]); if(o.띠) o.띠(''); }   /* v15 다른 쪽도 */
      catch(e){ if(o.띠) o.띠('합판코드를 저장하지 못했습니다 ' + ((e && (e.code || e.message)) || '')); } }
    if(o.합판자리 && !window.단품자동판듣기){ window.단품자동판듣기 = 1;
      document.addEventListener('click', e => { const el = e.target.closest && e.target.closest('span.합판'); if(el && window.단품자동판열기) 단품자동판열기(el); });   /* v9 고르기 창 */
      document.addEventListener('keydown', e => { const el = e.target.closest && e.target.closest('span.합판'); if(!el || !window.단품자동판열기 || !(e.key === 'Enter' || e.key === ' ' || (e.altKey && e.key === 'ArrowDown'))) return; e.preventDefault(); 단품자동판열기(el); });
      if(window.구매처) 구매처.듣기(() => { if(window.단품자동칸다시) 단품자동칸다시(); }); }
    if(o.합판자리){ window.단품자동판 = 판고름; window.단품자동판열기 = 판열기; window.단품자동칸다시 = 칸다시; }
    /* v6 손 확정 부속명 — 줄(단품+품목명+사이즈) 값 먼저, 없으면 옛 품목명 값. 사글 없음 = 그 제품명·품목명 모든 사이즈 */
    const 단들 = p => { const e = ((건너 ? 건너연 : o.연결()) || {})[p] || {}, 소 = c => String(c).toLowerCase(), 사 = (e.단품들 || []).map(d => d.코드), 사셋 = new Set(사.map(소)), 뺀 = new Set((e.뺀들 || []).map(소));
      const 더 = 덧 && 덧.p === p && !사셋.has(소(덧.c)) ? [덧.c] : [];   /* v22 「골랐다고 치고」 셈 — 단품더하기와 같은 자리(사람 끝) */
      return [...new Set([...사, ...더, ...(e.자동들 || []).map(d => d.코드).filter(c => !사셋.has(소(c)) && !뺀.has(소(c)) && !(더.length && 소(c) === 소(더[0]))), '제품:' + p])]; };
    const 제분 = (m, p, 사) => { const 분 = 부.줄분할 || {}; for(const c of 단들(p)) if(분[[c, m, 사 ?? ''].join('\t')]) return true; return false; };   /* v17 분할 = 줄분할[단품⇥품목명⇥사이즈](부속명통일 v11 — 단들 차례) · 옛 제분할 안 봄 */
    const 테부속 = c => 테 && 테.아래.get(String(c).toLowerCase());   /* v28 부속명통일 v12 단품셈 — 화면 글자(보부들)에만 · 단품 목록·빠짐·자동 셈(줄값)엔 안 넣음 */
    const 줄값 = (m, p, 사, 자도) => { const 단 = 단들(p), 찾 = 반 => window.부속통일 && 부속통일.줄찾기 ? 부속통일.줄찾기(부, 단, m, 사, 반, !자도, String(p ?? '')).v : ((부.제부속 || {})[String(p ?? '') + '\t' + (반 ? m + '\t' + 반 : m)] || '');
      return (제분(m, p, 사) ? [찾('위'), 찾('아래')] : [찾('')]).filter(Boolean); };
    const 사정 = s => window.부속통일 && 부속통일.사정 ? 부속통일.사정(s) : (두수(s) ? 두수(s).join('*') : '');
    const 부들 = (m, p, 사글) => { if(셈기억 && 부){ const mk = m + '\t' + p + '\t' + (사글 == null ? '\u0000' : 사글); if(셈기억.부.has(mk)) return 셈기억.부.get(mk); const x = 부들속(m, p, 사글); 셈기억.부.set(mk, x); return x; } return 부들속(m, p, 사글); };   /* v10 */
    const 부들속 = (m, p, 사글) => { if(!부) return []; if(p == null) return 줄값(m, '', '');
      if(사글 != null) return 줄값(m, p, 사정(사글));
      const 줄 = o.줄들() || [], 다 = new Set(); let 있 = false;
      for(const [pp, 품, 사글2] of 줄) if(pp === p && 품 === m){ 있 = true; 줄값(m, p, 사정(사글2)).forEach(b => 다.add(b)); }
      return 있 ? [...다] : 줄값(m, p, ''); };
    /* v8 보이는 부속명(줄자동 포함) 표 — p⇥품 → Set · 같은 제품 단품 */
    let 보캐 = null;
    const 보부들 = (m, p) => { if(!부) return []; if(!보캐){ 보캐 = new Map(); const 단캐 = new Map();
        for(const [pp, 품, 사글2] of (o.줄들() || [])){ if(!pp) continue; const k = pp + '\t' + 품; if(!보캐.has(k)) 보캐.set(k, new Set());
          const 단 = 단캐.get(pp) || 단캐.set(pp, 단들(pp)).get(pp), 사 = 사정(사글2), 찾 = 반 => window.부속통일 && 부속통일.줄찾기 ? 부속통일.줄찾기(부, 단, 품, 사, 반, false, pp, 테부속).v : ((부.제부속 || {})[pp + '\t' + (반 ? 품 + '\t' + 반 : 품)] || '');
          (제분(품, pp, 사) ? [찾('위'), 찾('아래')] : [찾('')]).filter(Boolean).forEach(b => 보캐.get(k).add(b)); } }
      const x = 보캐.get(p + '\t' + m); return x ? [...x] : 줄값(m, p, ''); };
    const 같은제품단 = p => { const e = (o.연결() || {})[p] || {}, 소 = c => String(c).toLowerCase(), 사 = (e.단품들 || []).map(d => 소(d.코드));
      if(사.length) return 사; const 뺀 = new Set((e.뺀들 || []).map(소)); return (e.자동들 || []).map(d => 소(d.코드)).filter(c => !뺀.has(c)); };
    /* 표 = p → {자동, 추천} (자료가 다 왔을 때만) */
    function 만듦(){
      if(표 && !다시셀) return 표; 셈기억 = { 판:new Map(), 부:new Map() };
      try{ if(표 && 다시셀){ const 만 = 다시셀; 다시셀 = null; const r = 만듦속(만); if(!r) 표 = null; return r; } return 만듦속(); } finally{ 셈기억 = null; } }   /* v11 다시셀 = 연결만 바뀐 제품 */
    function 만듦속(만){
      const 줄 = o.줄들(), 연 = o.연결(); if(!테 || !부 || !매 || (o.합판자리 && !합) || !줄 || !연) return null;
      const 목전 = window.업체단품 && 업체단품.목록(업체단품.문서들()); if(!목전) return null;   /* v27 후보 = 업체별 단품명 모든 거래처(출고업체로 거르지 않음) */
      const 짝 = new Map();   /* p → Map(열 → {b, 사, u}) */
      for(const [p, 품, 사글, u] of 줄){ if(!p || !u || (만 && !만.has(p))) continue; const 사 = 두수(사글); if(!사) continue;
        let g = 짝.get(p); if(!g) 짝.set(p, g = new Map());
        const 판 = 줄판(p, 품, 사글, true), ks = 판 ? 판.색들 : [], k = ks.join(' · '), t = 판 ? 판.두 : '';   /* v3 그 줄 색상구분·자재두께 · v4 자재번호 짝의 값 */
        for(const b of 부들(품, p, 사글)) g.set(b + '\t' + 사[0] + '*' + 사[1] + '\t' + (판 ? 판.코드 : ''), { b, 사, u, 품, 판:판 ? 판.코드 : '', k, ks, t }); }
      const 새표 = 만 ? new Map() : (표 = new Map());
      for(const [p, g] of 짝){
        const e = 연[p] || {}, 사람 = new Set((e.단품들 || []).map(d => String(d.코드).toLowerCase())), 뺀 = new Set((e.뺀들 || []).map(c => String(c).toLowerCase()));
        const 후 = [];
        for(const d of 목전){
          const 하 = 테.아래.get(String(d.코드).toLowerCase()); if(!하) continue;
          const 같 = [], 비 = [], 다름 = []; let n = 0;
          for(const x of g.values()){ n++;
            const 이름 = x.b + ' ' + x.사.join('*') + ' ' + (x.판 ? (x.k || '색상구분 빈칸') + ' ' + (x.t || '두께 빈칸') : '합판코드 없음');
            const 색맞 = y => { const yk = 색(y.판); return !!yk && x.ks.includes(yk) && 두께(y.판) === x.t; };   /* v3 ③ + 색상구분·자재두께 */
            const 같은 = 하.find(y => y.부 === x.b && y.규[0] === x.사[0] && y.규[1] === x.사[1] && 색맞(y));
            if(같은){ 같.push(이름); continue; }
            const 비슷 = 하.find(y => y.부 === x.b && 사차(y.규, x.사) <= 2 && 색맞(y));
            if(비슷) 비.push(이름 + ' ≈ ' + 비슷.규글); else 다름.push(이름); }
          if(같.length || 비.length) 후.push({ 코드:d.코드, 이름:d.이름, 업체:d.업체, 같, 비, 다름, n, 다맞음: 같.length === n, 테명:테.번제.get(String(d.코드).toLowerCase()) || '' });
        }
        후.sort((a, b) => (b.같.length + b.비.length) - (a.같.length + a.비.length) || b.같.length - a.같.length || String(a.이름).localeCompare(String(b.이름), 'ko'));
        /* v2 자동 = 그 거래처 확정 짝이 모두 「같음」(한 짝이라도 비슷·다름 = 자동 아님, 목록 맨 위만) */
        const 말 = x => '테스트서버용 ' + (x.테명 || x.코드) + ' — 부속명·사이즈·색상구분·두께 같음 ' + x.같.length + '/' + x.n + (x.같.length ? '\n' + x.같.join('\n') : '') + (x.비.length ? '\n비슷 ' + x.비.length + '\n' + x.비.join('\n') : '') + (x.다름.length ? '\n다름 ' + x.다름.length + '\n' + x.다름.join('\n') : '');
        const 자동 = 후.filter(x => x.다맞음 && !사람.has(String(x.코드).toLowerCase()) && !뺀.has(String(x.코드).toLowerCase())).map(x => ({ 코드:x.코드, 이름:x.이름, 말:말(x) }));
        새표.set(p, { 자동, 추천:후.map(x => ({ 코드:x.코드, 이름:x.이름, 업체:x.업체, 말:말(x), 자동:x.다맞음 })) });
      }
      if(만) for(const p of 만){ if(새표.has(p)) 표.set(p, 새표.get(p)); else 표.delete(p); }   /* v11 있던 자리 그대로 */
      return 표;
    }
    function 셈(p){ const t = 만듦(); return t ? (t.get(p) || { 자동:[], 추천:[] }) : null; }
    /* v12 「단품 추가」 목록 거름 — 손 확정 부속명 + 사이즈 ±2mm(돌림 포함) 짝이 하나라도 맞는 단품코드(소문자) */
    function 맞음상세(p){
      if(!테 || !부) return null; const 줄0 = o.줄들(); if(!줄0 || !o.연결() || (o.짝달자리 && (!짝줄 || (o.짝부속자리 && !건너부) || (o.짝연결자리 && !건너연)))) return null;
      if(맞기억.has(p)) return 맞기억.get(p);
      /* v19 두 쪽 줄 — 이 쪽 줄 = 이 쪽 부속 값 · 다른 쪽 줄 = 다른 쪽 부속 값 → 목록 거름·사람 단품 검사가 두 쪽에서 같은 답 */
      const 부f = (m, pp, 사글) => 줄값(m, pp, 사정(사글), true);   /* v24 보이는 부속명(손 확정 + 줄자동 회색) — 목록 줄과 같은 글자 */
      const 짝셈 = () => { const 짝들 = [];
        for(const [pp, 품, 사글] of 줄0){ if(pp !== p) continue; const 사 = 두수(사글); if(!사) continue; for(const b of 부f(품, p, 사글)) 짝들.push([b, 사]); }
        if(o.짝달자리){ const 원부 = 부; if(건너부) 부 = 건너부; 건너 = !!건너연;
          try{ for(const [pp, 품, 사글] of 짝줄){ if(pp !== p) continue; const 사 = 두수(사글); if(!사) continue; for(const b of 부f(품, p, 사글)) 짝들.push([b, 사]); } } finally { 부 = 원부; 건너 = false; } }
        return 짝들; };
      /* v24 판정 = 같은 부속명 + 사이즈 ±2mm 짝이 하나라도(v12 그대로 · v18 「다른 부속이 어긋나면 뺌」 되돌림 — 사장님 「이건 잘못된논리 입니다…」) */
      const 판정 = (하, 짝들) => 하.some(y => 짝들.some(([b, 사]) => y.부 === b && 사차(y.규, 사) <= 2)) ? null : 'x';
      const 짝들 = 짝셈(), r = new Set(), 틀들 = new Map();
      let 확정수 = 0; for(const [pp, 품, 사글] of 줄0) if(pp === p && 두수(사글) && (확정수 += 부들속(품, p, 사글).length)) break;
      if(!확정수 && o.짝달자리){ const 원부 = 부; if(건너부) 부 = 건너부; 건너 = !!건너연;   /* 다른 쪽 줄 = 다른 쪽 값(두 쪽 같은 답) */
        try{ for(const [pp, 품, 사글] of 짝줄) if(pp === p && 두수(사글) && (확정수 += 부들속(품, p, 사글).length)) break; } finally { 부 = 원부; 건너 = false; } }   /* v26 손 확정 짝(파랑) 있는 제품명만 사람 단품 검사 — 회색만 있으면 판단 안 함 */
      /* v22 고르면 그 단품이 단들에 들어가 손 확정 부속명(줄부속 그 단품 열쇠)이 바뀔 수 있음 — 바뀌는 단품은 「골랐다고 치고」 다시 셈해서 그래도 맞아야 목록(고른 뒤 검사로 안 빠짐) */
      const 사람 = new Set(((o.연결() || {})[p] && o.연결()[p].단품들 || []).map(d => String(d.코드).toLowerCase())), 표 = 키들(), 열들 = new Set();
      for(const [pp, 품, 사글] of 줄0.concat(o.짝달자리 ? 짝줄 : [])) if(pp === p) 열들.add(품 + '\t' + 사정(사글));
      if(짝들.length) for(const [c, 하] of 테.아래){
        if(판정(하, 짝들)) continue;
        const k = 표.get(c);
        if(k && !사람.has(c) && [...k.열].some(x => 열들.has(x))){ 덧 = { p, c:k.c }; let t2; try{ t2 = 판정(하, 짝셈()); } finally { 덧 = null; }
          if(t2){ 틀들.set(c, ['고른 뒤 맞는 짝 없음']); continue; } }
        r.add(c); }
      const x = { 셋:r, 짝수:짝들.length, 확정수, 짝들, 틀들 }; 맞기억.set(p, x); return x; }
    function 키들(){   /* v22 줄부속 열쇠의 단품(소문자) → { c:원래 글자, 열:Set(품목명⇥사이즈) } — 두 쪽 */
      if(키표 && 키표부 === 부 && 키표건 === 건너부) return 키표; 키표 = new Map(); 키표부 = 부; 키표건 = 건너부;
      for(const x of [부, 건너부]) for(const k of [...Object.keys((x && x.줄부속) || {}), ...Object.keys((x && x.줄분할) || {}), ...Object.keys((x && x.줄자동) || {})]){   /* v23 줄분할도(나뉘면 위·아래 부속명) */ const a = k.split('\t'); const l = a[0].toLowerCase(); if(!키표.has(l)) 키표.set(l, { c:a[0], 열:new Set() }); 키표.get(l).열.add(a[1] + '\t' + a[2]); }
      return 키표; }
    function 맞음(p){ const x = 맞음상세(p); return x ? x.셋 : null; }
    /* v24 고르는 줄의 목록 — 그 줄(품목명 m · 사이즈들) 보이는 부속명과 같은 부속명이 단품에 있고 그 사이즈 ±2mm(돌림) 안 + 맞음(제품명) 안 */
    function 줄맞음(p, m, 사들, 자이름){   /* 자이름 = 화면 자동 부속명(회색 — 저장 값 없을 때) */
      const d = 맞음상세(p); if(!d) return null; const r = new Set(), 짝 = [];
      for(const s of (사들 && 사들.length ? 사들 : [''])){ const 사 = 두수(s); if(!사) continue; const 이름 = 줄값(m, p, 사정(s), true); for(const b of (이름.length ? 이름 : 자이름 ? [자이름] : [])) 짝.push([b, 사]); }
      if(!짝.length) return d.셋;   /* 그 줄에 보이는 부속명 없음 = 제품명 전체 목록(짝 하나라도) */
      for(const c of d.셋){ const 하 = 테.아래.get(c) || []; if(하.some(y => 짝.some(([b, 사]) => y.부 === b && 사차(y.규, 사) <= 2))) r.add(c); }
      return r; }
    /* v14 사람 단품 판정·고침 계획 — 쓰지 않음 */
    function 고침계획(){
      if(!테 || !부) return null; const 줄 = o.줄들(), 연 = o.연결(); if(!줄 || !연) return null;
      const 소 = c => String(c).toLowerCase(), 계 = [], 줄부 = 부.줄부속 || {}, 열 = (c, m, 사, 반) => [c, m, 사].join('\t') + (반 ? '\t' + 반 : '');
      for(const p of Object.keys(연)){ const e = 연[p] || {}, 사람 = e.단품들 || []; if(!사람.length) continue;
        const d = 맞음상세(p); if(!d || !d.짝수 || !d.확정수) continue;   /* 손 확정 짝 없음 = 판단 안 함 */
        const 뺄 = 사람.filter(x => !d.셋.has(소(x.코드)));   /* v16 테스트서버용에 없는 단품도 = 맞는 짝 없음 */
        if(!뺄.length) continue;
        const 뺄셋 = new Set(뺄.map(x => 소(x.코드))), 남 = 사람.filter(x => !뺄셋.has(소(x.코드)));
        const 전단 = 단들(p), 후단 = 전단.filter(c => !뺄셋.has(소(c))), 옮김 = {}, 충돌 = [], 본 = new Set();
        const 찾 = (x, 단, m, 사, 반) => window.부속통일 && 부속통일.줄찾기 ? 부속통일.줄찾기(x, 단, m, 사, 반, true, p) : { v:'', 새:false, k:null };
        for(const [pp, 품, 사글] of 줄){ if(pp !== p) continue; const 사 = 사정(사글), mk = 품 + '\t' + 사; if(본.has(mk)) continue; 본.add(mk);
          for(const 반 of ['', '위', '아래']){ const f = 찾(부, 전단, 품, 사, 반); if(!f.새 || !f.k) continue;
            const c = f.k.slice(0, f.k.indexOf('\t')); if(!뺄셋.has(소(c))) continue;
            const 목 = 열('제품:' + p, 품, 사, 반); 옮김[목] = 줄부[f.k];
            const g = 찾({ ...부, 줄부속:{ ...줄부, ...옮김 } }, 후단, 품, 사, 반); if(g.v !== f.v) 충돌.push({ 품, 사, 반, 전:f.v, 후:g.v, 열쇠:g.k }); } }
        계.push({ p, 뺄:뺄.map(x => ({ 코드:x.코드, 이름:x.이름, 짝:d.짝들.map(([b, 사]) => b + ' ' + 사.join('*')).filter((v, i, a) => a.indexOf(v) === i).join(', ') })), 남, 옮김, 충돌 }); }
      return 계; }
    function 바뀜(무엇, 제품들){ 판기억 = new Map(); 맞기억 = new Map();   /* v11 · v12 */
      if(무엇 === '연결' && 제품들 && 표){ 다시셀 = 다시셀 || new Set(); for(const p of 제품들) 다시셀.add(p); 보캐 = null; }   /* v11 그 제품만 다시 셈(보이는 부속명 = 단품을 봄 → 통째 비움) */
      else { 표 = null; 다시셀 = null; if(무엇 !== '합') 보캐 = null; }   /* v10 '합' = 합판만 바뀜(보캐는 합판 안 봄) */ clearTimeout(예약); 예약 = setTimeout(맞추기, 1500); if(o.다시) o.다시(); if(o.합판자리) 칸다시(); }
    /* 창고 자동단품들 = 셈 — 바뀐 문서만 한 번에 */
    async function 맞추기(){
      if(쓰는중 || !db || !fb || !fb.writeBatch) return;
      const t = 만듦(), 연 = o.연결(); if(!t || !연) return;
      if(o.자동고침 && fb.deleteField){ const 계 = 고침계획(); if(계 && 계.length){ 쓰는중 = true;   /* v14 틀린 사람 단품 먼저 — 자동 단품은 다음 셈이 채움 */
        try{ const 때 = new Date().toISOString();
          for(let i = 0; i < 계.length; i += 300){ const b = fb.writeBatch(db), 옮 = {};
            for(const x of 계.slice(i, i + 300)){ const 첫 = x.남[0];
              const 값 = { 제품명:x.p, 단품들:x.남.map(d => ({ 단품코드:d.코드, 단품명:d.이름 })), 단품코드:첫 ? 첫.코드 : fb.deleteField(), 단품명:첫 ? 첫.이름 : fb.deleteField(),
                논리뺀단품들:Object.fromEntries(x.뺄.map(d => [d.코드, { 단품명:d.이름, 때, 짝:d.짝 }])), 고친때:때 };
              b.set(fb.doc(db, ...o.연결자리, o.문이름(x.p)), 값, { merge:true }); if(o.짝연결자리) b.set(fb.doc(db, ...o.짝연결자리, o.문이름(x.p)), 값, { merge:true });   /* v15 다른 쪽도 */
              Object.assign(옮, x.옮김); }
            if(Object.keys(옮).length){ b.set(fb.doc(db, ...o.부속자리, '_전체'), { 줄부속:옮, 고친때:때 }, { merge:true }); if(o.짝부속자리) b.set(fb.doc(db, ...o.짝부속자리, '_전체'), { 줄부속:옮, 고친때:때 }, { merge:true }); }
            await b.commit(); }
          if(o.띠) o.띠(''); }
        catch(e){ if(o.띠) o.띠('맞지 않는 단품을 고치지 못했습니다 ' + ((e && (e.code || e.message)) || '')); }
        쓰는중 = false; return; } }
      const 쓸 = [];
      for(const p of new Set([...t.keys(), ...Object.keys(연)])){
        const 새 = (t.get(p) || { 자동:[] }).자동, 옛 = (연[p] && 연[p].자동들) || [];
        const 글 = l => l.map(d => String(d.코드)).sort().join('\n');
        if(글(새) === 글(옛)) continue;
        if(!t.has(p) && !옛.length) continue;
        쓸.push([p, 새]);
      }
      if(!쓸.length) return;
      쓰는중 = true;
      try{
        const 때 = new Date().toISOString();
        for(let i = 0; i < 쓸.length; i += 400){
          const b = fb.writeBatch(db);
          for(const [p, 새] of 쓸.slice(i, i + 400)) b.set(fb.doc(db, ...o.연결자리, o.문이름(p)), { 제품명:p, 자동단품들:새.map(d => ({ 단품코드:d.코드, 단품명:d.이름 })), 자동때:때 }, { merge:true });
          await b.commit();
        }
        if(o.띠) o.띠('');
      }catch(e){ if(o.띠) o.띠('자동 단품을 저장하지 못했습니다 ' + ((e && (e.code || e.message)) || '')); }
      쓰는중 = false;
    }
    return { 듣기, 셈, 맞음, 줄맞음, 맞음상세, 고침계획, 바뀜, 맞추기, 판칸, 색칸, 줄판, 색, 두께, 짝, 번, 읽음:() => !!(테 && 부 && 매 && (!o.합판자리 || 합)) };
  }
  window.단품자동 = { 만들기 };
})();
