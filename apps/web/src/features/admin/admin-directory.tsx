import type { DirectorySearchSchema } from '@detent/api/schema/admin'
import type { OnChangeFn, PaginationState } from '@tanstack/react-table'
import type * as z from 'zod'
import type { AdminCommentListOutput, AdminUserListOutput } from './types'

import { Input } from '@detent/ui/components/input'
import { ResponsiveSelect } from '@detent/ui/components/select'
import { css, cx } from '@detent/ui/css'
import { keepPreviousData, useQuery } from '@tanstack/react-query'
import { useRouter } from '@tanstack/react-router'
import { SearchIcon, XIcon } from 'lucide-react'
import { useEffect, useEffectEvent, useMemo, useRef, useState } from 'react'

import { LoadingStatus } from '@/components/loading-status'
import { QueryErrorMessage } from '@/components/query-error-message'
import { UserAvatar } from '@/components/user-avatar'
import { postIndexOptions } from '@/features/posts/post-index'
import { orpc } from '@/lib/orpc-client'
import { m } from '@/paraglide/messages'
import { getLocale } from '@/paraglide/runtime'

import { DirectoryDetails } from './directory-details'
import { CommentsTable } from './tables/comments/comments-table'
import { UsersTable } from './tables/users/users-table'

type Search = z.infer<typeof DirectorySearchSchema>
type Entry = AdminCommentListOutput['comments'][number] | AdminUserListOutput['users'][number]

const directorySelect = css({
  borderRadius: 'var(--ui-radius)',
  height: '[2.5625rem]',
  backgroundColor: 'background',
  boxShadow: '[0 1px 2px #00000008]',
  _hover: { backgroundColor: 'sidebar-accent' },
  '@media (width >= 701px)': { maxWidth: '[26%]' },
  '@media (width < 361px)': { '& > svg': { right: '1.25' }, '& select': { paddingLeft: '2', paddingRight: '5.5' } },
})

