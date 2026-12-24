import { toast } from '@detent/ui/components/toast'
import { css, cx } from '@detent/ui/css'
import { Link, useNavigate } from '@tanstack/react-router'
import { ArrowLeftIcon, PlayIcon, RefreshCcwIcon, SearchIcon } from 'lucide-react'
import { useInView } from 'motion/react'
import { use, useEffect, useRef, useState } from 'react'

import { actionStyle, primaryActionStyle } from '@/components/action-styles'
import { infoStage } from '@/features/pages/info-layout'
import { useDeviceEntry } from '@/features/pages/use-device-entry'
import { pageWidth } from '@/features/projects/catalog'
import { useReducedMotion } from '@/hooks/use-reduced-motion'
import { devices } from '@/lib/devices'
import { m } from '@/paraglide/messages'

import { SiteControlsContext } from './main-layout'
import model from './nl08.json'
import { createReceiver } from './receiver-display'
import { RotaryDial } from './rotary-dial'

const [width = 1, height = 1] = model.size
const [left = 0, top = 0, w = 0, h = 0] = model.pressed
const stations = ['', '/', '/projects/scoutly', '/blog', '/guestbook'] as const

// Use the projected axis lengths so the canvas and dial keep their native proportions before shearing.
function plane(part: number[][]) {
  const [[x = 0, y = 0] = [], [right = 1, upper = 0] = [], [lower = 0, bottom = 1] = []] = part
  const dx = right - x || 1
  const dy = bottom - y || 1

  return {
    left: `${100 * x}%`,
    top: `${100 * y}%`,
    width: `${100 * dx}%`,
    height: `${100 * dy}%`,
    transformOrigin: 'top left',
    transform: `matrix(1,${((upper - y) * height) / (dx * width)},${((lower - x) * width) / (dy * height)},1,0,0)`,
  }
}

