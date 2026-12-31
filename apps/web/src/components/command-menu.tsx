import type { SitePanel } from '@/features/account/use-site-panels'
import type { Command } from './command-catalog'

import { authClient } from '@nelsonlaidev/auth/client'
import { devices } from '@nelsonlaidev/devices'
import { Cartridge } from '@nelsonlaidev/devices/nl02'
import projection from '@nelsonlaidev/devices/projections/nl06.json'
import { cn } from '@nelsonlaidev/ui/cn'
import { Dialog, DialogClose, DialogContent } from '@nelsonlaidev/ui/components/dialog'
import { Logo } from '@nelsonlaidev/ui/components/logo'
import { toast } from '@nelsonlaidev/ui/components/toast'
import { useQuery } from '@tanstack/react-query'
import { useMatch, useRouter, useSearch } from '@tanstack/react-router'
import {
  ArrowDownIcon,
  ArrowUpIcon,
  CheckIcon,
  ChevronLeftIcon,
  CornerDownLeftIcon,
  GlobeIcon,
  SearchIcon,
  XIcon,
} from 'lucide-react'
import { useEffect, useMemo, useRef, useState } from 'react'

import { copyText } from '@/components/clipboard'
import { QueryErrorMessage } from '@/components/query-error-message'
import { signInDialogHandle } from '@/features/auth/sign-in-dialog'
import { postEdition } from '@/features/posts/cartridge'
import { postIndexOptions } from '@/features/posts/post-index'
import { ProjectArt, projectCover, ProjectIcon } from '@/features/projects/project-art'
import { ProjectPreview } from '@/features/projects/project-header'
import { projectIndexOptions } from '@/features/projects/project-index'
import { previewOptions } from '@/features/projects/project-navigation'
import { changeLocale } from '@/lib/locales'
import { normalizeSearch, searchScore } from '@/lib/search'
import { SITE } from '@/lib/site'
import { m } from '@/paraglide/messages'
import { getLocale, localizeHref } from '@/paraglide/runtime'

import { createCommands } from './command-catalog'
import { dismissMenu, menuOverlayClassName, menuPanelClassName } from './menu-motion'
import { NavigationArt } from './navigation-art'

type CommandMenuProps = {
  open: boolean
  setPanel: (panel: SitePanel) => void
  dark: boolean
  toggleTheme: () => void
}

