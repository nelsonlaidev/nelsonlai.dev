import type { AdminRecentActivityOutput } from './types'

import { Dialog, DialogTrigger } from '@nelsonlaidev/ui/components/dialog'
import { useQuery } from '@tanstack/react-query'
import { Link, useRouter, useSearch } from '@tanstack/react-router'
import { ChevronRightIcon, MessageSquareIcon, MessagesSquareIcon } from 'lucide-react'
import { useEffect, useState } from 'react'

import { LoadingStatus } from '@/components/loading-status'
import { QueryErrorMessage } from '@/components/query-error-message'
import { UserAvatar } from '@/components/user-avatar'
import { guestbookAuthorName } from '@/features/guestbook/author-name'
import { postIndexOptions } from '@/features/posts/post-index'
import { useFormattedDate } from '@/hooks/use-formatted-date'
import { getCommentLinkParams } from '@/lib/get-comment-link-params'
import { orpc } from '@/lib/orpc-client'
import { m } from '@/paraglide/messages'
import { getLocale } from '@/paraglide/runtime'

import { AdminDialogContent } from './admin-dialog-content'

export function AdminRecentActivity() {
  const search = useSearch({ from: '/admin/' })
  const query = useQuery(orpc.admin.recentActivity.queryOptions({ input: { filter: search.filter } }))
  const { data: posts } = useQuery({ ...postIndexOptions(getLocale()), enabled: search.filter !== 'messages' })
  const router = useRouter()
  const filter = search.filter ?? 'all'
  const activities = query.data?.activities
  const [now, setNow] = useState(Date.now)

  useEffect(() => {
    const timer = setInterval(() => {
      setNow(Date.now())
    }, 60_000)
    return () => {
      clearInterval(timer)
    }
  }, [])

  const labels = {
    all: m.admin_all,
    comments: m.admin_dashboard_stats_comments,
    messages: m.admin_dashboard_stats_messages,
  }

  return (
    <section id='recent' className='mt-[clamp(37px,3.63vw,60px)] max-[701px]:mt-8.5'>
      <div className='mb-5 flex flex-wrap items-center justify-between gap-3 max-[701px]:mb-3.75 max-[701px]:flex-col max-[701px]:items-start max-[701px]:gap-3.5'>
        <h2 className='text-[26px] leading-[1.2] font-[610] tracking-[-.048em] max-[701px]:text-[23px]'>
          {m.admin_dashboard_recent_activity_title()}
        </h2>
        <div className='flex gap-0.5 rounded-[10px] border bg-muted p-0.75'>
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
              className='min-h-7.25 rounded-[7px] px-3.25 text-admin-sm font-emphasis tracking-[-.008em] text-copy hover:text-foreground aria-pressed:bg-background aria-pressed:text-foreground aria-pressed:shadow-[0_1px_3px_#0002,0_0_0_1px_#8882] max-[386px]:px-1.75 max-[386px]:text-admin-xs'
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
          className='text-sm text-destructive'
        />
      )}
      {query.isPending && <LoadingStatus />}
      {activities?.length === 0 && (
        <p className='text-sm text-muted-foreground'>{m.admin_dashboard_recent_activity_empty()}</p>
      )}
      <ul className='divide-y border-y'>
        {activities?.map((activity) => (
          <ActivityItem
            key={activity.type + activity.id}
            activity={activity}
            now={now}
            postTitle={
              activity.type === 'comment' ? posts?.find((post) => post.slug === activity.postSlug)?.title : undefined
            }
          />
        ))}
      </ul>
    </section>
  )
}

function formatActivityTime(date: Date, now: number) {
  const seconds = (date.getTime() - now) / 1000
  const age = Math.abs(seconds)
  if (age > 30 * 86_400) return null

  const format = new Intl.RelativeTimeFormat(getLocale(), { numeric: age < 60 ? 'auto' : 'always' })
  if (age < 60) return format.format(Math.round(seconds), 'second')
  if (age < 3600) return format.format(Math.round(seconds / 60), 'minute')
  if (age < 86_400) return format.format(Math.round(seconds / 3600), 'hour')
  if (age < 604_800) return format.format(Math.round(seconds / 86_400), 'day')
  return format.format(Math.round(seconds / 604_800), 'week')
}

function ActivityItem(props: {
  now: number
  activity: AdminRecentActivityOutput['activities'][number]
  postTitle?: string
}) {
  const { activity } = props
  const { user } = activity
  const name = user ? guestbookAuthorName(user.id, user.name) : m.common_labels_deleted_user()
  const timestamp = activity.createdAt.toISOString()
  const localDate = useFormattedDate(activity.createdAt)
  const absolute = localDate ?? timestamp.slice(0, 10)
  const time = localDate && formatActivityTime(activity.createdAt, props.now)
  const source = activity.type === 'comment' ? (props.postTitle ?? activity.postSlug) : m.nav_guestbook()
  const avatar = (
    <UserAvatar
      aria-hidden='true'
      id={user?.id}
      name={name}
      author={user?.role === 'admin'}
      avatarSeed={user?.avatarSeed}
      className='size-9.25'
    />
  )
  const body = activity.body || m.admin_deleted()

  return (
    <li>
      <Dialog>
        <DialogTrigger className='flex w-full items-center gap-4 py-4.25 text-left font-[425] text-muted-foreground transition-colors duration-160 hover:bg-muted motion-reduce:transition-none max-[701px]:gap-2.75 max-[701px]:py-3.25'>
          {avatar}
          <span className='min-w-0 flex-1'>
            <strong dir='auto' className='block truncate font-[580] text-foreground'>
              {name}
            </strong>
            <span dir='auto' className='mt-0.5 block truncate text-admin-md'>
              {body}
            </span>
          </span>
          <span className='ml-[2.5%] flex w-[26%] items-center gap-2.25 text-admin-sm max-[1121px]:w-[23%] max-[961px]:hidden'>
            {activity.type === 'comment' ? (
              <MessagesSquareIcon aria-hidden='true' className='size-4 shrink-0' />
            ) : (
              <MessageSquareIcon aria-hidden='true' className='size-4 shrink-0' />
            )}
            <span className='truncate'>{source}</span>
          </span>
          <time
            dateTime={timestamp}
            className='min-w-16.75 text-right text-admin-sm max-[701px]:min-w-0 max-[701px]:text-admin-xs'
          >
            {time ?? absolute}
          </time>
          <ChevronRightIcon aria-hidden='true' className='size-4 max-[701px]:hidden' />
        </DialogTrigger>
        <AdminDialogContent
          title={activity.type === 'comment' ? m.admin_dashboard_stats_comments() : m.admin_dashboard_stats_messages()}
        >
          <div className='flex items-center gap-3 py-2 font-[540]'>
            {avatar}
            <bdi>{name}</bdi>
          </div>
          <p dir='auto' className='mt-2.5 mb-4.5 leading-[1.65] whitespace-pre-wrap'>
            {body}
          </p>
          <small className='block text-admin-sm font-[425] text-muted-foreground [&_a:hover]:underline'>
            {activity.type === 'comment' ? (
              <Link to='/blog/$slug' params={{ slug: activity.postSlug }} search={getCommentLinkParams(activity)}>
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
