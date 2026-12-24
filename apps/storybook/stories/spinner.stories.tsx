import { Button } from '@detent/ui/components/button'
import { Spinner } from '@detent/ui/components/spinner'
import { css } from '@detent/ui/css'

import preview from '../.storybook/preview'

const meta = preview.meta({
  parameters: {
    docs: {
      description: { component: 'Name the pending operation or hide the icon when adjacent text provides the status.' },
    },
  },
  title: 'Feedback/Spinner',
  component: Spinner,
  argTypes: {
    className: {
      control: 'select',
      options: [css({ boxSize: '4' }), css({ boxSize: '5' }), css({ boxSize: '6' }), css({ boxSize: '8' })],
    },
  },
  args: { 'aria-label': 'Saving', className: css({ boxSize: '5' }) },
})

export const Playground = meta.story({})

export const LabelsAndSizes = meta.story({
  render: () => (
    <div className={css({ display: 'flex', gap: '6', alignItems: 'center' })}>
      <Spinner />
      <Spinner aria-label='Preparing preview' className={css({ boxSize: '8' })} />
      <Button disabled aria-busy='true'>
        <Spinner aria-hidden='true' data-icon='inline-start' />
        Saving
      </Button>
    </div>
  ),
})
