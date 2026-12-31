import { Button } from '@nelsonlaidev/ui/components/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@nelsonlaidev/ui/components/dialog'
import { Input } from '@nelsonlaidev/ui/components/input'
import { Label } from '@nelsonlaidev/ui/components/label'
import { useId, useState } from 'react'

export default function DialogPreview() {
  const id = useId()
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
      <div className='flex min-w-0 flex-wrap items-center justify-center gap-4'>
        <span className='truncate text-sm font-medium'>{saved}</span>
        <DialogTrigger render={<Button />}>Rename draft</DialogTrigger>
      </div>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Rename draft</DialogTitle>
          <DialogDescription>Changes apply only to this preview.</DialogDescription>
        </DialogHeader>
        <form
          className='grid gap-6'
          onSubmit={(event) => {
            event.preventDefault()
            setSaved(draft.trim())
            setOpen(false)
          }}
        >
          <div className='grid gap-2'>
            <Label htmlFor={id}>Draft title</Label>
            <Input
              id={id}
              value={draft}
              onChange={(event) => {
                setDraft(event.currentTarget.value)
              }}
              required
            />
          </div>
          <DialogFooter showCloseButton closeLabel='Cancel'>
            <Button type='submit' disabled={!draft.trim()}>
              Save changes
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
