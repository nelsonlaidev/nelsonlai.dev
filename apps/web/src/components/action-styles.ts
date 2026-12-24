import { css, cx } from '@detent/ui/css'

const actionLayout = cx(
  'studio-action',
  css({
    _lowSpecificity: {
      display: 'inline-flex',
      alignItems: 'center',
      justifyContent: 'center',
      borderRadius: 'lg',
      borderWidth: '1px',
      fontWeight: 'medium',
      letterSpacing: 'label',
      _motionSafe: { _active: { transform: 'translateY(1px)' } },
      '& > svg': { strokeWidth: '1.7', width: '[1.12rem]', height: '[1.2rem]' },
      '@media (width >= 921px)': { paddingInline: '[1.24rem]', fontSize: '[.974rem]' },
      '@media (376px <= width < 921px)': { paddingInline: '3.75', fontSize: '[.92rem]' },
      '@media (width >= 561px)': { minHeight: '12' },
      '@media (width < 561px)': { minHeight: '[2.85rem]' },
      '@media (width >= 376px)': { gap: '[.58rem]' },
      '@media (width < 376px)': { gap: '1.5', paddingInline: '3', fontSize: '[.87rem]' },
    },
  }),
)

const outlineStyle = css({
  borderColor: 'var(--edge)',
  backgroundColor: 'panel',
  _hover: {
    borderColor: 'var(--edge-hover)',
    backgroundColor: '[color-mix(in srgb, {colors.panel} 60%, {colors.muted})]',
  },
})

export const actionStyle = cx(actionLayout, outlineStyle)
export const primaryStyle = css({
  borderColor: 'transparent',
  color: 'background',
  backgroundColor: 'foreground',
  // Button recipes keep the key shadow. Links and native buttons use the inset.
  '&:not([data-slot=button])': {
    boxShadow: '[inset 0 1px 0 #ffffff26]',
    _dark: { boxShadow: 'none' },
  },
  _hover: {
    borderColor: 'transparent',
    backgroundColor: '[color-mix(in srgb, {colors.foreground} 89%, {colors.background})]',
  },
  _dark: { boxShadow: 'none' },
})

export const primaryActionStyle = cx('studio-primary', actionLayout, primaryStyle)
