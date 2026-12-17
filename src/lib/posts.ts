import { getCollection, type CollectionEntry } from 'astro:content'
export type Post = CollectionEntry<'posts'>
export async function getPosts() {
  const items = await getCollection('posts', ({ data }) => !data.draft)
  // 같은 날 공개한 연재글은 1편부터 모아 보여 준다.
  return items.sort((a, b) =>
    b.data.date.getTime() - a.data.date.getTime() ||
    (b.data.series?.name ?? '').localeCompare(a.data.series?.name ?? '', 'ko') ||
    (a.data.series?.part ?? 0) - (b.data.series?.part ?? 0) ||
    a.id.localeCompare(b.id)
  )
}
export const url = (path = '') => import.meta.env.BASE_URL + path
export const postUrl = (post: Post) => url('posts/' + post.id + '/')
export const coverUrl = (post: Post) => url('images/' + post.data.cover + '.webp')
