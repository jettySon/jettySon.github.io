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
