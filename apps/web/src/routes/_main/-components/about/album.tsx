import { devices } from '@nelsonlaidev/brand/devices'
import { placement } from '@nelsonlaidev/brand/projection'
import projection from '@nelsonlaidev/brand/projections/nl05.json'
import { cn } from '@nelsonlaidev/ui/cn'
import { useLayoutEffect, useRef, useState } from 'react'

import { deviceTitle, infoStage } from '@/features/pages/info-layout'
import { useDeviceChoice } from '@/features/pages/use-device-choice'
import { useDeviceEntry } from '@/features/pages/use-device-entry'
import { slideCounter } from '@/lib/devices'
import { m } from '@/paraglide/messages'

const slides = [
  {
    ...devices.nl05.slides[0],
    title: m.about_album_labels_0,
    caption: m.about_album_scenes_0,
    alt: m.about_album_alt_0,
  },
  {
    ...devices.nl05.slides[1],
    title: m.about_album_labels_1,
    caption: m.about_album_scenes_1,
    alt: m.about_album_alt_1,
  },
  {
    ...devices.nl05.slides[2],
    title: m.about_album_labels_2,
    caption: m.about_album_scenes_2,
    alt: m.about_album_alt_2,
  },
  {
    ...devices.nl05.slides[3],
    title: m.about_album_labels_3,
    caption: m.about_album_scenes_3,
    alt: m.about_album_alt_3,
  },
] as const satisfies { length: typeof devices.nl05.slides.length }

