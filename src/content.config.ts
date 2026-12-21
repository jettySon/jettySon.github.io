import { defineCollection } from 'astro:content'
import { glob } from 'astro/loaders'
import { z } from 'astro/zod'

const text = z.object({
  title: z.string().min(1),
  tags: z.array(z.string().trim().min(1)).optional(),
  seoTitle: z.string().trim().min(1).optional(),
  summary: z.string().min(1)
})

const posts = defineCollection({
  loader: glob({ pattern: '*.{md,mdx}', base: './src/content/posts' }),
  schema: text.extend({
    category: z.enum(['개발 경험', '인터랙션', '프로젝트', '회고']),
    cover: z.string().regex(/^[a-z0-9-]+$/),
    date: z.string().datetime({ offset: true }).transform(value => new Date(value)),
    series: z.object({ name: z.string().min(1), part: z.number().int().positive() }).optional(),
    draft: z.boolean().default(false)
  })
})

const english = defineCollection({
  loader: glob({ pattern: '*.{md,mdx}', base: './src/content/en' }),
  schema: text.extend({
    seriesName: z.string().trim().min(1).optional(),
    machineTranslated: z.boolean().default(false)
  })
})
export const collections = { posts, english }
