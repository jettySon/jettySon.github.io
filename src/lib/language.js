// Run in the head before the first paint. An explicit /en/ URL always opens in English.
;(async () => {
  const { english, counter } = document.currentScript.dataset
  const key = 'shur.language'
  const query = new URLSearchParams(location.search)
  const choiceKey = 'shur.explicitLanguage'
  const hintKey = 'shur.languageHint'
  const root = document.documentElement
  document.addEventListener('DOMContentLoaded', () => {
    const link = document.querySelector('a.language')
    if (!link) return
    query.delete('lang')
    link.search = query.toString()
    link.addEventListener('click', () => {
      try { sessionStorage.setItem(choiceKey, link.hreflang) } catch {}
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
  // Only an explicit choice may navigate away from a Korean URL.
  let choice
  try { choice = localStorage.getItem(key) } catch {}
  try { choice ||= sessionStorage.getItem(choiceKey) } catch {}
  if (choice === 'en') return location.replace(english + location.search)
  if (choice === 'ko') return

  let language
  try { language = sessionStorage.getItem(hintKey) } catch {}
  if (!language && counter) {
    try {
      const response = await fetch(new URL('/language', counter), {
        credentials: 'omit', signal: AbortSignal.timeout(900)
      })
      if (response.ok) language = (await response.json()).language
    } catch {
      // Fall back to the browser preference without hiding the article.
    }
  }
  if (language !== 'ko' && language !== 'en') {
    language = !navigator.language || /^ko(-|$)/i.test(navigator.language) ? 'ko' : 'en'
  }
  try { sessionStorage.setItem(hintKey, language) } catch {}
  if (language === 'en') root.dataset.suggestEnglish = ''
})()
