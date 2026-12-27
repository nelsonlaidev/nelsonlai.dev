import type { ReactNode } from 'react'
import type { PostSummary } from '@/features/posts/types'
import type { ProjectArtwork } from '@/features/projects/types'

import { panelModel } from '@nelsonlaidev/brand/control-panel'
import { devices } from '@nelsonlaidev/brand/devices'
import { Logo } from '@nelsonlaidev/brand/logo'
import { renderToStaticMarkup } from 'react-dom/server'

import receiver from '@/components/nl08.json'
import guest from '@/features/guestbook/nl03.json'
import album from '@/features/pages/nl05.json'
import desk from '@/features/pages/nl06.json'
import { cartridgeLabel, PostIcon } from '@/features/posts/cartridge'
import cartridge from '@/features/posts/nl02.json'
import { KeycapPrint, projectCover, RadarPrint } from '@/features/projects/project-art'
import { visitorPath } from '@/lib/pixel-avatar'
import { placement } from '@/lib/projection'
import dashboard from '@/routes/_main/-components/dashboard/nl04.json'

const artwork = import.meta.glob<string>(
  [
    '/public/images/email/nl10-comment.png',
    '/public/images/devices/projects/*.webp',
    '/public/images/devices/{nl02,nl02-switch,nl03,nl04,nl05,nl05-lever,slide-desk,nl06-day,nl08,links,uprest,keycap,scoutly-clear}.webp',
  ],
  { query: '?inline', import: 'default' },
)

async function device(name: string) {
  const load = artwork[`/public${name}`]
  if (!load) throw new Error(`Missing artwork: ${name}`)
  return load()
}

function Model(props: { src: string; size: number[]; children?: ReactNode; project?: boolean }) {
  const {
    src,
    size: [width = 1, height = 1],
    children,
    project,
  } = props
  const scale = Math.min((project ? 560 : 488) / width, 460 / height)
  return (
    <div
      style={{
        position: 'absolute',
        left: 921 - (width * scale) / 2,
        top: 315 - (height * scale) / 2,
        width,
        height,
        transformOrigin: 'top left',
        transform: `scale(${scale})`,
      }}
    >
      <img src={src} width={width} height={height} alt='' />
      {children}
    </div>
  )
}

export async function articleArtwork(post: PostSummary) {
  const [src, lever] = await Promise.all([device(devices.nl02.src), device('/images/devices/nl02-switch.webp')])
  const { icon, color, lines, stamp, serial, barcode, labelMatrix } = cartridgeLabel(post)
  const [width, height] = cartridge.size
  return {
    accent: color,
    label: lines.map((line) => line.text).join(' '),
    stamp,
    artwork: (
      <Model src={src} size={cartridge.size}>
        <div
          style={{
            position: 'absolute',
            left: 0,
            top: 0,
            width: 860,
            height: 348,
            transformOrigin: 'top left',
            transform: `matrix(${labelMatrix.join(',')})`,
            color: '#1b1a19',
          }}
        >
          <svg width={860} height={348} viewBox='0 0 860 348' fill='#1b1a19'>
            <rect x='12' y='12' width='322' height='324' rx='12' fill={color} />
            <PostIcon icon={icon} color={color} print />
            <rect x='374' y='239' width='453' height='4' />
            <path d={barcode} />
          </svg>
          <div
            style={{
              position: 'absolute',
              left: 626,
              top: 305,
              width: 201,
              display: 'flex',
              justifyContent: 'center',
              fontFamily: 'Geist Mono',
              fontSize: 21,
              letterSpacing: 3,
            }}
          >
            {serial}
          </div>
          {lines.map((line, i) => (
            <div
              key={i ? 'subtitle' : 'title'}
              style={{
                position: 'absolute',
                left: 369,
                top: 26 + i * 90,
                width: 464,
                height: 98,
                display: 'flex',
                alignItems: 'center',
                fontSize: line.size,
                fontWeight: i ? 570 : 670,
                letterSpacing: -3,
                lineClamp: 1,
                overflow: 'hidden',
              }}
            >
              {line.text}
            </div>
          ))}
          <div
            style={{
              position: 'absolute',
              left: 370,
              top: 264,
              fontFamily: 'Geist Mono',
              fontSize: 37,
              fontWeight: 550,
            }}
          >
            {stamp}
          </div>
        </div>
        <img src={lever} width={width} height={height} alt='' style={{ position: 'absolute', inset: 0 }} />
      </Model>
    ),
  }
}

