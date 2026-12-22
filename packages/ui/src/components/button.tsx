import type { VariantProps } from 'class-variance-authority'

import { Button as ButtonPrimitive } from '@base-ui/react/button'
import { cva } from 'class-variance-authority'
import { cn } from 'cn'

export const buttonVariants = cva(
  [
    'group/button inline-flex shrink-0 items-center justify-center rounded-lg border border-transparent bg-clip-padding text-sm font-medium tracking-[-.012em] whitespace-nowrap detent-control select-none',
    'active:shadow-none active:duration-(--fast) motion-safe:active:not-aria-[haspopup]:translate-y-px',
    'disabled:pointer-events-none disabled:opacity-45 aria-busy:cursor-wait',
    'aria-invalid:border-destructive aria-invalid:ring-2 aria-invalid:ring-destructive/15',
    "[&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
  ],
  {
    variants: {
      variant: {
        default: 'bg-primary text-primary-foreground shadow-key hover:bg-primary/88 active:bg-primary/95',
        outline:
          'border-input bg-panel shadow-key hover:border-foreground/35 hover:bg-surface hover:text-foreground aria-expanded:bg-muted aria-expanded:text-foreground',
        secondary: [
          'bg-secondary text-secondary-foreground',
          'hover:bg-[color-mix(in_oklch,var(--secondary),var(--foreground)_5%)]',
          'aria-expanded:bg-secondary aria-expanded:text-secondary-foreground',
        ],
        ghost: 'text-copy hover:bg-muted hover:text-foreground aria-expanded:bg-muted aria-expanded:text-foreground',
        destructive: 'bg-destructive/10 text-destructive hover:bg-destructive/15 active:bg-destructive/20',
        link: 'text-foreground underline decoration-input underline-offset-4 hover:decoration-signal',
      },
      size: {
        default:
          'h-10 gap-2 px-3.5 in-data-[slot=button-group]:rounded-md has-data-[icon=inline-end]:pr-2 has-data-[icon=inline-start]:pl-2',
        xs: [
          'h-6 gap-1 rounded-[min(var(--radius-md),8px)] px-2 text-xs in-data-[slot=button-group]:rounded-md',
          'has-data-[icon=inline-end]:pr-1.5',
          'has-data-[icon=inline-start]:pl-1.5',
          "[&_svg:not([class*='size-'])]:size-3",
        ],
        sm: 'h-8 gap-1 rounded-[min(var(--radius-md),10px)] px-2.5 in-data-[slot=button-group]:rounded-md has-data-[icon=inline-end]:pr-1.5 has-data-[icon=inline-start]:pl-1.5',
        lg: 'h-12 gap-2 px-5 text-[.9375rem] has-data-[icon=inline-end]:pr-2 has-data-[icon=inline-start]:pl-2',
        icon: 'size-10',
        'icon-xs':
          "size-6 rounded-[min(var(--radius-md),8px)] in-data-[slot=button-group]:rounded-md [&_svg:not([class*='size-'])]:size-3",
        'icon-sm': 'size-8 rounded-[min(var(--radius-md),10px)] in-data-[slot=button-group]:rounded-md',
        'icon-lg': 'size-12',
      },
    },
    defaultVariants: {
      variant: 'default',
      size: 'default',
    },
  },
)

type ButtonProps = ButtonPrimitive.Props & VariantProps<typeof buttonVariants>

export function Button(props: ButtonProps) {
  const { children, className, variant = 'default', size = 'default', ...rest } = props

  return (
    <ButtonPrimitive
      data-slot='button'
      data-variant={variant}
      data-size={size}
      className={cn(buttonVariants({ variant, size, className }))}
      {...rest}
    >
      {children}
    </ButtonPrimitive>
  )
}
