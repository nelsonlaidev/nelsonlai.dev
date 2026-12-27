import { SiGithub } from '@icons-pack/react-simple-icons'
import { authClient } from '@nelsonlaidev/auth/client'
import { cn } from '@nelsonlaidev/ui/cn'
import { initialPanel, PanelArtwork } from '@nelsonlaidev/ui/components/control-panel'
import { ExternalLink } from '@nelsonlaidev/ui/components/external-link'
import { createFileRoute, Link, useHydrated } from '@tanstack/react-router'
import {
  ArrowUpRightIcon,
  BookOpenIcon,
  CalendarIcon,
  ChartColumnIcon,
  ClockIcon,
  CopyIcon,
  FocusIcon,
  GlobeIcon,
  HeartIcon,
  LayersIcon,
  MailIcon,
  MessageSquareIcon,
  MoonIcon,
  MusicIcon,
  SearchIcon,
  SunIcon,
  Volume2Icon,
} from 'lucide-react'
import { use, useEffect, useRef, useState } from 'react'
import * as z from 'zod'

import { actionStyle, primaryActionStyle } from '@/components/action-styles'
import { copyText } from '@/components/clipboard'
import { SiteControlsContext } from '@/components/main-layout'
import { NavigationArt } from '@/components/navigation-art'
import { signInDialogHandle } from '@/features/auth/sign-in-dialog'
import { infoHeading } from '@/features/pages/info-layout'
import { useLocaleHandoff } from '@/features/posts/use-locale-handoff'
import { pageWidth } from '@/features/projects/catalog'
import { devices, instruments } from '@/lib/devices'
import { createJsonLdWebPage } from '@/lib/json-ld'
import { HEADER_LINKS } from '@/lib/navigation'
import { createSeoHead } from '@/lib/seo'
import { m } from '@/paraglide/messages'
import { getLocale, localizeHref } from '@/paraglide/runtime'

import specimen from '../-components/specimen.json'
import { DesignComponents } from './-components'
import { componentRow, segment, useDesignNavigation, useDesignTokens } from './-design'

export const Route = createFileRoute('/_main/design/')({
  head: () => {
    const page = {
      title: m.nav_design(),
      description: m.design_intro(),
      pathname: '/design',
      locale: getLocale(),
    } as const
    return createSeoHead({ ...page, jsonLd: createJsonLdWebPage(page) })
  },
  component: DesignPage,
})

const panelSettings = z.object({
  variant: z.literal([0, 1, 2, 3, 4, 5]),
  size: z.literal([0, 1, 2, 3]),
  icon: z.boolean(),
})

const sections = ['color', 'type', 'components', 'motion', 'devices']
const palette = {
  orange: 'orange',
  ink: 'foreground',
  text: 'copy',
  muted: 'muted-foreground',
  line: 'border',
  wash: 'muted',
  bg: 'background',
}
const timing = ['tap', 'small', 'surface', 'travel', 'lighting']
const units = ['radius', 'control-height', 'page-gap', 'page-inset']

// Keep the public CSS export independent of the internal variable names.
const designTokens = {
  ...palette,
  white: 'panel',
  card: 'card',
  edge: 'edge',
  focus: 'ring',
  'accent-ink': 'signal-ink',
  radius: 'radius',
  'control-height': 'control-height',
  'page-inset': 'page-inset-base',
  'page-title': 'page-title',
  'page-gap': 'page-gap-base',
  'studio-title': 'studio-title',
  tap: 'tap',
  small: 'small',
  surface: 'surface-duration',
  travel: 'travel',
  lighting: 'lighting',
  'ease-out': 'motion-out',
  'ease-travel': 'motion-travel',
  return: 'motion-return',
}
const icons = {
  search: SearchIcon,
  globe: GlobeIcon,
  sun: SunIcon,
  moon: MoonIcon,
  clock: ClockIcon,
  book: BookOpenIcon,
  layers: LayersIcon,
  calendar: CalendarIcon,
  message: MessageSquareIcon,
  music: MusicIcon,
  volume: Volume2Icon,
  heart: HeartIcon,
  focus: FocusIcon,
  copy: CopyIcon,
  github: SiGithub,
  mail: MailIcon,
}
const navigationDevices = HEADER_LINKS.filter((link) => link.art !== 'projects').toSorted((a, b) =>
  a.art.localeCompare(b.art),
)
const heading =
  'mb-[1.8rem] flex flex-wrap items-center justify-between gap-4 max-[761px]:gap-[.6rem] max-[761px]:mb-[1.35rem]'
