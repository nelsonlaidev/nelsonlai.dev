import { createContext, useEffect, useMemo, useRef, useState } from 'react'
import * as z from 'zod'

import { useLocaleHandoff } from '@/hooks/use-locale-handoff'

const key = 'nl.replies.locale'
const handoff = z.object({
  scope: z.string(),
  userId: z.string().optional(),
  activeId: z.string().optional(),
  texts: z.array(z.tuple([z.string(), z.string()])),
})

type ReplyDraftsProps = {
  scope: string
  userId?: string
  pending: boolean
  allowAnonymous?: boolean
  children: React.ReactNode
}

export const ReplyDraftContext = createContext<{
  active: { id: string; focus: boolean } | undefined
  read: (id: string) => string
  select: (id: string) => void
  update: (id: string, text: string) => void
  discard: (id: string) => void
} | null>(null)

ReplyDraftContext.displayName = 'ReplyDrafts'

export function ReplyDrafts(props: ReplyDraftsProps) {
  const { scope, userId, allowAnonymous = false, children } = props
  const canTransfer = Boolean(userId) || allowAnonymous
  const stored = useLocaleHandoff(props.pending ? undefined : key, handoff, capture)
  const initial = canTransfer && stored?.scope === scope && stored.userId === userId ? stored : null
  const textsRef = useRef(new Map<string, string>(initial?.texts))
  const [revision, setRevision] = useState(0)
  // Restoring a reply must leave focus in the language picker.
  const [active, setActive] = useState(() => (initial?.activeId ? { id: initial.activeId, focus: false } : undefined))

  function capture(): z.infer<typeof handoff> | undefined {
    if (!canTransfer || (!active && textsRef.current.size === 0)) return

    return { scope, userId, activeId: active?.id, texts: [...textsRef.current] }
  }

  useEffect(() => {
    function reset(event: PageTransitionEvent) {
      if (!event.persisted) return

      textsRef.current.clear()
      setRevision((current) => current + 1)
      setActive(undefined)
    }

    globalThis.addEventListener('pageshow', reset)
    return () => {
      globalThis.removeEventListener('pageshow', reset)
    }
  }, [])

  const context = useMemo(() => {
    function discard(id: string) {
      textsRef.current.delete(id)
      setActive((current) => (current?.id === id ? undefined : current))
    }

    function select(id: string) {
      setActive((current) => (current?.id === id ? undefined : { id, focus: true }))
    }

    function update(id: string, text: string) {
      if (text) textsRef.current.set(id, text)
      else textsRef.current.delete(id)
    }

    return { active, read: (id: string) => textsRef.current.get(id) ?? '', select, update, discard }
  }, [active, setActive])

  return (
    <ReplyDraftContext key={revision} value={context}>
      {children}
    </ReplyDraftContext>
  )
}
