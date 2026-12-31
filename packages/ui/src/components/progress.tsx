import { cn } from '@nelsonlaidev/ui/cn'

type ProgressProps = React.ComponentProps<'progress'>

export function Progress(props: ProgressProps) {
  const { className, ...rest } = props

  return (
    <progress
      data-slot='progress'
      className={cn(
        'block h-2 w-full overflow-hidden rounded-full border-0 accent-signal',
        'not-indeterminate:appearance-none not-indeterminate:bg-muted',
        '[&::-moz-progress-bar]:bg-signal [&::-webkit-progress-bar]:bg-muted [&::-webkit-progress-value]:bg-signal',
        className,
      )}
      {...rest}
    />
  )
}
