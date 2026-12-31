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

const revisions = [
  'Proofread the final draft',
  'Update the cover image',
  'Add a section on keyboard input',
  'Shorten the introduction',
  'Label the controls',
  'Include a dark theme example',
  'Compare dial sizes',
  'Describe the feedback on each step',
  'Add a diagram of the mechanism',
  'Outline the design constraints',
  'Collect reference sketches',
  'Create the draft',
]

export default function ScrollingDialog() {
  return (
    <Dialog>
      <DialogTrigger render={<Button variant='outline' />}>View history</DialogTrigger>
      <DialogContent className='max-h-[min(85dvh,28rem)]'>
        <DialogHeader>
          <DialogTitle>Draft history</DialogTitle>
          <DialogDescription>Sample revisions, starting with the latest change.</DialogDescription>
        </DialogHeader>
        <ol className='divide-y'>
          {revisions.map((revision, index) => (
            <li key={revision} className='flex gap-4 py-3'>
              <span className='font-mono text-muted-foreground'>{revisions.length - index}</span>
              {revision}
            </li>
          ))}
        </ol>
        <DialogFooter showCloseButton />
      </DialogContent>
    </Dialog>
  )
}
