import { readdir, readFile, writeFile, mkdir } from 'node:fs/promises'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { parse, serialize } from 'parse5'
import sharp from 'sharp'

const xml = text => text.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')
const attr = (node, name) => node.attrs?.find(a => a.name === name)?.value
function* walk(node) {
  yield node
  for (const child of node.childNodes ?? []) yield* walk(child)
}

// Collect only rendered, indexable pages. MDX and Markdown share the same feed.
function feedBody(body, canonical) {
  for (const node of walk(body)) {
    if (node.childNodes) node.childNodes = node.childNodes.filter(child =>
      !['style','script','button','input','iframe','template','noscript'].includes(child.tagName))
    if (!node.attrs) continue
    node.attrs = node.attrs.filter(a => ['href','src','alt','title','colspan','rowspan'].includes(a.name))
    for (const a of node.attrs) {
      if (['href','src'].includes(a.name)) a.value = new URL(a.value, canonical).href
    }
  }
  return xml(serialize(body))
}

export default function searchFiles() {
  return {
    name: 'shur-search-files',
    hooks: {
      'astro:build:done': async ({ dir }) => {
        const root = fileURLToPath(dir)
        let base
        const locations = [], articles = [], covers = new Set()
        for (const file of await readdir(root, { recursive: true })) {
          if (!file.endsWith('index.html')) continue
          const document = parse(await readFile(join(root, file), 'utf8'))
          const nodes = [...walk(document)]
          const meta = key => attr(nodes.find(n => attr(n,'name') === key) ?? {}, 'content')
          const canonical = attr(nodes.find(n => attr(n,'rel') === 'canonical') ?? {}, 'href')
          if (!canonical || meta('robots')?.includes('noindex')) continue
          locations.push(canonical)
          if (file === 'index.html') base = new URL(canonical)
          const image = nodes.find(n => attr(n,'property') === 'og:image')
          if (image) covers.add(new URL(attr(image,'content')).pathname.split('/').pop().replace(/\.jpg$/, ''))
          const body = nodes.find(n => attr(n,'data-feed-body') !== undefined)
          // Preserve column names when narrow layouts stack the cells.
          if (body) {
            const tables = [...walk(body)].filter(n => n.tagName === 'table')
            for (const table of tables) {
              const labels = [...walk(table)].filter(n => n.tagName === 'th')
                .map(th => [...walk(th)].map(n => n.value ?? '').join('').trim())
              for (const row of walk(table)) {
                if (row.tagName !== 'tr') continue
                const cells = row.childNodes.filter(n => n.tagName === 'td')
                if (cells.length !== labels.length) continue
                cells.forEach((cell,i) => cell.attrs.push({ name:'data-label', value:labels[i] }))
              }
            }
            if (tables.length) await writeFile(join(root,file), serialize(document))
          }
          if (!body) continue
          const schema = nodes.find(n => attr(n,'type') === 'application/ld+json')
          const data = JSON.parse(schema.childNodes[0].value)
          articles.push({ data, canonical, body })
        }
        if (!base) throw Error('Missing homepage canonical')
        locations.sort()
        const maps = ['sitemap.xml', 'sitemap.txt'].map(file => 'Sitemap: '+new URL(file,base).href)
        await writeFile(join(root,'robots.txt'), ['User-agent: *','Allow: /','',...maps,''].join('\n'))
        await writeFile(join(root,'sitemap.txt'), locations.join('\n')+'\n')
        await writeFile(join(root,'sitemap.xml'), '<?xml version="1.0" encoding="UTF-8"?>\n'+
          '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'+
          locations.map(link => '<url><loc>'+xml(link)+'</loc></url>').join('\n')+'\n</urlset>')
        articles.sort((a,b) => Date.parse(b.data.datePublished)-Date.parse(a.data.datePublished) ||
          (b.data.position ?? 0)-(a.data.position ?? 0))
        for (const [language, path, title, description] of [
          ['ko-KR', '', 'SHUR 슈르 기술 블로그', '직접 만든 서비스의 개발 과정과 시행착오를 기록합니다.'],
          ['en', 'en/', 'SHUR’s development blog', 'Lessons from building and using my own apps.']
        ]) {
          const home = new URL(path, base)
          const feed = new URL('rss.xml', home).href
          const items = articles.filter(({data}) => data.inLanguage === language).slice(0,20).map(({data, canonical, body}) =>
            '<item><title>'+xml(data.headline)+'</title><link>'+xml(canonical)+'</link><guid>'+xml(canonical)+'</guid>'+
            '<pubDate>'+new Date(data.datePublished).toUTCString()+'</pubDate>'+
            '<description>'+feedBody(body, canonical)+'</description></item>')
          await writeFile(join(root,path,'rss.xml'), '<?xml version="1.0" encoding="UTF-8"?>\n'+
            '<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom"><channel>'+
            '<title>'+xml(title)+'</title><link>'+xml(home.href)+'</link><language>'+language.split('-')[0]+'</language>'+
            '<description>'+xml(description)+'</description>'+
            '<atom:link href="'+xml(feed)+'" rel="self" type="application/rss+xml"/>'+items.join('\n')+'</channel></rss>')
        }
        await mkdir(join(root,'share'), {recursive:true})
        for (const cover of covers) {
          if (!/^[a-z0-9-]+$/.test(cover)) throw Error('Invalid cover '+cover)
          await sharp(join(root,'images',cover+'.webp')).resize(1200,630,{fit:'contain',background:'#f6f3ff'})
            .flatten({background:'#f6f3ff'}).jpeg({quality:90}).toFile(join(root,'share',cover+'.jpg'))
        }
      }
    }
  }
}
