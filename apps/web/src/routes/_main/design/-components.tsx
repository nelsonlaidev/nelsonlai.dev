import './-components.css'

import type { PanelControls, PanelLabels, PanelSettings, PanelState } from '@nelsonlaidev/devices/nl11'

import { devices } from '@nelsonlaidev/devices'
import { ControlPanel, PanelButton, sizeLabels } from '@nelsonlaidev/devices/nl11'
import { cn } from '@nelsonlaidev/ui/cn'
import { Badge } from '@nelsonlaidev/ui/components/badge'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@nelsonlaidev/ui/components/select'
import { Switch } from '@nelsonlaidev/ui/components/switch'
import { RotateCcwIcon, ShuffleIcon } from 'lucide-react'
import { useId, useRef, useState } from 'react'

import { UserAvatar } from '@/components/user-avatar'
import { avatarSeedCount } from '@/lib/pixel-avatar'
import { m } from '@/paraglide/messages'

import { componentRow, segment } from './-design'
import { DesignShowcase } from './-showcase'

const seeds = [0, 2, 4, 1, 6]

type DesignComponentsProps = {
  initial?: PanelSettings
  state: PanelState
  onChange: (state: PanelState) => void
}

export function DesignComponents(props: DesignComponentsProps) {
  const { initial, state, onChange } = props
  const controlsRef = useRef<PanelControls>(null)
  const [seed, setSeed] = useState(0)
  const styleId = useId()
  const iconId = useId()
  const title = `${devices.nl11.code} · ${m.design_panel_panel()}`

  const labels: PanelLabels = {
    dial: m.design_panel_style(),
    slider: m.design_panel_size(),
    key: m.design_panel_test(),
    switch: m.design_panel_show_icon(),
    styles: [
      m.design_panel_primary(),
      m.design_panel_secondary(),
      m.design_panel_outline(),
      m.design_panel_ghost(),
      m.design_panel_destructive(),
      m.design_panel_link(),
    ],
  }

  const styles = labels.styles.map((label, index) => ({ label, value: index as PanelSettings['variant'] }))

  return (
    <div data-nl=''>
      <div
        data-panel-preview=''
        className='mb-10 grid grid-cols-[minmax(0,1.3fr)_minmax(310px,1fr)] items-center gap-[clamp(1.5rem,5vw,5rem)] max-[811px]:grid-cols-1 max-[811px]:gap-4'
      >
        <ControlPanel
          className='m-auto max-w-140 max-[811px]:max-w-107.5'
          controlsRef={controlsRef}
          labels={labels}
          title={title}
          initial={initial}
          onChange={onChange}
          state={state}
        />

        <div className='min-w-0 max-[811px]:m-auto max-[811px]:w-[min(100%,520px)]'>
          <div className='flex min-h-12.75 items-center justify-between gap-3 text-compact max-[811px]:min-h-14'>
            <h3 className='text-[1.25rem] font-[560] tracking-subheading'>{title}</h3>
            <button
              type='button'
              title={m.common_reset()}
              aria-label={m.common_reset()}
              className='grid size-10 shrink-0 place-items-center rounded-[8px] hover:bg-muted'
              onClick={() => controlsRef.current?.reset()}
            >
              <RotateCcwIcon aria-hidden='true' className='size-4.5' strokeWidth={1.7} />
            </button>
          </div>
          <p className='mt-1 mb-[1.2rem] text-body/[1.6] text-pretty text-copy'>{m.design_panel_intro()}</p>

          <div className='mb-[.65rem] grid min-h-24 place-items-center rounded-[12px] bg-[color-mix(in_srgb,var(--muted)_48%,var(--background))]'>
            <PanelButton
              controlsRef={controlsRef}
              state={state}
              save={m.design_panel_save()}
              busy={m.design_loading()}
              done={m.design_panel_done()}
            />
          </div>

          <div className='flex min-h-12.75 items-center justify-between gap-3 text-compact max-[811px]:min-h-14'>
            <label htmlFor={styleId}>{labels.dial}</label>
            <Select
              value={state.variant}
              items={styles}
              onValueChange={(variant) => {
                if (variant !== null) controlsRef.current?.set({ variant })
              }}
            >
              <SelectTrigger id={styleId} className='max-w-[62%]'>
                <SelectValue />
                {/* Reserve the widest label so the control stays put as the dial turns. */}
                {styles.map(({ label, value }) => (
                  <span key={value} aria-hidden='true' className='invisible'>
                    {label}
                  </span>
                ))}
              </SelectTrigger>
              <SelectContent align='end'>
                {styles.map(({ label, value }) => (
                  <SelectItem key={value} value={value}>
                    {label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className='flex min-h-12.75 items-center justify-between gap-3 border-t text-compact max-[811px]:min-h-14'>
            <span>{labels.slider}</span>
            <fieldset
              aria-label={labels.slider}
              className='flex shrink-0 items-center gap-0.5 rounded-[10px] bg-muted p-0.75'
            >
              {sizeLabels.map((label, size) => (
                <button
                  type='button'
                  key={label}
                  aria-pressed={state.size === size}
                  className={cn(segment, 'max-[811px]:min-h-9.5')}
                  onClick={() => controlsRef.current?.set({ size: size as PanelSettings['size'] })}
                >
                  {label}
                </button>
              ))}
            </fieldset>
          </div>

          <label
            htmlFor={iconId}
            className='flex min-h-12.75 items-center justify-between gap-3 border-t text-compact max-[811px]:min-h-14'
          >
            {labels.switch}
            <Switch id={iconId} checked={state.icon} onCheckedChange={(icon) => controlsRef.current?.set({ icon })} />
          </label>
        </div>
      </div>

      <DesignShowcase />

      <div className={componentRow}>
        <h3>{m.design_panel_badges()}</h3>
        <div className='flex flex-wrap items-center gap-[.65rem]'>
          {(
            [
              ['neutral', m.design_panel_default()],
              ['info', m.design_panel_info()],
              ['success', m.design_panel_success()],
              ['warning', m.design_panel_warning()],
              ['danger', m.common_error()],
            ] as const
          ).map(([tone, label]) => (
            <Badge
              variant={tone}
              key={tone}
              data-tone={tone}
              className='h-auto overflow-visible rounded-[7px] transition-none'
            >
              <span className='size-[.5em] rounded-full bg-current' />
              {label}
            </Badge>
          ))}
        </div>
      </div>

      <div className={componentRow}>
        <h3>{m.design_panel_avatars()}</h3>
        <div className='flex flex-wrap items-center gap-5 max-[481px]:gap-2.5'>
          <div aria-hidden='true' className='flex flex-wrap items-center gap-[.65rem] max-[481px]:gap-1.5'>
            {seeds.map((offset, index) => (
              <UserAvatar
                key={offset}
                name=''
                className='aspect-square h-auto rounded-[22%] max-[481px]:max-w-[10.5vw]'
                avatarSeed={(seed + offset) % avatarSeedCount}
                style={{ width: 32 + index * 6 }}
              />
            ))}
          </div>
          <button
            type='button'
            title={m.design_panel_shuffle()}
            aria-label={m.design_panel_shuffle()}
            className='grid size-10 shrink-0 place-items-center rounded-[8px] hover:bg-muted'
            onClick={() => {
              setSeed((current) => (current + 13) % avatarSeedCount)
            }}
          >
            <ShuffleIcon aria-hidden='true' className='size-4.5' strokeWidth={1.7} />
          </button>
        </div>
      </div>
    </div>
  )
}
