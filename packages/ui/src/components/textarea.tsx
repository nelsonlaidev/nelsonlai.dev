import { cx } from '@detent/ui/css'
import { textControl } from '@detent/ui/recipes'

type TextareaProps = React.ComponentProps<'textarea'>

export function Textarea(props: TextareaProps) {
  const { className, ...rest } = props

  return <textarea data-slot='textarea' className={cx(textControl({ control: 'textarea' }), className)} {...rest} />
}
