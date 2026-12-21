// Run in the head before the first paint. An explicit /en/ URL always opens in English.
;(async () => {
  const { english, counter } = document.currentScript.dataset
  const key = 'shur.language'
  const query = new URLSearchParams(location.search)
  let switching = false
  document.addEventListener('DOMContentLoaded', () => {
    const link = document.querySelector('a.language')
    if (!link) return
    query.delete('lang')
    link.search = query.toString()
    link.addEventListener('click', () => {
      switching = true
      try { sessionStorage.setItem(key, link.hreflang) } catch {}
      try { localStorage.setItem(key, link.hreflang) }
      catch {
        if (link.hreflang === 'ko') {
          query.set('lang', 'ko')
          link.search = query.toString()
        }
      }
    })
  })

  if (!english || query.get('lang') === 'ko' || location.hash) return
  let language
  try { language = localStorage.getItem(key) } catch {}
  try { language ||= sessionStorage.getItem(key) } catch {}
  if (!language && counter) {
    const root = document.documentElement
    root.style.visibility = 'hidden'
    try {
      const response = await fetch(new URL('/language', counter), {
        credentials: 'omit', signal: AbortSignal.timeout(900)
      })
      if (response.ok) language = (await response.json()).language
    } catch {
      // The counter can be offline or running a version without /language.
    } finally {
      root.style.visibility = ''
    }
  }
  if (language !== 'ko' && language !== 'en') {
    language = !navigator.language || /^ko(-|$)/i.test(navigator.language) ? 'ko' : 'en'
  }
  if (switching) return
  try { sessionStorage.setItem(key, language) } catch {}
  if (language === 'en') location.replace(english + location.search)
})()
