import { Button } from '@nelsonlaidev/ui/components/button'
import { Label } from '@nelsonlaidev/ui/components/label'
import { Switch } from '@nelsonlaidev/ui/components/switch'
import { createToastManager, toast, Toaster } from '@nelsonlaidev/ui/components/toast'
import { useId, useState } from 'react'

const isolatedManager = createToastManager()
const messages = [
  { type: 'success', title: 'Draft saved' },
  { type: 'info', title: 'Offline mode', description: 'Changes will sync when you reconnect.' },
  { type: 'warning', title: 'Storage nearly full', description: 'You have 20 MB left for new uploads.' },
  { type: 'error', title: 'Upload failed', description: 'Choose a file smaller than 10 MB.' },
]

export default function ToastPreview() {
  const id = useId()
  const [isolated, setIsolated] = useState(false)
  const [pending, setPending] = useState<string>()
  const manager = isolated ? isolatedManager : toast
  const { add, update, close } = manager

  return (
    <div className='grid justify-items-center gap-5'>
      <div className='flex flex-wrap justify-center gap-2'>
        {messages.map((message) => (
          <Button
            key={message.type}
            variant='outline'
            className='capitalize'
            onClick={() => {
              add(message)
            }}
          >
            {message.type}
          </Button>
        ))}
        <Button
          variant='outline'
          onClick={() => {
            add({
              title: 'Draft archived',
              actionProps: {
                children: 'Undo',
                onClick: () => {
                  add({ type: 'info', title: 'Draft restored' })
                },
              },
            })
          }}
        >
          With action
        </Button>
      </div>
      <div className='flex flex-wrap justify-center gap-2'>
        <Button
          onClick={() => {
            if (pending) {
              update(pending, { type: 'success', title: 'Preview ready', timeout: 5000 })
              setPending(undefined)
            } else {
              const preview = add({
                type: 'loading',
                title: 'Preparing preview',
                timeout: 0,
                onClose: () => {
                  setPending((current) => (current === preview ? undefined : current))
                },
              })
              setPending(preview)
            }
          }}
        >
          {pending ? 'Complete' : 'Start preview'}
        </Button>
        <Button
          variant='ghost'
          onClick={() => {
            close()
          }}
        >
          Dismiss all
        </Button>
      </div>
      <Label htmlFor={id}>
        <Switch
          id={id}
          size='sm'
          checked={isolated}
          onCheckedChange={(next) => {
            setPending(undefined)
            setIsolated(next)
          }}
        />
        Isolated manager
      </Label>
      <Toaster key={isolated ? 'local' : 'default'} toastManager={manager} limit={3} timeout={5000} />
    </div>
  )
}
