import { getCollection, type CollectionEntry } from 'astro:content'
export type Post = CollectionEntry<'posts'>
export async function getPosts() {
  const items = await getCollection('posts', ({ data }) => !data.draft)
  return items.sort((a, b) => b.data.date.getTime() - a.data.date.getTime())
}
export const url = (path = '') => import.meta.env.BASE_URL + path
export const postUrl = (post: Post) => url('posts/' + post.id + '/')
export const coverUrl = (post: Post) => url('images/' + post.data.cover + '.webp')
