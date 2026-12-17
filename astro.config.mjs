import { defineConfig } from 'astro/config'
import searchFiles from './scripts/search-files.mjs'
import mdx from '@astrojs/mdx'
import react from '@astrojs/react'
import { pagesConfig } from './src/lib/pages.mjs'

export default defineConfig({
  site: 'https://jettyson.github.io',
  ...pagesConfig(process.env.GITHUB_REPOSITORY),
  output: 'static',
  trailingSlash: 'always',
  integrations: [mdx(), react(), searchFiles()],
  devToolbar: { enabled: false }
})
