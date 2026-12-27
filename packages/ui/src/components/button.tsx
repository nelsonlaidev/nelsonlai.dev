import type { VariantProps } from 'class-variance-authority'
import type { WithStringClassName } from '../types'

import { Button as ButtonPrimitive } from '@base-ui/react/button'
import { cn } from '@nelsonlaidev/ui/cn'

import { buttonVariants } from './button-styles'

type ButtonProps = WithStringClassName<ButtonPrimitive.Props> & VariantProps<typeof buttonVariants>

export function Button(props: ButtonProps) {
  const { children, className, variant = 'default', size = 'default', ...rest } = props

  return (
    <ButtonPrimitive
      data-slot='button'
      data-variant={variant}
      data-size={size}
      className={cn(buttonVariants({ variant, size }), className)}
      {...rest}
    >
      {children}
    </ButtonPrimitive>
  )
}
