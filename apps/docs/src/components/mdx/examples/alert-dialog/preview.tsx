import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogMedia,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@nelsonlaidev/ui/components/alert-dialog'
import { Button } from '@nelsonlaidev/ui/components/button'
import { Label } from '@nelsonlaidev/ui/components/label'
import { Switch } from '@nelsonlaidev/ui/components/switch'
import { TriangleAlertIcon } from 'lucide-react'
import { useId, useState } from 'react'

export default function AlertDialogPreview() {
  const id = useId()
  const [compact, setCompact] = useState(false)
  const [open, setOpen] = useState(false)
  const [result, setResult] = useState('One local draft')

  return (
    <div className='grid justify-items-center gap-5'>
      <AlertDialog
        open={open}
        onOpenChange={(next) => {
          if (next) setResult('One local draft')
          setOpen(next)
        }}
      >
        <AlertDialogTrigger render={<Button variant='destructive' />}>Discard draft</AlertDialogTrigger>
        <AlertDialogContent size={compact ? 'sm' : 'default'}>
          <AlertDialogHeader>
            <AlertDialogMedia>
              <TriangleAlertIcon aria-hidden='true' />
            </AlertDialogMedia>
            <AlertDialogTitle>Discard this draft?</AlertDialogTitle>
            <AlertDialogDescription>This removes the sample draft from the preview.</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Keep draft</AlertDialogCancel>
            <AlertDialogAction
              variant='destructive'
              onClick={() => {
                setResult('Draft discarded')
                setOpen(false)
              }}
            >
              Discard
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
      <Label htmlFor={id}>
        <Switch id={id} size='sm' checked={compact} onCheckedChange={setCompact} />
        Compact layout
      </Label>
      <output className='text-sm text-muted-foreground'>{result}</output>
    </div>
  )
}
