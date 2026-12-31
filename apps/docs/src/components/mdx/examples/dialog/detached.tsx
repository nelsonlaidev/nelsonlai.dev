import { Button } from '@nelsonlaidev/ui/components/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogPrimitive,
  DialogTitle,
  DialogTrigger,
} from '@nelsonlaidev/ui/components/dialog'
import { useState } from 'react'

export default function DetachedDialog() {
  const [handle] = useState(() => DialogPrimitive.createHandle<unknown>())

  return (
    <>
      <DialogTrigger handle={handle} render={<Button variant='outline' />}>
        Open detached dialog
      </DialogTrigger>
      <Dialog handle={handle}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Detached trigger</DialogTitle>
            <DialogDescription>
              The trigger and dialog share a handle. Close this dialog to return to the trigger.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter showCloseButton />
        </DialogContent>
      </Dialog>
    </>
  )
}
