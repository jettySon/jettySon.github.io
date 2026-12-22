import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { registerHooks } from 'node:module'
import { runInNewContext } from 'node:vm'

// The language route must work without touching the visitor database.
const hooks = registerHooks({
  resolve(specifier, context, next) {
    return specifier === 'cloudflare:workers'
      ? { url: 'data:text/javascript,export class DurableObject {}', shortCircuit: true }
      : next(specifier, context)
  }
})
const { default: worker } = await import('../workers/visitors/index.mjs')
hooks.deregister()

const origin = 'https://blog.example'
const counter = 'https://worker.example/visits'
function request(country, { method = 'GET', from = origin } = {}) {
  const req = new Request(new URL('/language', counter), { method, headers: { Origin: from } })
  req.cf = { country }
  return worker.fetch(req, { BLOG_ORIGIN: origin })
}

test('The country endpoint returns only a language, with no shared cache', async () => {
  for (const [country, language] of [['KR','ko'], ['US','en'], ['JP','en'], ['XX',null], ['T1',null], [null,null]]) {
    const response = await request(country)
    assert.deepEqual(await response.json(), { language })
    assert.equal(response.headers.get('Cache-Control'), 'no-store')
    assert.equal(response.headers.get('Access-Control-Allow-Origin'), origin)
  }
  assert.equal((await request('KR', { method: 'POST' })).status, 405)
  assert.equal((await request('KR', { from: 'https://other.example' })).status, 403)
})

const script = readFileSync('src/lib/language.js', 'utf8')
const english = '/blog/en/posts/example/'
async function visit({ saved, session, hint, country, language = 'en-US', dataset = { english, counter }, search = '', hash = '' } = {}) {
  const calls = []
  const root = { dataset: {}, style: {} }
  let redirect
  await runInNewContext(script, {
    URL, URLSearchParams, AbortSignal,
    document: { currentScript: { dataset }, documentElement: root, addEventListener() {} },
    localStorage: { getItem: () => saved },
    sessionStorage: {
      getItem: key => key === 'shur.explicitLanguage' ? session : hint,
      setItem(key, value) { if (key === 'shur.languageHint') hint = value }
    },
    navigator: { language },
    location: { search, hash, replace: value => { redirect = value } },
    fetch(url) {
      calls.push(url.href)
      if (country === 'offline') throw Error('Offline')
      return request(country)
    }
  })
  assert.ok(!root.style.visibility)
  return { redirect, suggested: 'suggestEnglish' in root.dataset, calls }
}

test('Fresh visits keep the requested page regardless of the country or browser language', async () => {
  for (const country of ['US', 'JP', 'XX', 'offline']) {
    const result = await visit({ country })
    assert.deepEqual(result, { redirect: undefined, suggested: true, calls: ['https://worker.example/language'] })
  }
  assert.deepEqual(await visit({hint:'en'}), {redirect:undefined, suggested:true, calls:[]})
  assert.equal((await visit({ country: 'KR' })).suggested, false)
})

test('Only explicit English choices redirect, preserving the search query', async () => {
  assert.deepEqual(await visit({ saved: 'ko', session: 'en' }), { redirect: undefined, suggested: false, calls: [] })
  assert.equal((await visit({ saved: 'en', search: '?search=Java' })).redirect, english + '?search=Java')
  assert.equal((await visit({ session: 'en' })).redirect, english)
  assert.equal((await visit({ saved: 'en', dataset: { counter } })).redirect, undefined)
  assert.equal((await visit({ saved: 'en', search: '?lang=ko' })).redirect, undefined)
  assert.equal((await visit({ saved: 'en', hash: '#section' })).redirect, undefined)
})

test('Without a country lookup the browser locale only changes the suggestion', async () => {
  for (const language of ['ko-KR','fr-FR','en-US']) {
    const result = await visit({language, dataset: {english}})
    assert.equal(result.redirect, undefined)
    assert.equal(result.suggested, language !== 'ko-KR')
  }
})
