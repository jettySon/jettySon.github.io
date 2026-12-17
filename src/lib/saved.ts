const key = 'hyerim.saved'
export function readSaved(): Set<string> {
  try {return new Set(JSON.parse(localStorage.getItem(key) || '[]'))} catch {return new Set()}
}
export function toggleSaved(id: string) {
  const items = readSaved()
  if(items.has(id)) items.delete(id)
  else items.add(id)
  localStorage.setItem(key,JSON.stringify([...items]))
}
