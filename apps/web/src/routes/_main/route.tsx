import { createFileRoute, Outlet } from '@tanstack/react-router'

import { MainLayout } from '@/components/main-layout'
import { projectSearch } from '@/features/projects/project-navigation'

export const Route = createFileRoute('/_main')({
  validateSearch: projectSearch,
  component: RouteComponent,
})

function RouteComponent() {
  return (
    <MainLayout>
      <Outlet />
    </MainLayout>
  )
}
