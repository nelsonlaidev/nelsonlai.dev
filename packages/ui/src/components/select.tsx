import type { WithStringClassName } from '../types'

import { Select as SelectPrimitive } from '@base-ui/react/select'
import { cn } from '@nelsonlaidev/ui/cn'
import { CheckIcon, ChevronDownIcon } from 'lucide-react'
import { useCallback, useRef } from 'react'

import { useIsMobile } from '../hooks/use-mobile'
import { selectField, selectFrame } from '../internal/field-styles'
import { popupClassName } from '../internal/popup-styles'
import { NativeSelect } from './native-select'

type SelectProps<Value, Multiple extends boolean | undefined> = SelectPrimitive.Root.Props<Value, Multiple>

export function Select<Value, Multiple extends boolean | undefined = false>(props: SelectProps<Value, Multiple>) {
  return <SelectPrimitive.Root<Value, Multiple> data-slot='select' {...props} />
}

type SelectGroupProps = WithStringClassName<SelectPrimitive.Group.Props>

export function SelectGroup(props: SelectGroupProps) {
  const { className, ...rest } = props

  return <SelectPrimitive.Group data-slot='select-group' className={cn('scroll-my-1', className)} {...rest} />
}

type SelectValueProps = WithStringClassName<SelectPrimitive.Value.Props>

export function SelectValue(props: SelectValueProps) {
  const { className, ...rest } = props

  return (
    <SelectPrimitive.Value
      data-slot='select-value'
      className={cn('min-w-0 flex-1 truncate text-start', className)}
      {...rest}
    />
  )
}

type SelectTriggerProps = {
  size?: 'sm' | 'default'
} & WithStringClassName<SelectPrimitive.Trigger.Props>

export function SelectTrigger(props: SelectTriggerProps) {
  const { className, size = 'default', children, ...rest } = props

  return (
    <SelectPrimitive.Trigger
      data-slot='select-trigger'
      data-size={size}
      className={cn(
        'detent-control flex w-fit items-center justify-between gap-1.5 rounded-lg border border-input py-2 pr-2 pl-2.5 text-sm whitespace-nowrap shadow-none hover:border-foreground/35',
        'disabled:cursor-not-allowed disabled:opacity-50',
        'aria-invalid:ring-2',
        'data-placeholder:text-muted-foreground',
        'data-[size=default]:h-10',
        'data-[size=sm]:h-8',
        '*:data-[slot=select-value]:line-clamp-1 *:data-[slot=select-value]:flex *:data-[slot=select-value]:items-center *:data-[slot=select-value]:gap-1.5',
        'bg-panel hover:bg-surface',
        'aria-invalid:border-destructive aria-invalid:ring-destructive/15',
        '[&_svg]:pointer-events-none [&_svg]:shrink-0',
        "[&_svg:not([class*='size-'])]:size-4",
        className,
      )}
      {...rest}
    >
      {children}
      <SelectPrimitive.Icon
        render={<ChevronDownIcon aria-hidden='true' className='pointer-events-none size-4 text-muted-foreground' />}
      />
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
        className='isolate z-(--ui-floating-layer)'
      >
        <SelectPrimitive.Popup
          data-slot='select-content'
          data-align-trigger={alignItemWithTrigger}
          className={cn(
            popupClassName,
            'relative isolate z-(--ui-floating-layer) w-(--anchor-width) min-w-36 overflow-hidden',
            'data-[align-trigger=true]:animate-none',
            className,
          )}
          {...rest}
        >
          <SelectPrimitive.List className='max-h-[min(22rem,var(--available-height))] scrollbar-thin overflow-x-hidden overflow-y-auto overscroll-contain p-1'>
            {children}
          </SelectPrimitive.List>
        </SelectPrimitive.Popup>
      </SelectPrimitive.Positioner>
    </SelectPrimitive.Portal>
  )
}

type SelectLabelProps = WithStringClassName<SelectPrimitive.GroupLabel.Props>

export function SelectLabel(props: SelectLabelProps) {
  const { className, ...rest } = props

  return (
    <SelectPrimitive.GroupLabel
      data-slot='select-label'
      className={cn('px-2 py-1.5 text-xs font-medium text-muted-foreground', className)}
      {...rest}
    />
  )
}

type SelectItemProps = WithStringClassName<SelectPrimitive.Item.Props>

export function SelectItem(props: SelectItemProps) {
  const { className, children, ...rest } = props

  return (
    <SelectPrimitive.Item
      data-slot='select-item'
      className={cn(
        'relative flex detent-item w-full cursor-default items-center gap-2 rounded-md py-1.5 pr-8 pl-2 text-sm select-none focus-visible:-outline-offset-2',
        'data-highlighted:bg-accent data-highlighted:text-foreground',
        'data-disabled:pointer-events-none data-disabled:opacity-50',
        '[&_svg]:pointer-events-none [&_svg]:shrink-0',
        "[&_svg:not([class*='size-'])]:size-4",
        '*:[span]:last:flex *:[span]:last:items-center *:[span]:last:gap-2',
        className,
      )}
      {...rest}
    >
      <SelectPrimitive.ItemText className='flex min-w-0 flex-1 gap-2 wrap-anywhere'>
        {children}
      </SelectPrimitive.ItemText>
      <SelectPrimitive.ItemIndicator
        render={
          <span className='pointer-events-none absolute right-2 flex size-4 items-center justify-center text-signal-ink' />
        }
      >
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
      className={cn('pointer-events-none -mx-1 my-1 h-px bg-border', className)}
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

  const groups = new Map<Option['group'], Option[]>()

  for (const option of options) {
    const entries = groups.get(option.group)
    if (entries) entries.push(option)
    else groups.set(option.group, [option])
  }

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
      <span data-slot='select-control' className={cn(selectFrame, containerClassName)}>
        {startIcon}
        <SelectPrimitive.Trigger
          {...field}
          ref={fieldRef}
          data-slot='select-trigger'
          className={cn(selectField, 'flex items-center', startIcon && 'pl-[2.35rem]', className)}
        >
          <SelectValue lang={options.find((option) => option.value === value)?.lang} />
        </SelectPrimitive.Trigger>
        <ChevronDownIcon aria-hidden='true' className='right-3' />
      </span>
      <SelectContent
        data-theme={popupTheme}
        className='w-max max-w-[min(24rem,var(--available-width))] min-w-[max(9rem,var(--anchor-width))]'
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
