import { Input as InputPrimitive } from '@base-ui/react/input'
import { cn } from 'cn'

type InputProps = React.ComponentProps<'input'>

export function Input(props: InputProps) {
  const { className, type, ...rest } = props

  return (
    <InputPrimitive
      type={type}
      data-slot='input'
      className={cn(
        'h-10 w-full min-w-0 rounded-lg border border-input px-3 py-1 text-base shadow-none detent-control hover:border-foreground/35',
        'file:inline-flex file:h-7 file:border-0 file:bg-transparent file:text-sm file:font-medium file:text-foreground',
        'placeholder:text-muted-foreground read-only:text-copy',
        'disabled:pointer-events-none disabled:cursor-not-allowed disabled:bg-muted disabled:opacity-50',
        'aria-invalid:ring-2',
        'md:text-sm',
        'bg-panel',
        'aria-invalid:border-destructive aria-invalid:ring-destructive/15',
        className,
      )}
      {...rest}
    />
  )
}
