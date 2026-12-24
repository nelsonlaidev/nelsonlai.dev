import { css } from '@detent/ui/css'
import { createFileRoute } from '@tanstack/react-router'

import { AdminDashboard } from '@/features/admin/admin-dashboard'
import { AdminPageHeader } from '@/features/admin/admin-page-header'
import { createPrivateSeoHead } from '@/lib/seo'
import { m } from '@/paraglide/messages'
import { getLocale } from '@/paraglide/runtime'

export const Route = createFileRoute('/admin/')({
  validateSearch: (search): { filter?: 'comments' | 'messages' } =>
    search.filter === 'messages' || search.filter === 'comments' ? { filter: search.filter } : {},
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
    <div className={css({ '& > :where(:not(:last-child))': { marginBlockEnd: '6' } })}>
      <AdminPageHeader title={m.admin_overview()} description={m.admin_dashboard_description()} />
      <AdminDashboard />
    </div>
  )
}
