import { devices } from '@nelsonlaidev/devices'

export function createReceiver(
  ctx: CanvasRenderingContext2D,
  reduced: boolean,
  visitorColors: readonly string[],
  visitorSprites: ReadonlyArray<readonly number[]>,
) {
  const grain = document.createElement('canvas')
  grain.width = 200
  grain.height = 165
  const layer = grain.getContext('2d')
  if (!layer) throw new Error('Canvas unavailable')
  const noise = layer
  const frame = noise.createImageData(200, 165)
  const orange = '#ff692a',
    white = '#fff9e9',
    black = '#111113'

  ctx.setTransform(2, 0, 0, 2, 0, 0)
  ctx.imageSmoothingEnabled = false

  function rect(x: number, y: number, w: number, h: number, color: string | CanvasGradient) {
    ctx.fillStyle = color
    ctx.fillRect(Math.round(x), Math.round(y), w, h)
  }

  function circle(x: number, y: number, r: number, color: string | CanvasGradient, stroke = false) {
    ctx.beginPath()
    ctx.arc(x, y, r, 0, Math.PI * 2)
    if (stroke) {
      ctx.strokeStyle = color
      ctx.stroke()
    } else {
      ctx.fillStyle = color
      ctx.fill()
    }
  }

  function type(
    text: string,
    x: number,
    y: number,
    px: number,
    color: string | CanvasGradient,
    align: CanvasTextAlign = 'center',
  ) {
    ctx.fillStyle = color
    ctx.font = `bold ${px}px "Geist Mono Variable", monospace`
    ctx.textAlign = align
    ctx.fillText(text, x, y)
  }

  function snow(alpha: number) {
    const d = frame.data
    for (let i = 0; i < d.length; i += 4) {
      const n = Math.random() * 254
      d[i] = d[i + 1] = d[i + 2] = n
      d[i + 3] = 255
    }
    noise.putImageData(frame, 0, 0)
    ctx.globalAlpha = alpha
    ctx.drawImage(grain, 0, 0)
    ctx.globalAlpha = 1
  }

  function noSignal(time: number) {
    rect(0, 0, 200, 165, '#050506')
    snow(0.42)
    const band = (Math.floor(time * 11) % 210) - 27
    ctx.globalAlpha = 0.16
    ctx.drawImage(grain, 0, band, 200, 16)
    ctx.globalAlpha = 1
    const glyphs = [
      [3, 7, 15, 27, 31, 3, 3],
      [14, 27, 27, 27, 27, 27, 14],
    ]
    ctx.shadowBlur = 9
    ctx.shadowColor = '#fff7'
    ;[0, 1, 0].forEach((id, i) =>
      glyphs[id]?.forEach((bits, row) => {
        const dx = !reduced && time % 6 > 5.85 && row === 2 ? 2 : 0
        for (let col = 0; col < 5; col++)
          if (bits & (16 >> col)) rect(30 + i * 49 + col * 8 + dx, 40 + row * 8, 8, 8, white)
      }),
    )
    ctx.shadowBlur = 0
    rect(60, 110, 80, 19, orange)
    type('NO SIGNAL', 100, 123, 11, black)
  }

  function harbour(time: number) {
    const sky = ctx.createLinearGradient(0, 0, 0, 124)
    sky.addColorStop(0, '#49385e')
    sky.addColorStop(0.54, '#f86942')
    sky.addColorStop(1, '#ffbb57')
    rect(0, 0, 200, 165, sky)
    circle(131, 68, 29, '#ffe4a3')
    for (let i = 0; i < 5; i++) rect(101, 73 + i * 4, 60, 1, '#ff8851')
    for (let x = 0; x < 200; x += 2) {
      const h = 87 + 10 * Math.sin(x * 0.046) + 4 * Math.cos(x * 0.13)
      rect(x, h, 2, 130 - h, '#9f4346')
    }
    for (let i = 0; i < 23; i++) {
      const x = i * 9,
        h = 18 + Math.floor((i * 33) % 23)
      rect(x, 121 - h, 10, h, '#352a42')
      for (let y = 122 - h; y < 116; y += 5) if ((y + i) % 4) rect(x + 2, y, 4, 1, '#f4a363')
    }
    rect(35, 56, 19, 65, black)
    rect(39, 51, 11, 6, black)
    rect(43, 44, 2, 8, black)
    for (let i = 0; i < 12; i++) rect(37, 59 + 5 * i, 14, 1, '#bd6a53')
    rect(71, 69, 17, 52, black)
    rect(71, 45, 8, 25, black)
    rect(71, 32, 1, 16, black)
    rect(78, 32, 1, 16, black)
    for (let i = 0; i < 48; i++) rect(72 + (i % 24 < 12 ? i % 12 : 23 - (i % 24)), 57 + i, 2, 1, '#ffcf9e')
    rect(158, 36, 16, 85, '#211f32')
    rect(160, 32, 12, 4, '#211f32')
    for (let i = 0; i < 4; i++) rect(160 + 3 * i, 39, 1, 75, '#ae665d')
    rect(0, 120, 200, 45, '#201d38')
    for (let i = 0; i < 80; i++) {
      const x = (i * 39 + Math.sin(i + time * 2) * 4 + 10) % 200
      rect(x, 121 + ((i * 7) % 44), 2 + (i % 6), 1, x > 111 && x < 151 ? '#eb8249' : '#73516b')
    }
    const x = ((55 + time * 6) % 255) - 37
    rect(x, 137, 32, 3, black)
    rect(x + 3, 132, 25, 5, '#fff1bd')
    rect(x + 6, 129, 18, 3, '#a84f29')
    for (let i = 0; i < 5; i++) rect(x + 5 + i * 4, 133, 3, 2, black)
  }

  function scout(time: number) {
    rect(0, 0, 200, 165, '#131517')
    ctx.lineWidth = 0.7
    for (let i = 0; i < 6; i++) {
      circle(100, 82, 11 + i * 12, '#757677', true)
      const a = (Math.PI * i) / 6
      ctx.beginPath()
      ctx.moveTo(100 - 71 * Math.cos(a), 82 - 71 * Math.sin(a))
      ctx.lineTo(100 + 71 * Math.cos(a), 82 + 71 * Math.sin(a))
      ctx.stroke()
    }
    for (let j = 0; j < 44; j++) {
      const a = time * 1.9 - 1.1 - j * 0.023
      ctx.fillStyle = `rgba(255,90,25,${(1 - j / 44) * 0.84})`
      ctx.beginPath()
      ctx.moveTo(100, 82)
      ctx.arc(100, 82, 71, a - 0.025, a)
      ctx.fill()
    }
    for (const [x, y] of [
      [77, 45],
      [87, 108],
      [59, 92],
      [112, 65],
      [141, 108],
      [143, 78],
      [116, 132],
    ] as const) {
      circle(x, y, 4, orange, true)
      circle(x, y, 2.1, white)
    }
    type('Scoutly', 12, 149, 11, white, 'left')
  }

  function cartridge(time: number) {
    rect(0, 0, 200, 165, '#1d1f23')
    for (let i = 0; i < 7; i++) rect(0, 25 + i * 22, 200, 1, '#302f32')
    ctx.save()
    ctx.translate(100, 86 + Math.round(3 * Math.sin(time * 2)))
    ctx.rotate(-0.115)
    rect(-66, -46, 132, 87, '#a7a6a0')
    rect(-68, -43, 136, 80, '#d5d4cb')
    rect(-63, -41, 126, 4, '#ecece4')
    rect(-58, -30, 116, 49, black)
    rect(-56, -28, 112, 45, white)
    rect(-53, -25, 37, 39, orange)
    circle(-31, -11, 8, black)
    circle(-30, -12, 3, orange)
    for (let i = 0; i < 6; i++) rect(-36 - i * 2, -9 + i * 2, 6, 7, black)
    type(devices.nl02.code, 21, -10, 10, black)
    type('BLOG', 21, 7, 16, black)
    rect(-57, 24, 114, 13, '#3c3c3d')
    for (let i = 0; i < 14; i++) rect(-53 + i * 5, 26, 3, 9, '#e9b764')
    rect(28, 26, 23, 8, orange)
    ctx.restore()
  }

  function visitors(time: number) {
    rect(0, 0, 200, 165, '#101113')
    for (let i = 0; i < 9; i++) {
      const x = 37 + (i % 3) * 46,
        y = 25 + Math.floor(i / 3) * 41 + Math.round(2 * Math.sin(time * 3 + i * 2))
      const rows = visitorSprites[[0, 1, 2, 4, 5, 8, 7, 9, 3][i] ?? 0]
      rows?.forEach((bits, row) => {
        for (let j = 0; j < 11; j++)
          if (bits & (1024 >> j)) rect(x + j * 3, y + row * 3, 3, 3, visitorColors[i] ?? white)
      })
    }
  }

  function grid() {
    rect(0, 0, 200, 165, '#160e09')
    for (let x = 0; x < 200; x += 20) rect(x, 0, 1, 165, '#44271a')
    for (let y = 2; y < 165; y += 20) rect(0, y, 200, 1, '#44271a')
  }

  function failure(time: number) {
    grid()
    ctx.shadowBlur = 10
    ctx.shadowColor = orange
    const letterR = [30, 27, 27, 30, 28, 26, 25]
    ;[[31, 24, 24, 30, 24, 24, 31], letterR, letterR].forEach((glyph, i) => {
      glyph.forEach((bits, y) => {
        const dx = time % 5 > 4.82 && y === 3 ? 4 : 0
        for (let x = 0; x < 5; x++) if (bits & (16 >> x)) rect(30 + i * 50 + 8 * x + dx, 42 + y * 8, 8, 8, '#ff7a32')
      })
    })
    ctx.shadowBlur = 0
    rect(58, 111, 84, 18, orange)
    type('SYS FAULT', 100, 124, 11, black)
    rect(0, (time * 27) % 167, 200, 2, '#ff9f502b')
    snow(0.13)
  }

  function bars() {
    ;[white, '#fdd350', '#60d8dd', '#91d14d', '#cf6fc6', '#ef5936', '#526ada'].forEach((c, i) => {
      rect(i * 29, 0, 29, 122, c)
    })
    for (let i = 0; i < 10; i++) rect(i * 20, 122, 20, 43, `hsl(0 0% ${96 - i * 10}%)`)
    rect(52, 68, 96, 25, black)
    type(devices.nl08.code, 100, 86, 15, white)
  }

  function wave(time: number) {
    grid()
    for (let x = 0; x < 200; x++) {
      const y = 82 + Math.sin(0.095 * x - time * 2.4) * Math.cos(time + 0.023 * x) * 48
      rect(x, y, 1, 4, orange)
    }
    type('1 kHz', 100, 145, 11, white)
  }
  const scenes = { noSignal, harbour, scout, cartridge, visitors, failure, bars, wave }

  return (scene: keyof typeof scenes, time: number, boot: number | undefined, interference: number) => {
    if (boot !== undefined) {
      // The tube collapses into a single scan line before the self-test.
      rect(0, 0, 200, 165, black)
      if (boot < 0.18) {
        const height = 165 * (1 - boot / 0.18) ** 2
        ctx.save()
        ctx.translate(0, (165 - height) / 2)
        ctx.scale(1, height / 165)
        scenes[scene](time)
        ctx.restore()
      } else if (boot < 0.4) {
        const radius = 98 * (1 - (boot - 0.18) / 0.22) ** 2 + 1
        rect(100 - radius, 81, radius * 2, 2, white)
      } else {
        const progress = (boot - 0.4) / 0.6
        const reveal = Math.min(1, progress * 4)
        ctx.save()
        ctx.beginPath()
        ctx.rect(0, 82 - 82 * reveal, 200, 165 * reveal)
        ctx.clip()
        type(devices.nl08.code, 100, 80, 19, white)
        rect(48, 99, 104, 4, '#43281c')
        rect(48, 99, 104 * progress, 4, orange)
        ctx.restore()
      }
      return
    }

    scenes[scene](time)
    if (scene !== 'noSignal' && scene !== 'failure') snow(0.075)
    if (interference > 0) snow(0.72 * interference)
  }
}
