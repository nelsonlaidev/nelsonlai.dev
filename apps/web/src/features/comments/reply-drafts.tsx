import { createContext, useEffect, useMemo, useRef, useState } from 'react'
import * as z from 'zod'

import { useLocaleHandoff } from '@/features/posts/use-locale-handoff'

const key = 'nl.replies.locale'
const handoff = z.object({
  slug: z.string(),
  userId: z.string().optional(),
  active: z.object({ id: z.string(), parentId: z.string().nullable() }).optional(),
  texts: z.array(z.tuple([z.string(), z.string()])),
})

type ReplyDraftsProps = {
  slug: string
  userId?: string
  pending?: boolean
  children: React.ReactNode
}

type ActiveReply = z.infer<typeof handoff>['active']

export const ReplyDraftContext = createContext<{
  active: ActiveReply
  read: (id: string) => string
  select: (id: string, parentId: string | null) => void
  update: (id: string, text: string) => void
  discard: (id: string) => void
} | null>(null)

ReplyDraftContext.displayName = 'ReplyDrafts'

export function ReplyDrafts(props: ReplyDraftsProps) {
  const { slug, userId, children } = props
  const stored = useLocaleHandoff(props.pending ? undefined : key, handoff, capture)
  const initial = stored?.slug === slug && stored.userId === userId ? stored : null
  const textsRef = useRef(new Map<string, string>(initial?.texts))
  const [revision, setRevision] = useState(0)
  const [active, setActive] = useState(initial?.active)

  function capture(): z.infer<typeof handoff> | undefined {
    if (!userId && slug !== '/guestbook') return
    if (!active && textsRef.current.size === 0) return

    return { slug, userId, active, texts: [...textsRef.current] }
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

    function select(id: string, parentId: string | null) {
      if (active?.id === id) {
        setActive(undefined)
        return
      }

      setActive({ id, parentId })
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
