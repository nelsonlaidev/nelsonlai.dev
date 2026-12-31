export default function Geometry() {
  return (
    <div className='flex flex-wrap justify-center gap-3'>
      {['sm', 'md', 'lg', 'xl', '2xl', '3xl', '4xl'].map((radius) => (
        <div
          key={radius}
          className='grid size-18 place-items-center border border-input bg-card font-mono text-xs'
          style={{ borderRadius: `var(--radius-${radius})` }}
        >
          {radius}
        </div>
      ))}
    </div>
  )
}
