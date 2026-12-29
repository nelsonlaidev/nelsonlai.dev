import { Field as FieldPrimitive } from '@base-ui/react/field'
import { cn } from '@nelsonlaidev/ui/cn'
import { ChevronDownIcon } from 'lucide-react'

import { selectField, selectFrame } from '../internal/field-styles'

type NativeSelectProps = React.ComponentProps<'select'> & {
  /** Let the parent supply the visible trigger, including its focus ring. */
  bare?: boolean
  startIcon?: React.ReactNode
  containerClassName?: string
}

export function NativeSelect(props: NativeSelectProps) {
  const { bare, startIcon, containerClassName, className, id, name, disabled, ...rest } = props
  const framed = !bare && !rest.multiple && rest.size === undefined
  const select = (
    <FieldPrimitive.Control
      id={id}
      name={name}
      disabled={disabled}
      render={<select {...rest} />}
      data-slot='native-select'
      className={cn(
        'min-w-0 cursor-pointer disabled:cursor-not-allowed',
        framed && selectField,
        framed && startIcon && 'pl-[2.35rem]',
        className,
      )}
    />
  )

  if (!framed) return select

  return (
    <span data-slot='native-select-control' className={cn(selectFrame, containerClassName)}>
      {startIcon}
      {select}
      <ChevronDownIcon aria-hidden='true' className='right-3' />
    </span>
  )
}
