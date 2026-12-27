import type { WithStringClassName } from '../types'

import { Menu as MenuPrimitive } from '@base-ui/react/menu'
import { cn } from '@nelsonlaidev/ui/cn'
import { CheckIcon, ChevronRightIcon } from 'lucide-react'

import { popupClassName } from './popup-styles'

type DropdownMenuProps = MenuPrimitive.Root.Props

export function DropdownMenu(props: DropdownMenuProps) {
  return <MenuPrimitive.Root data-slot='dropdown-menu' {...props} />
}

type DropdownMenuPortalProps = MenuPrimitive.Portal.Props

export function DropdownMenuPortal(props: DropdownMenuPortalProps) {
  return <MenuPrimitive.Portal data-slot='dropdown-menu-portal' {...props} />
}

type DropdownMenuTriggerProps = MenuPrimitive.Trigger.Props

export function DropdownMenuTrigger(props: DropdownMenuTriggerProps) {
  return <MenuPrimitive.Trigger data-slot='dropdown-menu-trigger' {...props} />
}

type DropdownMenuContentProps = WithStringClassName<MenuPrimitive.Popup.Props> &
  Pick<MenuPrimitive.Positioner.Props, 'align' | 'alignOffset' | 'side' | 'sideOffset'>

export function DropdownMenuContent(props: DropdownMenuContentProps) {
  const { align = 'start', alignOffset = 0, side = 'bottom', sideOffset = 4, className, ...rest } = props

  return (
    <MenuPrimitive.Portal>
      <MenuPrimitive.Positioner
        className='isolate z-(--ui-floating-layer) outline-none'
        align={align}
        alignOffset={alignOffset}
        side={side}
        sideOffset={sideOffset}
      >
        <MenuPrimitive.Popup
          data-slot='dropdown-menu-content'
          className={cn(
            popupClassName,
            'z-50 w-max min-w-[min(12rem,var(--available-width))] overflow-x-hidden overflow-y-auto p-1.5 outline-none data-closed:overflow-hidden',
            className,
          )}
          {...rest}
        />
      </MenuPrimitive.Positioner>
    </MenuPrimitive.Portal>
  )
}

type DropdownMenuGroupProps = MenuPrimitive.Group.Props

export function DropdownMenuGroup(props: DropdownMenuGroupProps) {
  return <MenuPrimitive.Group data-slot='dropdown-menu-group' {...props} />
}

type DropdownMenuLabelProps = {
  inset?: boolean
} & WithStringClassName<MenuPrimitive.GroupLabel.Props>

export function DropdownMenuLabel(props: DropdownMenuLabelProps) {
  const { className, inset, ...rest } = props

  return (
    <MenuPrimitive.GroupLabel
      data-slot='dropdown-menu-label'
      data-inset={inset}
      className={cn('px-2 py-1.5 text-xs font-medium text-muted-foreground data-inset:pl-8', className)}
      {...rest}
    />
  )
}

type DropdownMenuItemProps = {
  inset?: boolean
  variant?: 'default' | 'destructive'
} & WithStringClassName<MenuPrimitive.Item.Props>

export function DropdownMenuItem(props: DropdownMenuItemProps) {
  const { className, inset, variant = 'default', ...rest } = props

  return (
    <MenuPrimitive.Item
      data-slot='dropdown-menu-item'
      data-inset={inset}
      data-variant={variant}
      className={cn(
        'group/dropdown-menu-item relative flex detent-item w-full min-w-0 cursor-default items-center gap-2.5 rounded-md px-2 py-1.5 text-sm select-none focus-visible:-outline-offset-2',
        'data-highlighted:bg-accent data-highlighted:text-accent-foreground',
        'not-data-[variant=destructive]:data-highlighted:**:text-accent-foreground',
        'data-inset:pl-8',
        'data-[variant=destructive]:text-destructive',
        'data-[variant=destructive]:data-highlighted:text-destructive',
        'data-[variant=destructive]:data-highlighted:bg-destructive/10',
        'data-disabled:pointer-events-none data-disabled:opacity-50',
        '[&_svg]:pointer-events-none [&_svg]:shrink-0',
        "[&_svg:not([class*='size-'])]:size-4",
        'data-[variant=destructive]:*:[svg]:text-destructive',
        className,
      )}
      {...rest}
    />
  )
}

type DropdownMenuSubProps = MenuPrimitive.SubmenuRoot.Props

export function DropdownMenuSub(props: DropdownMenuSubProps) {
  return <MenuPrimitive.SubmenuRoot data-slot='dropdown-menu-sub' {...props} />
}

type DropdownMenuSubTriggerProps = {
  inset?: boolean
} & WithStringClassName<MenuPrimitive.SubmenuTrigger.Props>

export function DropdownMenuSubTrigger(props: DropdownMenuSubTriggerProps) {
  const { className, inset, children, ...rest } = props

  return (
    <MenuPrimitive.SubmenuTrigger
      data-slot='dropdown-menu-sub-trigger'
      data-inset={inset}
      className={cn(
        'flex detent-item w-full min-w-0 cursor-default items-center gap-2.5 rounded-md px-2 py-1.5 text-sm select-none focus-visible:-outline-offset-2',
        'data-highlighted:bg-accent data-highlighted:text-accent-foreground',
        'data-highlighted:**:text-accent-foreground',
        'data-inset:pl-8',
        'data-popup-open:bg-accent data-popup-open:text-accent-foreground',
        'data-open:bg-accent data-open:text-accent-foreground',
        '[&_svg]:pointer-events-none [&_svg]:shrink-0',
        "[&_svg:not([class*='size-'])]:size-4",
        className,
      )}
      {...rest}
    >
      {children}
      <ChevronRightIcon aria-hidden='true' className='ml-auto' />
    </MenuPrimitive.SubmenuTrigger>
  )
}

