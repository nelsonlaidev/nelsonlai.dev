import mark from '../../../../apps/web/public/mark.svg?raw'

const viewBox = /\bviewBox="([^"]+)"/u.exec(mark)?.[1]
const fill = /fill:(#[\da-f]{6})/iu.exec(mark)?.[1]
const d = /<path\s+d="([^"]+)"/u.exec(mark)?.[1]

if (!viewBox || !fill || !d) throw new Error('Expected a viewBox, fill, and path in mark.svg')

type LogoProps = React.SVGAttributes<SVGElement>

/** Nelson Lai · mark 02. Use the original ink unless the surface needs a contrasting mark. */
export function Logo(props: LogoProps) {
  const labelled = props['aria-label'] ?? props['aria-labelledby']
  return (
    <svg
      xmlns='http://www.w3.org/2000/svg'
      viewBox={viewBox}
      fill={fill}
      role={labelled ? 'img' : undefined}
      aria-hidden={labelled ? undefined : true}
      {...props}
    >
      <path d={d} />
    </svg>
  )
}
