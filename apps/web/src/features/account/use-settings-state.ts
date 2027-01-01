import type { Session } from '@/server/auth'
import type { SettingsSection } from './settings-dialog'
import type { SitePanel } from './use-site-panels'

import { useCallback, useEffect, useRef, useState } from 'react'
import * as z from 'zod'

import { useLocaleHandoff } from '@/hooks/use-locale-handoff'

const settingsLocale = z.object({
  scrollTop: z.number(),
  fromHeader: z.boolean(),
  reopen: z.boolean(),
  draft: z.object({ userId: z.string(), value: z.string() }).optional(),
})

export function useSettingsState(user?: Session['user'], accountSection?: SettingsSection) {
  const [activePanel, setActivePanel] = useState<SitePanel>(null)
  const [nameDraft, setNameDraft] = useState<{ userId: string; value: string }>()
  const settingsOpen = Boolean(accountSection) || activePanel === 'settings' || activePanel === 'profile'

  const settingsTriggerRef = useRef<HTMLButtonElement>(null)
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
  const section: SettingsSection | null = selection === undefined ? (accountSection ?? null) : selection
  const focusLanguageRef = useRef(Boolean(restored?.reopen))

  const setPanel = useCallback((next: SitePanel) => {
    // Choose the tab on entry so the outgoing panel stays intact through its exit animation.
    if (next === 'settings' || next === 'profile') {
      setSelection(next === 'profile' ? 'profile' : null)
      fromHeaderRef.current = document.activeElement === settingsTriggerRef.current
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
        settingsTriggerRef.current?.focus({ preventScroll: true })
      }

      setPanel('settings')
      setSelection('general')
    })

    return () => {
      cancelAnimationFrame(frame)
    }
  }, [restored, setPanel])

  return {
    settingsTriggerRef,
    activePanel,
    setPanel,
    settings: {
      open: settingsOpen,
      section,
      focusLanguageRef,
      user,
      draft: nameDraft?.userId === user?.id ? nameDraft?.value : undefined,
      onDraftChange: setNameDraft,
      onSectionChange: setSelection,
      onClose: () => {
        setPanel(null)
      },
    },
  }
}
