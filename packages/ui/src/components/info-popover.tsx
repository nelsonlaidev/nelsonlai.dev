import { Popover as PopoverPrimitive } from '@base-ui/react/popover'
import { css } from '@detent/ui/css'

import { Popover, PopoverDescription, PopoverTrigger } from './popover'
import { hintPopupClassName } from './tooltip-styles'

type InfoPopoverProps = {
  children: React.ReactNode
  content: React.ReactNode
  label: string
}

export function InfoPopover(props: InfoPopoverProps) {
  const { children, content, label } = props

  return (
    <Popover>
      <PopoverTrigger
        openOnHover
        className={css({
          display: 'inline-flex',
          alignItems: 'center',
          justifyContent: 'center',
          borderRadius: 'md',
          color: 'muted-foreground',
          detentControl: true,
          _hover: { color: 'foreground' },
        })}
        aria-label={label}
      >
        {children}
      </PopoverTrigger>
      <PopoverPrimitive.Portal>
        <PopoverPrimitive.Positioner
          side='top'
          sideOffset={8}
          className={css({ zIndex: 'var(--ui-tooltip-layer)', isolation: 'isolate' })}
        >
          <PopoverPrimitive.Popup aria-label={label} className={hintPopupClassName}>
            <PopoverDescription className={css({ color: 'inherit' })}>{content}</PopoverDescription>
          </PopoverPrimitive.Popup>
        </PopoverPrimitive.Positioner>
      </PopoverPrimitive.Portal>
    </Popover>
  )
}
