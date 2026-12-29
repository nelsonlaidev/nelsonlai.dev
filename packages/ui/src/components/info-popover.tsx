import { Popover as PopoverPrimitive } from '@base-ui/react/popover'

import { hintPopupClassName } from '../internal/popup-styles'
import { Popover, PopoverDescription, PopoverTrigger } from './popover'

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
        className='detent-control inline-flex items-center justify-center rounded-md text-muted-foreground hover:text-foreground'
        aria-label={label}
      >
        {children}
      </PopoverTrigger>
      <PopoverPrimitive.Portal>
        <PopoverPrimitive.Positioner side='top' sideOffset={8} className='isolate z-(--ui-tooltip-layer)'>
          <PopoverPrimitive.Popup aria-label={label} className={hintPopupClassName}>
            <PopoverDescription className='text-inherit'>{content}</PopoverDescription>
          </PopoverPrimitive.Popup>
        </PopoverPrimitive.Positioner>
      </PopoverPrimitive.Portal>
    </Popover>
  )
}
