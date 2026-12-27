import type * as z from 'zod'
import type { getEmailPreview, selection } from './-preview.functions'

import { devices } from '@nelsonlaidev/brand/devices'
import { cn } from '@nelsonlaidev/ui/cn'
import { Dialog, DialogClose, DialogContent, DialogTitle, DialogTrigger } from '@nelsonlaidev/ui/components/dialog'
import { ResponsiveSelect } from '@nelsonlaidev/ui/components/select'
import { Switch } from '@nelsonlaidev/ui/components/switch'
import {
  BoxIcon,
  CheckIcon,
  GlobeIcon,
  InboxIcon,
  MaximizeIcon,
  MessageSquareTextIcon,
  ReplyIcon,
  XIcon,
} from 'lucide-react'
import { useId } from 'react'

import { LOCALE_LABELS } from '@/lib/locales'
import { m } from '@/paraglide/messages'
import { isLocale, locales } from '@/paraglide/runtime'

export type EmailSettings = z.infer<typeof selection> & {
  size: 'desktop' | 'mobile'
  theme: 'light' | 'dark'
  images: 'on' | 'off'
}

type EmailOptionsProps = {
  settings: EmailSettings
  preview: Awaited<ReturnType<typeof getEmailPreview>> | null
  onChange: (next: Partial<EmailSettings>) => void
}

const languages = locales.map((value) => ({ value, label: LOCALE_LABELS[value], lang: value }))
const templates = [
  { value: 'comment', icon: MessageSquareTextIcon, label: m.email_comment, name: m.email_new_comment },
  { value: 'reply', icon: ReplyIcon, label: m.admin_reply, name: m.email_new_reply },
] as const

export function TemplateToggle(props: Pick<EmailOptionsProps, 'settings' | 'onChange'>) {
  const { settings, onChange } = props

  return (
    <fieldset data-toggle='' aria-label={m.email_template()}>
      {templates.map(({ value, icon: Icon, label }) => (
        <button
          key={value}
          type='button'
          aria-pressed={value === settings.template}
          onClick={() => {
            onChange({ template: value })
          }}
        >
          <Icon />
          {label()}
        </button>
      ))}
    </fieldset>
  )
}

export function EmailOptions(props: EmailOptionsProps) {
  const { settings, onChange, preview } = props
  const { locale, images, length, template } = settings
  const { nl10 } = devices
  const [width, height] = template === 'reply' ? nl10.replySize : nl10.size
  const languageId = useId()
  const imagesId = useId()

  return (
    <div className='flex min-h-full flex-col px-(--sub) pt-7.25 pb-5.5 max-[901px]:px-6 max-[901px]:pt-5 max-[901px]:pb-[max(env(safe-area-inset-bottom),22px)]'>
      <section className='-mx-2.5 max-[901px]:hidden'>
        <h2 className='mb-3 pl-2.5'>{m.email_templates()}</h2>
        {templates.map(({ value, icon: Icon, name }) => (
          <button
            key={value}
            type='button'
            aria-pressed={template === value}
            onClick={() => {
              onChange({ template: value })
            }}
            className='mt-0.75 min-h-11.25 w-full justify-start gap-3 px-3 text-[#515155] aria-pressed:bg-[#f3f3f4] aria-pressed:text-foreground'
          >
            <Icon className={cn(template === value && 'text-[#e54a0f]')} />
            {name()}
            <CheckIcon
              aria-hidden='true'
              className={cn('ml-auto w-4 stroke-[2.2]', template !== value && 'invisible')}
            />
          </button>
        ))}
      </section>

      <section className='grid gap-5.25 min-[901px]:mt-6.25 min-[901px]:border-t min-[901px]:pt-6.25'>
        <div>
          <label className='block text-[.91rem] font-[560]' htmlFor={languageId}>
            {m.email_language()}
          </label>
          <ResponsiveSelect
            id={languageId}
            options={languages}
            popupTheme='light'
            value={locale}
            startIcon={<GlobeIcon aria-hidden='true' />}
            containerClassName='mt-2.5 h-auto w-full rounded-control border-[#d9d9de] text-[.925rem]/[1.3] shadow-[0_1px_2px_#1111] hover:border-[#aeaeaf] max-[901px]:text-base [&>svg:last-child]:text-foreground'
            className='py-2.75 pr-8 pl-9.75 font-book'
            onValueChange={(next) => {
              if (isLocale(next)) onChange({ locale: next })
            }}
          />
        </div>
        <div>
          <h2>{m.email_length()}</h2>
          <fieldset
            data-toggle=''
            aria-label={m.email_length()}
            className='mt-2.5 [&>button]:min-h-8.5 [&>button]:flex-1'
          >
            {(['short', 'long'] as const).map((value) => (
              <button
                key={value}
                type='button'
                aria-pressed={value === length}
                onClick={() => {
                  onChange({ length: value })
                }}
              >
                {value === 'short' ? m.email_short() : m.email_long()}
              </button>
            ))}
          </fieldset>
        </div>
        <label
          htmlFor={imagesId}
          className='flex min-h-7.5 cursor-pointer items-center justify-between text-[.925rem] font-[510] max-[901px]:min-h-11'
        >
          {m.email_images()}
          <Switch
            id={imagesId}
            checked={images === 'on'}
            onCheckedChange={(show) => {
              onChange({ images: show ? 'on' : 'off' })
            }}
          />
        </label>
      </section>

      <section className='mt-6.25 flex-1 border-t pt-6.25 pb-8 max-[901px]:pb-5'>
        <h2 className='mb-4'>
          <InboxIcon aria-hidden='true' />
          {m.email_inbox()}
        </h2>
        {preview && (
          <div className='text-detail/[1.47] wrap-anywhere' lang={locale}>
            <strong className='font-[580]'>{preview.subject}</strong>
            <p className='mt-1.25 line-clamp-3 text-muted-foreground'>{preview.snippet}</p>
          </div>
        )}
      </section>

      <Dialog>
        <DialogTrigger className='flex min-h-11.25 w-full justify-start rounded-none border-t pt-4.25 text-left text-[.85rem]/heading text-muted-foreground hover:bg-transparent hover:text-foreground'>
          <BoxIcon aria-hidden='true' />
          <span className='font-mono tracking-tighter whitespace-nowrap text-foreground'>{nl10.code}</span>
          <span>{m.email_receiver()}</span>
          <MaximizeIcon aria-hidden='true' className='ml-auto w-3.75' />
        </DialogTrigger>
        <DialogContent
          variant='panel'
          data-email-dialog='unit'
          data-theme='light'
          showCloseButton={false}
          className='inset-0 m-auto block h-fit max-h-[calc(100%-36px)] w-[min(95%,510px)] translate-none rounded-[18px] bg-white p-0'
        >
          <div className='flex items-center justify-between border-b py-3 pr-4 pl-5.75'>
            <DialogTitle>
              {nl10.code} <span className='font-[440] text-muted-foreground'>{m.email_receiver()}</span>
            </DialogTitle>
            <DialogClose className='size-10' aria-label={m.common_labels_close()}>
              <XIcon aria-hidden='true' />
            </DialogClose>
          </div>
          <div data-stage='' className='grid place-items-center p-4'>
            <img
              src={template === 'reply' ? nl10.reply : nl10.src}
              width={width}
              height={height}
              alt={nl10.code}
              className='block h-auto max-w-full'
            />
          </div>
          <div className='mx-auto my-3.75 w-fit'>
            <TemplateToggle settings={settings} onChange={onChange} />
          </div>
        </DialogContent>
      </Dialog>
    </div>
  )
}
