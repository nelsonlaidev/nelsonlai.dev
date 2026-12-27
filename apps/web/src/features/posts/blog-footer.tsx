import type { PostDetail, PostSummary } from './types'

import { SiGithub } from '@icons-pack/react-simple-icons'
import { cn } from '@nelsonlaidev/ui/cn'
import { ExternalLink } from '@nelsonlaidev/ui/components/external-link'
import { Link } from '@tanstack/react-router'
import { CheckIcon, LinkIcon } from 'lucide-react'

import { adjacent } from '@/features/pages/info-layout'
import { SITE } from '@/lib/site'
import { m } from '@/paraglide/messages'

type BlogFooterProps = {
  post: PostDetail
  previous?: PostSummary
  next?: PostSummary
  inputProps: Pick<React.HTMLAttributes<HTMLButtonElement>, 'onPointerDownCapture' | 'onKeyDownCapture'>
  copied: boolean
  onCopy: () => Promise<void>
}

export function BlogFooter(props: BlogFooterProps) {
  const { post, next, previous, inputProps, copied, onCopy } = props
  const editUrl = `${SITE.repository}/edit/main/apps/web/content/blog/${post.locale}/${post.slug}.mdx`
  const copyIcon = copied ? <CheckIcon aria-hidden='true' /> : <LinkIcon aria-hidden='true' />
  const copyLabel = copied ? m.studio_copied() : m.common_copy_url()

  const action =
    'inline-flex min-h-11 items-center gap-2 rounded-lg font-emphasis hover:text-foreground hover:underline hover:decoration-orange hover:underline-offset-4 [&>svg]:size-[1.15rem] [&>svg]:shrink-0'

  return (
    <>
      <div className='mt-[2.4rem] flex flex-wrap items-center justify-between gap-x-3 border-y py-[.65rem] text-compact text-copy max-[801px]:mt-8'>
        <ExternalLink href={editUrl} className={action}>
          <SiGithub aria-hidden='true' />
          {m.blog_edit_on_github()}
        </ExternalLink>
        <button
          type='button'
          className={action}
          {...inputProps}
          onClick={() => {
            void onCopy()
          }}
        >
          {copyIcon}
          {copyLabel}
        </button>
      </div>

      {(previous ?? next) && (
        <nav
          aria-label={m.nav_blog()}
          className='mt-8 mb-16 grid gap-8 max-[801px]:mt-[1.6rem] max-[801px]:mb-[3.2rem] max-[801px]:gap-4'
        >
          {previous && (
            <Link to='/blog/$slug' params={{ slug: previous.slug }} rel='prev' className={adjacent}>
              <small>{m.blog_prev_post()}</small>
              <strong>{previous.title}</strong>
            </Link>
          )}
          {next && (
            <Link
              to='/blog/$slug'
              params={{ slug: next.slug }}
              rel='next'
              className={cn(adjacent, 'ml-auto text-right')}
            >
              <small>{m.blog_next_post()}</small>
              <strong>{next.title}</strong>
            </Link>
          )}
        </nav>
      )}
    </>
  )
}
