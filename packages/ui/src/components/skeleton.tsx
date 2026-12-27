import { cn } from '@nelsonlaidev/ui/cn'

type SkeletonProps = React.ComponentProps<'span'>

export function Skeleton(props: SkeletonProps) {
  const { children, className, ...rest } = props

  return (
    <span
      data-slot='skeleton'
      className={cn('relative isolate block overflow-hidden rounded-lg bg-skeleton', className)}
      {...rest}
    >
      <span
        aria-hidden='true'
        className='pointer-events-none absolute inset-0 rounded-[inherit] bg-foreground/9.5 motion-safe:animate-skeleton-breathe dark:bg-foreground/7.5'
      />
      {children}
    </span>
  )
}
