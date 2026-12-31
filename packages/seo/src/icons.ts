type IconOptions = {
  sizes?: readonly number[]
  svg?: string
  appleTouchIcon?: string
  manifest?: string
}

export function createIconLinks(options: IconOptions = {}) {
  const {
    sizes = [96, 64, 48, 32, 16],
    svg = '/favicon.svg',
    appleTouchIcon = '/apple-touch-icon.png',
    manifest = '/site.webmanifest',
  } = options

  return [
    ...sizes.map((size) => ({
      rel: 'icon',
      href: `/favicon-${size}x${size}.png`,
      sizes: `${size}x${size}`,
      type: 'image/png',
    })),
    { rel: 'icon', href: svg, sizes: 'any', type: 'image/svg+xml' },
    { rel: 'apple-touch-icon', href: appleTouchIcon, sizes: '180x180' },
    { rel: 'manifest', href: manifest },
  ]
}

export function createThemeColorMeta(colors: { light: string; dark: string }) {
  return [
    { name: 'theme-color', media: '(prefers-color-scheme: light)', content: colors.light },
    { name: 'theme-color', media: '(prefers-color-scheme: dark)', content: colors.dark },
  ]
}
