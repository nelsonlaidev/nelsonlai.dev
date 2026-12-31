import { Button } from '@nelsonlaidev/ui/components/button'
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@nelsonlaidev/ui/components/dialog'

export default function DialogWithoutCloseIcon() {
  return (
    <Dialog>
      <DialogTrigger render={<Button variant='outline' />}>About this preview</DialogTrigger>
      <DialogContent showCloseButton={false}>
        <DialogHeader>
          <DialogTitle>Local preview</DialogTitle>
          <DialogDescription>
            You can try each example here. Reloading this page resets the examples to their initial values.
          </DialogDescription>
        </DialogHeader>
        <DialogFooter>
          <DialogClose render={<Button />}>Got it</DialogClose>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
