import type { AdminRecentActivityOutput } from './types'

import { Dialog, DialogTrigger } from '@detent/ui/components/dialog'
import { css } from '@detent/ui/css'
import { useQuery } from '@tanstack/react-query'
import { Link, useRouter, useSearch } from '@tanstack/react-router'
import { ChevronRightIcon, MessageSquareIcon, MessagesSquareIcon } from 'lucide-react'

import { LoadingStatus } from '@/components/loading-status'
import { QueryErrorMessage } from '@/components/query-error-message'
import { UserAvatar } from '@/components/user-avatar'
import { guestbookAuthorName } from '@/features/guestbook/author-name'
import { postIndexOptions } from '@/features/posts/post-index'
import { useFormattedDate } from '@/hooks/use-formatted-date'
import { orpc } from '@/lib/orpc-client'
import { m } from '@/paraglide/messages'
import { getLocale } from '@/paraglide/runtime'

import { AdminDialogContent } from './admin-dialog-content'

export function AdminRecentActivity() {
  const query = useQuery(orpc.admin.recentActivity.queryOptions())
  const { data: posts } = useQuery(postIndexOptions(getLocale()))
  const search = useSearch({ from: '/admin/' })
  const router = useRouter()
  const filter = search.filter ?? 'all'
  const activities = query.data?.activities.filter((item) => filter === 'all' || filter === `${item.type}s`)
  const labels = {
    all: m.admin_all,
    comments: m.admin_dashboard_stats_comments,
    messages: m.admin_dashboard_stats_messages,
  }

  return (
    <section
      id='recent'
      className={css({
        marginTop: '[clamp(37px, 3.63vw, 60px)]',
        '@media (width < 701px)': { marginTop: '[2.125rem]' },
      })}
    >
      <div
        className={css({
          display: 'flex',
          gap: '3',
          alignItems: 'center',
          justifyContent: 'space-between',
          marginBottom: '5',
          flexWrap: 'wrap',
          '@media (width < 701px)': {
            gap: '3.5',
            alignItems: 'flex-start',
            flexDirection: 'column',
            marginBottom: '3.75',
          },
        })}
      >
        <h2
          className={css({
            fontSize: '[26px]',
            fontWeight: '[610]',
            letterSpacing: '[-.048em]',
            lineHeight: '[1.2]',
            '@media (width < 701px)': { fontSize: '[23px]' },
          })}
        >
          {m.admin_dashboard_recent_activity_title()}
        </h2>
        <div
          className={css({
            display: 'flex',
            gap: '0.5',
            borderRadius: '[10px]',
            borderWidth: '1px',
            padding: '0.75',
            backgroundColor: 'muted',
          })}
        >
          {(['all', 'comments', 'messages'] as const).map((key) => (
            <button
              type='button'
              key={key}
              aria-pressed={filter === key}
              onClick={() => {
                void router.navigate({
                  to: '/admin',
                  search: { filter: key === 'all' ? undefined : key },
                  replace: true,
                  resetScroll: false,
                })
              }}
              className={css({
                borderRadius: '[7px]',
                minHeight: '[1.8125rem]',
                paddingInline: '3.25',
                color: 'copy',
                fontSize: 'admin.sm',
                fontWeight: 'emphasis',
                letterSpacing: '[-.008em]',
                _hover: { color: 'foreground' },
                _pressed: {
                  color: 'foreground',
                  backgroundColor: 'background',
                  boxShadow: '[0 1px 3px #0002, 0 0 0 1px #8882]',
                },
                '@media (width < 386px)': { paddingInline: '1.75', fontSize: 'admin.xs' },
              })}
            >
              {labels[key]()}
            </button>
          ))}
        </div>
      </div>
      {query.isLoadingError && (
        <QueryErrorMessage
          query={query}
          message={m.error_failed_to_fetch_dashboard_data()}
          className={css({ color: 'destructive', fontSize: 'sm', lineHeight: 'sm' })}
        />
      )}
      {query.isPending && <LoadingStatus />}
      {activities?.length === 0 && (
        <p className={css({ color: 'muted-foreground', fontSize: 'sm', lineHeight: 'sm' })}>
          {m.admin_dashboard_recent_activity_empty()}
        </p>
      )}
      <ul className={css({ borderBlockWidth: '1px', '& > :where(:not(:last-child))': { borderBottomWidth: '1px' } })}>
        {activities?.map((activity) => (
          <ActivityItem
            key={activity.type + activity.id}
            activity={activity}
            postTitle={
              activity.type === 'comment' ? posts?.find((post) => post.slug === activity.postSlug)?.title : undefined
            }
          />
        ))}
      </ul>
    </section>
  )
}

