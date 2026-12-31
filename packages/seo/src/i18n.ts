type AlternateOptions<Locale extends string> = {
  locales: readonly Locale[]
  defaultLocale: Locale
  publishedLocales?: readonly string[]
  getUrl: (locale: Locale) => string
}

export function createAlternateLinks<Locale extends string>(options: AlternateOptions<Locale>) {
  const { locales, defaultLocale, publishedLocales, getUrl } = options
  const links = locales
    .filter((locale) => !publishedLocales || publishedLocales.includes(locale))
    .map((hrefLang) => ({ hrefLang, href: getUrl(hrefLang) }))
  const fallback = links.find((link) => link.hrefLang === defaultLocale) ?? links[0]

  return fallback ? [{ hrefLang: 'x-default', href: fallback.href }, ...links] : []
}
