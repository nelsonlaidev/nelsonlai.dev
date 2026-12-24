import type { PostDetail, PostSummary } from './types'

import { ExternalLink } from '@detent/ui/components/external-link'
import { css, cx } from '@detent/ui/css'
import { SiGithub } from '@icons-pack/react-simple-icons'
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

  const action = css({
    display: 'inline-flex',
    gap: '2',
    alignItems: 'center',
    borderRadius: 'lg',
    minHeight: '11',
    fontWeight: 'emphasis',
    _hover: {
      color: 'foreground',
      textDecorationColor: 'var(--orange)',
      textUnderlineOffset: '4px',
      textDecorationLine: 'underline',
    },
    '& > svg': { flexShrink: '0', boxSize: '[1.15rem]' },
  })

  return (
    <>
      <div
        className={css({
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          columnGap: '3',
          borderBlockWidth: '1px',
          marginTop: '[2.4rem]',
          paddingBlock: '[.65rem]',
          color: 'copy',
          fontSize: '[.94rem]',
          flexWrap: 'wrap',
          _mobile: { marginTop: '8' },
        })}
      >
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
          className={css({
            display: 'grid',
            gap: '8',
            marginBottom: '16',
            marginTop: '8',
            _mobile: { gap: '4', marginBottom: '[3.2rem]', marginTop: '[1.6rem]' },
          })}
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
              className={cx(adjacent, css({ marginLeft: 'auto', textAlign: 'right' }))}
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
