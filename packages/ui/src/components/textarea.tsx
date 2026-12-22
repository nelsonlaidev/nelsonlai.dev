import { cn } from 'cn'

type TextareaProps = React.ComponentProps<'textarea'>

export function Textarea(props: TextareaProps) {
  const { className, ...rest } = props

  return (
    <textarea
      data-slot='textarea'
      className={cn(
        'flex field-sizing-content min-h-24 w-full rounded-lg border border-input px-3 py-2.5 text-base/relaxed shadow-none detent-control hover:border-foreground/35',
        'placeholder:text-muted-foreground read-only:text-copy',
        'disabled:cursor-not-allowed disabled:bg-muted disabled:opacity-50',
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
