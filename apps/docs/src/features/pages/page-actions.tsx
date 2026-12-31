// Adapted from Fumadocs (MIT License)
// Copyright (c) 2023 Fuma
// Source: https://github.com/fuma-nama/fumadocs/blob/fumadocs@17.0.7/packages/ui/src/layouts/shared/page-actions.tsx
import type { Page } from './source.server'

import { SiGithub } from '@icons-pack/react-simple-icons'
import { cn } from '@nelsonlaidev/ui/cn'
import { Button } from '@nelsonlaidev/ui/components/button'
import { ButtonGroup } from '@nelsonlaidev/ui/components/button-group'
import { buttonVariants } from '@nelsonlaidev/ui/components/button-styles'
import { Tooltip, TooltipContent, TooltipTrigger } from '@nelsonlaidev/ui/components/tooltip'
import { useCopyButton } from 'fumadocs-ui/utils/use-copy-button'
import { ArrowUpRightIcon, CheckIcon, CopyIcon, XIcon } from 'lucide-react'
import { useState } from 'react'

import { SITE } from '@/lib/site'

const cache = new Map<string, string>()

async function fetchMarkdown(url: string) {
  const response = await fetch(url)

  if (!response.ok || !response.headers.get('content-type')?.startsWith('text/markdown')) {
    throw new Error('Markdown unavailable')
  }

  const content = await response.text()

  if (import.meta.env.PROD) cache.set(url, content)

  return content
}

type PageActionsProps = {
  page: Page
}

export function PageActions(props: PageActionsProps) {
  const { page } = props
  const { markdownUrl } = page
  const source =
    page.path.startsWith('/components/') || page.slug === 'logo'
      ? `packages/ui/src/components/${page.slug}.tsx`
      : `apps/docs/content/${page.file}`

  const [loading, setLoading] = useState(false)
  const [failed, setFailed] = useState(false)

  const [feedback, onCopy] = useCopyButton(async () => {
    setLoading(true)

    try {
      const cached = cache.get(markdownUrl)

      if (cached || typeof ClipboardItem === 'undefined') {
        const text = cached ?? (await fetchMarkdown(markdownUrl))
        await navigator.clipboard.writeText(text)
      } else {
        // Start the clipboard write during the click so Safari retains user activation.
        const item = new ClipboardItem({ 'text/plain': fetchMarkdown(markdownUrl) })
        await navigator.clipboard.write([item])
      }

      setFailed(false)
    } catch {
      setFailed(true)
    } finally {
      setLoading(false)
    }
  })

  const ResultIcon = failed ? XIcon : CheckIcon
  const result = failed ? 'Copy failed' : 'Copied'
  const Icon = feedback ? ResultIcon : CopyIcon

  return (
    <div className='mt-4 mb-8 flex flex-wrap items-center gap-2'>
      <ButtonGroup aria-label='Page actions'>
        <Button
          variant='outline'
          size='sm'
          className='min-w-29 gap-1.5'
          title='Copy as Markdown'
          aria-live='polite'
          aria-busy={loading}
          disabled={loading}
          focusableWhenDisabled
          onClick={onCopy}
        >
          <Icon aria-hidden='true' data-icon='inline-start' className='size-3.5' />
          {feedback ? result : 'Copy page'}
        </Button>
        <Tooltip>
          <TooltipTrigger
            render={<a href={markdownUrl} target='_blank' rel='noreferrer' />}
            aria-label='Open Markdown'
            className={cn(buttonVariants({ variant: 'outline', size: 'icon-sm' }), 'text-copy')}
          >
            <ArrowUpRightIcon aria-hidden='true' />
          </TooltipTrigger>
          <TooltipContent>Open Markdown</TooltipContent>
        </Tooltip>
      </ButtonGroup>
      <a
        className={cn(buttonVariants({ variant: 'outline', size: 'sm' }), 'gap-1.5')}
        href={`${SITE.repository}/blob/main/${source}`}
        target='_blank'
        rel='noreferrer'
      >
        <SiGithub aria-hidden='true' data-icon='inline-start' className='size-3.5' />
        View source
      </a>
    </div>
  )
}
