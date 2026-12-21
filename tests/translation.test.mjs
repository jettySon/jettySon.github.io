import assert from 'node:assert/strict'
import { test } from 'node:test'
import { mkdtemp, mkdir, readFile, readdir, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { parse } from 'yaml'
import { mdxToMdast } from 'satteri'
import { generateEnglish } from '../scripts/translate-posts.mjs'

const header = `---
title: 새 글
summary: 설명
seoTitle: 검색 제목
tags: [React, 망각곡선]
series: {name: 리모리, part: 5}
---
`
async function setup(t) {
  const dir = await mkdtemp(join(tmpdir(), 'shur-posts-'))
  t.after(() => rm(dir, { recursive: true, force: true }))
  await mkdir(join(dir, 'posts'))
  await mkdir(join(dir, 'en'))
  return dir
}

test('Only missing, published English posts are generated, even with a different extension', async t => {
  const dir = await setup(t)
  await writeFile(join(dir, 'posts/draft.md'), header.replace('title:', 'draft: true\ntitle:') + '비공개')
  await writeFile(join(dir, 'posts/existing.mdx'), header)
  await writeFile(join(dir, 'en/existing.md'), 'Handwritten')
  assert.deepEqual(await generateEnglish(dir, () => assert.fail('unexpected model call')), [])
  assert.equal(await readFile(join(dir, 'en/existing.md'), 'utf8'), 'Handwritten')
  assert.deepEqual(await readdir(join(dir, 'en')), ['existing.md'])
})

test('MDX keeps imports, code, components, tables, URLs and translated section links', async t => {
  const dir = await setup(t)
  const body = `
import Demo from '../../components/Demo.astro'

[목차](#설치-방법)

## 설치 방법

설명은 [사이트](https://example.org/?x=1)에서 확인합니다.

<Demo label="한글" />

| 항목 | 예시 |
| --- | --- |
| 예시 | \`한국어\` |

\`\`\`js
const text = '한국어'
\`\`\`
`
  await writeFile(join(dir, 'posts/new.mdx'), header + body)
  const words = { '새 글': 'New post', '설명': 'Summary', '검색 제목': 'SEO title',
    '설치 방법': 'Installation', '목차': 'Contents', '사이트': 'website',
    '설명은 731에서 확인합니다.': 'See the 731 for details.', '항목': 'Item', '예시': 'Example' }
  assert.deepEqual(await generateEnglish(dir, text => words[text] ?? assert.fail(text)), ['new.mdx'])
  const output = await readFile(join(dir, 'en/new.mdx'), 'utf8')
  const tree = mdxToMdast(output)
  assert.deepEqual(parse(tree.children[0].value), {
    title: 'New post', summary: 'Summary', seoTitle: 'SEO title', seriesName: 'Remory',
    tags: ['React', 'Forgetting curve'], machineTranslated: true
  })
  assert.ok(output.includes("import Demo from '../../components/Demo.astro'"))
  assert.ok(output.includes('[Contents](#installation)'))
  assert.ok(output.includes('See the [website](https://example.org/?x=1) for details.'))
  assert.ok(output.includes('<Demo label="한글" />'))
  assert.ok(output.includes('| Example | `한국어` |'))
  assert.ok(output.includes("const text = '한국어'"))
  assert.deepEqual(await generateEnglish(dir, () => assert.fail()), [])
})

test('A lost placeholder cannot delete technical terms, and model text cannot add MDX expressions', async t => {
  const dir = await setup(t)
  await writeFile(join(dir, 'posts/new.mdx'), header + '\nReact와 TypeScript를 씁니다.\n\n본문입니다.')
  await generateEnglish(dir, text => text === '본문입니다.' ? '{danger()} <Example />' : 'Translation')
  const output = await readFile(join(dir, 'en/new.mdx'), 'utf8')
  assert.match(output, /React.*TypeScript/)
  assert.doesNotMatch(output, /\{danger|<Example/)
  assert.equal(mdxToMdast(output).children.at(-1).children[0].type, 'text')
})

test('A failure leaves no partially translated file', async t => {
  const dir = await setup(t)
  await writeFile(join(dir, 'posts/new.md'), header + '\n본문')
  await assert.rejects(generateEnglish(dir, () => { throw Error('Offline') }), /Offline/)
  assert.deepEqual(await readdir(join(dir, 'en')), [])
})
