import { Separator } from '@detent/ui/components/separator'
import { css } from '@detent/ui/css'

import preview from '../.storybook/preview'

const meta = preview.meta({
  parameters: {
    docs: {
      description: {
        component: 'Use a single hairline between sibling groups. Vertical rules stretch with the parent.',
      },
    },
  },
  title: 'Essentials/Separator',
  component: Separator,
  argTypes: { orientation: { control: 'radio', options: ['horizontal', 'vertical'] } },
  args: { orientation: 'horizontal' },
})

export const Playground = meta.story({
  render: (args) => (
    <div
      className={css({ display: 'flex', alignItems: 'center', justifyContent: 'center', maxWidth: '60', height: '24' })}
    >
      <Separator {...args} />
    </div>
  ),
})

export const Orientations = meta.story({
  render: () => (
    <div className={css({ maxWidth: 'md', '& > :where(:not(:last-child))': { marginBlockEnd: '6' } })}>
      <p>First section</p>
      <Separator />
      <p>Second section</p>
      <div className={css({ display: 'flex', gap: '4', alignItems: 'center', height: '8' })}>
        <span>Overview</span>
        <Separator orientation='vertical' />
        <span>Details</span>
      </div>
    </div>
  ),
})
