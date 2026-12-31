import './-emails.css'

import type { EmailSettings } from './-options'

import { cn } from '@nelsonlaidev/ui/cn'
import { Button } from '@nelsonlaidev/ui/components/button'
import { Dialog, DialogClose, DialogContent, DialogTitle, DialogTrigger } from '@nelsonlaidev/ui/components/dialog'
import { Logo } from '@nelsonlaidev/ui/components/logo'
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
  // The router merges validated search over the original query. Explicitly
  // clear invalid values so neither the loader nor the controls receive them.
  return {
    template: search.template === 'comment' ? search.template : undefined,
    locale: isLocale(search.locale) && search.locale !== getLocale() ? search.locale : undefined,
    length: search.length === 'long' ? search.length : undefined,
    images: search.images === 'off' ? search.images : undefined,
    size: search.size === 'mobile' ? search.size : undefined,
    theme: search.theme === 'dark' ? search.theme : undefined,
  }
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
      robots: { index: false, follow: false },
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
    template: search.template ?? 'reply',
    locale: search.locale ?? getLocale(),
    length: search.length ?? 'short',
    images: search.images ?? 'on',
    size: search.size ?? 'desktop',
    theme: search.theme ?? 'light',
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
    <div id='email-preview' data-theme='light' className='bg-white'>
      <a
        href='#main-content'
        className='fixed top-3 left-3 z-20 translate-y-[-160%] rounded-[8px] bg-[#141414] px-4 py-2.5 text-white focus:translate-none'
      >
        {m.email_skip()}
      </a>

      <header className='sticky top-0 z-4 flex h-(--top) items-center border-b bg-white'>
        <div className='flex w-(--rail) shrink-0 items-center gap-4.5 pl-(--sub) max-[901px]:gap-3.25 max-[390px]:gap-2.25 max-[351px]:gap-1.5'>
          <Link to='/' aria-label={SITE.author} className='flex h-11 items-center'>
            <Logo variant='light' width={35} height={25} className='h-6.25 w-8.75 max-[901px]:w-7.5' />
          </Link>
          <i className='h-5.25 w-px skew-x-[-16deg] bg-[#d0d0d3] max-[351px]:hidden' />
          <h1 className='text-[1.125rem] font-strong tracking-[-.034em] max-[561px]:text-[1rem] max-[351px]:text-sm/[inherit]'>
            {m.email_title()}
          </h1>
        </div>
        <div className='relative flex h-full flex-1 items-center justify-center max-[901px]:justify-end max-[901px]:gap-3.75 max-[901px]:pr-(--sub) max-[561px]:gap-1.75 max-[351px]:gap-0.75'>
          <div className='flex items-center gap-3 min-[901px]:max-[1081px]:mr-auto min-[901px]:max-[1081px]:ml-6'>
            <fieldset aria-label={m.email_viewport()} data-toggle='' className='max-[901px]:hidden'>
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
                    className='min-w-9.25 p-0 max-[561px]:min-w-8.25'
                  >
                    {theme === 'light' ? (
                      <SunIcon aria-hidden='true' className='w-4.25' />
                    ) : (
                      <MoonIcon aria-hidden='true' className='w-4.25' />
                    )}
                  </button>
                )
              })}
            </fieldset>
          </div>

          <button
            type='button'
            className='absolute right-(--sub) min-h-9.75 border border-[#d9d9dc] px-3.5 text-[.91rem] shadow-[0_2px_2px_#1212170c] max-[901px]:static max-[561px]:w-9.75 max-[561px]:border-0 max-[561px]:p-0 max-[561px]:shadow-none'
            onClick={() => {
              void copyText(location.href, m.email_copied())
            }}
            aria-label={m.blog_comments_copy_link()}
          >
            <LinkIcon aria-hidden='true' className='w-4.25' />
            <span className='max-[561px]:hidden'>{m.blog_comments_copy_link()}</span>
          </button>
        </div>
      </header>

      <div className='flex items-center justify-between gap-2.5 border-b bg-white px-(--sub) py-2.5 min-[901px]:hidden [&_button]:min-h-9.5 [&_button]:gap-1.5 [&_button]:px-2.5 [&_button]:text-detail max-[561px]:[&_button]:px-2.25 max-[561px]:[&_svg]:w-4'>
        <TemplateToggle settings={settings} onChange={change} />
        <Dialog open={optionsOpen} onOpenChange={setOptionsOpen}>
          <DialogTrigger className='min-h-11! min-w-10 p-0!' aria-label={m.email_settings()}>
            <SlidersHorizontalIcon aria-hidden='true' />
            <span className='max-[390px]:hidden'>{m.email_settings()}</span>
          </DialogTrigger>
          <DialogContent
            variant='panel'
            data-email-dialog='settings'
            data-theme='light'
            showCloseButton={false}
            className='inset-x-0 top-auto bottom-0 mx-auto block max-h-[92dvh] w-[min(100%,520px)] translate-none rounded-t-dialog rounded-b-none bg-white p-0'
          >
            <div className='flex items-center justify-between border-b py-3 pr-4 pl-5.75'>
              <DialogTitle>{m.email_settings()}</DialogTitle>
              <DialogClose className='size-10' aria-label={m.common_labels_close()}>
                <XIcon aria-hidden='true' />
              </DialogClose>
            </div>
            {!wide && options}
          </DialogContent>
        </Dialog>
      </div>

      <div className='grid min-h-[calc(100dvh-var(--top))] grid-cols-[var(--rail)_1fr] max-[901px]:block max-[901px]:min-h-[calc(100dvh-128px)]'>
        <aside className='sticky top-(--top) h-[calc(100dvh-var(--top))] scrollbar-thin overflow-auto border-r max-[901px]:hidden'>
          {wide && options}
        </aside>
        <main
          id='main-content'
          tabIndex={-1}
          data-stage=''
          data-paper={settings.theme}
          className={cn(
            'group min-w-0 scroll-mt-(--top) px-7 pt-[clamp(28px,4.6vh,56px)] pb-10 [--paper-width:600px]',
            'max-[901px]:min-h-[inherit] max-[901px]:px-(--sub) max-[901px]:py-6 max-[561px]:px-2.75 max-[561px]:py-4.5',
            settings.size === 'mobile' && 'min-[901px]:[--paper-width:390px]',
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
            <p role='alert' className='text-center group-data-[paper=dark]:text-white'>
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
