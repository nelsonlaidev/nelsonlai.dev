import { Field as FieldPrimitive } from '@base-ui/react/field'
import { cn } from '@nelsonlaidev/ui/cn'

import { textControl } from '../internal/field-styles'

type TextareaProps = React.ComponentProps<'textarea'>

export function Textarea(props: TextareaProps) {
  const { className, id, name, disabled, ...rest } = props

  return (
    <FieldPrimitive.Control
      id={id}
      name={name}
      disabled={disabled}
      render={<textarea {...rest} />}
      data-slot='textarea'
      className={cn(textControl, 'flex field-sizing-content min-h-24 py-2.5 text-base/relaxed', className)}
    />
  )
}
