export function pagesConfig(repo) {
  if (!repo) return { base: '/' }
  const [owner, project] = repo.toLowerCase().split('/')
  if (!owner || !project) throw Error('Expected owner/repository')
  const root = owner + '.github.io'
  return { site: 'https://' + root, base: project === root ? '/' : '/' + repo.split('/')[1] + '/' }
}
