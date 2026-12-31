import type {
  AboutPageLeaf,
  BlogPostingLeaf,
  BreadcrumbList,
  CollectionPageLeaf,
  Graph,
  ListItemLeaf,
  PersonLeaf,
  SoftwareApplicationLeaf,
  SoftwareSourceCodeLeaf,
  TechArticleLeaf,
  WebPageLeaf,
  WebSiteLeaf,
  WithContext,
} from 'schema-dts'

const context = 'https://schema.org'

export function createPerson(options: Omit<PersonLeaf, '@type'>): PersonLeaf {
  return { '@type': 'Person', ...options }
}

export function createWebSite(options: Omit<WebSiteLeaf, '@type'>): WithContext<WebSiteLeaf> {
  return { '@context': context, '@type': 'WebSite', ...options }
}

export function createWebPage(options: Omit<WebPageLeaf, '@type'>): WithContext<WebPageLeaf> {
  return { '@context': context, '@type': 'WebPage', ...options }
}

export function createAboutPage(options: Omit<AboutPageLeaf, '@type'>): WithContext<AboutPageLeaf> {
  return { '@context': context, '@type': 'AboutPage', ...options }
}

export function createTechArticle(options: Omit<TechArticleLeaf, '@type'>): WithContext<TechArticleLeaf> {
  return { '@context': context, '@type': 'TechArticle', ...options }
}

export function createBlogPosting(options: Omit<BlogPostingLeaf, '@type'>): WithContext<BlogPostingLeaf> {
  return { '@context': context, '@type': 'BlogPosting', ...options }
}

export function createSoftwareApplication(
  options: Omit<SoftwareApplicationLeaf, '@type'>,
): WithContext<SoftwareApplicationLeaf> {
  return { '@context': context, '@type': 'SoftwareApplication', ...options }
}

export function createSoftwareSourceCode(
  options: Omit<SoftwareSourceCodeLeaf, '@type'>,
): WithContext<SoftwareSourceCodeLeaf> {
  return { '@context': context, '@type': 'SoftwareSourceCode', ...options }
}

type Items = ReadonlyArray<Omit<ListItemLeaf, '@type' | 'position'>>

function createListItems(items: Items): ListItemLeaf[] {
  return items.map((item, index) => ({ ...item, '@type': 'ListItem', position: index + 1 }))
}

export function createCollectionPage(
  options: Omit<CollectionPageLeaf, '@type' | 'mainEntity'> & { items: Items },
): WithContext<CollectionPageLeaf> {
  const { items, ...page } = options
  return {
    '@context': context,
    '@type': 'CollectionPage',
    ...page,
    mainEntity: { '@type': 'ItemList', itemListElement: createListItems(items) },
  }
}

export function createBreadcrumbList(items: Items): WithContext<BreadcrumbList> {
  return { '@context': context, '@type': 'BreadcrumbList', itemListElement: createListItems(items) }
}

export function createGraph(nodes: Graph['@graph']): Graph {
  return { '@context': context, '@graph': nodes }
}
