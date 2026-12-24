import { css } from '@detent/ui/css'

export function ProgressBar() {
  return (
    <div
      id='reading-progress'
      aria-hidden='true'
      className={css({
        insetInline: '0',
        position: 'absolute',
        bottom: '-px',
        transformOrigin: '0',
        height: '0.5',
        backgroundColor: 'var(--orange)',
      })}
      style={{ transform: 'scaleX(var(--progress,0))' }}
    />
  )
}
