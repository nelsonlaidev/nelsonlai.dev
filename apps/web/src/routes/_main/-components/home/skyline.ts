export function drawCity(c: CanvasRenderingContext2D) {
  let seed = 83

  function rand() {
    seed = (seed * 16_807) % 2_147_483_647
    return seed / 2_147_483_647
  }

  const hour = (new Date().getUTCHours() + 8) % 24
  const night = hour < 6 || hour >= 18
  const style = getComputedStyle(document.documentElement)
  const ink = style.getPropertyValue('--detent-colors-foreground').trim()
  const background = style.getPropertyValue('--detent-colors-background').trim()

  // Cut the crescent and mask rooflines on a separate sky layer. The gaps
  // between windows stay transparent without letting the sun or moon through.
  const canvas = document.createElement('canvas')
  canvas.width = 920
  canvas.height = 410
  const sky = canvas.getContext('2d')
  if (!sky) return

  const pos = night ? ((hour + 6) % 24) / 12 : (hour - 6) / 12
  const orbX = 120 + 660 * pos,
    orbY = 124 - 73 * Math.sin(pos * Math.PI)
  sky.fillStyle = night ? ink : '#ff551b'
  sky.beginPath()
  sky.arc(orbX, orbY, 31, 0, Math.PI * 2)
  sky.fill()

  if (night) {
    sky.globalCompositeOperation = 'destination-out'
    sky.beginPath()
    sky.arc(orbX + 13, orbY - 11, 27, 0, Math.PI * 2)
    sky.fill()
  }

  c.save()
  c.clearRect(0, 0, 920, 410)

  for (let layer = 0; layer < 2; layer++) {
    let x = 0
    while (x < 920) {
      const w = 16 + Math.floor(rand() * 32),
        h = 40 + (Math.sin(x / 66) + 2) * rand() * 55 + 40 * layer

      const roof = 343 - (Math.ceil(h / 7) - 1) * 7
      sky.clearRect(x, roof, w, 348 - roof)

      for (let j = 0; j < w - 3; j += 6) {
        for (let k = 0; k < h; k += 7) {
          c.fillStyle = night && rand() > 0.92 ? '#ff6a1b' : ink
          c.globalAlpha = rand() * 0.52 + layer * 0.22
          c.fillRect(x + j, 343 - k, 4, 5)
        }
      }

      x += w
    }
  }

  c.fillStyle = background
  c.globalAlpha = 1
  c.fillRect(589, 89, 60, 258)
  for (let x = 0; x <= 60; x += 6) {
    const step = x < 18 || x > 42 ? 22 : 4
    const top = x < 10 || x > 50 ? 40 : step
    sky.clearRect(589 + x, 42 + top, x === 60 ? 4 : 6, 310 - top)

    for (let y = top; y < 310; y += 7) {
      c.fillStyle = ink
      c.fillRect(589 + x, 42 + y, 4, 5)
    }
  }

  sky.clearRect(250, 65, 4, 275)
  sky.clearRect(265, 70, 4, 280)
  c.fillRect(250, 65, 4, 275)
  c.fillRect(265, 70, 4, 280)
  for (let y = 0; y < 225; y += 7) {
    const width = Math.min(70, y * 0.85)
    for (let x = 0; x < width; x += 6) {
      sky.clearRect(242 + x, 120 + y, 6, 7)
      c.fillRect(242 + x, 120 + y, 4, 5)
    }
  }

  c.globalAlpha = 1
  c.globalCompositeOperation = 'destination-over'
  c.drawImage(canvas, 0, 0)
  c.globalCompositeOperation = 'source-over'

  for (let i = 0; i < 400; i++) {
    c.globalAlpha = rand() * 0.4
    c.fillStyle = ink
    c.fillRect(rand() * 920, 356 + rand() * 54, rand() * 29, 2)
  }

  c.restore()
}