type DropdownMenuSubContentProps = React.ComponentProps<typeof DropdownMenuContent>

export function DropdownMenuSubContent(props: DropdownMenuSubContentProps) {
  const { align = 'start', alignOffset = -3, side = 'right', sideOffset = 0, className, ...rest } = props

  return (
    <DropdownMenuContent
      data-slot='dropdown-menu-sub-content'
      className={cn(popupClassName, 'w-max min-w-[min(10rem,var(--available-width))] overflow-y-auto p-1.5', className)}
      align={align}
      alignOffset={alignOffset}
      side={side}
      sideOffset={sideOffset}
      {...rest}
    />
  )
}

type DropdownMenuCheckboxItemProps = {
  inset?: boolean
} & WithStringClassName<MenuPrimitive.CheckboxItem.Props>

export function DropdownMenuCheckboxItem(props: DropdownMenuCheckboxItemProps) {
  const { className, children, checked, inset, ...rest } = props

  return (
    <MenuPrimitive.CheckboxItem
      data-slot='dropdown-menu-checkbox-item'
      data-inset={inset}
      className={cn(
        'relative flex detent-item w-full min-w-0 cursor-default items-center gap-2.5 rounded-md py-1.5 pr-8 pl-2 text-sm select-none focus-visible:-outline-offset-2',
        'data-highlighted:bg-accent data-highlighted:text-accent-foreground',
        'data-inset:pl-8',
        'data-disabled:pointer-events-none data-disabled:opacity-50',
        '[&_svg]:pointer-events-none [&_svg]:shrink-0',
        "[&_svg:not([class*='size-'])]:size-4",
        className,
      )}
      checked={checked}
      {...rest}
    >
      <span
        className='pointer-events-none absolute right-2 flex size-4 items-center justify-center text-signal-ink'
        data-slot='dropdown-menu-checkbox-item-indicator'
      >
        <MenuPrimitive.CheckboxItemIndicator>
          <CheckIcon aria-hidden='true' />
        </MenuPrimitive.CheckboxItemIndicator>
      </span>
      {children}
    </MenuPrimitive.CheckboxItem>
  )
}

type DropdownMenuRadioGroupProps = MenuPrimitive.RadioGroup.Props

export function DropdownMenuRadioGroup(props: DropdownMenuRadioGroupProps) {
  return <MenuPrimitive.RadioGroup data-slot='dropdown-menu-radio-group' {...props} />
}

type DropdownMenuRadioItemProps = {
  indicator?: 'check' | 'dot'
  inset?: boolean
} & WithStringClassName<MenuPrimitive.RadioItem.Props>

export function DropdownMenuRadioItem(props: DropdownMenuRadioItemProps) {
  const { className, children, inset, indicator = 'check', ...rest } = props

  return (
    <MenuPrimitive.RadioItem
      data-slot='dropdown-menu-radio-item'
      data-inset={inset}
      className={cn(
        'relative flex detent-item w-full min-w-0 cursor-default items-center gap-2.5 rounded-md py-1.5 pr-8 pl-2 text-sm select-none focus-visible:-outline-offset-2',
        'data-highlighted:bg-accent data-highlighted:text-accent-foreground',
        'data-inset:pl-8',
        'data-disabled:pointer-events-none data-disabled:opacity-50',
        '[&_svg]:pointer-events-none [&_svg]:shrink-0',
        "[&_svg:not([class*='size-'])]:size-4",
        className,
      )}
      {...rest}
    >
      <span
        className='pointer-events-none absolute right-2 flex size-4 items-center justify-center text-signal-ink'
        data-slot='dropdown-menu-radio-item-indicator'
      >
        <MenuPrimitive.RadioItemIndicator>
          {indicator === 'dot' ? (
            <span className='block size-1.75 rounded-full bg-signal forced-colors:bg-[Highlight]' />
          ) : (
            <CheckIcon aria-hidden='true' />
          )}
        </MenuPrimitive.RadioItemIndicator>
      </span>
      {children}
    </MenuPrimitive.RadioItem>
  )
}

type DropdownMenuSeparatorProps = WithStringClassName<MenuPrimitive.Separator.Props>

export function DropdownMenuSeparator(props: DropdownMenuSeparatorProps) {
  const { className, ...rest } = props

  return (
    <MenuPrimitive.Separator
      data-slot='dropdown-menu-separator'
      className={cn('-mx-1 my-1 h-px bg-border', className)}
      {...rest}
    />
  )
}

type DropdownMenuShortcutProps = React.ComponentProps<'span'>

export function DropdownMenuShortcut(props: DropdownMenuShortcutProps) {
  const { className, ...rest } = props

  return (
    <span
      data-slot='dropdown-menu-shortcut'
      className={cn(
        'ml-auto ps-4 font-mono text-xs tracking-normal text-muted-foreground group-focus/dropdown-menu-item:text-accent-foreground',
        className,
      )}
      {...rest}
    />
  )
}
