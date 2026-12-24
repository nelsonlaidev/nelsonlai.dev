import { ExternalLink } from '@detent/ui/components/external-link'
import { css } from '@detent/ui/css'

import preview from '../.storybook/preview'

const meta = preview.meta({
  parameters: {
    docs: {
      description: {
        component:
          'Use the angled arrow for an external destination. Same-tab and new-tab targets keep their own link semantics.',
      },
    },
  },
  title: 'Essentials/External link',
})

export const Targets = meta.story({
  render: () => (
    <div className={css({ display: 'flex', gap: '6', flexWrap: 'wrap' })}>
      <ExternalLink href='./dial.svg' className={css({ color: 'link', textDecorationLine: 'underline' })}>
        Local image in a new tab
      </ExternalLink>
      <ExternalLink
        href='./dial.svg'
        target='_self'
        className={css({ color: 'link', textDecorationLine: 'underline' })}
      >
        Same tab
      </ExternalLink>
      <ExternalLink
        href='./dial.svg'
        rel='noreferrer'
        className={css({ color: 'link', textDecorationLine: 'underline' })}
      >
        Preserved noreferrer
      </ExternalLink>
    </div>
  ),
})
