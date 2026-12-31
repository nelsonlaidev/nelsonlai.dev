import { defineDocs } from 'fumadocs-mdx/macro'

export const collection = defineDocs({ dir: 'content' })

export const documents = collection.client()
