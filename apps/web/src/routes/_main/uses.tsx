import { ExternalLink } from '@detent/ui/components/external-link'
import { Tooltip, TooltipContent, TooltipTrigger } from '@detent/ui/components/tooltip'
import { createFileRoute, notFound, useHydrated, useRouterState } from '@tanstack/react-router'
import { cn } from 'cn'
import { CpuIcon, EyeIcon, EyeOffIcon, LinkIcon, MoonIcon, SunIcon } from 'lucide-react'
import { use, useRef, useState } from 'react'

import { SiteControlsContext } from '@/components/main-layout'
import { getEquipment } from '@/features/pages/equipment'
import { EquipmentIcon } from '@/features/pages/equipment-icon'
import { deviceTitle, infoHeading, infoIntro, infoPage, infoSection, infoStage } from '@/features/pages/info-layout'
import projection from '@/features/pages/nl06.json'
import { getPage } from '@/features/pages/pages.functions'
import { useDeviceChoice } from '@/features/pages/use-device-choice'
import { useDeviceEntry } from '@/features/pages/use-device-entry'
import { devices } from '@/lib/devices'
import { createJsonLdWebPage } from '@/lib/json-ld'
import { createSeoHead } from '@/lib/seo'
import { m } from '@/paraglide/messages'
import { getLocale } from '@/paraglide/runtime'

export const Route = createFileRoute('/_main/uses')({
  loader: async () => {
    const locale = getLocale()
    const page = await getPage({ data: { slug: 'uses', locale } })

    if (!page) throw notFound()

    return { page, locale }
  },
  head: ({ loaderData }) => {
    if (!loaderData) return {}

    const { page, locale } = loaderData
    const pathname = '/uses'

    return createSeoHead({
      title: page.title,
      description: page.description,
      pathname,
      locale,
      jsonLd: createJsonLdWebPage({
        title: page.title,
        description: page.description,
        pathname,
        locale,
      }),
    })
  },
  component: RouteComponent,
})

const [width = 1, height = 1] = projection.size
const deviceMap = new Map<string, (typeof projection.devices)[keyof typeof projection.devices]>(
  Object.entries(projection.devices).map(([key, item]) => [`gear-${key}`, item] as const),
)
const markerPreference = 'nl.uses.markers'
const sourceLink = cn(
  'grid size-[2.6rem] shrink-0 place-items-center rounded-lg text-muted-foreground hover:bg-muted hover:text-foreground min-[801px]:max-[1101px]:w-8',
  'motion-safe:[&_svg]:transition-[translate,color] motion-safe:[&_svg]:duration-(--surface-duration) motion-safe:[&_svg]:ease-(--motion-out)',
  'motion-safe:hover:[&_svg]:translate-x-0.5 motion-safe:hover:[&_svg]:-translate-y-0.5 motion-safe:focus-visible:[&_svg]:translate-x-0.5 motion-safe:focus-visible:[&_svg]:-translate-y-0.5',
)

const text = cn(
  'min-w-0 text-foreground [&_strong]:block [&_strong]:text-[1.075rem]/[1.33] [&_strong]:font-[560] [&_strong]:tracking-[-.026em]',
  '[&_small]:mt-[.2rem] [&_small]:block [&_small]:text-[.925rem]/[1.35] [&_small]:tracking-[-.012em] [&_small]:text-muted-foreground',
  'min-[801px]:max-[1101px]:[&_small]:text-[.88rem] max-[801px]:[&_strong]:text-[1.02rem] min-[801px]:max-[1101px]:[&_strong]:text-[1rem]',
)

