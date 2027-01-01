import type { SettingsSection } from './settings-dialog'

import { useMatch, useRouter, useRouterState } from '@tanstack/react-router'
import { useEffect } from 'react'

import { authClient } from '@/lib/auth-client'

import { useSettingsState } from './use-settings-state'

export type SitePanel = 'search' | 'settings' | 'profile' | 'mobile' | null

const accountPaths = {
  profile: '/account',
  notifications: '/account/settings',
  sessions: '/account/sessions',
} as const

export function useSitePanels() {
  const router = useRouter()
  const account = useMatch({ from: '/_main/account', shouldThrow: false })
  const accountSection = useRouterState({
    select: ({ location }): keyof typeof accountPaths => {
      if (location.pathname === accountPaths.notifications) return 'notifications'
      if (location.pathname === accountPaths.sessions) return 'sessions'
      return 'profile'
    },
  })
  const { data: session, isPending } = authClient.useSession()
  const user = isPending ? account?.context.user : session?.user
  const { activePanel, setPanel, settings, settingsTriggerRef } = useSettingsState(
    user,
    account ? accountSection : undefined,
  )
  const { onDraftChange: setNameDraft, onSectionChange: setSelection } = settings

  useEffect(() => {
    return router.subscribe('onBeforeNavigate', ({ hrefChanged, pathChanged, toLocation }) => {
      if (!hrefChanged) return
      if (account && Object.values(accountPaths).some((path) => path === toLocation.pathname)) return
      if (pathChanged) {
        setNameDraft(undefined)
        setSelection(undefined)
      }
      setPanel(null)
    })
  }, [account, router, setPanel, setNameDraft, setSelection])

  return {
    activePanel,
    setPanel,
    account,
    settingsTriggerRef,
    settings: {
      ...settings,
      onSectionChange: (next: SettingsSection | null) => {
        setSelection(next)
        if (account && next && next !== 'general' && next !== 'reading' && accountSection !== next) {
          void router.navigate({ to: accountPaths[next], replace: true, viewTransition: false })
        }
      },
      onClose: () => {
        if (account) void router.navigate({ to: '/', replace: true })
        else setPanel(null)
      },
    },
  }
}
