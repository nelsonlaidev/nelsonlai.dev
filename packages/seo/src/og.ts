export const OG_IMAGE_WIDTH = 1200
export const OG_IMAGE_HEIGHT = 630

export function getOgVersion(version?: string, revision?: string) {
  return version && revision ? `${version}.${revision}` : version
}

export function createOgImagePath(pathname: string, version?: string) {
  const path = `/og${pathname.replace(/\/$/, '')}/image.webp`
  return version ? `${path}?v=${encodeURIComponent(version)}` : path
}

type OgImageOptions = {
  siteUrl: string
  pathname: string
  imagePath?: string
  version?: string
  revision?: string
}

export function createOgImageUrl(options: OgImageOptions) {
  const url = new URL(options.imagePath ?? createOgImagePath(options.pathname), options.siteUrl)
  const version = getOgVersion(options.version, options.revision)
  if (version) url.searchParams.set('v', version)
  return url.href
}
