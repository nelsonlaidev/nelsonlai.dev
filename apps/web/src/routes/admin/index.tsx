import { createFileRoute } from '@tanstack/react-router'

import { AdminPageHeader } from '@/features/admin/admin-page-header'
import { AdminRecentActivity } from '@/features/admin/admin-recent-activity'
import { AdminStatsCards } from '@/features/admin/admin-stats-cards'
import { AdminTrendChart } from '@/features/admin/admin-trend-chart'
import { createPrivateSeoHead } from '@/lib/seo'
import { m } from '@/paraglide/messages'
import { getLocale } from '@/paraglide/runtime'
import { RecentActivityInputSchema } from '@/schemas/admin'

export const Route = createFileRoute('/admin/')({
  validateSearch: (search) => RecentActivityInputSchema.safeParse(search).data ?? {},
  head: () =>
    createPrivateSeoHead({
      title: m.admin_overview(),
      description: m.admin_dashboard_description(),
      pathname: '/admin',
      locale: getLocale(),
    }),
  component: RouteComponent,
})

function RouteComponent() {
  return (
    <div className='space-y-6'>
      <AdminPageHeader title={m.admin_overview()} description={m.admin_dashboard_description()} />
      <AdminStatsCards />
      <AdminTrendChart />
      <AdminRecentActivity />
    </div>
  )
}
