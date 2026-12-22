export function ProgressBar() {
  return (
    <div
      id='reading-progress'
      aria-hidden='true'
      className='absolute inset-x-0 -bottom-px h-0.5 origin-left bg-(--orange)'
      style={{ transform: 'scaleX(var(--progress,0))' }}
    />
  )
}
