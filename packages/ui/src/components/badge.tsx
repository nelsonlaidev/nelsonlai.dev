import type { BadgeVariant } from '@detent/ui/recipes'

import { mergeProps } from '@base-ui/react/merge-props'
import { useRender } from '@base-ui/react/use-render'
import { cx } from '@detent/ui/css'
import { badge } from '@detent/ui/recipes'

export { badge as badgeVariants } from '@detent/ui/recipes'

type BadgeProps = useRender.ComponentProps<'span'> & BadgeVariant

export function Badge(props: BadgeProps) {
  const { className, variant = 'default', render, ...rest } = props

  return useRender({
    defaultTagName: 'span',
    props: mergeProps<'span'>(
      {
        className: cx(badge({ variant }), className),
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
