import { authClient } from '@detent/auth/client'
import { initialPanel, PanelArtwork } from '@detent/ui/components/control-panel'
import { css, cx } from '@detent/ui/css'
import { SiGithub } from '@icons-pack/react-simple-icons'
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
  ink: 'detent-colors-foreground',
  text: 'detent-colors-copy',
  muted: 'detent-colors-muted-foreground',
  line: 'detent-colors-border',
  wash: 'detent-colors-muted',
  bg: 'detent-colors-background',
}
const timing = ['tap', 'small', 'surface', 'travel', 'lighting']
const units = ['radius', 'control-height', 'page-gap', 'page-inset']

// Keep the public CSS export independent of the internal variable names.
const designTokens = {
  ...palette,
  white: 'detent-colors-panel',
  card: 'detent-colors-card',
  edge: 'edge',
  focus: 'focus',
  'accent-ink': 'detent-colors-signal-ink',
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
const heading = css({
  display: 'flex',
  gap: '4',
  alignItems: 'center',
  justifyContent: 'space-between',
  marginBottom: '[1.8rem]',
  flexWrap: 'wrap',
  '@media (width < 761px)': { gap: '[.6rem]', marginBottom: '[1.35rem]' },
})
const deviceStyle = css({
  containerType: 'inline-size',
  display: 'grid',
  aspectRatio: '[1.52]',
  borderRadius: 'panel',
  borderWidth: '1px',
  backgroundImage: '[radial-gradient(ellipse at 40% 0%, {colors.background}, {colors.card})]',
  overflow: 'hidden',
  placeItems: 'center',
  '@media (width < 761px)': { aspectRatio: '[1.28]' },
  _motionSafe: {
    '& > *': {
      transitionDuration: 'var(--surface-duration)',
      transitionProperty: 'transform, translate, scale, rotate',
      transitionTimingFunction: 'var(--motion-out)',
    },
    _groupHover: { '& > *': { translate: '[0 -0.25rem]' } },
  },
})
const caption = css({
  display: 'flex',
  gap: '[.6rem]',
  alignItems: 'center',
  paddingTop: '4',
  fontWeight: '[530]',
  flexWrap: 'wrap',
  '& code': { whiteSpace: 'nowrap' },
  '& svg': { width: '4.25', height: '[1.2rem]', marginLeft: 'auto', color: 'muted-foreground' },
  '@media (width < 761px)': { gap: '[.2rem]', fontSize: '[.9rem]', '& code': { width: 'full' } },
})
const actions = css({
  display: 'flex',
  gap: '[.82rem]',
  alignItems: 'center',
  flexWrap: 'wrap',
  '@media (width < 921px)': { gap: '2.5' },
})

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
        <div className={css({ position: 'relative', width: '[84%]' })}>
          <img className={css({ display: 'block', width: 'full' })} loading='lazy' src={devices.nl09.src} alt='' />
          <svg
            viewBox='0 0 300 80'
            strokeWidth={1.7}
            strokeLinecap='round'
            strokeLinejoin='round'
            className={css({
              position: 'absolute',
              left: '[5%]',
              top: '[12%]',
              width: '[66%]',
              height: '[76%]',
              fill: 'none',
              stroke: 'none',
            })}
          >
            <path d='M0 59H300M0 35H300M0 11H300' stroke='#37373a' />
            <path
              d='M0 57 20 29 40 48 60 28 80 33 100 16 120 56 140 40 160 49 180 23 200 32 220 14 240 34 260 21 280 8 300 16'
              stroke='#ff6726'
              strokeWidth={2}
            />
          </svg>
          <i
            className={css({
              position: 'absolute',
              left: '[86%]',
              top: '[33%]',
              rotate: '[-24deg]',
              borderRadius: 'xs',
              width: '[.5%]',
              height: '[9%]',
              backgroundColor: 'var(--orange)',
            })}
          />
        </div>
      </div>
      <p className={caption}>
        <code>{devices.nl09.code}</code>
        {devices.nl09.label()}
        <ArrowUpRightIcon aria-hidden='true' className={isAdmin ? undefined : css({ visibility: 'hidden' })} />
      </p>
    </>
  )

  return (
    <div
      ref={pageRef}
      className={cx(
        pageWidth,
        css({
          paddingBottom: '24',
          '--rail': '70px',
          '--page-title': 'clamp(3.6rem, 6.2vw, 5.6rem)',
          '--studio-title': 'clamp(3rem, 5.25vw, 4.9rem)',
          '@media (width < 761px)': { paddingBottom: '8', '--rail': '56px' },
          _shortScreen: { '--rail': '48px', '& > section': { paddingBlock: '[1.8rem]' } },
          '& > section': {
            position: 'relative',
            paddingBlock: '[clamp(2.5rem, 4.45vw, 4.5rem)]',
            scrollMarginTop: 'var(--rail)',
            outlineStyle: 'none',
          },
          '& > section + section': {
            borderTopWidth: '1px',
            _before: {
              position: 'absolute',
              left: '0',
              top: '-1.5',
              width: 'px',
              height: '2.75',
              backgroundColor: 'muted-foreground',
              content: '""',
            },
          },
          '& code': {
            color: 'muted-foreground',
            fontFamily: 'mono',
            fontWeight: 'normal',
            letterSpacing: '[-.035em]',
            lineHeight: 'compact',
            _lowSpecificity: { fontSize: '[.875rem]' },
          },
        }),
      )}
    >
      <div
        className={css({
          display: 'grid',
          gap: '[2%]',
          alignItems: 'center',
          gridTemplateColumns: 'minmax(0, 57fr) minmax(0, 43fr)',
          paddingBottom: '[clamp(3rem, 5.2vw, 5rem)]',
          paddingTop: '[clamp(2rem, 4vw, 4rem)]',
          '@media (width < 761px)': {
            gap: '[1.65rem]',
            gridTemplateColumns: 'repeat(1, minmax(0, 1fr))',
            paddingBottom: '8',
            paddingTop: 'var(--page-inset)',
          },
          _shortScreen: { paddingBottom: '[1.85rem]', paddingTop: '[1.45rem]' },
        })}
      >
        <div>
          <h1
            className={css({
              marginLeft: '[-0.056em]',
              textWrap: 'balance',
              fontSize: '[clamp(3rem, 5.65vw, 5.22rem)]',
              fontWeight: 'heading',
              letterSpacing: 'display',
              lineHeight: 'display',
              overflowWrap: 'anywhere',
              '@media (width < 761px)': { fontSize: '[clamp(2.45rem, 10.6vw, 3.65rem)]' },
            })}
          >
            {m.nav_design()}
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
              maxWidth: '[24em]',
              marginBottom: '8',
              marginTop: '[1.2rem]',
              color: 'copy',
              textWrap: 'pretty',
              fontSize: '[clamp(1.05rem, 1.42vw, 1.25rem)]',
              '@media (width < 761px)': { marginBottom: '[1.45rem]', marginTop: '4' },
            })}
          >
            {m.design_intro()}
          </p>
          <div
            className={cx(
              actions,
              css({
                '@media (width < 441px)': {
                  '& > *': { minHeight: '11' },
                  '&:is(:lang(es), :lang(pt), :lang(ja))': {
                    display: 'grid',
                    gap: '[.55rem]',
                    gridTemplateColumns: 'repeat(1, minmax(0, 1fr))',
                  },
                },
                '@media (width < 376px)': { gap: '1.5', '& > *': { paddingInline: '[.64rem]', fontSize: '[.82rem]' } },
              }),
            )}
          >
            {tokens}
            <Link className={actionStyle} to='/brand'>
              {m.common_assets()}
              <ArrowUpRightIcon aria-hidden='true' />
            </Link>
          </div>
        </div>
        <div
          className={css({
            position: 'relative',
            marginRight: '[1.5%]',
            isolation: 'isolate',
            '@media (width < 761px)': { width: '[min(86%, 345px)]', marginInline: 'auto' },
          })}
        >
          <img
            className={css({
              display: 'block',
              width: 'full',
              height: 'auto',
              filter: '[drop-shadow(1px 10px 6px #19191c22) drop-shadow(2px 24px 18px #18181a24)]',
              _dark: { filter: '[brightness(.87) drop-shadow(2px 24px 18px #000a)]' },
            })}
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
              className: css({
                position: 'absolute',
                rotate: '[-16.8deg]',
                transform: 'skewX(4deg)',
                translate: '[-50% -50%]',
                borderRadius: '[15%]',
                width: '[24%]',
                height: '[31%]',
                _hover: { backgroundColor: 'design.hover' },
                _active: { backgroundColor: 'overlay.shadow' },
                _motionSafe: {
                  transitionDuration: 'var(--small)',
                  transitionProperty:
                    'color, background-color, border-color, outline-color, text-decoration-color, fill, stroke',
                  transitionTimingFunction: 'default',
                },
              }),
            }
            if (i === 0)
              return (
                <Link key={x} to='/brand' {...key}>
                  <span className={css({ srOnly: true })}>{label}</span>
                </Link>
              )
            if (i === 1)
              return (
                <a key={x} href='#type' {...key}>
                  <span className={css({ srOnly: true })}>{label}</span>
                </a>
              )
            return <button type='button' key={x} {...key} aria-pressed={dark} onClick={controls?.toggleTheme} />
          })}
        </div>
      </div>
      <div
        className={css({
          display: 'flex',
          zIndex: '[8]',
          position: 'sticky',
          top: 'var(--bar)',
          gap: '4',
          alignItems: 'center',
          justifyContent: 'space-between',
          borderBlockWidth: '1px',
          height: 'var(--rail)',
          backgroundColor: 'background',
          _before: {
            position: 'absolute',
            left: '0',
            top: '-1.5',
            width: 'px',
            height: '2.75',
            backgroundColor: 'muted-foreground',
            content: '""',
          },
        })}
      >
        <nav
          ref={navRef}
          aria-label={m.nav_design()}
          className={css({
            display: 'flex',
            position: 'relative',
            gap: '[clamp(1.2rem, 2.8vw, 2.9rem)]',
            alignItems: 'center',
            height: 'full',
            overflow: 'auto',
            scrollbarWidth: 'none',
            whiteSpace: 'nowrap',
            '@media (width < 971px)': { fontSize: '[.92rem]' },
            '@media (width < 761px)': {
              gap: '[.72rem]',
              justifyContent: 'space-between',
              width: 'full',
              fontSize: '[clamp(.775rem, 3.34vw, .91rem)]',
            },
          })}
        >
          {sections.map((key, i) => (
            <a
              key={key}
              href={`#${key}`}
              aria-current={key === active ? 'location' : undefined}
              className={css({
                display: 'grid',
                position: 'relative',
                alignItems: 'center',
                outlineOffset: '[-3px]',
                height: 'full',
                color: 'muted-foreground',
                fontWeight: '[510]',
                _hover: { color: 'foreground' },
                '&[aria-current=location]': {
                  color: 'foreground',
                  _after: {
                    insetInline: '0',
                    position: 'absolute',
                    bottom: '0',
                    height: '0.75',
                    backgroundColor: 'var(--orange)',
                    content: '""',
                  },
                },
              })}
            >
              {labels[i]}
            </a>
          ))}
        </nav>
        <div
          className={css({
            display: 'flex',
            gap: '0.5',
            alignItems: 'center',
            flexShrink: '0',
            borderRadius: '[10px]',
            padding: '0.75',
            backgroundColor: 'muted',
            '@media (width < 761px)': { display: 'none' },
            '& svg': { width: '4.25' },
          })}
        >
          {(['light', 'dark'] as const).map((value) => (
            <button
              type='button'
              className={css(segment)}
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
          <p
            className={css({
              color: 'muted-foreground',
              fontSize: '[.95rem]',
              '@media (width < 761px)': { width: 'full' },
            })}
          >
            {m.design_copy()}
          </p>
        </div>
        <div
          className={css({
            display: 'grid',
            gap: '[clamp(.7rem, 1.35vw, 1.4rem)]',
            gridTemplateColumns: 'repeat(7, minmax(0, 1fr))',
            '@media (width < 971px)': { gridTemplateColumns: 'repeat(4, minmax(0, 1fr))', rowGap: '[1.4rem]' },
            '@media (width < 761px)': { gridTemplateColumns: 'repeat(3, minmax(0, 1fr))' },
          })}
        >
          {Object.entries(palette).map(([key, variable], i) => (
            <button
              type='button'
              key={key}
              title={`--${key}`}
              className={cx(
                'group',
                css({
                  fontWeight: '[540]',
                  textAlign: 'left',
                  overflowWrap: 'anywhere',
                  '@media (width < 761px)': { fontSize: '[.94rem]' },
                }),
              )}
              onClick={() => {
                const color = values[key]
                if (color) void copyText(color, `${m.design_copied()} · ${color}`)
              }}
            >
              <span
                className={css({
                  display: 'flex',
                  alignItems: 'flex-end',
                  justifyContent: 'flex-end',
                  aspectRatio: '[1.14]',
                  borderRadius: '[12px]',
                  marginBottom: '3.5',
                  padding: '2.5',
                  boxShadow: '[inset 0 0 0 1px var(--rim)]',
                  _motionSafe: {
                    transitionDuration: 'var(--surface-duration)',
                    transitionProperty: 'transform, translate, scale, rotate',
                    transitionTimingFunction: 'var(--motion-out)',
                    _groupHover: { translate: '[0 -0.25rem]' },
                  },
                })}
                style={{ backgroundColor: `var(--${variable})` }}
              >
                <CopyIcon
                  aria-hidden='true'
                  className={css({
                    borderRadius: '[7px]',
                    boxSize: '[1.875rem]',
                    padding: '1.75',
                    color: 'foreground',
                    backgroundColor: 'popover',
                    opacity: 0,
                    boxShadow: '[0 1px 4px #0002]',
                    _groupHover: { opacity: 1 },
                    ':where(.group):focus-visible &': { opacity: 1 },
                  })}
                />
              </span>
              {swatches[i]}
              <code
                className={css({
                  display: 'block',
                  minHeight: '[1lh]',
                  marginTop: '0.75',
                  textTransform: 'uppercase',
                  '@media (width < 761px)': { fontSize: '[.8rem]' },
                })}
              >
                {values[key]}
              </code>
            </button>
          ))}
        </div>
      </section>
      <section tabIndex={-1} id='type'>
        <div className={heading}>
          <h2 className={infoHeading}>{labels[1]}</h2>
        </div>
        <div
          className={css({ borderRadius: '[16px]', padding: '[clamp(1rem, 2.5vw, 2.2rem)]', backgroundColor: 'muted' })}
        >
          <div
            className={css({
              display: 'flex',
              gap: '4',
              alignItems: 'center',
              justifyContent: 'space-between',
              flexWrap: 'wrap',
            })}
          >
            <div
              className={css({
                display: 'flex',
                gap: '0.5',
                alignItems: 'center',
                borderRadius: '[10px]',
                backgroundColor: 'muted',
              })}
            >
              {['Geist', 'Geist Mono'].map((font, i) => (
                <button
                  className={css(segment, { height: '9', paddingInline: '3.75' })}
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
            <label
              className={css({
                display: 'flex',
                gap: '4',
                alignItems: 'center',
                '@media (width < 761px)': { justifyContent: 'space-between', width: 'full' },
              })}
            >
              <input
                id='type-size'
                className={css({
                  cursor: 'pointer',
                  appearance: 'auto',
                  width: '[clamp(135px, 15vw, 230px)]',
                  margin: '0.5',
                  accentColor: 'foreground',
                  '@media (width < 761px)': { flex: '1', height: '10', marginBlock: '-2.5' },
                })}
                type='range'
                min='16'
                max='96'
                value={size ?? 64}
                aria-label={m.design_size()}
                onChange={(e) => {
                  setSize(e.target.valueAsNumber)
                }}
              />
              <output
                htmlFor='type-size'
                className={css({ fontFamily: 'mono', fontSize: '[.88rem]', lineHeight: 'normal' })}
              >
                {size ?? 64} px
              </output>
            </label>
          </div>
          <textarea
            className={css(
              {
                display: 'block',
                borderWidth: '0px',
                width: 'full',
                minHeight: '[1.45em]',
                marginTop: '8',
                paddingBlock: '1',
                color: 'foreground',
                fontSize: '[4rem]',
                fontWeight: 'emphasis',
                letterSpacing: '[-.045em]',
                lineHeight: 'heading',
                backgroundColor: 'transparent',
                resize: 'vertical',
                '@media (width < 620px)': { fontSize: '[2.25rem]' },
              },
              mono && { fontFamily: 'mono' },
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
            <p className={css({ marginTop: '1.25', color: 'muted-foreground', fontSize: '[.95rem]' })}>
              {m.design_icon()}
            </p>
          </div>
          <div className={css({ display: 'flex', gap: '1.75', alignItems: 'center', flexWrap: 'wrap' })}>
            {Object.entries(icons).map(([name, Icon]) => (
              <button
                type='button'
                key={name}
                aria-label={name}
                title={name}
                data-symbol={name}
                className={css({
                  display: 'grid',
                  flexShrink: '0',
                  borderRadius: 'lg',
                  boxSize: '10',
                  placeItems: 'center',
                  _hover: { backgroundColor: 'muted' },
                })}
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
          <div
            ref={metricsRef}
            className={css({
              display: 'flex',
              alignItems: 'center',
              columnGap: '[2.2rem]',
              rowGap: '4',
              flexWrap: 'wrap',
            })}
          >
            {units.map((key) => (
              <code
                key={key}
                className={css({
                  _after: {
                    display: 'block',
                    minHeight: '[1lh]',
                    marginTop: '2',
                    color: 'foreground',
                    content: 'attr(data-px)',
                  },
                })}
              >
                --{key}
                <b
                  className={css({
                    display: 'block',
                    borderRadius: '[1px]',
                    height: '1.75',
                    marginTop: '2.75',
                    backgroundColor: 'foreground',
                  })}
                  style={{ width: `var(--${key})` }}
                />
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
              className={css({
                display: 'grid',
                gap: '4',
                alignItems: 'center',
                gridTemplateColumns: '8rem 1fr 4rem',
                paddingBlock: '3.5',
                '@media (width < 761px)': { gap: '[.55rem]', gridTemplateColumns: '6rem 1fr 3rem' },
              })}
              key={key}
            >
              <code>--{key}</code>
              <span className={css({ display: 'flex', alignItems: 'center', height: 'px', backgroundColor: 'border' })}>
                <i
                  data-speed={key}
                  data-time={values[key]}
                  className={css({
                    display: 'block',
                    flexShrink: '0',
                    borderRadius: 'full',
                    boxSize: '3.75',
                    backgroundColor: 'var(--orange)',
                    boxShadow: '[0 0 0 4px {colors.background}]',
                  })}
                />
              </span>
              <code className={css({ textAlign: 'right' })}>{values[key]}</code>
            </div>
          ))}
        </div>
      </section>
      <section tabIndex={-1} id='devices'>
        <div className={heading}>
          <h2 className={infoHeading}>{labels[4]}</h2>
        </div>
        <div
          className={css({
            display: 'grid',
            columnGap: '[1.35rem]',
            gridTemplateColumns: 'repeat(4, minmax(0, 1fr))',
            rowGap: '8',
            '& > *': { borderRadius: '[12px]', minWidth: '0' },
            '@media (width < 971px)': { gridTemplateColumns: 'repeat(2, minmax(0, 1fr))' },
            '@media (width < 761px)': { columnGap: '[.85rem]', rowGap: '[1.8rem]' },
          })}
        >
          {navigationDevices.map((link) => {
            const { art } = link
            return (
              <Link key={art} to={link.to} className='group'>
                <div className={deviceStyle}>
                  <span
                    className={css(
                      { display: 'grid', width: '[89%]', placeItems: 'center' },
                      art === 'nl06' ? { '& > *': { width: '[86%]' } } : { '& > *': { width: '[70%]' } },
                    )}
                  >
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
                className={css({
                  display: 'flex',
                  position: 'relative',
                  rotate: '[calc(12deg * -1)]',
                  alignItems: 'flex-end',
                  justifyContent: 'space-between',
                  aspectRatio: '[1.6]',
                  borderRadius: '[3cqw]',
                  width: '[60cqw]',
                  padding: '[4cqw]',
                  color: 'neutral.charcoal',
                  backgroundImage: '[linear-gradient(120deg, #eee, #c7c7c7)]',
                  boxShadow: '[0 1cqw 0 #777, 0 4cqw 6cqw #0003]',
                  _before: {
                    insetInline: '[42%]',
                    position: 'absolute',
                    top: '[4cqw]',
                    borderRadius: '[1.2cqw]',
                    height: '[2.3cqw]',
                    backgroundColor: 'neutral.graphite',
                    content: '""',
                  },
                })}
              >
                <img alt='' src={devices.nl07.src} className={css({ width: '[24%]' })} />
                <b
                  className={css({
                    fontFamily: 'mono',
                    fontSize: '[4cqw]',
                    fontWeight: 'emphasis',
                    lineHeight: 'normal',
                  })}
                >
                  {devices.nl07.code}
                </b>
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
              <img
                src={devices.nl08.src}
                className={css({ width: '[62%]', filter: '[drop-shadow(0 8px 7px #0003)]' })}
                loading='lazy'
                alt=''
              />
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
                className={css({
                  objectFit: 'contain',
                  width: '[54%]',
                  height: '[85%]',
                  filter: '[drop-shadow(0 8px 7px #0003)]',
                })}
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
              <div data-nl11='' className={css({ width: '[76%]', pointerEvents: 'none' })}>
                <PanelArtwork state={hydrated ? panel : initialPanel} />
              </div>
            </div>
            <p className={caption}>
              <code>{devices.nl11.code}</code>
              {devices.nl11.label()}
              <ArrowUpRightIcon aria-hidden='true' />
            </p>
          </a>
        </div>
      </section>
    </div>
  )
}
