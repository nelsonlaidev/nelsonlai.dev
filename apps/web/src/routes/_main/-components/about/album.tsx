import { css } from '@detent/ui/css'
import { useLayoutEffect, useRef, useState } from 'react'

import { deviceTitle, infoStage } from '@/features/pages/info-layout'
import layout from '@/features/pages/nl05.json'
import { useDeviceChoice } from '@/features/pages/use-device-choice'
import { useDeviceEntry } from '@/features/pages/use-device-entry'
import { devices } from '@/lib/devices'
import { placement } from '@/lib/projection'
import { m } from '@/paraglide/messages'

const slides = [
  {
    id: 'desk',
    year: 2020,
    title: m.about_album_labels_0,
    caption: m.about_album_scenes_0,
    alt: m.about_album_alt_0,
  },
  {
    id: 'home',
    year: 2022,
    title: m.about_album_labels_1,
    caption: m.about_album_scenes_1,
    alt: m.about_album_alt_1,
  },
  {
    id: 'night',
    year: 2025,
    title: m.about_album_labels_2,
    caption: m.about_album_scenes_2,
    alt: m.about_album_alt_2,
  },
  {
    id: 'harbour',
    year: 2026,
    title: m.about_album_labels_3,
    caption: m.about_album_scenes_3,
    alt: m.about_album_alt_3,
  },
] as const

const { size, lever, travel } = layout
const [width = 1, height = 1] = size
const [[x = 0, y = 0] = [], , [u = 0, v = 0] = []] = lever
const dx = ((u - x) * travel * 100) / width
const dy = ((v - y) * travel * 100) / height

