import { DirectorySearchSchema } from '@nelsonlaidev/api/schema/admin'
import { createFileRoute } from '@tanstack/react-router'

import { AdminDirectory } from '@/features/admin/admin-directory'
import { AdminPageHeader } from '@/features/admin/admin-page-header'
import { createPrivateSeoHead } from '@/lib/seo'
import { m } from '@/paraglide/messages'
import { getLocale } from '@/paraglide/runtime'

export const Route = createFileRoute('/admin/comments')({
  validateSearch: (search) => DirectorySearchSchema.safeParse(search).data ?? {},
  head: () =>
    createPrivateSeoHead({
      title: m.admin_dashboard_stats_comments(),
      description: m.admin_page_header_comments_description(),
      pathname: '/admin/comments',
      locale: getLocale(),
    }),
  component: RouteComponent,
})

function RouteComponent() {
  return (
    <>
      <AdminPageHeader
        title={m.admin_dashboard_stats_comments()}
        description={m.admin_page_header_comments_description()}
      />
      <AdminDirectory users={false} search={Route.useSearch()} />
    </>
  )
}
