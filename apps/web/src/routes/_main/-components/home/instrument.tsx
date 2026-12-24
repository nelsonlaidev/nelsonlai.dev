import './instrument.css'

import type { ProjectSummary } from '@/features/projects/types'

import { Dialog, DialogClose, DialogContent, DialogTitle } from '@detent/ui/components/dialog'
import { ExternalLink } from '@detent/ui/components/external-link'
import { Tooltip, TooltipContent, TooltipTrigger } from '@detent/ui/components/tooltip'
import { css, cx } from '@detent/ui/css'
import { useQuery } from '@tanstack/react-query'
import { Link, useHydrated } from '@tanstack/react-router'
import { ChartColumnIcon, ClockIcon, LayersIcon, MusicIcon, Volume2Icon, VolumeXIcon, XIcon } from 'lucide-react'
import { useInView } from 'motion/react'
import { use, useEffect, useId, useMemo, useRef, useState } from 'react'

import { actionStyle, primaryActionStyle } from '@/components/action-styles'
import { SiteControlsContext } from '@/components/main-layout'
import { RotaryDial } from '@/components/rotary-dial'
import { infoHeading } from '@/features/pages/info-layout'
import { useDeviceEntry } from '@/features/pages/use-device-entry'
import { useReducedMotion } from '@/hooks/use-reduced-motion'
import { trackEvent } from '@/lib/analytics'
import { devices } from '@/lib/devices'
import { getSpotifyStatus } from '@/lib/get-spotify-status'
import { orpc } from '@/lib/orpc-client'
import { placement } from '@/lib/projection'
import { SITE } from '@/lib/site'
import { m } from '@/paraglide/messages'
import { getLocale } from '@/paraglide/runtime'

import { instrumentArtwork } from './instrument-artwork'
import layout from './nl01.json'
import { createPlayer } from './sound'
import { useInstrumentDisplay } from './use-instrument-display'

function useClockFormatter(locale: string, zone: string, hour12: boolean) {
  return useMemo(
    () =>
      new Intl.DateTimeFormat(locale, {
        timeZone: zone,
        hour: '2-digit',
        minute: '2-digit',
        hourCycle: hour12 ? 'h12' : 'h23',
      }),
    [locale, zone, hour12],
  )
}

const { size, controls, masks, feather } = layout
const { knob } = controls
const [screenX = 1, screenY = 0] = controls.screen.matrix
const shadowAngle = `${Math.atan2(screenY, screenX)}rad`
const modes = [
  { id: 'projects', label: m.nav_projects, icon: LayersIcon, description: m.studio_projects_help },
  { id: 'music', label: m.common_music, icon: MusicIcon, description: m.studio_music_help },
  { id: 'stats', label: m.studio_stats, icon: ChartColumnIcon, description: m.studio_stats_help },
  { id: 'clock', label: m.studio_clock, icon: ClockIcon, description: m.studio_clock_help },
] as const
const cities = [
  [m.common_hong_kong, 'Asia/Hong_Kong'],
  [m.studio_tokyo, 'Asia/Tokyo'],
  [m.studio_london, 'Europe/London'],
  [m.studio_new_york, 'America/New_York'],
] as const

type Mode = (typeof modes)[number]['id']
type Key = keyof typeof masks

function readPreference(key: string, expected: string) {
  if (import.meta.env.SSR) return false

  try {
    return localStorage.getItem(key) === expected
  } catch {
    return false
  }
}

function preference(key: string, value: string) {
  try {
    localStorage.setItem(key, value)
  } catch {
    /* Continue with in-memory preferences. */
  }
}

