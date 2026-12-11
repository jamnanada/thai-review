# 잼의 태국어 복습

태국어 초급 학습자가 기초 어휘 퀴즈를 풀고, 틀린 단어를 오답노트에서 다시 학습하는 정적 웹앱이다. 2026-2학기 프로젝트 관리 과제를 위해 준비했다.

## 실행

`index.html`, `style.css`, `app.js`를 같은 폴더에 둔다. 기본 화면과 퀴즈는 `index.html`을 브라우저로 열어 확인할 수 있다. 저장 기능의 최종 검증과 제출은 GitHub Pages로 배포한 HTTPS 주소에서 수행한다. 파일을 직접 여는 방식의 저장 동작은 브라우저마다 다를 수 있다.

별도의 패키지 설치, API 키, 서버, 회원가입은 필요하지 않다. 코드는 HTML/CSS/JavaScript로 구성했다.

## 주요 기능

- 준비한 기초 어휘 12개 가운데 10개를 골라 문제 순서와 보기 순서를 섞어 출제한다.
- 답변 후 정오답과 정답을 확인하고 결과 화면에서 점수와 틀린 단어를 확인한다.
- 틀린 단어는 오답노트에 저장하고, 오답만 모아 재도전할 수 있다.
- 저장된 오답을 맞히면 오답노트에서 해당 단어를 제거한다.
- 같은 사이트와 브라우저에서 오답 기록, 완료 횟수, 최근 점수를 유지한다.
- 저장이 불가능한 환경에서는 안내를 표시하고 현재 화면에서 학습을 계속한다.

기초 어휘는 프로젝트 시연을 위한 자체 예제이며 공식 A1 어휘 전체를 다룬다고 주장하지 않는다. 학습 기록은 브라우저에 저장하며 다른 기기와 동기화하지 않는다.

## 프로젝트 문서

| 문서 | 내용 |
| --- | --- |
| [01_charter.md](01_charter.md) | 프로젝트 헌장 |
| [02_user.md](02_user.md) | 사용자와 문제 분석 |
| [03_requirements.md](03_requirements.md) | 요구사항 후보 |
| [04_requirements_mvp.md](04_requirements_mvp.md) | MVP 범위와 보류 판단 |
| [05_plan.md](05_plan.md) | 작업과 일정 계획 |
| [06_design.md](06_design.md) | 화면과 동작 설계 |
| [07_check.md](07_check.md) | 검증 결과와 남은 확인 항목 |

## 배포

저장소: https://github.com/jamnanada/thai-review

웹앱 실행 주소: 배포 후 실제 접속을 확인하여 기재한다.

GitHub 저장소의 최상위에 파일을 올린 뒤, `Settings → Pages → Deploy from a branch → main → /(root) → Save` 순서로 설정한다. 실제 표시되는 공개 주소에 접속해 확인한다.

## 작성 및 검증 책임

프로젝트 담당자는 신재민이다. 문서 초안과 구현에는 ChatGPT를 활용했다. 사용자 요구에 대한 가정, AI 보조 검증, 학생 본인의 검증을 구분해서 기록하며, 최종 제출 전 문서 내용과 태국어 예제를 직접 검토한다. 실제 배포 주소의 접근과 기능 검증을 마치기 전에는 공개 배포가 완료되었다고 표시하지 않는다.

## 기술 참고

- [GitHub Pages 사이트 만들기](https://docs.github.com/en/pages/getting-started-with-github-pages/creating-a-github-pages-site)
- [배포 소스 설정](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site)
- [MDN localStorage](https://developer.mozilla.org/en-US/docs/Web/API/Window/localStorage)
