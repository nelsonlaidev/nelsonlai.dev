export function getDocUrls(slugs: string[]) {
  const splat = slugs.join('/')
  const base = splat ? `/${splat}` : ''

  return { path: base || '/', splat, markdownUrl: `${base || '/index'}.md` }
}

export function getExampleName(file: string) {
  return file.replace(/(?:\/preview)?\.tsx$/, '')
}
