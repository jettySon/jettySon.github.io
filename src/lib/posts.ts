import { getCollection, type CollectionEntry } from 'astro:content'
import { categories, url } from './i18n'

type Original = CollectionEntry<'posts'>
export type Post = {
  id: string
  entry: Original | CollectionEntry<'english'>
  data: Original['data']
  body?: string
  hasEnglish: boolean
}

export async function getPosts(en = false): Promise<Post[]> {
  const originals = await getCollection('posts', ({ data }) => !data.draft)
  const translations = new Map((await getCollection('english')).map(item => [item.id, item]))
  const items: Post[] = []
  for (const original of originals) {
    const { id, data } = original
    const translation = translations.get(id)
    if (en && !translation) continue
    const entry = en && translation ? translation : original
    const series = data.series && en && translation
      ? { ...data.series, name: translation.data.seriesName ?? data.series.name }
      : data.series
    items.push({
      id, entry, body: entry.body, hasEnglish: !!translation,
      data: { ...data, title: entry.data.title, summary: entry.data.summary,
        tags: entry.data.tags, seoTitle: entry.data.seoTitle, series }
    })
  }
  // 함께 발행한 연재글은 최신 회차부터 표시한다.
  return items.sort((a, b) =>
    b.data.date.getTime() - a.data.date.getTime() ||
    (b.data.series?.part ?? 0) - (a.data.series?.part ?? 0) ||
    a.id.localeCompare(b.id)
  )
}
export const postUrl = (post: Post) => url((post.entry.collection === 'english' ? 'en/' : '') + 'posts/' + post.id + '/')
export const categoryName = (post: Post) => post.entry.collection === 'english' ? categories[post.data.category] : post.data.category
export const coverUrl = (post: Post) => url('images/' + post.data.cover + '.webp')

const coverDescriptions: Record<string, [string, string]> = {
  'archive-preview': ['손 위에 초승달 타로 카드가 떠 있는 별도서관 오늘의 운세 화면', 'The daily reading screen in My Star Archive, with a crescent moon tarot card floating above a hand'],
  'star-archive-harness': ['별자리 지도 위에 놓인 새싹 돋은 지팡이 카드 한 장과 체크 표시 세 개', 'A single tarot card depicting a sprouting wand beside three check marks on a star chart'],
  'google-adk-2': ['코드와 데이터베이스 등 세 가지 도구에 연결된 Google ADK 2.0 로봇', 'A Google ADK 2.0 robot connected to three tools, including code and a database'],
  'pickle-muse-dot': ['ChatGPT 로고와 Dot 글자 옆에 세 가지 할 일을 완료한 스마트폰 화면', 'ChatGPT Dot beside a phone showing three completed tasks'],
  'remory-decks': ['리모리의 여행 영어 카드 12장과 JLPT N3 카드 8장이 담긴 덱 목록', 'Remory decks with 12 travel English cards and 8 JLPT N3 cards'],
  'remory-finish': ['복습을 마치고 날개를 펼친 리모리의 하얀 새', 'Remory’s white bird spreading its wings after a review'],
  'remory-review': ['복습한 카드의 기억 정도를 다시, 어려움, 보통, 쉬움 중에서 고르는 화면', 'A flashcard review with four ratings: Again, Hard, Good and Easy'],
  remory: ['오늘의 복습 시작 버튼과 최근 7일 학습 기록이 있는 리모리 홈', 'Remory home screen with a review button and seven days of study history'],
  worlds: ['지구 주위를 도는 INTJ, ESTP, ESFP, ISTJ 성격 유형 아이콘', 'INTJ, ESTP, ESFP and ISTJ personality icons orbiting Earth']
}

export function coverAlt(post: Post): string {
  const en = post.entry.collection === 'english'
  return coverDescriptions[post.data.cover]?.[en ? 1 : 0] ??
    post.data.title + (en ? ' cover image' : ' 대표 이미지')
}

const topics = ['React','TypeScript','JavaScript','Java','Spring Boot','MySQL','Three.js',
  'Android','WebView','Cloudflare Workers','Vite','localStorage','CSS','GitHub Pages','Astro',
  '망각곡선','타로','점성술','MBTI','GPT','트랜잭션','UI','UX','API','SVG','MDX']
export function postTags(post: Post): string[] {
  if (post.data.tags?.length) return [...new Set(post.data.tags)]
  const text = [post.data.title,post.data.summary,post.body].join(' ').toLowerCase()
  const matches = topics.filter(topic => {
    const term = topic.toLowerCase()
    return text.split(term).some((part,i,parts) =>
      i > 0 && !/[a-z0-9]$/.test(parts[i-1]) && !/^[a-z0-9]/.test(part))
  })
  return [...new Set([...(post.data.series ? [post.data.series.name] : []), ...matches,
    ...(matches.length ? [] : [categoryName(post)])])].slice(0,5)
}

export function relatedPosts(post: Post, posts: Post[]) {
  const tags = new Set(postTags(post))
  return posts.filter(p => p.id !== post.id && (!post.data.series || p.data.series?.name !== post.data.series.name))
    .map(p => ({p, score: postTags(p).filter(tag => tags.has(tag)).length}))
    .filter(item => item.score > 0).sort((a,b) => b.score - a.score)
    .slice(0,3).map(item => item.p)
}
