import './-components.css'

import type { PanelControls, PanelLabels, PanelSettings, PanelState } from '@detent/ui/components/control-panel'

import { Badge } from '@detent/ui/components/badge'
import { ControlPanel, PanelButton, sizeLabels } from '@detent/ui/components/control-panel'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@detent/ui/components/select'
import { Switch } from '@detent/ui/components/switch'
import { css, cx } from '@detent/ui/css'
import { RotateCcwIcon, ShuffleIcon } from 'lucide-react'
import { useId, useRef, useState } from 'react'

import { UserAvatar } from '@/components/user-avatar'
import { devices } from '@/lib/devices'
import { visitorColors, visitorSprites } from '@/lib/pixel-avatar'
import { m } from '@/paraglide/messages'

import { componentRow, segment } from './-design'
import { DesignShowcase } from './-showcase'

const seeds = [0, 2, 4, 1, 6]
const avatarCount = visitorSprites.length * visitorColors.length
const auxiliary = css({
  display: 'grid',
  flexShrink: '0',
  borderRadius: '[8px]',
  boxSize: '10',
  placeItems: 'center',
  _hover: { backgroundColor: 'muted' },
})
const line = css({
  display: 'flex',
  gap: '3',
  alignItems: 'center',
  justifyContent: 'space-between',
  minHeight: '[51px]',
  fontSize: '[.94rem]',
  '@media (width < 811px)': { minHeight: '14' },
})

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
        className={css({
          display: 'grid',
          gap: '[clamp(1.5rem, 5vw, 5rem)]',
          alignItems: 'center',
          gridTemplateColumns: 'minmax(0, 1.3fr) minmax(310px, 1fr)',
          marginBottom: '10',
          '@media (width < 811px)': { gap: '4', gridTemplateColumns: 'repeat(1, minmax(0, 1fr))' },
        })}
      >
        <ControlPanel
          className={css({
            maxWidth: '[35rem]',
            margin: 'auto',
            '@media (width < 811px)': { maxWidth: '[26.875rem]' },
          })}
          controlsRef={controlsRef}
          labels={labels}
          title={m.design_panel_panel()}
          initial={initial}
          onChange={onChange}
          state={state}
        />

        <div
          className={css({ minWidth: '0', '@media (width < 811px)': { width: '[min(100%, 520px)]', margin: 'auto' } })}
        >
          <div className={line}>
            <h3 className={css({ fontSize: '[1.25rem]', fontWeight: '[560]', letterSpacing: 'subheading' })}>
              {devices.nl11.code} · {m.design_panel_panel()}
            </h3>
            <button
              type='button'
              title={m.common_reset()}
              aria-label={m.common_reset()}
              className={auxiliary}
              onClick={() => controlsRef.current?.reset()}
            >
              <RotateCcwIcon aria-hidden='true' className={css({ boxSize: '4.5' })} strokeWidth={1.7} />
            </button>
          </div>
          <p
            className={css({
              marginBottom: '[1.2rem]',
              marginTop: '1',
              color: 'copy',
              textWrap: 'pretty',
              fontSize: '[.95rem]',
              lineHeight: '[1.6]',
            })}
          >
            {m.design_panel_intro()}
          </p>

          <div
            className={css({
              display: 'grid',
              borderRadius: '[12px]',
              minHeight: '24',
              marginBottom: '[.65rem]',
              backgroundColor: '[color-mix(in srgb, {colors.muted} 48%, {colors.background})]',
              placeItems: 'center',
            })}
          >
            <PanelButton
              controlsRef={controlsRef}
              state={state}
              save={m.design_panel_save()}
              busy={m.design_loading()}
              done={m.design_panel_done()}
            />
          </div>

          <div className={line}>
            <label htmlFor={styleId}>{labels.dial}</label>
            <Select
              value={state.variant}
              items={styles}
              onValueChange={(variant) => {
                if (variant !== null) controlsRef.current?.set({ variant })
              }}
            >
              <SelectTrigger id={styleId} className={css({ maxWidth: '[62%]' })}>
                <SelectValue />
                {/* Reserve the widest label so the control stays put as the dial turns. */}
                {styles.map(({ label, value }) => (
                  <span key={value} aria-hidden='true' className={css({ visibility: 'hidden' })}>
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

          <div className={cx(line, css({ borderTopWidth: '1px' }))}>
            <span>{labels.slider}</span>
            <fieldset
              aria-label={labels.slider}
              className={css({
                display: 'flex',
                gap: '0.5',
                alignItems: 'center',
                flexShrink: '0',
                borderRadius: '[10px]',
                padding: '0.75',
                backgroundColor: 'muted',
              })}
            >
              {sizeLabels.map((label, size) => (
                <button
                  type='button'
                  key={label}
                  aria-pressed={state.size === size}
                  className={css(segment, { '@media (width < 811px)': { minHeight: '[2.375rem]' } })}
                  onClick={() => controlsRef.current?.set({ size: size as PanelSettings['size'] })}
                >
                  {label}
                </button>
              ))}
            </fieldset>
          </div>

          <label htmlFor={iconId} className={cx(line, css({ borderTopWidth: '1px' }))}>
            {labels.switch}
            <Switch id={iconId} checked={state.icon} onCheckedChange={(icon) => controlsRef.current?.set({ icon })} />
          </label>
        </div>
      </div>

      <DesignShowcase />

      <div className={componentRow}>
        <h3>{m.design_panel_badges()}</h3>
        <div className={css({ display: 'flex', gap: '[.65rem]', alignItems: 'center', flexWrap: 'wrap' })}>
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
              className={css({
                borderRadius: '[7px]',
                height: 'auto',
                overflow: 'visible',
                transitionProperty: 'none',
              })}
            >
              <span className={css({ borderRadius: 'full', boxSize: '[.5em]', backgroundColor: 'currentColor' })} />
              {label}
            </Badge>
          ))}
        </div>
      </div>

      <div className={componentRow}>
        <h3>{m.design_panel_avatars()}</h3>
        <div
          className={css({
            display: 'flex',
            gap: '5',
            alignItems: 'center',
            flexWrap: 'wrap',
            '@media (width < 481px)': { gap: '2.5' },
          })}
        >
          <div
            aria-hidden='true'
            className={css({
              display: 'flex',
              gap: '[.65rem]',
              alignItems: 'center',
              flexWrap: 'wrap',
              '@media (width < 481px)': { gap: '1.5' },
            })}
          >
            {seeds.map((offset, index) => (
              <UserAvatar
                key={offset}
                name=''
                className={css({
                  aspectRatio: 'square',
                  borderRadius: '[22%]',
                  height: 'auto',
                  '@media (width < 481px)': { maxWidth: '[10.5vw]' },
                })}
                avatarSeed={(seed + offset) % avatarCount}
                style={{ width: 32 + index * 6 }}
              />
            ))}
          </div>
          <button
            type='button'
            title={m.design_panel_shuffle()}
            aria-label={m.design_panel_shuffle()}
            className={auxiliary}
            onClick={() => {
              setSeed((current) => (current + 13) % avatarCount)
            }}
          >
            <ShuffleIcon aria-hidden='true' className={css({ boxSize: '4.5' })} strokeWidth={1.7} />
          </button>
        </div>
      </div>
    </div>
  )
}
