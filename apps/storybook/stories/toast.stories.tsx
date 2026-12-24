import { Button } from '@detent/ui/components/button'
import { createToastManager, toast, Toaster } from '@detent/ui/components/toast'
import { css } from '@detent/ui/css'
import { useEffect, useState } from 'react'

import preview from '../.storybook/preview'

const meta = preview.meta({
  parameters: {
    docs: {
      description: {
        component:
          'Keep the action available without moving focus. Update a pending toast in place when the operation finishes.',
      },
    },
  },
  title: 'Feedback/Toast',
})

const isolatedManager = createToastManager()

const updateManager = createToastManager()

function ToastExample() {
  const manager = isolatedManager
  useEffect(
    () => () => {
      manager.close()
    },
    [manager],
  )

  return (
    <div className={css({ '& > :where(:not(:last-child))': { marginBlockEnd: '4' } })}>
      <div className={css({ display: 'flex', gap: '3', flexWrap: 'wrap' })}>
        <Button variant='outline' onClick={() => manager.add({ type: 'success', title: 'Path copied' })}>
          Compact success
        </Button>
        {(['success', 'info', 'warning', 'error', 'loading'] as const).map((type) => (
          <Button
            key={type}
            variant='outline'
            onClick={() =>
              manager.add({
                type,
                title: `${type} notification`,
                description: 'A longer local message wraps inside the toast viewport.',
                timeout: type === 'loading' ? 0 : 5000,
              })
            }
          >
            {type}
          </Button>
        ))}
        <Button
          onClick={() =>
            manager.add({
              title: 'Draft ready',
              description: 'Try its action or swipe to dismiss.',
              actionProps: {
                children: 'Undo',
                onClick: () => manager.add({ type: 'info', title: 'Local action undone' }),
              },
            })
          }
        >
          With action
        </Button>
        <Button
          variant='ghost'
          onClick={() => {
            manager.close()
          }}
        >
          Dismiss all
        </Button>
      </div>
      <p className={css({ color: 'muted-foreground', fontSize: 'sm', lineHeight: 'sm' })}>
        Add several toasts, hover or focus the stack, and try the close button.
      </p>
      <Toaster toastManager={manager} limit={3} timeout={5000} />
    </div>
  )
}

export const IsolatedManager = meta.story({
  render: () => <ToastExample />,
})

function DefaultToastExample() {
  useEffect(
    () => () => {
      toast.close()
    },
    [],
  )

  return (
    <>
      <Button
        onClick={() => {
          toast.add({ type: 'success', title: 'Default manager notification' })
        }}
      >
        Notify with the default manager
      </Button>
      <Toaster />
    </>
  )
}

export const DefaultManager = meta.story({
  render: () => <DefaultToastExample />,
})

function UpdateExample() {
  const manager = updateManager
  const [id, setId] = useState<string>()
  useEffect(
    () => () => {
      manager.close()
    },
    [manager],
  )

  return (
    <div className={css({ display: 'flex', gap: '3' })}>
      <Button
        onClick={() => {
          setId(manager.add({ type: 'loading', title: 'Preparing local preview', timeout: 0 }))
        }}
      >
        Start
      </Button>
      <Button
        disabled={!id}
        onClick={() => {
          if (id) manager.update(id, { type: 'success', title: 'Preview ready', timeout: 5000 })
        }}
      >
        Complete
      </Button>
      <Toaster toastManager={manager} />
    </div>
  )
}

export const UpdateInPlace = meta.story({
  render: () => <UpdateExample />,
})
