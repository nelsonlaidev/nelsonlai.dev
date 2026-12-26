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
      className='size-9 shrink-0 object-contain'
    />
  )
}