export function Instrument(props: {
  projects: ProjectSummary[]
  preview: string | undefined
  open: (project: ProjectSummary) => void
}) {
  const { projects, preview, open } = props

  const [mode, setMode] = useState<Mode>('projects')
  const [extra, setExtra] = useState<'boat' | 'fm' | null>(null)
  const [positions, setPositions] = useState({ projects: 0, music: 0, stats: 0, clock: 0, boat: 5, fm: 0 })
  const [pressed, setPressed] = useState<Key | null>(null)
  const [hour12, setHour12] = useState(() => readPreference('nl.clock', '12'))
  const [paused, setPaused] = useState(false)
  const [clicks, setClicks] = useState(() => readPreference('nl.clicks', 'on'))
  const hydrated = useHydrated()
  const edgeId = useId()
  const wellsId = useId()
  const dark = use(SiteControlsContext)?.dark
  const [dayReady, setDayReady] = useState(false)
  const [nightReady, setNightReady] = useState(false)
  const [playing, setPlaying] = useState(false)
  const [audioError, setAudioError] = useState(false)
  const [panel, setPanel] = useState<{ kind: 'guide' | 'report'; open: boolean }>({ kind: 'guide', open: false })
  const [minute, setMinute] = useState(0)
  const interactedRef = useRef(false)
  const focusModeRef = useRef(false)
  const [player] = useState(createPlayer)
  const machineRef = useRef<HTMLFieldSetElement>(null)
  const screenRef = useRef<HTMLCanvasElement>(null)
  const previousDisplayRef = useRef<string | undefined>(undefined)

  const timerRef = useRef<ReturnType<typeof setTimeout> | undefined>(undefined)
  const pressRef = useRef<{ key: Key; at: number; active: boolean; clicked: boolean } | null>(null)
  const visible = useInView(screenRef)
  const reduced = useReducedMotion()
  const intro = useDeviceEntry(machineRef, 'instrument')

  const selected = projects.findIndex((entry) => entry.slug === preview)

  if (selected !== -1 && (positions.projects !== selected || mode !== 'projects' || extra)) {
    setPositions({ ...positions, projects: selected })
    setMode('projects')
    setExtra(null)
    setPlaying(false)
  }

  const channel = extra ?? mode
  const boot = intro === 'clock' && !preview && channel === 'projects'
  const stats = {
    enabled: visible && channel === 'stats',
    retry: false,
    staleTime: 300_000,
    refetchInterval: 300_000,
    meta: { errorHandledLocally: true },
  }
  const total = useQuery(orpc.wakatime.stats.queryOptions(stats))
  const week = useQuery(orpc.wakatime.week.queryOptions(stats))
  const github = useQuery(orpc.github.stats.queryOptions(stats))
  const views = useQuery(orpc.posts.totals.queryOptions(stats))
  const music = { enabled: visible && channel === 'music', retry: false, meta: { errorHandledLocally: true } }
  const now = useQuery(orpc.spotify.nowPlaying.queryOptions({ ...music, staleTime: 30_000, refetchInterval: 30_000 }))
  const top = useQuery(
    orpc.spotify.topTracks.queryOptions({ ...music, staleTime: 3_600_000, refetchInterval: 3_600_000 }),
  )
  const tracks = top.data?.slice(0, 4) ?? []
  const locale = getLocale()
  const coding = 'https://wakatime.com/@nelsonlaidev'
  const refreshing = total.isFetching || week.isFetching || github.isFetching || views.isFetching
  const hours = week.data?.hours
  const weekly =
    hours === undefined
      ? undefined
      : `${Math.floor(hours).toLocaleString(locale, { style: 'unit', unit: 'hour', unitDisplay: 'narrow' })} ${Math.floor((hours * 60) % 60).toLocaleString(locale, { style: 'unit', unit: 'minute', unitDisplay: 'narrow' })}`
  const metrics = [
    [
      m.dashboard_stat_coding_hours(),
      total.data
        ? total.data.hours.toLocaleString(locale, { style: 'unit', unit: 'hour', unitDisplay: 'narrow' })
        : undefined,
      'WakaTime',
      total,
      coding,
    ],
    [m.studio_week(), weekly, 'WakaTime', week, coding],
    [
      m.dashboard_stat_github_stars(),
      github.data?.stars.toLocaleString(locale),
      'GitHub',
      github,
      `${SITE.socials.github}?tab=repositories`,
    ],
    [
      m.dashboard_stat_github_followers(),
      github.data?.followers.toLocaleString(locale),
      'GitHub',
      github,
      `${SITE.socials.github}?tab=followers`,
    ],
    [m.dashboard_stat_blog_total_views(), views.data?.views.toLocaleString(locale), m.nav_blog(), views, '/blog'],
  ] as const

  const count = Math.max(
    1,
    {
      projects: projects.length,
      music: 1 + Math.max(1, tracks.length),
      clock: cities.length,
      stats: metrics.length,
      fm: player.compositions.length,
      boat: 11,
    }[channel],
  )
  const active = Math.min(count - 1, positions[channel])
  const project = projects[active]
  const [city, zone] = cities[active] ?? cities[0]
  const [metric, number, source, query] = metrics[active] ?? metrics[0]
  const currentTrack = now.data?.isPlaying ? now.data : undefined
  const track = active ? tracks[active - 1] : currentTrack
  const feed = active ? top : now
  const empty = active ? m.studio_no_tracks() : m.nav_footer_spotify_idle()
  const unavailable = getSpotifyStatus(feed, empty)
  const song = track?.title ?? (feed.isPending ? m.nav_loading() : unavailable)
  const status = query.data === null ? m.common_not_connected() : m.nav_unavailable()
  const metricValue = number ?? (query.isPending ? m.nav_loading() : status)
  const value = channel === 'music' ? song : metricValue

  const ranking = track ? `${m.studio_top()} #${active}` : m.studio_top()
  const titleByMode = {
    projects: project?.title ?? m.projects_empty(),
    music: active ? ranking : m.studio_now(),
    stats: metric,
    clock: city(),
    boat: m.studio_boat(),
    fm: player.compositions[active]?.title ?? 'FM',
  }[channel]
  const title = boot ? m.common_hong_kong() : titleByMode
  const modeLabel = modes.find((entry) => entry.id === mode)?.label()
  const dial = {
    boat: `${m.studio_boat()} · ${m.studio_sail()}`,
    fm: `${m.studio_sampler()} · ${m.studio_switch_mix()}`,
    default: `${modeLabel} · ${m.studio_hint()}`,
  }[extra ?? 'default']
  const clockFormatter = useClockFormatter(locale, zone, hour12)
  const clockTime = channel === 'clock' && minute ? clockFormatter.format(minute * 60_000) : ''

  const switchTrack = active ? m.studio_now() : m.studio_top()
  const songAction = feed.isError ? m.studio_retry() : switchTrack
  const detail = {
    stats: metricValue,
    music: track ? `${track.title} · ${track.artist}` : song,
    clock: `${clockTime} · ${hour12 ? 12 : 24} h`,
    projects: '',
    boat: '',
    fm: '',
  }[channel]
  const name = detail ? `${titleByMode} · ${detail}` : titleByMode
  const action = {
    projects: m.command_open(),
    stats: m.studio_view_stats(),
    music: track ? m.studio_open_song() : songAction,
    clock: m.studio_change(),
    fm: playing ? m.studio_pause() : m.studio_play(),
    boat: m.nav_home(),
  }[channel]

  const keyLabels = {
    prev: channel === 'projects' ? m.studio_prev() : `− ${name}`,
    next: channel === 'projects' ? m.studio_next() : `+ ${name}`,
    play: `${action} · ${name}`,
  }

  useEffect(() => {
    const images = machineRef.current?.querySelectorAll<HTMLImageElement>('img[data-hardware]')
    if (!images) return

    // A preloaded image can finish before React attaches its load listener.
    const controller = new AbortController()
    for (const image of images) {
      const markReady = image.dataset.hardware === 'dark' ? setNightReady : setDayReady
      if (image.naturalWidth) {
        markReady(true)
      } else {
        image.addEventListener(
          'load',
          () => {
            markReady(true)
          },
          { once: true, signal: controller.signal },
        )
      }
    }

    return () => {
      controller.abort()
    }
  }, [])

  useEffect(() => {
    function openGuide() {
      setPanel({ kind: 'guide', open: true })
    }

    function shortcut(event: KeyboardEvent) {
      if (
        event.key !== '?' ||
        event.defaultPrevented ||
        event.repeat ||
        event.isComposing ||
        event.altKey ||
        event.ctrlKey ||
        event.metaKey ||
        document.querySelector('[role=dialog],[role=alertdialog],[role=menu]') ||
        (event.target instanceof HTMLElement &&
          (event.target.isContentEditable || event.target.closest('input,textarea,select,[role=textbox]')))
      )
        return

      event.preventDefault()
      openGuide()
    }

    const controller = new AbortController()
    globalThis.addEventListener('nl.instrument.guide', openGuide, { signal: controller.signal })
    globalThis.addEventListener('keydown', shortcut, { signal: controller.signal })
    return () => {
      controller.abort()
    }
  }, [])

  useEffect(() => {
    if (channel !== 'fm' && player.playing) player.stop()
  }, [channel, player])

  useEffect(() => {
    player.setClicksSilently(clicks)
  }, [clicks, player])

  useEffect(() => {
    return () => {
      clearTimeout(timerRef.current)
      player.dispose()
    }
  }, [player])

  const trackTitle = track?.title
  const artist = track?.artist
  const missing = number === undefined
  useInstrumentDisplay({
    screenRef,
    display: {
      mode: boot ? 'clock' : channel,
      active: boot ? 0 : active,
      count,
      title,
      value,
      source,
      missing,
      track: trackTitle && artist ? { title: trackTitle, artist } : undefined,
      playing,
      audioError,
      zone: boot ? cities[0][1] : zone,
      hour12,
    },
    visible,
    setMinute,
    still: paused || reduced || (channel === 'fm' && !playing),
  })

  useEffect(() => {
    const slot = channel === 'boat' ? 0 : active
    const display = boot ? 'intro' : `${channel}-${slot}`
    const previous = previousDisplayRef.current
    previousDisplayRef.current = display

    const screen = screenRef.current?.parentElement
    if (!screen || reduced || paused || !previous || previous === display || boot) return
    if (previous === 'intro' && intro !== 'complete') return

    const scan = screen.animate(
      [
        { filter: 'brightness(.3)', clipPath: 'inset(48% 0 48%)' },
        { filter: 'brightness(1.4)', clipPath: 'inset(0)', offset: 0.4 },
        { filter: 'none', clipPath: 'inset(0)' },
      ],
      { duration: 240, easing: 'ease-out' },
    )

    return () => {
      scan.cancel()
    }
  }, [active, boot, channel, intro, paused, reduced])

  async function toggleLoop(index: number) {
    try {
      const playback = player.toggle(index)
      setPlaying(player.playing)
      await playback
      setAudioError(false)
    } catch {
      player.stop()
      setAudioError(true)
    }
    setPlaying(player.playing)
  }

  function recordInteraction() {
    if (interactedRef.current) return

    interactedRef.current = true
    trackEvent('instrument_interaction')
  }

  function select(next: Mode, special: typeof extra = null) {
    recordInteraction()
    player.click(true)
    player.stop()
    setPlaying(false)
    setAudioError(false)
    setMode(next)
    setExtra(special)
    if (next !== 'music') setPositions((old) => ({ ...old, music: 0 }))
  }

  function choose(index: number) {
    const next = channel === 'boat' ? Math.max(0, Math.min(index, 10)) : ((index % count) + count) % count
    if (next === active) return
    recordInteraction()
    player.click()
    if (channel === 'fm' && playing) {
      player.stop()
      void toggleLoop(next)
    }
    setPositions((old) => ({ ...old, [channel]: next }))
  }

  function play() {
    recordInteraction()
    player.click(true)
    switch (channel) {
      case 'projects': {
        if (project) open(project)
        break
      }
      case 'music': {
        if (track) globalThis.open(track.songUrl, '_blank', 'noopener,noreferrer')
        else if (feed.isError) void feed.refetch()
        else choose(active ? 0 : 1)
        break
      }
      case 'stats': {
        setPanel({ kind: 'report', open: true })
        break
      }
      case 'clock': {
        setHour12(!hour12)
        preference('nl.clock', hour12 ? '24' : '12')
        break
      }
      case 'fm': {
        void toggleLoop(active)
        break
      }
      case 'boat': {
        select(mode)
        break
      }
    }
  }

  function press(key: Key) {
    clearTimeout(timerRef.current)
    pressRef.current = { key, at: performance.now(), active: true, clicked: false }
    setPressed(key)
  }

  function lift(key: Key, immediate = false) {
    const current = pressRef.current
    if (!current || current.key !== key || (!immediate && !current.active)) return

    clearTimeout(timerRef.current)
    current.active = false
    if (current.clicked) pressRef.current = null
    const remaining = immediate ? 0 : Math.max(0, 100 - (performance.now() - current.at))
    if (remaining === 0) {
      setPressed((value) => (value === key ? null : value))
      return
    }
    timerRef.current = setTimeout(() => {
      setPressed((value) => (value === key ? null : value))
    }, remaining)
  }

  return (
    <div
      data-instrument=''
      className={css({
        display: 'grid',
        position: 'relative',
        alignSelf: 'center',
        minWidth: '0',
        isolation: 'isolate',
        justifyItems: 'center',
      })}
    >
      <div
        data-marks=''
        className={css({ inset: '0', position: 'absolute', pointerEvents: 'none', gridArea: '1/1/2/2' })}
        aria-hidden='true'
      >
        <b />
        <b />
        <b />
        <b />
      </div>
      <fieldset
        ref={machineRef}
        aria-label={devices.nl01.code}
        data-machine=''
        data-hydrated={hydrated ? '' : undefined}
        className={css({
          position: 'relative',
          width: '[93%]',
          userSelect: 'none',
          gridArea: '1/1/2/2',
          _mobile: { width: '[96%]' },
        })}
        style={{ aspectRatio: size.join('/'), '--shadow-angle': shadowAngle }}
        onPointerMove={(event) => {
          if (reduced || event.buttons !== 0 || event.pointerType !== 'mouse') return
          const node = event.currentTarget
          const rect = node.getBoundingClientRect()
          node.style.setProperty('--ry', `${((event.clientX - rect.left) / rect.width - 0.5) * 4}deg`)
          node.style.setProperty('--rx', `${(0.5 - (event.clientY - rect.top) / rect.height) * 4}deg`)
        }}
        onPointerLeave={(event) => {
          event.currentTarget.style.removeProperty('--ry')
          event.currentTarget.style.removeProperty('--rx')
        }}
      >
        {/* Only the visible theme loads initially. Keep the last loaded image
            underneath the controls until the other theme is ready. */}
        <img
          src={instrumentArtwork.light}
          alt=''
          loading={dark ? 'lazy' : 'eager'}
          fetchPriority={dark ? 'auto' : 'high'}
          width={size[0]}
          height={size[1]}
          data-hardware='light'
          className={dayReady && !nightReady ? undefined : css({ _dark: { display: 'none' } })}
        />
        <img
          src={instrumentArtwork.dark}
          alt=''
          loading={dark ? 'eager' : 'lazy'}
          fetchPriority={dark ? 'high' : 'auto'}
          width={size[0]}
          height={size[1]}
          data-hardware='dark'
          className={nightReady && !dayReady ? undefined : css({ display: 'none', _dark: { display: 'block' } })}
        />
        <svg
          aria-hidden='true'
          viewBox={`0 0 ${size.join(' ')}`}
          className={css({ inset: '0', position: 'absolute', boxSize: 'full', pointerEvents: 'none' })}
        >
          <defs>
            <filter id={edgeId}>
              <feGaussianBlur stdDeviation={feather} />
            </filter>
            <mask id={wellsId} maskUnits='userSpaceOnUse' x='0' y='0' width={size[0]} height={size[1]}>
              {pressed && (
                <rect
                  filter={`url(#${edgeId})`}
                  fill='white'
                  transform={`matrix(${[...masks[pressed].matrix, ...masks[pressed].center].join(' ')})`}
                  x={-(masks[pressed].size[0] ?? 0) / 2}
                  y={-(masks[pressed].size[1] ?? 0) / 2}
                  width={masks[pressed].size[0]}
                  height={masks[pressed].size[1]}
                  rx={masks[pressed].radius}
                />
              )}
            </mask>
          </defs>
          <g mask={`url(#${wellsId})`}>
            {hydrated && visible && (
              <image
                href={dark ? '/images/devices/nl-night-pressed.webp' : '/images/devices/nl-day-pressed.webp'}
                width={size[0]}
                height={size[1]}
              />
            )}
          </g>
          <g transform={`matrix(${[...knob.matrix, ...knob.center].join(' ')})`}>
            <g
              data-needle=''
              className={css({ strokeWidth: '1.7', stroke: 'currentColor' })}
              style={{ transform: `rotate(${knob.sweep * (active / Math.max(1, count - 1) - 0.5)}deg)` }}
            >
              <rect {...knob.needle} fill='#ff5a18' />
            </g>
          </g>
        </svg>
        <button
          type='button'
          style={placement(size, controls.etch)}
          className={css({ minHeight: '[1.625rem]' })}
          aria-label={extra === 'boat' ? devices.nl01.code : `${devices.nl01.code} · ${m.studio_boat()}`}
          title={extra === 'boat' ? devices.nl01.code : `${devices.nl01.code} · ${m.studio_boat()}`}
          aria-pressed={extra === 'boat'}
          onClick={() => {
            select(mode, extra === 'boat' ? null : 'boat')
          }}
        />
        <button
          type='button'
          style={placement(size, controls.screen)}
          className={css({ borderRadius: '[6%]', overflow: 'hidden' })}
          aria-label={keyLabels.play}
          title={keyLabels.play}
          onClick={play}
        >
          <canvas className={css({ boxSize: 'full' })} ref={screenRef} width='900' height='534' />
        </button>
        <RotaryDial
          label={dial}
          active={active}
          count={count}
          value={channel === 'boat' ? `${active * 10}%` : name}
          style={placement(size, knob)}
          choose={choose}
          play={play}
          angleStep={extra === 'boat' ? 0.35 : 1.05}
          travel={extra === 'boat' ? 0.19 : 0.46}
          minimum={extra === 'boat' ? 12 : 26}
        />

        {(['prev', 'next', 'play', 'grille'] as const).map((key) => {
          if (key === 'grille') {
            const grilleLabel =
              extra === 'fm' ? `${m.common_labels_close()} · ${devices.nl01.code} FM` : `${devices.nl01.code} FM`

            return (
              <button
                key={key}
                type='button'
                style={placement(size, controls.grille)}
                aria-label={grilleLabel}
                title={grilleLabel}
                className={css({ borderRadius: 'lg', minHeight: '10' })}
                aria-pressed={extra === 'fm'}
                onClick={() => {
                  select(mode, extra === 'fm' ? null : 'fm')
                }}
              />
            )
          }

          return (
            <button
              key={key}
              type='button'
              className={css({ borderRadius: '[14%]' })}
              style={placement(size, controls[key])}
              aria-label={keyLabels[key]}
              title={keyLabels[key]}
              onPointerDown={(event) => {
                if (event.isPrimary && event.button === 0) press(key)
              }}
              onKeyDown={(event) => {
                if (event.key !== ' ' && event.key !== 'Enter') return
                if (event.repeat) event.preventDefault()
                else press(key)
              }}
              onKeyUp={(event) => {
                if (event.key === ' ' || event.key === 'Enter') lift(key)
              }}
              onBlur={() => {
                lift(key, true)
              }}
              onPointerCancel={() => {
                lift(key, true)
              }}
              onPointerLeave={() => {
                lift(key, true)
              }}
              onPointerUp={() => {
                lift(key)
              }}
              onClick={(event) => {
                const current = pressRef.current
                if (current?.key === key && !current.clicked) {
                  current.clicked = true
                  if (!current.active) pressRef.current = null
                } else if (event.detail === 0) {
                  press(key)
                  if (pressRef.current) pressRef.current.clicked = true
                  lift(key)
                }
                if (key === 'play') play()
                else choose(active + (key === 'next' ? 1 : -1))
              }}
            />
          )
        })}
      </fieldset>
      <div
        data-deck=''
        className={css({ display: 'flex', alignItems: 'center', justifyContent: 'center', maxWidth: 'full' })}
      >
        <fieldset
          aria-label={devices.nl01.code}
          data-channels=''
          className={css({ display: 'flex', alignItems: 'center' })}
        >
          {modes.map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              type='button'
              aria-pressed={channel === id}
              onClick={() => {
                select(id)
              }}
            >
              <Icon />
              <span>{label()}</span>
            </button>
          ))}
        </fieldset>
        <span data-divider='' className={css({ width: 'px', height: '5', backgroundColor: 'border' })} />
        <Tooltip>
          <TooltipTrigger
            type='button'
            aria-label={m.studio_clicks()}
            aria-pressed={hydrated && clicks}
            onClick={() => {
              recordInteraction()
              player.setClicks(!clicks)
              setClicks(player.clicks)
              preference('nl.clicks', player.clicks ? 'on' : 'off')
            }}
          >
            {hydrated && clicks ? <Volume2Icon aria-hidden='true' /> : <VolumeXIcon aria-hidden='true' />}
          </TooltipTrigger>
          <TooltipContent side='bottom'>{m.studio_clicks()}</TooltipContent>
        </Tooltip>
      </div>
      <output className={css({ srOnly: true })}>{audioError ? m.studio_sound_error() : name}</output>
      <Dialog
        open={panel.open}
        onOpenChange={(open) => {
          setPanel({ ...panel, open })
        }}
        onOpenChangeComplete={(open) => {
          if (!open && focusModeRef.current) {
            focusModeRef.current = false
            machineRef.current?.parentElement
              ?.querySelector<HTMLButtonElement>('[data-channels] [aria-pressed=true]')
              ?.focus()
          }
        }}
      >
        <DialogContent
          variant='panel'
          data-instrument-panel={panel.kind}
          showCloseButton={false}
          className={css({
            display: 'block',
            borderRadius: 'dialog',
            borderWidth: '1px',
            maxWidth: '[33rem]',
            width: '[min(92vw, 100vw - 38px)]',
            maxHeight: '[88dvh]',
            paddingInline: '[1.9rem]',
            paddingBottom: '8',
            paddingTop: '[1.65rem]',
            color: 'foreground',
            fontSize: 'md',
            lineHeight: 'body',
            backgroundColor: 'background',
            overflow: 'auto',
            '@media (width < 561px)': { padding: '[1.4rem]' },
            sm: { maxWidth: '[33rem]' },
          })}
        >
          <DialogClose
            aria-label={m.common_labels_close()}
            className={css({
              display: 'grid',
              position: 'absolute',
              right: '4',
              top: '4',
              borderRadius: 'lg',
              boxSize: '10',
              placeItems: 'center',
              _hover: { backgroundColor: 'muted' },
            })}
          >
            <XIcon aria-hidden='true' className={css({ strokeWidth: '1.7', boxSize: '[1.2rem]' })} />
          </DialogClose>
          <DialogTitle className={infoHeading}>
            {panel.kind === 'report' ? m.studio_overview() : devices.nl01.code}
          </DialogTitle>

          {panel.kind === 'report' ? (
            <>
              <div className={css({ display: 'grid', borderTopWidth: '1px', marginBlock: '[1.4rem]' })}>
                {metrics.map(([label, value, provider, query, url], index) => {
                  const checked = query.data && 'checkedAt' in query.data ? query.data.checkedAt : query.dataUpdatedAt
                  const unavailable = query.data === null ? m.common_not_connected() : m.nav_unavailable()

                  return (
                    <div
                      key={label}
                      aria-current={index === active || undefined}
                      className={css({
                        display: 'grid',
                        position: 'relative',
                        gap: '[.6rem]',
                        alignItems: 'center',
                        gridTemplateColumns: '1fr auto',
                        borderBottomWidth: '1px',
                        minHeight: '[4.25rem]',
                        '&[aria-current=true]': {
                          _before: {
                            position: 'absolute',
                            left: '-3.25',
                            borderRadius: '[3px]',
                            width: '1',
                            height: '5',
                            backgroundColor: 'var(--orange)',
                            content: '""',
                          },
                        },
                        '@media (width < 561px)': { minHeight: '[4.5rem]' },
                      })}
                    >
                      <div
                        className={css({
                          '& > a': { display: 'block', fontWeight: '[520]', textUnderlineOffset: '3px' },
                          '& > a:hover': { textDecorationLine: 'underline' },
                        })}
                      >
                        {url === '/blog' ? (
                          <Link to='/blog'>{label}</Link>
                        ) : (
                          <ExternalLink href={url}>{label}</ExternalLink>
                        )}
                        <small className={css({ display: 'block', color: 'muted-foreground', fontSize: '[.81rem]' })}>
                          {provider}
                          {value &&
                            checked > 0 &&
                            ` · ${m.dashboard_checked()} ${new Date(checked).toLocaleString(locale, { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })}`}
                        </small>
                      </div>
                      <output
                        aria-busy={query.isPending}
                        data-metric-ready={query.isPending ? undefined : ''}
                        className={css(
                          { textAlign: 'right', '@media (width < 561px)': { maxWidth: '32' } },
                          value
                            ? {
                                fontFamily: 'mono',
                                fontSize: '[.97rem]',
                                fontWeight: 'emphasis',
                                lineHeight: 'normal',
                              }
                            : { color: 'muted-foreground', fontSize: '[.85rem]', lineHeight: 'normal' },
                        )}
                      >
                        {value ?? (query.isPending ? m.nav_loading() : unavailable)}
                      </output>
                    </div>
                  )
                })}
              </div>
              <div
                className={css({
                  display: 'flex',
                  gap: '[.82rem]',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  flexWrap: 'wrap',
                  '@media (width < 921px)': { gap: '2.5' },
                })}
              >
                <button
                  type='button'
                  className={cx(actionStyle, css({ _disabled: { cursor: 'wait', opacity: 0.55 } }))}
                  disabled={refreshing}
                  onClick={() => {
                    void Promise.all([total.refetch(), week.refetch(), github.refetch(), views.refetch()])
                  }}
                >
                  {refreshing ? m.nav_loading() : m.dashboard_refresh()}
                </button>
                <Link className={primaryActionStyle} to='/dashboard'>
                  {m.nav_dashboard()}
                </Link>
              </div>
            </>
          ) : (
            <>
              <p className={css({ marginTop: '4', color: 'copy', lineHeight: 'copy' })}>{m.studio_controls()}</p>
              {channel === 'music' && track && (
                <div
                  className={css({
                    display: 'flex',
                    gap: '3',
                    alignItems: 'center',
                    maxWidth: '[26.25rem]',
                    width: 'full',
                    marginInline: 'auto',
                    marginTop: '4',
                  })}
                >
                  <span className={css({ display: 'flex', gap: '1.5', alignItems: 'center', flexShrink: '0' })}>
                    <MusicIcon aria-hidden='true' className={css({ boxSize: '[1.3125rem]' })} /> Spotify
                  </span>
                  <ExternalLink
                    href={track.songUrl}
                    className={css({
                      display: 'flex',
                      gap: '2.75',
                      alignItems: 'center',
                      minWidth: '0',
                      fontSize: '[.9rem]',
                      lineHeight: 'control',
                      _hover: { '& strong': { textDecorationLine: 'underline' } },
                    })}
                  >
                    {track.imageUrl && (
                      <img
                        src={track.imageUrl}
                        referrerPolicy='no-referrer'
                        alt=''
                        width={54}
                        height={54}
                        className={css({ objectFit: 'contain', boxSize: '[3.375rem]' })}
                        onError={(event) => {
                          event.currentTarget.hidden = true
                        }}
                      />
                    )}
                    <span className={css({ minWidth: '0', overflowWrap: 'anywhere' })}>
                      <strong className={css({ display: 'block' })}>{track.title}</strong>
                      <small className={css({ display: 'block', color: 'muted-foreground', fontSize: '[.86rem]' })}>
                        {track.artist}
                      </small>
                    </span>
                  </ExternalLink>
                </div>
              )}
              {channel === 'clock' && (
                <fieldset
                  data-hour-format=''
                  aria-label={m.studio_change()}
                  className={css({
                    display: 'flex',
                    gap: '0.5',
                    borderRadius: 'lg',
                    borderWidth: '1px',
                    width: 'fit',
                    marginTop: '4',
                    padding: '0.5',
                    backgroundColor: 'muted',
                  })}
                >
                  {[12, 24].map((hours) => (
                    <button
                      key={hours}
                      type='button'
                      className={css({
                        borderRadius: '[6px]',
                        minWidth: '[3.6rem]',
                        minHeight: '8',
                        color: 'muted-foreground',
                        fontFamily: 'mono',
                        fontSize: '[.85rem]',
                        fontWeight: 'emphasis',
                        lineHeight: 'normal',
                        _hover: { color: 'foreground' },
                        _pressed: {
                          color: 'foreground',
                          backgroundColor: 'panel',
                          boxShadow: '[0 0 0 1px var(--edge)]',
                        },
                        _pointerCoarse: { minHeight: '11' },
                      })}
                      aria-pressed={hour12 === (hours === 12)}
                      onClick={() => {
                        if (hour12 !== (hours === 12)) play()
                      }}
                    >
                      {hours} h
                    </button>
                  ))}
                </fieldset>
              )}
              <button
                type='button'
                data-display-motion=''
                className={css({
                  display: 'flex',
                  gap: '4',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  borderBlockWidth: '1px',
                  width: 'full',
                  minHeight: '11',
                  marginTop: '[.9rem]',
                  fontWeight: '[520]',
                  textAlign: 'left',
                  _after: {
                    flexShrink: '0',
                    borderRadius: 'full',
                    width: '9',
                    height: '5',
                    backgroundColor: 'muted-foreground',
                    backgroundImage: '[radial-gradient(circle at 10px center, {colors.panel} 6px, transparent 7px)]',
                    content: '""',
                  },
                  _disabled: { cursor: 'default', color: 'muted-foreground' },
                  _pressed: {
                    _after: {
                      backgroundColor: 'foreground',
                      backgroundImage:
                        '[radial-gradient(circle at 26px center, {colors.background} 6px, transparent 7px)]',
                      content: '""',
                    },
                  },
                  '@media (forced-colors: active)': { _after: { borderWidth: '2px', content: '""' } },
                })}
                disabled={reduced}
                aria-pressed={!paused && !reduced}
                onClick={() => {
                  setPaused(!paused)
                }}
              >
                {m.studio_motion()}
              </button>
              <div data-modes='' className={css({ marginInline: '-2.5', marginTop: '4' })}>
                {modes.map(({ id, icon: Icon, label, description }) => (
                  <button
                    type='button'
                    key={id}
                    className={css({
                      display: 'flex',
                      gap: '[1.2rem]',
                      alignItems: 'center',
                      borderRadius: 'lg',
                      width: 'full',
                      paddingInline: '[.6rem]',
                      paddingBlock: '[.76rem]',
                      textAlign: 'left',
                      _hover: { backgroundColor: 'muted' },
                      _motionSafe: { _active: { translate: '[0 1px]' } },
                    })}
                    onClick={() => {
                      select(id)
                      focusModeRef.current = true
                      setPanel({ ...panel, open: false })
                    }}
                  >
                    <Icon
                      className={css({ flexShrink: '0', strokeWidth: '1.7', boxSize: '[1.2rem]', marginLeft: '1' })}
                    />
                    <span>
                      <b className={css({ display: 'block', fontWeight: '[560]' })}>{label()}</b>
                      <small className={css({ color: 'muted-foreground', fontSize: '[.89rem]' })}>
                        {description()}
                      </small>
                    </span>
                  </button>
                ))}
              </div>
              <p
                className={css({
                  borderTopWidth: '1px',
                  marginTop: '2',
                  paddingTop: '4',
                  color: 'copy',
                  fontSize: '[.89rem]',
                  lineHeight: 'copy',
                })}
              >
                {m.studio_secret_tip()}
              </p>
            </>
          )}
        </DialogContent>
      </Dialog>
    </div>
  )
}