export async function projectModel(project: ProjectArtwork) {
  const file = project.model
  // Lucide reads React context. Resolve it with React before passing the SVG to Takumi.
  let print: string | undefined
  if (file === 'keycap') print = renderToStaticMarkup(<KeycapPrint icon={project.icon} />)
  if (file === 'scoutly-clear') print = renderToStaticMarkup(<RadarPrint />)
  return (
    <Model src={await device(`/images/devices/${file}.webp`)} size={[1100, 740]} project>
      {print && (
        <img
          alt=''
          src={`data:image/svg+xml;base64,${Buffer.from(print).toString('base64')}`}
          width={1100}
          height={740}
          style={{ position: 'absolute', inset: 0 }}
        />
      )}
    </Model>
  )
}

function brandArtwork() {
  // Plot the shared mark at ten pixels per unit of its 34 × 24 viewBox.
  return (
    <div style={{ position: 'absolute', left: 670, top: 105, width: 470, height: 420 }}>
      <svg width={470} height={420} viewBox='0 0 470 420' style={{ position: 'absolute', inset: 0 }}>
        <g stroke='#aaa9a5' strokeWidth='1.4' fill='none'>
          <path d='M24 90H451 M24 330H451 M58 49V365 M398 49V365' />
          <path d='M24 210H451 M24 250H451 M148 65V355 M218 65V355 M288 65V355 M338 65V355' strokeDasharray='6 6' />
          <path d='M46.75 360 159.25 60 M106.5 360 221.5 60 M274.25 360 211.75 60 M248.25 356 359.25 60' />
        </g>
        <g stroke='#f6551b' strokeWidth='2' fill='none'>
          <path d='M58 42H398 M58 34V50 M398 34V50 M436 90V330 M428 90H444 M428 330H444' />
          <path d='M58 59V23 M398 59V23 M410 90H455 M410 330H455' opacity='.55' strokeWidth='1' />
        </g>
      </svg>
      <Logo variant='light' width={340} height={240} style={{ position: 'absolute', left: 58, top: 90 }} />
      <svg width={470} height={420} viewBox='0 0 470 420' style={{ position: 'absolute', inset: 0 }}>
        {[
          [58, 330],
          [148, 90],
          [218, 90],
          [268, 330],
          [268, 90],
          [348, 90],
          [398, 250],
          [368, 330],
        ].map(([x, y]) => (
          <circle key={`${x}-${y}`} cx={x} cy={y} r={4.5} fill='#ff561c' stroke='#fff' strokeWidth='1.5' />
        ))}
      </svg>
      {[
        { value: 34, left: 201, top: 26, width: 54 },
        { value: 24, left: 414, top: 194, width: 44 },
      ].map(({ value, left, top, width }) => (
        <div
          key={value}
          style={{
            position: 'absolute',
            display: 'flex',
            left,
            top,
            width,
            height: 32,
            backgroundColor: '#f7f7f4',
            color: '#c74412',
            fontFamily: 'Geist Mono',
            fontSize: 21,
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          {value}
        </div>
      ))}
    </div>
  )
}

async function designArtwork() {
  const {
    size: [width, height],
    axes: [[ux, uy], [vx, vy]],
    screen,
    dial,
    parts,
  } = panelModel
  const [{ default: body }, { default: slider }, { default: toggle }, { default: key }] = await Promise.all([
    import('@nelsonlaidev/brand/control-panel/nl11-body.webp?inline'),
    import('@nelsonlaidev/brand/control-panel/nl11-slider.webp?inline'),
    import('@nelsonlaidev/brand/control-panel/nl11-switch.webp?inline'),
    import('@nelsonlaidev/brand/control-panel/nl11-key.webp?inline'),
  ])
  const layers = { slider, switch: toggle, key }
  return (
    <>
      <div
        style={{
          position: 'absolute',
          left: 659,
          top: 121,
          width,
          height,
          transformOrigin: 'top left',
          transform: 'scale(0.32)',
        }}
      >
        <img src={body} width={width} height={height} alt='' />
        {(['slider', 'switch', 'key'] as const).map((part) => {
          const [left, top, w, h] = parts[part]
          return (
            <img
              key={part}
              src={layers[part]}
              width={w}
              height={h}
              style={{ position: 'absolute', left, top }}
              alt=''
            />
          )
        })}
        <svg
          width={width}
          height={height}
          viewBox={`0 0 ${width} ${height}`}
          style={{ position: 'absolute', inset: 0 }}
        >
          <g transform={`matrix(${ux / 100} ${uy / 100} ${vx / 100} ${vy / 100} ${screen[0]} ${screen[1]})`}>
            <rect x='-241' y='-57' width='18' height='18' rx='3' fill='#ff652b' />
            {Array.from({ length: 31 }, (_, i) => (
              <path key={i} d={`M${i * 16 - 240} 65v-${i % 6 ? 11 : 21}`} stroke='#bdbdc1' strokeWidth='4' />
            ))}
            <path stroke='#ff652b' strokeWidth='10' d='M-240 32v37' />
          </g>
          <path
            transform={`translate(${dial[0]} ${dial[1]}) rotate(-128)`}
            stroke='#ff5c1b'
            strokeLinecap='round'
            strokeWidth='12'
            d='M0 -123V-82'
          />
        </svg>
        <div
          style={{
            position: 'absolute',
            left: 0,
            top: 0,
            transformOrigin: 'top left',
            transform: `matrix(${ux / 100},${uy / 100},${vx / 100},${vy / 100},${screen[0]},${screen[1]})`,
          }}
        >
          <div
            style={{
              position: 'absolute',
              left: -205,
              top: -65,
              fontSize: 64,
              color: 'white',
              letterSpacing: '-0.04em',
              fontWeight: 540,
            }}
          >
            Primary
          </div>
          <div
            style={{
              position: 'absolute',
              left: 214,
              top: -44,
              fontSize: 40,
              color: '#ccc',
              fontFamily: 'Geist Mono',
            }}
          >
            M
          </div>
        </div>
      </div>
      <div style={{ position: 'absolute', left: 708, top: 438, height: 58, display: 'flex', alignItems: 'center' }}>
        <span style={{ fontSize: 46, fontWeight: 550, letterSpacing: '-0.055em' }}>Aa</span>
        <span style={{ marginLeft: 12, marginRight: 30, fontSize: 24, letterSpacing: '-0.03em' }}>Geist</span>
        {['#181818', '#535356', '#a3a3a5', '#e1e1de', '#ff561c'].map((color) => (
          <div key={color} style={{ marginLeft: 7, width: 38, height: 38, borderRadius: 7, backgroundColor: color }} />
        ))}
      </div>
    </>
  )
}

async function emailsArtwork() {
  return (
    <img
      src={await device(devices.nl10.src)}
      width={420}
      height={420}
      style={{ position: 'absolute', left: 695, top: 101 }}
      alt=''
    />
  )
}

async function projectsArtwork() {
  return projectModel(projectCover)
}

async function guestbookArtwork() {
  return (
    <Model src={await device(devices.nl03.src)} size={guest.size}>
      <svg
        viewBox='0 0 1351 482'
        width='1351'
        height='482'
        style={{ position: 'absolute', ...placement(guest.size, guest.screen) }}
      >
        {['#ff784b', '#f6cb55', '#c3a1ff', '#83d9b5', '#8ebffc'].map((color, i) => (
          <path key={color} transform={`translate(${56 + i * 257} 128) scale(19)`} fill={color} d={visitorPath(i)} />
        ))}
      </svg>
    </Model>
  )
}

async function dashboardArtwork() {
  return (
    <Model src={await device(devices.nl04.src)} size={dashboard.size}>
      <svg
        width={1664}
        height={526}
        viewBox='0 0 1664 526'
        style={{ position: 'absolute', ...placement(dashboard.size, dashboard.screen) }}
      >
        <path
          d='M58 388 158 291 237 341 343 217 411 265 537 195 612 227 687 111 826 307 892 216 943 341 1066 216 1144 247 1235 138 1292 188 1423 78 1514 144 1600 92'
          stroke='#ff602c'
          strokeWidth='16'
          strokeLinejoin='round'
          fill='none'
        />
      </svg>
    </Model>
  )
}

async function aboutArtwork() {
  const [src, slide, lever] = await Promise.all([
    device(devices.nl05.src),
    device('/images/devices/slide-desk.webp'),
    device('/images/devices/nl05-lever.webp'),
  ])
  return (
    <Model src={src} size={album.size}>
      <img src={slide} style={{ position: 'absolute', ...placement(album.size, album.gate) }} alt='' />
      <div
        style={{
          position: 'absolute',
          ...placement(album.size, album.counter),
          color: '#ff6b30',
          fontFamily: 'Geist Mono',
          fontSize: 42,
          textAlign: 'center',
        }}
      >
        01 / 04
      </div>
      <img src={lever} width={album.size[0]} height={album.size[1]} style={{ position: 'absolute', inset: 0 }} alt='' />
    </Model>
  )
}

async function usesArtwork() {
  return <Model src={await device(devices.nl06.src)} size={desk.size} />
}

async function errorArtwork(path: string) {
  const screen = receiver.screen.map((point) => point.map((n, i) => n * (receiver.size[i] ?? 1)))
  return (
    <Model src={await device(devices.nl08.src)} size={receiver.size}>
      <div
        style={{
          position: 'absolute',
          ...placement(receiver.size, screen),
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          color: '#ff6720',
          fontFamily: 'Geist Mono',
          fontSize: 320,
        }}
      >
        <span style={{ transform: 'scaleY(1.5)' }}>{path}</span>
      </div>
    </Model>
  )
}

function fallbackArtwork() {
  return (
    <div
      style={{
        position: 'absolute',
        left: 774,
        top: 125,
        width: 325,
        height: 384,
        borderRadius: 12,
        backgroundColor: '#fff',
        border: '1px solid #d4d4d2',
        boxShadow: '-16px 17px 0 #181819',
        transform: 'rotate(12deg)',
      }}
    >
      <Logo variant='light' width={68} height={48} style={{ position: 'absolute', left: 39, top: 53 }} />
      <div style={{ position: 'absolute', left: 241, top: -5, width: 42, height: 102, backgroundColor: '#ff561c' }} />
      {[171, 193, 215, 237, 259, 281, 303, 325].map((top, i) => (
        <div
          key={top}
          style={{
            position: 'absolute',
            left: 36,
            top,
            width: i === 7 ? 148 : 239,
            height: 6,
            backgroundColor: '#181818',
          }}
        />
      ))}
    </div>
  )
}

export async function pageArtwork(path: string) {
  switch (path) {
    case 'brand': {
      return brandArtwork()
    }
    case 'design': {
      return designArtwork()
    }
    case 'emails': {
      return emailsArtwork()
    }
    case 'projects': {
      return projectsArtwork()
    }
    case 'guestbook': {
      return guestbookArtwork()
    }
    case 'dashboard': {
      return dashboardArtwork()
    }
    case 'about': {
      return aboutArtwork()
    }
    case 'uses': {
      return usesArtwork()
    }
    case '404':
    case '500': {
      return errorArtwork(path)
    }
    default: {
      return fallbackArtwork()
    }
  }
}
