import type { SelectVariant } from '@detent/ui/recipes'
import type { WithStringClassName } from '../types'

import { Select as SelectPrimitive } from '@base-ui/react/select'
import { css, cx } from '@detent/ui/css'
import { popup, select } from '@detent/ui/recipes'
import { CheckIcon, ChevronDownIcon } from 'lucide-react'
import { useCallback, useRef } from 'react'

import { useIsMobile } from '../hooks/use-mobile'
import { NativeSelect, selectField, selectFrame } from './native-select'

const selectStyles = select()

export const Select = SelectPrimitive.Root

type SelectGroupProps = WithStringClassName<SelectPrimitive.Group.Props>

export function SelectGroup(props: SelectGroupProps) {
  const { className, ...rest } = props

  return <SelectPrimitive.Group data-slot='select-group' className={cx(selectStyles.group, className)} {...rest} />
}

type SelectValueProps = WithStringClassName<SelectPrimitive.Value.Props>

export function SelectValue(props: SelectValueProps) {
  const { className, ...rest } = props

  return <SelectPrimitive.Value data-slot='select-value' className={cx(selectStyles.value, className)} {...rest} />
}

type SelectTriggerProps = SelectVariant & WithStringClassName<SelectPrimitive.Trigger.Props>

export function SelectTrigger(props: SelectTriggerProps) {
  const { className, size = 'default', children, ...rest } = props

  return (
    <SelectPrimitive.Trigger
      data-slot='select-trigger'
      data-size={size}
      className={cx(select({ size }).trigger, className)}
      {...rest}
    >
      {children}
      <SelectPrimitive.Icon render={<ChevronDownIcon aria-hidden='true' className={selectStyles.icon} />} />
    </SelectPrimitive.Trigger>
  )
}

type SelectContentProps = WithStringClassName<SelectPrimitive.Popup.Props> &
  Pick<SelectPrimitive.Positioner.Props, 'align' | 'alignOffset' | 'side' | 'sideOffset' | 'alignItemWithTrigger'>

export function SelectContent(props: SelectContentProps) {
  const {
    className,
    children,
    side = 'bottom',
    sideOffset = 4,
    align = 'start',
    alignOffset = 0,
    alignItemWithTrigger = false,
    ...rest
  } = props

  return (
    <SelectPrimitive.Portal>
      <SelectPrimitive.Positioner
        side={side}
        sideOffset={sideOffset}
        align={align}
        alignOffset={alignOffset}
        alignItemWithTrigger={alignItemWithTrigger}
        className={selectStyles.positioner}
      >
        <SelectPrimitive.Popup
          data-slot='select-content'
          data-align-trigger={alignItemWithTrigger}
          className={cx(popup({ variant: 'select' }), className)}
          {...rest}
        >
          <SelectPrimitive.List className={selectStyles.list}>{children}</SelectPrimitive.List>
        </SelectPrimitive.Popup>
      </SelectPrimitive.Positioner>
    </SelectPrimitive.Portal>
  )
}

type SelectLabelProps = WithStringClassName<SelectPrimitive.GroupLabel.Props>

export function SelectLabel(props: SelectLabelProps) {
  const { className, ...rest } = props

  return <SelectPrimitive.GroupLabel data-slot='select-label' className={cx(selectStyles.label, className)} {...rest} />
}

type SelectItemProps = WithStringClassName<SelectPrimitive.Item.Props>

export function SelectItem(props: SelectItemProps) {
  const { className, children, ...rest } = props

  return (
    <SelectPrimitive.Item data-slot='select-item' className={cx(selectStyles.item, className)} {...rest}>
      <SelectPrimitive.ItemText className={selectStyles.itemText}>{children}</SelectPrimitive.ItemText>
      <SelectPrimitive.ItemIndicator render={<span className={selectStyles.indicator} />}>
        <CheckIcon aria-hidden='true' />
      </SelectPrimitive.ItemIndicator>
    </SelectPrimitive.Item>
  )
}

type SelectSeparatorProps = WithStringClassName<SelectPrimitive.Separator.Props>

