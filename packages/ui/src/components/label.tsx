import { css, cx } from '@detent/ui/css'

type LabelProps = React.ComponentProps<'label'>

export function Label(props: LabelProps) {
  const { children, className, htmlFor, ...rest } = props

  return (
    <label
      data-slot='label'
      htmlFor={htmlFor}
      className={cx(
        css({
          userSelect: 'none',
          _lowSpecificity: {
            display: 'flex',
            gap: '2',
            alignItems: 'center',
            fontSize: 'sm',
            fontWeight: 'medium',
            letterSpacing: '[-.008em]',
            lineHeight: '[1.25rem]',
          },
          '[data-slot=field][data-disabled=true] &': { opacity: 0.5, pointerEvents: 'none' },
          '[data-slot=switch]:disabled ~ &': { cursor: 'not-allowed', opacity: 0.5 },
          '[data-slot=switch][data-disabled]:not([data-disabled=false]) ~ &': { cursor: 'not-allowed', opacity: 0.5 },
        }),
        className,
      )}
      {...rest}
    >
      {children}
    </label>
  )
}
