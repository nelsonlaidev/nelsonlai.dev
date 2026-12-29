import contentImages from 'virtual:content-artwork'

export function EquipmentIcon(props: { src: string }) {
  const { src } = props

  return (
    <img
      src={src}
      srcSet={contentImages[src]}
      sizes='36px'
      alt=''
      width={36}
      height={36}
      loading='lazy'
      decoding='async'
      className='size-9 shrink-0 object-contain'
    />
  )
}
