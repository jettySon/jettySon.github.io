export function matches(category, selected, text, query) {
  if (selected !== '전체' && category !== selected) return false
  const normalized = text.normalize('NFC').toLowerCase()
  return query.normalize('NFC').trim().toLowerCase().split(/\s+/).every(word => normalized.includes(word))
}
