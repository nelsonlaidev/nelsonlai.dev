import { Button } from '@detent/ui/components/button'
import {
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogPrimitive,
  DialogTitle,
} from '@detent/ui/components/dialog'
import { Textarea } from '@detent/ui/components/textarea'
import { toast } from '@detent/ui/components/toast'
import { css } from '@detent/ui/css'
import { useRef } from 'react'

import { m } from '@/paraglide/messages'

const manualCopy = DialogPrimitive.createHandle<string>()

export async function copyText(text: string, success?: string, beforeFallback?: () => void) {
  try {
    // WebKit requires the write to start during the original user gesture.
    await navigator.clipboard.writeText(text)
  } catch {
    beforeFallback?.()
    if (beforeFallback) await new Promise(requestAnimationFrame)
    manualCopy.openWithPayload(text)
    return false
  }

  if (success) toast.add({ type: 'success', title: success })
  return true
}

export function ManualCopyDialog() {
  const fieldRef = useRef<HTMLTextAreaElement>(null)

  return (
    <DialogPrimitive.Root handle={manualCopy}>
      {({ payload }) => (
        <DialogContent initialFocus={fieldRef} className={css({ maxWidth: 'md' })}>
          <DialogHeader>
            <DialogTitle>{m.common_copy_manually()}</DialogTitle>
            <DialogDescription>{m.common_copy_instructions()}</DialogDescription>
          </DialogHeader>
          <Textarea
            ref={fieldRef}
            readOnly
            dir='ltr'
            aria-label={m.common_copy_manually()}
            value={payload ?? ''}
            onFocus={(event) => {
              event.currentTarget.select()
            }}
            className={css({ maxHeight: '[42dvh]', minHeight: '20', fontFamily: 'mono', userSelect: 'text' })}
          />
          <Button
            variant='outline'
            className={css({ justifySelf: 'flex-end' })}
            onClick={() => {
              fieldRef.current?.focus()
              fieldRef.current?.select()
            }}
          >
            {m.common_select_all()}
          </Button>
        </DialogContent>
      )}
    </DialogPrimitive.Root>
  )
}
