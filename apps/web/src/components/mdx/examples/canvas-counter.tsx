import { useEffect, useRef, useState } from 'react'

export default function Counter() {
  const ref = useRef<HTMLCanvasElement>(null)
  const [count, setCount] = useState(0)

  useEffect(() => {
    const ctx = ref.current?.getContext('2d')
    if (!ctx) return

    ctx.fillStyle = '#141414'
    ctx.fillRect(0, 0, 900, 534)
    ctx.fillStyle = '#ff6321'
    ctx.font = '160px monospace'
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    ctx.fillText(String(count), 450, 267)
  }, [count])

  return (
    <div style={{ position: 'relative', aspectRatio: '1716 / 1320', background: '#ddd' }}>
      <button
        type='button'
        aria-label={`Count: ${count}. Add one`}
        onClick={() => {
          setCount((value) => value + 1)
        }}
        style={{
          position: 'absolute',
          left: `${(100 * 624.92) / 1716}%`,
          top: `${(100 * 546.64) / 1320}%`,
          width: `${(100 * 830.4) / 1716}%`,
          height: `${(100 * 492) / 1320}%`,
          transform: 'translate(-50%, -50%) matrix(.993768,.107885,-.086943,.907596,0,0)',
          border: '2px dashed #777',
          padding: 0,
        }}
      >
        <canvas ref={ref} width={900} height={534} style={{ display: 'block', width: '100%', height: '100%' }} />
      </button>
    </div>
  )
}
