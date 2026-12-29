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
  const { bare, startIcon, containerClassName, className, ...rest } = props
  const framed = !bare && !rest.multiple && rest.size === undefined
  const select = (
    <select
      data-slot='native-select'
      className={cn(
        'min-w-0 cursor-pointer disabled:cursor-not-allowed',
        framed && selectField,
        framed && startIcon && 'pl-[2.35rem]',
        className,
      )}
      {...rest}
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
