import type { PanelSettings } from '@nelsonlaidev/brand/control-panel'

import { SiGithub } from '@icons-pack/react-simple-icons'
import { initialPanel, panelSizes, panelVariants } from '@nelsonlaidev/brand/control-panel'
import { cn } from '@nelsonlaidev/ui/cn'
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
import { infoHeading, pageWidth } from '@/features/pages/info-layout'
import { useLocaleHandoff } from '@/hooks/use-locale-handoff'
import { createJsonLdWebPage } from '@/lib/json-ld'
import { createSeoHead } from '@/lib/seo'
import { m } from '@/paraglide/messages'
import { getLocale } from '@/paraglide/runtime'

import specimen from '../-components/specimen.json'
import { DesignComponents } from './-components'
import { componentRow, segment, useDesignNavigation, useDesignTokens } from './-design'
import { DesignDevices } from './-devices'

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
  variant: z
    .int()
    .min(0)
    .lt(panelVariants.length)
    .refine((value): value is PanelSettings['variant'] => value in panelVariants),
  size: z
    .int()
    .min(0)
    .lt(panelSizes.length)
    .refine((value): value is PanelSettings['size'] => value in panelSizes),
  icon: z.boolean(),
})

const sections = {
  color: m.design_color,
  type: m.design_type,
  components: m.design_components,
  motion: m.design_motion,
  devices: m.design_devices,
}
const sectionIds = Object.keys(sections)
const specimenControls = [
  { action: 'assets', label: m.common_assets },
  { action: 'type', label: m.design_type },
  { action: 'theme', label: m.nav_theme },
] as const
const themeButtons = [
  { value: 'light', label: m.theme_light, icon: SunIcon },
  { value: 'dark', label: m.theme_dark, icon: MoonIcon },
] as const

const palette = [
  { key: 'orange', variable: 'orange', label: m.design_signal },
  { key: 'ink', variable: 'foreground', label: m.design_ink },
  { key: 'text', variable: 'copy', label: m.design_text },
  { key: 'muted', variable: 'muted-foreground', label: m.design_muted },
  { key: 'line', variable: 'border', label: m.design_line },
  { key: 'wash', variable: 'muted', label: m.design_surface },
  { key: 'bg', variable: 'background', label: m.design_paper },
]
const timing = ['tap', 'small', 'surface', 'travel', 'lighting']
const units = ['radius', 'control-height', 'page-gap', 'page-inset']

