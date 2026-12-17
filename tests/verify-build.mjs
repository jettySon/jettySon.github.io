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
