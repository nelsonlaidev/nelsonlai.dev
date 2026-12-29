import type { CollectionContext, Meta } from '@content-collections/core'

import { createHash } from 'node:crypto'
import { existsSync } from 'node:fs'
import path from 'node:path'

import { defineCollection, defineConfig } from '@content-collections/core'
import { compileMDX } from '@content-collections/mdx'
import { baseLocale, locales as supportedLocales } from '@nelsonlaidev/api/locales'
import { getDocumentStats, rehypePlugins, remarkPlugins } from '@nelsonlaidev/mdx'
import { INLINE_SHIKI_THEMES } from '@nelsonlaidev/mdx/theme'
import * as z from 'zod'

import { baseLocale as defaultLocale, locales } from './project.inlang/settings.json'

if (
  defaultLocale !== baseLocale ||
  locales.length !== supportedLocales.length ||
  locales.some((locale, index) => locale !== supportedLocales[index])
) {
  throw new Error('API locales are out of date. Run pnpm --filter @nelsonlaidev/scripts locales:generate')
}

function documentMetadata<
  T extends {
    _meta: Meta
    content: string
  },
>(document: T, kind: 'blog' | 'projects' | 'pages') {
  const { _meta, content: _content, ...metadata } = document
  const [locale, ...slugParts] = _meta.path.split('/')
  const slug = slugParts.join('/')

  if (
    !locale ||
    !locales.includes(locale) ||
    slugParts.length !== 1 ||
    !slug ||
    (kind === 'blog' && slug.length > 200)
  ) {
    throw new Error(`Invalid content path: content/${kind}/${_meta.filePath}`)
  }

  return { ...metadata, locale, slug }
}

async function compileDocument<T extends { _meta: Meta; content: string }>(
  document: T,
  context: CollectionContext,
  kind: 'blog' | 'pages',
) {
  const metadata = documentMetadata(document, kind)
  if (kind === 'pages' && !document.content.trim()) {
    return { ...metadata, code: '', toc: [], minutes: 0 }
  }

  // Include both inline themes in the cache key. Fenced code uses the same dark theme.
  const cache: CollectionContext['cache'] = async (input, compute, options) =>
    context.cache(input, compute, {
      key: `compile-v1:${options?.key ?? 'mdx'}:${Object.values(INLINE_SHIKI_THEMES).join(':')}`,
    })

  const [code, { toc, minutes }] = await Promise.all([
    compileMDX({ cache }, document, {
      cwd: path.resolve(import.meta.dirname, 'content', kind, document._meta.directory),
      remarkPlugins,
      rehypePlugins,
    }),
    context.cache(document.content, getDocumentStats, { key: 'document-stats-v1' }),
  ])

  return { ...metadata, code, toc, minutes }
}

const text = z.string().trim().min(1)
const pageSchema = z.object({
  title: text,
  description: text,
  updatedAt: z.iso.datetime(),
  content: z.string(),
})

// Keep content revisions independent from the shared renderer version.
function shareRevision(...fields: unknown[]) {
  return createHash('sha256').update(JSON.stringify(fields)).digest('hex').slice(0, 12)
}

async function originalDocument<T extends { _meta: Meta }>(document: T, context: CollectionContext<T>) {
  const [locale, ...parts] = document._meta.path.split('/')
  if (locale === baseLocale) return document

  // CollectionContext redeclares collection, but the base Context marks it deprecated.
  // oxlint-disable-next-line typescript/no-deprecated
  const documents = await context.collection.documents()
  const original = documents.find((item) => item._meta.path === `${baseLocale}/${parts.join('/')}`)
  if (!original) throw new Error(`Missing ${baseLocale} original for ${document._meta.filePath}`)
  return original
}

const postTopic = z.enum(['testing', 'design', 'dev', 'notes'])