export function CommandMenu(props: CommandMenuProps) {
  const { open, setPanel, dark, toggleTheme } = props
  const { data: session } = authClient.useSession()
  const router = useRouter()
  const home = useMatch({ from: '/_main/', shouldThrow: false })
  const { projectPreview: preview, searchAll } = useSearch({ strict: false })
  const [present, setPresent] = useState(open)
  const [value, setValue] = useState('')
  const [selected, setSelected] = useState<string>()
  const previousSearchRef = useRef('')
  const [scope, setScope] = useState<'commands' | 'languages'>('commands')
  const languageOnly = scope === 'languages'
  const panelRef = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLInputElement>(null)
  const listRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!open) return

    const viewport = globalThis.visualViewport
    function resize() {
      const panel = panelRef.current
      if (!panel || panel.hasAttribute('data-closing')) return

      if (viewport?.scale === 1 && globalThis.matchMedia('(width < 801px)').matches) {
        panel.style.setProperty('--visible-height', `${viewport.height}px`)
        panel.style.setProperty('--visible-top', `${viewport.offsetTop}px`)
      } else {
        panel.style.removeProperty('--visible-height')
        panel.style.removeProperty('--visible-top')
      }
    }

    const frame = requestAnimationFrame(resize)
    viewport?.addEventListener('resize', resize)
    viewport?.addEventListener('scroll', resize)
    return () => {
      cancelAnimationFrame(frame)
      viewport?.removeEventListener('resize', resize)
      viewport?.removeEventListener('scroll', resize)
    }
  }, [open])

  // Keep the results and preview width intact until the dialog finishes closing.
  if (open && !present) setPresent(true)

  const query = normalizeSearch(value)
  const signedIn = Boolean(session)
  const languages = m.nav_change_language()
  const locale = getLocale()

  const postQuery = useQuery({
    ...postIndexOptions(locale),
    enabled: open,
  })
  const projectQuery = useQuery({
    ...projectIndexOptions(locale),
    enabled: open || !!searchAll,
  })

  const posts = postQuery.data
  const projects = projectQuery.data
  const searchingCatalog = Boolean(query && !languageOnly)
  const loading = searchingCatalog && (postQuery.isPending || projectQuery.isPending)
  const failed = searchingCatalog && (postQuery.isLoadingError || projectQuery.isLoadingError)

  const commands = useMemo(
    () => (present ? createCommands({ locale, posts, projects, signedIn }) : []),
    [locale, posts, present, projects, signedIn],
  )

  const matches = useMemo(() => {
    const available = commands.filter((item) => {
      if (languageOnly) return item.kind === 'locale'
      if (item.kind === 'action' && item.action === 'guide' && !home) return false
      return Boolean(query) || item.showByDefault
    })
    if (!query) return available

    return available
      .map((item) => ({ item, score: searchScore(item.search, query) }))
      .filter((entry) => entry.score > 0)
      .toSorted((a, b) => b.score - a.score)
      .map((entry) => entry.item)
  }, [commands, home, languageOnly, query])
  const activeIndex = Math.max(
    0,
    matches.findIndex((item) => item.key === selected),
  )
  const active = matches[activeIndex]

  function updateSearch(text: string, nextScope = scope) {
    setValue(text)
    setSelected(undefined)
    setScope(nextScope)
    if (listRef.current) listRef.current.scrollTop = 0
  }

  function returnToCommands() {
    updateSearch(previousSearchRef.current, 'commands')
    inputRef.current?.focus()
  }

  async function execute(item: Command, openInNewTab: boolean) {
    if (panelRef.current?.hasAttribute('data-closing')) return

    const action = item.kind === 'action' ? item.action : undefined
    if (action === 'language') {
      previousSearchRef.current = value
      updateSearch('', 'languages')
      inputRef.current?.focus()
      return
    }

    if (action === 'email' || action === 'link') {
      const text = action === 'email' ? SITE.email : globalThis.location.href
      const copied = await copyText(text, undefined, () => {
        setPanel(null)
      })
      if (copied) {
        dismissMenu(panelRef.current, () => {
          setPanel(null)
          toast.add({ type: 'success', title: action === 'email' ? m.command_email_copied() : m.studio_copied() })
        })
      }
      return
    }

    let href: string | undefined
    if (item.kind === 'external' || item.kind === 'social') href = item.href
    if (openInNewTab) {
      if (item.kind === 'project') href = localizeHref(`/projects/${item.project.slug}`)
      if (item.kind === 'post') href = localizeHref(`/blog/${item.post.slug}`)
      if (item.kind === 'page') href = localizeHref(item.to) + (item.hash ? `#${item.hash}` : '')
    }

    if (href) {
      globalThis.open(href, '_blank', 'noopener')
      dismissMenu(panelRef.current, () => {
        setPanel(null)
      })
      return
    }

    dismissMenu(panelRef.current, () => {
      setPanel(action === 'settings' || action === 'profile' ? action : null)

      if (item.kind === 'project') {
        void router.navigate(previewOptions(router.state.location.pathname, item.project.slug, { searchAll: true }))
      } else if (item.kind === 'post') {
        void router.navigate({ to: '/blog/$slug', params: { slug: item.post.slug } })
      } else if (item.kind === 'page') {
        void router.navigate({ to: item.to, hash: item.hash })
      } else if (item.kind === 'locale') {
        changeLocale(item.locale)
      } else if (action === 'login') {
        signInDialogHandle.open(null)
      } else if (action === 'theme') {
        toggleTheme()
      } else if (action === 'guide') {
        globalThis.dispatchEvent(new Event('nl.instrument.guide'))
      }
    })
  }

  function handleKey(event: React.KeyboardEvent<HTMLInputElement>) {
    if (event.nativeEvent.isComposing) return
    if (event.key === 'Backspace' && !value && languageOnly) {
      event.preventDefault()
      returnToCommands()
      return
    }
    if (event.key === 'Enter' && active) {
      event.preventDefault()
      void execute(active, event.metaKey || event.ctrlKey)
    }

    if (matches.length > 0 && (event.key === 'ArrowUp' || event.key === 'ArrowDown')) {
      event.preventDefault()
      const index = (activeIndex + (event.key === 'ArrowUp' ? -1 : 1) + matches.length) % matches.length
      setSelected(matches[index]?.key)
      listRef.current?.children[index]?.scrollIntoView({ block: 'nearest' })
    }
  }

  const hint = query ? (
    <>
      <SearchIcon aria-hidden='true' />
      {m.command_results()} · {matches.length}
    </>
  ) : (
    <>
      <Logo className='size-[1.55rem]' />
      {SITE.author}
    </>
  )
  const enterLabel = active?.kind === 'action' ? m.command_run() : m.command_open()

  return (
    <>
      <ProjectPreview projects={projects ?? []} from='.' slug={searchAll ? preview : undefined} shared={false} />
      <Dialog
        open={open}
        onOpenChange={(next) => {
          if (!next)
            dismissMenu(panelRef.current, () => {
              setPanel(null)
            })
        }}
        onOpenChangeComplete={(next) => {
          if (!next) {
            setPresent(false)
            updateSearch('', 'commands')
          }
        }}
      >
        <DialogContent
          variant='panel'
          id='command-menu'
          onKeyDownCapture={(event) => {
            if (languageOnly && event.key === 'Escape' && !event.nativeEvent.isComposing) {
              event.preventDefault()
              event.stopPropagation()
              returnToCommands()
            }
          }}
          ref={panelRef}
          overlayClassName={menuOverlayClassName}
          className={cn(
            menuPanelClassName,
            'flex h-[min(78dvh,32rem)] max-h-[90dvh] w-[min(94vw,36rem)] max-w-none flex-col gap-0 overflow-hidden short-screen:h-[95dvh] short-screen:max-h-dvh',
            'overscroll-contain rounded-[19px] border bg-background p-0 text-base',
            'motion-safe:min-[801px]:[transition:width_190ms_cubic-bezier(.2,.74,.19,1)]',
            'max-[801px]:top-(--visible-top,0px) max-[801px]:translate-y-0 max-[801px]:pt-[env(safe-area-inset-top)]',
            'max-[801px]:h-[min(100dvh,var(--visible-height,95dvh))]! max-[801px]:max-h-dvh max-[801px]:w-full max-[801px]:rounded-none',
            'max-[801px]:border-0 min-[801px]:data-[expanded=true]:w-[min(94vw,52rem)]',
            'sm:max-w-none [&_kbd]:min-w-[1.45rem] [&_kbd]:rounded-[5px] [&_kbd]:border [&_kbd]:border-edge',
            '[&_kbd]:bg-popover [&_kbd]:px-1.25 [&_kbd]:py-px [&_kbd]:font-mono [&_kbd]:text-[.815rem]/compact',
            '[&_kbd]:font-book [&_kbd]:text-copy',
          )}
          showCloseButton={false}
          aria-label={m.command_search()}
          initialFocus={inputRef}
          data-expanded={matches.some((item) => item.hasPreview)}
        >
          <div
            className={cn(
              'flex min-h-[4.45rem] items-center gap-[.9rem] border-b px-[1.3rem] short-screen:min-h-[3.2rem]!',
              'max-[801px]:min-h-[4.1rem] max-[801px]:gap-[.6rem] max-[801px]:px-4',
              '[&>svg]:size-[1.42rem] [&>svg]:text-copy',
            )}
          >
            {languageOnly ? (
              <button
                type='button'
                className='-mx-2 grid size-11 place-items-center rounded-lg hover:bg-muted'
                onClick={returnToCommands}
                aria-label={m.common_back()}
              >
                <ChevronLeftIcon aria-hidden='true' className='size-5' />
              </button>
            ) : (
              <SearchIcon aria-hidden='true' />
            )}
            <input
              className='min-w-0 flex-1 py-[.92rem] text-[1.17rem] tracking-[-.024em] outline-none! placeholder:text-muted-foreground max-[801px]:text-base'
              ref={inputRef}
              value={value}
              onChange={(event) => {
                updateSearch(event.currentTarget.value)
              }}
              onKeyDown={handleKey}
              role='combobox'
              aria-expanded
              aria-autocomplete='list'
              aria-controls='cmd-list'
              aria-activedescendant={active ? `choice-${activeIndex}` : undefined}
              aria-label={m.command_search()}
              placeholder={languageOnly ? languages : m.command_search()}
              autoComplete='off'
              autoCapitalize='none'
              enterKeyHint='go'
              spellCheck={false}
            />
            {value && (
              <button
                type='button'
                className='-mx-2 grid size-10 shrink-0 place-items-center rounded-lg text-muted-foreground hover:text-foreground [&_svg]:size-4'
                aria-label={m.command_clear()}
                onClick={() => {
                  updateSearch('')
                  inputRef.current?.focus()
                }}
              >
                <XIcon aria-hidden='true' />
              </button>
            )}
            <DialogClose
              className='flex min-h-10 items-center max-[801px]:text-[.93rem] max-[801px]:[&>kbd]:hidden min-[801px]:[&>span]:hidden'
              aria-label={m.common_labels_close()}
            >
              <kbd>Esc</kbd>
              <span>{m.common_labels_close()}</span>
            </DialogClose>
          </div>
          {failed && (
            <div className='space-y-2 border-b px-5 py-3 text-sm text-muted-foreground' aria-live='polite'>
              {postQuery.isLoadingError && (
                <QueryErrorMessage query={postQuery} message={`${m.nav_blog()} · ${m.nav_unavailable()}`} />
              )}
              {projectQuery.isLoadingError && (
                <QueryErrorMessage query={projectQuery} message={`${m.nav_projects()} · ${m.nav_unavailable()}`} />
              )}
            </div>
          )}
          <div className='flex min-h-0 flex-1'>
            <div
              id='cmd-list'
              aria-busy={loading}
              className='min-w-0 flex-1 scroll-py-1.75 scrollbar-thin overflow-y-auto overscroll-contain px-[.66rem] pt-[.58rem] pb-[.9rem]'
              // A combobox needs a separate result list for the keyboard selection and visual previews.
              // oxlint-disable-next-line jsx-a11y/prefer-tag-over-role
              role='listbox'
              aria-label={m.command_results()}
              ref={listRef}
            >
              {matches.map((item, index) => (
                <button
                  type='button'
                  tabIndex={-1}
                  className='group block w-full scroll-mt-1 text-left'
                  key={item.key}
                  id={`choice-${index}`}
                  // Native options cannot contain the command icons and shortcut hints.
                  // oxlint-disable-next-line jsx-a11y/prefer-tag-over-role
                  role='option'
                  aria-label={`${item.title} · ${item.group}`}
                  aria-selected={index === activeIndex}
                  onPointerMove={(event) => {
                    if (event.pointerType === 'mouse' && (event.movementX || event.movementY)) setSelected(item.key)
                  }}
                  onMouseDown={(event) => {
                    event.preventDefault()
                  }}
                  onClick={(event) => {
                    void execute(item, event.metaKey || event.ctrlKey)
                  }}
                >
                  {(query ? index === 0 : matches[index - 1]?.group !== item.group) && (
                    <span
                      className='block px-[.77rem] pt-[.95rem] pb-[.48rem] text-[.85rem] font-[520] text-muted-foreground group-first:pt-[.36rem]'
                      aria-hidden='true'
                    >
                      {query ? m.command_results() : item.group}
                    </span>
                  )}
                  <span
                    className={cn(
                      'relative flex min-h-[2.84rem] items-center gap-[.84rem] rounded-control px-[.8rem] py-[.63rem] short-screen:min-h-11!',
                      'group-aria-selected:bg-muted group-aria-selected:before:absolute group-aria-selected:before:left-0',
                      'group-aria-selected:before:h-[1.1rem] group-aria-selected:before:w-0.75',
                      'group-aria-selected:before:rounded-sm group-aria-selected:before:bg-orange',
                      'max-[801px]:min-h-13 [&_small]:ml-auto [&_small]:max-w-[38%] [&_small]:truncate [&_small]:font-mono',
                      '[&_small]:text-[.805rem] [&_small]:text-muted-foreground',
                      '[&_svg]:size-[1.16rem] [&_svg]:shrink-0 [&_svg]:text-copy',
                      'group-aria-selected:[&_svg]:text-signal-ink',
                    )}
                  >
                    {item.kind === 'project' ? (
                      <ProjectIcon aria-hidden='true' icon={item.project.icon} />
                    ) : (
                      <item.icon aria-hidden='true' />
                    )}
                    <span className='text-[.99rem] font-[475] tracking-[-.019em] wrap-anywhere min-[801px]:truncate'>
                      {item.title}
                    </span>
                    {item.kind === 'locale' && item.locale === locale ? (
                      <small>
                        <CheckIcon aria-hidden='true' />
                      </small>
                    ) : (
                      query && <small>{item.group}</small>
                    )}
                  </span>
                </button>
              ))}
              {matches.length === 0 && !failed && (
                <div className='flex h-full flex-col items-center justify-center gap-2 text-muted-foreground'>
                  {loading && <output>{m.common_loading()}</output>}
                  {!loading && (
                    <>
                      <SearchIcon aria-hidden='true' />
                      <strong className='text-lg text-foreground'>{m.command_none()}</strong>
                      <p className='text-center'>{m.command_suggestion()}</p>
                    </>
                  )}
                </div>
              )}
            </div>

            <CommandPreview active={active?.hasPreview ? active : undefined} dark={dark} />
          </div>

          <div className='flex min-h-[3.33rem] items-center gap-[.95rem] border-t px-[1.22rem] pb-[env(safe-area-inset-bottom)] text-[.84rem] text-copy short-screen:min-h-[2.6rem]'>
            <div className='flex items-center gap-[.56rem] font-[510] [&_svg]:size-[1.05rem]'>
              {languageOnly ? (
                <>
                  <GlobeIcon aria-hidden='true' />
                  {languages}
                </>
              ) : (
                hint
              )}
            </div>
            <div
              className={cn(
                'ml-auto hidden items-center gap-4',
                active && 'min-[801px]:flex',
                '[&_kbd]:grid [&_kbd]:aspect-square [&_kbd]:place-items-center',
                '[&_kbd:last-of-type]:mr-1 [&_span]:flex [&_span]:items-center [&_span]:gap-1',
                '[&_svg]:size-3',
              )}
            >
              <span>
                <kbd>
                  <ArrowUpIcon aria-hidden='true' />
                </kbd>
                <kbd>
                  <ArrowDownIcon aria-hidden='true' />
                </kbd>
                {m.command_move()}
              </span>
              <span>
                <kbd>
                  <CornerDownLeftIcon aria-hidden='true' />
                </kbd>
                {active?.kind === 'locale' ? m.command_select() : enterLabel}
              </span>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </>
  )
}

