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
async function visit({ saved, session, country, language = 'en-US', dataset = { english, counter }, search = '', hash = '' } = {}) {
  const calls = []
  const style = {}
  let redirect
  await runInNewContext(script, {
    URL, URLSearchParams, AbortSignal,
    document: { currentScript: { dataset }, documentElement: { style }, addEventListener() {} },
    localStorage: { getItem: () => saved },
    sessionStorage: { getItem: () => session, setItem: (_, value) => { session = value } },
    navigator: { language },
    location: { search, hash, replace: value => { redirect = value } },
    fetch(url) {
      calls.push(url.href)
      if (country === 'offline') throw Error('Offline')
      return request(country)
    }
  })
  assert.ok(!style.visibility)
  return { redirect, session, calls }
}

test('Country sets the first visit language and the tab reuses it', async () => {
  const result = await visit({ country: 'US', language: 'ko-KR', search: '?search=Java' })
  assert.deepEqual(result, { redirect: english + '?search=Java', session: 'en', calls: ['https://worker.example/language'] })
  assert.equal((await visit({ country: 'KR' })).redirect, undefined)
  assert.deepEqual((await visit({ session: 'ko' })).calls, [])
})

test('Manual choices win, and explicit English URLs and untranslated posts stay put', async () => {
  assert.deepEqual(await visit({ saved: 'ko', session: 'en' }), { redirect: undefined, session: 'ko', calls: [] })
  assert.equal((await visit({ saved: 'en', country: 'KR' })).redirect, english)
  assert.equal((await visit({ saved: 'en', dataset: { counter } })).redirect, undefined)
  assert.equal((await visit({ search: '?lang=ko' })).redirect, undefined)
  assert.equal((await visit({ hash: '#section' })).redirect, undefined)
})

test('Unconfigured, offline and unknown locations use the browser language', async () => {
  assert.equal((await visit({ language: 'ko-KR', country: 'offline' })).session, 'ko')
  assert.equal((await visit({ language: 'fr-FR', country: 'XX' })).redirect, english)
  assert.equal((await visit({ language: 'en', dataset: { english } })).redirect, english)
  assert.equal((await visit({ language: 'ko', dataset: { english } })).redirect, undefined)
})
