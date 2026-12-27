import { DirectorySearchSchema } from '@nelsonlaidev/api/schema/admin'
import { createFileRoute } from '@tanstack/react-router'

import { AdminDirectory } from '@/features/admin/admin-directory'
import { AdminPageHeader } from '@/features/admin/admin-page-header'
import { createPrivateSeoHead } from '@/lib/seo'
import { m } from '@/paraglide/messages'
import { getLocale } from '@/paraglide/runtime'

export const Route = createFileRoute('/admin/users')({
  validateSearch: (search) => DirectorySearchSchema.safeParse(search).data ?? {},
  head: () =>
    createPrivateSeoHead({
      title: m.common_labels_users(),
      description: m.admin_page_header_users_description(),
      pathname: '/admin/users',
      locale: getLocale(),
    }),
  component: RouteComponent,
})

function RouteComponent() {
  return (
    <>
      <AdminPageHeader title={m.common_labels_users()} description={m.admin_page_header_users_description()} />
      <AdminDirectory users={true} search={Route.useSearch()} />
    </>
  )
}
