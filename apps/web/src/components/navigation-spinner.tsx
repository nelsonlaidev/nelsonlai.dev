import { Spinner } from '@detent/ui/components/spinner'
import { css } from '@detent/ui/css'
import { useEffect, useState } from 'react'

export function NavigationSpinner() {
  const [visible, setVisible] = useState(false)

  useEffect(() => {
    const timer = setTimeout(() => {
      setVisible(true)
    }, 1000)

    return () => {
      clearTimeout(timer)
    }
  }, [])

  if (!visible) return null

  return (
    <div
      className={css({
        zIndex: 'overlay',
        position: 'fixed',
        left: '[50%]',
        top: '4',
        translate: '[-50% 0]',
        borderRadius: 'full',
        borderWidth: '1px',
        padding: '2',
        color: 'foreground',
        backgroundColor: 'background',
        boxShadow: '[0 1px 3px 0 rgb(0 0 0 / 0.1), 0 1px 2px -1px rgb(0 0 0 / 0.1)]',
        pointerEvents: 'none',
      })}
    >
      <Spinner />
    </div>
  )
}
