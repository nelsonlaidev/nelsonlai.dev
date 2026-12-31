import type { PageMetadata } from '@nelsonlaidev/seo'
import type { Project } from 'content-collections'

import {
  createAboutPage,
  createPerson,
  createSoftwareApplication,
  createSoftwareSourceCode,
  createWebPage,
  createWebSite,
} from '@nelsonlaidev/seo/json-ld'

import { ENV } from '@/env'

import { SITE } from './site'

export const author = createPerson({ name: SITE.author, url: ENV.SITE_URL })
const publisher = { ...author, sameAs: Object.values(SITE.socials) }
const url = new URL('/', ENV.SITE_URL).href
export const webSite = { '@type': 'WebSite', '@id': `${url}#website`, name: SITE.name, url } as const

export function createJsonLdWebSite(page: PageMetadata) {
  return createWebSite({
    ...page,
    ...webSite,
    publisher,
    dateCreated: '2022-02-01T00:00:00Z',
    copyrightYear: new Date().getFullYear(),
  })
}

export function createJsonLdWebPage(page: PageMetadata) {
  return createWebPage({ ...page, isPartOf: webSite })
}

export function createJsonLdAboutPage(page: PageMetadata) {
  return createAboutPage({ ...page, mainEntity: { ...publisher, description: page.description } })
}

export function createJsonLdProject(
  page: PageMetadata,
  project: Pick<Project, 'schemaType' | 'license' | 'programmingLanguages' | 'dateCreated' | 'github'>,
) {
  const { image, ...metadata } = page
  const software = {
    ...metadata,
    ...(project.license && { license: project.license }),
    dateCreated: project.dateCreated,
    author,
    thumbnailUrl: image,
  }

  if (project.schemaType === 'SoftwareApplication') return createSoftwareApplication(software)

  return createSoftwareSourceCode({
    ...software,
    ...(project.github && { codeRepository: project.github }),
    ...(project.programmingLanguages && { programmingLanguage: project.programmingLanguages }),
  })
}