const deviceStyle = cn(
  '@container grid aspect-[1.52] place-items-center overflow-hidden rounded-panel border bg-[radial-gradient(ellipse_at_40%_0%,var(--background),var(--card))] max-[761px]:aspect-[1.28]',
  'motion-safe:*:transition-transform motion-safe:*:duration-(--surface-duration) motion-safe:*:ease-(--motion-out) motion-safe:group-hover:*:-translate-y-1',
)
const caption =
  'flex flex-wrap items-center gap-[.6rem] pt-4 font-[530] [&_code]:whitespace-nowrap [&_svg]:ml-auto [&_svg]:w-4.25 [&_svg]:h-[1.2rem] [&_svg]:text-muted-foreground max-[761px]:text-detail max-[761px]:gap-[.2rem] max-[761px]:[&_code]:w-full'
const actions = 'flex flex-wrap items-center gap-[.82rem] max-[921px]:gap-2.5'

function DesignPage() {
  const controls = use(SiteControlsContext)
  const { data: session } = authClient.useSession()
  const isAdmin = session?.user.role === 'admin'
  const [size, setSize] = useState<number>()
  const [mono, setMono] = useState(false)
  const metricsRef = useRef<HTMLDivElement>(null)
  const hydrated = useHydrated()
  const [panel, setPanel] = useState(initialPanel)
  const initial = useLocaleHandoff('nl.components.locale', panelSettings, () => ({
    variant: panel.variant,
    size: panel.size,
    icon: panel.icon,
  }))
  const pathsRef = useRef<HTMLDivElement>(null)
  const dark = controls?.dark ?? false
  const { pageRef, values } = useDesignTokens(designTokens, dark)
  const { navRef, active } = useDesignNavigation(sections, 42)
  const [width = 1, height = 1] = specimen.size
  const labels = [m.design_color(), m.design_type(), m.design_components(), m.design_motion(), m.design_devices()]
  const swatches = [
    m.design_signal(),
    m.design_ink(),
    m.design_text(),
    m.design_muted(),
    m.design_line(),
    m.design_surface(),
    m.design_paper(),
  ]

  useEffect(() => {
    function measure() {
      pathsRef.current?.querySelectorAll('i').forEach((dot) => {
        for (const motion of dot.getAnimations()) motion.cancel()
      })
      metricsRef.current?.querySelectorAll('b').forEach((bar) => {
        if (bar.parentElement) bar.parentElement.dataset.px = `${Math.round(bar.getBoundingClientRect().width)} px`
      })
    }

    const frame = requestAnimationFrame(() => {
      setSize(globalThis.innerWidth < 620 ? 36 : 64)
      measure()
    })

    globalThis.addEventListener('resize', measure)
    return () => {
      cancelAnimationFrame(frame)
      globalThis.removeEventListener('resize', measure)
    }
  }, [])

  const tokens = (
    <button
      disabled={Object.keys(values).length === 0}
      type='button'
      className={primaryActionStyle}
      onClick={() => {
        void copyText(
          `:root {\n${Object.entries(values)
            .map(([key, value]) => `  --${key}: ${value};`)
            .join('\n')}\n}`,
          m.design_copied(),
        )
      }}
    >
      <CopyIcon aria-hidden='true' />
      {m.design_tokens()}
    </button>
  )

  const consolePreview = (
    <>
      <div className={deviceStyle} aria-hidden='true'>
        <div className='relative w-[84%]'>
          <img className='block w-full' loading='lazy' src={devices.nl09.src} alt='' />
          <svg
            viewBox='0 0 300 80'
            strokeWidth={1.7}
            strokeLinecap='round'
            strokeLinejoin='round'
            className='absolute top-[12%] left-[5%] h-[76%] w-[66%] fill-none stroke-none'
          >
            <path d='M0 59H300M0 35H300M0 11H300' stroke='#37373a' />
            <path
              d='M0 57 20 29 40 48 60 28 80 33 100 16 120 56 140 40 160 49 180 23 200 32 220 14 240 34 260 21 280 8 300 16'
              stroke='#ff6726'
              strokeWidth={2}
            />
          </svg>
          <i className='absolute top-[33%] left-[86%] h-[9%] w-[.5%] rotate-[-24deg] rounded-xs bg-orange' />
        </div>
      </div>
      <p className={caption}>
        <code>{devices.nl09.code}</code>
        {devices.nl09.label()}
        <ArrowUpRightIcon aria-hidden='true' className={cn(!isAdmin && 'invisible')} />
      </p>
    </>
  )

  return (
    <div
      ref={pageRef}
      className={cn(
        pageWidth,
        'pb-24 [--rail:70px] max-[761px]:pb-8 max-[761px]:[--rail:56px] short-screen:[--rail:48px]',
        '[--page-title:clamp(3.6rem,6.2vw,5.6rem)] [--studio-title:clamp(3rem,5.25vw,4.9rem)]',
        '[&>section]:relative [&>section]:scroll-mt-(--rail) [&>section]:py-[clamp(2.5rem,4.45vw,4.5rem)] [&>section]:outline-none short-screen:[&>section]:py-[1.8rem] [&>section+section]:border-t',
        '[&>section+section]:before:absolute [&>section+section]:before:-top-1.5 [&>section+section]:before:left-0 [&>section+section]:before:h-2.75 [&>section+section]:before:w-px [&>section+section]:before:bg-muted-foreground',
        '[&_code]:font-mono [&_code]:text-[.875rem]/compact [&_code]:font-normal [&_code]:tracking-[-.035em] [&_code]:text-muted-foreground',
      )}
    >
      <div className='grid grid-cols-[minmax(0,57fr)_minmax(0,43fr)] items-center gap-[2%] pt-[clamp(2rem,4vw,4rem)] pb-[clamp(3rem,5.2vw,5rem)] max-[761px]:grid-cols-1 max-[761px]:gap-[1.65rem] max-[761px]:pt-(--page-inset) max-[761px]:pb-8 short-screen:pt-[1.45rem] short-screen:pb-[1.85rem]'>
        <div>
          <h1 className='ml-[-0.056em] text-[clamp(3rem,5.65vw,5.22rem)] leading-display font-heading tracking-display text-balance wrap-anywhere max-[761px]:text-[clamp(2.45rem,10.6vw,3.65rem)]'>
            {m.nav_design()}
            <span className='ml-[.063em] inline-block size-[.117em] rounded-[20%] bg-orange' />
          </h1>
          <p className='mt-[1.2rem] mb-8 max-w-[24em] text-[clamp(1.05rem,1.42vw,1.25rem)] text-pretty text-copy max-[761px]:mt-4 max-[761px]:mb-[1.45rem]'>
            {m.design_intro()}
          </p>
          <div
            className={cn(
              actions,
              'max-[441px]:*:min-h-11 max-[376px]:gap-1.5 max-[376px]:*:px-[.64rem] max-[376px]:*:text-[.82rem] max-[441px]:[:lang(es),:lang(pt),:lang(ja)]:grid max-[441px]:[:lang(es),:lang(pt),:lang(ja)]:grid-cols-1 max-[441px]:[:lang(es),:lang(pt),:lang(ja)]:gap-[.55rem]',
            )}
          >
            {tokens}
            <Link className={actionStyle} to='/brand'>
              {m.common_assets()}
              <ArrowUpRightIcon aria-hidden='true' />
            </Link>
          </div>
        </div>
        <div className='relative isolate mr-[1.5%] max-[761px]:mx-auto max-[761px]:w-[min(86%,345px)]'>
          <img
            className='block h-auto w-full filter-[drop-shadow(1px_10px_6px_#19191c22)_drop-shadow(2px_24px_18px_#18181a24)] dark:filter-[brightness(.87)_drop-shadow(2px_24px_18px_#000a)]'
            fetchPriority='high'
            alt=''
            src='/images/devices/specimen.webp'
            width={width}
            height={height}
          />
          {specimen.centres.map(([x = 0, y = 0], i) => {
            const label = [m.common_assets(), m.design_type(), m.nav_theme()][i]
            const key = {
              title: label,
              'aria-label': label,
              style: { left: `${(100 * x) / width}%`, top: `${(100 * y) / height}%` },
              className:
                'absolute h-[31%] w-[24%] -translate-1/2 rotate-[-16.8deg] skew-x-[4deg] rounded-[15%] hover:bg-[#ffffff15] active:bg-[#0002] motion-safe:transition-colors motion-safe:duration-(--small)',
            }
            if (i === 0)
              return (
                <Link key={x} to='/brand' {...key}>
                  <span className='sr-only'>{label}</span>
                </Link>
              )
            if (i === 1)
              return (
                <a key={x} href='#type' {...key}>
                  <span className='sr-only'>{label}</span>
                </a>
              )
            return <button type='button' key={x} {...key} aria-pressed={dark} onClick={controls?.toggleTheme} />
          })}
        </div>
      </div>
      <div className='sticky top-(--bar) z-8 flex h-(--rail) items-center justify-between gap-4 border-y bg-background before:absolute before:-top-1.5 before:left-0 before:h-2.75 before:w-px before:bg-muted-foreground'>
        <nav
          ref={navRef}
          aria-label={m.nav_design()}
          className='relative flex h-full scrollbar-none items-center gap-[clamp(1.2rem,2.8vw,2.9rem)] overflow-auto whitespace-nowrap max-[971px]:text-[.92rem] max-[761px]:w-full max-[761px]:justify-between max-[761px]:gap-[.72rem] max-[761px]:text-[clamp(.775rem,3.34vw,.91rem)]'
        >
          {sections.map((key, i) => (
            <a
              key={key}
              href={`#${key}`}
              aria-current={key === active ? 'location' : undefined}
              className={cn(
                'relative grid h-full items-center font-[510] text-muted-foreground outline-offset-[-3px]! hover:text-foreground',
                'aria-[current=location]:text-foreground aria-[current=location]:after:absolute aria-[current=location]:after:inset-x-0',
                'aria-[current=location]:after:bottom-0 aria-[current=location]:after:h-0.75 aria-[current=location]:after:bg-orange',
              )}
            >
              {labels[i]}
            </a>
          ))}
        </nav>
        <div className='flex shrink-0 items-center gap-0.5 rounded-[10px] bg-muted p-0.75 max-[761px]:hidden [&_svg]:w-4.25'>
          {(['light', 'dark'] as const).map((value) => (
            <button
              type='button'
              className={segment}
              key={value}
              title={value === 'light' ? m.theme_light() : m.theme_dark()}
              aria-label={value === 'light' ? m.theme_light() : m.theme_dark()}
              aria-pressed={dark === (value === 'dark')}
              onClick={() => controls?.changeTheme(value)}
            >
              {value === 'light' ? <SunIcon aria-hidden='true' /> : <MoonIcon aria-hidden='true' />}
            </button>
          ))}
        </div>
      </div>
      <section tabIndex={-1} id='color'>
        <div className={heading}>
          <h2 className={infoHeading}>{labels[0]}</h2>
          <p className='text-body text-muted-foreground max-[761px]:w-full'>{m.design_copy()}</p>
        </div>
        <div className='grid grid-cols-7 gap-[clamp(.7rem,1.35vw,1.4rem)] max-[971px]:grid-cols-4 max-[971px]:gap-y-[1.4rem] max-[761px]:grid-cols-3'>
          {Object.entries(palette).map(([key, variable], i) => (
            <button
              type='button'
              key={key}
              title={`--${key}`}
              className='group text-left font-[540] wrap-anywhere max-[761px]:text-compact'
              onClick={() => {
                const color = values[key]
                if (color) void copyText(color, `${m.design_copied()} · ${color}`)
              }}
            >
              <span
                className='mb-3.5 flex aspect-[1.14] items-end justify-end rounded-[12px] p-2.5 shadow-[inset_0_0_0_1px_var(--rim)] motion-safe:transition-transform motion-safe:duration-(--surface-duration) motion-safe:ease-(--motion-out) motion-safe:group-hover:-translate-y-1'
                style={{ backgroundColor: `var(--${variable})` }}
              >
                <CopyIcon
                  aria-hidden='true'
                  className='size-7.5 rounded-[7px] bg-popover p-1.75 text-foreground opacity-0 shadow-[0_1px_4px_#0002] group-hover:opacity-100 group-focus-visible:opacity-100'
                />
              </span>
              {swatches[i]}
              <code className='mt-0.75 block min-h-lh uppercase max-[761px]:text-[.8rem]!'>{values[key]}</code>
            </button>
          ))}
        </div>
      </section>
      <section tabIndex={-1} id='type'>
        <div className={heading}>
          <h2 className={infoHeading}>{labels[1]}</h2>
        </div>
        <div className='rounded-[16px] bg-muted p-[clamp(1rem,2.5vw,2.2rem)]'>
          <div className='flex flex-wrap items-center justify-between gap-4'>
            <div className='flex items-center gap-0.5 rounded-[10px] bg-muted'>
              {['Geist', 'Geist Mono'].map((font, i) => (
                <button
                  className={cn(segment, 'h-9 px-3.75')}
                  type='button'
                  key={font}
                  onClick={() => {
                    setMono(i === 1)
                  }}
                  aria-pressed={mono === (i === 1)}
                >
                  {font}
                </button>
              ))}
            </div>
            <label className='flex items-center gap-4 max-[761px]:w-full max-[761px]:justify-between'>
              <input
                id='type-size'
                className='m-0.5 w-[clamp(135px,15vw,230px)] cursor-pointer appearance-auto accent-foreground max-[761px]:-my-2.5 max-[761px]:h-10 max-[761px]:flex-1'
                type='range'
                min='16'
                max='96'
                value={size ?? 64}
                aria-label={m.design_size()}
                onChange={(e) => {
                  setSize(e.target.valueAsNumber)
                }}
              />
              <output htmlFor='type-size' className='font-mono text-[.88rem]/[normal]'>
                {size ?? 64} px
              </output>
            </label>
          </div>
          <textarea
            className={cn(
              'mt-8 block min-h-[1.45em] w-full resize-y border-0 bg-transparent py-1 text-[4rem] leading-heading font-emphasis tracking-[-.045em] text-foreground max-[620px]:text-[2.25rem]',
              mono && 'font-mono',
            )}
            spellCheck={false}
            placeholder={m.design_edit()}
            maxLength={210}
            rows={2}
            style={{ fontSize: size }}
            aria-label={m.design_edit()}
            defaultValue='Nelson Lai 0123456789'
          />
        </div>
      </section>
      <section id='components' tabIndex={-1}>
        <div className={heading}>
          <h2 className={infoHeading}>{labels[2]}</h2>
        </div>
        <DesignComponents initial={initial ?? undefined} state={panel} onChange={setPanel} />
        <div className={componentRow}>
          <div>
            <h3>{m.design_icons()}</h3>
            <p className='mt-1.25 text-body text-muted-foreground'>{m.design_icon()}</p>
          </div>
          <div className='flex flex-wrap items-center gap-1.75'>
            {Object.entries(icons).map(([name, Icon]) => (
              <button
                type='button'
                key={name}
                aria-label={name}
                title={name}
                data-symbol={name}
                className='grid size-10 shrink-0 place-items-center rounded-lg hover:bg-muted'
                onClick={(e) => {
                  const svg = e.currentTarget.querySelector('svg')?.cloneNode(true)
                  if (!(svg instanceof SVGSVGElement)) return

                  svg.removeAttribute('class')
                  svg.setAttribute('xmlns', 'http://www.w3.org/2000/svg')
                  svg.setAttribute('width', '24')
                  svg.setAttribute('height', '24')
                  if (name !== 'github') svg.setAttribute('stroke-width', '1.7')
                  void copyText(svg.outerHTML, m.design_copied())
                }}
              >
                <Icon size={19.2} strokeWidth={1.7} />
              </button>
            ))}
          </div>
        </div>
        <div className={componentRow}>
          <h3>
            {m.design_space()} / {m.design_radius()}
          </h3>
          <div ref={metricsRef} className='flex flex-wrap items-center gap-x-[2.2rem] gap-y-4'>
            {units.map((key) => (
              <code
                key={key}
                className='after:mt-2 after:block after:min-h-lh after:text-foreground after:content-[attr(data-px)]'
              >
                --{key}
                <b className='mt-2.75 block h-1.75 rounded-[1px] bg-foreground' style={{ width: `var(--${key})` }} />
              </code>
            ))}
          </div>
        </div>
      </section>
      <section tabIndex={-1} id='motion'>
        <div className={heading}>
          <h2 className={infoHeading}>{labels[3]}</h2>
          <button
            className={actionStyle}
            type='button'
            onClick={() => {
              const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches
              const styles = getComputedStyle(document.documentElement)

              pathsRef.current?.querySelectorAll('i').forEach((dot) => {
                for (const animation of dot.getAnimations()) animation.cancel()

                const distance = (dot.parentElement?.clientWidth ?? 0) - dot.offsetWidth
                const frames = reduced
                  ? [{ opacity: 0.25 }, { opacity: 1 }]
                  : [{ transform: 'translateX(0)' }, { transform: `translateX(${distance}px)` }]
                if (typeof dot.animate !== 'function') return

                dot.animate(frames, {
                  duration: Number.parseFloat(dot.dataset.time ?? '0'),
                  easing:
                    styles
                      .getPropertyValue(dot.dataset.speed === 'travel' ? '--motion-travel' : '--motion-out')
                      .trim() || 'ease-out',
                  fill: 'forwards',
                })
              })
            }}
          >
            <ChartColumnIcon aria-hidden='true' />
            {m.design_replay()}
          </button>
        </div>
        <div ref={pathsRef}>
          {timing.map((key) => (
            <div
              className='grid grid-cols-[8rem_1fr_4rem] items-center gap-4 py-3.5 max-[761px]:grid-cols-[6rem_1fr_3rem] max-[761px]:gap-[.55rem]'
              key={key}
            >
              <code>--{key}</code>
              <span className='flex h-px items-center bg-border'>
                <i
                  data-speed={key}
                  data-time={values[key]}
                  className='block size-3.75 shrink-0 rounded-full bg-orange shadow-[0_0_0_4px_var(--background)]'
                />
              </span>
              <code className='text-right'>{values[key]}</code>
            </div>
          ))}
        </div>
      </section>
      <section tabIndex={-1} id='devices'>
        <div className={heading}>
          <h2 className={infoHeading}>{labels[4]}</h2>
        </div>
        <div className='grid grid-cols-4 gap-x-[1.35rem] gap-y-8 *:min-w-0 *:rounded-[12px] max-[971px]:grid-cols-2 max-[761px]:gap-x-[.85rem] max-[761px]:gap-y-[1.8rem]'>
          {navigationDevices.map((link) => {
            const { art } = link
            return (
              <Link key={art} to={link.to} className='group'>
                <div className={deviceStyle}>
                  <span className='grid w-[89%] place-items-center *:w-[70%]'>
                    <NavigationArt art={link.art} dark={dark} thumbnail />
                  </span>
                </div>
                <p className={caption}>
                  <code>{instruments[art].code}</code>
                  {link.label()}
                  <ArrowUpRightIcon aria-hidden='true' />
                </p>
              </Link>
            )
          })}
          <button
            className='group'
            type='button'
            onClick={() => {
              if (session) controls?.setPanel(devices.nl07.action)
              else signInDialogHandle.open(null)
            }}
          >
            <span className={deviceStyle}>
              <span
                aria-hidden='true'
                className='relative flex aspect-[1.6] w-[60cqw] -rotate-12 items-end justify-between rounded-[3cqw] bg-linear-[120deg,#eee,#c7c7c7] p-[4cqw] text-[#222] shadow-[0_1cqw_0_#777,0_4cqw_6cqw_#0003] before:absolute before:inset-x-[42%] before:top-[4cqw] before:h-[2.3cqw] before:rounded-[1.2cqw] before:bg-[#333]'
              >
                <img alt='' src={devices.nl07.src} className='w-[24%]' />
                <b className='font-mono text-[4cqw] leading-[normal] font-emphasis'>{devices.nl07.code}</b>
              </span>
            </span>
            <span className={caption}>
              <code>{devices.nl07.code}</code>
              {devices.nl07.label()}
              <ArrowUpRightIcon aria-hidden='true' />
            </span>
          </button>
          <a href={localizeHref(devices.nl08.to)} className='group'>
            <div className={deviceStyle}>
              <img src={devices.nl08.src} className='w-[62%] drop-shadow-[0_8px_7px_#0003]' loading='lazy' alt='' />
            </div>
            <p className={caption}>
              <code>{devices.nl08.code}</code>404
              <ArrowUpRightIcon aria-hidden='true' />
            </p>
          </a>
          {isAdmin ? (
            <Link to={devices.nl09.to} className='group' preload={false}>
              {consolePreview}
            </Link>
          ) : (
            <div>{consolePreview}</div>
          )}
          <Link to={devices.nl10.to} className='group'>
            <div className={deviceStyle}>
              <img
                src={devices.nl10.src}
                className='h-[85%] w-[54%] object-contain drop-shadow-[0_8px_7px_#0003]'
                loading='lazy'
                alt=''
              />
            </div>
            <p className={caption}>
              <code>{devices.nl10.code}</code>
              {devices.nl10.label()}
              <ArrowUpRightIcon aria-hidden='true' />
            </p>
          </Link>
          <a href={`#${devices.nl11.hash}`} className='group'>
            <div className={deviceStyle} aria-hidden='true'>
              <div data-nl11='' className='pointer-events-none w-[76%]'>
                <PanelArtwork state={hydrated ? panel : initialPanel} />
              </div>
            </div>
            <p className={caption}>
              <code>{devices.nl11.code}</code>
              {devices.nl11.label()}
              <ArrowUpRightIcon aria-hidden='true' />
            </p>
          </a>
          <ExternalLink href={devices.nl12.href} className='group'>
            <div className={deviceStyle} aria-hidden='true'>
              <div className='relative w-[58%] drop-shadow-[0_8px_7px_#0003]'>
                <img src={devices.nl12.src} loading='lazy' alt='' className='w-full' width={160} height={136} />
                <svg viewBox='0 0 1360 1152' className='absolute inset-0 size-full fill-none' strokeLinejoin='round'>
                  <path
                    stroke='#ff7236'
                    strokeWidth='21'
                    d='M160 492l100-40 60 24 87-178 78 229 78-88 80 15 104-210 93 224 75-62 55 60 106-105 125 42'
                  />
                  <path stroke='#181818' strokeWidth='23' d='M883 877l-45 45 45 45m230-90 45 45-45 45' />
                </svg>
              </div>
            </div>
            <p className={caption}>
              <code>{devices.nl12.code}</code>
              {devices.nl12.label()}
              <ArrowUpRightIcon aria-hidden='true' />
            </p>
          </ExternalLink>
        </div>
      </section>
    </div>
  )
}
