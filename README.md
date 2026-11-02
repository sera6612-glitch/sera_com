# 세라컴퓨터코딩학원 홈페이지

## 미리보기
처음에는 `npm ci`로 라이브러리를 설치한 뒤 `npm start`를 실행하고 http://127.0.0.1:4173 에서 확인합니다.

## 구성
정적 HTML, 반응형 CSS, 공식 블로그 배너. 전화·톡톡·이메일·네이버 지도 연결과 FAQ를 제공합니다. 교육 분야는 블로그 배너/프로필, 연락처와 주소는 고용24 훈련기관 정보에서 확인했습니다. 학원 소식은 접속할 때 공식 블로그 RSS에서 최신 글을 최대 5개 불러옵니다. 블로그 연결이 실패하면 기존 HTML의 소식을 유지합니다. 다른 소개 문구는 자동 변경되지 않습니다. 개강일·금액·지원 자격·합격률·후기는 임의로 작성하지 않았습니다.

## 검색 노출을 위한 배포 후 작업
1. 공개 HTTPS 도메인을 확정하고 index.html에 절대 URL의 canonical, og:url 및 구조화 데이터의 url을 추가합니다.
2. 확정된 도메인을 사용하는 sitemap.xml을 생성하고 robots.txt에 Sitemap 주소를 추가합니다. 미확정 도메인이나 가짜 URL은 포함하지 않았습니다.
3. 네이버 서치어드바이저와 Google Search Console에서 소유권을 인증하고 사이트맵을 제출합니다. 소유자 계정과 도메인 설정이 필요합니다.
4. 네이버 스마트플레이스 및 공식 블로그에 같은 홈페이지 URL, 학원명, 주소, 전화번호를 유지합니다.
5. 실제 개설 과정별 학습 대상, 수업 내용, 시간, 비용, 강사, 학습 결과를 검증하여 업데이트합니다. 지역·과정에 맞는 실질적 정보를 작성하고 키워드를 반복 삽입하지 않습니다.

검색 엔진과 생성형 AI에서 색인, 인용 또는 최상위 순위를 보장하지 않습니다. 현재 로컬 홈페이지는 인터넷에 공개되지 않아 검색될 수 없습니다.

## 참고
- https://blog.naver.com/sera_com
- https://www.work24.go.kr/hr/a/a/3200/selectTrainInstitution.do?crseTracseSe=C0061&tracseId=AIG20250000520236&tracseTme=4&trainstCstmrId=500020032991
- https://developers.google.com/search/docs/appearance/ai-features
- https://searchadvisor.naver.com/

## 배포 상태
Sites 제작 스킬은 확인했으나 해당 설치의 project-setup/portable.md와 sites-hosting/SKILL.md가 없어 호스팅 작업은 실행하지 않았습니다. 현재 파일은 일반 정적 호스팅에도 사용할 수 있습니다. 배포 대상: index.html, styles.css, robots.txt, assets/. server.mjs는 로컬 미리보기 전용입니다.

## 수업 자료실
홈페이지의 자료실 메뉴에서 자료를 검색하고 다운로드합니다. 추가 버튼을 눌러 제목, 교육과정과 파일을 등록합니다. 각 자료의 수정 버튼에서 제목·교육과정을 바꾸거나 파일을 교체할 수 있습니다. 파일을 선택하지 않으면 기존 파일을 유지합니다. 삭제 버튼은 관리자 비밀번호를 입력하고 확인한 후 목록과 실제 파일을 삭제합니다. 추가·수정·삭제는 모두 관리자 비밀번호가 필요합니다. 공개 자료실이며 교육생 로그인 없이 다운로드할 수 있습니다.

서버 실행 전에 `MATERIALS_ADMIN_PASSWORD` 환경변수를 충분히 긴 관리자 비밀번호로 설정하세요. 비밀번호는 HTML에 저장하지 않으며 설정 전에는 업로드가 차단됩니다. PowerShell 예: `$env:MATERIALS_ADMIN_PASSWORD='본인이 정한 긴 비밀번호'` 후 `npm start`.

파일은 기본적으로 `data/materials/`에 영구 저장됩니다. `MATERIALS_DIR`로 별도 디스크 경로를 지정할 수 있습니다. 실제 운영은 HTTPS와 영구 디스크를 지원하는 Node.js 서버에서 실행하고 이 폴더를 백업하세요. 외부 접속 시 `HOST=0.0.0.0`, 필요 시 `PORT`를 지정합니다. 업로드는 파일당 20MB이며 실행파일과 HTML 등은 차단합니다. 관리자 비밀번호를 아는 사람만 파일을 올릴 수 있고 등록된 모든 자료는 공개됩니다.

