import { ExternalLink, ExternalLinkArrow } from '@nelsonlaidev/ui/components/external-link'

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
    <div className='flex flex-wrap gap-6'>
      <ExternalLink href='./dial.svg' className='text-link underline'>
        Local image in a new tab <ExternalLinkArrow className='inline size-4' />
      </ExternalLink>
      <ExternalLink href='./dial.svg' target='_self' className='text-link underline'>
        Same tab
      </ExternalLink>
      <ExternalLink href='./dial.svg' rel='noreferrer' className='text-link underline'>
        Preserved noreferrer
      </ExternalLink>
    </div>
  ),
})
