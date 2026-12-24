import { ExternalLink } from '@detent/ui/components/external-link'
import { Tooltip, TooltipContent, TooltipTrigger } from '@detent/ui/components/tooltip'
import { css, cx } from '@detent/ui/css'
import { createFileRoute, notFound, useHydrated, useRouterState } from '@tanstack/react-router'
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
const sourceLink = css({
  display: 'grid',
  flexShrink: '0',
  borderRadius: 'lg',
  boxSize: '[2.6rem]',
  color: 'muted-foreground',
  placeItems: 'center',
  _hover: { color: 'foreground', backgroundColor: 'muted' },
  _desktop: { '@media (width < 1101px)': { width: '8' } },
  _motionSafe: {
    '& svg': {
      transitionDuration: 'var(--surface-duration)',
      transitionProperty: 'translate, color',
      transitionTimingFunction: 'var(--motion-out)',
    },
    _hover: { '& svg': { translate: '[0.125rem -0.125rem]' } },
    '&:focus-visible svg': { translate: '[0.125rem -0.125rem]' },
  },
})

const text = css({
  minWidth: '0',
  color: 'foreground',
  '& small': {
    display: 'block',
    marginTop: '[.2rem]',
    color: 'muted-foreground',
    fontSize: '[.925rem]',
    letterSpacing: 'control',
    lineHeight: '[1.35]',
  },
  '& strong': {
    display: 'block',
    fontSize: '[1.075rem]',
    fontWeight: '[560]',
    letterSpacing: '[-.026em]',
    lineHeight: '[1.33]',
  },
  _desktop: { '@media (width < 1101px)': { '& small': { fontSize: '[.88rem]' }, '& strong': { fontSize: '[1rem]' } } },
  _mobile: { '& strong': { fontSize: '[1.02rem]' } },
})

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
      <div
        className={css({
          display: 'flex',
          gap: '4',
          alignItems: 'flex-end',
          justifyContent: 'space-between',
          marginBottom: 'var(--page-gap)',
          _mobile: { display: 'block', marginBottom: '4' },
        })}
      >
        <div>
          <h1
            className={css(deviceTitle, {
              _mobile: { '&:lang(pt)': { fontSize: '[clamp(2.25rem, 12.2vw, 4.35rem)]' } },
            })}
          >
            {m.nav_uses()}
          </h1>
          <p className={cx(infoIntro, css({ _mobile: { maxWidth: '[30em]' } }))}>{m.uses_intro()}</p>
        </div>
        <div
          className={css({
            display: 'flex',
            gap: '[.8rem]',
            alignItems: 'center',
            flexShrink: '0',
            _mobile: { flexDirection: 'row-reverse', justifyContent: 'flex-end', marginTop: '[1.3rem]' },
          })}
        >
          <Tooltip>
            <TooltipTrigger
              type='button'
              aria-label={m.dashboard_markers()}
              aria-pressed={markers}
              className={css({
                display: 'grid',
                flexShrink: '0',
                borderRadius: '[11px]',
                borderWidth: '1px',
                boxSize: '[2.8rem]',
                backgroundColor: 'popover',
                placeItems: 'center',
                _hover: { backgroundColor: 'muted' },
              })}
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
          <fieldset
            aria-label={m.uses_light()}
            className={css({
              display: 'flex',
              gap: '0.5',
              borderRadius: '[11px]',
              borderWidth: '1px',
              padding: '0.75',
              backgroundColor: 'muted',
            })}
          >
            {[false, true].map((value) => (
              <button
                key={String(value)}
                type='button'
                aria-pressed={night === value}
                onClick={() => {
                  setManual(value)
                }}
                className={css({
                  display: 'flex',
                  gap: '2',
                  alignItems: 'center',
                  borderRadius: 'lg',
                  paddingInline: '3.75',
                  paddingBlock: '2',
                  color: 'muted-foreground',
                  fontSize: '[.915rem]',
                  fontWeight: '[520]',
                  _hover: { color: 'foreground' },
                  _pressed: {
                    color: 'foreground',
                    backgroundColor: 'popover',
                    boxShadow: '[0 0 0 1px var(--rim), 0 1px 3px #0001]',
                  },
                  _motionSafe: {
                    transitionDuration: 'normal',
                    transitionProperty:
                      'color, background-color, border-color, outline-color, text-decoration-color, fill, stroke',
                    transitionTimingFunction: 'default',
                  },
                  _mobile: { paddingInline: '[.8rem]', paddingBlock: '[.43rem]' },
                  '&[aria-pressed=true] svg': { color: 'signal-ink' },
                })}
              >
                {value ? <MoonIcon aria-hidden='true' size={17} /> : <SunIcon aria-hidden='true' size={17} />}
                {value ? m.uses_night() : m.uses_day()}
              </button>
            ))}
          </fieldset>
        </div>
      </div>
      <section
        className={css({
          display: 'grid',
          gap: '[5%]',
          alignItems: 'flex-start',
          gridTemplateColumns: '62% minmax(0, 1fr)',
          paddingBottom: '[clamp(3.8rem, 6vw, 6rem)]',
          '@media (width < 1101px)': { gap: '[4.5%]', gridTemplateColumns: '57% minmax(0, 1fr)' },
          _mobile: { display: 'block', paddingBottom: '[2.6rem]' },
        })}
        aria-label={m.uses_setup()}
      >
        <fieldset
          ref={stageRef}
          id='nl06'
          aria-label={devices.nl06.code}
          className={cx(
            'group',
            css(infoStage, {
              containerType: 'inline-size',
              position: 'sticky',
              top: '[calc(var(--bar) + 1.8rem)]',
              width: '[106%]',
              marginLeft: '[-3%]',
              marginTop: '[1.4%]',
              userSelect: 'none',
              _before: { zIndex: '[calc(2 * -1)]', insetBlock: '[-1%]', content: '""' },
              _after: {
                zIndex: '[calc(1 * -1)]',
                inset: '[64% 6% 9% 10%]',
                position: 'absolute',
                transform: 'skewY(-10deg) skewX(18deg)',
                borderRadius: '[14%]',
                backgroundColor: 'desk.shadow',
                filter: '[blur(22px)]',
                content: '""',
                pointerEvents: 'none',
              },
              '@media (width < 1101px)': { marginTop: '[6%]' },
              _mobile: { position: 'relative', top: '0', marginBottom: '[1.45rem]', marginTop: '0' },
              '@media (height<=540px)': { position: 'relative', top: '0' },
            }),
          )}
        >
          <img
            src={devices.nl06.src}
            alt=''
            data-visible={!night}
            className={css(
              { width: 'full', filter: '[drop-shadow(0 8px 6px #0f06041a)]', pointerEvents: 'none' },
              manual !== undefined && {
                _motionSafe: {
                  transitionDuration: '[420ms]',
                  transitionProperty: 'opacity',
                  transitionTimingFunction: '[ease]',
                },
              },
              night && { opacity: 0 },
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
            className={css(
              {
                inset: '0',
                position: 'absolute',
                width: 'full',
                filter: '[drop-shadow(0 8px 6px #0f06041a)]',
                pointerEvents: 'none',
              },
              manual !== undefined && {
                _motionSafe: {
                  transitionDuration: '[420ms]',
                  transitionProperty: 'opacity',
                  transitionTimingFunction: '[ease]',
                },
              },
              !night && { opacity: 0 },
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
                className={css({ inset: '0', position: 'absolute' })}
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
                className={css({
                  display: 'grid',
                  position: 'absolute',
                  translate: '[-50% -50%]',
                  borderRadius: 'full',
                  boxSize: '9',
                  placeItems: 'center',
                  '&:focus-visible *': { opacity: 1 },
                  _mobile: { boxSize: '[clamp(26px, 8.5vw, 36px)]' },
                })}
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
                  className={css(
                    {
                      borderColor: 'white',
                      borderRadius: 'full',
                      borderWidth: '2.5px',
                      boxSize: '3.25',
                      backgroundColor: 'var(--orange)',
                      boxShadow: '[0 1px 5px #0007, 0 0 0 5px #ffffff30]',
                      pointerEvents: 'none',
                      _motionSafe: {
                        transitionDuration: '[180ms]',
                        transitionProperty: 'scale, box-shadow',
                        transitionTimingFunction: '[ease]',
                      },
                      _mobile: { borderWidth: '2px', boxSize: '2.75' },
                    },
                    active !== item.id && { _mobile: { boxShadow: '[0 1px 3px #0006, 0 0 0 3px #ffffff30]' } },
                    active === item.id
                      ? {
                          scale: '[1.28]',
                          boxShadow: '[0 0 0 4px #ff531f66, 0 0 0 9px #ff5e243b, 0 1px 6px #0006]',
                        }
                      : !markers && { opacity: 0, _groupHover: { opacity: 1 } },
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
                className={css({
                  position: 'absolute',
                  translate: '[0 calc(calc(100% + 1.55rem) * -1)]',
                  borderRadius: '[7px]',
                  paddingInline: '[.74rem]',
                  paddingBlock: '[.43rem]',
                  color: 'white',
                  fontSize: '[.9rem]',
                  fontWeight: '[510]',
                  letterSpacing: '[-.01em]',
                  backgroundColor: 'desk.tooltip',
                  boxShadow: '[0 4px 14px #0002]',
                  pointerEvents: 'none',
                  whiteSpace: 'nowrap',
                  _motionSafe: {
                    transitionDuration: 'var(--small)',
                    transitionProperty: 'margin-top, opacity',
                    transitionTimingFunction: 'var(--motion-out)',
                  },
                  '@media (width < 561px)': { fontSize: '[.83rem]' },
                  '@starting-style': { _motionSafe: { marginTop: '0.75', opacity: 0 } },
                })}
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
              className={css(
                {
                  display: 'flex',
                  position: 'relative',
                  gap: '2',
                  alignItems: 'center',
                  scrollMarginBlock: '[1.1rem]',
                  isolation: 'isolate',
                  '&:not(:first-child)': { borderTopWidth: '1px' },
                  _desktop: { '@media (width < 1101px)': { gap: '0' } },
                  _before: {
                    zIndex: '[calc(1 * -1)]',
                    insetInline: '[-.86rem]',
                    insetBlock: '1',
                    position: 'absolute',
                    borderRadius: '[10px]',
                    content: '""',
                  },
                  _motionSafe: {
                    _before: {
                      transitionDuration: '[140ms]',
                      transitionProperty:
                        'color, background-color, border-color, outline-color, text-decoration-color, fill, stroke',
                      transitionTimingFunction: 'default',
                      content: '""',
                    },
                  },
                },
                active === item.id && {
                  _before: { backgroundColor: 'signal/7', content: '""' },
                },
              )}
            >
              <button
                type='button'
                className={css({
                  display: 'flex',
                  flex: '1',
                  gap: '4',
                  alignItems: 'center',
                  minHeight: '[clamp(4.1rem, 5.67vw, 4.86rem)]',
                  paddingBlock: '[.72rem]',
                  textAlign: 'left',
                  _mobile: { minHeight: '[4.65rem]' },
                  _desktop: { '@media (width < 1101px)': { gap: '3' } },
                })}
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
        <section
          className={cx(infoSection, css({ paddingBlock: '[clamp(2.6rem, 4vw, 4.4rem)]' }))}
          key={group.id}
          id={group.id}
        >
          <h2 className={infoHeading}>{group.title}</h2>
          <ul
            className={css(
              {
                display: 'grid',
                columnGap: '[4%]',
                gridTemplateColumns: 'repeat(2, minmax(0, 1fr))',
                marginTop: '[1.85rem]',
                _mobile: { marginTop: '[1.1rem]' },
                '@media (width < 561px)': {
                  gridTemplateColumns: 'repeat(1, minmax(0, 1fr))',
                  '& > li + li': { borderTopWidth: '1px' },
                },
              },
              group.key === 'hardware'
                ? { '& > li:nth-child(n+3)': { borderTopWidth: '1px' } }
                : {
                    _desktop: {
                      gridTemplateColumns: 'repeat(3, minmax(0, 1fr))',
                      '& > li:nth-child(n+4)': { borderTopWidth: '1px' },
                    },
                    _mobile: { '& > li:nth-child(n+3)': { borderTopWidth: '1px' } },
                  },
            )}
          >
            {gear
              .filter((item) => item.group === group.key)
              .map((item) => (
                <li
                  id={item.id}
                  key={item.id}
                  className={css({
                    scrollMarginBlock: '[1.1rem]',
                    _target: {
                      borderRadius: '[10px]',
                      backgroundColor: 'signal/8',
                    },
                  })}
                >
                  <ExternalLink
                    className={css({
                      display: 'flex',
                      gap: '[1.12rem]',
                      alignItems: 'center',
                      height: 'full',
                      paddingBlock: '[1.14rem]',
                      _mobile: { gap: '[.82rem]' },
                      '@media (width < 561px)': { gap: '4', paddingBlock: '[.94rem]' },
                      _hover: {
                        '& strong': {
                          textDecorationColor: 'var(--orange)',
                          textUnderlineOffset: '.25em',
                          textDecorationLine: 'underline',
                        },
                      },
                    })}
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
