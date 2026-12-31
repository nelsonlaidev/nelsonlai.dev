import { AdminTrendChart as Monitor, periods } from '@nelsonlaidev/devices/nl09'
import { useQuery } from '@tanstack/react-query'
import { useState } from 'react'

import { LoadingStatus } from '@/components/loading-status'
import { QueryErrorMessage } from '@/components/query-error-message'
import { orpc } from '@/lib/orpc-client'
import { m } from '@/paraglide/messages'
import { getLocale } from '@/paraglide/runtime'

export function AdminTrendChart() {
  const [periodIndex, setPeriodIndex] = useState(1)
  const days = periods[periodIndex] ?? 30
  const query = useQuery(
    orpc.admin.trends.queryOptions({
      input: { days, timezone: 'Asia/Hong_Kong' },
    }),
  )

  return (
    <Monitor
      periodIndex={periodIndex}
      onPeriodChange={setPeriodIndex}
      data={query.data}
      locale={getLocale()}
      labels={{
        bar: m.admin_bar(),
        daily: m.admin_daily(),
        dashboardStatsComments: m.admin_dashboard_stats_comments(),
        dashboardStatsMessages: m.admin_dashboard_stats_messages(),
        dashboardTrendsLastNDays: m.admin_dashboard_trends_last_n_days,
        dashboardTrendsNoData: m.admin_dashboard_trends_no_data(),
        dashboardTrendsTitle: m.admin_dashboard_trends_title(),
        hint: m.admin_hint(),
        line: m.admin_line(),
        range: m.admin_range(),
      }}
      status={
        <>
          {query.isPending && <LoadingStatus />}
          {query.isLoadingError && (
            <QueryErrorMessage query={query} message={m.error_failed_to_fetch_dashboard_data()} />
          )}
        </>
      }
    />
  )
}
