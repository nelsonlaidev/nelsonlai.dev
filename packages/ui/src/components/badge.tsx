import type { VariantProps } from 'class-variance-authority'

import { mergeProps } from '@base-ui/react/merge-props'
import { useRender } from '@base-ui/react/use-render'
import { cva } from 'class-variance-authority'
import { cn } from 'cn'

export const badgeVariants = cva(
  [
    'group/badge inline-flex h-5 w-fit shrink-0 items-center justify-center gap-1 overflow-hidden',
    'rounded-md border border-transparent px-2 py-0.5 text-xs font-medium whitespace-nowrap tabular-nums transition-[background-color,border-color,color]',
    'has-data-[icon=inline-end]:pr-1.5 has-data-[icon=inline-start]:pl-1.5',
    'aria-invalid:border-destructive aria-invalid:ring-destructive/40',
    '[&>svg]:pointer-events-none [&>svg]:size-3!',
  ],
  {
    variants: {
      variant: {
        neutral: 'bg-foreground/5 text-foreground',
        info: 'bg-(--nl-info)/10 text-(--nl-info)',
        success: 'bg-(--nl-success)/10 text-(--nl-success)',
        warning: 'bg-(--nl-warning)/10 text-(--nl-warning)',
        danger: 'bg-destructive/10 text-destructive',
        default: 'bg-primary text-primary-foreground [a,button]:hover:bg-primary/80',
        secondary: 'bg-secondary text-secondary-foreground [a,button]:hover:bg-secondary/80',
        destructive: 'bg-destructive/10 text-destructive [a,button]:hover:bg-destructive/20',
        outline: 'border-border text-foreground [a,button]:hover:bg-muted [a,button]:hover:text-muted-foreground',
        ghost: 'text-copy hover:bg-muted hover:text-foreground',
        link: 'text-signal-ink underline-offset-4 hover:underline',
      },
    },
    defaultVariants: {
      variant: 'default',
    },
  },
)

type BadgeProps = useRender.ComponentProps<'span'> & VariantProps<typeof badgeVariants>

export function Badge(props: BadgeProps) {
  const { className, variant = 'default', render, ...rest } = props

  return useRender({
    defaultTagName: 'span',
    props: mergeProps<'span'>(
      {
        className: cn(badgeVariants({ variant }), className),
      },
      rest,
    ),
    render,
    state: {
      slot: 'badge',
      variant,
    },
  })
}
