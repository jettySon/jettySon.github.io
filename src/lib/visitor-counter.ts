const visitorKey = 'hyerim.visitor'

function getOrCreateVisitorId() {
  try {
    const existing = localStorage.getItem(visitorKey)
    if (existing) return existing

    const id = crypto.randomUUID()
    localStorage.setItem(visitorKey, id)
    return id
  } catch {
    return undefined
  }
}

export async function fetchCounts(endpoint: string, { record = true } = {}) {
  let id: string | undefined
  if (record) {
    id = navigator.locks
      ? await navigator.locks.request(visitorKey, getOrCreateVisitorId).catch(getOrCreateVisitorId)
      : getOrCreateVisitorId()
  }
  const response = await fetch(endpoint, id ? { method: 'POST', body: id } : { method: 'GET' })
  if (!response.ok) throw new Error('방문자 집계 API 응답 오류')
  return response.json()
}
