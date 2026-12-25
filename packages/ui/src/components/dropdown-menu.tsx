import type { DropdownMenuVariant } from '@detent/ui/recipes'
import type { WithStringClassName } from '../types'

import { Menu as MenuPrimitive } from '@base-ui/react/menu'
import { css, cx } from '@detent/ui/css'
import { dropdownMenu, popup } from '@detent/ui/recipes'
import { CheckIcon, ChevronRightIcon } from 'lucide-react'

const dropdownMenuStyles = dropdownMenu()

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
        className={dropdownMenuStyles.positioner}
        align={align}
        alignOffset={alignOffset}
        side={side}
        sideOffset={sideOffset}
      >
        <MenuPrimitive.Popup
          data-slot='dropdown-menu-content'
          className={cx(popup({ variant: 'menu' }), className)}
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
      className={cx(dropdownMenuStyles.label, className)}
      {...rest}
    />
  )
}

type DropdownMenuItemProps = {
  inset?: boolean
} & DropdownMenuVariant &
  WithStringClassName<MenuPrimitive.Item.Props>

export function DropdownMenuItem(props: DropdownMenuItemProps) {
  const { className, inset, variant = 'default', ...rest } = props

  return (
    <MenuPrimitive.Item
      data-slot='dropdown-menu-item'
      data-inset={inset}
      data-variant={variant}
      className={cx(dropdownMenu({ variant }).item, className)}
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
      className={cx(dropdownMenuStyles.subTrigger, className)}
      {...rest}
    >
      {children}
      <ChevronRightIcon aria-hidden='true' className={dropdownMenuStyles.subIcon} />
    </MenuPrimitive.SubmenuTrigger>
  )
}

type DropdownMenuSubContentProps = React.ComponentProps<typeof DropdownMenuContent>

export function DropdownMenuSubContent(props: DropdownMenuSubContentProps) {
  const { align = 'start', alignOffset = -3, side = 'right', sideOffset = 0, className, ...rest } = props

  return (
    <DropdownMenuContent
      data-slot='dropdown-menu-sub-content'
      className={cx(css({ _lowSpecificity: { minWidth: '[min(10rem, var(--available-width))]' } }), className)}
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
      className={cx(dropdownMenuStyles.choiceItem, className)}
      checked={checked}
      {...rest}
    >
      <span className={dropdownMenuStyles.indicator} data-slot='dropdown-menu-checkbox-item-indicator'>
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
      className={cx(dropdownMenuStyles.choiceItem, className)}
      {...rest}
    >
      <span className={dropdownMenuStyles.indicator} data-slot='dropdown-menu-radio-item-indicator'>
        <MenuPrimitive.RadioItemIndicator>
          {indicator === 'dot' ? <span className={dropdownMenuStyles.dot} /> : <CheckIcon aria-hidden='true' />}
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
      className={cx(dropdownMenuStyles.separator, className)}
      {...rest}
    />
  )
}

type DropdownMenuShortcutProps = React.ComponentProps<'span'>

export function DropdownMenuShortcut(props: DropdownMenuShortcutProps) {
  const { className, ...rest } = props

  return <span data-slot='dropdown-menu-shortcut' className={cx(dropdownMenuStyles.shortcut, className)} {...rest} />
}
