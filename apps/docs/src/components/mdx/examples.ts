import { createIsomorphicFn } from '@tanstack/react-start'
import { lazy } from 'react'

import { getExampleName } from '@/lib/navigation'

type ExampleModule = { default: React.ComponentType }

// Static pages need the rendered example before React flushes the document.
const getExamples = createIsomorphicFn()
  .server(() => import.meta.glob<ExampleModule>('./examples/**/*.tsx', { eager: true }))
  .client(() => import.meta.glob<ExampleModule>('./examples/**/*.tsx'))

const files: Record<string, ExampleModule | (() => Promise<ExampleModule>)> = getExamples()

export const examples = new Map(
  Object.entries(files).map(([file, entry]) => [
    getExampleName(file.slice('./examples/'.length)),
    typeof entry === 'function' ? lazy(entry) : entry.default,
  ]),
)
