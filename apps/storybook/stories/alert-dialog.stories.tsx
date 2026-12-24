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
} from '@detent/ui/components/alert-dialog'
import { Button } from '@detent/ui/components/button'
import { css } from '@detent/ui/css'
import { TriangleAlertIcon } from 'lucide-react'
import { useState } from 'react'

import preview from '../.storybook/preview'

const meta = preview.meta({
  parameters: {
    docs: {
      description: {
        component: 'Name the irreversible action and offer a clear way back. Changes in this story are local.',
      },
    },
  },
  title: 'Overlays/Alert dialog',
  component: AlertExample,
})

type AlertExampleProps = {
  size?: 'default' | 'sm'
}

function AlertExample(props: AlertExampleProps) {
  const { size = 'default' } = props
  const [open, setOpen] = useState(false)
  const [result, setResult] = useState('Nothing changed')

  return (
    <div className={css({ '& > :where(:not(:last-child))': { marginBlockEnd: '4' } })}>
      <AlertDialog open={open} onOpenChange={setOpen}>
        <AlertDialogTrigger render={<Button variant='destructive' />}>Discard local draft</AlertDialogTrigger>
        <AlertDialogContent size={size}>
          <AlertDialogHeader>
            <AlertDialogMedia>
              <TriangleAlertIcon aria-hidden='true' />
            </AlertDialogMedia>
            <AlertDialogTitle>Discard this example draft?</AlertDialogTitle>
            <AlertDialogDescription>
              This confirmation only changes state in this browser example. It cannot delete real records.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Keep draft</AlertDialogCancel>
            <AlertDialogAction
              variant='destructive'
              onClick={() => {
                setResult('Example draft discarded')
                setOpen(false)
              }}
            >
              Discard
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
      <output>{result}</output>
    </div>
  )
}

export const Default = meta.story()

export const Small = meta.story({ args: { size: 'sm' } })
