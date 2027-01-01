import '@nelsonlaidev/devices/nl01/instrument.css'

import type { ExtraChannel } from '@nelsonlaidev/devices/nl01'
import type { ProjectSummary } from '@/features/projects/types'

import { devices } from '@nelsonlaidev/devices'
import { InstrumentHardware } from '@nelsonlaidev/devices/nl01'
import { useInstrumentDisplay } from '@nelsonlaidev/devices/nl01/display'
import { createPlayer } from '@nelsonlaidev/devices/nl01/sound'
import { useDeviceEntry } from '@nelsonlaidev/devices/use-device-entry'
import { useInView } from '@nelsonlaidev/devices/use-in-view'
import { useReducedMotion } from '@nelsonlaidev/devices/use-reduced-motion'
import { Dialog, DialogClose, DialogContent, DialogTitle } from '@nelsonlaidev/ui/components/dialog'
import { ExternalLink } from '@nelsonlaidev/ui/components/external-link'
import { useTheme } from '@nelsonlaidev/ui/components/theme-provider'
import { Tooltip, TooltipContent, TooltipTrigger } from '@nelsonlaidev/ui/components/tooltip'
import { useQuery } from '@tanstack/react-query'
import { useHydrated } from '@tanstack/react-router'
import { ChartColumnIcon, ClockIcon, LayersIcon, MusicIcon, Volume2Icon, VolumeXIcon, XIcon } from 'lucide-react'
import { useEffect, useMemo, useRef, useState } from 'react'

import { infoHeading } from '@/features/pages/info-layout'
import { trackEvent } from '@/lib/analytics'
import { getSpotifyStatus } from '@/lib/get-spotify-status'
import { orpc } from '@/lib/orpc-client'
import { m } from '@/paraglide/messages'
import { getLocale } from '@/paraglide/runtime'

import { instrumentArtwork } from './instrument-artwork'
import { getMetricText, InstrumentReport, useInstrumentStats } from './instrument-stats'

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

function readPreference(key: string, expected: string) {
  if (import.meta.env.SSR) return false

  try {
    return localStorage.getItem(key) === expected
  } catch {
    return false
  }
}