function RouteComponent() {
  const gear = getEquipment()
  const desk = gear.filter((item) => item.group === 'setup')
  const hash = useRouterState({ select: (state) => state.location.hash })
  const navigate = Route.useNavigate()
  const stageRef = useRef<HTMLFieldSetElement>(null)
  useDeviceEntry(stageRef, 'desk')

  const [manual, setManual] = useDeviceChoice<boolean | undefined>('desk', undefined, [true, false])
  const hydrated = useHydrated()
  const dark = use(SiteControlsContext)?.dark ?? false
  const [savedMarkers, setSavedMarkers] = useState(() => {
    if (import.meta.env.SSR) return true
    try {
      return localStorage.getItem(markerPreference) !== 'off'
    } catch {
      return true
    }
  })
  const markers = !hydrated || savedMarkers

  const [hover, setHover] = useState<string>()
  const selected = hydrated && deviceMap.has(hash) ? hash : undefined
  const active = hover ?? selected
  const night = manual ?? (hydrated && dark)
  const groups = [
    { key: 'hardware', id: 'pc-build', title: m.uses_build() },
    { key: 'coding', id: 'development', title: m.uses_dev() },
    { key: 'software', id: 'software', title: m.uses_apps() },
  ]

  function select(id: string, fromDesk: boolean) {
    const next = id === selected ? '' : id
    setHover(undefined)
    void navigate({ hash: next, replace: true, resetScroll: false, hashScrollIntoView: false })

    if (!next) return

    const target = fromDesk ? document.querySelector(`#${id}`) : stageRef.current
    if (!target) return

    const { top, bottom } = target.getBoundingClientRect()
    if (top >= (document.querySelector('header')?.offsetHeight ?? 0) && bottom <= globalThis.innerHeight) return

    target.scrollIntoView({
      block: 'nearest',
      behavior: globalThis.matchMedia('(prefers-reduced-motion:reduce)').matches ? 'instant' : 'smooth',
    })
  }

  function preview(event: React.PointerEvent, id: string) {
    if (event.pointerType === 'mouse' && (event.movementX || event.movementY)) setHover(id)
  }

  return (
    <div className={infoPage}>
      <div className='mb-(--page-gap) flex items-end justify-between gap-4 max-[801px]:mb-4 max-[801px]:block'>
        <div>
          <h1 className={cn(deviceTitle, 'max-[801px]:[&:lang(pt)]:text-[clamp(2.25rem,12.2vw,4.35rem)]')}>
            {m.nav_uses()}
          </h1>
          <p className={cn(infoIntro, 'max-[801px]:max-w-[30em]')}>{m.uses_intro()}</p>
        </div>
        <div className='flex shrink-0 items-center gap-[.8rem] max-[801px]:mt-[1.3rem] max-[801px]:flex-row-reverse max-[801px]:justify-end'>
          <Tooltip>
            <TooltipTrigger
              type='button'
              aria-label={m.dashboard_markers()}
              aria-pressed={markers}
              className='grid size-[2.8rem] shrink-0 place-items-center rounded-[11px] border bg-popover hover:bg-muted'
              onClick={() => {
                if (markers && selected) select('', false)
                setSavedMarkers(!markers)
                try {
                  localStorage.setItem(markerPreference, markers ? 'off' : 'on')
                } catch {
                  // The desk can still be used without persisting the preference.
                }
              }}
            >
              {markers ? <EyeIcon aria-hidden='true' size={19} /> : <EyeOffIcon aria-hidden='true' size={19} />}
            </TooltipTrigger>
            <TooltipContent side='bottom'>{m.dashboard_markers()}</TooltipContent>
          </Tooltip>
          <fieldset aria-label={m.uses_light()} className='flex gap-0.5 rounded-[11px] border bg-muted p-0.75'>
            {[false, true].map((value) => (
              <button
                key={String(value)}
                type='button'
                aria-pressed={night === value}
                onClick={() => {
                  setManual(value)
                }}
                className={cn(
                  'flex items-center gap-2 rounded-lg px-3.75 py-2 text-[.915rem] font-[520] text-muted-foreground',
                  'hover:text-foreground aria-pressed:bg-popover aria-pressed:text-foreground aria-pressed:shadow-[0_0_0_1px_var(--rim),0_1px_3px_#0001] motion-safe:transition-colors',
                  'max-[801px]:px-[.8rem] max-[801px]:py-[.43rem] aria-pressed:[&_svg]:text-signal-ink',
                )}
              >
                {value ? <MoonIcon aria-hidden='true' size={17} /> : <SunIcon aria-hidden='true' size={17} />}
                {value ? m.uses_night() : m.uses_day()}
              </button>
            ))}
          </fieldset>
        </div>
      </div>
      <section
        className='grid grid-cols-[62%_minmax(0,1fr)] items-start gap-[5%] pb-[clamp(3.8rem,6vw,6rem)] max-[1101px]:grid-cols-[57%_minmax(0,1fr)] max-[1101px]:gap-[4.5%] max-[801px]:block max-[801px]:pb-[2.6rem]'
        aria-label={m.uses_setup()}
      >
        <fieldset
          ref={stageRef}
          id='nl06'
          aria-label={devices.nl06.code}
          className={cn(
            infoStage,
            'group @container sticky! top-[calc(var(--bar)+1.8rem)] mt-[1.4%] ml-[-3%] w-[106%] select-none before:inset-y-[-1%] before:-z-2 after:pointer-events-none after:absolute after:inset-[64%_6%_9%_10%] after:-z-1 after:transform-[skewY(-10deg)_skewX(18deg)] after:rounded-[14%] after:bg-[#1b15144d] after:blur-[22px] max-[1101px]:mt-[6%] max-[801px]:relative! max-[801px]:top-0 max-[801px]:mt-0 max-[801px]:mb-[1.45rem] [@media(height<=540px)]:relative! [@media(height<=540px)]:top-0',
          )}
        >
          <img
            src={devices.nl06.src}
            alt=''
            data-visible={!night}
            className={cn(
              'pointer-events-none w-full drop-shadow-[0_8px_6px_#0f06041a]',
              manual !== undefined && 'motion-safe:transition-opacity motion-safe:duration-420 motion-safe:ease-[ease]',
              night && 'opacity-0',
            )}
            width={width}
            height={height}
            draggable={false}
            fetchPriority='high'
          />
          <img
            src={devices.nl06.dark}
            data-visible={night}
            alt=''
            className={cn(
              'pointer-events-none absolute inset-0 w-full drop-shadow-[0_8px_6px_#0f06041a]',
              manual !== undefined && 'motion-safe:transition-opacity motion-safe:duration-420 motion-safe:ease-[ease]',
              !night && 'opacity-0',
            )}
            width={width}
            height={height}
            draggable={false}
          />
          {desk.map((item) => {
            const device = deviceMap.get(item.id)
            if (!device) return null
            const shape = device.shape.map(([x = 0, y = 0]) => `${(x * 100) / width}% ${(y * 100) / height}%`).join(',')

            return (
              <button
                type='button'
                aria-hidden='true'
                tabIndex={-1}
                key={item.id}
                style={{ clipPath: `polygon(${shape})` }}
                className='absolute inset-0'
                onKeyDown={(event) => {
                  if (event.key === 'Escape') select('', false)
                }}
                onPointerMove={(event) => {
                  preview(event, item.id)
                }}
                onPointerLeave={() => {
                  setHover(undefined)
                }}
                onClick={() => {
                  select(item.id, true)
                }}
              />
            )
          })}
          {desk.map((item, index) => {
            const device = deviceMap.get(item.id)
            if (!device) return null

            const [x = 0, y = 0] = device.pin
            const left = `${(x * 100) / width}%`
            const top = `${(y * 100) / height}%`
            return (
              <button
                key={item.id}
                data-pin={item.id}
                type='button'
                className='absolute grid size-9 -translate-1/2 place-items-center rounded-full focus-visible:**:opacity-100 max-[801px]:size-[clamp(26px,8.5vw,36px)]'
                style={{ left, top }}
                aria-label={item.name}
                aria-pressed={item.id === selected}
                onKeyDown={(event) => {
                  if (event.key === 'Escape') select('', false)
                  if (event.altKey || event.ctrlKey || event.metaKey) return

                  const step: Record<string, number> = { ArrowLeft: -1, ArrowUp: -1, ArrowRight: 1, ArrowDown: 1 }
                  const delta = step[event.key]
                  if (!delta) return
                  event.preventDefault()

                  const pins = stageRef.current?.querySelectorAll<HTMLButtonElement>('[data-pin]')
                  if (pins && pins.length > 0) pins[(index + delta + pins.length) % pins.length]?.focus()
                }}
                onClick={() => {
                  select(item.id, true)
                }}
                onPointerMove={(event) => {
                  preview(event, item.id)
                }}
                onPointerLeave={() => {
                  setHover(undefined)
                }}
                onBlur={() => {
                  setHover(undefined)
                }}
                onFocus={(event) => {
                  if (event.target.matches(':focus-visible')) setHover(item.id)
                }}
              >
                <span
                  className={cn(
                    'pointer-events-none size-3.25 rounded-full border-[2.5px] border-white bg-(--orange) shadow-[0_1px_5px_#0007,0_0_0_5px_#ffffff30] motion-safe:transition-[scale,box-shadow] motion-safe:duration-180 motion-safe:ease-[ease] max-[801px]:size-2.75 max-[801px]:border-2',
                    active !== item.id && 'max-[801px]:shadow-[0_1px_3px_#0006,0_0_0_3px_#ffffff30]',
                    active === item.id
                      ? 'scale-[1.28] shadow-[0_0_0_4px_#ff531f66,0_0_0_9px_#ff5e243b,0_1px_6px_#0006]'
                      : !markers && 'opacity-0 group-hover:opacity-100',
                  )}
                />
              </button>
            )
          })}
          {desk.map((item) => {
            const device = deviceMap.get(item.id)
            if (!device || active !== item.id) return null

            const [x = 0, y = 0] = device.pin
            const left = (x * 100) / width

            return (
              <span
                key={item.id}
                aria-hidden='true'
                style={{
                  left: `${left}%`,
                  top: `${(y * 100) / height}%`,
                  transform: `translateX(clamp(-${left}cqw,-50%,calc(${100 - left}cqw - 100%)))`,
                }}
                className='pointer-events-none absolute -translate-y-[calc(100%+1.55rem)] rounded-[7px] bg-[#191919] px-[.74rem] py-[.43rem] text-[.9rem] font-[510] tracking-[-.01em] whitespace-nowrap text-white shadow-[0_4px_14px_#0002] motion-safe:transition-[margin-top,opacity] motion-safe:duration-(--small) motion-safe:ease-(--motion-out) max-[561px]:text-[.83rem] starting:motion-safe:mt-0.75 starting:motion-safe:opacity-0'
              >
                {item.name}
              </span>
            )
          })}
        </fieldset>
        <ul>
          {desk.map((item) => (
            <li
              key={item.id}
              id={item.id}
              className={cn(
                'relative isolate flex scroll-my-[1.1rem] items-center gap-2 not-first:border-t min-[801px]:max-[1101px]:gap-0',
                'before:absolute before:inset-x-[-.86rem] before:inset-y-1 before:-z-1 before:rounded-[10px] motion-safe:before:transition-colors motion-safe:before:duration-140',
                active === item.id && 'before:bg-[#ff561c]/7',
              )}
            >
              <button
                type='button'
                className='flex min-h-[clamp(4.1rem,5.67vw,4.86rem)] flex-1 items-center gap-4 py-[.72rem] text-left max-[801px]:min-h-[4.65rem] min-[801px]:max-[1101px]:gap-3'
                aria-pressed={selected === item.id}
                onPointerMove={(event) => {
                  preview(event, item.id)
                }}
                onPointerLeave={() => {
                  setHover(undefined)
                }}
                onBlur={() => {
                  setHover(undefined)
                }}
                onFocus={(event) => {
                  if (event.target.matches(':focus-visible')) setHover(item.id)
                }}
                onKeyDown={(event) => {
                  if (event.key === 'Escape') select('', false)
                }}
                onClick={() => {
                  select(item.id, false)
                }}
              >
                <EquipmentIcon src={item.image} />
                <span className={text}>
                  <strong>{item.name}</strong>
                  <small>{item.description}</small>
                </span>
              </button>
              {item.url.startsWith('#') ? (
                <a href={item.url} aria-label={m.uses_build()} className={sourceLink}>
                  <CpuIcon aria-hidden='true' size={18} />
                </a>
              ) : (
                <ExternalLink
                  href={item.url}
                  aria-label={`${item.name} · ${new URL(item.url).hostname}`}
                  className={sourceLink}
                >
                  <LinkIcon aria-hidden='true' size={18} />
                </ExternalLink>
              )}
            </li>
          ))}
        </ul>
      </section>
      {groups.map((group) => (
        <section className={cn(infoSection, 'py-[clamp(2.6rem,4vw,4.4rem)]')} key={group.id} id={group.id}>
          <h2 className={infoHeading}>{group.title}</h2>
          <ul
            className={cn(
              'mt-[1.85rem] grid grid-cols-2 gap-x-[4%] max-[801px]:mt-[1.1rem] max-[561px]:grid-cols-1 max-[561px]:[&>li+li]:border-t',
              group.key === 'hardware'
                ? '[&>li:nth-child(n+3)]:border-t'
                : 'min-[801px]:grid-cols-3 max-[801px]:[&>li:nth-child(n+3)]:border-t min-[801px]:[&>li:nth-child(n+4)]:border-t',
            )}
          >
            {gear
              .filter((item) => item.group === group.key)
              .map((item) => (
                <li
                  id={item.id}
                  key={item.id}
                  className='scroll-my-[1.1rem] target:rounded-[10px] target:bg-[#ff561c]/8'
                >
                  <ExternalLink
                    className='flex h-full items-center gap-[1.12rem] py-[1.14rem] max-[801px]:gap-[.82rem] max-[561px]:gap-4 max-[561px]:py-[.94rem] hover:[&_strong]:underline hover:[&_strong]:decoration-(--orange) hover:[&_strong]:underline-offset-[.25em]'
                    href={item.url}
                  >
                    <EquipmentIcon src={item.image} />
                    <span className={text}>
                      <strong>{item.name}</strong>
                      <small>{item.description}</small>
                    </span>
                  </ExternalLink>
                </li>
              ))}
          </ul>
        </section>
      ))}
    </div>
  )
}
