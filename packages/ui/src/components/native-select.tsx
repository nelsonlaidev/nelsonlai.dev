import { cn } from 'cn'
import { ChevronDownIcon } from 'lucide-react'

export const selectFrame =
  'relative inline-flex h-10 min-w-0 items-center rounded-lg border border-input bg-panel text-sm text-foreground detent-control focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-ring has-disabled:opacity-50 has-aria-invalid:border-destructive hover:border-foreground/35 hover:bg-surface touch-manipulation [&>svg]:pointer-events-none [&>svg]:absolute [&>svg]:size-4 [&>svg]:text-muted-foreground [&>svg:first-child]:left-3'
export const selectField =
  'size-full min-w-0 cursor-pointer appearance-none truncate bg-transparent pr-9 pl-3 text-start leading-[inherit] font-[500] focus-visible:outline-none! disabled:cursor-not-allowed'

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
