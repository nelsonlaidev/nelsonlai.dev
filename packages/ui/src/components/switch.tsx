import type { WithStringClassName } from '../types'

import { Switch as SwitchPrimitive } from '@base-ui/react/switch'
import { css, cx } from '@detent/ui/css'

type SwitchProps = {
  size?: 'sm' | 'default'
} & WithStringClassName<SwitchPrimitive.Root.Props>

export function Switch(props: SwitchProps) {
  const { className, size = 'default', ...rest } = props

  return (
    <SwitchPrimitive.Root
      data-slot='switch'
      data-size={size}
      className={cx(
        css({
          display: 'inline-flex',
          position: 'relative',
          alignItems: 'center',
          flexShrink: '0',
          borderColor: 'transparent',
          borderRadius: 'full',
          borderWidth: '2px',
          detentControl: true,
          _after: { insetInline: '-1', insetBlock: '-2', position: 'absolute', content: '""' },
          _pointerCoarse: { _after: { insetBlock: '-3.5', content: '""' } },
          _ariaInvalid: {
            borderColor: 'destructive/50',
            boxShadow: '[0 0 0 2px color-mix(in oklab, {colors.destructive} 40%, transparent)]',
          },
          '&[data-size=default]': { width: '9', height: '5' },
          '&[data-size=sm]': { width: '7', height: '4' },
          _dataChecked: { backgroundColor: 'primary' },
          _dataUnchecked: { backgroundColor: 'muted-foreground/75' },
          _dataDisabled: { cursor: 'not-allowed', opacity: 0.5 },
        }),
        className,
      )}
      {...rest}
    >
      <SwitchPrimitive.Thumb
        data-slot='switch-thumb'
        className={css({
          display: 'block',
          borderRadius: 'full',
          backgroundColor: 'white',
          boxShadow: 'key',
          transitionDuration: 'control',
          transitionProperty: 'transform, translate, scale, rotate',
          transitionTimingFunction: 'detent',
          pointerEvents: 'none',
          ':where([data-slot=switch])[data-size=default] &': { boxSize: '4', _dataUnchecked: { translate: '[0px 0]' } },
          ':where([data-slot=switch])[data-size=sm] &': { boxSize: '3', _dataUnchecked: { translate: '[0px 0]' } },
          _dataChecked: { translate: '[100% 0]', backgroundColor: 'primary-foreground' },
          '&:where(:dir(rtl), [dir=rtl], [dir=rtl] *)': { _dataChecked: { translate: '[-100% 0]' } },
        })}
      />
    </SwitchPrimitive.Root>
  )
}
