import './-emails.css'

import type { EmailSettings } from './-options'

import { Button } from '@detent/ui/components/button'
import { Dialog, DialogClose, DialogContent, DialogTitle, DialogTrigger } from '@detent/ui/components/dialog'
import { css, cx } from '@detent/ui/css'
import { createFileRoute, Link, useRouter } from '@tanstack/react-router'
import { LinkIcon, MonitorIcon, MoonIcon, SlidersHorizontalIcon, SmartphoneIcon, SunIcon, XIcon } from 'lucide-react'
import { useEffect, useState, useSyncExternalStore } from 'react'

import { copyText } from '@/components/clipboard'
import { createSeoHead } from '@/lib/seo'
import { SITE } from '@/lib/site'
import { m } from '@/paraglide/messages'
import { getLocale, isLocale } from '@/paraglide/runtime'

import { EmailFrame } from './-frame'
import { EmailOptions, TemplateToggle } from './-options'
import { getEmailPreview } from './-preview.functions'

const desktopQuery = '(min-width: 901px)'

function subscribeToWidth(notify: () => void) {
  const media = globalThis.matchMedia(desktopQuery)
  media.addEventListener('change', notify)
  return () => {
    media.removeEventListener('change', notify)
  }
}

// Share only overrides. The recipient language defaults to the current site language.
function emailSearch(search: Record<string, unknown>): Partial<EmailSettings> {
  const overrides: Partial<EmailSettings> = {}

  if (search.template === 'comment') overrides.template = search.template
  if (isLocale(search.locale) && search.locale !== getLocale()) overrides.locale = search.locale
  if (search.length === 'long') overrides.length = search.length
  if (search.images === 'off') overrides.images = search.images
  if (search.size === 'mobile') overrides.size = search.size
  if (search.theme === 'dark') overrides.theme = search.theme

  return overrides
}

export const Route = createFileRoute('/emails/')({
  validateSearch: emailSearch,
  loaderDeps: ({ search }) => ({
    template: search.template ?? 'reply',
    locale: search.locale ?? getLocale(),
    length: search.length ?? 'short',
  }),
  loader: async ({ deps }) => {
    try {
      return await getEmailPreview({ data: deps })
    } catch {
      return null
    }
  },
  staleTime: 0,
  preloadStaleTime: 0,
  head: () =>
    createSeoHead({
      title: m.email_title(),
      description: m.email_description(),
      noindex: true,
      pathname: '/emails',
      locale: getLocale(),
    }),
  component: EmailPreviewPage,
})