function ActivityItem(props: { activity: AdminRecentActivityOutput['activities'][number]; postTitle?: string }) {
  const { activity } = props
  const { user } = activity
  const name = user ? guestbookAuthorName(user.id, user.name) : m.common_labels_deleted_user()
  const timestamp = activity.createdAt.toISOString()
  const absolute = useFormattedDate(activity.createdAt) ?? timestamp.slice(0, 10)
  const time = useFormattedDate(activity.createdAt, { relative: true, threshold: 30 })
  const source = activity.type === 'comment' ? (props.postTitle ?? activity.postSlug) : m.nav_guestbook()
  const avatar = (
    <UserAvatar
      aria-hidden='true'
      id={user?.id}
      name={name}
      author={user?.role === 'admin'}
      avatarSeed={user?.avatarSeed}
      className={css({ boxSize: '[2.3125rem]' })}
    />
  )
  const body = activity.body || m.admin_deleted()

  return (
    <li>
      <Dialog>
        <DialogTrigger
          className={css({
            display: 'flex',
            gap: '4',
            alignItems: 'center',
            width: 'full',
            paddingBlock: '4.25',
            color: 'muted-foreground',
            fontWeight: '[425]',
            textAlign: 'left',
            transitionDuration: '[160ms]',
            transitionProperty:
              'color, background-color, border-color, outline-color, text-decoration-color, fill, stroke',
            transitionTimingFunction: 'default',
            _hover: { backgroundColor: 'muted' },
            _motionReduce: { transitionProperty: 'none' },
            '@media (width < 701px)': { gap: '2.75', paddingBlock: '3.25' },
          })}
        >
          {avatar}
          <span className={css({ flex: '1', minWidth: '0' })}>
            <strong
              dir='auto'
              className={css({ display: 'block', color: 'foreground', fontWeight: '[580]', truncate: true })}
            >
              {name}
            </strong>
            <span
              dir='auto'
              className={css({ display: 'block', marginTop: '0.5', fontSize: 'admin.md', truncate: true })}
            >
              {body}
            </span>
          </span>
          <span
            className={css({
              display: 'flex',
              gap: '2.25',
              alignItems: 'center',
              width: '[26%]',
              marginLeft: '[2.5%]',
              fontSize: 'admin.sm',
              '@media (width < 1121px)': { width: '[23%]' },
              '@media (width < 961px)': { display: 'none' },
            })}
          >
            {activity.type === 'comment' ? (
              <MessagesSquareIcon aria-hidden='true' className={css({ flexShrink: '0', boxSize: '4' })} />
            ) : (
              <MessageSquareIcon aria-hidden='true' className={css({ flexShrink: '0', boxSize: '4' })} />
            )}
            <span className={css({ truncate: true })}>{source}</span>
          </span>
          <time
            dateTime={timestamp}
            className={css({
              minWidth: '[4.1875rem]',
              fontSize: 'admin.sm',
              textAlign: 'right',
              '@media (width < 701px)': { minWidth: '0', fontSize: 'admin.xs' },
            })}
          >
            {time ?? absolute}
          </time>
          <ChevronRightIcon
            aria-hidden='true'
            className={css({ boxSize: '4', '@media (width < 701px)': { display: 'none' } })}
          />
        </DialogTrigger>
        <AdminDialogContent
          title={activity.type === 'comment' ? m.admin_dashboard_stats_comments() : m.admin_dashboard_stats_messages()}
        >
          <div
            className={css({ display: 'flex', gap: '3', alignItems: 'center', paddingBlock: '2', fontWeight: '[540]' })}
          >
            {avatar}
            <bdi>{name}</bdi>
          </div>
          <p
            dir='auto'
            className={css({ marginBottom: '4.5', marginTop: '2.5', lineHeight: '[1.65]', whiteSpace: 'pre-wrap' })}
          >
            {body}
          </p>
          <small
            className={css({
              display: 'block',
              color: 'muted-foreground',
              fontSize: 'admin.sm',
              fontWeight: '[425]',
              '& a:hover': { textDecorationLine: 'underline' },
            })}
          >
            {activity.type === 'comment' ? (
              <Link
                to='/blog/$slug'
                params={{ slug: activity.postSlug }}
                search={{
                  comment: activity.parentId ?? activity.id,
                  reply: activity.parentId ? activity.id : undefined,
                }}
              >
                {source}
              </Link>
            ) : (
              <Link to='/guestbook' hash={`note-${activity.id}`}>
                {source}
              </Link>
            )}
            {' · '}
            <time dateTime={timestamp}>{absolute}</time>
          </small>
        </AdminDialogContent>
      </Dialog>
    </li>
  )
}