function CommandPreview(props: { active: Command | undefined; dark: boolean }) {
  const { active, dark } = props
  const project = active?.kind === 'project' ? active.project : undefined
  const device = active?.art && active.art !== 'projects' ? active.art : undefined

  return (
    <div
      id='command-preview'
      className={cn(
        'motion-safe:min-[801px]:[transition:width_180ms_cubic-bezier(.2,.74,.19,1),opacity_140ms,visibility_180ms]',
        'motion-safe:**:data-ping:animate-[ping_2.4s_linear_infinite] motion-safe:**:data-sweep:animate-[sweep_2.4s_linear_infinite]',
        'motion-safe:**:data-signal:animate-[carry_1.4s_ease-in-out_infinite]',
        'hidden min-w-0 flex-col bg-[color-mix(in_srgb,var(--background)_64%,var(--panel))] min-[801px]:flex [&>div]:w-[min(40.42vw,22.36rem)] [&>div]:shrink-0',
        active ? 'w-[43%] overflow-y-auto border-l' : 'invisible w-0 overflow-hidden opacity-0',
      )}
    >
      {active && (
        <>
          <div
            className={cn(
              'relative isolate grid min-h-38 flex-auto place-items-center p-4',
              'before:absolute before:inset-0 before:-z-10',
              'before:bg-[radial-gradient(var(--edge-hover)_.8px,transparent_1px)] before:mask-b-from-55%',
              'before:bg-size-[13px_13px] before:bg-center before:opacity-40',
              'motion-safe:animate-[enter_230ms_cubic-bezier(.2,.74,.19,1)] motion-safe:duration-230 motion-safe:[--enter-opacity:.35] motion-safe:[--enter-y:.25rem]',
            )}
            key={active.title}
          >
            {(project !== undefined || active.art === 'projects') && (
              <ProjectArt project={project ?? projectCover} className='w-[89%]' />
            )}
            {active.kind === 'post' && (
              <div className='w-[86%]'>
                <Cartridge post={active.post} edition={postEdition(active.post)} />
              </div>
            )}
            {active.pin && device ? (
              <div className='relative grid w-[95%] place-items-center [&>span]:w-full!'>
                <NavigationArt art={device} dark={dark} />
                <svg
                  aria-hidden='true'
                  viewBox={`0 0 ${projection.size.join(' ')}`}
                  className='pointer-events-none absolute inset-0 size-full'
                >
                  <g transform={`translate(${active.pin.join(' ')})`} className='fill-orange'>
                    <circle r='101' opacity='.34' />
                    <circle r='52' stroke='white' strokeWidth='16' />
                  </g>
                </svg>
              </div>
            ) : (
              device && <NavigationArt art={device} dark={dark} />
            )}
          </div>
          <div
            className={cn(
              'px-[1.4rem] pt-[.64rem] pb-[1.48rem] [&_p]:line-clamp-3 [&_p]:text-[.98rem]/[1.48] [&_p]:text-copy',
              '[&_small]:font-mono [&_small]:text-[.82rem] [&_small]:text-muted-foreground',
              '[&_strong]:mt-[.44rem] [&_strong]:mb-[.52rem] [&_strong]:line-clamp-2',
              '[&_strong]:text-[1.36rem]/heading [&_strong]:font-[575] [&_strong]:tracking-[-.036em]',
            )}
          >
            <small>{active.meta ?? (device ? devices[device].code : active.group)}</small>
            <strong>{active.title}</strong>
            <p>{active.description}</p>
          </div>
        </>
      )}
    </div>
  )
}
