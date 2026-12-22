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
        <section className='mx-auto max-w-lg px-6 py-16'>
          <h1 className='text-2xl font-medium'>{m.common_labels_account()}</h1>
          <p dir='auto' className='mt-3'>
            {user.name}
          </p>
          <LoadingStatus />
        </section>
      )}
      <Outlet />
    </>
  )
}
