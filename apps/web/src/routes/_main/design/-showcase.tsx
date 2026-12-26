import { Button } from '@detent/ui/components/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@detent/ui/components/dialog'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@detent/ui/components/dropdown-menu'
import { Input } from '@detent/ui/components/input'
import { InputGroup, InputGroupAddon, InputGroupTextarea } from '@detent/ui/components/input-group'
import {
  Popover,
  PopoverContent,
  PopoverDescription,
  PopoverTitle,
  PopoverTrigger,
} from '@detent/ui/components/popover'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@detent/ui/components/select'
import { Skeleton } from '@detent/ui/components/skeleton'
import { Slider } from '@detent/ui/components/slider'
import { Switch } from '@detent/ui/components/switch'
import { toast } from '@detent/ui/components/toast'
import { Tooltip, TooltipContent, TooltipTrigger } from '@detent/ui/components/tooltip'
import { css } from '@detent/ui/css'
import { useHydrated } from '@tanstack/react-router'
import { CheckCircleIcon, ChevronDownIcon, CopyIcon, InfoIcon, RotateCcwIcon } from 'lucide-react'
import { useEffect, useEffectEvent, useId, useState } from 'react'

import { copyText } from '@/components/clipboard'
import { UserAvatar } from '@/components/user-avatar'
import { m } from '@/paraglide/messages'

import { componentRow } from './-design'

const defaults = { name: '', message: '', avatar: true, border: true, radius: 12, ink: false, tone: 'neutral' }

