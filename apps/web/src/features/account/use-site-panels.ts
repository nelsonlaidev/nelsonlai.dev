import type { SettingsSection } from './settings-dialog'

import { authClient } from '@nelsonlaidev/auth/client'
import { useMatch, useRouter, useRouterState } from '@tanstack/react-router'
import { useCallback, useEffect, useRef, useState } from 'react'
import * as z from 'zod'

import { useLocaleHandoff } from '@/features/posts/use-locale-handoff'

export type SitePanel = 'search' | 'settings' | 'profile' | 'mobile' | null

const accountPaths = {
  profile: '/account',
  notifications: '/account/settings',
  sessions: '/account/sessions',
} as const

const settingsLocale = z.object({
  scrollTop: z.number(),
  fromHeader: z.boolean(),
  reopen: z.boolean(),
  draft: z.object({ userId: z.string(), value: z.string() }).optional(),
})

export function useSitePanels() {
  const router = useRouter()
  const [activePanel, setActivePanel] = useState<SitePanel>(null)
  const account = useMatch({ from: '/_main/account', shouldThrow: false })
  const accountSection = useRouterState({
    select: ({ location }): keyof typeof accountPaths => {
      if (location.pathname === accountPaths.notifications) return 'notifications'
      if (location.pathname === accountPaths.sessions) return 'sessions'
      return 'profile'
    },
  })
  const [nameDraft, setNameDraft] = useState<{ userId: string; value: string }>()
  const { data: session, isPending } = authClient.useSession()
  const user = isPending ? account?.context.user : session?.user
  const settingsOpen = Boolean(account) || activePanel === 'settings' || activePanel === 'profile'

  const fromHeaderRef = useRef(false)
  const restored: z.infer<typeof settingsLocale> | null = useLocaleHandoff('nl.settings.locale', settingsLocale, () => {
    const reopen: boolean = settingsOpen && (!section || section === 'general')
    const draft = nameDraft?.userId === user?.id ? nameDraft : undefined
    if (!reopen && !draft) return

    return { scrollTop: globalThis.scrollY, fromHeader: fromHeaderRef.current, reopen, draft }
  })
  const [selection, setSelection] = useState<SettingsSection | null | undefined>(
    restored?.reopen ? 'general' : undefined,
  )
  const section: SettingsSection | null = selection === undefined && account ? accountSection : (selection ?? null)
  const focusLanguageRef = useRef(Boolean(restored?.reopen))

  const setPanel = useCallback((next: SitePanel) => {
    // Choose the tab on entry so the outgoing panel stays intact through its exit animation.
    if (next === 'settings' || next === 'profile') {
      setSelection(next === 'profile' ? 'profile' : null)
      fromHeaderRef.current = Boolean(document.activeElement?.matches('#settings-trigger'))
    }

    setActivePanel(next)
  }, [])

  useEffect(() => {
    if (!restored) return

    const frame = requestAnimationFrame(() => {
      setNameDraft(restored.draft)
      if (!restored.reopen) return

      globalThis.scrollTo({ top: restored.scrollTop, behavior: 'instant' })
      if (restored.fromHeader) {
        document.querySelector<HTMLButtonElement>('#settings-trigger')?.focus({ preventScroll: true })
      }

      setPanel('settings')
      setSelection('general')
    })

    return () => {
      cancelAnimationFrame(frame)
    }
  }, [restored, setPanel])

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
  }, [account, router, setPanel])

  return {
    activePanel,
    setPanel,
    account,
    settings: {
      open: settingsOpen,
      section,
      focusLanguageRef,
      user,
      draft: nameDraft?.userId === user?.id ? nameDraft?.value : undefined,
      onDraftChange: setNameDraft,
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
