import { css } from '@detent/ui/css'
import { useQuery } from '@tanstack/react-query'
import { EyeIcon, HeartIcon, MessageSquareIcon, MessagesSquareIcon, UsersIcon } from 'lucide-react'

import { QueryErrorMessage } from '@/components/query-error-message'
import { orpc } from '@/lib/orpc-client'
import { m } from '@/paraglide/messages'
import { getLocale } from '@/paraglide/runtime'

const STAT_ITEMS = [
  { label: m.common_labels_users, icon: UsersIcon, field: 'totalUsers' },
  { label: m.admin_dashboard_stats_comments, icon: MessagesSquareIcon, field: 'totalComments' },
  { label: m.admin_dashboard_stats_views, icon: EyeIcon, field: 'totalViews' },
  { label: m.admin_dashboard_stats_likes, icon: HeartIcon, field: 'totalLikes' },
  { label: m.admin_dashboard_stats_messages, icon: MessageSquareIcon, field: 'totalMessages' },
] as const

export function AdminStatsCards() {
  const query = useQuery(orpc.admin.stats.queryOptions())

  if (query.isLoadingError) {
    return (
      <QueryErrorMessage
        query={query}
        message={m.error_failed_to_fetch_dashboard_data()}
        className={css({ color: 'destructive', fontSize: 'sm', lineHeight: 'sm' })}
      />
    )
  }

  return (
    <dl
      className={css({
        display: 'grid',
        gridTemplateColumns: 'repeat(5, minmax(0, 1fr))',
        marginBottom: '[clamp(28px, 2.75vw, 44px)]',
        '@media (width < 701px)': {
          gridTemplateColumns: 'repeat(3, minmax(0, 1fr))',
          rowGap: '4.25',
          marginBottom: '6',
        },
      })}
      aria-busy={query.isPending}
    >
      {STAT_ITEMS.map((item) => (
        <div
          key={item.field}
          className={css({
            borderLeftWidth: '1px',
            minWidth: '0',
            paddingLeft: '[clamp(20px, 2.8vw, 48px)]',
            _first: { borderWidth: '0px', paddingLeft: '0' },
            '@media (width < 1121px)': { paddingLeft: '[1.9vw]' },
            '@media (width < 701px)': {
              paddingLeft: '[3vw]',
              '&:nth-child(4)': { borderWidth: '0px', paddingLeft: '0' },
            },
            '@media (width < 386px)': { paddingLeft: '[2vw]' },
          })}
        >
          <dt
            className={css({
              display: 'flex',
              gap: '2',
              alignItems: 'center',
              color: 'muted-foreground',
              fontWeight: '[465]',
              '@media (width < 1121px)': { fontSize: 'admin.md' },
              '@media (width < 701px)': { gap: '1.25', fontSize: '[clamp(12px, 3vw, 14px)]' },
              '@media (width < 386px)': { gap: '0.75', fontSize: '[11px]' },
            })}
          >
            <item.icon
              aria-hidden='true'
              className={css({ flexShrink: '0', boxSize: '4.75', '@media (width < 701px)': { boxSize: '4' } })}
            />
            {item.label()}
          </dt>
          <dd
            className={css({
              marginTop: '2.25',
              fontSize: '[clamp(31px, 2.68vw, 44px)]',
              fontWeight: '[565]',
              letterSpacing: '[-.054em]',
              lineHeight: '[1.12]',
              '@media (width < 701px)': { marginTop: '1', fontSize: '[clamp(23px, 6.4vw, 30px)]' },
            })}
          >
            {query.data?.[item.field].toLocaleString(getLocale()) ?? '—'}
          </dd>
        </div>
      ))}
    </dl>
  )
}
