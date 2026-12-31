import type { DirectorySearchSchema } from '@nelsonlaidev/api/schema/admin'
import type { OnChangeFn, PaginationState } from '@tanstack/react-table'
import type * as z from 'zod'
import type { DirectoryEntry } from './types'

import { directoryPageSizes, directoryTabs } from '@nelsonlaidev/api/schema/admin'
import { cn } from '@nelsonlaidev/ui/cn'
import { Input } from '@nelsonlaidev/ui/components/input'
import { ResponsiveSelect } from '@nelsonlaidev/ui/components/select'
import { useQuery } from '@tanstack/react-query'
import { useHydrated, useRouter } from '@tanstack/react-router'
import { SearchIcon, XIcon } from 'lucide-react'
import { useCallback, useEffect, useEffectEvent, useMemo, useRef, useState } from 'react'

import { LoadingStatus } from '@/components/loading-status'
import { QueryErrorMessage } from '@/components/query-error-message'
import { UserAvatar } from '@/components/user-avatar'
import { postIndexOptions } from '@/features/posts/post-index'
import { orpc } from '@/lib/orpc-client'
import { m } from '@/paraglide/messages'
import { getLocale } from '@/paraglide/runtime'

import { DirectoryDetails } from './directory-details'
import { AdminDataTable } from './tables/admin-data-table'
import { getCommentColumns } from './tables/comment-columns'
import { getUserColumns } from './tables/user-columns'

type Search = z.infer<typeof DirectorySearchSchema>

