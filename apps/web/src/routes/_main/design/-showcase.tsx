import { devices } from '@nelsonlaidev/brand/devices'
import { cn } from '@nelsonlaidev/ui/cn'
import { Button } from '@nelsonlaidev/ui/components/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@nelsonlaidev/ui/components/dialog'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@nelsonlaidev/ui/components/dropdown-menu'
import { Input } from '@nelsonlaidev/ui/components/input'
import { InputGroup, InputGroupAddon, InputGroupTextarea } from '@nelsonlaidev/ui/components/input-group'
import {
  Popover,
  PopoverContent,
  PopoverDescription,
  PopoverTitle,
  PopoverTrigger,
} from '@nelsonlaidev/ui/components/popover'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@nelsonlaidev/ui/components/select'
import { Skeleton } from '@nelsonlaidev/ui/components/skeleton'
import { Slider } from '@nelsonlaidev/ui/components/slider'
import { Switch } from '@nelsonlaidev/ui/components/switch'
import { toast } from '@nelsonlaidev/ui/components/toast'
import { Tooltip, TooltipContent, TooltipTrigger } from '@nelsonlaidev/ui/components/tooltip'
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
      className={cn('flex min-w-0 items-center gap-3 border bg-panel p-4', !sample.border && 'border-transparent')}
      style={{ borderRadius: sample.radius }}
    >
      {sample.avatar && (
        <UserAvatar id={sample.name || devices.nl11.code} name={sample.name || 'Nelson Lai'} className='size-10' />
      )}
      <div className='min-w-0 flex-1 wrap-anywhere'>
        <div className='flex items-center gap-2 font-medium'>
          <span
            aria-hidden='true'
            className={cn('size-2 shrink-0 rounded-full', sample.ink ? 'bg-foreground' : 'bg-signal')}
          />
          {sample.name.trim() || 'Nelson Lai'}
        </div>
        <p className='mt-0.5 text-sm whitespace-pre-wrap text-muted-foreground'>
          {sample.message.trim() || m.design_showcase_ready()}
        </p>
      </div>
    </div>
  )

  return (
    <>
      <div className={componentRow}>
        <h3>{m.design_showcase_controls()}</h3>
        <div className='grid min-w-0 gap-4 text-sm sm:grid-cols-2 sm:items-center sm:gap-x-8'>
          <div>
            <div className='flex flex-wrap items-center gap-x-5'>
              <label className='flex min-h-11 items-center gap-2'>
                <Switch
                  checked={sample.avatar}
                  onCheckedChange={(avatar) => {
                    setSample({ ...sample, avatar })
                  }}
                />
                {m.design_showcase_avatar()}
              </label>
              <label className='flex min-h-11 items-center gap-2'>
                <input
                  type='checkbox'
                  className='size-4 accent-foreground'
                  checked={sample.border}
                  onChange={(event) => {
                    setSample({ ...sample, border: event.target.checked })
                  }}
                />
                {m.design_showcase_border()}
              </label>
            </div>
            <fieldset className='flex flex-wrap gap-x-5' aria-label={m.design_color()}>
              {[m.design_signal(), m.design_ink()].map((label, index) => (
                <label key={label} className='flex min-h-11 items-center gap-2'>
                  <input
                    type='radio'
                    name={colorId}
                    className='size-4 accent-foreground'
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
              className='mt-2'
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
          <div className='min-w-0 rounded-xl bg-muted/60 p-5'>{preview}</div>
        </div>
      </div>

      <div className={componentRow}>
        <h3>{m.design_showcase_forms()}</h3>
        <div className='grid min-w-0 gap-4 text-sm sm:grid-cols-2'>
          <label className='grid min-w-0 gap-2'>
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
          <div className='grid min-w-0 gap-2'>
            <label htmlFor={toneId}>{m.admin_status()}</label>
            <Select
              items={tones}
              value={sample.tone}
              onValueChange={(tone) => {
                if (tone) setSample({ ...sample, tone })
              }}
            >
              <SelectTrigger id={toneId} className='w-full'>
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
          <InputGroup className='sm:col-span-2'>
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
            <InputGroupAddon align='block-end' className='justify-end font-mono text-xs'>
              {sample.message.length}/120
            </InputGroupAddon>
          </InputGroup>
        </div>
      </div>

      <div className={componentRow}>
        <h3>{m.design_showcase_overlays()}</h3>
        <div className='flex min-w-0 flex-wrap items-center gap-2'>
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
            <PopoverContent className='w-[min(19rem,85vw)] gap-1'>
              <PopoverTitle>
                {devices.nl11.code} · {m.design_panel_panel()}
              </PopoverTitle>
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
        <div className='grid min-w-0 items-center gap-4 sm:grid-cols-[1fr_auto]'>
          <output className='block min-w-0'>
            {loading ? (
              <div className='flex h-14 items-center gap-3'>
                <Skeleton className='size-9' />
                <div className='grid flex-1 gap-2'>
                  <Skeleton className='h-2.5 w-3/5' />
                  <Skeleton className='h-2 w-4/5' />
                </div>
                <span className='sr-only'>{m.common_aria_labels_loading()}</span>
              </div>
            ) : (
              <div className='flex min-h-14 items-center gap-3 rounded-lg border px-4 py-2 text-sm'>
                {sample.tone === 'success' ? (
                  <CheckCircleIcon aria-hidden='true' className='size-4 text-positive' />
                ) : (
                  <InfoIcon aria-hidden='true' className={cn('size-4', sample.tone === 'warning' && 'text-signal')} />
                )}
                {notice}
              </div>
            )}
            <progress
              className='mt-2 block h-1 w-full overflow-hidden rounded-full'
              aria-label={m.design_loading()}
              value={loading ? undefined : 1}
              max={1}
            />
          </output>
          <Button
            className='justify-self-start'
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