function writePreference(key: string, value: string) {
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
  const [extra, setExtra] = useState<ExtraChannel | null>(null)
  const [positions, setPositions] = useState({ projects: 0, music: 0, stats: 0, clock: 0, boat: 5, fm: 0 })
  const [hour12, setHour12] = useState(() => readPreference('nl.clock', '12'))
  const [paused, setPaused] = useState(false)
  const [clicks, setClicks] = useState(() => readPreference('nl.clicks', 'on'))
  const dark = useTheme().resolvedTheme === 'dark'
  const hydrated = useHydrated()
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
  const stats = useInstrumentStats(visible && channel === 'stats')

  const music = { enabled: visible && channel === 'music', retry: false, meta: { errorHandledLocally: true } }
  const now = useQuery(orpc.spotify.nowPlaying.queryOptions({ ...music, staleTime: 30_000, refetchInterval: 30_000 }))
  const top = useQuery(
    orpc.spotify.topTracks.queryOptions({ ...music, staleTime: 3_600_000, refetchInterval: 3_600_000 }),
  )
  const tracks = top.data?.slice(0, 4) ?? []

  const count = Math.max(
    1,
    {
      projects: projects.length,
      music: 1 + Math.max(1, tracks.length),
      clock: cities.length,
      stats: stats.metrics.length,
      fm: player.compositions.length,
      boat: 11,
    }[channel],
  )
  const active = Math.min(count - 1, positions[channel])
  const project = projects[active]
  const [city, zone] = cities[active] ?? cities[0]
  const metric = stats.metrics[active] ?? stats.metrics[0]
  const metricValue = getMetricText(metric)

  const currentTrack = now.data?.isPlaying ? now.data : undefined
  const track = active ? tracks[active - 1] : currentTrack
  const feed = active ? top : now
  const empty = active ? m.studio_no_tracks() : m.nav_footer_spotify_idle()
  const unavailable = getSpotifyStatus(feed, empty)
  const song = track?.title ?? (feed.isPending ? m.nav_loading() : unavailable)
  const value = channel === 'music' ? song : metricValue

  const ranking = track ? `${m.studio_top()} #${active}` : m.studio_top()
  const titleByChannel = {
    projects: project?.title ?? m.projects_empty(),
    music: active ? ranking : m.studio_now(),
    stats: metric.label,
    clock: city(),
    boat: m.studio_boat(),
    fm: player.compositions[active]?.title ?? 'FM',
  }[channel]
  const title = boot ? m.common_hong_kong() : titleByChannel

  const modeLabel = modes.find((entry) => entry.id === mode)?.label()
  const dialLabel = {
    boat: `${m.studio_boat()} · ${m.studio_sail()}`,
    fm: `${m.studio_sampler()} · ${m.studio_switch_mix()}`,
    default: `${modeLabel} · ${m.studio_hint()}`,
  }[extra ?? 'default']
  const clockFormatter = useClockFormatter(getLocale(), zone, hour12)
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
  const name = detail ? `${titleByChannel} · ${detail}` : titleByChannel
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
    function sync(event: StorageEvent) {
      if (event.key === 'nl.clock' || event.key === null) setHour12(event.newValue === '12')
      if (event.key === 'nl.clicks' || event.key === null) setClicks(event.newValue === 'on')
    }
    globalThis.addEventListener('storage', sync)
    return () => {
      globalThis.removeEventListener('storage', sync)
    }
  }, [])

  useEffect(() => {
    player.setClicks(clicks)
  }, [clicks, player])

  useEffect(() => {
    return () => {
      player.dispose()
    }
  }, [player])

  useInstrumentDisplay({
    screenRef,
    display: {
      locale: getLocale(),
      soundError: m.studio_sound_error(),
      period: m.common_period(),
      boat: m.studio_boat(),
      firstWebsite: m.studio_first_website(),
      mode: boot ? 'clock' : channel,
      active: boot ? 0 : active,
      count,
      title,
      value,
      metricId: metric.id,
      source: metric.provider,
      missing: metric.value === undefined,
      track,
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
    void player.click(true)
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
    void player.click()
    if (channel === 'fm' && playing) {
      player.stop()
      void toggleLoop(next)
    }
    setPositions((old) => ({ ...old, [channel]: next }))
  }

  function play() {
    if (channel === 'projects' && !project) return
    recordInteraction()
    void player.click(true)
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
        writePreference('nl.clock', hour12 ? '24' : '12')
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

  return (
    <div data-instrument='' className='relative isolate grid min-w-0 justify-items-center self-center'>
      <div data-marks='' className='pointer-events-none absolute inset-0 [grid-area:1/1/2/2]' aria-hidden='true'>
        <b />
        <b />
        <b />
        <b />
      </div>
      <InstrumentHardware
        artwork={instrumentArtwork}
        hydrated={hydrated}
        dark={dark}
        boat={m.studio_boat()}
        close={m.common_labels_close()}
        machineRef={machineRef}
        screenRef={screenRef}
        visible={visible}
        dial={{ label: dialLabel, value: channel === 'boat' ? `${active * 10}%` : name, active, count, choose, play }}
        playDisabled={channel === 'projects' && !project}
        keyLabels={keyLabels}
        extra={extra}
        onExtraChange={(next) => {
          select(mode, next)
        }}
      />
      <div data-deck='' className='flex max-w-full items-center justify-center'>
        <fieldset aria-label={devices.nl01.code} data-channels='' className='flex items-center'>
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
        <span data-divider='' className='h-5 w-px bg-border' />
        <Tooltip>
          <TooltipTrigger
            type='button'
            aria-label={m.studio_clicks()}
            aria-pressed={hydrated && clicks}
            onClick={async () => {
              recordInteraction()
              const enabled = !clicks
              setClicks(enabled)
              writePreference('nl.clicks', enabled ? 'on' : 'off')
              setAudioError(false)

              player.setClicks(enabled)
              if (enabled && (await player.click(true)) === false) setAudioError(true)
            }}
          >
            {hydrated && clicks ? <Volume2Icon aria-hidden='true' /> : <VolumeXIcon aria-hidden='true' />}
          </TooltipTrigger>
          <TooltipContent side='bottom'>{m.studio_clicks()}</TooltipContent>
        </Tooltip>
      </div>
      <output className='sr-only'>{audioError ? m.studio_sound_error() : name}</output>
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
          className='block max-h-[88dvh] w-[min(92vw,100vw-38px)] max-w-132 overflow-auto rounded-dialog border bg-background px-[1.9rem] pt-[1.65rem] pb-8 text-base text-foreground max-[561px]:p-[1.4rem] sm:max-w-132'
        >
          <DialogClose
            aria-label={m.common_labels_close()}
            className='absolute top-4 right-4 grid size-10 place-items-center rounded-lg hover:bg-muted'
          >
            <XIcon aria-hidden='true' className='size-[1.2rem] stroke-[1.7]' />
          </DialogClose>
          <DialogTitle className={infoHeading}>
            {panel.kind === 'report' ? m.studio_overview() : devices.nl01.code}
          </DialogTitle>

          {panel.kind === 'report' ? (
            <InstrumentReport stats={stats} active={metric.id} />
          ) : (
            <>
              <p className='mt-4 leading-copy text-copy'>{m.studio_controls()}</p>
              {channel === 'music' && track && (
                <div className='mx-auto mt-4 flex w-full max-w-105 items-center gap-3'>
                  <span className='flex shrink-0 items-center gap-1.5'>
                    <MusicIcon aria-hidden='true' className='size-5.25' /> Spotify
                  </span>
                  <ExternalLink
                    href={track.songUrl}
                    className='flex min-w-0 items-center gap-2.75 text-detail/control hover:[&_strong]:underline'
                  >
                    {track.imageUrl && (
                      <img
                        src={track.imageUrl}
                        referrerPolicy='no-referrer'
                        alt=''
                        width={54}
                        height={54}
                        className='size-13.5 object-contain'
                        onError={(event) => {
                          event.currentTarget.hidden = true
                        }}
                      />
                    )}
                    <span className='min-w-0 wrap-anywhere'>
                      <strong className='block'>{track.title}</strong>
                      <small className='block text-[.86rem] text-muted-foreground'>{track.artist}</small>
                    </span>
                  </ExternalLink>
                </div>
              )}
              {channel === 'clock' && (
                <fieldset
                  data-hour-format=''
                  aria-label={m.studio_change()}
                  className='mt-4 flex w-fit gap-0.5 rounded-lg border bg-muted p-0.5'
                >
                  {[12, 24].map((hours) => (
                    <button
                      key={hours}
                      type='button'
                      className='min-h-8 min-w-[3.6rem] rounded-[6px] font-mono text-[.85rem]/[normal] font-emphasis text-muted-foreground hover:text-foreground aria-pressed:bg-panel aria-pressed:text-foreground aria-pressed:shadow-[0_0_0_1px_var(--edge)] pointer-coarse:min-h-11'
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
                className='mt-[.9rem] flex min-h-11 w-full items-center justify-between gap-4 border-y text-left font-[520] after:h-5 after:w-9 after:shrink-0 after:rounded-full after:bg-muted-foreground after:bg-[radial-gradient(circle_at_10px_center,var(--panel)_6px,transparent_7px)] disabled:cursor-default disabled:text-muted-foreground aria-pressed:after:bg-foreground aria-pressed:after:bg-[radial-gradient(circle_at_26px_center,var(--background)_6px,transparent_7px)] forced-colors:after:border-2'
                disabled={reduced}
                aria-pressed={!paused && !reduced}
                onClick={() => {
                  setPaused(!paused)
                }}
              >
                {m.studio_motion()}
              </button>
              <div data-modes='' className='-mx-2.5 mt-4'>
                {modes.map(({ id, icon: Icon, label, description }) => (
                  <button
                    type='button'
                    key={id}
                    className='flex w-full items-center gap-[1.2rem] rounded-lg px-[.6rem] py-[.76rem] text-left hover:bg-muted motion-safe:active:translate-y-px'
                    onClick={() => {
                      select(id)
                      focusModeRef.current = true
                      setPanel({ ...panel, open: false })
                    }}
                  >
                    <Icon className='ml-1 size-[1.2rem] shrink-0 stroke-[1.7]' />
                    <span>
                      <b className='block font-[560]'>{label()}</b>
                      <small className='text-[.89rem] text-muted-foreground'>{description()}</small>
                    </span>
                  </button>
                ))}
              </div>
              <p className='mt-2 border-t pt-4 text-[.89rem]/copy text-copy'>{m.studio_secret_tip()}</p>
            </>
          )}
        </DialogContent>
      </Dialog>
    </div>
  )
}
