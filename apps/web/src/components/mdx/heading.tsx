import { css, cx } from '@detent/ui/css'
// Based on fuma-nama/fumadocs (MIT License)
// Copyright (c) fuma-nama
// Source: https://github.com/fuma-nama/fumadocs/blob/82c273917280f63da95687852135f89a08593e71/packages/ui/src/components/heading.tsx
//
// Modified by: Nelson Lai
import { LinkIcon } from 'lucide-react'

type HeadingProps = React.ComponentProps<'h2'> & {
  as: 'h2' | 'h3' | 'h4' | 'h5' | 'h6'
}

export function Heading(props: HeadingProps) {
  const { as: Component, children, className, id, ...rest } = props

  return (
    <Component id={id} className={cx(css({ scrollMargin: '32' }), className)} {...rest}>
      {id ? (
        <a
          href={`#${id}`}
          className={cx('group', css({ borderRadius: 'sm', _focusVisible: { outlineOffset: '[4px]' } }))}
        >
          {children}
          <LinkIcon
            aria-hidden='true'
            className={css({
              display: 'inline',
              boxSize: '4',
              marginLeft: '2',
              color: 'muted-foreground',
              opacity: 0,
              transitionDuration: 'normal',
              transitionProperty: 'opacity',
              transitionTimingFunction: 'default',
              _groupHover: { opacity: 1 },
              ':where(.group):focus-visible &': { opacity: 1 },
              _motionReduce: { transitionProperty: 'none' },
            })}
          />
        </a>
      ) : (
        children
      )}
    </Component>
  )
}
