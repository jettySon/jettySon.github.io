import { readFileSync, readdirSync, existsSync } from 'node:fs'
import assert from 'node:assert/strict'
import { parse } from 'parse5'
import { pagesConfig } from '../src/lib/pages.mjs'

function checkImages(node, page) {
  if (node.tagName === 'img') {
    const { src, alt } = Object.fromEntries(node.attrs.map(({ name, value }) => [name, value]))
    assert.ok(alt?.trim(), page+' missing image description for '+src)
  }
  for (const child of node.childNodes ?? []) checkImages(child, page)
}

const {base}=pagesConfig(process.env.GITHUB_REPOSITORY)
const pages=readdirSync('dist',{recursive:true}).filter(p=>p.endsWith('.html'))
assert.ok(readFileSync('dist/favicon.ico').length > 0, 'Missing favicon')
for(const route of ['','lab/','saved/','projects/','about/'].flatMap(path=>[path,'en/'+path])) assert.ok(pages.includes(route+'index.html'),route)
assert.ok(pages.some(page=>page.startsWith('posts/')))
for(const page of pages){
  const html=readFileSync('dist/'+page,'utf8')
  checkImages(parse(html), page)
  assert.ok(html.includes('rel="icon" href="'+base+'favicon.ico"'),page)
  assert.ok(html.includes(' · SHUR 슈르</title>'),page)
  assert.match(html,/<a\b[^>]*class="brand"[^>]*>[^]*?SHUR 슈르<small\b/,page)
  for(const [,href] of html.matchAll(/\b(?:href|src)=["']([/.#][^"']*)["']/g)){
    if(href.startsWith('//')) continue
    if(href.startsWith('#')) {
      assert.ok(html.includes('id="'+decodeURIComponent(href.slice(1))+'"'),page+' missing '+href)
      continue
    }
    const path=decodeURIComponent(new URL(href, 'https://example.org'+base+page).pathname)
    assert.ok(path.startsWith(base),page+' has a link outside '+base+' '+path)
    assert.ok(existsSync('dist/'+path.slice(base.length)+(path.endsWith('/')?'index.html':'')),page+' missing '+path)
  }
}
console.log('Checked '+pages.length+' HTML files under '+base)
for(const page of ['index.html','projects/index.html','saved/index.html'].flatMap(path=>[path,'en/'+path])){
  const html=readFileSync('dist/'+page,'utf8')
  const times=Array.from(html.matchAll(/<a class="row"[^>]*>[\s\S]*?<time datetime="([^"]+)"/g),m=>Date.parse(m[1]))
  assert.ok(times.length>0,page)
  assert.deepEqual(times,[...times].sort((a,b)=>b-a),page)
}

