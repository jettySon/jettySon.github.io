export const languagePaths = () => [
  { params: { lang: undefined } },
  { params: { lang: 'en' } }
]

export const url = (path = '') => import.meta.env.BASE_URL + path

export function locale(lang?: string) {
  const en = lang === 'en'
  const t = (korean: string, english: string) => en ? english : korean
  const page = (path = '') => url((en ? 'en/' : '') + path)
  return { en, t, page }
}

export const categories = {
  '전체': 'All', '개발 경험': 'Dev', '인터랙션': 'Interaction', '프로젝트': 'Projects', '회고': 'Notes'
} as const
