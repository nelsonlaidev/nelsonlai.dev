import { css, cx } from '@detent/ui/css'

import mark from '../../../../apps/web/public/mark.svg?raw'

const viewBox = /\bviewBox="([^"]+)"/u.exec(mark)?.[1]
const ink = /fill:(#[\da-f]{6})/iu.exec(mark)?.[1]
const d = /<path\s+d="([^"]+)"/u.exec(mark)?.[1]

if (!viewBox || !ink || !d) throw new Error('Expected a viewBox, fill, and path in mark.svg')

type LogoProps = React.SVGAttributes<SVGElement> & {
  variant?: 'auto' | 'light' | 'dark'
}

/** The variant describes the surface behind the mark. */
export function Logo(props: LogoProps) {
  const { variant = 'auto', className, fill, ...rest } = props
  const labelled = props['aria-label'] ?? props['aria-labelledby']
  return (
    <svg
      xmlns='http://www.w3.org/2000/svg'
      viewBox={viewBox}
      fill={fill ?? (variant === 'dark' ? 'white' : ink)}
      className={cx(variant === 'auto' && fill === undefined && css({ _dark: { fill: 'white' } }), className)}
      role={labelled ? 'img' : undefined}
      aria-hidden={labelled ? undefined : true}
      {...rest}
    >
      <path d={d} />
    </svg>
  )
}
