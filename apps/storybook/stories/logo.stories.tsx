import { Logo } from '@detent/ui/components/logo'
import { css } from '@detent/ui/css'

import preview from '../.storybook/preview'

const meta = preview.meta({
  parameters: {
    docs: {
      description: {
        component:
          'Nelson Lai mark 02 adapts to the theme by default. Use light or dark for fixed surfaces. Keep the 34 by 24 proportions and clear space around the notch.',
      },
    },
  },
  title: 'Essentials/Logo',
  component: Logo,
  argTypes: {
    variant: { control: 'radio', options: ['auto', 'light', 'dark'] },
    className: {
      control: 'select',
      options: [css({ width: '6' }), css({ width: '12' }), css({ width: '20' })],
    },
  },
  args: { 'aria-label': 'Nelson Lai', className: css({ width: '12' }), variant: 'auto' },
})

export const Playground = meta.story({})

export const SizesAndSurfaces = meta.story({
  render: () => (
    <div className={css({ display: 'flex', gap: '8', alignItems: 'center', flexWrap: 'wrap' })}>
      <Logo aria-label='Nelson Lai' className={css({ width: '8' })} />
      <Logo aria-label='Nelson Lai' className={css({ width: '16' })} />
      <div className={css({ borderRadius: 'lg', padding: '6', backgroundColor: 'logo.dark' })}>
        <Logo aria-label='Nelson Lai' className={css({ width: '20' })} variant='dark' />
      </div>
    </div>
  ),
})
