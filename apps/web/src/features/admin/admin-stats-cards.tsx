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
        className='text-sm text-destructive'
      />
    )
  }

  return (
    <dl
      className='mb-[clamp(28px,2.75vw,44px)] grid grid-cols-5 max-[701px]:mb-6 max-[701px]:grid-cols-3 max-[701px]:gap-y-4.25'
      aria-busy={query.isPending}
    >
      {STAT_ITEMS.map((item) => (
        <div
          key={item.field}
          className='min-w-0 border-l pl-[clamp(20px,2.8vw,48px)] first:border-0 first:pl-0 max-[1121px]:pl-[1.9vw] max-[701px]:pl-[3vw] max-[701px]:nth-4:border-0 max-[701px]:nth-4:pl-0 max-[386px]:pl-[2vw]'
        >
          <dt className='flex items-center gap-2 font-[465] text-muted-foreground max-[1121px]:text-[14px] max-[701px]:gap-1.25 max-[701px]:text-[clamp(12px,3vw,14px)] max-[386px]:gap-0.75 max-[386px]:text-[11px]'>
            <item.icon aria-hidden='true' className='size-4.75 shrink-0 max-[701px]:size-4' />
            {item.label()}
          </dt>
          <dd className='mt-2.25 text-[clamp(31px,2.68vw,44px)] leading-[1.12] font-[565] tracking-[-.054em] max-[701px]:mt-1 max-[701px]:text-[clamp(23px,6.4vw,30px)]'>
            {query.data?.[item.field].toLocaleString(getLocale()) ?? '—'}
          </dd>
        </div>
      ))}
    </dl>
  )
}
