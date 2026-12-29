import { Button } from '@nelsonlaidev/ui/components/button'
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
} from '@nelsonlaidev/ui/components/dialog'
import { Input } from '@nelsonlaidev/ui/components/input'
import { Label } from '@nelsonlaidev/ui/components/label'
import { createRange } from '@nelsonlaidev/utils'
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
  const [saved, setSaved] = useState('A dial study')
  const [draft, setDraft] = useState(saved)

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        if (next) setDraft(saved)
        setOpen(next)
      }}
    >
      <DialogTrigger render={<Button />}>Open dialog</DialogTrigger>
      <DialogContent showCloseButton={closeIcon} className='max-h-[85dvh] overflow-y-auto'>
        <DialogHeader>
          <DialogTitle>Edit a local draft</DialogTitle>
          <DialogDescription>This form never submits or saves to a server.</DialogDescription>
        </DialogHeader>
        <div className='space-y-2'>
          <Label htmlFor='dialog-title'>Draft title</Label>
          <Input
            id='dialog-title'
            value={draft}
            onChange={(event) => {
              setDraft(event.currentTarget.value)
            }}
          />
        </div>
        {long && (
          <div className='space-y-4'>
            {createRange(12).map((index) => (
              <p key={index}>
                Section {index + 1}: Longer content should scroll inside the dialog while remaining readable on mobile.
              </p>
            ))}
          </div>
        )}
        <DialogFooter showCloseButton closeLabel='Cancel'>
          <DialogClose
            onClick={() => {
              setSaved(draft)
            }}
            render={<Button />}
          >
            Keep local draft
          </DialogClose>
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
