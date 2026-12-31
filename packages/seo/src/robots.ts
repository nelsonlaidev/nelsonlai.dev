export type RobotsPolicy = {
  index: boolean
  follow?: boolean
  maxImagePreview?: 'none' | 'standard' | 'large'
  maxSnippet?: number
  maxVideoPreview?: number
}

export function createRobotsMeta(policy: RobotsPolicy) {
  const directives = [policy.index ? 'index' : 'noindex']
  if (policy.follow !== undefined) directives.push(policy.follow ? 'follow' : 'nofollow')
  if (policy.maxImagePreview) directives.push(`max-image-preview:${policy.maxImagePreview}`)
  if (policy.maxSnippet !== undefined) directives.push(`max-snippet:${policy.maxSnippet}`)
  if (policy.maxVideoPreview !== undefined) directives.push(`max-video-preview:${policy.maxVideoPreview}`)

  return { name: 'robots', content: directives.join(', ') }
}
