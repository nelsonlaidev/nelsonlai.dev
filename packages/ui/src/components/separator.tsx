import type { WithStringClassName } from '../types'

import { Separator as SeparatorPrimitive } from '@base-ui/react/separator'
import { css, cx } from '@detent/ui/css'

type SeparatorProps = WithStringClassName<SeparatorPrimitive.Props>

export function Separator(props: SeparatorProps) {
  const { className, orientation = 'horizontal', ...rest } = props

  return (
    <SeparatorPrimitive
      data-slot='separator'
      orientation={orientation}
      className={cx(
        css({
          _lowSpecificity: {
            flexShrink: '0',
            backgroundColor: 'border',
          },
          '@media (forced-colors: active)': { backgroundColor: 'system.canvasText' },
          _horizontal: { width: 'full', height: 'px' },
          _vertical: { alignSelf: 'stretch', width: 'px' },
        }),
        className,
      )}
      {...rest}
    />
  )
}