export function AdminDirectory(props: { users: boolean; search: Search }) {
  const { users, search } = props
  const hydrated = useHydrated()
  const router = useRouter()
  const locale = getLocale()
  const toolbarRef = useRef<HTMLDivElement>(null)
  const paginatingRef = useRef(false)
  const [text, setText] = useState('')
  const [query, setQuery] = useState('')
  const [selected, setSelected] = useState<DirectoryEntry | null>(null)
  const { tab = 'all', scope = 'all', page = 1, limit = directoryPageSizes[0], order = 'new' } = search
  const pagination = { pageIndex: page - 1, pageSize: limit }

  const route = users ? '/admin/users' : '/admin/comments'
  const navigate = useCallback(
    (next: Search) => {
      void router.navigate({ to: route, search: next, replace: true })
    },
    [router, route],
  )

  const onPaginationChange: OnChangeFn<PaginationState> = (update) => {
    const next = typeof update === 'function' ? update(pagination) : update
    const size = directoryPageSizes.find((value) => value === next.pageSize) ?? directoryPageSizes[0]
    paginatingRef.current = true
    navigate({ ...search, limit: size, page: size === limit ? next.pageIndex + 1 : 1 })
  }

  const applySearch = useEffectEvent((value: string) => {
    if (value === query) return

    setQuery(value)
    if (page !== 1 || search.open) navigate({ ...search, page: 1, open: undefined })
  })

  // Keep free text (especially email addresses) out of browser history and URLs.
  useEffect(() => {
    const id = setTimeout(() => {
      applySearch(text)
    }, 250)
    return () => {
      clearTimeout(id)
    }
  }, [text])

  const input = { ...search, page, limit, query }
  const totals = useQuery(
    (users ? orpc.admin.user.totals : orpc.admin.comment.totals).queryOptions({ staleTime: 60_000 }),
  )
  const accounts = useQuery(orpc.admin.user.list.queryOptions({ input, enabled: users }))
  const comments = useQuery(orpc.admin.comment.list.queryOptions({ input, enabled: !users }))
  const { data: posts } = useQuery({
    ...postIndexOptions(locale),
    enabled: !users,
  })

  const titles = useMemo(() => new Map(posts?.map((post) => [post.slug, post.title])), [posts])
  const postOptions = useMemo(() => {
    const options = Array.from(titles, ([value, label]) => ({ value, label }))
    if (scope !== 'all' && !titles.has(scope)) options.unshift({ value: scope, label: scope })

    return options
  }, [scope, titles])

  const directory = users ? accounts : comments
  const { data, isFetching, isPlaceholderData } = directory
  const pageCount = Math.max(1, data?.pageCount ?? 0)

  useEffect(() => {
    if (!data || isPlaceholderData || page <= pageCount) return
    navigate({ ...search, page: pageCount })
  }, [data, isPlaceholderData, page, pageCount, navigate, search])

  useEffect(() => {
    if (!data || isPlaceholderData || !paginatingRef.current) return

    paginatingRef.current = false
    const toolbar = toolbarRef.current
    toolbar?.parentElement?.querySelector<HTMLButtonElement>('tbody button')?.focus({ preventScroll: true })
    toolbar?.scrollIntoView({ block: 'start' })
  }, [data, page, limit, isPlaceholderData])

  const tabs = users
    ? ([
        { key: 'all', label: m.admin_all_users() },
        { key: directoryTabs.admins, label: m.admin_admins() },
        { key: directoryTabs.suspended, label: m.admin_suspended() },
      ] as const)
    : ([
        { key: 'all', label: m.admin_all_comments() },
        { key: directoryTabs.replies, label: m.admin_replies() },
        { key: directoryTabs.deleted, label: m.admin_deleted() },
      ] as const)
  const searchLabel = users ? m.admin_user_search() : m.admin_comment_search()
  const entry = selected ?? (search.open ? accounts.data?.users.find((item) => item.id === search.open) : null)
  const author = comments.data?.author?.id === search.user ? comments.data?.author : undefined
  const filtered = Boolean(search.open) || query.length > 0 || Boolean(search.user) || tab !== 'all' || scope !== 'all'
  const maximum = Math.max(1, ...(totals.data?.days.map((day) => day.value) ?? []))
  const dates = useMemo(
    () => new Intl.DateTimeFormat(locale, { timeZone: 'UTC', year: 'numeric', month: 'short', day: 'numeric' }),
    [locale],
  )

  const userColumns = useMemo(() => getUserColumns(), [])
  const commentColumns = useMemo(() => getCommentColumns(titles), [titles])
  const tableProps = {
    onClear: filtered ? clearFilters : undefined,
    onOpen: setSelected,
    totalCount: data?.totalCount ?? 0,
    pageCount,
    pagination,
    onPaginationChange,
    isFetching,
  }

  function clearFilters() {
    setText('')
    setQuery('')
    navigate({ order, limit })
    toolbarRef.current?.querySelector('input')?.focus()
  }

  return (
    <div data-directory={users ? 'users' : 'comments'} className='flex min-w-0 flex-col'>
      <div className='hidden text-muted-foreground max-[541px]:mb-5.5 max-[541px]:flex max-[541px]:min-h-5.5 max-[541px]:items-center max-[541px]:gap-1.25 max-[541px]:text-xs max-[541px]:font-book max-[541px]:before:size-1.75 max-[541px]:before:rounded-full max-[541px]:before:bg-orange'>
        {data ? data.totalCount.toLocaleString(locale) : '—'} ·{' '}
        {users ? m.common_labels_users() : m.admin_dashboard_stats_comments()}
      </div>
      <div
        className={cn(
          'relative isolate grid grid-cols-3 rounded-[19px] border border-[#989897] p-2.25 text-[#fafaf8] min-[701px]:grid-cols-[repeat(3,minmax(0,1fr))_30%]',
          'bg-[linear-gradient(110deg,#dededf,#b9b9b9_46%,#dededa_72%,#bcbcbc)] shadow-[inset_0_2px_2px_#fff9,inset_0_-2px_2px_#0004,0_2px_2px_#0002,0_9px_18px_-10px_#0005]',
          'before:absolute before:inset-2 before:-z-10 before:rounded-xl before:border before:border-[#282828]',
          'before:bg-[radial-gradient(circle,#ffffff0c_.8px,transparent_1px),linear-gradient(150deg,#28282a,#141415_42%,#0d0d0e)] before:bg-size-[4px_4px,100%_100%]',
          'before:shadow-[0_0_0_1px_#0008,0_1px_1px_1px_#fff8,inset_0_3px_5px_#000b]',
          'max-[701px]:rounded-[15px] max-[701px]:p-1.5 max-[701px]:before:inset-1.25 max-[701px]:before:rounded-[10px]',
          '[&>*:not(:first-child)]:after:absolute [&>*:not(:first-child)]:after:inset-y-[23%] [&>*:not(:first-child)]:after:left-0 [&>*:not(:first-child)]:after:w-px [&>*:not(:first-child)]:after:bg-[#ffffff29]',
        )}
      >
        {tabs.map(({ key, label }) => (
          <button
            type='button'
            key={key}
            aria-pressed={tab === key}
            className='group relative flex min-w-0 flex-col items-start justify-between gap-2.25 rounded-control px-[clamp(18px,2.4vw,38px)] py-5.25 text-left leading-[1.2] font-[445] wrap-anywhere hover:bg-[#ffffff0a] focus-visible:-outline-offset-5! max-[1151px]:px-[2vw] max-[1151px]:py-4.25 max-[701px]:gap-1.75 max-[701px]:px-[3vw] max-[701px]:py-4 max-[431px]:px-[2.4vw] max-[431px]:py-3.75'
            onClick={() => {
              navigate({ ...search, tab: key, scope: users ? 'all' : scope, page: 1, open: undefined })
            }}
          >
            <span
              className={cn(
                'flex items-center gap-2.25 text-admin-md text-[#c8c8c8] group-aria-pressed:text-white max-[1151px]:text-admin-sm max-[821px]:gap-1.5 max-[701px]:gap-1.25 max-[701px]:text-[clamp(11px,3vw,14px)] max-[701px]:tracking-subheading max-[431px]:text-[11px] max-[431px]:group-aria-pressed:text-[#ff8451] max-[361px]:text-[10px]',
                'before:size-1.75 before:shrink-0 before:rounded-full before:bg-[#484849] before:shadow-[0_1px_1px_#fff3,inset_0_1px_3px_#0007] max-[701px]:before:size-1.25 max-[431px]:before:hidden',
                'group-aria-pressed:before:bg-[#ff652d] group-aria-pressed:before:shadow-[0_0_7px_#ff5c1cad,inset_0_1px_#ffac77]',
              )}
            >
              {label}
            </span>
            <span className='text-[clamp(26px,2.45vw,39px)] font-[530] tracking-heading tabular-nums max-[701px]:text-[clamp(23px,6vw,30px)]'>
              {totals.data?.[key].toLocaleString(locale) ?? '—'}
            </span>
          </button>
        ))}
        <div className='relative hidden flex-col items-start justify-between gap-2.25 rounded-control px-[clamp(18px,2.4vw,38px)] py-5.25 max-[1151px]:px-[2vw] max-[1151px]:py-4.25 min-[701px]:flex'>
          <span className='text-admin-md/[1.2] font-[445] text-[#c8c8c8] max-[1151px]:text-admin-sm'>
            {m.admin_days()}
          </span>
          <div className='flex h-[clamp(30px,2.8vw,42px)] w-full items-end gap-[3.5%]'>
            {totals.data?.days.map(({ date, value }) => {
              const label = `${dates.format(new Date(date))} · ${value.toLocaleString(locale)}`

              return (
                <span
                  key={date}
                  data-daily-count=''
                  title={label}
                  className='min-h-0.5 flex-1 rounded-t-[1px] bg-[linear-gradient(#ff733e,#fc521e)] opacity-93 shadow-[0_0_8px_#ff6d241f] hover:bg-white hover:bg-none'
                  style={{ height: `${(100 * value) / maximum}%` }}
                >
                  <span className='sr-only'>{label}</span>
                </span>
              )
            })}
          </div>
        </div>
      </div>

      <div
        ref={toolbarRef}
        className='mt-9 mb-5.5 flex scroll-mt-6 items-center gap-2.5 max-[821px]:gap-2 max-[701px]:mt-6.25 max-[701px]:mb-3.25 max-[701px]:grid max-[701px]:grid-cols-2 max-[701px]:gap-2.25 max-[381px]:in-[:is(:lang(es),:lang(pt))]:grid-cols-1'
      >
        <div className='relative col-span-full min-w-0 min-[701px]:mr-auto min-[701px]:w-[min(40%,380px)]'>
          <SearchIcon
            aria-hidden='true'
            className='pointer-events-none absolute top-1/2 left-3.25 z-1 size-4.75 -translate-y-1/2 text-muted-foreground'
          />
          <Input
            aria-label={searchLabel}
            type='search'
            disabled={!hydrated}
            maxLength={120}
            className='min-h-10.25 rounded-control border-border bg-background! pr-3 pl-10.5! text-[.875rem]/compact! shadow-[0_1px_2px_#00000008] focus-visible:outline-2! focus-visible:outline-offset-[3px]! focus-visible:outline-ring! max-[841px]:text-[16px]! max-[701px]:min-h-10.75 pointer-coarse:text-[16px]!'
            placeholder={searchLabel}
            value={text}
            onChange={(event) => {
              setText(event.target.value)
            }}
          />
        </div>
        <ResponsiveSelect
          containerClassName='h-10.25 rounded-control bg-background shadow-[0_1px_2px_#00000008] hover:bg-sidebar-accent min-[701px]:max-w-[26%] max-[361px]:[&>svg]:right-1.25 max-[361px]:[&_select]:pr-5.5 max-[361px]:[&_select]:pl-2'
          aria-label={m.admin_filter()}
          value={scope}
          options={[
            { value: 'all', label: users ? m.admin_accounts() : m.admin_posts() },
            ...(users
              ? [
                  { value: 'active', label: m.admin_active() },
                  { value: 'members', label: m.admin_members() },
                ]
              : postOptions),
          ]}
          onValueChange={(value) => {
            navigate({ ...search, tab: users ? 'all' : tab, page: 1, scope: value, open: undefined })
          }}
        />
        <ResponsiveSelect
          containerClassName='h-10.25 rounded-control bg-background shadow-[0_1px_2px_#00000008] hover:bg-sidebar-accent min-[701px]:max-w-[26%] max-[361px]:[&>svg]:right-1.25 max-[361px]:[&_select]:pr-5.5 max-[361px]:[&_select]:pl-2'
          aria-label={m.admin_sort()}
          value={order}
          options={[
            { value: 'new', label: m.admin_newest() },
            { value: 'old', label: m.admin_oldest() },
            { value: 'az', label: m.admin_az() },
          ]}
          onValueChange={(value) => {
            navigate({ ...search, page: 1, order: value === 'old' || value === 'az' ? value : 'new' })
          }}
        />
      </div>

      {!users && search.user && (
        <button
          type='button'
          aria-label={`${m.admin_clear()} · ${author?.name ?? search.user}`}
          className='mb-4 flex h-10.25 max-w-full items-center gap-2.25 self-start rounded-control border border-edge bg-background px-2.5 text-admin-md font-emphasis shadow-[0_1px_2px_#00000008] hover:bg-sidebar-accent'
          onClick={() => {
            navigate({ ...search, page: 1, user: undefined })
            toolbarRef.current?.querySelector('input')?.focus()
          }}
        >
          <UserAvatar
            id={search.user}
            name={author?.name ?? search.user}
            avatarSeed={author?.avatarSeed}
            author={author?.role === 'admin'}
            aria-hidden='true'
            className='size-6.25 rounded-[6px]'
          />
          <span dir='auto' className='truncate'>
            {author?.name ?? search.user}
          </span>
          <XIcon aria-hidden='true' className='size-3.5 shrink-0' />
        </button>
      )}

      {directory.isLoadingError && (
        <QueryErrorMessage
          role='alert'
          query={directory}
          message={users ? m.error_failed_to_fetch_users_data() : m.error_failed_to_fetch_comments_data()}
        />
      )}
      {directory.isPending && <LoadingStatus />}
      {data &&
        ('users' in data ? (
          <AdminDataTable
            {...tableProps}
            data={data.users}
            columns={userColumns}
            detailLabel={m.admin_user_info()}
            label={m.common_labels_users()}
            emptyMessage={m.admin_users_table_empty()}
          />
        ) : (
          <AdminDataTable
            {...tableProps}
            data={data.comments}
            columns={commentColumns}
            detailLabel={m.admin_comment_info()}
            label={m.admin_dashboard_stats_comments()}
            emptyMessage={m.admin_comments_table_empty()}
          />
        ))}

      {entry && (
        <DirectoryDetails
          entry={entry}
          postTitle={'postSlug' in entry ? titles.get(entry.postSlug) : undefined}
          onClose={() => {
            setSelected(null)
            if (search.open) navigate({ ...search, open: undefined })
          }}
        />
      )}
    </div>
  )
}
