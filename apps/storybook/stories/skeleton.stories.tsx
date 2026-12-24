import { Skeleton } from '@detent/ui/components/skeleton'
import { css } from '@detent/ui/css'

import preview from '../.storybook/preview'

const meta = preview.meta({
  parameters: {
    docs: {
      description: {
        component: 'Match the outline of the final content and keep the placeholder quiet under reduced motion.',
      },
    },
  },
  title: 'Feedback/Skeleton',
  component: Skeleton,
  argTypes: {
    className: {
      control: 'select',
      options: [
        css({ width: '48', height: '6' }),
        css({ borderRadius: 'full', boxSize: '12' }),
        css({ maxWidth: '72', height: '36' }),
      ],
    },
  },
  args: { className: css({ width: '48', height: '6' }) },
})

export const Playground = meta.story({})

export const Content = meta.story({
  render: () => (
    <div aria-busy='true' className={css({ display: 'flex', gap: '4', maxWidth: 'sm' })}>
      <output className={css({ srOnly: true })}>Loading profile</output>
      <Skeleton className={css({ flexShrink: '0', borderRadius: 'full', boxSize: '12' })} />
      <div className={css({ flex: '1', '& > :where(:not(:last-child))': { marginBlockEnd: '3' } })}>
        <Skeleton className={css({ width: '[75%]', height: '4' })} />
        <Skeleton className={css({ width: 'full', height: '4' })} />
        <Skeleton className={css({ width: '1/2', height: '4' })} />
      </div>
    </div>
  ),
})
