import { createFileRoute, Outlet, redirect } from '@tanstack/react-router'

import { AdminLayout } from '@/features/admin/admin-layout'
import { getUser } from '@/features/auth/auth.functions'

export const Route = createFileRoute('/admin')({
  beforeLoad: async () => {
    const user = await getUser()

    if (user?.role !== 'admin') {
      throw redirect({ to: '/' })
    }

    return { user }
  },
  component: RouteComponent,
})

function RouteComponent() {
  return (
    <AdminLayout>
      <Outlet />
    </AdminLayout>
  )
}