export function DesignShowcase() {
  const hydrated = useHydrated()
  const [sample, setSample] = useState(defaults)
  const [loading, setLoading] = useState(false)
  const colorId = useId()
  const toneId = useId()
  const tones = [
    { value: 'neutral', label: m.design_panel_default() },
    { value: 'success', label: m.design_panel_success() },
    { value: 'warning', label: m.design_panel_warning() },
  ]

  const notice = sample.tone === 'warning' ? m.design_panel_warning() : m.design_showcase_ready()

  const notify = useEffectEvent(() => {
    toast.add({ type: sample.tone === 'neutral' ? 'info' : sample.tone, title: notice })
  })

  useEffect(() => {
    if (!loading) return
    const timer = setTimeout(() => {
      setLoading(false)
      notify()
    }, 1400)
    return () => {
      clearTimeout(timer)
    }
  }, [loading])

  const preview = (
    <div
      className={css(
        {
          display: 'flex',
          gap: '3',
          alignItems: 'center',
          borderWidth: '1px',
          minWidth: '0',
          padding: '4',
          backgroundColor: 'panel',
        },
        !sample.border && { borderColor: 'transparent' },
      )}
      style={{ borderRadius: sample.radius }}
    >
      {sample.avatar && (
        <UserAvatar id={sample.name || 'NL–11'} name={sample.name || 'Nelson Lai'} className={css({ boxSize: '10' })} />
      )}
      <div className={css({ flex: '1', minWidth: '0', overflowWrap: 'anywhere' })}>
        <div className={css({ display: 'flex', gap: '2', alignItems: 'center', fontWeight: 'medium' })}>
          <span
            aria-hidden='true'
            className={css(
              { flexShrink: '0', borderRadius: 'full', boxSize: '2' },
              sample.ink ? { backgroundColor: 'foreground' } : { backgroundColor: 'signal' },
            )}
          />
          {sample.name.trim() || 'Nelson Lai'}
        </div>
        <p
          className={css({
            marginTop: '0.5',
            color: 'muted-foreground',
            fontSize: 'sm',
            lineHeight: 'sm',
            whiteSpace: 'pre-wrap',
          })}
        >
          {sample.message.trim() || m.design_showcase_ready()}
        </p>
      </div>
    </div>
  )

  return (
    <>
      <div className={componentRow}>
        <h3>{m.design_showcase_controls()}</h3>
        <div
          className={css({
            display: 'grid',
            gap: '4',
            minWidth: '0',
            fontSize: 'sm',
            lineHeight: 'sm',
            sm: { alignItems: 'center', columnGap: '8', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))' },
          })}
        >
          <div>
            <div className={css({ display: 'flex', alignItems: 'center', columnGap: '5', flexWrap: 'wrap' })}>
              <label className={css({ display: 'flex', gap: '2', alignItems: 'center', minHeight: '11' })}>
                <Switch
                  checked={sample.avatar}
                  onCheckedChange={(avatar) => {
                    setSample({ ...sample, avatar })
                  }}
                />
                {m.design_showcase_avatar()}
              </label>
              <label className={css({ display: 'flex', gap: '2', alignItems: 'center', minHeight: '11' })}>
                <input
                  type='checkbox'
                  className={css({ boxSize: '4', accentColor: 'foreground' })}
                  checked={sample.border}
                  onChange={(event) => {
                    setSample({ ...sample, border: event.target.checked })
                  }}
                />
                {m.design_showcase_border()}
              </label>
            </div>
            <fieldset
              className={css({ display: 'flex', columnGap: '5', flexWrap: 'wrap' })}
              aria-label={m.design_color()}
            >
              {[m.design_signal(), m.design_ink()].map((label, index) => (
                <label
                  key={label}
                  className={css({ display: 'flex', gap: '2', alignItems: 'center', minHeight: '11' })}
                >
                  <input
                    type='radio'
                    name={colorId}
                    className={css({ boxSize: '4', accentColor: 'foreground' })}
                    checked={sample.ink === Boolean(index)}
                    onChange={() => {
                      setSample({ ...sample, ink: Boolean(index) })
                    }}
                  />
                  {label}
                </label>
              ))}
            </fieldset>
            <Slider
              className={css({ marginTop: '2' })}
              label={m.design_radius()}
              unit='px'
              min={0}
              max={28}
              value={sample.radius}
              onValueChange={(radius) => {
                setSample({ ...sample, radius })
              }}
            />
          </div>
          <div className={css({ borderRadius: 'xl', minWidth: '0', padding: '5', backgroundColor: 'muted/60' })}>
            {preview}
          </div>
        </div>
      </div>

      <div className={componentRow}>
        <h3>{m.design_showcase_forms()}</h3>
        <div
          className={css({
            display: 'grid',
            gap: '4',
            minWidth: '0',
            fontSize: 'sm',
            lineHeight: 'sm',
            sm: { gridTemplateColumns: 'repeat(2, minmax(0, 1fr))' },
          })}
        >
          <label className={css({ display: 'grid', gap: '2', minWidth: '0' })}>
            {m.account_display_name()}
            <Input
              autoComplete='off'
              maxLength={40}
              disabled={!hydrated}
              placeholder='Nelson Lai'
              value={sample.name}
              onChange={(event) => {
                setSample({ ...sample, name: event.target.value })
              }}
            />
          </label>
          <div className={css({ display: 'grid', gap: '2', minWidth: '0' })}>
            <label htmlFor={toneId}>{m.admin_status()}</label>
            <Select
              items={tones}
              value={sample.tone}
              onValueChange={(tone) => {
                if (tone) setSample({ ...sample, tone })
              }}
            >
              <SelectTrigger id={toneId} className={css({ width: 'full' })}>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {tones.map((item) => (
                  <SelectItem key={item.value} value={item.value}>
                    {item.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <InputGroup className={css({ sm: { gridColumn: 'span 2 / span 2' } })}>
            <InputGroupTextarea
              aria-label={m.design_showcase_message()}
              disabled={!hydrated}
              maxLength={120}
              placeholder={m.guestbook_placeholder()}
              value={sample.message}
              onChange={(event) => {
                setSample({ ...sample, message: event.target.value })
              }}
            />
            <InputGroupAddon
              align='block-end'
              className={css({ justifyContent: 'flex-end', fontFamily: 'mono', fontSize: 'xs', lineHeight: 'xs' })}
            >
              {sample.message.length}/120
            </InputGroupAddon>
          </InputGroup>
        </div>
      </div>

      <div className={componentRow}>
        <h3>{m.design_showcase_overlays()}</h3>
        <div className={css({ display: 'flex', gap: '2', alignItems: 'center', minWidth: '0', flexWrap: 'wrap' })}>
          <DropdownMenu>
            <DropdownMenuTrigger render={<Button variant='outline' />}>
              {m.design_showcase_menu()}
              <ChevronDownIcon aria-hidden='true' />
            </DropdownMenuTrigger>
            <DropdownMenuContent align='start'>
              <DropdownMenuItem
                onClick={() => {
                  void copyText(new URL('#components', location.href).href, m.success_link_copied())
                }}
              >
                <CopyIcon aria-hidden='true' />
                {m.common_copy_url()}
              </DropdownMenuItem>
              <DropdownMenuItem
                onClick={() => {
                  setSample(defaults)
                }}
              >
                <RotateCcwIcon aria-hidden='true' />
                {m.common_reset()}
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
          <Dialog>
            <DialogTrigger render={<Button variant='outline' />}>{m.design_showcase_preview()}</DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>{m.design_showcase_preview()}</DialogTitle>
                <DialogDescription>{m.design_showcase_local()}</DialogDescription>
              </DialogHeader>
              {preview}
            </DialogContent>
          </Dialog>
          <Popover>
            <PopoverTrigger render={<Button variant='outline' />}>
              <InfoIcon aria-hidden='true' />
              {m.design_showcase_details()}
            </PopoverTrigger>
            <PopoverContent className={css({ gap: '1', width: '[min(19rem, 85vw)]' })}>
              <PopoverTitle>NL–11 · {m.design_panel_panel()}</PopoverTitle>
              <PopoverDescription>{m.design_showcase_local()}</PopoverDescription>
            </PopoverContent>
          </Popover>
          <Tooltip>
            <TooltipTrigger
              render={
                <Button
                  variant='ghost'
                  aria-label={m.common_reset()}
                  onClick={() => {
                    setSample(defaults)
                  }}
                />
              }
            >
              <RotateCcwIcon aria-hidden='true' />
            </TooltipTrigger>
            <TooltipContent>{m.common_reset()}</TooltipContent>
          </Tooltip>
        </div>
      </div>

      <div className={componentRow}>
        <h3>{m.design_showcase_feedback()}</h3>
        <div
          className={css({
            display: 'grid',
            gap: '4',
            alignItems: 'center',
            minWidth: '0',
            sm: { gridTemplateColumns: '1fr auto' },
          })}
        >
          <output className={css({ display: 'block', minWidth: '0' })}>
            {loading ? (
              <div className={css({ display: 'flex', gap: '3', alignItems: 'center', height: '14' })}>
                <Skeleton className={css({ boxSize: '9' })} />
                <div className={css({ display: 'grid', flex: '1', gap: '2' })}>
                  <Skeleton className={css({ width: '[60%]', height: '2.5' })} />
                  <Skeleton className={css({ width: '[80%]', height: '2' })} />
                </div>
                <span className={css({ srOnly: true })}>{m.common_aria_labels_loading()}</span>
              </div>
            ) : (
              <div
                className={css({
                  display: 'flex',
                  gap: '3',
                  alignItems: 'center',
                  borderRadius: 'lg',
                  borderWidth: '1px',
                  minHeight: '14',
                  paddingInline: '4',
                  paddingBlock: '2',
                  fontSize: 'sm',
                  lineHeight: 'sm',
                })}
              >
                {sample.tone === 'success' ? (
                  <CheckCircleIcon aria-hidden='true' className={css({ boxSize: '4', color: 'positive' })} />
                ) : (
                  <InfoIcon
                    aria-hidden='true'
                    className={css({ boxSize: '4' }, sample.tone === 'warning' && { color: 'signal' })}
                  />
                )}
                {notice}
              </div>
            )}
            <progress
              className={css({
                display: 'block',
                borderRadius: 'full',
                width: 'full',
                height: '1',
                marginTop: '2',
                overflow: 'hidden',
              })}
              aria-label={m.design_loading()}
              value={loading ? undefined : 1}
              max={1}
            />
          </output>
          <Button
            className={css({ justifySelf: 'flex-start' })}
            disabled={loading}
            onClick={() => {
              setLoading(true)
            }}
          >
            {loading ? m.design_loading() : m.design_showcase_notification()}
          </Button>
        </div>
      </div>
    </>
  )
}
