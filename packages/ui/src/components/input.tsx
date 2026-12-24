import { Input as InputPrimitive } from '@base-ui/react/input'
import { cx } from '@detent/ui/css'
import { textControl } from '@detent/ui/recipes'

type InputProps = React.ComponentProps<'input'>

export function Input(props: InputProps) {
  const { className, type, ...rest } = props

  return (
    <InputPrimitive
      type={type}
      data-slot='input'
      className={cx(textControl({ control: 'input' }), className)}
      {...rest}
    />
  )
}
