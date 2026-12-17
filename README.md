# Hyerim Son · 기술 블로그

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
category: "인터랙션"
summary: "첫 동작을 도와주고 사라지는 안내를 설계했다."
cover: "galaxy"
date: "2026-12-17"
draft: true
---

## 처음 만난 문제

본문을 작성합니다.
```

카테고리는 개발 경험, 인터랙션, 프로젝트, 회고 중 하나입니다. draft를 true로 지정하면 빌드에서 제외됩니다. 초기 글 네 편은 디자인과 글의 흐름을 검토하기 위한 예시입니다. 실제 공개 전에 날짜와 본인 경험을 확인하고, 공개하지 않을 글은 저장소 밖에서 관리하세요. 공개 저장소에는 초안의 소스도 보입니다.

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

로컬 저장소에는 GitHub 원격 주소가 지정되어 있지 않습니다.