const site = pagesConfig(process.env.GITHUB_REPOSITORY).site ?? 'https://jettyson.github.io'
const home = new URL(base,site)
const sitemap = readFileSync('dist/sitemap.xml','utf8')
const links = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map(m=>m[1])
const posts = { ko: [], en: [] }
assert.ok(readFileSync('dist/robots.txt','utf8').includes('Sitemap: '+home+'sitemap.xml'))
assert.ok(readFileSync('dist/robots.txt','utf8').includes('Sitemap: '+home+'sitemap.txt'))
assert.deepEqual(readFileSync('dist/sitemap.txt','utf8').trimEnd().split('\n'), links)
assert.equal(new Set(links).size, links.length)
assert.equal(links.length, pages.length-2)
for(const page of pages){
  const html = readFileSync('dist/'+page,'utf8')
  const canonical = new URL(page.replace(/index\.html$/,''),home).href
  const en = page.startsWith('en/')
  const lang = en ? 'en' : 'ko'
  const route = page.replace(/^en\//,'')
  const path = route.replace(/index\.html$/,'')
  assert.ok(html.includes('<html lang="'+lang+'"'), page)
  assert.ok(html.includes('hreflang="ko" href="'+new URL(path,home).href+'"'),page)
  assert.ok(pages.includes(en ? route : 'en/'+route), 'Missing translation for '+page)
  assert.ok(html.includes('hreflang="en" href="'+new URL('en/'+path,home).href+'"'),page)
  const other = base+(en ? '' : 'en/')+path
  assert.ok(html.includes('class="language" href="'+other+'"'), page)
  assert.equal(html.includes('data-english="'+other+'"'),!en,page)
  assert.ok(html.includes('rel="canonical" href="'+canonical+'"'),page)
  assert.ok(html.includes('property="og:url" content="'+canonical+'"'),page)
  assert.ok(html.includes('name="twitter:card" content="summary_large_image"'),page)
  const image = html.match(/property="og:image" content="([^"]+)"/)?.[1]
  assert.ok(image?.startsWith(home+'share/') && existsSync('dist/'+image.slice(home.href.length)),page)
  assert.equal(links.includes(canonical),route !== 'saved/index.html',page)
  assert.equal(html.includes('content="noindex,follow"'),route === 'saved/index.html',page)
  const data = JSON.parse(html.match(/<script type="application\/ld\+json"[^>]*>(.*?)<\/script>/s)[1])
  assert.equal(data.url,canonical,page)
  if(!route.startsWith('posts/')) continue
  assert.equal(data.inLanguage,en ? 'en' : 'ko-KR',page)
  const cover = html.match(/<img class="cover"[^>]*alt="([^"]+)"/)?.[1]
  assert.ok(cover?.trim(), page+' missing cover description')
  assert.ok(html.includes('property="og:image:alt" content="'+cover+'"'),page)
  assert.ok(html.includes('data-feed-body'),page)
  assert.equal(data['@type'],'BlogPosting')
  const listing = readFileSync('dist/'+(page.startsWith('en/') ? 'en/' : '')+'index.html','utf8')
  assert.ok(listing.includes('href="'+new URL(canonical).pathname+'"'),page+' missing from homepage')
  assert.equal((html.match(/<h1[ >]/g) ?? []).length,1,page+' needs one heading')
  assert.doesNotMatch(html,/<meta name="robots" content="[^"]*noindex/i,page)
  assert.ok(data.headline && data.author.name && data.keywords.length && data.image === image,page)
  assert.ok(Number.isFinite(Date.parse(data.datePublished)),page)
  posts[lang].push(canonical)
}
for (const [lang, urls] of Object.entries(posts)) {
  const prefix = lang === 'en' ? 'en/' : ''
  const routeLinks = (path, group) => {
    const html = readFileSync('dist/'+path+'index.html','utf8')
    const hrefs = []
    function collect(node, inside = false) {
      const attrs = Object.fromEntries((node.attrs ?? []).map(a=>[a.name,a.value]))
      const active = inside || attrs.class?.split(' ').includes(group) || attrs.id === group
      if (active && node.tagName === 'a') {
        assert.ok(!attrs.rel?.includes('nofollow'),path)
        hrefs.push(attrs.href)
      }
      for (const child of node.childNodes ?? []) collect(child,active)
    }
    collect(parse(html))
    return hrefs
  }
  const categories = routeLinks(prefix,'tabs').filter(href=>href!==base+prefix)
  assert.ok(categories.length,lang+' missing category links')
  const ordered = routeLinks(prefix,'list').filter(href=>href.startsWith(base+prefix+'posts/'))
  const listed = categories.flatMap(href=>{
    assert.ok(href.startsWith(base+prefix+'categories/'),href)
    const entries = routeLinks(href.slice(base.length),'list').filter(path=>path.startsWith(base+prefix+'posts/'))
    assert.ok(entries.length,href+' empty category')
    for (const entry of entries) assert.ok(routeLinks(entry.slice(base.length),'crumb').includes(href),entry+' missing category breadcrumb')
    return entries
  })
  assert.deepEqual(listed.sort(),urls.map(url=>new URL(url).pathname).sort(),lang+' category coverage')
  ordered.forEach((href,i)=>{
    const neighbors = [ordered[i-1],ordered[i+1]].filter(Boolean)
    assert.deepEqual(routeLinks(href.slice(base.length),'adjacent'),neighbors,href+' chronological links')
    const related = routeLinks(href.slice(base.length),'related')
    assert.ok(related.every(link=>!neighbors.includes(link)),href+' repeats neighboring posts in related links')
  })
  const rss = readFileSync(lang === 'en' ? 'dist/en/rss.xml' : 'dist/rss.xml','utf8')
  const guids = [...rss.matchAll(/<guid>([^<]+)<\/guid>/g)].map(m=>m[1])
  assert.ok(rss.includes('<language>'+lang+'</language>'))
  assert.equal(new Set(guids).size,Math.min(urls.length,20))
  assert.ok(guids.every(guid=>urls.includes(guid)))
  assert.ok(!rss.includes('&lt;script') && Buffer.byteLength(rss)<10_000_000)
  console.log('Verified '+guids.length+' '+lang+' RSS items')
}
console.log('Verified '+links.length+' sitemap URLs')
