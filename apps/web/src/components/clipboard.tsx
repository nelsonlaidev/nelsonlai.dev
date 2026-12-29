import { Button } from '@nelsonlaidev/ui/components/button'
import {
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogPrimitive,
  DialogTitle,
} from '@nelsonlaidev/ui/components/dialog'
import { Textarea } from '@nelsonlaidev/ui/components/textarea'
import { toast } from '@nelsonlaidev/ui/components/toast'
import { useRef } from 'react'

import { m } from '@/paraglide/messages'

const manualCopy = DialogPrimitive.createHandle<string>()

export async function copyText(text: string, success?: string, beforeFallback?: () => void | Promise<void>) {
  try {
    // WebKit requires the write to start during the original user gesture.
    await navigator.clipboard.writeText(text)
  } catch {
    await beforeFallback?.()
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
        <DialogContent initialFocus={fieldRef} className='max-w-md'>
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
            className='max-h-[42dvh] min-h-20 font-mono select-text'
          />
          <Button
            variant='outline'
            className='justify-self-end'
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
