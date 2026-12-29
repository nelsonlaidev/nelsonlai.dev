import type { WithStringClassName } from '../types'

import { Popover as PopoverPrimitive } from '@base-ui/react/popover'
import { cn } from '@nelsonlaidev/ui/cn'

import { popupClassName } from '../internal/popup-styles'

type PopoverProps = PopoverPrimitive.Root.Props

export function Popover(props: PopoverProps) {
  return <PopoverPrimitive.Root data-slot='popover' {...props} />
}

type PopoverTriggerProps = PopoverPrimitive.Trigger.Props

export function PopoverTrigger(props: PopoverTriggerProps) {
  return <PopoverPrimitive.Trigger data-slot='popover-trigger' {...props} />
}

type PopoverContentProps = WithStringClassName<PopoverPrimitive.Popup.Props> &
  Pick<PopoverPrimitive.Positioner.Props, 'align' | 'alignOffset' | 'side' | 'sideOffset' | 'collisionPadding'>

export function PopoverContent(props: PopoverContentProps) {
  const {
    className,
    align = 'center',
    alignOffset = 0,
    side = 'bottom',
    sideOffset = 4,
    collisionPadding,
    ...rest
  } = props

  return (
    <PopoverPrimitive.Portal>
      <PopoverPrimitive.Positioner
        align={align}
        alignOffset={alignOffset}
        side={side}
        sideOffset={sideOffset}
        collisionPadding={collisionPadding}
        className='isolate z-(--ui-floating-layer)'
      >
        <PopoverPrimitive.Popup
          data-slot='popover-content'
          className={cn(
            popupClassName,
            'z-50 flex w-80 flex-col gap-4 overflow-y-auto p-4 text-sm outline-hidden',
            className,
          )}
          {...rest}
        />
      </PopoverPrimitive.Positioner>
    </PopoverPrimitive.Portal>
  )
}

type PopoverHeaderProps = React.ComponentProps<'div'>

export function PopoverHeader(props: PopoverHeaderProps) {
  const { className, ...rest } = props

  return <div data-slot='popover-header' className={cn('flex flex-col gap-1 text-sm', className)} {...rest} />
}

type PopoverTitleProps = WithStringClassName<PopoverPrimitive.Title.Props>

export function PopoverTitle(props: PopoverTitleProps) {
  const { className, ...rest } = props

  return (
    <PopoverPrimitive.Title
      data-slot='popover-title'
      className={cn('font-semibold tracking-tight', className)}
      {...rest}
    />
  )
}

type PopoverDescriptionProps = WithStringClassName<PopoverPrimitive.Description.Props>

export function PopoverDescription(props: PopoverDescriptionProps) {
  const { className, ...rest } = props

  return (
    <PopoverPrimitive.Description
      data-slot='popover-description'
      className={cn('text-muted-foreground', className)}
      {...rest}
    />
  )
}
