import type { ButtonVariant } from '@detent/ui/recipes'
import type { WithStringClassName } from '../types'

import { Button as ButtonPrimitive } from '@base-ui/react/button'
import { cx } from '@detent/ui/css'
import { button } from '@detent/ui/recipes'

type ButtonProps = WithStringClassName<ButtonPrimitive.Props> & ButtonVariant

export function Button(props: ButtonProps) {
  const { children, className, variant = 'default', size = 'default', ...rest } = props

  return (
    <ButtonPrimitive
      data-slot='button'
      data-variant={variant}
      data-size={size}
      className={cx(button({ variant, size }), className)}
      {...rest}
    >
      {children}
    </ButtonPrimitive>
  )
}
