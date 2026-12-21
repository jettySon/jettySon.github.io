import { readFileSync, readdirSync, existsSync } from 'node:fs'
import assert from 'node:assert/strict'
import { pagesConfig } from '../src/lib/pages.mjs'

const {base}=pagesConfig(process.env.GITHUB_REPOSITORY)
const pages=readdirSync('dist',{recursive:true}).filter(p=>p.endsWith('.html'))
for(const route of ['','lab/','saved/','projects/','about/']) assert.ok(pages.includes(route+'index.html'),route)
assert.ok(pages.some(page=>page.startsWith('posts/')))
for(const page of pages){
  const html=readFileSync('dist/'+page,'utf8')
  assert.ok(html.includes(' · SHUR 슈르</title>'),page)
  assert.match(html,/<a\b[^>]*class="brand"[^>]*>[^]*?SHUR 슈르<small\b/,page)
  for(const [,href] of html.matchAll(/\b(?:href|src)=["'](\/[^"']*)["']/g)){
    if(href.startsWith('//')) continue
    const path=decodeURIComponent(href.split(/[?#]/)[0])
    assert.ok(path.startsWith(base),page+' has a link outside '+base+' '+path)
    assert.ok(existsSync('dist/'+path.slice(base.length)+(path.endsWith('/')?'index.html':'')),page+' missing '+path)
  }
}
console.log('Checked '+pages.length+' HTML files under '+base)
for(const page of ['index.html','projects/index.html','saved/index.html']){
  const html=readFileSync('dist/'+page,'utf8')
  const times=Array.from(html.matchAll(/<a class="row"[^>]*>[\s\S]*?<time datetime="([^"]+)"/g),m=>Date.parse(m[1]))
  assert.ok(times.length>0,page)
  assert.deepEqual(times,[...times].sort((a,b)=>b-a),page)
}

const site = pagesConfig(process.env.GITHUB_REPOSITORY).site ?? 'https://jettyson.github.io'
const home = new URL(base,site)
const sitemap = readFileSync('dist/sitemap.xml','utf8')
const rss = readFileSync('dist/rss.xml','utf8')
const links = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map(m=>m[1])
const posts = []
assert.ok(readFileSync('dist/robots.txt','utf8').includes('Sitemap: '+home+'sitemap.xml'))
assert.equal(links.length, pages.length-1)
for(const page of pages){
  const html = readFileSync('dist/'+page,'utf8')
  const canonical = new URL(page.replace(/index\.html$/,''),home).href
  assert.ok(html.includes('rel="canonical" href="'+canonical+'"'),page)
  assert.ok(html.includes('property="og:url" content="'+canonical+'"'),page)
  assert.ok(html.includes('name="twitter:card" content="summary_large_image"'),page)
  const image = html.match(/property="og:image" content="([^"]+)"/)?.[1]
  assert.ok(image?.startsWith(home+'share/') && existsSync('dist/'+image.slice(home.href.length)),page)
  assert.equal(links.includes(canonical),page !== 'saved/index.html',page)
  assert.equal(html.includes('content="noindex,follow"'),page === 'saved/index.html',page)
  const data = JSON.parse(html.match(/<script type="application\/ld\+json"[^>]*>(.*?)<\/script>/s)[1])
  assert.equal(data.url,canonical,page)
  if(!page.startsWith('posts/')) continue
  assert.equal(data['@type'],'BlogPosting')
  const listing = readFileSync('dist/'+(page.startsWith('en/') ? 'en/' : '')+'index.html','utf8')
  assert.ok(listing.includes('href="'+new URL(canonical).pathname+'"'),page+' missing from homepage')
  assert.equal((html.match(/<h1[ >]/g) ?? []).length,1,page+' needs one heading')
  assert.doesNotMatch(html,/<meta name="robots" content="[^"]*noindex/i,page)
  assert.ok(data.headline && data.author.name && data.keywords.length && data.image === image,page)
  assert.ok(Number.isFinite(Date.parse(data.datePublished)),page)
  posts.push(canonical)
}
const guids = [...rss.matchAll(/<guid>([^<]+)<\/guid>/g)].map(m=>m[1])
assert.equal(new Set(guids).size,Math.min(posts.length,20))
assert.ok(guids.every(guid=>posts.includes(guid)))
assert.ok(!rss.includes('&lt;script') && Buffer.byteLength(rss)<10_000_000)
console.log('Verified '+links.length+' sitemap URLs and '+guids.length+' RSS items')
