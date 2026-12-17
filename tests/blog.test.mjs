import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync, readdirSync, existsSync} from 'node:fs'
import {pagesConfig} from '../src/lib/pages.mjs'
import {matches} from '../src/lib/filter.mjs'

test('Local preview uses root',()=>assert.deepEqual(pagesConfig(),{base:'/'}))
test('Account page uses root',()=>assert.deepEqual(pagesConfig('Son/Son.github.io'),{site:'https://son.github.io',base:'/'}))
test('Project keeps case in the path',()=>assert.deepEqual(pagesConfig('Son/Dev-Blog'),{site:'https://son.github.io',base:'/Dev-Blog/'}))
test('Search and category work together',()=>{
  assert.ok(matches('개발 경험','전체','PMS 객실 예약','예약  pms'))
  assert.ok(matches('회고','회고','실패한 테스트','테스트'.normalize('NFD')))
  assert.ok(!matches('개발 경험','회고','PMS 객실 예약','예약'))
  assert.ok(!matches('회고','전체','테스트','테스트 실패'))
})
test('Local post data and images',()=>{
  const dir='src/content/posts/'
  const files=readdirSync(dir).filter(file=>/\.mdx?$/.test(file))
  assert.ok(files.length)
  for(const file of files){
    const md=readFileSync(dir+file,'utf8')
    assert.ok(md.startsWith('---'))
    const frontmatter=md.split('---')[1]
    for(const key of ['title','summary','category','date','cover'])assert.match(frontmatter,new RegExp('^'+key+': .+','m'))
    const cover=frontmatter.match(/^cover:\s*["']?([a-z0-9-]+)/m)[1]
    assert.ok(existsSync('public/images/'+cover+'.webp'),cover)
  }
})