export function AboutAlbum() {
  const [index, setIndex] = useDeviceChoice<number>(
    'album',
    0,
    slides.map((_, i) => i),
  )
  const [pull, setPull] = useState(0)
  const [transition, setTransition] = useState<{ from: string; direction: number; manual: boolean }>()
  const [thumbnail, setThumbnail] = useState<string>()
  const stageRef = useRef<HTMLFieldSetElement>(null)
  const previousRef = useRef<HTMLImageElement>(null)
  const slide = slides[index] ?? slides[0]
  const full = `/images/devices/slide-${slide.id}.webp`
  const knobRef = useRef<HTMLImageElement>(null)
  const glassRef = useRef<HTMLImageElement>(null)
  const dragRef = useRef<{ x: number; y: number } | null>(null)
  const thumbsRef = useRef<HTMLFieldSetElement>(null)

  useDeviceEntry(stageRef, 'album')

  useLayoutEffect(() => {
    const incoming = glassRef.current
    const outgoing = previousRef.current
    if (!transition || !incoming || !outgoing || typeof outgoing.animate !== 'function') return

    const { direction, manual } = transition
    const timing = {
      duration: 380,
      easing: 'cubic-bezier(.45,0,.18,1)',
      fill: 'backwards',
      delay: manual ? 0 : 85,
    } as const
    const leave = outgoing.animate(
      [{}, { filter: 'brightness(.4)', transform: `translateY(${-105 * direction}%)` }],
      timing,
    )
    const enter = incoming.animate(
      [
        { filter: 'brightness(.4)', transform: `translateY(${105 * direction}%)` },
        { filter: 'brightness(1.12)', offset: 0.86 },
        {},
      ],
      timing,
    )
    leave.onfinish = () => {
      setTransition(undefined)
    }

    return () => {
      leave.onfinish = null
      leave.cancel()
      enter.cancel()
    }
  }, [transition])

  function changeSlide(target: number, manual = false) {
    const next = (target + slides.length) % slides.length
    if (next === index) return
    const frame = slides[next]
    if (!frame) return
    setIndex(next)
    const { id } = frame
    const thumb = `/images/navigation/thumb-slide-${id}.webp`
    setThumbnail(thumb)

    async function loadFullImage() {
      const source = new Image()
      source.src = `/images/devices/slide-${id}.webp`

      try {
        await source.decode()
        setThumbnail((current) => (current === thumb ? undefined : current))
      } catch {
        // Keep the thumbnail when the full image cannot be decoded.
      }
    }

    void loadFullImage()

    if (globalThis.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setTransition(undefined)
      return
    }

    if (!manual && typeof knobRef.current?.animate === 'function') {
      for (const animation of knobRef.current.getAnimations()) animation.cancel()
      knobRef.current.animate(
        [{ transform: 'none' }, { transform: `translate(${dx}%,${dy}%)`, offset: 0.45 }, { transform: 'none' }],
        { duration: 390, easing: 'ease-in-out' },
      )
    }

    const direction = (next - index + slides.length) % slides.length === slides.length - 1 ? -1 : 1
    setTransition({ from: glassRef.current?.src ?? full, direction, manual })
  }

  function start(event: React.PointerEvent<HTMLButtonElement>) {
    if (!event.isPrimary || event.button !== 0) return

    event.currentTarget.setPointerCapture(event.pointerId)
    dragRef.current = { x: event.clientX, y: event.clientY }
  }

  function navigate(event: React.KeyboardEvent<HTMLButtonElement>) {
    if (event.altKey || event.metaKey || event.ctrlKey) return

    const keys: Record<string, number> = {
      ArrowLeft: index - 1,
      ArrowRight: index + 1,
      Home: 0,
      End: slides.length - 1,
    }
    const next = keys[event.key]
    if (next === undefined) return

    event.preventDefault()
    changeSlide(next)
    if (thumbsRef.current?.contains(event.currentTarget)) {
      const buttons = thumbsRef.current.querySelectorAll('button')
      buttons[(next + slides.length) % slides.length]?.focus({ preventScroll: true })
    }
  }

  return (
    <section
      className={css({
        display: 'grid',
        alignItems: 'center',
        gridTemplateColumns: '44% 56%',
        gridTemplateRows: '1fr auto auto 1fr',
        paddingBottom: '[clamp(2.8rem, 5vw, 5rem)]',
        paddingTop: '[clamp(2.5rem, 4.4vw, 4.6rem)]',
        '@media (width < 1001px)': { gridTemplateColumns: '46% 54%' },
        _mobile: { display: 'block', paddingBottom: '[2.15rem]', paddingTop: 'var(--page-inset)' },
      })}
    >
      <div className={css({ gridColumnStart: '1', gridRowStart: '2' })}>
        <h1 className={css(deviceTitle, { _desktop: { fontSize: '[clamp(3.5rem, 6.5vw, 5.95rem)]' } })}>
          {m.about_title()}
        </h1>
        <p
          className={css({
            maxWidth: '[23em]',
            marginBottom: '8',
            marginTop: '[1.42rem]',
            color: 'copy',
            textWrap: 'pretty',
            fontSize: '[clamp(1.09rem, 1.48vw, 1.34rem)]',
            letterSpacing: 'interface',
            lineHeight: '[1.57]',
            '@media (width < 1001px)': { marginBottom: '[1.65rem]', marginTop: '[1.2rem]' },
            _mobile: { maxWidth: '[31em]', marginBottom: '[1.3rem]', marginTop: '[1.1rem]' },
          })}
        >
          {m.about_album_intro()}
        </p>
      </div>
      <div
        className={css(infoStage, {
          gridRow: 'span 4 / span 4',
          gridColumnStart: '2',
          gridRowStart: '1',
          _before: {
            left: '[1%]',
            right: '[-2%]',
            opacity: 0.17,
            maskImage: '[radial-gradient(ellipse, black 61%, transparent 80%)]',
            content: '""',
          },
          _mobile: { maxWidth: '[30rem]', marginInline: 'auto', marginBottom: '[1.65rem]' },
        })}
      >
        <fieldset
          ref={stageRef}
          id='nl05'
          className={css({
            containerType: 'inline-size',
            position: 'relative',
            width: '[96%]',
            marginLeft: '[4%]',
            userSelect: 'none',
            _before: {
              inset: '[19% 11% 7%]',
              position: 'absolute',
              transform: 'rotate(9deg) translateY(6%)',
              borderRadius: '[9%]',
              backgroundColor: 'album.shadow',
              filter: '[blur(22px)]',
              content: '""',
            },
            _mobile: { width: 'full', margin: '0' },
          })}
          aria-label={devices.nl05.code}
        >
          <img
            src={devices.nl05.src}
            alt=''
            width={width}
            height={height}
            draggable={false}
            fetchPriority='high'
            className={css({
              position: 'relative',
              width: 'full',
              filter: '[drop-shadow(0 9px 7px #16101328)]',
              _motionSafe: { _dark: { filter: '[brightness(.9) drop-shadow(0 10px 11px #0008)]' } },
            })}
          />
          <button
            aria-label={`${slide.title()} · ${m.about_album_next()}`}
            type='button'
            className={css({
              cursor: 'grab',
              position: 'absolute',
              borderRadius: '[1.65%]',
              backgroundColor: 'album.background',
              overflow: 'hidden',
              touchAction: '[pan-y pinch-zoom]',
              _motionSafe: { _dark: { filter: '[brightness(1.065) saturate(1.06)]' } },
              _after: {
                inset: '0',
                position: 'absolute',
                borderRadius: 'inherit',
                backgroundImage: '[linear-gradient(115deg, #fff3, transparent 38%, transparent 68%, #ffffff0b)]',
                boxShadow: '[inset 0 0 1.6cqw .25cqw #140e0c94, inset 0 0 .5cqw #000b]',
                content: '""',
              },
              _active: { cursor: 'grabbing' },
            })}
            style={placement(size, layout.gate)}
            onKeyDown={navigate}
            onClick={(event) => {
              if (event.detail === 0) changeSlide(index + 1)
            }}
            onPointerDown={start}
            onPointerUp={(event) => {
              if (!dragRef.current || !event.currentTarget.hasPointerCapture(event.pointerId)) return

              const distance = event.clientX - dragRef.current.x
              const vertical = Math.abs(event.clientY - dragRef.current.y)
              if (
                Math.abs(distance) >= Math.max(28, event.currentTarget.offsetWidth * 0.11) &&
                Math.abs(distance) > vertical * 1.3
              )
                changeSlide(index + (distance < 0 ? 1 : -1))
              else if (Math.hypot(distance, vertical) <= 10) changeSlide(index + 1)
            }}
            onLostPointerCapture={() => {
              dragRef.current = null
            }}
          >
            {transition && (
              <img
                ref={previousRef}
                src={transition.from}
                alt=''
                draggable={false}
                className={css({ inset: '0', position: 'absolute', objectFit: 'cover', boxSize: 'full' })}
              />
            )}
            <img
              ref={glassRef}
              data-slide=''
              fetchPriority='high'
              src={thumbnail ?? full}
              alt={slide.alt()}
              className={css({ inset: '0', position: 'absolute', objectFit: 'cover', boxSize: 'full' })}
              draggable={false}
            />
          </button>
          <div
            style={placement(size, layout.counter)}
            className={css({
              display: 'grid',
              position: 'absolute',
              color: 'album.accent',
              fontFamily: 'mono',
              fontSize: '[2.57cqw]',
              fontWeight: 'emphasis',
              letterSpacing: '[.018em]',
              lineHeight: 'none',
              textShadow: '[0 0 1cqw #ff4500b3]',
              placeItems: 'center',
            })}
            aria-hidden='true'
          >
            {String(index + 1).padStart(2, '0')} / {String(slides.length).padStart(2, '0')}
          </div>
          <img
            src='/images/devices/nl05-lever.webp'
            alt=''
            ref={knobRef}
            draggable={false}
            style={{ transform: `translate(${dx * pull}%,${dy * pull}%)` }}
            className={css(
              {
                inset: '0',
                position: 'absolute',
                width: 'full',
                filter: '[drop-shadow(.26cqw .85cqw .47cqw #25130580)]',
                pointerEvents: 'none',
                _motionSafe: { _dark: { filter: '[brightness(.9) drop-shadow(.26cqw .85cqw .47cqw #0008)]' } },
                '&:has(+ button:hover)': { filter: '[brightness(1.07) drop-shadow(.27cqw .85cqw .45cqw #2e120685)]' },
              },
              !pull && { _motionSafe: { transition: '[transform .22s cubic-bezier(.15, 1.2, .35,1), filter .18s]' } },
            )}
          />
          <button
            type='button'
            aria-label={m.about_album_next()}
            title={m.about_album_next()}
            style={placement(size, layout.track)}
            className={css({
              cursor: 'grab',
              position: 'absolute',
              borderRadius: '[1.6cqw]',
              touchAction: 'none',
              _active: { cursor: 'grabbing' },
            })}
            onKeyDown={navigate}
            onClick={(event) => {
              if (event.detail === 0) changeSlide(index + 1)
            }}
            onPointerDown={(event) => {
              for (const animation of knobRef.current?.getAnimations() ?? []) animation.cancel()
              start(event)
            }}
            onPointerMove={(event) => {
              if (!dragRef.current || !event.currentTarget.hasPointerCapture(event.pointerId)) return
              setPull(
                Math.max(
                  0,
                  Math.min(1, (event.clientY - dragRef.current.y) / (event.currentTarget.offsetHeight * 0.69)),
                ),
              )
            }}
            onPointerUp={(event) => {
              if (!dragRef.current || !event.currentTarget.hasPointerCapture(event.pointerId)) return
              const distance = event.clientY - dragRef.current.y
              if (Math.abs(distance) < 5 || distance >= event.currentTarget.offsetHeight * 0.28)
                changeSlide(index + 1, distance >= 5)
            }}
            onLostPointerCapture={() => {
              dragRef.current = null
              setPull(0)
            }}
          />
        </fieldset>
      </div>
      <div className={css({ gridColumnStart: '1', gridRowStart: '3' })}>
        <fieldset
          ref={thumbsRef}
          aria-label={m.about_album_slides()}
          className={css({
            display: 'flex',
            gap: '[clamp(10px, 1.15vw, 18px)]',
            _mobile: { gap: '[4.1%]', justifyContent: 'center' },
          })}
        >
          {slides.map((frame, i) => (
            <button
              type='button'
              key={frame.id}
              aria-label={`0${i + 1} · ${frame.title()}`}
              aria-pressed={index === i}
              onKeyDown={navigate}
              onClick={() => {
                changeSlide(i)
              }}
              className={css({
                position: 'relative',
                borderColor: 'album.border',
                borderRadius: 'md',
                borderWidth: '1px',
                width: '[clamp(62px, 6vw, 86px)]',
                paddingInline: '1.75',
                paddingTop: '1.75',
                backgroundImage: '[linear-gradient(130deg, #fcfbf5, #e1ded6)]',
                boxShadow: '[inset 0 1px 1px white, 0 1px 0 #a7a49c, 0 3px 4px #201c1521]',
                _hover: { translate: '[0 -0.1875rem]' },
                _active: { translate: '[0 1px]' },
                _pressed: {
                  _before: {
                    inset: '-1.25',
                    position: 'absolute',
                    borderColor: 'orange',
                    borderRadius: 'control',
                    borderWidth: '2px',
                    content: '""',
                  },
                },
                _motionSafe: {
                  transitionDuration: '[180ms]',
                  transitionProperty: 'transform, translate, scale, rotate',
                  transitionTimingFunction: '[ease]',
                },
                _mobile: { width: '[min(20%, 78px)]', paddingInline: '1.25', paddingTop: '1.25' },
              })}
            >
              <img
                src={`/images/navigation/thumb-slide-${frame.id}.webp`}
                alt=''
                className={css({
                  aspectRatio: 'square',
                  objectFit: 'cover',
                  borderRadius: 'xs',
                  width: 'full',
                  boxShadow: '[0 -1px 1px #070502]',
                })}
                draggable={false}
              />
              <span
                aria-hidden='true'
                className={css({
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  color: 'album.caption',
                  fontFamily: 'mono',
                  fontSize: 'xs',
                  fontWeight: 'emphasis',
                  lineHeight: '[1.125rem]',
                  _before: {
                    width: '[30%]',
                    height: '1.25',
                    backgroundImage: '[repeating-linear-gradient(110deg, #888 0 1px, transparent 1px 3px)]',
                    content: '""',
                  },
                })}
              >
                0{i + 1}
              </span>
            </button>
          ))}
        </fieldset>
        <div
          aria-live='polite'
          aria-atomic='true'
          className={css({ display: 'grid', marginTop: '[1.6rem]', _mobile: { marginTop: '5' } })}
        >
          {slides.map((frame, i) => (
            <div
              key={frame.id}
              aria-hidden={index !== i}
              className={css({
                display: 'flex',
                alignContent: 'flex-start',
                alignItems: 'baseline',
                columnGap: '[.82em]',
                gridColumnStart: '1',
                rowGap: '[.15em]',
                fontSize: '[.965rem]',
                gridRowStart: '1',
                flexWrap: 'wrap',
                '&[aria-hidden=true]': { visibility: 'hidden' },
                _mobile: { justifyContent: 'center', textAlign: 'center' },
              })}
            >
              <strong className={css({ fontWeight: '[560]' })}>{frame.title()}</strong>
              <span
                className={css({
                  color: 'muted-foreground',
                  fontFamily: 'mono',
                  fontSize: '[.81rem]',
                  lineHeight: '[1.7]',
                  _mobile: { flexBasis: 'full' },
                })}
              >
                {m.common_hong_kong()} · {frame.year} · {m.about_album_art()}
              </span>
              <p
                className={css({
                  flexBasis: 'full',
                  maxWidth: '[31em]',
                  color: 'copy',
                  textWrap: 'pretty',
                  fontSize: '[.98rem]',
                  lineHeight: 'copy',
                })}
              >
                {frame.caption()}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