// Keep the public CSS export independent of the internal variable names.
const designTokens = {
  ...Object.fromEntries(palette.map(({ key, variable }) => [key, variable])),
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
const heading =
  'mb-[1.8rem] flex flex-wrap items-center justify-between gap-4 max-[761px]:gap-[.6rem] max-[761px]:mb-[1.35rem]'
const actions = 'flex flex-wrap items-center gap-[.82rem] max-[921px]:gap-2.5'

function DesignPage() {
  const controls = use(SiteControlsContext)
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
  const { navRef, active } = useDesignNavigation(sectionIds, 42)
  const [width = 1, height = 1] = specimen.size

  useEffect(() => {
    function measure() {
      pathsRef.current?.querySelectorAll('i').forEach((dot) => {
        for (const motion of dot.getAnimations()) motion.cancel()
      })
      metricsRef.current?.querySelectorAll('b').forEach((bar) => {
        if (bar.parentElement) bar.parentElement.dataset.px = `${Math.round(bar.getBoundingClientRect().width)} px`
      })
    }

    const frame = requestAnimationFrame(measure)

    globalThis.addEventListener('resize', measure)
    return () => {
      cancelAnimationFrame(frame)
      globalThis.removeEventListener('resize', measure)
    }
  }, [])

  function replayMotion() {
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
          styles.getPropertyValue(dot.dataset.speed === 'travel' ? '--motion-travel' : '--motion-out').trim() ||
          'ease-out',
        fill: 'forwards',
      })
    })
  }

  function copyTokens() {
    const declarations = Object.entries(values)
      .map(([key, value]) => `  --${key}: ${value};`)
      .join('\n')

    void copyText(`:root {\n${declarations}\n}`, m.design_copied())
  }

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
            <button
              disabled={Object.keys(values).length === 0}
              type='button'
              className={primaryActionStyle}
              onClick={copyTokens}
            >
              <CopyIcon aria-hidden='true' />
              {m.design_tokens()}
            </button>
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
          {specimenControls.map((control, index) => {
            const [x = 0, y = 0] = specimen.centres[index] ?? []
            const label = control.label()
            const buttonProps = {
              title: label,
              'aria-label': label,
              style: { left: `${(100 * x) / width}%`, top: `${(100 * y) / height}%` },
              className:
                'absolute h-[31%] w-[24%] -translate-1/2 rotate-[-16.8deg] skew-x-[4deg] rounded-[15%] hover:bg-[#ffffff15] active:bg-[#0002] motion-safe:transition-colors motion-safe:duration-(--small)',
            }

            if (control.action === 'assets') {
              return (
                <Link key={control.action} to='/brand' {...buttonProps}>
                  <span className='sr-only'>{label}</span>
                </Link>
              )
            }
            if (control.action === 'type') {
              return (
                <a key={control.action} href='#type' {...buttonProps}>
                  <span className='sr-only'>{label}</span>
                </a>
              )
            }
            return (
              <button
                type='button'
                key={control.action}
                {...buttonProps}
                aria-pressed={dark}
                onClick={controls?.toggleTheme}
              />
            )
          })}
        </div>
      </div>
      <div className='sticky top-(--bar) z-8 flex h-(--rail) items-center justify-between gap-4 border-y bg-background before:absolute before:-top-1.5 before:left-0 before:h-2.75 before:w-px before:bg-muted-foreground'>
        <nav
          ref={navRef}
          aria-label={m.nav_design()}
          className='relative flex h-full scrollbar-none items-center gap-[clamp(1.2rem,2.8vw,2.9rem)] overflow-auto whitespace-nowrap max-[971px]:text-[.92rem] max-[761px]:w-full max-[761px]:justify-between max-[761px]:gap-[.72rem] max-[761px]:text-[clamp(.775rem,3.34vw,.91rem)]'
        >
          {Object.entries(sections).map(([key, label]) => (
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
              {label()}
            </a>
          ))}
        </nav>
        <div className='flex shrink-0 items-center gap-0.5 rounded-[10px] bg-muted p-0.75 max-[761px]:hidden [&_svg]:w-4.25'>
          {themeButtons.map(({ value, label, icon: Icon }) => (
            <button
              type='button'
              className={segment}
              key={value}
              title={label()}
              aria-label={label()}
              aria-pressed={dark === (value === 'dark')}
              onClick={() => controls?.changeTheme(value)}
            >
              <Icon aria-hidden='true' />
            </button>
          ))}
        </div>
      </div>
      <section tabIndex={-1} id='color'>
        <div className={heading}>
          <h2 className={infoHeading}>{sections.color()}</h2>
          <p className='text-body text-muted-foreground max-[761px]:w-full'>{m.design_copy()}</p>
        </div>
        <div className='grid grid-cols-7 gap-[clamp(.7rem,1.35vw,1.4rem)] max-[971px]:grid-cols-4 max-[971px]:gap-y-[1.4rem] max-[761px]:grid-cols-3'>
          {palette.map(({ key, variable, label }) => (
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
              {label()}
              <code className='mt-0.75 block min-h-lh uppercase max-[761px]:text-[.8rem]!'>{values[key]}</code>
            </button>
          ))}
        </div>
      </section>
      <section tabIndex={-1} id='type'>
        <div className={heading}>
          <h2 className={infoHeading}>{sections.type()}</h2>
        </div>
        <TypeSpecimen />
      </section>
      <section id='components' tabIndex={-1}>
        <div className={heading}>
          <h2 className={infoHeading}>{sections.components()}</h2>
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
          <h2 className={infoHeading}>{sections.motion()}</h2>
          <button className={actionStyle} type='button' onClick={replayMotion}>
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
          <h2 className={infoHeading}>{sections.devices()}</h2>
        </div>
        <DesignDevices panel={hydrated ? panel : initialPanel} />
      </section>
    </div>
  )
}

function TypeSpecimen() {
  const [size, setSize] = useState<number>()
  const [font, setFont] = useState('Geist')

  useEffect(() => {
    const frame = requestAnimationFrame(() => {
      setSize(globalThis.innerWidth < 620 ? 36 : 64)
    })
    return () => {
      cancelAnimationFrame(frame)
    }
  }, [])

  return (
    <div className='rounded-[16px] bg-muted p-[clamp(1rem,2.5vw,2.2rem)]'>
      <div className='flex flex-wrap items-center justify-between gap-4'>
        <div className='flex items-center gap-0.5 rounded-[10px] bg-muted'>
          {['Geist', 'Geist Mono'].map((name) => (
            <button
              className={cn(segment, 'h-9 px-3.75')}
              type='button'
              key={name}
              onClick={() => {
                setFont(name)
              }}
              aria-pressed={font === name}
            >
              {name}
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
          font === 'Geist Mono' && 'font-mono',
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
  )
}
