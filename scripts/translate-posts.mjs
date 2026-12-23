import { mkdir, readFile, readdir, writeFile } from 'node:fs/promises'
import { join, parse } from 'node:path'
import { markdownToMdast, mdxToMdast } from 'satteri'
import { parse as parseYaml, stringify } from 'yaml'
import GithubSlugger from 'github-slugger'

const korean = /[가-힣ㄱ-ㅎㅏ-ㅣ]/
const sentences = new Intl.Segmenter('ko', { granularity: 'sentence' })
const glossary = new Map([
  ['리모리', 'Remory'], ['별도서관', 'My Star Archive'], ['지구가 16개라면', 'What If There Were 16 Earths?'],
  ['암기장', 'flashcard'], ['망각곡선', 'forgetting curve'], ['간격 반복', 'spaced repetition'],
  ['AI 에이전트', 'AI agent'], ['챗봇', 'chatbot'], ['워크플로', 'workflow'], ['함수 호출', 'function calling']
])

const terms = new RegExp([...glossary.keys(), /[A-Za-z][A-Za-z0-9]*(?:[ .+#_-][A-Za-z0-9]+)*/.source, /\d+(?:[.,:]\d+)*/.source].join('|'), 'g')
const particle = /^(?:은|는|이|가|을|를|에서|의|와|과|로|으로|용|에|도)$/

// Keep model output in text nodes, even inside MDX and GFM tables.
const escapeText = text => text.replace(/[\\<>{}\[\]`*_|~&#]/g, char => '&#' + char.charCodeAt(0) + ';')
const offset = node => node.position.start.offset
const end = node => node.position.end.offset
const plain = node => node.children?.map(plain).join('') ?? node.value ?? ''
function* walk(node) {
  yield node
  for (const child of node.children ?? []) yield* walk(child)
}
function replaceRanges(source, edits) {
  let result = '', cursor = 0
  for (const [start, stop, value] of edits.sort((a,b) => a[0] - b[0])) {
    if (start < cursor) throw Error('Overlapping translation ranges')
    result += source.slice(cursor, start) + value
    cursor = stop
  }
  return result + source.slice(cursor)
}

// The model can move terms as the word order changes. Restore each only once.
// If it drops a placeholder, fall back to translating the surrounding prose.
async function translateText(line, infer, escape = escapeText, markup = []) {
  if (!korean.test(line)) return line
  if (glossary.has(line)) {
    const word = glossary.get(line)
    return word[0].toUpperCase() + word.slice(1)
  }
  const slots = new Map()
  let next = 731
  function protect(value) {
    while (line.includes(String(next))) next++
    const id = String(next++)
    slots.set(id, value)
    return id
  }
  const prose = text => text.replace(terms, term => protect(glossary.get(term) ?? term))
  let cursor = 0, masked = ''
  for (const [start, stop, value] of markup) {
    masked += prose(line.slice(cursor, start)) + protect(value)
    cursor = stop
  }
  masked += prose(line.slice(cursor))
  // Adjacent inline nodes and names need separate tokens.
  if (slots.size) {
    const tokens = new RegExp('(' + [...slots.keys()].join('|') + ')(?=\\d)', 'g')
    masked = masked.replace(tokens, '$1 ')
  }
  const output = []
  for (const { segment } of sentences.segment(masked)) {
    // Keep each model input short, including paragraphs with no punctuation.
    for (const chunk of segment.match(/.{1,240}(?:\s+|$)|.{1,240}(?!\d)/gu) ?? []) {
      const input = chunk.trim()
      if (!input) continue
      const ids = input.match(/\d+/g) ?? []
      let result = korean.test(input) ? await infer(input) : input
      // A second pass with letter placeholders helps when the model combines numbers.
      const letters = 'XYZQWUV'
      if (ids.length <= letters.length && ids.some(id => !result.includes(id))) {
        const retry = input.replace(/\d+/g, id => letters[ids.indexOf(id)])
        result = (await infer(retry)).replace(/\b[XYZQWUV]\b/g, value => ids[letters.indexOf(value)] ?? value)
      }
      const found = result.match(/\d+/g) ?? []
      if (ids.length === found.length && ids.every(id => found.filter(value => value === id).length === 1)) {
        output.push(result.split(/(\d+)/).map(part => slots.get(part) ?? escape(part)).join(''))
        continue
      }

      for (const part of input.split(/(\d+)/)) {
        const text = part.trim()
        if (!text || particle.test(text)) continue
        if (slots.has(text)) output.push(slots.get(text))
        else if (korean.test(text)) output.push(escape(await infer(text)))
        else output.push(text)
      }
    }
  }
  return output.join(' ')
}

async function translateBody(source, parseTree, infer) {
  const tree = parseTree(source)
  const edits = []
  const headings = []
  const links = []
  const slugs = new GithubSlugger()
  for (const node of walk(tree)) {
    if (node.type === 'heading') headings.push(slugs.slug(plain(node)))
    if (node.type === 'link' && node.url.startsWith('#')) links.push(node)
  }

  async function render(node) {
    const start = offset(node)
    const raw = source.slice(start, end(node))
    if (node.type === 'text' && korean.test(node.value)) {
      const translated = await translateText(node.value.trim(), infer, escapeText)
      return raw.match(/^\s*/)[0] + translated + raw.match(/\s*$/)[0]
    }
    if (node.type === 'image' && korean.test(node.alt)) {
      const alt = await translateText(node.alt, infer, escapeText)
      return raw.replace(/^!\[.*?\]/s, () => '![' + alt + ']')
    }
    const children = node.children ?? []
    const inner = []
    for (const child of children) {
      inner.push([offset(child) - start, end(child) - start, await render(child)])
    }
    return replaceRanges(raw, inner)
  }

  async function collect(node) {
    const children = node.children ?? []
    if (['paragraph', 'heading', 'tableCell'].includes(node.type) && children.length) {
      const first = offset(children[0])
      const last = end(children.at(-1))
      const line = source.slice(first, last)
      const inline = children.filter(child => child.type !== 'text')
      if (inline.length && !line.includes('\n') && line.length <= 240 &&
          children.some(child => child.type === 'text' && korean.test(child.value)) &&
          inline.every(child => ['link', 'inlineCode', 'strong', 'emphasis', 'delete'].includes(child.type))) {
        const markup = []
        for (const child of inline) markup.push([offset(child) - first, end(child) - first, await render(child)])
        edits.push([first, last, await translateText(line, infer, escapeText, markup)])
        return
      }
    }
    if (node.type === 'text' || node.type === 'image') {
      edits.push([offset(node), end(node), await render(node)])
      return
    }
    for (const child of children) await collect(child)
  }
  await collect(tree)
  const translated = replaceRanges(source, edits)
  const nodes = [...walk(parseTree(translated))]
  if (!links.length) return translated
  slugs.reset()
  const anchors = new Map()
  for (const node of nodes.filter(node => node.type === 'heading')) {
    anchors.set(headings.shift(), slugs.slug(plain(node)))
  }
  const fixes = []
  for (const node of nodes.filter(node => node.type === 'link' && node.url.startsWith('#'))) {
    const slug = anchors.get(decodeURIComponent(node.url.slice(1)))
    const pos = translated.slice(offset(node), end(node)).lastIndexOf('(' + node.url + ')')
    if (slug && pos !== -1) {
      const start = offset(node) + pos + 1
      fixes.push([start, start + node.url.length, '#' + slug])
    }
  }
  return replaceRanges(translated, fixes)
}

export async function generateEnglish(contentDir, infer) {
  const english = join(contentDir, 'en')
  await mkdir(english, { recursive: true })
  const files = async dir => (await readdir(dir)).filter(name => /\.mdx?$/.test(name))
  const existing = new Set((await files(english)).map(file => parse(file).name))
  const created = []
  for (const file of await files(join(contentDir, 'posts'))) {
    const { name, ext } = parse(file)
    if (existing.has(name)) continue
    const source = (await readFile(join(contentDir, 'posts', file), 'utf8')).replaceAll('\r\n', '\n')
    const parseTree = ext === '.mdx' ? mdxToMdast : markdownToMdast
    const header = parseTree(source).children[0]
    if (header?.type !== 'yaml') throw Error('Missing frontmatter in ' + file)
    const data = parseYaml(header.value)
    if (data.draft) continue
    const text = value => translateText(value, infer, value => value)
    const title = async value => {
      const parts = []
      for (const part of value.split(/( [—|] )/)) {
        parts.push(part.endsWith(' 입문') ? 'Getting started with ' + await text(part.slice(0, -3)) : await text(part))
      }
      return parts.join('')
    }
    const meta = { title: await title(data.title), summary: await text(data.summary), machineTranslated: true }
    if (data.seoTitle) meta.seoTitle = await title(data.seoTitle)
    if (data.series) meta.seriesName = await text(data.series.name)
    if (data.tags) {
      meta.tags = []
      for (const tag of data.tags) meta.tags.push(await text(tag))
    }
    const body = await translateBody(source.slice(end(header)).trimStart(), parseTree, infer)
    const output = '---\n' + stringify(meta, { lineWidth: 0 }) + '---\n\n' + body
    await writeFile(join(english, file), output, { flag: 'wx' })
    existing.add(name)
    created.push(file)
  }
  return created
}
