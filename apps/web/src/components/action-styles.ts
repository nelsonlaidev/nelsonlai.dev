import { css, cva, cx } from '@detent/ui/css'

const actionLayout = cx(
  'studio-action',
  css({
    borderRadius: 'control',
    _lowSpecificity: {
      display: 'inline-flex',
      alignItems: 'center',
      justifyContent: 'center',
      borderWidth: '1px',
      fontWeight: 'medium',
      letterSpacing: 'label',
      _motionSafe: { _active: { transform: 'translateY(1px)' } },
      '& > svg': { strokeWidth: '1.7', width: '[1.12rem]', height: '[1.2rem]' },
      _from921: { paddingInline: '[1.24rem]', fontSize: '[.974rem]' },
      '@media (376px <= width < 921px)': { paddingInline: '3.75', fontSize: '[.92rem]' },
      _from561: { minHeight: '12' },
      _below561: { minHeight: '[2.85rem]' },
      '@media (width >= 376px)': { gap: '[.58rem]' },
      '@media (width < 376px)': { gap: '1.5', paddingInline: '3', fontSize: '[.87rem]' },
    },
  }),
)

const studioActionVariants = cva({
  base: {
    _lowSpecificity: { _disabled: { cursor: 'not-allowed', opacity: 0.48 } },
  },
  variants: {
    variant: {
      outline: {
        borderColor: 'border',
        backgroundColor: 'panel',
        _hover: {
          borderColor: 'edge-hover',
          backgroundColor: '[color-mix(in srgb, {colors.panel} 60%, {colors.muted})]',
        },
      },
      primary: {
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
      },
    },
  },
})

export const actionStyle = cx(actionLayout, studioActionVariants({ variant: 'outline' }))
export const primaryStyle = studioActionVariants({ variant: 'primary' })
export const primaryActionStyle = cx(actionLayout, primaryStyle)

export const collectionAction = css.raw({
  gap: '[.55rem]',
  paddingInline: '4',
  fontSize: 'compact',
  _below761: { minHeight: '11' },
  _from761: { minHeight: '[2.6rem]' },
})
