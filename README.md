# 세라컴퓨터코딩학원 홈페이지

## 미리보기
`npm start` 실행 후 http://127.0.0.1:4173 에서 확인합니다. 외부 라이브러리 설치가 필요하지 않습니다.

## 구성
정적 HTML, 반응형 CSS, 공식 블로그 배너. 전화·톡톡·이메일·네이버 지도 연결과 FAQ를 제공합니다. 교육 분야는 블로그 배너/프로필, 연락처와 주소는 고용24 훈련기관 정보에서 확인했습니다. 게시일과 소개 글은 2026-09-23 블로그 확인 기준이며 자동 갱신되지 않습니다. 개강일·금액·지원 자격·합격률·후기는 임의로 작성하지 않았습니다.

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
