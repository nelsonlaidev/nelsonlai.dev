import { Button } from '@detent/ui/components/button'
import {
  Drawer,
  DrawerClose,
  DrawerContent,
  DrawerDescription,
  DrawerFooter,
  DrawerHeader,
  DrawerTitle,
  DrawerTrigger,
} from '@detent/ui/components/drawer'
import { css } from '@detent/ui/css'

import preview from '../.storybook/preview'

const meta = preview.meta({
  parameters: {
    docs: {
      description: {
        component:
          'Try swiping from each edge. Snap points, nested drawers and non-modal content share the same panel.',
      },
    },
  },
  title: 'Overlays/Drawer',
  component: DrawerExample,
})

type DrawerExampleProps = {
  direction?: 'down' | 'up' | 'left' | 'right'
  snap?: boolean
  modal?: boolean
  nested?: boolean
}

function DrawerExample(props: DrawerExampleProps) {
  const { direction = 'down', snap = false, modal = true, nested = false } = props

  return (
    <Drawer swipeDirection={direction} showSwipeHandle modal={modal} snapPoints={snap ? [0.4, 0.8, 1] : undefined}>
      <DrawerTrigger render={<Button variant='outline' />}>Open {direction} drawer</DrawerTrigger>
      <DrawerContent>
        <DrawerHeader>
          <DrawerTitle>Local drawer example</DrawerTitle>
          <DrawerDescription>No data is saved. Drag the handle or use the close button.</DrawerDescription>
        </DrawerHeader>
        <div className={css({ padding: '4', overflowY: 'auto' })}>
          <p className={css({ marginBottom: '4' })}>
            A longer description stays readable on a narrow screen, while the title and close action remain available.
          </p>
          {nested && <DrawerExample />}
          {snap && <div className={css({ height: '96' })}>Drag between three snap points.</div>}
        </div>
        <DrawerFooter>
          <DrawerClose render={<Button />}>Close drawer</DrawerClose>
        </DrawerFooter>
      </DrawerContent>
    </Drawer>
  )
}

export const Directions = meta.story({
  render: () => (
    <div className={css({ display: 'flex', gap: '3', flexWrap: 'wrap' })}>
      {(['down', 'up', 'left', 'right'] as const).map((direction) => (
        <DrawerExample key={direction} direction={direction} />
      ))}
    </div>
  ),
})

export const SnapPoints = meta.story({ args: { snap: true } })

export const Nested = meta.story({ args: { nested: true } })

export const NonModal = meta.story({ args: { modal: false } })
