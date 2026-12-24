import { Slider } from '@detent/ui/components/slider'
import { css } from '@detent/ui/css'

import preview from '../.storybook/preview'

const meta = preview.meta({
  title: 'Forms/Slider',
  component: Slider,
  args: { label: 'Volume', unit: '%', defaultValue: 65, step: 5, disabled: false, className: css({ maxWidth: 'sm' }) },
  parameters: {
    docs: {
      description: {
        component: 'Drag the thumb or focus it and adjust with arrow keys. Home and End move to a limit.',
      },
    },
  },
})

export const Adjustable = meta.story({})
export const Unavailable = meta.story({ args: { disabled: true } })
