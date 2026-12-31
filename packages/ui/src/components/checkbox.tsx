import type { WithStringClassName } from '../types'

import { Checkbox as Primitive } from '@base-ui/react/checkbox'
import { cn } from '@nelsonlaidev/ui/cn'
import { CheckIcon, MinusIcon } from 'lucide-react'

type CheckboxProps = Omit<WithStringClassName<Primitive.Root.Props>, 'children'>

export function Checkbox(props: CheckboxProps) {
  const { className, indeterminate, ...rest } = props

  return (
    <Primitive.Root
      data-slot='checkbox'
      indeterminate={indeterminate}
      className={cn(
        'peer detent-control relative inline-flex size-4.5 shrink-0 items-center justify-center rounded-[5px] border border-muted-foreground bg-panel text-primary-foreground',
        'after:absolute after:-inset-1 pointer-coarse:after:-inset-3',
        'data-indeterminate:border-primary data-indeterminate:bg-primary data-checked:border-primary data-checked:bg-primary',
        'aria-invalid:border-destructive aria-invalid:ring-2 aria-invalid:ring-destructive/15 data-disabled:cursor-not-allowed data-disabled:opacity-50',
        className,
      )}
      {...rest}
    >
      <Primitive.Indicator data-slot='checkbox-indicator'>
        {indeterminate ? (
          <MinusIcon aria-hidden='true' className='size-3.5' />
        ) : (
          <CheckIcon aria-hidden='true' className='size-3.5' strokeWidth={3} />
        )}
      </Primitive.Indicator>
    </Primitive.Root>
  )
}
