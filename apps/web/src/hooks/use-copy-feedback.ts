import { toast } from '@nelsonlaidev/ui/components/toast'
import { useEffect, useRef, useState } from 'react'

import { copyText } from '@/components/clipboard'

export function useCopyFeedback(label: string, beforeFallback?: () => Promise<void>) {
  const [copied, setCopied] = useState('')
  const [touch, setTouch] = useState(false)
  const timerRef = useRef<ReturnType<typeof setTimeout>>(undefined)
  const pointerRef = useRef(false)

  const mountedRef = useRef(false)

  useEffect(() => {
    mountedRef.current = true

    return () => {
      mountedRef.current = false
      clearTimeout(timerRef.current)
    }
  }, [])

  async function copy(text: string, key = 'copied') {
    if (!(await copyText(text, undefined, beforeFallback)) || !mountedRef.current) return

    setCopied(key)
    setTouch(pointerRef.current)
    if (pointerRef.current) toast.add({ type: 'success', title: label })
    clearTimeout(timerRef.current)
    timerRef.current = setTimeout(() => {
      setCopied('')
    }, 1600)
  }

  return {
    copied,
    copy,
    showHint: Boolean(copied) && !touch,
    inputProps: {
      onPointerDownCapture: (event: React.PointerEvent) => {
        pointerRef.current = event.pointerType === 'touch'
      },
      onKeyDownCapture: () => {
        pointerRef.current = false
      },
    },
  }
}
