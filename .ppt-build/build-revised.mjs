import fs from 'node:fs/promises';
// This Windows workspace denies hard links; retain exclusive-create semantics.
const originalLink=fs.link.bind(fs);
fs.link=async(a,b)=>{try{return await originalLink(a,b);}catch(e){if(e.code!=='EPERM')throw e;return fs.copyFile(a,b,1);}};
import {Presentation,PresentationFile} from 'file:///C:/Program%20Files/WindowsApps/OpenAI.CodexPrimaryRuntime.v26-1026-487-0_26.1026.487.0_x64__3k8sg7r9htsxt/dependencies/node/node_modules/@oai/artifact-tool/dist/artifact_tool.mjs';
const root='C:/Users/HP.SERACOM/Documents/GitHub/sera_com';
const source='https://blog.naver.com/sera_com/224433156184';
const p=Presentation.create({slideSize:{width:1280,height:720}});
const navy='#142C46',mint='#007F78',gray='#42546A';
function text(s,t,x,y,w,h,size=28,color=navy,bold=false){let q=s.shapes.add({geometry:'textbox',position:{left:x,top:y,width:w,height:h},fill:'none',line:{fill:'none',width:0}});q.text=t;q.text.style={typeface:'Malgun Gothic',fontSize:size,color,bold};return q;}
const data=[
['오늘의 완성 목표','실습 결과물','내 소개 홈페이지 1개\nGitHub 저장소 1개\n다른 사람이 접속할 운영 주소 1개','완료 기준','휴대전화에서 홈페이지가 열리고\n내용 한 줄을 수정한 결과까지 확인합니다.','오늘은 HTML·CSS로 만드는 개인 학습용 정적 홈페이지를 실습합니다.'],
['세 도구의 역할','Codex','원하는 모습을 설명하고\n홈페이지 파일을 만들거나 수정합니다.','GitHub와 Vercel','GitHub: 코드와 변경 이력 보관\nVercel: 코드를 배포해 웹 주소로 공개','진행 순서: 제작 / 파일 저장 / GitHub 등록 / Vercel 배포 / 접속 확인'],
['실습 준비','계정과 프로그램','Codex 이용 환경 준비\nGitHub 계정과 GitHub Desktop 준비\nVercel 계정 준비','작업 내용','홈페이지 제목과 소개 글 준비\n연결할 블로그 주소 준비\n사용할 사진은 직접 준비','완료 확인: 각 서비스에 로그인할 수 있고, 실습용 자료를 준비했습니다.'],
['01  작업 폴더 만들기','할 일','컴퓨터에 homepage 폴더를 만듭니다.\nCodex에서 이 폴더를 엽니다.\n개인 소개 페이지를 주제로 정합니다.','먼저 정할 내용','이름 또는 활동명\n소개 / 배우는 내용 / 작품 / 연락 링크\n배경색과 강조색','완료 확인: Codex가 작업할 폴더와 만들 홈페이지의 내용을 정했습니다.'],
['02  홈페이지 제작 요청','복사해서 사용하는 실습 요청문','개인 학습용 소개 홈페이지를 만들어줘.\nHTML과 CSS 중심으로 구성해줘.\n스마트폰에서도 보기 좋게 만들어줘.','요청문 계속','남색과 민트색을 사용해줘.\n소개, 배우는 내용, 작품, 블로그 링크를 넣어줘.\nVercel에 배포할 수 있게 파일을 저장해줘.','내 이름·소개·블로그 주소를 함께 전달합니다. 모르는 정보는 임의로 만들지 않도록 요청합니다.'],
['03  파일 구성 확인','index.html','홈페이지의 글과 기본 구조\n예: 제목, 소개 문장, 링크','styles.css와 assets','styles.css: 색상, 글자 크기, 배치\nassets 폴더: 사진과 이미지 파일','완료 확인: 작업 폴더에 index.html이 있습니다. 프로젝트에 따라 추가 파일이 생길 수 있습니다.'],
['04  미리보기와 수정','할 일','Codex에 “미리보기를 실행해줘”라고 요청합니다.\n제목, 글자, 사진과 링크를 확인합니다.\n스마트폰 너비에서도 확인합니다.','수정 요청 예시','“제목을 더 크게 표시해줘.”\n“소개 문장을 내가 쓴 내용으로 바꿔줘.”\n“블로그 버튼을 이 주소로 연결해줘.”','완료 확인: 화면과 링크를 확인했습니다. localhost·127.0.0.1 주소는 방문자 공유용이 아닙니다.'],
['05  GitHub 저장소 만들기','GitHub Desktop','GitHub 계정으로 로그인합니다.\nFile 메뉴에서 New repository를 선택합니다.\n이름을 my-homepage로 입력합니다.','폴더 위치 확인','Local path와 저장소 이름을 확인합니다.\nCreate repository를 누릅니다.\n생성한 저장소 폴더를 엽니다.','이미 저장소가 있다면 Clone repository로 내려받은 폴더에서 작업합니다.'],
['06  홈페이지 파일 복사','할 일','저장소 폴더 안에 index.html을 복사합니다.\nstyles.css와 assets 폴더도 복사합니다.\nGitHub Desktop의 Changes를 확인합니다.','폴더 구조 확인','my-homepage 폴더 바로 안에\nindex.html과 styles.css를 둡니다.\nassets 폴더 안에는 이미지가 있습니다.','완료 확인: Changes에 홈페이지 파일이 보입니다. 비밀번호나 API 키는 올리지 않습니다.'],
['07  첫 변경 이력 저장','Commit','Changes에서 추가 파일을 확인합니다.\nSummary에 “홈페이지 최초 등록”을 입력합니다.\nCommit to main을 누릅니다.','Commit의 의미','내 컴퓨터의 저장소에\n현재 변경 내용을 이력으로 기록합니다.\nGitHub 게시 전 단계입니다.','완료 확인: 방금 입력한 설명으로 커밋 이력을 확인할 수 있습니다.'],
['08  GitHub에 첫 게시','Publish repository','Publish repository를 누릅니다.\n저장소 이름과 공개 범위를 확인합니다.\n게시를 완료합니다.','웹에서 확인','GitHub에서 내 저장소를 엽니다.\nindex.html, styles.css, assets를 확인합니다.\n파일이 보이면 업로드를 마쳤습니다.','참고: 비공개 저장소도 Vercel에 필요한 접근 권한을 주면 연결할 수 있습니다.'],
['09  Vercel 프로젝트 연결','새 프로젝트','Vercel에 로그인합니다.\nAdd New에서 Project를 선택합니다.\nGitHub 계정을 연결합니다.','저장소 선택','my-homepage 저장소에 접근을 허용합니다.\n목록에서 해당 저장소를 찾습니다.\nImport를 누릅니다.','완료 확인: 선택한 저장소의 배포 설정 화면이 열립니다.'],
['10  정적 홈페이지 배포 설정','빌드 설정','Framework Preset: Other\nRoot Directory: index.html이 있는 폴더\nBuild Command: Override를 켜고 비워 두기','공개 파일 위치','Output Directory는 실제 파일 위치에 맞춥니다.\n최상위 정적 파일은 기본 설정을 확인합니다.\n설정 확인 후 Deploy를 누릅니다.','이 설정은 별도 빌드가 없는 HTML·CSS 기준입니다. React·Next.js 프로젝트는 설정이 다릅니다.'],
['11  공개 주소 접속 확인','운영용 주소','배포 완료 후 프로젝트의 Domains를 봅니다.\n운영용 주소를 브라우저에서 엽니다.\nlocalhost 주소와 구분합니다.','다른 환경에서 확인','휴대전화에서도 접속합니다.\n로그아웃 상태에서도 접속합니다.\n글자, 이미지, 링크와 메뉴를 확인합니다.','완료 확인: 다른 기기에서 홈페이지가 열리고 방문자에게 불필요한 로그인을 요구하지 않습니다.'],
['12  내용 수정 후 반영','Codex에서 수정','“소개에 생성형 AI를 배우고 있다는\n문장을 추가해줘. 수정된 파일을 저장하고\n변경 내용을 알려줘.”','GitHub Desktop에서 전송','저장소 폴더의 변경 파일을 확인합니다.\nSummary를 입력하고 Commit합니다.\nPush origin을 누릅니다.','초기에 폴더를 복사했다면, 이후 수정도 저장소 폴더에서 진행해야 Changes에 표시됩니다.'],
['수정 결과 확인','Vercel 자동 배포','GitHub 연동과 운영 브랜치 설정이 맞으면\n새 커밋을 Push할 때 자동 배포를 시작합니다.\n최신 배포가 끝날 때까지 확인합니다.','최종 확인','운영용 주소를 새로고침합니다.\n추가한 문장이 보이는지 확인합니다.\n이전 내용이면 최신 커밋과 배포를 비교합니다.','완료 확인: 수정 문장이 운영 주소에서 보입니다. 파일 저장만으로 GitHub까지 바뀌지는 않습니다.'],
['문제 해결 ① 파일과 업로드','Changes에 파일이 없어요','수정한 폴더와 저장소 폴더가 같은지 봅니다.\n파일을 실제로 저장했는지 확인합니다.','GitHub 내용이 그대로예요','Commit을 완료했는지 확인합니다.\nPush origin까지 진행했는지 확인합니다.','확인 순서: 작업 폴더 위치 / 파일 저장 / Commit / Push'],
['문제 해결 ② 배포와 화면','화면이나 이미지가 안 보여요','Root Directory와 index.html 위치 확인\nOutput Directory 확인\n이미지 업로드와 경로·대소문자 확인','수정 전 내용이 보여요','최신 배포에 포함된 커밋 확인\n운영용 주소에서 강력 새로고침\n이전 배포 대신 최신 배포 상태 확인','진행이 막히면 오류 화면과 메시지를 기록해 강사에게 보여주세요.'],
['실습 완료 체크','직접 확인','□ 내 소개 홈페이지가 보입니다.\n□ GitHub에 파일을 올렸습니다.\n□ 운영용 주소로 접속할 수 있습니다.','복습 과제','□ 문장 하나를 수정해 다시 반영합니다.\n□ 모바일 화면과 링크를 확인합니다.\n□ 운영 주소를 강사에게 제출합니다.','요금 안내: Vercel Hobby는 개인의 비상업적 용도입니다. 사업용 운영은 적합한 플랜을 검토합니다.'],
];
// Revised teaching order: one repository folder throughout the exercise.
const old=[...data];
data.splice(0,data.length,
 old[0],
 ['세 도구의 역할','Codex','같은 저장소 폴더에서 홈페이지를 제작합니다.\n수정 후 커밋과 푸시도 요청할 수 있습니다.','GitHub와 Vercel','GitHub: 코드와 변경 이력 보관\nVercel: GitHub의 변경 내용을 자동 배포','진행 순서: 저장소 준비 / Codex 제작 / 첫 배포 연결 / 수정과 자동 배포'],
 old[2],
 ['01  GitHub 저장소 폴더 생성','GitHub Desktop','GitHub 계정으로 로그인합니다.\nFile에서 New repository를 선택합니다.\nName에 my-homepage를 입력합니다.','폴더 위치 확인','Local path를 확인합니다.\nInitialize with a README를 선택합니다.\nCreate repository를 누릅니다.','완료 확인: 저장소 폴더가 생겼습니다. 이미 저장소가 있다면 Clone repository를 사용합니다.'],
 ['02  GitHub 연결과 첫 게시','Publish repository','Publish repository를 누릅니다.\n저장소 이름과 공개 범위를 확인합니다.\n게시 후 GitHub에서 README를 확인합니다.','Codex에서 폴더 열기','방금 생성한 my-homepage 폴더를\nCodex의 작업 폴더로 엽니다.\n이 폴더 안에서 계속 작업합니다.','완료 확인: Codex 작업 폴더와 GitHub Desktop 저장소 폴더가 같습니다.'],
 ['03  홈페이지 제작 요청',old[4][1],old[4][2],old[4][3],'남색과 민트색을 사용해줘.\n소개, 배우는 내용, 작품, 블로그 링크를 넣어줘.\n현재 저장소 폴더에 파일을 저장해줘.','내 이름·소개·블로그 주소를 함께 전달합니다. 모르는 정보는 임의로 만들지 않도록 요청합니다.'],
 ['04  저장소 안의 파일 확인','index.html','현재 my-homepage 폴더에 생성합니다.\n홈페이지의 글과 기본 구조를 담습니다.','styles.css와 assets','styles.css: 색상, 글자 크기, 배치\nassets: 사진과 이미지 파일\n이후 수정도 이 폴더에서 진행합니다.','완료 확인: 저장소 안에 홈페이지 파일이 있습니다. 매번 파일을 복사할 필요가 없습니다.'],
 ['05  미리보기와 수정',...old[6].slice(1)],
 ['06  Codex에 GitHub 반영 요청','요청문','“홈페이지 화면과 링크를 확인해줘.\n변경 내용을 저장하고 커밋한 뒤\n연결된 GitHub 저장소에 푸시해줘.”','완료 확인','GitHub 웹에서 저장소를 엽니다.\nindex.html과 styles.css를 확인합니다.\n이미지 파일도 올렸는지 확인합니다.','Codex의 푸시에는 GitHub 인증과 권한이 필요합니다. 로그인 요청이 나오면 완료합니다.'],
 ['직접 반영이 필요할 때','GitHub Desktop','Changes에서 변경 파일을 확인합니다.\nSummary에 “홈페이지 최초 제작”을 입력합니다.\nCommit to main을 누릅니다.','Push origin','Push origin을 눌러 GitHub로 보냅니다.\nCommit은 내 컴퓨터에 이력을 저장하고\nPush는 GitHub에 변경 내용을 보냅니다.','Codex가 푸시를 완료했다면 이 과정을 반복할 필요가 없습니다. 비밀번호·API 키는 올리지 않습니다.'],
 ['07  최초 배포 연결 요청','Codex 요청문','“이 GitHub 저장소를 Vercel에 연결하고\n운영 브랜치의 변경을 자동 배포하도록\n설정해줘. 첫 배포 후 운영 주소를 알려줘.”','처음 확인할 항목','Vercel 로그인과 저장소 접근 권한\n연결한 GitHub 저장소\n운영 브랜치와 프로젝트 설정','첫 배포와 GitHub 자동 배포 연결을 함께 확인합니다. 필요한 로그인과 연결은 직접 완료합니다.'],
 ['직접 연결이 필요할 때','Vercel 프로젝트 생성','Vercel에 로그인합니다.\nAdd New에서 Project를 선택합니다.\nGitHub 계정을 연결합니다.','저장소 선택','my-homepage 저장소 접근을 허용합니다.\n해당 저장소의 Import를 누릅니다.\n다음 장의 배포 설정을 확인합니다.','Codex가 연결과 배포를 마쳤다면 설정 확인용으로 사용합니다.'],
 ['08  첫 배포 설정 확인',...old[12].slice(1)],
 ['09  운영 주소 접속 확인',...old[13].slice(1)],
 ['10  수정부터 배포까지 요청','복사해서 사용하는 요청문','“소개에 생성형 AI를 배우고 있다는\n문장을 추가해줘. 수정 결과를 확인하고\n변경 파일을 저장해줘.”','요청문 계속','“GitHub 운영 브랜치에 커밋하고 푸시해줘.\nVercel 자동 배포 완료 여부를 확인하고\n운영 홈페이지 주소를 알려줘.”','같은 저장소 폴더에서 요청합니다. GitHub와 Vercel 연결 및 푸시 권한이 준비되어 있어야 합니다.'],
 ['수정 후 자동 배포의 흐름','Codex에 요청하는 작업','수정과 결과 확인\n파일 저장과 Commit\n운영 브랜치에 Push','Vercel이 처리하는 작업','GitHub의 새 Push 감지\n자동 배포 실행\n운영 주소에 최신 내용 반영','핵심: GitHub 자동 배포 연결 후에는 운영 브랜치에 Push할 때 배포합니다. 파일 저장만으로는 배포하지 않습니다.'],
 ['문제 해결 ① 저장과 푸시','GitHub 내용이 그대로예요','Codex가 푸시까지 마쳤는지 확인합니다.\n인증이나 권한 요청이 남았는지 확인합니다.\n필요하면 GitHub Desktop에서 푸시합니다.','Changes에 파일이 없어요','Codex 작업 폴더와 저장소 폴더를 비교합니다.\n파일을 저장했는지 확인합니다.\n이미 커밋과 푸시를 마쳤는지도 확인합니다.','완료 확인: GitHub에서 최신 커밋과 수정한 파일 내용을 확인할 수 있습니다.'],
 ['문제 해결 ② 자동 배포','자동 배포가 시작되지 않아요','Vercel과 GitHub 저장소 연결 확인\nPush한 브랜치와 운영 브랜치 비교\nGitHub에 새 커밋이 있는지 확인','배포 후 화면이 이상해요','최신 배포의 성공 여부와 오류 확인\nindex.html 위치와 공개 폴더 설정 확인\n이미지 경로·대소문자와 운영 주소 확인','Codex에 오류 메시지와 상황을 전달합니다. 연결 문제는 파일 복사나 저장만으로 해결되지 않습니다.'],
 ['실습 완료 체크','직접 확인','□ 저장소 폴더에서 홈페이지를 만들었습니다.\n□ 첫 배포와 GitHub 연결을 마쳤습니다.\n□ 운영 주소가 다른 기기에서 열립니다.','수정 실습','□ Codex에 수정·커밋·푸시를 요청했습니다.\n□ 자동 배포 후 수정 내용을 확인했습니다.\n□ 운영 주소를 강사에게 제출합니다.','요금 안내: Vercel Hobby는 개인의 비상업적 용도입니다. 사업용 운영은 적합한 플랜을 검토합니다.']
);
let cover=p.slides.add();cover.background.fill=navy;
text(cover,'세라컴퓨터코딩학원',76,66,1100,45,25,'#7DDCD1',true);
text(cover,'바이브코딩으로\n나의 홈페이지 만들기',76,195,1100,195,62,'#FFFFFF',true);
text(cover,'GitHub 폴더에서 제작하고, 요청문으로 수정·배포하기',80,440,1100,60,30,'#FFFFFF');
text(cover,'HTML·CSS 기초 실습  /  교육생 따라 하기',80,610,1100,40,23,'#A9C0D3');
cover.speakerNotes.text=`원문: ${source}\n초보 교육생용 재구성. 계정과 프로그램 준비를 마친 학습자를 대상으로 진행합니다. 메뉴 이름은 버전에 따라 다를 수 있습니다.`;
for(let i=0;i<data.length;i++){
 const [title,a,b,c,d,check]=data[i];let s=p.slides.add();s.background.fill='#F7F9FB';
 text(s,title,70,54,1140,85,42,navy,true);
 text(s,a,74,173,520,55,28,mint,true);text(s,c,690,173,515,55,28,mint,true);
 text(s,b,74,245,535,280,28,gray);text(s,d,690,245,515,280,28,gray);
 text(s,check,74,564,1130,100,23,mint,true);
 text(s,String(i+2).padStart(2,'0'),1172,671,55,30,18,gray);
 s.speakerNotes.text=`원문: ${source}\n원문 내용을 교육생의 행동과 완료 확인으로 재구성했습니다. 개인 소개 예시는 교육용으로 추가했습니다.\n${i===12?'배포 설정 참고: https://vercel.com/docs/builds/configure-a-build':''}\n${i===18?'요금 조건: https://vercel.com/docs/plans/hobby':''}`;
}
await (await PresentationFile.exportPptx(p)).save(root+'/.ppt-build/candidate-revised.pptx');
for(let i=0;i<p.slides.items.length;i++){try {let b=await p.export({slide:p.slides.items[i],format:'png',scale:1});await fs.writeFile(root+'/.ppt-build/slide-'+(i+1)+'.png',new Uint8Array(await b.arrayBuffer()));}catch(e){console.log('render',i+1,e.message);}}
const {finalizePresentation}=await import('file:///C:/Users/HP.SERACOM/.codex/plugins/cache/openai-primary-runtime/presentations/26.1026.10807/skills/presentations/container_tools/artifact_tool_utils.mjs');
const skill='C:/Users/HP.SERACOM/.codex/plugins/cache/openai-primary-runtime/presentations/26.1026.10807/skills/presentations';
console.log(await finalizePresentation({workspaceDir:root,candidatePath:root+'/.ppt-build/candidate-revised.pptx',finalPath:root+'/output/바이브코딩_홈페이지제작_교육생실습_수정본.pptx',pythonExecutable:'C:/Program Files/WindowsApps/OpenAI.CodexPrimaryRuntime.v26-1026-487-0_26.1026.487.0_x64__3k8sg7r9htsxt/dependencies/python/python.exe',integrityValidatorPath:skill+'/container_tools/inspect_presentation_package_integrity.py',layoutValidatorPath:skill+'/container_tools/inspect_presentation_layout_geometry.py',layoutArgs:['--expected-slide-size-emu','12192000,6858000','--validate-heading-fit'],fontPolicy:{basis:'design',families:['Malgun Gothic']},verifyArtifactToolImport:true,receiptPath:root+'/.ppt-build/validation-revised.json'}));


