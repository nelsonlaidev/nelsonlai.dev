import type { InstrumentMetric } from './instrument-stats'

import { devices } from '@nelsonlaidev/brand/devices'
import { graphemeSegmenter } from '@nelsonlaidev/utils'

import { m } from '@/paraglide/messages'
import { getLocale } from '@/paraglide/runtime'

const polar = (a: number, r: number): [number, number] => [Math.sin(a) * r, -Math.cos(a) * r]

type Display = {
  mode: 'projects' | 'music' | 'stats' | 'clock' | 'boat' | 'fm'
  active: number
  count: number
  title: string
  value: string
  metricId?: InstrumentMetric['id']
  source: string
  missing: boolean
  track: { title: string; artist: string } | undefined
  playing: boolean
  audioError: boolean
  zone: string
  hour12: boolean
}

export function createDisplay(c: CanvasRenderingContext2D, state: Display) {
  const { mode, active, title, playing, audioError, value, source, track, count, zone, hour12 } = state
  const boat = active * 10
  const locale = getLocale()
  const { PI, sin, cos, exp } = Math,
    orange = '#ff6321',
    white = '#f6f6f6',
    low = '#bfbfbf'
  const dailyOffset = (Math.floor((Date.now() + 28_800_000) / 86_400_000) % 23) * 0.42
  const fade = c.createLinearGradient(27, 0, 873, 0)
  for (const [x, a] of [
    [0, 0],
    [0.16, 1],
    [0.86, 1],
    [1, 0],
  ] as const)
    fade.addColorStop(x, `rgba(255,255,255,${a})`)

  function text(
    s: string,
    x: number,
    y: number,
    size: number,
    color = white,
    align: CanvasTextAlign = 'left',
    max = 820,
  ) {
    c.font = `500 ${size}px "Geist Mono Variable","Geist Variable",monospace`
    c.fillStyle = color
    c.textAlign = align
    c.textBaseline = 'middle'
    c.fillText(s, x, y, max)
  }

  function rect(x: number, y: number, w: number, h: number, color: string) {
    c.fillStyle = color
    c.fillRect(x, y, w, h)
  }

  function dot(x: number, y: number, r: number, color: string) {
    c.beginPath()
    c.arc(x, y, r, 0, 2 * PI)
    c.fillStyle = color
    c.fill()
  }

  function line(color: string, width: number, ...points: Array<[number, number]>) {
    c.strokeStyle = color
    c.lineWidth = width
    c.beginPath()
    points.forEach(([x, y]) => {
      c.lineTo(x, y)
    })
    c.stroke()
  }

  function grid() {
    for (let y = 133; y < 430; y += 30) {
      for (let x = 34; x < 884; x += 30) rect(x, y, 3, 3, '#ffffff34')
    }
  }

  function header(name: string, right: string) {
    dot(52, 62, 11, orange)
    text(name, 86, 63, 56, white, 'left', 533)
    text(right, 860, 63, 38, low, 'right', 224)
  }

  function scales(i: number, n: number) {
    for (let k = 0; k < 67; k++)
      rect(43 + k * 12.3, 488 - (k % 6 ? 0 : 11), k % 6 ? 2.6 : 3.6, k % 6 ? 13 : 24, '#aaaaaa')
    rect(43 + 810 * ((i + 0.5) / n) - 3, 467, 8, 42, orange)
  }

  function landscape(p: number) {
    for (let j = 0; j < 28; j++) {
      c.beginPath()
      const z = j / 27
      for (let x = 24; x < 884; x += 5) {
        const u = x / 900
        const peak = (a: number, b: number, h: number) => h * exp(-(((u - a) / b) ** 2))
        const hill =
          peak(0.25 + 0.11 * z + 0.022 * sin(p), 0.117, 92 + 19 * sin(z * 7 + p)) +
          peak(0.55 - 0.18 * z + 0.03 * sin(p * 0.65), 0.096, 165 + 44 * cos(z * 4 + p)) +
          peak(0.71 + 0.04 * sin(z * 5 + p), 0.096, 99 - 46 * sin(z * 6 + p))
        const y =
          335 + z * 96 - hill * (1 - 0.48 * z) + 7 * sin(z * 7 + p + u * 16) + 8 * cos(z * 5 + u * 26 + p * 0.55)
        c.lineTo(x, y)
      }
      c.strokeStyle = fade
      c.globalAlpha = 0.63 + 0.34 * z
      c.lineWidth = 2.2
      c.stroke()
    }
    c.globalAlpha = 1
    const x = 148 + ((p * 73 + 208) % 603)
    line('#ff7a3980', 2, [x, 135], [x, 435])
    dot(x, 319 + 42 * sin(x / 65 + p), 8, orange)
  }

  function project(p: number) {
    header(title, `0${active + 1} / 0${count}`)
    grid()
    if (active === 0) landscape(p)
    if (active === 1) {
      for (let j = 0; j < 19; j++) {
        c.beginPath()
        for (let x = 28; x <= 876; x += 5) c.lineTo(x, 277 + sin(x * 0.013 + p * 1.7 + j * 0.14) * 87 + 1.8 * (j - 10))
        c.strokeStyle = j === 8 ? orange : fade
        c.lineWidth = 2.5
        c.stroke()
      }
      for (let j = 0; j < 3; j++) {
        const x = 70 + ((p * 140 + j * 249) % 750)
        dot(x, 273 + sin(x * 0.013 + p * 1.7 + 1.12) * 87, 9, orange)
      }
    }
    if (active === 2) {
      for (const side of [-1, 1]) {
        for (let j = 0; j < 15; j++) {
          c.beginPath()
          c.ellipse(450 + side * 110, 281, 147 + j * 6, 51 + 3.3 * j, side * 0.49 + sin(p + j * 0.05) * 0.23, 0, PI * 2)
          c.strokeStyle = j === 14 ? orange : white
          c.lineWidth = 2.1
          c.stroke()
        }
      }
    }
    scales(active, count)
  }

  function fm(i: number, p: number) {
    header(title, playing ? 'Ⅱ' : `FM ${i + 1}`)
    if (audioError) {
      text(m.studio_sound_error(), 450, 269, 60, white, 'center')
      return
    }
    const at = playing ? p * 4 : 0
    for (let j = 0; j < 47; j++) {
      const h = Math.round(
        (0.45 + 0.55 * Math.abs(sin(j * 1.35 + at * 0.12))) *
          (6 + 8 * (0.5 + 0.5 * sin(at + j * 0.33 + i))) *
          sin(((j + 1) * PI) / 48),
      )
      for (let k = -h; k <= h; k++)
        rect(57 + 17 * j, 269 + k * 12, 11, 8, k < -6 || (h > 7 && k === -h) ? orange : white)
    }
    scales(i, 3)
  }

  // Measure the fixed display once per selection, outside the animation loop.
  function fitLabel(s: string, size: number, width: number) {
    c.font = `500 ${size}px "Geist Mono Variable","Geist Variable",monospace`
    if (c.measureText(s).width <= width) return s

    let result = ''
    for (const { segment } of graphemeSegmenter.segment(s)) {
      if (c.measureText(`${result + segment}…`).width > width) break
      result += segment
    }
    return `${result}…`
  }

  const trackTitle = track && fitLabel(track.title, 60, 504)
  const artist = track && fitLabel(track.artist, 45, 504)

  function music(i: number, p: number) {
    header(title, 'Spotify')
    c.save()
    c.translate(183, 275)
    for (let r = 130; r > 35; r -= 12) {
      c.strokeStyle = r === 130 ? '#ededed' : '#707070'
      c.lineWidth = r === 130 ? 4 : 2
      c.beginPath()
      c.arc(0, 0, r, 0, PI * 2)
      c.stroke()
    }
    c.rotate(p * (track ? 1.18 : 0.24))
    for (let a = 0; a < 2; a++) {
      c.rotate(PI)
      for (let r = 118; r > 40; r -= 12) {
        c.beginPath()
        c.arc(0, 0, r, -0.21, 0.21)
        c.lineWidth = 3
        c.strokeStyle = white
        c.stroke()
      }
    }
    dot(0, 0, 39, orange)
    dot(0, 0, 10, '#161616')
    c.restore()
    if (trackTitle && artist !== undefined) {
      text(trackTitle, 360, 212, 60, white, 'left', 504)
      text(artist, 360, 289, 45, low, 'left', 504)
      for (let j = 0; j < 32; j++) {
        const h = 9 + 32 * Math.abs(cos(0.28 * j + p * 1.65) * sin(j * 0.84 - p))
        rect(361 + j * 15, 382 - h, 9, h, j < 5 ? orange : '#bbbbbb')
      }
    } else {
      text(value, 357, 242, 57, white, 'left', 500)
      text(i ? m.common_period() : devices.nl01.code, 357, 323, 40, low, 'left', 484)
    }
    scales(i, count)
  }

  function stats(i: number, p: number) {
    header(title, `0${i + 1} / 0${count}`)
    text(value, 41, 242, state.missing ? 62 : 100, white, 'left', 528)
    text(source, 45, 351, 43, low, 'left', 490)
    c.save()
    c.translate(714, 265)

    if (state.metricId === 'hours') {
      for (let j = 0; j < 60; j++)
        line(j % 5 ? low : white, j % 5 ? 2 : 5, polar((j * PI) / 30, 111), polar((j * PI) / 30, j % 5 ? 121 : 132))
      line(orange, 6, [0, 0], polar(p * 0.72 + 0.7, 87))
      line(white, 7, [0, 0], polar(-1, 58))
      dot(0, 0, 8, white)
    } else if (state.metricId === 'week') {
      const day = (new Date(Date.now() + 28_800_000).getUTCDay() + 6) % 7
      for (let j = 0; j < 7; j++) {
        rect(-122 + 36 * j, -66, 26, 132, j <= day ? '#dddddd' : '#595959')
        if (j === day) rect(-122 + 36 * j, -66, 26, 132, orange)
      }
    } else if (state.metricId === 'stars') {
      c.rotate(0.05 * sin(p))
      for (let j = 0; j < 10; j++) {
        const pts: Array<[number, number]> = []
        for (let k = 0; k <= 10; k++) pts.push(polar((k * PI) / 5, (k % 2 ? 61 : 137) * (1 - j * 0.09)))
        line(j === 0 ? orange : white, j === 0 ? 5 : 1.8, ...pts)
      }
    } else if (state.metricId === 'followers') {
      for (const j of [-1, 1, 0]) {
        const left = 76 * j,
          top = j ? -36 : -8,
          col = j ? low : orange
        c.beginPath()
        c.arc(left, top - 31, 32, 0, PI * 2)
        c.strokeStyle = col
        c.lineWidth = 5
        c.stroke()
        c.beginPath()
        c.arc(left, top + 63, 53, PI, 2 * PI)
        c.stroke()
      }
    } else {
      for (let j = -1; j <= 1; j += 2) {
        c.beginPath()
        c.moveTo(-135, 0)
        c.bezierCurveTo(-56, 127 * j, 56, 127 * j, 135, 0)
        c.lineWidth = 5
        c.strokeStyle = white
        c.stroke()
      }
      dot(13 * sin(p), 0, 53, orange)
      dot(16 * sin(p), 0, 22, '#121212')
    }
    c.restore()
    scales(i, count)
  }

  const timeFormatter = new Intl.DateTimeFormat(locale, {
    timeZone: zone,
    hour: 'numeric',
    minute: '2-digit',
    second: '2-digit',
    hourCycle: hour12 ? 'h12' : 'h23',
  })
  const dateFormatter = new Intl.DateTimeFormat(locale, {
    timeZone: zone,
    weekday: 'short',
    day: 'numeric',
    month: 'short',
  })

  function clockView(i: number) {
    const now = new Date()
    const timeParts = timeFormatter.formatToParts(now)
    const part = (k: string) => timeParts.find((p) => p.type === k)?.value ?? ''
    const clock = [part('hour').padStart(2, '0'), part('minute'), part('second')].join(':')
    header(title, hour12 ? part('dayPeriod').toUpperCase() : '24 h')
    text(clock, 450, 248, 162, white, 'center')
    const day = dateFormatter.format(now)
    text(day, 450, 390, 49, low, 'center')
    scales(i, 4)
  }

  function ferry(p: number) {
    header(m.studio_boat(), 'HK')
    dot(683, 175, 44, orange)
    for (let j = 0; j < 39; j++) {
      let h = 45 + Math.abs(sin(j * 1.3) * sin(j * 0.5)) * 120
      if (j === 12) h = 202
      for (let k = 0; k < h; k += 12) rect(34 + 21.4 * j, 312 - k, 15, 8, k % 24 ? '#cfcfcf' : '#969696')
    }
    for (let i = 0; i < 5; i++)
      for (let j = 0; j < 21; j++) rect(41 + j * 39 + sin(p + i + j) * 9, 333 + i * 20, 18 + i, 3, '#ffffff6b')
    const x = 40 + boat * 6.4,
      y = 358 + 4 * sin(p * 2)
    rect(x + 18, y - 38, 136, 44, white)
    rect(x + 6, y - 45, 160, 8, orange)
    rect(x + 68, y - 63, 40, 18, white)
    for (let k = 0; k < 7; k++) rect(x + 23 + k * 19, y - 27, 12, 15, '#222')
    for (let j = 0; j < 5; j++) rect(x + j * 7, y + j * 6, 172 - j * 14, 6, orange)
    text(m.studio_first_website(), 450, 480, 43, white, 'center', 780)
  }

  return (time: number) => {
    c.clearRect(0, 0, 900, 534)
    switch (mode) {
      case 'fm': {
        fm(active, time)
        break
      }
      case 'boat': {
        ferry(time)
        break
      }
      case 'projects': {
        project(time * 0.78 + dailyOffset)
        break
      }
      case 'music': {
        music(active, time)
        break
      }
      case 'stats': {
        stats(active, time)
        break
      }
      case 'clock': {
        clockView(active)
        break
      }
    }
  }
}
