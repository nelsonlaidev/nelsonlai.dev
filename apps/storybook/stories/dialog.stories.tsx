import { Button } from '@detent/ui/components/button'
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogPrimitive,
  DialogTitle,
  DialogTrigger,
} from '@detent/ui/components/dialog'
import { Input } from '@detent/ui/components/input'
import { Label } from '@detent/ui/components/label'
import { css } from '@detent/ui/css'
import { createRange } from '@detent/utils'
import { useState } from 'react'

import preview from '../.storybook/preview'

const meta = preview.meta({
  parameters: {
    docs: {
      description: {
        component: 'Keep the action near the decision. Check Escape, the close button and focus restoration.',
      },
    },
  },
  title: 'Overlays/Dialog',
  component: DialogExample,
})

type DialogExampleProps = {
  closeIcon?: boolean
  long?: boolean
}

function DialogExample(props: DialogExampleProps) {
  const { closeIcon = true, long = false } = props
  const [open, setOpen] = useState(false)

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger render={<Button />}>Open dialog</DialogTrigger>
      <DialogContent showCloseButton={closeIcon} className={css({ maxHeight: '[85dvh]', overflowY: 'auto' })}>
        <DialogHeader>
          <DialogTitle>Edit a local draft</DialogTitle>
          <DialogDescription>This form never submits or saves to a server.</DialogDescription>
        </DialogHeader>
        <div className={css({ '& > :where(:not(:last-child))': { marginBlockEnd: '2' } })}>
          <Label htmlFor='dialog-title'>Draft title</Label>
          <Input id='dialog-title' defaultValue='A dial study' />
        </div>
        {long && (
          <div className={css({ '& > :where(:not(:last-child))': { marginBlockEnd: '4' } })}>
            {createRange(12).map((index) => (
              <p key={index}>
                Section {index + 1}: Longer content should scroll inside the dialog while remaining readable on mobile.
              </p>
            ))}
          </div>
        )}
        <DialogFooter showCloseButton closeLabel='Cancel'>
          <DialogClose render={<Button />}>Keep local draft</DialogClose>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

export const Controlled = meta.story()

export const WithoutCloseIcon = meta.story({ args: { closeIcon: false } })

export const ScrollingContent = meta.story({ args: { long: true } })

const detachedHandle = DialogPrimitive.createHandle<unknown>()

export const DetachedTrigger = meta.story({
  render: () => (
    <>
      <DialogTrigger handle={detachedHandle} render={<Button />}>
        Open detached dialog
      </DialogTrigger>
      <Dialog handle={detachedHandle}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Detached trigger</DialogTitle>
            <DialogDescription>The trigger shares a handle with a dialog elsewhere in this tree.</DialogDescription>
          </DialogHeader>
          <DialogFooter showCloseButton />
        </DialogContent>
      </Dialog>
    </>
  ),
})
