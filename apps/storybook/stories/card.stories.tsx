import { Button } from '@detent/ui/components/button'
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@detent/ui/components/card'
import { css } from '@detent/ui/css'

import preview from '../.storybook/preview'

const meta = preview.meta({
  parameters: {
    docs: {
      description: {
        component:
          'Group one decision per card. A hairline separates it from the page without the elevation of an overlay.',
      },
    },
  },
  title: 'Essentials/Card',
  component: Card,
  argTypes: { size: { control: 'radio', options: ['sm', 'default'] } },
  args: { size: 'default', className: css({ maxWidth: 'sm' }) },
})

export const Playground = meta.story({
  render: (args) => (
    <Card {...args}>
      <CardHeader>
        <CardTitle>Reading preferences</CardTitle>
        <CardDescription>Settings apply to this browser.</CardDescription>
      </CardHeader>
      <CardContent>Geist · 18 px</CardContent>
    </Card>
  ),
})

export const SizesAndAnatomy = meta.story({
  render: () => (
    <div
      className={css({
        display: 'grid',
        gap: '6',
        maxWidth: '3xl',
        sm: { gridTemplateColumns: 'repeat(2, minmax(0, 1fr))' },
      })}
    >
      {(['default', 'sm'] as const).map((size) => (
        <Card key={size} size={size}>
          <CardHeader>
            <CardTitle>{size} card</CardTitle>
            <CardDescription>A longer description that wraps comfortably across a narrow card.</CardDescription>
            <CardAction>
              <Button variant='ghost' size='sm'>
                Edit
              </Button>
            </CardAction>
          </CardHeader>
          <CardContent>Use a card to group related content and its actions.</CardContent>
          <CardFooter className={css({ borderTopWidth: '1px', paddingTop: 'var(--card-spacing)' })}>
            <Button variant='outline'>Local action</Button>
          </CardFooter>
        </Card>
      ))}
    </div>
  ),
})

export const WithImage = meta.story({
  render: () => (
    <Card className={css({ maxWidth: 'sm' })}>
      <img src='./dial.svg' alt='Illustrated dial' />
      <CardHeader>
        <CardTitle>Dial study</CardTitle>
        <CardDescription>A direct image child sits flush against the top edge.</CardDescription>
      </CardHeader>
    </Card>
  ),
})
