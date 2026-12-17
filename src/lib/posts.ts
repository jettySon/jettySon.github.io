import { getCollection, type CollectionEntry } from 'astro:content'
export type Post = CollectionEntry<'posts'>
export async function getPosts() {
  const items = await getCollection('posts', ({ data }) => !data.draft)
  // 함께 발행한 연재글은 최신 회차부터 표시한다.
  return items.sort((a, b) =>
    b.data.date.getTime() - a.data.date.getTime() ||
    (b.data.series?.part ?? 0) - (a.data.series?.part ?? 0) ||
    a.id.localeCompare(b.id)
  )
}
export const url = (path = '') => import.meta.env.BASE_URL + path
export const postUrl = (post: Post) => url('posts/' + post.id + '/')
export const coverUrl = (post: Post) => url('images/' + post.data.cover + '.webp')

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
    ...(matches.length ? [] : [post.data.category])])].slice(0,5)
}

export function relatedPosts(post: Post, posts: Post[]) {
  const tags = new Set(postTags(post))
  return posts.filter(p => p.id !== post.id && (!post.data.series || p.data.series?.name !== post.data.series.name))
    .map(p => ({p, score: postTags(p).filter(tag => tags.has(tag)).length}))
    .filter(item => item.score > 0).sort((a,b) => b.score - a.score)
    .slice(0,3).map(item => item.p)
}
