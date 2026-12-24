import { css } from '@detent/ui/css'

export function EquipmentIcon(props: { src: string }) {
  const { src } = props

  return (
    <img
      src={src}
      alt=''
      width={36}
      height={36}
      loading='lazy'
      decoding='async'
      className={css({ flexShrink: '0', objectFit: 'contain', boxSize: '9' })}
    />
  )
}
