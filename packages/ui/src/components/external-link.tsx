import { cn } from '@nelsonlaidev/ui/cn'
import { ArrowRightIcon } from 'lucide-react'

type ExternalLinkProps = React.ComponentProps<'a'> & {
  href: string
}

export function ExternalLink(props: ExternalLinkProps) {
  const { children, className, target = '_blank', rel, ...rest } = props
  const safeRel = target === '_blank' ? [...new Set([...(rel?.match(/\S+/g) ?? []), 'noopener'])].join(' ') : rel

  return (
    <a
      data-slot='external-link'
      className={cn(
        'group/external-link rounded-sm decoration-input underline-offset-4 hover:decoration-signal',
        className,
      )}
      target={target}
      rel={safeRel}
      {...rest}
    >
      {children}
    </a>
  )
}

export function ExternalLinkArrow(props: { className?: string }) {
  return (
    <ArrowRightIcon
      aria-hidden='true'
      className={cn(
        'shrink-0 -rotate-45 transition-transform duration-(--control) ease-detent motion-safe:group-hover/external-link:translate-x-px motion-safe:group-hover/external-link:-translate-y-px motion-safe:group-focus-visible/external-link:translate-x-px motion-safe:group-focus-visible/external-link:-translate-y-px',
        props.className,
      )}
    />
  )
}
