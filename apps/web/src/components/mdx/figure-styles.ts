import { css, cx } from '@detent/ui/css'

export const mediaFigure = cx(
  'not-prose',
  css({
    borderRadius: 'panel',
    overflow: 'hidden',
    _lowSpecificity: { marginBottom: '5', marginTop: '7' },
    _mobile: { borderRadius: 'xl', marginBottom: '4', marginTop: '6' },
  }),
)
