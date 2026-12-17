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