const posts = defineCollection({
  name: 'posts',
  directory: 'content/blog',
  include: '**/*.mdx',
  schema: pageSchema.extend({
    publishedAt: z.iso.datetime().optional(),
    availableAt: z.iso.datetime().optional(),
    summary: text.optional(),
    lead: text.optional(),
    keywords: z.array(text).optional(),
    topic: postTopic.optional(),
    shortLabel: text.optional(),
    cartridge: z
      .object({
        serial: z
          .string()
          .regex(/^NL02-(?!0000)\d{4}$/)
          .optional(),
        lines: z.tuple([z.string().trim().min(1).max(18), z.string().trim().min(1).max(18)]).optional(),
        color: z
          .string()
          .regex(/^#[a-f0-9]{6}$/i)
          .optional(),
        icon: postTopic.optional(),
      })
      .optional(),
  }),
  transform: async (document, context) => {
    const original = await originalDocument(document, context)
    if (document !== original && document.publishedAt !== undefined) {
      throw new Error(`Set publishedAt only on the original edition: ${document._meta.filePath}`)
    }
    const { publishedAt } = original
    if (!publishedAt) throw new Error(`Missing publishedAt in ${original._meta.filePath}`)
    const availableAt = new Date(
      Math.max(
        Date.parse(publishedAt),
        Date.parse(original.availableAt ?? publishedAt),
        Date.parse(document.availableAt ?? publishedAt),
      ),
    ).toISOString()
    const topic = document.topic ?? original.topic ?? 'notes'

    // Assign the next unused serial once on the original. Never renumber or recycle it.
    const serial = original.cartridge?.serial
    if (!serial) throw new Error(`Missing cartridge serial in ${original._meta.filePath}`)

    if (document === original) {
      // Check the current collection so incremental builds also catch duplicates.
      // oxlint-disable-next-line typescript/no-deprecated
      const entries = await context.collection.documents()
      const duplicate = entries.find(
        (item) => item._meta.path !== document._meta.path && item.cartridge?.serial === serial,
      )
      if (duplicate) throw new Error(`Duplicate cartridge serial ${serial} in ${duplicate._meta.filePath}`)
    } else if (document.cartridge?.serial) {
      throw new Error(`Set the cartridge serial only in ${original._meta.filePath}`)
    }

    const cartridge = { ...original.cartridge, ...document.cartridge, serial }
    const metadata = await compileDocument(document, context, 'blog')
    const { minutes } = metadata

    return {
      ...metadata,
      publishedAt,
      availableAt,
      topic,
      cartridge,
      englishTitle: original.title,
      shortLabel: document.shortLabel ?? original.shortLabel,
      keywords: document.keywords ?? original.keywords,
      ogVersion: shareRevision(
        document._meta.path,
        document.title,
        document.description,
        publishedAt,
        minutes,
        topic,
        cartridge,
        original.title,
      ),
    }
  },
})

const projectFields = z.object({
  homepage: z.url().optional(),
  github: z.url().optional(),
  schemaType: z.enum(['SoftwareSourceCode', 'SoftwareApplication']),
  license: z.url().optional(),
  programmingLanguages: z.array(text).min(1).optional(),
  dateCreated: z.iso.datetime(),
  techstack: z.array(text).min(1),
  tags: z.array(text).min(1).optional(),
  featured: z.literal([1, 2, 3]).optional(),
  icon: z.enum(['radar', 'headphones', 'link', 'terminal', 'book', 'boxes', 'globe', 'layers']).default('layers'),
  model: z
    .string()
    .regex(/^(?:keycap|scoutly-clear|uprest|links|projects\/[a-z0-9-]+)$/)
    .default('keycap'),
})

const projects = defineCollection({
  name: 'projects',
  directory: 'content/projects',
  include: '**/*.mdx',
  schema: pageSchema.extend({
    ...projectFields.partial().shape,
    icon: projectFields.shape.icon.unwrap().optional(),
    model: projectFields.shape.model.unwrap().optional(),
    summary: text.optional(),
    card: text.optional(),
    note: text.optional(),
  }),
  transform: async (document, context) => {
    const original = await originalDocument(document, context)
    if (document !== original) {
      const overrides = Object.keys(projectFields.shape).filter((key) => Object.hasOwn(document, key))
      if (overrides.length > 0) {
        throw new Error(`Shared project fields in ${document._meta.filePath}: ${overrides.join(', ')}`)
      }
    }

    const fields = projectFields.parse(original)
    const { model, icon, techstack, featured } = fields
    const asset = `public/images/devices/${model}.webp`
    if (!existsSync(asset)) throw new Error(`Missing ${asset} for ${original._meta.filePath}`)
    if (featured && document === original) {
      // This collection transform uses CollectionContext's own documents, not a singleton.
      // oxlint-disable-next-line typescript/no-deprecated
      const entries = await context.collection.documents()
      const count = entries.filter(
        (item) => item._meta.path.startsWith(`${baseLocale}/`) && item.featured === featured,
      ).length
      if (count > 1) throw new Error(`Duplicate featured slot ${featured} in ${document._meta.filePath}`)
    }
    return {
      ...documentMetadata(document, 'projects'),
      ...fields,
      ogVersion: shareRevision(document.title, document.description, techstack.slice(0, 3), model, icon),
    }
  },
})

const pages = defineCollection({
  name: 'pages',
  directory: 'content/pages',
  include: '**/*.mdx',
  schema: pageSchema,
  transform: async (document, context) => ({
    ...(await compileDocument(document, context, 'pages')),
    ogVersion: shareRevision(document.title, document.description),
  }),
})

export default defineConfig({ content: [posts, projects, pages] })
