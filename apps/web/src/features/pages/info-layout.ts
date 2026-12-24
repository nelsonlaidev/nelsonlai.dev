import { css, cx } from '@detent/ui/css'

import { pageWidth } from '@/features/projects/catalog'

export const infoPage = cx(pageWidth, css({ paddingTop: 'var(--page-inset)' }))
export const infoTitle = css.raw({
  marginLeft: '[calc(.056em * -1)]',
  textWrap: 'balance',
  fontSize: '[clamp(3.6rem, 6.2vw, 5.6rem)]',
  fontWeight: 'heading',
  letterSpacing: 'display',
  lineHeight: 'display',
  overflowWrap: 'anywhere',
  _mobile: { fontSize: '[clamp(2.65rem, 12vw, 4.35rem)]' },
  _after: {
    display: 'inline-block',
    borderRadius: '[20%]',
    boxSize: '[.117em]',
    marginLeft: '[.063em]',
    backgroundColor: 'var(--orange)',
    content: '""',
  },
})
export const deviceTitle = css.raw(infoTitle, { _cjk: { letterSpacing: 'normal' } })

const catalogField = css.raw({
  display: 'flex',
  position: 'relative',
  alignItems: 'center',
  borderWidth: '1px',
  height: '[2.65rem]',
  fontSize: '[.92rem]',
  lineHeight: 'body',
  backgroundColor: 'panel',
  _focusWithin: { outlineWidth: '2px', outlineStyle: 'solid' },
  '@media (width < 761px)': { height: '[2.8rem]' },
})

export const catalogSearch = css(catalogField, {
  borderRadius: 'var(--ui-radius)',
  minWidth: '0',
  _focusWithin: { outlineOffset: '[3px]', outlineColor: 'var(--ui-focus)' },
  '@media (width < 761px)': { flex: 'auto' },
})
export const catalogSort = css(catalogField, {
  borderColor: 'var(--edge)',
  borderRadius: 'lg',
  '& > svg': { left: '3', strokeWidth: '1.7', boxSize: '4', color: 'muted-foreground' },
  _hover: { borderColor: 'foreground/35', backgroundColor: 'surface' },
  '& > svg:last-child': { left: 'auto', right: '[.7rem]', width: '[.9rem]' },
})
export const catalogIcon = css({
  '& label > svg': {
    position: 'absolute',
    left: '[.85rem]',
    strokeWidth: '1.7',
    width: '[1.04rem]',
    height: '[1.2rem]',
    color: 'copy',
    pointerEvents: 'none',
  },
})

export const infoIntro = css({
  maxWidth: '[44em]',
  marginTop: '4',
  color: 'copy',
  textWrap: 'pretty',
  fontSize: '[clamp(1.05rem, 1.42vw, 1.25rem)]',
})
export const infoSection = css({
  position: 'relative',
  borderTopWidth: '1px',
  _before: {
    position: 'absolute',
    left: '0',
    top: '-1',
    borderColor: 'foreground/36',
    borderLeftWidth: '1px',
    height: '2',
    content: '""',
  },
})
export const infoStage = css.raw({
  position: 'relative',
  isolation: 'isolate',
  _before: {
    zIndex: '[calc(1 * -1)]',
    insetInline: '0',
    insetBlock: '0',
    position: 'absolute',
    backgroundPosition: 'center',
    backgroundImage: '[radial-gradient({colors.foreground} .74px, transparent 1px)]',
    backgroundSize: '16px 16px',
    maskImage: '[radial-gradient(ellipse, black 59%, transparent 83%)]',
    content: '""',
    _lowSpecificity: { opacity: 0.16 },
  },
})

export const infoHeading = css({
  fontSize: '[clamp(1.8rem, 2.45vw, 2.35rem)]',
  fontWeight: 'heading',
  letterSpacing: 'heading',
  lineHeight: 'heading',
  _cjk: { letterSpacing: 'normal' },
})

export const adjacent = css({
  display: 'block',
  maxWidth: 'full',
  width: 'fit',
  lineHeight: '[1.38]',
  overflowWrap: 'anywhere',
  '& small': { display: 'block', marginBottom: '[.3rem]', color: 'muted-foreground', fontSize: '[.89rem]' },
  '& strong': { fontSize: '[1.1rem]', fontWeight: '[550]', letterSpacing: '[-.026em]' },
  _hover: {
    '& strong': { textDecorationColor: 'var(--orange)', textUnderlineOffset: '.23em', textDecorationLine: 'underline' },
  },
  _mobile: { '& strong': { fontSize: '[1.02rem]' } },
})
export const stepControls = css({
  display: 'flex',
  gap: '[.45rem]',
  alignItems: 'center',
  '@media (width < 441px)': { gap: '[.35rem]' },
  '& > button': {
    display: 'grid',
    borderColor: 'var(--edge)',
    borderRadius: 'lg',
    borderWidth: '1px',
    boxSize: '[2.64rem]',
    backgroundColor: 'panel',
    placeItems: 'center',
  },
  '& > button:disabled': { cursor: 'not-allowed', opacity: 0.35 },
  '& svg': { boxSize: '5' },
  _pointerCoarse: { '& > button': { boxSize: '11' } },
  '@media (hover: hover)': {
    '& > button:enabled:hover': { borderColor: 'var(--edge-hover)', backgroundColor: 'muted' },
  },
  '& > button:enabled:active': { backgroundColor: 'muted' },
  _motionSafe: { '& > button:enabled:active': { transform: 'translateY(1px)' } },
})