export function Receiver(props: { retry?: () => void }) {
  const { retry } = props
  const controls = use(SiteControlsContext)
  const [channel, setChannel] = useState(0)
  const [restarting, setRestarting] = useState(false)
  const machineRef = useRef<HTMLFieldSetElement>(null)
  const shutdownRef = useRef<Animation | null>(null)
  const audioRef = useRef<AudioContext | null>(null)
  const changedRef = useRef(-500)
  const bootRef = useRef(0)
  const drawRef = useRef<ReturnType<typeof createReceiver> | null>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const timerRef = useRef<ReturnType<typeof setTimeout> | undefined>(undefined)
  const headingRef = useRef<HTMLHeadingElement>(null)
  const visible = useInView(canvasRef)
  const reduced = useReducedMotion()
  const navigate = useNavigate()
  useDeviceEntry(machineRef, 'receiver')

  const fault = !!retry
  const names = fault
    ? [m.fault_code(), m.fault_pattern(), m.fault_wave()]
    : [m.receiver_empty(), m.nav_home(), 'Scoutly', m.nav_blog(), m.nav_guestbook()]
  const tune = fault ? m.fault_tune() : m.receiver_tune()
  const name = names[channel] ?? ''
  const action = channel ? name : m.receiver_play()
  const openLabel = channel ? `${m.command_open()} · ${name}` : action

  useEffect(() => {
    headingRef.current?.focus({ preventScroll: true })
    return () => {
      clearTimeout(timerRef.current)
      shutdownRef.current?.cancel()
      shutdownRef.current = null
      void audioRef.current?.close()
    }
  }, [])

  useEffect(() => {
    const context = canvasRef.current?.getContext('2d', { alpha: false })
    if (!context) return

    drawRef.current = createReceiver(context, fault, reduced)
  }, [fault, reduced])

  useEffect(() => {
    const draw = drawRef.current
    if (!draw || !visible) return

    const paint = () => {
      if (document.hidden || document.querySelector('dialog[open], [role="dialog"][data-open]')) return

      const now = performance.now()
      const progress = restarting && fault ? Math.min(1, (now - bootRef.current) / 800) : undefined
      draw(
        channel,
        reduced ? 0.52 : now / 1000,
        progress,
        reduced ? 0 : Math.max(0, 1 - (now - changedRef.current) / 150),
      )
    }

    const interval = channel === 2 ? 48 : 85
    let timer: ReturnType<typeof setInterval> | undefined
    function syncPlayback() {
      clearInterval(timer)
      if (document.hidden) return

      paint()
      if (!reduced) timer = setInterval(paint, restarting ? 20 : interval)
    }

    syncPlayback()
    document.addEventListener('visibilitychange', syncPlayback)
    return () => {
      document.removeEventListener('visibilitychange', syncPlayback)
      clearInterval(timer)
    }
  }, [channel, reduced, visible, fault, restarting])

  function tick() {
    try {
      if (localStorage.getItem('nl.clicks') !== 'on') return
      const audio = (audioRef.current ??= new AudioContext())
      const { currentTime } = audio
      const oscillator = audio.createOscillator()
      const gain = audio.createGain()

      oscillator.frequency.setValueAtTime(640, currentTime)
      oscillator.frequency.exponentialRampToValueAtTime(108, currentTime + 0.034)
      gain.gain.setValueAtTime(0.064, currentTime)
      gain.gain.exponentialRampToValueAtTime(0.0001, currentTime + 0.042)

      oscillator.connect(gain).connect(audio.destination)
      oscillator.start()
      oscillator.stop(currentTime + 0.045)
    } catch {
      // Keep the receiver usable when browser storage or audio is disabled.
    }
  }

  function choose(index: number) {
    const next = ((index % names.length) + names.length) % names.length
    if (restarting || channel === next) return

    tick()
    changedRef.current = performance.now()
    setChannel(next)
  }

  function play() {
    if (restarting) return

    if (retry) {
      tick()
      bootRef.current = performance.now()
      setRestarting(true)
      timerRef.current = setTimeout(
        () => {
          setRestarting(false)
          retry()
        },
        reduced ? 0 : 850,
      )
      return
    }

    const to = stations[channel]
    if (!to) {
      choose(1)
      return
    }

    tick()
    async function navigateToStation() {
      if (!to) return

      try {
        await (to === '/projects/scoutly'
          ? navigate({ to: '/projects/$slug', params: { slug: 'scoutly' } })
          : navigate({ to }))
      } catch {
        toast.add({ type: 'error', title: m.common_error() })
      } finally {
        const animation = shutdownRef.current
        shutdownRef.current = null
        animation?.cancel()
        setRestarting(false)
      }
    }

    const openStation = () => {
      void navigateToStation()
    }

    const canvas = canvasRef.current
    if (reduced || !canvas?.animate) {
      openStation()
      return
    }

    setRestarting(true)
    const shutdown = canvas.animate(
      [
        { transform: 'scale(1)' },
        { transform: 'scale(1,.018)', filter: 'brightness(1.8)', offset: 0.66 },
        { transform: 'scale(.02,.018)', opacity: 0 },
      ],
      { duration: 165, easing: 'ease-in', fill: 'forwards' },
    )
    shutdownRef.current = shutdown

    shutdown.addEventListener('finish', openStation, { once: true })
    shutdown.addEventListener(
      'cancel',
      () => {
        if (shutdownRef.current === shutdown) setRestarting(false)
      },
      { once: true },
    )
  }

  return (
    <section
      data-receiver=''
      className={cx(
        pageWidth,
        css({
          display: 'grid',
          alignItems: 'center',
          gridTemplateColumns: '45% 55%',
          minHeight: '[clamp(39rem, 78svh, 54rem)]',
          paddingBottom: '[clamp(4rem, 8vh, 7.5rem)]',
          paddingTop: '[clamp(2.25rem, 5.6vh, 5.5rem)]',
          '@media (width < 1051px)': { minHeight: '[36rem]' },
          _mobile: {
            gap: '[1.85rem]',
            gridTemplateColumns: 'repeat(1, minmax(0, 1fr))',
            paddingBottom: '14',
            paddingTop: '11',
          },
        }),
      )}
    >
      <div
        className={css({
          zIndex: '[1]',
          position: 'relative',
          paddingBottom: '[.1rem]',
          _mobile: { textAlign: 'center' },
        })}
      >
        <h1
          ref={headingRef}
          tabIndex={-1}
          className={css(
            {
              marginLeft: '[-.056em]',
              textWrap: 'balance',
              fontWeight: 'heading',
              letterSpacing: 'display',
              overflowWrap: 'anywhere',
              outlineStyle: 'none',
              _cjk: { letterSpacing: 'normal' },
            },
            fault
              ? {
                  fontSize: '[clamp(3rem, 6.42vw, 5.9rem)]',
                  _mobile: { fontSize: '[clamp(2.35rem, 12vw, 4.7rem)]' },
                  _desktop: { '&:lang(ja)': { fontSize: '[min(4.6vw, 4rem)]' } },
                }
              : {
                  fontSize: '[clamp(4.15rem, 7.05vw, 6.2rem)]',
                  _mobile: { fontSize: '[clamp(3rem, 13.8vw, 5rem)]' },
                  _desktop: { '&:lang(ja)': { fontSize: '[min(4.5vw, 4rem)]' } },
                },
            { lineHeight: 'display', _mobile: { '&:lang(ja)': { fontSize: '[min(9.6vw, 3.4rem)]' } } },
          )}
        >
          {fault ? m.fault_title() : m.receiver_title()}
          <span
            className={css({
              display: 'inline-block',
              borderRadius: '[20%]',
              boxSize: '[.117em]',
              marginLeft: '[.063em]',
              backgroundColor: 'var(--orange)',
            })}
          />
        </h1>
        <p
          className={css({
            maxWidth: '[min(95%, 21em)]',
            marginBottom: '[2.04rem]',
            marginTop: '[1.4rem]',
            color: 'copy',
            textWrap: 'balance',
            fontSize: '[clamp(1.12rem, 1.53vw, 1.39rem)]',
            letterSpacing: '[-.019em]',
            lineHeight: 'copy',
            '@media (width < 921px)': { fontSize: '[1.085rem]' },
            _mobile: {
              maxWidth: '[23em]',
              marginInline: 'auto',
              marginBottom: '[1.42rem]',
              marginTop: '4',
              fontSize: '[1.1rem]',
            },
            '@media (width < 561px)': { fontSize: '[1.04rem]', lineHeight: '[1.56]' },
          })}
        >
          {fault ? m.fault_description() : m.receiver_description()}
        </p>
        <div
          className={css({
            display: 'flex',
            gap: '[.82rem]',
            alignItems: 'center',
            flexWrap: 'wrap',
            '@media (width < 921px)': { gap: '2.5' },
            _mobile: { justifyContent: 'center' },
          })}
        >
          {fault && (
            <button type='button' className={primaryActionStyle} disabled={restarting} onClick={play}>
              <RefreshCcwIcon aria-hidden='true' />
              {m.common_retry()}
            </button>
          )}
          <Link to='/' className={fault ? actionStyle : primaryActionStyle}>
            <ArrowLeftIcon aria-hidden='true' />
            {m.receiver_home()}
          </Link>
          {!fault && controls && (
            <button
              type='button'
              className={actionStyle}
              onClick={() => {
                controls.setPanel('search')
              }}
            >
              <SearchIcon aria-hidden='true' />
              {m.receiver_search()}
            </button>
          )}
        </div>
      </div>
      <div
        className={css(infoStage, {
          display: 'grid',
          gridTemplateColumns: '100%',
          minWidth: '0',
          width: 'full',
          marginInline: 'auto',
          paddingLeft: '[2%]',
          justifyItems: 'center',
          _before: {
            maskImage: '[radial-gradient(ellipse at center, black 52%, transparent 78%)]',
            content: '""',
            gridArea: '1/1/2/2',
          },
          _dark: { _before: { opacity: 0.19, content: '""' } },
          _mobile: { maxWidth: '[29rem]', paddingLeft: '0' },
        })}
      >
        <div
          aria-hidden='true'
          className={css({
            inset: '0',
            position: 'absolute',
            pointerEvents: 'none',
            gridArea: '1/1/2/2',
            '& > *': {
              position: 'absolute',
              left: '0',
              top: '0',
              boxSize: '3',
              color: 'foreground/36',
              backgroundPosition: 'center',
              backgroundImage:
                '[linear-gradient(currentColor, currentColor), linear-gradient(currentColor, currentColor)]',
              backgroundRepeat: 'no-repeat',
              backgroundSize: '100% 1px, 1px 100%',
            },
            '& > *:nth-child(even)': { left: 'auto', right: '0' },
            '@media (width < 561px)': { '& > *': { boxSize: '2.5' } },
            '& > b:nth-child(n+3)': { bottom: '0', top: 'auto' },
          })}
        >
          <b />
          <b />
          <b />
          <b />
        </div>
        <fieldset
          id='nl08'
          ref={machineRef}
          aria-label={devices.nl08.code}
          className={css({
            containerType: 'inline-size',
            position: 'relative',
            minWidth: '0',
            width: '[min(92%, 36rem)]',
            marginInline: 'auto',
            userSelect: 'none',
            isolation: 'isolate',
            gridArea: '1/1',
            '& > *': { position: 'absolute' },
            _before: {
              zIndex: '[calc(1 * -1)]',
              position: 'absolute',
              bottom: '[4.5%]',
              left: '[9%]',
              transform: 'rotate(6deg)',
              borderRadius: '[50%]',
              width: '[79%]',
              height: '[11%]',
              backgroundColor: 'receiver.shadow',
              filter: '[blur(2.7cqw)]',
              content: '""',
            },
            _mobile: { width: 'full' },
            '& :is(button, div[role=slider]):focus-visible': {
              outlineOffset: '[1px]',
              outlineWidth: '2px',
              outlineColor: 'white',
              boxShadow: '[0 0 0 5px #222]',
              outlineStyle: 'solid',
            },
            '& img': { pointerEvents: 'none' },
            _dark: { '& img': { filter: '[brightness(80%) contrast(1.06)]' } },
          })}
          style={{ aspectRatio: model.size.join('/') }}
        >
          <img
            src={devices.nl08.src}
            fetchPriority='high'
            draggable={false}
            className={css({ inset: '0', boxSize: 'full' })}
            alt=''
          />
          <img
            src='/images/devices/nl08-pressed.webp'
            draggable={false}
            className={css({ opacity: 0, '[data-receiver]:has([data-play]:active) &': { opacity: 1 } })}
            alt=''
            style={{
              left: `${left * 100}%`,
              top: `${top * 100}%`,
              width: `${w * 100}%`,
              height: `${h * 100}%`,
              maskImage: 'radial-gradient(ellipse 59% 57%,black 80%,transparent 100%)',
            }}
          />
          <div
            className={css({
              borderRadius: '[10%/12%]',
              backgroundColor: 'receiver.screen',
              boxShadow: '[0 0 1cqw #000c]',
              overflow: 'hidden',
              pointerEvents: 'none',
              _after: {
                inset: '0',
                position: 'absolute',
                borderRadius: 'inherit',
                backgroundImage:
                  '[repeating-linear-gradient(0deg, #0003 0 1px, transparent 1px 3px), radial-gradient(ellipse closest-side at 26% -12%, #fff2 0%, transparent 100%)]',
                boxShadow: '[inset 0 0 5cqw 1cqw #000b, inset .25cqw .32cqw .64cqw #ffffff38]',
                content: '""',
              },
            })}
            style={plane(model.screen)}
          >
            <canvas
              className={css({
                display: 'block',
                boxSize: 'full',
                _motionSafe: { _dark: { filter: '[brightness(1.065) saturate(1.06)]' } },
              })}
              ref={canvasRef}
              width={400}
              height={330}
              aria-hidden='true'
            />
            <span className={css({ srOnly: true })}>{fault ? 500 : 404}</span>
          </div>
          <div
            aria-hidden='true'
            className={css({
              display: 'grid',
              color: 'receiver.signal',
              fontFamily: 'mono',
              fontSize: '[2.45cqw]',
              fontWeight: 'emphasis',
              letterSpacing: '[.035em]',
              lineHeight: 'none',
              textShadow: '[0 0 .6cqw #ff622780]',
              placeItems: 'center',
              whiteSpace: 'nowrap',
            })}
            data-counter=''
            style={plane(model.counter)}
          >
            {fault ? ['ERR', 'RGB', 'OSC'][channel] : `CH 0${channel}`}
          </div>
          <RotaryDial
            receiver
            label={tune}
            value={`0${channel} · ${name}`}
            choose={choose}
            play={play}
            count={names.length}
            active={channel}
            angleStep={(Math.PI * 1.5) / (names.length - 1)}
            minimum={20}
            travel={0.39}
            style={plane(model.dial)}
          >
            <span
              className={css({
                inset: '0',
                position: 'absolute',
                transitionTimingFunction: '[cubic-bezier(.2, .74, .19,1)]',
                _before: {
                  position: 'absolute',
                  left: '[47%]',
                  top: '[7%]',
                  borderRadius: '[.23cqw]',
                  width: '[6%]',
                  height: '[31%]',
                  backgroundColor: 'receiver.case',
                  boxShadow: '[0 .13cqw #fff6]',
                  content: '""',
                },
                _motionSafe: {
                  transitionDuration: '[190ms]',
                  transitionProperty: 'transform, translate, scale, rotate',
                  transitionTimingFunction: 'default',
                  '[role=slider]:active &': { transitionDuration: '[80ms]' },
                },
              })}
              style={{ transform: `rotate(${-135 + (channel * 270) / (names.length - 1)}deg)` }}
            />
          </RotaryDial>
          <button
            data-play=''
            className={css({
              borderRadius: '[1.2cqw]',
              touchAction: 'manipulation',
              _after: { insetInline: '[-7%]', insetBlock: '[-30%]', position: 'absolute', content: '""' },
            })}
            type='button'
            style={plane(model.key)}
            title={fault ? m.common_retry() : openLabel}
            aria-label={fault ? `${devices.nl08.code} · ${m.common_retry()}` : openLabel}
            disabled={restarting}
            onClick={play}
          />
        </fieldset>
        <fieldset
          aria-label={tune}
          className={css({
            display: 'flex',
            position: 'relative',
            gap: '0.75',
            alignItems: 'center',
            justifyContent: 'center',
            maxWidth: 'full',
            minWidth: '0',
            marginTop: '[1.24rem]',
            color: 'copy',
            fontFamily: 'mono',
            fontSize: '[.94rem]',
            fontWeight: 'book',
            lineHeight: 'none',
            _mobile: { gap: '0.5', marginTop: '[.88rem]', '& button': { minWidth: '[min(9.6vw, 2.6rem)]' } },
            '& button': { borderRadius: 'control', minWidth: '[2.6rem]', minHeight: '[2.6rem]' },
            '@media (width < 1051px)': { '& button': { minWidth: '[2.32rem]' } },
            '& button:not([aria-pressed=true]):hover': { color: 'foreground', backgroundColor: 'muted' },
            '& button[aria-pressed=true]': {
              position: 'relative',
              color: 'background',
              backgroundColor: 'foreground',
              _before: {
                position: 'absolute',
                bottom: '1.25',
                left: '[50%]',
                translate: '[-50% 0]',
                borderRadius: '[1px]',
                width: '4',
                height: '0.5',
                backgroundColor: 'var(--orange)',
                content: '""',
              },
            },
          })}
        >
          {names.map((label, i) => (
            <button
              key={label}
              type='button'
              data-press=''
              title={`0${i} · ${label}`}
              aria-label={`0${i} · ${label}`}
              aria-pressed={i === channel}
              onClick={() => {
                choose(i)
              }}
            >
              0{i}
            </button>
          ))}
          <span
            className={css({
              width: 'px',
              height: '5',
              marginInline: '[.6rem]',
              backgroundColor: 'border',
              _mobile: { marginInline: '[.27rem]' },
            })}
          />
          {fault ? (
            <output
              className={css({
                minWidth: '[8em]',
                lineHeight: 'tight',
                textAlign: 'center',
                _mobile: { fontSize: '[.85rem]' },
              })}
            >
              {restarting ? m.fault_restarting() : name}
            </output>
          ) : (
            <button
              type='button'
              data-play=''
              disabled={restarting}
              data-press=''
              title={openLabel}
              aria-label={openLabel}
              className={css({
                display: 'flex',
                gap: '[.65rem]',
                alignItems: 'center',
                justifyContent: 'space-between',
                width: '[8.25rem]',
                paddingInline: '[.65rem]',
                fontFamily: 'sans',
                fontSize: '[.95rem]',
                fontWeight: '[520]',
                letterSpacing: '[-.014em]',
                lineHeight: '[1.25]',
                '@media (width < 1051px)': { width: '[7.6rem]' },
                _mobile: { gap: '1', width: '[min(32vw, 8rem)]', paddingInline: '[.27rem]', fontSize: '[.88rem]' },
              })}
              onClick={play}
            >
              <span aria-live='polite' className={css({ truncate: true })}>
                {action}
              </span>
              <PlayIcon
                aria-hidden='true'
                className={css({ flexShrink: '0', boxSize: '4', fill: 'var(--orange)', stroke: 'var(--orange)' })}
              />
            </button>
          )}
        </fieldset>
      </div>
    </section>
  )
}