function EmailPreviewPage() {
  const router = useRouter()
  const preview = Route.useLoaderData()
  const search = Route.useSearch()
  const navigate = Route.useNavigate()
  const wide = useSyncExternalStore(
    subscribeToWidth,
    () => globalThis.matchMedia(desktopQuery).matches,
    () => true,
  )
  const [optionsOpen, setOptionsOpen] = useState(false)

  useEffect(() => {
    const media = globalThis.matchMedia(desktopQuery)

    function closeOnDesktop() {
      if (media.matches) setOptionsOpen(false)
    }

    media.addEventListener('change', closeOnDesktop)
    return () => {
      media.removeEventListener('change', closeOnDesktop)
    }
  }, [])

  const settings: EmailSettings = {
    template: 'reply',
    locale: getLocale(),
    length: 'short',
    images: 'on',
    size: 'desktop',
    theme: 'light',
    ...search,
  }

  function change(next: Partial<EmailSettings>) {
    void navigate({
      search: (previous) => emailSearch({ ...previous, ...next }),
      replace: true,
      resetScroll: false,
    })
  }

  const options = <EmailOptions settings={settings} onChange={change} preview={preview} />

  return (
    <div id='email-preview' data-theme='light' className={css({ backgroundColor: 'white' })}>
      <a
        href='#main-content'
        className={css({
          zIndex: '[20]',
          position: 'fixed',
          left: '3',
          top: '3',
          translate: '[0 -160%]',
          borderRadius: '[8px]',
          paddingInline: '4',
          paddingBlock: '2.5',
          color: 'white',
          backgroundColor: 'emailPreview.skipLink',
          _focus: { translate: 'none' },
        })}
      >
        {m.email_skip()}
      </a>

      <header
        className={css({
          display: 'flex',
          zIndex: '[4]',
          position: 'sticky',
          top: '0',
          alignItems: 'center',
          borderBottomWidth: '1px',
          height: 'var(--top)',
          backgroundColor: 'white',
        })}
      >
        <div
          className={css({
            display: 'flex',
            gap: '4.5',
            alignItems: 'center',
            flexShrink: '0',
            width: 'var(--rail)',
            paddingLeft: 'var(--sub)',
            '@media (width < 901px)': { gap: '3.25' },
            '@media (width < 390px)': { gap: '2.25' },
            '@media (width < 351px)': { gap: '1.5' },
          })}
        >
          <Link
            to='/'
            aria-label={SITE.author}
            className={css({ display: 'flex', alignItems: 'center', height: '11' })}
          >
            <img
              src='/mark.svg'
              alt=''
              width={35}
              height={25}
              className={css({
                width: '[2.1875rem]',
                height: '[1.5625rem]',
                '@media (width < 901px)': { width: '[1.875rem]' },
              })}
            />
          </Link>
          <i
            className={css({
              transform: 'skewX(-16deg)',
              width: 'px',
              height: '[1.3125rem]',
              backgroundColor: 'emailPreview.divider',
              '@media (width < 351px)': { display: 'none' },
            })}
          />
          <h1
            className={css({
              fontSize: '[1.125rem]',
              fontWeight: 'strong',
              letterSpacing: '[-.034em]',
              '@media (width < 561px)': { fontSize: '[1rem]' },
              '@media (width < 351px)': { fontSize: '[.875rem]' },
            })}
          >
            {m.email_title()}
          </h1>
        </div>
        <div
          className={css({
            display: 'flex',
            position: 'relative',
            flex: '1',
            alignItems: 'center',
            justifyContent: 'center',
            height: 'full',
            '@media (width < 901px)': { gap: '3.75', justifyContent: 'flex-end', paddingRight: 'var(--sub)' },
            '@media (width < 561px)': { gap: '1.75' },
            '@media (width < 351px)': { gap: '0.75' },
          })}
        >
          <div
            className={css({
              display: 'flex',
              gap: '3',
              alignItems: 'center',
              '@media (width >= 901px)': { '@media (width < 1081px)': { marginLeft: '6', marginRight: 'auto' } },
            })}
          >
            <fieldset
              aria-label={m.email_viewport()}
              data-toggle=''
              className={css({ '@media (width < 901px)': { display: 'none' } })}
            >
              {(['desktop', 'mobile'] as const).map((size) => (
                <button
                  type='button'
                  key={size}
                  aria-pressed={settings.size === size}
                  onClick={() => {
                    change({ size })
                  }}
                >
                  {size === 'desktop' ? <MonitorIcon aria-hidden='true' /> : <SmartphoneIcon aria-hidden='true' />}
                  {size === 'desktop' ? m.email_desktop() : m.email_mobile()}
                </button>
              ))}
            </fieldset>
            <fieldset aria-label={m.email_appearance()} data-toggle=''>
              {(['light', 'dark'] as const).map((theme) => {
                const name = theme === 'light' ? m.theme_light() : m.theme_dark()
                return (
                  <button
                    type='button'
                    key={theme}
                    title={name}
                    aria-label={name}
                    aria-pressed={settings.theme === theme}
                    onClick={() => {
                      change({ theme })
                    }}
                    className={css({
                      minWidth: '[2.3125rem]',
                      padding: '0',
                      '@media (width < 561px)': { minWidth: '[2.0625rem]' },
                    })}
                  >
                    {theme === 'light' ? (
                      <SunIcon aria-hidden='true' className={css({ width: '4.25' })} />
                    ) : (
                      <MoonIcon aria-hidden='true' className={css({ width: '4.25' })} />
                    )}
                  </button>
                )
              })}
            </fieldset>
          </div>

          <button
            type='button'
            className={css({
              position: 'absolute',
              right: 'var(--sub)',
              borderColor: 'emailPreview.toolbarBorder',
              borderWidth: '1px',
              minHeight: '[2.4375rem]',
              paddingInline: '3.5',
              fontSize: '[.91rem]',
              boxShadow: '[0 2px 2px #1212170c]',
              '@media (width < 901px)': { position: 'static' },
              '@media (width < 561px)': { borderWidth: '0px', width: '[2.4375rem]', padding: '0', boxShadow: 'none' },
            })}
            onClick={() => {
              void copyText(location.href, m.email_copied())
            }}
            aria-label={m.blog_comments_copy_link()}
          >
            <LinkIcon aria-hidden='true' className={css({ width: '4.25' })} />
            <span className={css({ '@media (width < 561px)': { display: 'none' } })}>
              {m.blog_comments_copy_link()}
            </span>
          </button>
        </div>
      </header>

      <div
        className={css({
          display: 'flex',
          gap: '2.5',
          alignItems: 'center',
          justifyContent: 'space-between',
          borderBottomWidth: '1px',
          paddingInline: 'var(--sub)',
          paddingBlock: '2.5',
          backgroundColor: 'white',
          '@media (width >= 901px)': { display: 'none' },
          '& button': { gap: '1.5', fontSize: '[.9rem]' },
          '& [data-toggle] button': { minHeight: '[2.375rem]', paddingInline: '2.5' },
          '@media (width < 561px)': { '& [data-toggle] button': { paddingInline: '2.25' }, '& svg': { width: '4' } },
        })}
      >
        <TemplateToggle settings={settings} onChange={change} />
        <Dialog open={optionsOpen} onOpenChange={setOptionsOpen}>
          <DialogTrigger
            className={css({ minWidth: '10', minHeight: '11', padding: '0' })}
            aria-label={m.email_settings()}
          >
            <SlidersHorizontalIcon aria-hidden='true' />
            <span className={css({ '@media (width < 390px)': { display: 'none' } })}>{m.email_settings()}</span>
          </DialogTrigger>
          <DialogContent
            variant='panel'
            data-email-dialog='settings'
            data-theme='light'
            showCloseButton={false}
            className={css({
              display: 'block',
              insetInline: '0',
              bottom: '0',
              top: 'auto',
              translate: 'none',
              borderBottomLeftRadius: 'none',
              borderBottomRightRadius: 'none',
              borderTopLeftRadius: '[20px]',
              borderTopRightRadius: '[20px]',
              width: '[min(100%, 520px)]',
              maxHeight: '[92dvh]',
              marginInline: 'auto',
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
                paddingLeft: '[1.4375rem]',
                paddingRight: '4',
              })}
            >
              <DialogTitle>{m.email_settings()}</DialogTitle>
              <DialogClose className={css({ boxSize: '10' })} aria-label={m.common_labels_close()}>
                <XIcon aria-hidden='true' />
              </DialogClose>
            </div>
            {!wide && options}
          </DialogContent>
        </Dialog>
      </div>

      <div
        className={css({
          display: 'grid',
          gridTemplateColumns: 'var(--rail) 1fr',
          minHeight: '[calc(100dvh - var(--top))]',
          '@media (width < 901px)': { display: 'block', minHeight: '[calc(100dvh - 128px)]' },
        })}
      >
        <aside
          className={css({
            position: 'sticky',
            top: 'var(--top)',
            borderRightWidth: '1px',
            height: '[calc(100dvh - var(--top))]',
            overflow: 'auto',
            scrollbarWidth: 'thin',
            '@media (width < 901px)': { display: 'none' },
          })}
        >
          {wide && options}
        </aside>
        <main
          id='main-content'
          tabIndex={-1}
          data-stage=''
          data-paper={settings.theme}
          className={cx(
            'group',
            css({
              minWidth: '0',
              paddingInline: '7',
              paddingBottom: '10',
              paddingTop: '[clamp(28px, 4.6vh, 56px)]',
              scrollMarginTop: 'var(--top)',
              '--paper-width': '600px',
              '@media (width < 901px)': { minHeight: 'inherit', paddingInline: 'var(--sub)', paddingBlock: '6' },
              '@media (width < 561px)': { paddingInline: '2.75', paddingBlock: '4.5' },
            }),
            settings.size === 'mobile' && css({ '@media (width >= 901px)': { '--paper-width': '390px' } }),
          )}
        >
          {preview ? (
            <EmailFrame
              html={preview.html}
              subject={preview.subject}
              dark={settings.theme === 'dark'}
              images={settings.images === 'on'}
            />
          ) : (
            <p
              role='alert'
              className={css({ textAlign: 'center', ':where(.group)[data-paper=dark] &': { color: 'white' } })}
            >
              {m.email_failed()}{' '}
              <Button
                type='button'
                onClick={async () => {
                  await router.invalidate()
                }}
              >
                {m.common_retry()}
              </Button>
            </p>
          )}
        </main>
      </div>
    </div>
  )
}
