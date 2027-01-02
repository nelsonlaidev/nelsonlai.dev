import './-panel.css'

import type { PanelLabels, PanelSettings, useControlPanel } from '@nelsonlaidev/devices/nl11'

import { devices } from '@nelsonlaidev/devices'
import { ControlPanel, initialPanel, PanelButton, sizeLabels } from '@nelsonlaidev/devices/nl11'
import { cn } from '@nelsonlaidev/ui/cn'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@nelsonlaidev/ui/components/select'
import { Switch } from '@nelsonlaidev/ui/components/switch'
import { RotateCcwIcon } from 'lucide-react'
import { useId } from 'react'

import { m } from '@/paraglide/messages'

const segment =
  'grid place-items-center h-8 min-w-9 rounded-[7px] px-[.6rem] text-[.91rem] font-[520] text-muted-foreground aria-pressed:bg-popover aria-pressed:text-foreground aria-pressed:shadow-[0_1px_4px_#00000016,0_0_0_1px_var(--rim)]'

export function DevicePanel(props: ReturnType<typeof useControlPanel>) {
  const { state, onChange, onTest } = props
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
    <div
      data-panel-preview=''
      className='grid grid-cols-[minmax(0,1.3fr)_minmax(310px,1fr)] items-center gap-[clamp(1.5rem,5vw,5rem)] max-[811px]:grid-cols-1 max-[811px]:gap-4'
    >
      <ControlPanel
        className='m-auto max-w-140 max-[811px]:max-w-107.5'
        onTest={onTest}
        labels={labels}
        title={title}
        onChange={onChange}
        state={state}
      />

      <div className='min-w-0 max-[811px]:m-auto max-[811px]:w-[min(100%,520px)]'>
        <div className='flex min-h-12.75 items-center justify-between gap-3 text-compact max-[811px]:min-h-14'>
          <h2 className='text-[1.25rem] font-[560] tracking-subheading'>{title}</h2>
          <button
            type='button'
            title={m.common_reset()}
            aria-label={m.common_reset()}
            className='grid size-10 shrink-0 place-items-center rounded-[8px] hover:bg-muted'
            onClick={() => {
              onChange(initialPanel)
            }}
          >
            <RotateCcwIcon aria-hidden='true' className='size-4.5' strokeWidth={1.7} />
          </button>
        </div>
        <p className='mt-1 mb-[1.2rem] text-body/[1.6] text-pretty text-copy'>{m.design_panel_intro()}</p>

        <div className='mb-[.65rem] grid min-h-24 place-items-center rounded-[12px] bg-[color-mix(in_srgb,var(--muted)_48%,var(--background))]'>
          <PanelButton
            onTest={onTest}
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
              if (variant !== null) onChange({ variant })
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
                onClick={() => {
                  onChange({ size: size as PanelSettings['size'] })
                }}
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
          <Switch
            id={iconId}
            checked={state.icon}
            onCheckedChange={(icon) => {
              onChange({ icon })
            }}
          />
        </label>
      </div>
    </div>
  )
}
