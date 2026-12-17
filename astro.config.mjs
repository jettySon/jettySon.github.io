import { defineConfig } from 'astro/config'
import mdx from '@astrojs/mdx'
import react from '@astrojs/react'
import { pagesConfig } from './src/lib/pages.mjs'

export default defineConfig({
  ...pagesConfig(process.env.GITHUB_REPOSITORY),
  output: 'static',
  trailingSlash: 'always',
  integrations: [mdx(), react()],
  devToolbar: { enabled: false }
})