const { size, lever, travel } = projection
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
    const { src, thumbnail: thumb } = frame
    setThumbnail(thumb)

    async function loadFullImage() {
      const source = new Image()
      source.src = src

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
    setTransition({ from: glassRef.current?.src ?? slide.src, direction, manual })
  }

  function start(event: React.PointerEvent<HTMLButtonElement>) {
    if (!event.isPrimary || event.button !== 0) return

    event.currentTarget.setPointerCapture(event.pointerId)
    dragRef.current = { x: event.clientX, y: event.clientY }
  }

  function navigate(event: React.KeyboardEvent<HTMLButtonElement>, start = index) {
    if (event.altKey || event.metaKey || event.ctrlKey) return

    const keys: Record<string, number> = {
      ArrowLeft: start - 1,
      ArrowRight: start + 1,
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
      className={cn(
        'grid grid-cols-[44%_56%] grid-rows-[1fr_auto_auto_1fr] items-center pt-[clamp(2.5rem,4.4vw,4.6rem)]',
        'pb-[clamp(2.8rem,5vw,5rem)] max-[1001px]:grid-cols-[46%_54%] max-[801px]:block',
        'max-[801px]:pt-(--page-inset) max-[801px]:pb-[2.15rem]',
      )}
    >
      <div className='col-start-1 row-start-2'>
        <h1 className={cn(deviceTitle, 'min-[801px]:text-[clamp(3.5rem,6.5vw,5.95rem)]')}>{m.about_title()}</h1>
        <p className='mt-[1.42rem] mb-8 max-w-[23em] text-[clamp(1.09rem,1.48vw,1.34rem)] leading-[1.57] tracking-interface text-pretty text-copy max-[1001px]:mt-[1.2rem] max-[1001px]:mb-[1.65rem] max-[801px]:mt-[1.1rem] max-[801px]:mb-[1.3rem] max-[801px]:max-w-[31em]'>
          {m.about_album_intro()}
        </p>
      </div>
      <div
        className={cn(
          infoStage,
          'col-start-2 row-span-4 row-start-1 before:right-[-2%] before:left-[1%] before:mask-[radial-gradient(ellipse,black_61%,transparent_80%)] before:opacity-17 max-[801px]:mx-auto max-[801px]:mb-[1.65rem] max-[801px]:max-w-120',
        )}
      >
        <fieldset
          ref={stageRef}
          id='nl05'
          className={cn(
            '@container relative ml-[4%] w-[96%] select-none before:absolute before:inset-[19%_11%_7%] before:transform-[rotate(9deg)_translateY(6%)]',
            'before:rounded-[9%] before:bg-[#1a111044] before:blur-[22px] max-[801px]:m-0 max-[801px]:w-full',
          )}
          aria-label={devices.nl05.code}
        >
          <img
            src={devices.nl05.src}
            alt=''
            width={width}
            height={height}
            draggable={false}
            fetchPriority='high'
            className='relative w-full drop-shadow-[0_9px_7px_#16101328] motion-safe:dark:filter-[brightness(.9)_drop-shadow(0_10px_11px_#0008)]'
          />
          <button
            aria-label={`${slide.title()} · ${m.about_album_next()}`}
            type='button'
            className={cn(
              'absolute cursor-grab touch-pan-y touch-pinch-zoom overflow-hidden rounded-[1.65%] bg-[#1e120d] motion-safe:dark:filter-[brightness(1.065)_saturate(1.06)]',
              'after:absolute after:inset-0 after:rounded-[inherit]',
              'after:bg-[linear-gradient(115deg,#fff3,transparent_38%,transparent_68%,#ffffff0b)]',
              'after:shadow-[inset_0_0_1.6cqw_.25cqw_#140e0c94,inset_0_0_.5cqw_#000b] active:cursor-grabbing',
            )}
            style={placement(size, projection.gate)}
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
                className='absolute inset-0 size-full object-cover'
              />
            )}
            <img
              ref={glassRef}
              data-slide=''
              fetchPriority='high'
              src={thumbnail ?? slide.src}
              alt={slide.alt()}
              className='absolute inset-0 size-full object-cover'
              draggable={false}
            />
          </button>
          <div
            style={placement(size, projection.counter)}
            className='absolute grid place-items-center font-mono text-[2.57cqw] leading-none font-emphasis -tracking-interface text-[#ff8746] [text-shadow:0_0_1cqw_#ff4500b3]'
            aria-hidden='true'
          >
            {slideCounter(index)}
          </div>
          <img
            src={devices.nl05.lever}
            alt=''
            ref={knobRef}
            draggable={false}
            style={{ transform: `translate(${dx * pull}%,${dy * pull}%)` }}
            className={cn(
              'pointer-events-none absolute inset-0 w-full drop-shadow-[.26cqw_.85cqw_.47cqw_#25130580] motion-safe:dark:filter-[brightness(.9)_drop-shadow(.26cqw_.85cqw_.47cqw_#0008)]',
              '[&:has(+button:hover)]:brightness-[1.07] [&:has(+button:hover)]:drop-shadow-[.27cqw_.85cqw_.45cqw_#2e120685]',
              !pull && 'motion-safe:[transition:transform_.22s_cubic-bezier(.15,1.2,.35,1),filter_.18s]',
            )}
          />
          <button
            type='button'
            aria-label={m.about_album_next()}
            title={m.about_album_next()}
            style={placement(size, projection.track)}
            className='absolute cursor-grab touch-none rounded-[1.6cqw] active:cursor-grabbing'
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
      <div className='col-start-1 row-start-3'>
        <fieldset
          ref={thumbsRef}
          aria-label={m.about_album_slides()}
          className='flex gap-[clamp(10px,1.15vw,18px)] max-[801px]:justify-center max-[801px]:gap-[4.1%]'
        >
          {slides.map((frame, i) => (
            <button
              type='button'
              key={frame.year}
              aria-label={`${String(i + 1).padStart(2, '0')} · ${frame.title()}`}
              aria-pressed={index === i}
              onKeyDown={(event) => {
                navigate(event, i)
              }}
              onClick={() => {
                changeSlide(i)
              }}
              className={cn(
                'relative w-[clamp(62px,6vw,86px)] rounded-md border border-[#2522212b] bg-linear-[130deg,#fcfbf5,#e1ded6]',
                'px-1.75 pt-1.75 shadow-[inset_0_1px_1px_white,0_1px_0_#a7a49c,0_3px_4px_#201c1521] hover:-translate-y-0.75',
                'active:translate-y-px aria-pressed:before:absolute aria-pressed:before:-inset-1.25',
                'aria-pressed:before:rounded-control aria-pressed:before:border-2 aria-pressed:before:border-orange',
                'motion-safe:transition-transform motion-safe:duration-180 motion-safe:ease-[ease] max-[801px]:w-[min(20%,78px)] max-[801px]:px-1.25 max-[801px]:pt-1.25',
              )}
            >
              <img
                src={frame.thumbnail}
                alt=''
                className='aspect-square w-full rounded-xs object-cover shadow-[0_-1px_1px_#070502]'
                draggable={false}
              />
              <span
                aria-hidden='true'
                className='flex items-center justify-between font-mono text-xs/4.5 font-emphasis text-[#565555] before:h-1.25 before:w-[30%] before:bg-[repeating-linear-gradient(110deg,#888_0_1px,transparent_1px_3px)]'
              >
                {String(i + 1).padStart(2, '0')}
              </span>
            </button>
          ))}
        </fieldset>
        <div aria-live='polite' aria-atomic='true' className='mt-[1.6rem] grid max-[801px]:mt-5'>
          {slides.map((frame, i) => (
            <div
              key={frame.year}
              aria-hidden={index !== i}
              className='col-start-1 row-start-1 flex flex-wrap content-start items-baseline gap-x-[.82em] gap-y-[.15em] text-[.965rem] aria-hidden:invisible max-[801px]:justify-center max-[801px]:text-center'
            >
              <strong className='font-[560]'>{frame.title()}</strong>
              <span className='font-mono text-[.81rem]/[1.7] text-muted-foreground max-[801px]:basis-full'>
                {m.common_hong_kong()} · {frame.year} · {m.about_album_art()}
              </span>
              <p className='max-w-[31em] basis-full text-[.98rem] leading-copy text-pretty text-copy'>
                {frame.caption()}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
