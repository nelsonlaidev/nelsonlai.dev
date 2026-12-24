import type { WithStringClassName } from '../types'

import { Tooltip as TooltipPrimitive } from '@base-ui/react/tooltip'
import { css, cx } from '@detent/ui/css'

import { hintPopupClassName } from './tooltip-styles'

type TooltipProviderProps = TooltipPrimitive.Provider.Props

export function TooltipProvider(props: TooltipProviderProps) {
  const { delay = 410, ...rest } = props

  return <TooltipPrimitive.Provider data-slot='tooltip-provider' delay={delay} {...rest} />
}

type TooltipProps = TooltipPrimitive.Root.Props

export function Tooltip(props: TooltipProps) {
  return <TooltipPrimitive.Root data-slot='tooltip' {...props} />
}

type TooltipTriggerProps = TooltipPrimitive.Trigger.Props

export function TooltipTrigger(props: TooltipTriggerProps) {
  return <TooltipPrimitive.Trigger data-slot='tooltip-trigger' {...props} />
}

type TooltipContentProps = WithStringClassName<TooltipPrimitive.Popup.Props> &
  Pick<TooltipPrimitive.Positioner.Props, 'align' | 'alignOffset' | 'side' | 'sideOffset'> &
  Pick<TooltipPrimitive.Portal.Props, 'container'>

export function TooltipContent(props: TooltipContentProps) {
  const {
    className,
    side = 'top',
    sideOffset = 8,
    align = 'center',
    alignOffset = 0,
    container,
    children,
    ...rest
  } = props

  return (
    <TooltipPrimitive.Portal container={container}>
      <TooltipPrimitive.Positioner
        align={align}
        alignOffset={alignOffset}
        side={side}
        sideOffset={sideOffset}
        className={css({ zIndex: 'var(--ui-tooltip-layer)', isolation: 'isolate' })}
      >
        <TooltipPrimitive.Popup
          data-slot='tooltip-content'
          className={cx(
            hintPopupClassName,
            css({
              _motionSafe: {
                '&[data-instant=focus]': { _open: { transitionDelay: '[80ms]', animationDelay: '[80ms]' } },
              },
              '&:has([data-slot=kbd])': { paddingRight: '1.5' },
              '& [data-slot=kbd]': {
                zIndex: 'overlay',
                position: 'relative',
                borderRadius: 'sm',
                isolation: 'isolate',
              },
            }),
            className,
          )}
          {...rest}
        >
          {children}
        </TooltipPrimitive.Popup>
      </TooltipPrimitive.Positioner>
    </TooltipPrimitive.Portal>
  )
}
