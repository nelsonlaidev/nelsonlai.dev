import { css } from '@detent/ui/css'

export const hintPopupClassName = css({
  display: 'inline-flex',
  zIndex: 'overlay',
  gap: '1.5',
  alignItems: 'center',
  borderRadius: '[.48rem]',
  width: 'max',
  paddingInline: '[.68rem]',
  paddingBlock: '[.42rem]',
  color: 'background',
  fontSize: '[.82rem]',
  letterSpacing: '[-.01em]',
  lineHeight: 'control',
  backgroundColor: 'foreground',
  boxShadow: '[0 4px 12px #0001]',
  overflowWrap: 'anywhere',
  _lowSpecificity: { maxWidth: '[min(18rem, 90vw)]' },
  _motionSafe: {
    transitionDuration: 'control',
    transitionProperty: 'opacity, translate',
    transitionTimingFunction: 'detent',
  },
  _endingStyle: { opacity: 0 },
  _startingStyle: { translate: '[0 3px]', opacity: 0 },
})
