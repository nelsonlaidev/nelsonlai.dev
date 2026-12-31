import { devices } from '../devices'

export function Printer(props: { reply?: boolean; siteUrl?: string | URL; className?: string }) {
  const path = props.reply ? devices.nl10.reply : devices.nl10.src
  return (
    <img
      src={props.siteUrl ? new URL(path, props.siteUrl).href : path}
      className={props.className}
      alt=''
      width='150'
      height='150'
      loading={props.siteUrl ? undefined : 'lazy'}
      style={props.siteUrl ? { display: 'block' } : undefined}
    />
  )
}
