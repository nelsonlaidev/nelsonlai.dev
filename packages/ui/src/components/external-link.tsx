import { css, cx } from '@detent/ui/css'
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
      className={cx(
        css({
          textDecorationColor: 'input',
          textUnderlineOffset: '4px',
          _lowSpecificity: { borderRadius: 'sm' },
          _hover: { textDecorationColor: 'signal' },
        }),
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
      className={cx(
        css({
          transitionDuration: 'control',
          transitionProperty: 'transform, translate, scale, rotate',
          transitionTimingFunction: 'detent',
          _lowSpecificity: {
            rotate: '[calc(45deg * -1)]',
            flexShrink: '0',
          },
          _motionSafe: {
            '@media (hover: hover)': { ':where([data-slot=external-link]):hover &': { translate: '[1px -1px]' } },
            ':where([data-slot=external-link]):focus-visible &': { translate: '[1px -1px]' },
          },
        }),
        props.className,
      )}
    />
  )
}
