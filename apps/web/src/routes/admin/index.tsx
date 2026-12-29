import { RecentActivityInputSchema } from '@nelsonlaidev/api/schema/admin'
import { createFileRoute } from '@tanstack/react-router'

import { AdminDashboard } from '@/features/admin/admin-dashboard'
import { AdminPageHeader } from '@/features/admin/admin-page-header'
import { createPrivateSeoHead } from '@/lib/seo'
import { m } from '@/paraglide/messages'
import { getLocale } from '@/paraglide/runtime'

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
      <AdminDashboard />
    </div>
  )
}
