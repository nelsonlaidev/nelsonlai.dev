import type { PostSummary } from '@/features/posts/types'

import { css, cx } from '@detent/ui/css'
import { Link } from '@tanstack/react-router'

import { postEdition } from '@/features/posts/cartridge'
import { m } from '@/paraglide/messages'

import { Section } from './section'

export function LatestArticles(props: { posts: PostSummary[] }) {
  const { posts } = props

  return (
    <Section id='blog' title={m.studio_writing()} link={m.home_all_articles()}>
      {posts.map((post) => {
        const { label, summary } = postEdition(post)
        return (
          <Link
            key={post.slug}
            data-post-link={post.slug}
            to='/blog/$slug'
            params={{ slug: post.slug }}
            className={cx(
              'group',
              css({
                display: 'grid',
                gap: '[5%]',
                alignItems: 'center',
                gridTemplateColumns: '1fr auto',
                borderTopWidth: '1px',
                paddingBlock: '[1.65rem]',
                _last: { paddingBottom: '0' },
                '@media (width < 561px)': {
                  display: 'flex',
                  gap: '2.5',
                  alignItems: 'flex-start',
                  flexDirection: 'column-reverse',
                },
              }),
            )}
          >
            <div>
              <h3
                data-post-headline={post.slug}
                className={css({
                  fontSize: '[clamp(1.15rem, 1.55vw, 1.5rem)]',
                  fontWeight: 'medium',
                  letterSpacing: 'heading',
                  _groupHover: {
                    textDecorationColor: 'var(--orange)',
                    textDecorationThickness: '1px',
                    textUnderlineOffset: '5px',
                    textDecorationLine: 'underline',
                  },
                })}
              >
                {post.title}
              </h3>
              <p
                className={css({
                  maxWidth: '[62ch]',
                  marginTop: '[.38rem]',
                  color: 'copy',
                  fontSize: '[1.02rem]',
                  lineHeight: '[1.57]',
                  '@media (width < 561px)': { fontSize: '[.98rem]' },
                })}
              >
                {summary}
              </p>
            </div>
            <small
              className={css({
                color: 'muted-foreground',
                fontFamily: 'mono',
                fontSize: '[.84rem]',
                letterSpacing: 'label',
                lineHeight: 'normal',
              })}
            >
              {post.shortLabel ?? label}
            </small>
          </Link>
        )
      })}
      {posts.length === 0 && <p>{m.blog_empty()}</p>}
    </Section>
  )
}