export function AdminDirectory(props: { users: boolean; search: Search }) {
  const { users, search } = props
  const router = useRouter()
  const locale = getLocale()
  const toolbarRef = useRef<HTMLDivElement>(null)
  const paginatingRef = useRef(false)
  const [text, setText] = useState('')
  const [query, setQuery] = useState('')
  const [selected, setSelected] = useState<Entry | null>(null)
  const { tab = 'all', scope = 'all', page = 1, limit = 10, order = 'new' } = search
  const pagination = { pageIndex: page - 1, pageSize: limit }

  const navigate = (next: Search) => {
    void router.navigate({ to: users ? '/admin/users' : '/admin/comments', search: next, replace: true })
  }

  const onPaginationChange: OnChangeFn<PaginationState> = (update) => {
    const next = typeof update === 'function' ? update(pagination) : update
    const size = next.pageSize === 25 || next.pageSize === 50 ? next.pageSize : 10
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
  const accounts = useQuery(
    orpc.admin.user.list.queryOptions({ input, placeholderData: keepPreviousData, enabled: users }),
  )
  const comments = useQuery(
    orpc.admin.comment.list.queryOptions({ input, placeholderData: keepPreviousData, enabled: !users }),
  )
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

  useEffect(() => {
    if (data && !isPlaceholderData && page > Math.max(1, data.pageCount)) {
      void router.navigate({
        to: users ? '/admin/users' : '/admin/comments',
        search: { ...search, page: Math.max(1, data.pageCount) },
        replace: true,
      })
    }
  }, [data, router, users, page, search, isPlaceholderData])

  useEffect(() => {
    if (!data || isPlaceholderData || !paginatingRef.current) return

    paginatingRef.current = false
    const toolbar = toolbarRef.current
    toolbar?.parentElement?.querySelector<HTMLButtonElement>('tbody button')?.focus({ preventScroll: true })
    toolbar?.scrollIntoView({ block: 'start' })
  }, [data, page, limit, isPlaceholderData])

  const tabs = users
    ? [m.admin_all_users(), m.admin_admins(), m.admin_suspended()]
    : [m.admin_all_comments(), m.admin_replies(), m.admin_deleted()]
  const searchLabel = users ? m.admin_user_search() : m.admin_comment_search()
  const entry = selected ?? (search.open ? accounts.data?.users.find((item) => item.id === search.open) : null)
  const author = comments.data?.author?.id === search.user ? comments.data?.author : undefined
  const filtered = query.length > 0 || Boolean(search.user) || tab !== 'all' || scope !== 'all'
  const dates = useMemo(
    () => new Intl.DateTimeFormat(locale, { timeZone: 'UTC', year: 'numeric', month: 'short', day: 'numeric' }),
    [locale],
  )

  function clear() {
    setText('')
    setQuery('')
    navigate({ order, limit })
    toolbarRef.current?.querySelector('input')?.focus()
  }

  return (
    <div
      data-directory={users ? 'users' : 'comments'}
      className={css({ display: 'flex', flexDirection: 'column', minWidth: '0' })}
    >
      <div
        className={css({
          display: 'none',
          color: 'muted-foreground',
          '@media (width < 541px)': {
            display: 'flex',
            gap: '1.25',
            alignItems: 'center',
            minHeight: '5.5',
            marginBottom: '5.5',
            fontSize: 'xs',
            fontWeight: 'book',
            lineHeight: 'xs',
            _before: { borderRadius: 'full', boxSize: '1.75', backgroundColor: 'var(--orange)', content: '""' },
          },
        })}
      >
        {data ? data.totalCount.toLocaleString(locale) : '—'} ·{' '}
        {users ? m.common_labels_users() : m.admin_dashboard_stats_comments()}
      </div>
      <div
        className={css({
          display: 'grid',
          position: 'relative',
          gridTemplateColumns: 'repeat(3, minmax(0, 1fr))',
          borderColor: 'directory.frame',
          borderRadius: '[19px]',
          borderWidth: '1px',
          padding: '2.25',
          color: 'directory.text',
          backgroundImage: '[linear-gradient(110deg, #dededf, #b9b9b9 46%, #dededa 72%, #bcbcbc)]',
          boxShadow: '[inset 0 2px 2px #fff9, inset 0 -2px 2px #0004, 0 2px 2px #0002, 0 9px 18px -10px #0005]',
          isolation: 'isolate',
          '@media (width >= 701px)': { gridTemplateColumns: 'repeat(3, minmax(0, 1fr)) 30%' },
          _before: {
            zIndex: '[calc(10 * -1)]',
            inset: '2',
            position: 'absolute',
            borderColor: 'directory.bezel',
            borderRadius: 'xl',
            borderWidth: '1px',
            backgroundImage:
              '[radial-gradient(circle, #ffffff0c .8px, transparent 1px), linear-gradient(150deg, #28282a, #141415 42%, #0d0d0e)]',
            backgroundSize: '4px 4px, 100% 100%',
            boxShadow: '[0 0 0 1px #0008, 0 1px 1px 1px #fff8, inset 0 3px 5px #000b]',
            content: '""',
          },
          '@media (width < 701px)': {
            borderRadius: '[15px]',
            padding: '1.5',
            _before: { inset: '1.25', borderRadius: '[10px]', content: '""' },
          },
          '& > :not(:first-child)': {
            _after: {
              insetBlock: '[23%]',
              position: 'absolute',
              left: '0',
              width: 'px',
              backgroundColor: 'directory.divider',
              content: '""',
            },
          },
        })}
      >
        {(['all', 'middle', 'flagged'] as const).map((key, index) => (
          <button
            type='button'
            key={key}
            aria-pressed={tab === key}
            className={cx(
              'group',
              css({
                display: 'flex',
                position: 'relative',
                gap: '2.25',
                alignItems: 'flex-start',
                flexDirection: 'column',
                justifyContent: 'space-between',
                borderRadius: 'control',
                minWidth: '0',
                paddingInline: '[clamp(18px, 2.4vw, 38px)]',
                paddingBlock: '[1.3125rem]',
                fontWeight: '[445]',
                lineHeight: '[1.2]',
                textAlign: 'left',
                overflowWrap: 'anywhere',
                _hover: { backgroundColor: 'directory.hover' },
                _focusVisible: { outlineOffset: '[-5px]' },
                '@media (width < 1151px)': { paddingInline: '[2vw]', paddingBlock: '4.25' },
                '@media (width < 701px)': { gap: '1.75', paddingInline: '[3vw]', paddingBlock: '4' },
                '@media (width < 431px)': { paddingInline: '[2.4vw]', paddingBlock: '3.75' },
              }),
            )}
            onClick={() => {
              navigate({ ...search, tab: key, scope: users ? 'all' : scope, page: 1, open: undefined })
            }}
          >
            <span
              className={css({
                display: 'flex',
                gap: '2.25',
                alignItems: 'center',
                color: 'directory.label',
                fontSize: 'admin.md',
                ':where(.group)[aria-pressed=true] &': {
                  color: 'white',
                  _before: {
                    backgroundColor: 'directory.indicator',
                    boxShadow: '[0 0 7px #ff5c1cad, inset 0 1px #ffac77]',
                    content: '""',
                  },
                },
                '@media (width < 1151px)': { fontSize: 'admin.sm' },
                '@media (width < 821px)': { gap: '1.5' },
                '@media (width < 701px)': {
                  gap: '1.25',
                  fontSize: '[clamp(11px, 3vw, 14px)]',
                  letterSpacing: 'subheading',
                  _before: { boxSize: '1.25', content: '""' },
                },
                '@media (width < 431px)': {
                  fontSize: '[11px]',
                  ':where(.group)[aria-pressed=true] &': { color: 'directory.active' },
                  _before: { display: 'none', content: '""' },
                },
                '@media (width < 361px)': { fontSize: '[10px]' },
                _before: {
                  flexShrink: '0',
                  borderRadius: 'full',
                  boxSize: '1.75',
                  backgroundColor: 'directory.switch',
                  boxShadow: '[0 1px 1px #fff3, inset 0 1px 3px #0007]',
                  content: '""',
                },
              })}
            >
              {tabs[index]}
            </span>
            <span
              className={css({
                fontSize: '[clamp(26px, 2.45vw, 39px)]',
                fontVariantNumeric: 'tabular-nums',
                fontWeight: '[530]',
                letterSpacing: 'heading',
                '@media (width < 701px)': { fontSize: '[clamp(23px, 6vw, 30px)]' },
              })}
            >
              {data?.[key].toLocaleString(locale) ?? '—'}
            </span>
          </button>
        ))}
        <div
          className={css({
            display: 'none',
            position: 'relative',
            gap: '2.25',
            alignItems: 'flex-start',
            flexDirection: 'column',
            justifyContent: 'space-between',
            borderRadius: 'control',
            paddingInline: '[clamp(18px, 2.4vw, 38px)]',
            paddingBlock: '[1.3125rem]',
            '@media (width < 1151px)': { paddingInline: '[2vw]', paddingBlock: '4.25' },
            '@media (width >= 701px)': { display: 'flex' },
          })}
        >
          <span
            className={css({
              color: 'directory.label',
              fontSize: 'admin.md',
              fontWeight: '[445]',
              lineHeight: '[1.2]',
              '@media (width < 1151px)': { fontSize: 'admin.sm' },
            })}
          >
            {m.admin_days()}
          </span>
          <div
            className={css({
              display: 'flex',
              gap: '[3.5%]',
              alignItems: 'flex-end',
              width: 'full',
              height: '[clamp(30px, 2.8vw, 42px)]',
            })}
          >
            {data?.days.map((value, index) => {
              const date = new Date(directory.dataUpdatedAt)
              date.setUTCDate(date.getUTCDate() + index + 1 - data.days.length)
              const label = `${dates.format(date)} · ${value.toLocaleString(locale)}`

              return (
                <span
                  key={date.toISOString()}
                  data-daily-count=''
                  title={label}
                  className={css({
                    flex: '1',
                    borderTopLeftRadius: '[1px]',
                    borderTopRightRadius: '[1px]',
                    minHeight: '0.5',
                    backgroundImage: '[linear-gradient(#ff733e, #fc521e)]',
                    opacity: 0.93,
                    boxShadow: '[0 0 8px #ff6d241f]',
                    _hover: { backgroundColor: 'white', backgroundImage: '[none]' },
                  })}
                  style={{ height: `${(100 * value) / Math.max(1, ...data.days)}%` }}
                >
                  <span className={css({ srOnly: true })}>{label}</span>
                </span>
              )
            })}
          </div>
        </div>
      </div>

      <div
        ref={toolbarRef}
        className={css({
          display: 'flex',
          gap: '2.5',
          alignItems: 'center',
          marginBottom: '5.5',
          marginTop: '9',
          scrollMarginTop: '6',
          '@media (width < 821px)': { gap: '2' },
          '@media (width < 701px)': {
            display: 'grid',
            gap: '2.25',
            gridTemplateColumns: 'repeat(2, minmax(0, 1fr))',
            marginBottom: '3.25',
            marginTop: '[1.5625rem]',
          },
          '@media (width < 381px)': {
            ':where(:lang(es), :lang(pt)) &': { gridTemplateColumns: 'repeat(1, minmax(0, 1fr))' },
          },
        })}
      >
        <div
          className={css({
            position: 'relative',
            gridColumn: '1 / -1',
            minWidth: '0',
            '@media (width >= 701px)': { width: '[min(40%, 380px)]', marginRight: 'auto' },
          })}
        >
          <SearchIcon
            aria-hidden='true'
            className={css({
              zIndex: '[1]',
              position: 'absolute',
              left: '3.25',
              top: '[50%]',
              translate: '[0 -50%]',
              boxSize: '4.75',
              color: 'muted-foreground',
              pointerEvents: 'none',
            })}
          />
          <Input
            aria-label={searchLabel}
            type='search'
            maxLength={120}
            className={css({
              borderColor: 'border',
              borderRadius: 'var(--ui-radius)',
              minHeight: '[2.5625rem]',
              paddingLeft: '[2.625rem]',
              paddingRight: '3',
              fontSize: '[.875rem]',
              lineHeight: 'compact',
              backgroundColor: 'background',
              boxShadow: '[0 1px 2px #00000008]',
              _focusVisible: {
                outlineOffset: '[3px]',
                outlineWidth: '2px',
                outlineColor: 'var(--ui-focus)',
                outlineStyle: 'solid',
              },
              '@media (width < 841px)': { fontSize: '[16px]' },
              '@media (width < 701px)': { minHeight: '[2.6875rem]' },
              _pointerCoarse: { fontSize: '[16px]' },
            })}
            placeholder={searchLabel}
            value={text}
            onChange={(event) => {
              setText(event.target.value)
            }}
          />
        </div>
        <ResponsiveSelect
          containerClassName={directorySelect}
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
          containerClassName={directorySelect}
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
          className={css({
            display: 'flex',
            gap: '2.25',
            alignItems: 'center',
            alignSelf: 'flex-start',
            borderColor: 'var(--edge)',
            borderRadius: 'control',
            borderWidth: '1px',
            maxWidth: 'full',
            height: '[2.5625rem]',
            marginBottom: '4',
            paddingInline: '2.5',
            fontSize: 'admin.md',
            fontWeight: 'emphasis',
            backgroundColor: 'background',
            boxShadow: '[0 1px 2px #00000008]',
            _hover: { backgroundColor: 'sidebar-accent' },
          })}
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
            className={css({ borderRadius: '[6px]', boxSize: '[1.5625rem]' })}
          />
          <span dir='auto' className={css({ truncate: true })}>
            {author?.name ?? search.user}
          </span>
          <XIcon aria-hidden='true' className={css({ flexShrink: '0', boxSize: '3.5' })} />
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
      {data && (
        <>
          {'users' in data ? (
            <UsersTable
              users={data.users}
              onClear={filtered ? clear : undefined}
              onOpen={setSelected}
              totalCount={data.totalCount}
              pageCount={Math.max(1, data.pageCount)}
              pagination={pagination}
              onPaginationChange={onPaginationChange}
              isFetching={isFetching}
            />
          ) : (
            <CommentsTable
              comments={data.comments}
              onClear={filtered ? clear : undefined}
              titles={titles}
              onOpen={setSelected}
              totalCount={data.totalCount}
              pageCount={Math.max(1, data.pageCount)}
              pagination={pagination}
              onPaginationChange={onPaginationChange}
              isFetching={isFetching}
            />
          )}
        </>
      )}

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
