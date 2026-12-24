import { css } from '@detent/ui/css'
import { createFileRoute, Outlet, redirect, useHydrated } from '@tanstack/react-router'

import { LoadingStatus } from '@/components/loading-status'
import { getUser } from '@/features/auth/auth.functions'
import { m } from '@/paraglide/messages'

export const Route = createFileRoute('/_main/account')({
  beforeLoad: async () => {
    const user = await getUser()

    if (!user) throw redirect({ to: '/' })

    return { user }
  },
  component: AccountRoute,
})

function AccountRoute() {
  const hydrated = useHydrated()
  const { user } = Route.useRouteContext()

  return (
    <>
      {!hydrated && (
        <section className={css({ maxWidth: 'lg', marginInline: 'auto', paddingInline: '6', paddingBlock: '16' })}>
          <h1 className={css({ fontSize: '2xl', fontWeight: 'medium', lineHeight: '2xl' })}>
            {m.common_labels_account()}
          </h1>
          <p dir='auto' className={css({ marginTop: '3' })}>
            {user.name}
          </p>
          <LoadingStatus />
        </section>
      )}
      <Outlet />
    </>
  )
}
