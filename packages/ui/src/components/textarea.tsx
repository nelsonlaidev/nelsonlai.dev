import { cn } from '@nelsonlaidev/ui/cn'

import { textControl } from '../internal/field-styles'

type TextareaProps = React.ComponentProps<'textarea'>

export function Textarea(props: TextareaProps) {
  const { className, ...rest } = props

  return (
    <textarea
      data-slot='textarea'
      className={cn(textControl, 'flex field-sizing-content min-h-24 py-2.5 text-base/relaxed', className)}
      {...rest}
    />
  )
}