### Vercel 온라인 자료실
Vercel에서는 로컬 디스크 대신 Public Vercel Blob을 사용합니다. 프로젝트에 연결된 저장소의 OIDC 인증(`BLOB_STORE_ID`, Vercel에서 자동 제공되는 OIDC 자격증명)과 `BLOB_WEBHOOK_PUBLIC_KEY`로 업로드할 수 있습니다. OIDC 연결에는 별도 `BLOB_READ_WRITE_TOKEN`이 필요하지 않습니다. 관리자 인증용 `MATERIALS_ADMIN_PASSWORD`는 Production 환경에 설정하세요. 기존 읽기·쓰기 토큰 방식도 지원합니다. 환경변수 변경 후 다시 배포하세요. 비밀값을 코드나 Git에 저장하지 마세요.

`npm run build`가 공개 파일만 `public/`에 복사하고 브라우저 업로드 도구를 생성합니다. `vercel.json`은 이 결과물과 `api/`의 서버 기능을 함께 배포하도록 설정합니다. Vercel 프로젝트의 Framework Preset은 Other로 두고 별도 설정이 있다면 Build Command는 `npm run build`, Output Directory는 `public`으로 맞추세요.

20MB까지의 자료는 관리자 인증을 거쳐 브라우저에서 Blob으로 직접 업로드됩니다. 파일은 `materials/files/`, 자료 제목·교육과정 등의 목록 정보는 `materials/records/`에 저장됩니다. 업로드 완료 콜백과 즉시 등록 요청이 같은 자료 ID를 사용하여 목록 중복을 방지합니다. 교육생은 공개 다운로드 링크를 통해 자료를 받습니다. 로그인 없는 공개 자료실이므로 개인정보·비공개 자료를 올리지 마세요.

`npm start`는 기존 PC 디스크 저장 방식으로 로컬 미리보기를 실행합니다. 온라인 Blob 자료와 로컬 자료는 별개입니다. `npm test`는 인증 차단, 업로드 토큰의 크기·경로 제한, 위조 콜백 차단을 확인합니다.

## 블로그 최신 소식 자동 갱신
`/api/blog-news`가 학원 공식 RSS(https://rss.blog.naver.com/sera_com.xml)를 읽고, `blog-news.js`가 제목·분류·한국 시간 기준 작성일을 표시합니다. 매 접속 시 요청하며 별도 저장소, API 키, 예약 작업은 필요하지 않습니다. 새 글은 네이버 RSS에 공개된 이후 반영됩니다. 제목을 클릭하면 학원 블로그의 해당 글로 이동합니다. 원문 HTML이나 이미지는 삽입하지 않습니다. 로컬 미리보기와 Vercel 배포 모두 같은 기능을 제공합니다.

## 최종 블랙·그린 디자인과 Lenis 스크롤
`friendly.css`에서 DESIGN (1).md의 구조를 바탕으로 사용자의 최종 선택에 따라 블랙·그린 색상을 적용하며 모든 표시 문구를 최소 11px로 조정합니다. 첫 화면 오른쪽의 `assets/education-tech-green.png`는 홈페이지 색상과 맞춰 생성한 AI 교육 이미지이며, 제작 기록은 `docs/education-tech-green.md`에 있습니다. 상담 안내·오시는 길·수업시간은 데스크톱에서 3단을 유지합니다. `smooth-scroll.js`는 자체 호스팅한 Lenis 1.3.27을 사용합니다. 고정 헤더 높이에 맞춰 메뉴 이동 위치를 조절하며, 자료실 팝업 안은 기본 스크롤을 유지하고 배경 스크롤을 중지합니다. 모바일 터치는 기본 동작을 유지합니다. 기기의 동작 줄이기 설정을 감지하면 Lenis를 해제합니다.

Lenis 파일과 MIT 라이선스는 `assets/vendor/`에 포함되어 외부 CDN 연결 없이 동작합니다. 라이브러리를 업그레이드할 때는 이 폴더의 배포 파일도 함께 갱신하세요. `npm run build`는 두 스타일과 스크롤 파일, 라이브러리를 모두 공개 폴더에 복사합니다.

`npx playwright test`로 실제 브라우저에서 메뉴 스크롤, 데스크톱 3단, 모바일 화면, 팝업과 동작 줄이기를 확인합니다. 기본 테스트 브라우저는 설치된 Microsoft Edge이며 `PLAYWRIGHT_CHANNEL`로 변경할 수 있습니다.
