import { Input as InputPrimitive } from '@base-ui/react/input'
import { cn } from '@nelsonlaidev/ui/cn'

import { textControl } from '../internal/field-styles'

type InputProps = React.ComponentProps<'input'>

export function Input(props: InputProps) {
  const { className, type, ...rest } = props

  return (
    <InputPrimitive
      type={type}
      data-slot='input'
      className={cn(
        textControl,
        'h-10 min-w-0 py-1 disabled:pointer-events-none',
        'file:inline-flex file:h-7 file:border-0 file:bg-transparent file:text-sm file:font-medium file:text-foreground',
        className,
      )}
      {...rest}
    />
  )
}
