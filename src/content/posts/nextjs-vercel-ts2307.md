---
title: "로컬 빌드는 통과했는데, 왜 Vercel에서만 TS2307이 났을까?"
seoTitle: "Next.js Vercel 배포 TS2307 해결기 — npm ci --omit=dev와 테스트 파일 타입 검사"
category: "개발 경험"
summary: "QR을 보여 주는 기능을 배포하다가 테스트에서만 쓰는 QR 판독기 때문에 빌드가 깨졌다. 같은 커밋에서 npm 설치 옵션을 바꿔 보고, Next.js가 어디까지 타입을 검사하는지 확인했다."
tags: [Next.js, Vercel, TS2307, TypeScript, npm, Playwright, CompareBySize]
cover: "comparebysize"
date: "2026-12-28T10:11:53+09:00"
---

[CompareBySize](https://comparebysize.com/)에 QR 공유 기능을 추가했다. PC에서 65인치와 75인치 TV를 비교하다가 휴대폰으로 QR을 찍으면 소파에서 TV를 바라보던 시점까지 그대로 복원된다.

이 기능을 추가한 뒤 Vercel 자동 배포가 실패했다. 로컬에서 재현해 보니 QR을 **읽는** `jsqr`가 없어서 빌드가 멈췄다. QR을 읽는 건 휴대폰 카메라인데, 왜 웹 페이지를 빌드할 때 판독기가 필요할까?

## QR을 읽는 코드는 어디에 썼을까?

TV와 듀얼 모니터 설정을 파일로 옮기는 기능은 이미 있었다. 배치 하나를 휴대폰으로 보자고 파일을 내보내고 다시 가져오기는 번거로웠다.

그래서 저장한 항목마다 QR 버튼을 달았다. 설정을 링크의 `#qr=` 뒤에 넣고 `qrcode.react`로 QR을 그렸다.

한글 60자짜리 이름과 3D 책상 배치를 넣자 작은 화면에서 QR이 잘 안 읽혔다. 설정을 압축해 링크를 448자에서 206자로 줄이고, QR 한 칸의 너비가 정수 CSS 픽셀이 되도록 맞췄다.

[Playwright 테스트](https://github.com/jettySon/comparebysize/blob/b00f5c16b7f56e18fffdbad8b92c05b6b00220d6/tests/qr.spec.ts#L44-L58)에서는 화면에 그려진 QR 영역을 캡처하고 `sharp`로 픽셀을 꺼낸 다음 `jsqr`로 읽는다. 링크를 직접 열어 봤다면 놓쳤을 문제다.

테스트에서만 쓰니 `jsqr`를 `devDependencies`에 넣었다.

## 빌드 명령은 같았다

2026년 12월 23일, QR 기능을 추가한 커밋 `b00f5c1`은 로컬에서 프로덕션 빌드와 단위 테스트 45건, 브라우저 테스트 78건을 통과했다.

앞서 개발 도구 설치를 줄이려고 [Vercel 설치 명령을 직접 지정해 뒀다](https://github.com/jettySon/comparebysize/commit/cd9ddf6fe5efb5af7ffa0c61e8ac3106caba59f1). 별도 폴더에서 `vercel.json`대로 설치부터 다시 했다. 환경 변수 정리 부분은 생략했다.

```sh
npm ci --omit=dev
npm run build
```

글을 쓰면서 같은 커밋으로 다시 재현한 로컬 로그다. 컴파일까지는 성공했다.

```text
✓ Compiled successfully in 3.8s
  Running TypeScript ...
tests/qr.spec.ts(2,18): error TS2307: Cannot find module 'jsqr' or its corresponding type declarations.
Failed to type check.
```

같은 커밋에서 설치 명령만 `npm ci --include=dev`로 바꾸면 빌드가 끝까지 갔다.

## 그럼 바로 아래 줄의 sharp는?

`tests/qr.spec.ts`의 2행과 3행이다. 둘 다 개발 의존성인데 왜 하나만 빠졌을까?

```ts
import jsQR from "jsqr";
import sharp from "sharp";
```

[npm의 `--omit=dev` 옵션](https://docs.npmjs.com/cli/v11/commands/npm-ci/#omit)을 주면 개발용으로만 필요한 패키지는 잠금 파일에 남아 있어도 디스크에 설치되지 않는다. 여기서 **개발용으로만**이 중요했다.

`npm ls sharp --omit=dev`를 실행하니 `next@16.5.3` 아래에 `sharp@0.35.6`이 있었다. Next.js의 선택적 의존성으로도 설치된 것이다. 잠금 파일에서 `jsqr`에는 `"dev": true`가 붙어 있었고 `node_modules/jsqr`는 없었다.

## 배포할 때 Playwright를 실행한 적이 없는데

빌드 스크립트에는 `next build --webpack` 한 줄만 있다. 그런데 왜 테스트 파일의 2행까지 읽었을까? [TypeScript의 `--explainFiles`](https://www.typescriptlang.org/tsconfig/explainFiles.html)로 확인했다.

```sh
npx tsc --noEmit --explainFiles
```

```text
tests/qr.spec.ts
  Matched by include pattern '**/*.ts' in 'tsconfig.json'
```

`**/*.ts`가 테스트까지 포함했고, `exclude`에는 `node_modules`만 있었다. **테스트를 실행하지 않아도 Next.js 빌드 중 TypeScript가 테스트 파일의 import까지 해석해야 했다.** 그때 필요한 판독기를 설치 단계에서 빼 버렸다.

## jsqr만 옮긴 이유

[수정 커밋 `013fbc1`](https://github.com/jettySon/comparebysize/commit/013fbc1bd810a0fa3bf8129ce9b00759ed70c0d0)의 `package.json`에서 다른 패키지를 생략하면 이렇다.

```diff
- "devDependencies": { "jsqr": "^1.4.0" }
+ "dependencies": { "jsqr": "^1.4.0" }
```

`package-lock.json`에서도 의존성 분류가 바뀌고 `node_modules/jsqr`의 `"dev": true`가 사라졌다. 설치 버전은 1.4.0 그대로다. 배포 때 패키지 하나를 더 설치하는 대신 기존 타입 검사 범위를 유지했다. ESLint와 `tsx`는 개발 의존성으로 남겼다.

테스트 도구가 더 늘면 [Next.js의 `typescript.tsconfigPath`](https://nextjs.org/docs/app/api-reference/config/typescript#custom-tsconfig-path)에 빌드용 `tsconfig.build.json`을 지정하는 방법도 있다. 앱 빌드에서 테스트를 제외하면 판독기를 개발 의존성으로 돌릴 수 있다. 대신 CI에서 개발 의존성을 설치하고 전체 프로젝트에 `tsc --noEmit`을 따로 돌려야 검사 공백이 생기지 않는다.

## 다음 배포 전에 확인할 것

- 빈 폴더에서 배포와 같은 설치 명령부터 실행했는가?
- 새 패키지가 어떤 경로로 설치됐는지 `npm ls`로 확인했는가?
- 예상 밖의 파일에서 오류가 나면 `--explainFiles`로 포함 이유를 확인했는가?
- 빌드에서 뺀 테스트도 CI에서 타입 검사를 받는가?

“앱에서 쓰나?”까지만 생각했다. “이 패키지를 쓰는 테스트를 배포 빌드도 읽나?”까지 물었어야 했다. 앞으로는 로컬 빌드 기록에 설치 명령도 함께 남기려고 한다.

## 확인한 것과 남은 것

| 확인한 조건 | 결과 |
| --- | --- |
| 수정 전 · 개발 의존성 포함 | 로컬 빌드 성공 |
| 수정 전 · `npm ci --omit=dev` | 로컬에서 TS2307 재현 |
| 수정 후 · `npm ci --omit=dev` | 로컬 배포용 빌드 성공 |
| 수정 후 · 해당 빌드로 띄운 서버 | QR 브라우저 테스트 5건 통과 |

이번에 다시 실행한 브라우저 테스트는 기존 78건 중 QR 관련 5건이다.

**미검증 사항**

수정 커밋의 Vercel 배포가 Ready 상태였는지는 기록에 없다. iPhone 13은 Playwright의 WebKit 기기 설정이다. 실제 스마트폰 카메라로 모니터의 QR을 읽는 검증은 남아 있다.
