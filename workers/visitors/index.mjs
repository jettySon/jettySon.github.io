import { DurableObject } from 'cloudflare:workers'

const koreanDate = new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Seoul', dateStyle: 'short' })
const browserId = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/

export class VisitorCounter extends DurableObject {
  constructor(ctx, env) {
    super(ctx, env)
    this.sql = ctx.storage.sql
    this.sql.exec(`CREATE TABLE IF NOT EXISTS visitors (
      id TEXT PRIMARY KEY NOT NULL, last_day TEXT NOT NULL
    )`)
    this.sql.exec(`CREATE TABLE IF NOT EXISTS counts (
      period TEXT PRIMARY KEY NOT NULL, value INTEGER NOT NULL
    )`)
  }

  recordVisit(id, today) {
    this.ctx.storage.transactionSync(() => {
      const visit = this.sql.exec('SELECT last_day FROM visitors WHERE id = ?', id).toArray()[0]
      if (visit?.last_day === today) return

      this.sql.exec(`INSERT INTO visitors (id, last_day) VALUES (?, ?)
        ON CONFLICT (id) DO UPDATE SET last_day = excluded.last_day`, id, today)
      if (today) this.increment(today)
      if (!visit) this.increment('total')
    })
  }

  increment(period) {
    this.sql.exec(`INSERT INTO counts (period, value) VALUES (?, 1)
      ON CONFLICT (period) DO UPDATE SET value = value + 1`, period)
  }

  dailySummary() {
    const now = Date.now()
    return [0, 1, 2].map(offset => {
      const date = koreanDate.format(new Date(now - offset * 86400000))
      const { count } = this.sql.exec(
        'SELECT COALESCE((SELECT value FROM counts WHERE period = ?), 0) AS count', date
      ).one()
      return { date, count }
    })
  }

  getCounts(id, byDay = true) {
    const today = byDay ? koreanDate.format(new Date()) : ''
    if (id) this.recordVisit(id, today)
    return this.sql.exec(`SELECT
      COALESCE((SELECT value FROM counts WHERE period = ?), 0) AS today,
      COALESCE((SELECT value FROM counts WHERE period = 'total'), 0) AS total`, today).one()
  }
}

export default {
  async fetch(request, env) {
    const path = new URL(request.url).pathname
    const post = /^\/views\/([^/]{1,1024})$/.exec(path)
    if (path !== '/visits' && path !== '/language' && !post) return new Response(null, { status: 404 })
    if (request.headers.get('Origin') !== env.BLOG_ORIGIN) return new Response(null, { status: 403 })

    const headers = { 'Access-Control-Allow-Origin': env.BLOG_ORIGIN, 'Cache-Control': 'no-store', Vary: 'Origin' }
    if (path === '/language') {
      if (request.method !== 'GET') return new Response(null, { status: 405, headers: { ...headers, Allow: 'GET' } })
      const country = request.cf?.country
      const known = /^[A-Z]{2}$/.test(country) && country !== 'XX'
      return Response.json({ language: known ? (country === 'KR' ? 'ko' : 'en') : null }, { headers })
    }
    if (request.method !== 'GET' && request.method !== 'POST') {
      return new Response(null, { status: 405, headers: { ...headers, Allow: 'GET, POST' } })
    }

    const id = request.method === 'POST' ? await request.text() : null
    if (id !== null && !browserId.test(id)) return new Response(null, { status: 400, headers })

    const counter = env.VISITS.getByName(post ? `post:${post[1]}` : 'blog')
    if (!post && request.method === 'GET' && request.headers.has('Authorization')) {
      const input = new TextEncoder().encode(request.headers.get('Authorization'))
      const digest = await crypto.subtle.digest('SHA-256', input)
      const hex = Array.from(new Uint8Array(digest), byte => byte.toString(16).padStart(2, '0')).join('')
      if (hex !== '8f8f5360da78aaf2ef11c895301a6aaebf5c3453df7a1124a026138f1bf989d2') return new Response(null, { status: 403 })
      const days = await counter.dailySummary()
      const { total } = await counter.getCounts(null)
      return Response.json({ days, total }, { headers })
    }
    const counts = await counter.getCounts(id, !post)
    return Response.json(post ? { views: counts.total } : counts, { headers })
  }
}