export function SelectSeparator(props: SelectSeparatorProps) {
  const { className, ...rest } = props

  return (
    <SelectPrimitive.Separator
      data-slot='select-separator'
      className={cx(selectStyles.separator, className)}
      {...rest}
    />
  )
}

type Option = { value: string; label: string; disabled?: boolean; lang?: string; group?: string }

type ResponsiveSelectProps = Pick<
  React.ComponentProps<'select'>,
  'id' | 'title' | 'aria-label' | 'aria-invalid' | 'name' | 'disabled' | 'required' | 'className'
> & {
  options: readonly Option[]
  value: string
  onValueChange: (value: string) => void
  mode?: 'auto' | 'native' | 'custom'
  containerClassName?: string
  startIcon?: React.ReactNode
  popupTheme?: 'light' | 'dark'
}

/** Use one form control and a shared selection model across input methods. */
export function ResponsiveSelect(props: ResponsiveSelectProps) {
  const {
    options,
    value,
    onValueChange,
    mode = 'auto',
    containerClassName,
    className,
    startIcon,
    popupTheme,
    name,
    required,
    disabled,
    ...field
  } = props
  const mobile = useIsMobile('(width < 768px), (pointer: coarse)', true)
  const native = mode === 'native' || (mode === 'auto' && mobile)
  const restoreFocusRef = useRef(false)
  const fieldRef = useCallback((element: HTMLButtonElement | HTMLSelectElement | null) => {
    if (!element) return
    if (restoreFocusRef.current) {
      restoreFocusRef.current = false
      element.focus({ preventScroll: true })
    }

    // A custom select can own focus inside a portaled list when the input method changes.
    return () => {
      const doc = element.ownerDocument
      const listId = element.getAttribute('aria-controls')
      restoreFocusRef.current =
        doc.activeElement === element ||
        Boolean(listId && doc.querySelector(`#${CSS.escape(listId)}`)?.contains(doc.activeElement))
    }
  }, [])

  const groups = Map.groupBy(options, (option) => option.group)
  if (native) {
    return (
      <NativeSelect
        {...field}
        ref={fieldRef}
        name={name}
        required={required}
        disabled={disabled}
        value={value}
        onChange={(event) => {
          onValueChange(event.currentTarget.value)
        }}
        containerClassName={containerClassName}
        className={className}
        startIcon={startIcon}
      >
        {Array.from(groups, ([group, entries]) => {
          const items = entries.map((item) => (
            <option key={item.value} value={item.value} lang={item.lang} disabled={item.disabled}>
              {item.label}
            </option>
          ))
          return group ? (
            <optgroup label={group} key={group}>
              {items}
            </optgroup>
          ) : (
            items
          )
        })}
      </NativeSelect>
    )
  }

  return (
    <Select
      items={options}
      name={name}
      required={required}
      disabled={disabled}
      value={value}
      onValueChange={(next) => {
        if (next !== null) onValueChange(next)
      }}
    >
      <span data-slot='select-control' className={cx(selectFrame, containerClassName)}>
        {startIcon}
        <SelectPrimitive.Trigger
          {...field}
          ref={fieldRef}
          data-slot='select-trigger'
          className={cx(selectField, selectStyles.responsiveTrigger, className)}
        >
          <SelectValue />
        </SelectPrimitive.Trigger>
        <ChevronDownIcon aria-hidden='true' className={selectStyles.chevron} />
      </span>
      <SelectContent
        data-theme={popupTheme}
        className={css({
          maxWidth: '[min(24rem, var(--available-width))]',
          minWidth: '[max(9rem, var(--anchor-width))]',
          width: 'max',
        })}
      >
        {Array.from(groups, ([group, entries]) => (
          <SelectGroup key={group ?? ''}>
            {group && <SelectLabel>{group}</SelectLabel>}
            {entries.map((item) => (
              <SelectItem key={item.value} value={item.value} lang={item.lang} disabled={item.disabled}>
                {item.label}
              </SelectItem>
            ))}
          </SelectGroup>
        ))}
      </SelectContent>
    </Select>
  )
}
