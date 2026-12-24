import { css, cx } from '@detent/ui/css'

type SkeletonProps = React.ComponentProps<'span'>

export function Skeleton(props: SkeletonProps) {
  const { children, className, ...rest } = props

  return (
    <span
      data-slot='skeleton'
      className={cx(
        css({
          backgroundColor: 'skeleton',
          overflow: 'hidden',
          isolation: 'isolate',
          _lowSpecificity: { display: 'block', position: 'relative', borderRadius: 'lg' },
        }),
        className,
      )}
      {...rest}
    >
      <span
        aria-hidden='true'
        className={css({
          inset: '0',
          position: 'absolute',
          borderRadius: 'inherit',
          backgroundColor: 'foreground/9.5',
          pointerEvents: 'none',
          _motionSafe: { animation: 'skeleton-breathe' },
          _dark: { backgroundColor: 'foreground/7.5' },
        })}
      />
      {children}
    </span>
  )
}
