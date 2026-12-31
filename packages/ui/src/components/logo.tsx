// The mark has separate artwork terms. See ARTWORK.md in this package.
import mark from '../mark.svg'

const viewBox = /\bviewBox="([^"]+)"/u.exec(mark)?.[1]
const d = /<path\s+d="([^"]+)"/u.exec(mark)?.[1]

if (!viewBox || !d) throw new Error('Expected a viewBox and path in mark.svg')

const fills = { auto: 'currentColor', light: '#181818', dark: 'white' }

type LogoProps = React.ComponentProps<'svg'> & {
  variant?: 'auto' | 'light' | 'dark'
}

/** The variant describes the surface behind the mark. */
export function Logo(props: LogoProps) {
  const { variant = 'auto', fill, ...rest } = props
  const labelled = props['aria-label'] ?? props['aria-labelledby']
  return (
    <svg
      xmlns='http://www.w3.org/2000/svg'
      viewBox={viewBox}
      fill={fill ?? fills[variant]}
      data-slot='logo'
      role={labelled ? 'img' : undefined}
      aria-hidden={labelled ? undefined : true}
      {...rest}
    >
      <path d={d} />
    </svg>
  )
}
