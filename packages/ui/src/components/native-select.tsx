import { css, cx } from '@detent/ui/css'
import { selectControl } from '@detent/ui/recipes'
import { ChevronDownIcon } from 'lucide-react'

export const { frame: selectFrame, field: selectField } = selectControl()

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
      className={cx(
        css({ _lowSpecificity: { cursor: 'pointer', minWidth: '0' }, _disabled: { cursor: 'not-allowed' } }),
        framed && selectField,
        className,
      )}
      {...rest}
    />
  )

  if (!framed) return select

  return (
    <span data-slot='native-select-control' className={cx(selectFrame, containerClassName)}>
      {startIcon}
      {select}
      <ChevronDownIcon aria-hidden='true' className={css({ right: '3' })} />
    </span>
  )
}
