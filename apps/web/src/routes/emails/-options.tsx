import type * as z from 'zod'
import type { getEmailPreview, selection } from './-preview.functions'

import { Dialog, DialogClose, DialogContent, DialogTitle, DialogTrigger } from '@detent/ui/components/dialog'
import { ResponsiveSelect } from '@detent/ui/components/select'
import { Switch } from '@detent/ui/components/switch'
import { css } from '@detent/ui/css'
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

import { devices } from '@/lib/devices'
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
  const languageId = useId()
  const imagesId = useId()

  return (
    <div
      className={css({
        display: 'flex',
        flexDirection: 'column',
        minHeight: 'full',
        paddingInline: 'var(--sub)',
        paddingBottom: '5.5',
        paddingTop: '[1.8125rem]',
        _below901: {
          paddingInline: '6',
          paddingBottom: '[max(env(safe-area-inset-bottom), 22px)]',
          paddingTop: '5',
        },
      })}
    >
      <section className={css({ marginInline: '-2.5', _below901: { display: 'none' } })}>
        <h2 className={css({ marginBottom: '3', paddingLeft: '2.5' })}>{m.email_templates()}</h2>
        {templates.map(({ value, icon: Icon, name }) => (
          <button
            key={value}
            type='button'
            aria-pressed={template === value}
            onClick={() => {
              onChange({ template: value })
            }}
            className={css({
              gap: '3',
              justifyContent: 'flex-start',
              width: 'full',
              minHeight: '11.25',
              marginTop: '0.75',
              paddingInline: '3',
              color: 'emailPreview.label',
              _pressed: { color: 'foreground', backgroundColor: 'emailPreview.selected' },
            })}
          >
            <Icon className={template === value ? css({ color: 'emailPreview.accent' }) : undefined} />
            {name()}
            <CheckIcon
              aria-hidden='true'
              className={css(
                { strokeWidth: '2.2', width: '4', marginLeft: 'auto' },
                template !== value && { visibility: 'hidden' },
              )}
            />
          </button>
        ))}
      </section>

      <section
        className={css({
          display: 'grid',
          gap: '5.25',
          _from901: { borderTopWidth: '1px', marginTop: '6.25', paddingTop: '6.25' },
        })}
      >
        <div>
          <label className={css({ display: 'block', fontSize: '[.91rem]', fontWeight: '[560]' })} htmlFor={languageId}>
            {m.email_language()}
          </label>
          <ResponsiveSelect
            id={languageId}
            options={languages}
            popupTheme='light'
            value={locale}
            startIcon={<GlobeIcon aria-hidden='true' />}
            containerClassName={css({
              borderColor: 'emailPreview.border',
              borderRadius: 'control',
              width: 'full',
              height: 'auto',
              marginTop: '2.5',
              fontSize: '[.925rem]',
              lineHeight: '[1.3]',
              boxShadow: '[0 1px 2px #1111]',
              _hover: { borderColor: 'emailPreview.hover' },
              _below901: { fontSize: 'md', lineHeight: 'body' },
              '& > svg:last-child': { color: 'foreground' },
            })}
            className={css({ paddingBlock: '2.75', paddingLeft: '9.75', paddingRight: '8', fontWeight: 'book' })}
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
            className={css({ marginTop: '2.5', '& > button': { flex: '1', minHeight: '8.5' } })}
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
          className={css({
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            minHeight: '7.5',
            fontSize: '[.925rem]',
            fontWeight: '[510]',
            _below901: { minHeight: '11' },
          })}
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

      <section
        className={css({
          flex: '1',
          borderTopWidth: '1px',
          marginTop: '6.25',
          paddingBottom: '8',
          paddingTop: '6.25',
          _below901: { paddingBottom: '5' },
        })}
      >
        <h2 className={css({ marginBottom: '4' })}>
          <InboxIcon aria-hidden='true' />
          {m.email_inbox()}
        </h2>
        {preview && (
          <div className={css({ fontSize: 'detail', lineHeight: '[1.47]', overflowWrap: 'anywhere' })} lang={locale}>
            <strong className={css({ fontWeight: '[580]' })}>{preview.subject}</strong>
            <p className={css({ marginTop: '1.25', color: 'muted-foreground', lineClamp: 3 })}>{preview.snippet}</p>
          </div>
        )}
      </section>

      <Dialog>
        <DialogTrigger
          className={css({
            display: 'flex',
            justifyContent: 'flex-start',
            borderTopWidth: '1px',
            borderRadius: 'none',
            width: 'full',
            minHeight: '11.25',
            paddingTop: '4.25',
            color: 'muted-foreground',
            fontSize: '[.85rem]',
            lineHeight: 'heading',
            textAlign: 'left',
            _hover: { color: 'foreground', backgroundColor: 'transparent' },
          })}
        >
          <BoxIcon aria-hidden='true' />
          <span
            className={css({ color: 'foreground', fontFamily: 'mono', letterSpacing: 'tighter', whiteSpace: 'nowrap' })}
          >
            {devices.nl10.code}
          </span>
          <span>{m.email_receiver()}</span>
          <MaximizeIcon aria-hidden='true' className={css({ width: '3.75', marginLeft: 'auto' })} />
        </DialogTrigger>
        <DialogContent
          variant='panel'
          data-email-dialog='unit'
          data-theme='light'
          showCloseButton={false}
          className={css({
            display: 'block',
            inset: '0',
            translate: 'none',
            borderRadius: '[18px]',
            width: '[min(95%, 510px)]',
            height: 'fit',
            maxHeight: '[calc(100% - 36px)]',
            margin: 'auto',
            padding: '0',
            backgroundColor: 'white',
          })}
        >
          <div
            className={css({
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              borderBottomWidth: '1px',
              paddingBlock: '3',
              paddingLeft: '5.75',
              paddingRight: '4',
            })}
          >
            <DialogTitle>
              {devices.nl10.code}{' '}
              <span className={css({ color: 'muted-foreground', fontWeight: '[440]' })}>{m.email_receiver()}</span>
            </DialogTitle>
            <DialogClose className={css({ boxSize: '10' })} aria-label={m.common_labels_close()}>
              <XIcon aria-hidden='true' />
            </DialogClose>
          </div>
          <div data-stage='' className={css({ display: 'grid', padding: '4', placeItems: 'center' })}>
            <img
              src={`/images/email/nl10-${template}.png`}
              width={370}
              height={370}
              alt={devices.nl10.code}
              className={css({ display: 'block', width: '[min(100%, 370px)]', height: 'auto' })}
            />
          </div>
          <div className={css({ width: 'fit', marginInline: 'auto', marginBlock: '3.75' })}>
            <TemplateToggle settings={settings} onChange={onChange} />
          </div>
        </DialogContent>
      </Dialog>
    </div>
  )
}
