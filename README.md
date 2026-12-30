# SHUR 슈르 · 기술 블로그

[한국어 블로그](https://jettyson.github.io/) · [English blog](https://jettyson.github.io/en/)

- [ChatGPT Dot에 국내 전화 대행과 KTX 예매를 어디까지 맡길 수 있을까?](https://jettyson.github.io/posts/pickle-muse-dot/) · [Read in English](https://jettyson.github.io/en/posts/pickle-muse-dot/)
- [개발 경험 모아보기](https://jettyson.github.io/categories/development/) · [프로젝트 개발기 모아보기](https://jettyson.github.io/categories/projects/)

Astro와 TypeScript로 글 목록과 개별 글을 정적 페이지로 생성합니다. 실험실에서 React로 드래그를 처리하고 Three.js로 별을 그립니다. 글은 Markdown 또는 MDX로 관리합니다.

## 시작하기

프로젝트 루트는 package.json이 있는 폴더입니다. Node.js 24와 npm을 사용합니다.

```sh
npm install
npm run dev
```

첫 설치가 끝나면 생성된 package-lock.json을 소스와 함께 관리하세요. 이 파일이 있을 때 GitHub Actions는 npm ci를 사용합니다.

## 글 추가하기

src/content/posts 안에 고유한 영문 파일명으로 .md 또는 .mdx 파일을 만듭니다. 파일명은 글의 URL과 북마크 식별자가 됩니다. public/images에는 같은 글을 대표하는 WebP 파일을 넣습니다. 표지는 2대1 비율을 권장합니다.

```markdown
---
title: "드래그 안내를 작게 만든 이유"
seoTitle: "드래그 UI 디자인 — 첫 동작 후 사라지는 안내 만들기"
category: "인터랙션"
summary: "첫 동작을 도와주고 사라지는 안내를 설계했다."
cover: "galaxy"
date: "2026-12-17T13:06:44+09:00"
draft: true
---

## 처음 만난 문제

본문을 작성합니다.
```

`date`에는 한국 시간 기준 최초 발행 시각을 위 형식으로 적습니다. 수정할 때는 그대로 둡니다. 목록은 최근 발행순이며 동시에 발행한 연재글은 회차가 높은 순으로 표시합니다. 연재 목차는 1편부터 시작합니다.

카테고리는 개발 경험, 인터랙션, 프로젝트, 회고 중 하나입니다. draft를 true로 지정하면 빌드에서 제외됩니다. 공개하지 않을 글은 저장소 밖에서 관리하세요. 공개 저장소에는 초안의 소스도 보입니다.

## 한국어와 영어

기존 주소에 한국어 원문을, `/en/` 아래에 영어판을 만듭니다. 한국어 글만 작성해서 `main`에 푸시하면 GitHub Actions가 빌드 전에 영어판이 없는 공개 글을 찾아 `src/content/en/`에 자동으로 생성합니다. `draft: true`인 글은 건너뜁니다.

### 자동 번역과 교정

- `npm run build`를 실행하면 번역과 빌드를 차례로 진행합니다. 번역 파일만 미리 만들려면 `npm run translate`를 실행하세요. `npm run dev`는 기존 파일만 읽습니다.
- 첫 번역 때 [한영 번역 모델](https://huggingface.co/Xenova/opus-mt-ko-en)을 내려받아 빌드 머신에서 실행합니다. API 키는 필요하지 않습니다. 로컬에서는 문장별 번역 결과를 캐시합니다. GitHub Actions는 새 배포마다 저장소에 영어 파일이 없는 글을 다시 번역합니다.
- 자동 생성한 영어판에는 기계 번역 안내와 원문 링크가 표시됩니다. 코드 블록과 인라인 코드, MDX 컴포넌트의 속성은 원문을 유지합니다. 기술 용어나 문맥이 부정확할 수 있습니다.
- 배포 과정에서 만든 번역은 배포 사이트에 포함되며 저장소에는 자동 커밋하지 않습니다. 직접 교정하려면 로컬에서 생성한 파일을 수정하고 `machineTranslated: true`를 지운 뒤 함께 커밋하세요.
- 확장자와 관계없이 같은 이름의 영어 파일이 이미 있으면 덮어쓰지 않습니다. 한국어 글을 고친 뒤에는 기존 영어판도 직접 수정하거나 기존 파일을 다른 곳에 백업하고 번역을 다시 실행하세요.

### 영어판 직접 작성하기

`src/content/en/`에 원문과 같은 파일명으로 Markdown 또는 MDX 파일을 작성하세요. 본문과 제목, 요약, 태그는 번역 파일에서 읽고 발행일, 표지, 카테고리, 연재 회차, 공개 여부는 원문에서 가져옵니다. 연재글에는 같은 영어 연재명(`seriesName`)을 사용하세요.

```markdown
---
title: "Why I made the drag hint smaller"
seoTitle: "Drag and drop UX — Designing a hint that disappears after the first drag"
summary: "A hint that disappears after the first drag."
tags: [Interaction, UI]
---

## The first problem

Write the English version here.
```

북마크와 조회수는 언어 간에 공유하고, 본문 검색과 RSS(`rss.xml`, `en/rss.xml`)는 언어별로 구분합니다.

### 방문자 언어 선택

처음 방문할 때는 접속 국가와 브라우저 언어에 관계없이 요청한 주소의 본문을 표시합니다. 해외 접속으로 판단하면 상단 English 링크만 강조합니다. 검색엔진과 방문자가 한국어 원문과 영어판에 각각 접근할 수 있도록 첫 방문을 자동으로 리디렉션하지 않습니다.

방문자 집계 Worker의 `GET /language`를 사용할 수 없으면 브라우저 언어를 참고하며, 추천 결과는 탭에서만 재사용합니다. 직접 English 또는 한국어를 누르면 선택한 언어를 기억합니다. 직접 영어를 선택한 경우에만 한국어 주소에서 영어판으로 이동합니다. 영어 주소와 본문 위치를 가리키는 링크, `?lang=ko` 주소는 그대로 열립니다.

## 확인과 배포

```sh
npm test
npm run build
npm run verify
npm run preview
```

- npm test는 GitHub Pages 기본 경로, 검색과 필터, 글 메타데이터 및 표지 파일을 확인합니다.
- npm run verify는 Astro가 만든 dist의 HTML과 정적 링크를 확인합니다.
- 배포용 저장소 최상단에 package.json과 .github/workflows/pages.yml이 함께 있어야 합니다. GitHub의 Settings → Pages → Build and deployment에서 GitHub Actions를 선택합니다.
- main 브랜치에 푸시하거나 수동 실행하면 GitHub Actions가 빌드하고 검증한 뒤 GitHub Pages에 배포합니다.
- GitHub Actions의 GITHUB_REPOSITORY 값에 따라 계정 사이트는 루트 경로를, 프로젝트 사이트는 저장소 이름을 포함한 경로를 사용합니다. 커스텀 도메인을 연결한다면 src/lib/pages.mjs의 site와 base를 해당 주소에 맞게 바꾸세요.

이 프로젝트의 배포 저장소는 [jettySon/jettySon.github.io](https://github.com/jettySon/jettySon.github.io)입니다.

## 방문자 집계

오늘 방문자는 한국 시간 자정부터 같은 브라우저를 하루에 한 번 집계합니다. 누적 방문자는 집계를 시작한 뒤 같은 브라우저를 한 번만 셉니다. 브라우저에서 만든 임의 식별자를 사용하며, 식별자를 저장할 수 없는 환경에서는 집계 결과만 조회합니다.

조회수는 글 제목 아래와 전체 글 목록에 표시됩니다. 글 상세 페이지를 열 때만 집계하며, 같은 브라우저는 글마다 한 번만 셉니다.

Cloudflare 계정으로 `npx wrangler login`을 실행하고, 프로젝트 루트에서 집계 Worker를 배포합니다.

```sh
npx wrangler deploy --config workers/visitors/wrangler.toml
```

GitHub 저장소의 Settings → Secrets and variables → Actions → Variables에서 `PUBLIC_VISITOR_COUNTER_URL`에 배포 출력의 Worker 주소 뒤에 `/visits`를 붙인 URL을 저장하고 Pages를 다시 빌드합니다. 커스텀 도메인을 사용하면 Worker 설정의 `BLOG_ORIGIN`도 변경합니다. API 주소를 설정하지 않으면 사이드바에는 `—`가 표시됩니다.

## 검색과 공유

빌드할 때 공개 페이지를 sitemap.xml에, 최근 글 20편의 본문을 rss.xml에 담습니다. 저장한 글 페이지는 색인 대상에서 제외됩니다. 공유용 JPEG는 기존 WebP 표지에서 생성합니다. 글 제목과 요약, 발행일, 표지로 검색 정보와 BlogPosting 데이터를 만듭니다.

글에 `tags: [React, TypeScript]`를 지정하면 해당 태그를 우선합니다. 생략하면 글에서 알려진 기술명과 연재명을 찾아 태그로 사용합니다. 관련 글은 같은 태그가 많은 순서로 최대 세 편을 표시하고 같은 연재는 기존 목차로 연결합니다.

새 글에는 목록과 본문에 표시할 `title`과 검색·공유용 `seoTitle`을 함께 작성하세요. `seoTitle`은 독자가 검색할 기술명이나 질문을 앞에 두고, 글에서 다룬 문제나 예제를 구체적으로 적습니다. 사이트 이름은 자동으로 붙습니다. `seoTitle`이 없으면 `title`을 사용합니다.

Google Search Console과 네이버 서치어드바이저의 HTML 태그 인증은 GitHub 저장소 Settings → Secrets and variables → Actions → Variables에서 설정합니다. 각 태그의 content 값만 `PUBLIC_GOOGLE_SITE_VERIFICATION`과 `PUBLIC_NAVER_SITE_VERIFICATION`에 넣고 Actions에서 Astro on GitHub Pages를 다시 실행하세요. 인증 확인 후에도 변수를 유지하세요.
