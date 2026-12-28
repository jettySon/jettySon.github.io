---
title: "Why did my Next.js build pass locally but fail on Vercel with TS2307?"
seoTitle: "Next.js TS2307 on Vercel — How npm ci --omit=dev broke type checking"
summary: "A QR decoder I used only in Playwright tests broke my production build. I changed the npm install flags on the same commit and traced the error to a test file Next.js was type-checking."
tags: [Next.js, Vercel, TS2307, TypeScript, npm, Playwright, CompareBySize]
---

I added QR code sharing to [CompareBySize](https://comparebysize.com/). If you’re comparing a 65-inch TV with a 75-inch one on your desktop, you can scan a QR code to open the same comparison on your phone, right down to the view from the sofa.

The next automatic deployment to Vercel failed. When I reproduced the failure locally, the build stopped because it couldn’t find `jsqr`, a library for **reading** QR codes. The phone’s camera does the scanning, so why did I need a decoder to build the site?

## Where did I use a QR decoder?

CompareBySize already let me export saved TV comparisons and dual-monitor layouts to a file. Exporting that file and importing it on my phone felt like a lot of work just to look at one layout.

So I added a QR button to each saved comparison. I put the settings after `#qr=` in the URL and used `qrcode.react` to render the code.

When I gave a 3D desk layout a 60-character Korean name, the QR code became hard to read on small screens. Compressing the settings shortened the URL from 448 characters to 206. I also adjusted the rendering so each square in the QR code was a whole number of CSS pixels wide.

My [Playwright tests](https://github.com/jettySon/comparebysize/blob/b00f5c16b7f56e18fffdbad8b92c05b6b00220d6/tests/qr.spec.ts#L44-L58) take a screenshot of the QR code, extract the raw pixels with `sharp`, and pass them to `jsqr` for decoding. If I’d just opened the URL directly, I would have missed the problem.

Since only the tests imported `jsqr`, I put it in `devDependencies`.

## Same build command, different dependencies

I added QR sharing in commit `b00f5c1` on December 23, 2026. The production build passed locally, along with all 45 unit tests and 78 browser tests.

I’d previously [set a custom install command on Vercel](https://github.com/jettySon/comparebysize/commit/cd9ddf6fe5efb5af7ffa0c61e8ac3106caba59f1) to skip development tools during deployment. I unpacked a copy of that commit in a clean directory and ran the commands from `vercel.json`. For clarity, I’ve omitted the part that unsets two environment variables.

```sh
npm ci --omit=dev
npm run build
```

I repeated the experiment while writing this post. Compilation succeeded. The failure came during type checking.

```text
✓ Compiled successfully in 3.8s
  Running TypeScript ...
tests/qr.spec.ts(2,18): error TS2307: Cannot find module 'jsqr' or its corresponding type declarations.
Failed to type check.
```

On the same commit, changing only the install command to `npm ci --include=dev` was enough for the build to pass.

## Why did the import for sharp work?

Lines 2 and 3 of `tests/qr.spec.ts` import two packages I’d listed in `devDependencies`. Why was only one missing?

```ts
import jsQR from "jsqr";
import sharp from "sharp";
```

With [npm’s `--omit=dev` option](https://docs.npmjs.com/cli/v11/commands/npm-ci/#omit), packages needed **only for development** stay in the lockfile but don’t get installed on disk. The key word here is “only.”

When I ran `npm ls sharp --omit=dev`, I found `sharp@0.35.6` under `next@16.5.3`. Next.js also listed `sharp` as an optional dependency, so npm had installed it on my machine. The lockfile marked `jsqr` with `"dev": true`, and there was no `node_modules/jsqr` directory.

## Why was the build reading a Playwright test?

My build script ran a single command, `next build --webpack`. It never ran Playwright. To see why TypeScript was looking at line 2 of a test file, I used [TypeScript’s `--explainFiles` flag](https://www.typescriptlang.org/tsconfig/explainFiles.html).

```sh
npx tsc --noEmit --explainFiles
```

```text
tests/qr.spec.ts
  Matched by include pattern '**/*.ts' in 'tsconfig.json'
```

The `**/*.ts` pattern in my `tsconfig.json` matched the tests, and `node_modules` was the only entry in `exclude`. **Even though the build never ran the tests, TypeScript still had to resolve their imports when Next.js ran its type check.** By that point, npm had already skipped `jsqr`.

## Why I moved only jsqr

Here’s the relevant change to `package.json` in [commit `013fbc1`](https://github.com/jettySon/comparebysize/commit/013fbc1bd810a0fa3bf8129ce9b00759ed70c0d0), with the other packages omitted.

```diff
- "devDependencies": { "jsqr": "^1.4.0" }
+ "dependencies": { "jsqr": "^1.4.0" }
```

The change also moved `jsqr` to the root package’s `dependencies` in `package-lock.json` and removed `"dev": true` from the `node_modules/jsqr` entry. The installed version stayed at 1.4.0.

Installing one extra package during deployment let me keep type-checking the same set of files. ESLint and `tsx` stayed in `devDependencies`.

If I add more test tools, I could use [the `typescript.tsconfigPath` option in Next.js](https://nextjs.org/docs/app/api-reference/config/typescript#custom-tsconfig-path) to point the build at a separate `tsconfig.build.json`. Excluding tests from that configuration would let me move the decoder back to `devDependencies`. To keep type-checking the tests, I’d need a separate CI step that installs development dependencies and runs `tsc --noEmit` against the full project.

## My checklist for the next deployment

- Did I start in a clean directory and run the same install command Vercel uses?
- Does `npm ls` show which dependency pulled in the new package?
- If TypeScript reports an error in an unexpected file, does `--explainFiles` tell me why it’s included?
- Does CI still type-check any tests I’ve excluded from the app build?

I’d asked myself, “Does the app use this package?” I should have followed up with, “Does the build type-check the tests that use it?” Next time I record a successful local build, I’ll include the install command I ran first.

## What I verified

| Setup | Result |
| --- | --- |
| Before the fix, with development dependencies | Local production build passed |
| Before the fix, with `npm ci --omit=dev` | Reproduced TS2307 locally |
| After the fix, with `npm ci --omit=dev` | Local production build passed |
| Local server running the fixed production build | All 5 QR browser tests passed |

Of the original 78 browser tests, I reran only the five that covered QR sharing.

**What I haven’t verified**

My deployment notes don’t say whether the fixed commit reached the Ready state on Vercel. For the mobile tests, I ran WebKit with Playwright’s iPhone 13 device profile. I still need to try scanning the code on a monitor with a real phone camera.
