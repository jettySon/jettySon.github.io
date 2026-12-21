import { mkdir, readFile, writeFile } from 'node:fs/promises'
import { generateEnglish } from './translate-posts.mjs'

const cacheDir = 'node_modules/.cache/shur-translation'
const file = cacheDir + '/sentences.json'
const cache = new Map(JSON.parse(await readFile(file, 'utf8').catch(error => {
  if (error.code === 'ENOENT') return '[]'
  throw error
})))

let model
async function infer(text) {
  if (cache.has(text)) return cache.get(text)
  if (!model) {
    const { pipeline } = await import('@huggingface/transformers')
    model = await pipeline('translation', 'Xenova/opus-mt-ko-en', {
      revision: 'd9fa1ac6008242100fecb4fff9b0a5917a1be81f',
      dtype: 'q8'
    })
  }
  const [result] = await model(text, { num_beams: 3, max_new_tokens: 384 })
  const value = result.translation_text.replace(/\s+/g, ' ').trim()
  if (!value || !/[a-z0-9]/i.test(value)) throw Error('Empty or invalid English translation')
  cache.set(text, value)
  return value
}

try {
  const created = await generateEnglish('src/content', infer)
  if (created.length) {
    await mkdir(cacheDir, { recursive: true })
    await writeFile(file, JSON.stringify([...cache]))
    console.log('Generated English posts:', created.join(', '))
  } else {
    console.log('No new posts to translate.')
  }
} finally {
  await model?.dispose()
}
