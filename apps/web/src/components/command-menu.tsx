import type { SitePanel } from '@/features/account/use-site-panels'
import type { PostSummary } from '@/features/posts/types'
import type { ProjectSummary } from '@/features/projects/types'
import type { Locale } from '@/paraglide/runtime'
import type { NavigationArtName } from './navigation-art'

import { authClient } from '@detent/auth/client'
import { Dialog, DialogClose, DialogContent } from '@detent/ui/components/dialog'
import { toast } from '@detent/ui/components/toast'
import { css, cx } from '@detent/ui/css'
import { SiFacebook, SiGithub, SiInstagram, SiX } from '@icons-pack/react-simple-icons'
import { useQuery } from '@tanstack/react-query'
import { useMatch, useRouter, useSearch } from '@tanstack/react-router'
import {
  ArrowDownIcon,
  ArrowUpIcon,
  BookOpenIcon,
  CheckIcon,
  ChevronLeftIcon,
  CircleHelpIcon,
  ContrastIcon,
  CopyIcon,
  CornerDownLeftIcon,
  GlobeIcon,
  LaptopIcon,
  LayersIcon,
  LayoutGridIcon,
  MailIcon,
  RssIcon,
  SearchIcon,
  SettingsIcon,
  UserIcon,
  XIcon,
} from 'lucide-react'
import { useEffect, useMemo, useRef, useState } from 'react'

import { copyText } from '@/components/clipboard'
import { QueryErrorMessage } from '@/components/query-error-message'
import { signInDialogHandle } from '@/features/auth/sign-in-dialog'
import { getEquipment } from '@/features/pages/equipment'
import desk from '@/features/pages/nl06.json'
import { Cartridge, postEdition } from '@/features/posts/cartridge'
import { postIndexOptions } from '@/features/posts/post-index'
import { projectCaption } from '@/features/projects/catalog'
import { ProjectArt, projectCover, ProjectIcon } from '@/features/projects/project-art'
import { previewOptions } from '@/features/projects/project-card'
import { ProjectPreview } from '@/features/projects/project-header'
import { projectIndexOptions } from '@/features/projects/project-index'
import { devices } from '@/lib/devices'
import { changeLocale, LOCALE_LABELS } from '@/lib/locales'
import { HEADER_LINKS } from '@/lib/navigation'
import { normalizeSearch, scoreNormalized } from '@/lib/search'
import { SITE } from '@/lib/site'
import { PRIMARY_SOCIAL_LINKS } from '@/lib/social-links'
import { m } from '@/paraglide/messages'
import { getLocale, locales, localizeHref } from '@/paraglide/runtime'

import { dismissMenu, menuOverlayClassName, menuPanelClassName } from './menu-motion'
import { NavigationArt } from './navigation-art'

type Command = {
  title: string
  group: string
  icon: React.ComponentType<{ className?: string }>
  aliases: string
  art?: NavigationArtName
  description?: string
  meta?: string
  to?: (typeof HEADER_LINKS)[number]['to'] | '/design' | '/brand'
  href?: string
  hash?: string
  project?: ProjectSummary
  post?: PostSummary
  pin?: number[]
  locale?: Locale
  action?: 'guide' | 'profile' | 'language' | 'settings' | 'login' | 'theme' | 'email' | 'link'
}

type CatalogOptions = {
  actions: string
  languages: string
  locale: Locale
  pages: string
  posts?: PostSummary[]
  projects?: ProjectSummary[]
  session: boolean
  social: string
}

function createCommands(options: CatalogOptions) {
  const { actions, languages, locale, pages, posts, projects, session, social } = options

  const languageNames = new Intl.DisplayNames([locale], { type: 'language' })

  // cspell:language en-US,es,pt-br
  const gearAliases: Record<string, string> = {
    'gear-laptop': 'Apple MacBook 筆電 笔记本 ノートパソコン portátil',
    'gear-monitor': 'display 螢幕 屏幕 モニター',
    'gear-tower': `pc computer 主機 主机 ${locales.map((lang) => m.uses_tower({}, { locale: lang })).join(' ')}`,
    'gear-keyboard': '鍵盤 键盘 teclado キーボード',
    'gear-mouse': '滑鼠 鼠标 マウス ratón',
    'gear-phone': '手機 手机 スマートフォン teléfono celular',
    'gear-pods': 'earbuds 耳機 耳机 イヤホン auriculares',
  }
  const groups: Record<string, string> = {
    setup: m.command_gear(),
    hardware: m.uses_build(),
    coding: m.uses_dev(),
    software: m.uses_apps(),
  }

  const commands: Command[] = [
    ...HEADER_LINKS.map((link) => ({
      ...link,
      title: link.label(),
      description: link.description(),
      group: pages,
      aliases: [
        link.aliases,
        link.art === 'projects' ? '' : link.art.replace('nl', 'NL-'),
        ...locales.map((lang) => link.label({}, { locale: lang })),
      ].join(' '),
    })),
    ...(projects ?? []).map((project) => {
      const { aliases, card } = projectCaption(project)
      return {
        title: project.title,
        description: card,
        group: m.nav_projects(),
        aliases,
        project,
        meta: project.techstack.join(' · '),
        icon: LayersIcon,
      }
    }),
    ...(posts ?? []).map((post) => {
      const edition = postEdition(post)
      return {
        title: post.title,
        description: post.description,
        group: m.nav_blog(),
        aliases: edition.aliases,
        meta: `${edition.date} · ${m.blog_minutes({ minutes: post.minutes })}`,
        post,
        icon: BookOpenIcon,
      }
    }),
    ...getEquipment().map((equipment) => {
      const hardware = equipment.group === 'hardware'
      const icon = hardware ? LayersIcon : LayoutGridIcon
      const device = hardware
        ? desk.devices.tower
        : Object.entries(desk.devices).find(([key]) => equipment.id === `gear-${key}`)?.[1]
      const group = groups[equipment.group] ?? m.nav_uses()
      return {
        title: equipment.name,
        group,
        description: equipment.description,
        aliases: [
          equipment.id,
          group,
          equipment.group,
          equipment.description,
          gearAliases[equipment.id],
          equipment.group === 'setup' ? 'gear uses' : equipment.url.split('/')[2],
        ].join(' '),
        hash: equipment.id,
        to: '/uses' as const,
        art: device ? ('nl06' as const) : undefined,
        meta: device ? `${m.nav_uses()} · ${devices.nl06.code}` : undefined,
        pin: device?.pin,
        icon: equipment.group === 'setup' ? LaptopIcon : icon,
      }
    }),
    {
      title: m.nav_brand(),
      to: '/brand',
      group: pages,
      icon: LayersIcon,
      aliases: `brand logos identity ${locales.map((lang) => m.nav_brand({}, { locale: lang })).join(' ')}`,
    },
    {
      title: m.nav_design(),
      to: '/design',
      group: pages,
      icon: LayoutGridIcon,
      aliases: `design system tokens ${locales.map((lang) => m.nav_design({}, { locale: lang })).join(' ')}`,
    },
    {
      title: 'RSS',
      href: localizeHref('/rss.xml', { locale }),
      group: pages,
      icon: RssIcon,
      aliases: 'feed subscribe 訂閱',
    },
    {
      title: `${devices.nl11.code} · ${m.nav_design()}`,
      to: '/design',
      hash: 'components',
      group: pages,
      icon: LayoutGridIcon,
      aliases: `nl11 components 元件 ${m.design_components()}`,
    },
    {
      title: `${devices.nl01.code} · ${m.studio_help()}`,
      action: 'guide',
      group: actions,
      icon: CircleHelpIcon,
      aliases: 'nl01 guide help 操作說明',
    },
    {
      title: m.common_labels_settings(),
      action: 'settings',
      group: actions,
      icon: SettingsIcon,
      aliases: 'settings preferences appearance reading 設定 閱讀',
    },
    {
      title: session ? m.common_labels_account() : m.common_sign_in(),
      action: session ? 'profile' : 'login',
      group: actions,
      icon: UserIcon,
      aliases: 'account profile sign in login avatar 帳號 登入 頭像',
    },
    {
      title: m.nav_theme(),
      action: 'theme',
      group: actions,
      icon: ContrastIcon,
      aliases: `appearance theme dark light mode 深色 淺色 主題 ${m.command_mode()}`,
    },
    {
      title: m.command_email(),
      action: 'email',
      group: actions,
      icon: MailIcon,
      aliases: `copy email mail contact 電郵 ${SITE.email}`,
    },
    {
      title: m.command_link(),
      action: 'link',
      group: actions,
      icon: CopyIcon,
      aliases: 'copy url link share page 網址',
    },
    {
      title: languages,
      action: 'language',
      group: actions,
      icon: GlobeIcon,
      aliases: 'language locale translation change 語言',
    },
    ...locales.map((lang) => ({
      title: LOCALE_LABELS[lang],
      locale: lang,
      group: languages,
      icon: GlobeIcon,
      aliases: [lang, languages, 'language', languageNames.of(lang)].join(' '),
    })),
    ...PRIMARY_SOCIAL_LINKS.map(({ title, href }) => ({
      title,
      href,
      group: social,
      icon: { GitHub: SiGithub, X: SiX, Instagram: SiInstagram, Facebook: SiFacebook }[title],
      aliases: `${new URL(href).hostname} ${title === 'X' ? 'twitter' : ''} nelsonlaidev social`,
    })),
  ]

  return commands.map((item) => ({
    ...item,
    search: { title: normalizeSearch(item.title), aliases: normalizeSearch(item.aliases), action: item.action },
  }))
}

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
  const [selected, setSelected] = useState(0)
  const previousSearchRef = useRef('')
  const [languageOnly, setLanguageOnly] = useState(false)
  const panelRef = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLInputElement>(null)
  const listRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!open) return

    const viewport = globalThis.visualViewport
    function resize() {
      const panel = panelRef.current
      if (!panel || panel.hasAttribute('data-closing')) return

      if (viewport?.scale === 1 && globalThis.matchMedia('(width <= 800px)').matches) {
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
  const pages = m.command_pages()
  const actions = m.command_actions()
  const social = m.command_social()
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
    () =>
      present
        ? createCommands({ actions, languages, locale, pages, posts, projects, session: Boolean(session), social })
        : [],
    [actions, languages, locale, pages, posts, present, projects, session, social],
  )

  const matches = useMemo(() => {
    const available = commands.filter((item) => {
      if (item.action === 'guide' && !home) return false
      if (languageOnly) return Boolean(item.locale)
      if (query) return true

      return Boolean(item.art && !item.hash) || item.group === actions || item.group === social
    })

    return query
      ? available
          .map((item) => ({ item, score: scoreNormalized(item.search, query) }))
          .filter((entry) => entry.score > 0)
          .toSorted((a, b) => b.score - a.score)
          .map((entry) => entry.item)
      : available
  }, [actions, commands, home, languageOnly, query, social])
  const activeIndex = Math.min(selected, matches.length - 1)
  const active = matches[activeIndex]

  function update(text: string, language = languageOnly) {
    setValue(text)
    setSelected(0)
    setLanguageOnly(language)
    if (listRef.current) listRef.current.scrollTop = 0
  }

  function returnToCommands() {
    update(previousSearchRef.current, false)
    inputRef.current?.focus()
  }

  async function execute(item: Command, modified: boolean) {
    if (panelRef.current?.hasAttribute('data-closing')) return

    if (item.action === 'language') {
      previousSearchRef.current = value
      update('', true)
      inputRef.current?.focus()
      return
    }

    if (item.action === 'email' || item.action === 'link') {
      const text = item.action === 'email' ? SITE.email : globalThis.location.href
      const copied = await copyText(text, undefined, () => {
        setPanel(null)
      })
      if (copied) {
        dismissMenu(panelRef.current, () => {
          setPanel(null)
          toast.add({ type: 'success', title: item.action === 'email' ? m.command_email_copied() : m.studio_copied() })
        })
      }
      return
    }

    let path: string | undefined = item.to
    if (item.project) path = `/projects/${item.project.slug}`
    if (item.post) path = `/blog/${item.post.slug}`
    if (item.href || (modified && path)) {
      const href = item.href ?? localizeHref(path ?? '/') + (item.hash ? `#${item.hash}` : '')
      globalThis.open(href, '_blank', 'noopener')
      dismissMenu(panelRef.current, () => {
        setPanel(null)
      })
      return
    }

    dismissMenu(panelRef.current, () => {
      setPanel(item.action === 'settings' || item.action === 'profile' ? item.action : null)

      if (item.project)
        void router.navigate(previewOptions(router.state.location.pathname, item.project.slug, false, true))
      if (item.post) void router.navigate({ to: '/blog/$slug', params: { slug: item.post.slug } })
      if (item.to) void router.navigate({ to: item.to, hash: item.hash })
      if (item.locale) changeLocale(item.locale)
      if (item.action === 'login') signInDialogHandle.open(null)
      if (item.action === 'theme') toggleTheme()
      if (item.action === 'guide') globalThis.dispatchEvent(new Event('nl.instrument.guide'))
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
      setSelected(index)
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
      <img
        src='/mark.svg'
        alt=''
        className={css({ objectFit: 'contain', boxSize: '[1.55rem]', _dark: { filter: '[invert(100%)]' } })}
      />
      {SITE.author}
    </>
  )
  const enterLabel = active?.action ? m.command_run() : m.command_open()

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
            update('', false)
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
          className={cx(
            menuPanelClassName,
            css({
              display: 'flex',
              gap: '0',
              flexDirection: 'column',
              borderRadius: '[19px]',
              borderWidth: '1px',
              maxWidth: '[none]',
              width: '[min(94vw, 36rem)]',
              height: '[min(78dvh, 32rem)]',
              maxHeight: '[90dvh]',
              padding: '0',
              fontSize: 'md',
              lineHeight: 'body',
              backgroundColor: 'background',
              overflow: 'hidden',
              overscrollBehavior: 'contain',
              '@media (width >= 801px) and (height <= 500px)': { height: '[95dvh]', maxHeight: '[100dvh]' },
              _motionSafe: { _desktop: { transition: '[width 190ms cubic-bezier(.2, .74, .19,1)]' } },
              _mobile: {
                top: 'var(--visible-top, 0px)',
                translate: '[-50% 0]',
                borderRadius: 'none',
                borderWidth: '0px',
                width: 'full',
                height: '[min(100dvh, var(--visible-height, 95dvh))]',
                maxHeight: '[100dvh]',
                paddingTop: '[env(safe-area-inset-top)]',
              },
              _desktop: { '&[data-expanded=true]': { width: '[min(94vw, 52rem)]' } },
              sm: { maxWidth: '[none]' },
              '& kbd': {
                borderColor: 'edge',
                borderRadius: '[5px]',
                borderWidth: '1px',
                minWidth: '[1.45rem]',
                paddingInline: '1.25',
                paddingBlock: 'px',
                color: 'copy',
                fontFamily: 'mono',
                fontSize: '[.815rem]',
                fontWeight: 'book',
                lineHeight: 'compact',
                backgroundColor: 'popover',
              },
            }),
          )}
          showCloseButton={false}
          aria-label={m.command_search()}
          initialFocus={inputRef}
          data-expanded={matches.some((item) => item.art ?? item.project ?? item.post)}
        >
          <div
            className={css({
              display: 'flex',
              gap: '[.9rem]',
              alignItems: 'center',
              borderBottomWidth: '1px',
              minHeight: '[4.45rem]',
              paddingInline: '[1.3rem]',
              _shortScreen: { minHeight: '[3.2rem]' },
              _mobile: { gap: '[.6rem]', paddingInline: '4', '@media (height > 500px)': { minHeight: '[4.1rem]' } },
              '& > svg': { boxSize: '[1.42rem]', color: 'copy' },
            })}
          >
            {languageOnly ? (
              <button
                type='button'
                className={css({
                  display: 'grid',
                  borderRadius: 'lg',
                  boxSize: '11',
                  marginInline: '-2',
                  placeItems: 'center',
                  _hover: { backgroundColor: 'muted' },
                })}
                onClick={returnToCommands}
                aria-label={m.common_back()}
              >
                <ChevronLeftIcon aria-hidden='true' className={css({ boxSize: '5' })} />
              </button>
            ) : (
              <SearchIcon aria-hidden='true' />
            )}
            <input
              className={css({
                flex: '1',
                minWidth: '0',
                paddingBlock: '[.92rem]',
                fontSize: '[1.17rem]',
                letterSpacing: '[-.024em]',
                outlineStyle: 'none',
                _placeholder: { color: 'muted-foreground' },
                _mobile: { fontSize: 'md', lineHeight: 'body' },
              })}
              ref={inputRef}
              value={value}
              onChange={(event) => {
                update(event.currentTarget.value)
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
                className={css({
                  display: 'grid',
                  flexShrink: '0',
                  borderRadius: 'lg',
                  boxSize: '10',
                  marginInline: '-2',
                  color: 'muted-foreground',
                  placeItems: 'center',
                  _hover: { color: 'foreground' },
                  '& svg': { boxSize: '4' },
                })}
                aria-label={m.command_clear()}
                onClick={() => {
                  update('')
                  inputRef.current?.focus()
                }}
              >
                <XIcon aria-hidden='true' />
              </button>
            )}
            <DialogClose
              className={css({
                display: 'flex',
                alignItems: 'center',
                minHeight: '10',
                _mobile: { fontSize: '[.93rem]', '& > kbd': { display: 'none' } },
                _desktop: { '& > span': { display: 'none' } },
              })}
              aria-label={m.common_labels_close()}
            >
              <kbd>Esc</kbd>
              <span>{m.common_labels_close()}</span>
            </DialogClose>
          </div>
          {failed && (
            <div
              className={css({
                borderBottomWidth: '1px',
                paddingInline: '5',
                paddingBlock: '3',
                color: 'muted-foreground',
                fontSize: 'sm',
                lineHeight: 'sm',
                '& > :where(:not(:last-child))': { marginBlockEnd: '2' },
              })}
              aria-live='polite'
            >
              {postQuery.isLoadingError && (
                <QueryErrorMessage query={postQuery} message={`${m.nav_blog()} · ${m.nav_unavailable()}`} />
              )}
              {projectQuery.isLoadingError && (
                <QueryErrorMessage query={projectQuery} message={`${m.nav_projects()} · ${m.nav_unavailable()}`} />
              )}
            </div>
          )}
          <div className={css({ display: 'flex', flex: '1', minHeight: '0' })}>
            <div
              id='cmd-list'
              aria-busy={loading}
              className={css({
                flex: '1',
                minWidth: '0',
                paddingInline: '[.66rem]',
                paddingBottom: '[.9rem]',
                paddingTop: '[.58rem]',
                scrollPaddingBlock: '1.75',
                overscrollBehavior: 'contain',
                scrollbarWidth: 'thin',
                overflowY: 'auto',
              })}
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
                  className={cx(
                    'group',
                    css({ display: 'block', width: 'full', textAlign: 'left', scrollMarginTop: '1' }),
                  )}
                  key={item.group + (item.post?.slug ?? item.project?.slug ?? item.title)}
                  id={`choice-${index}`}
                  // Native options cannot contain the command icons and shortcut hints.
                  // oxlint-disable-next-line jsx-a11y/prefer-tag-over-role
                  role='option'
                  aria-label={`${item.title} · ${item.group}`}
                  aria-selected={index === activeIndex}
                  onPointerMove={(event) => {
                    if (event.pointerType === 'mouse' && (event.movementX || event.movementY)) setSelected(index)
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
                      className={css({
                        display: 'block',
                        paddingInline: '[.77rem]',
                        paddingBottom: '[.48rem]',
                        paddingTop: '[.95rem]',
                        color: 'muted-foreground',
                        fontSize: '[.85rem]',
                        fontWeight: '[520]',
                        ':where(.group):first-child &': { paddingTop: '[.36rem]' },
                      })}
                      aria-hidden='true'
                    >
                      {query ? m.command_results() : item.group}
                    </span>
                  )}
                  <span
                    className={css({
                      display: 'flex',
                      position: 'relative',
                      gap: '[.84rem]',
                      alignItems: 'center',
                      borderRadius: 'control',
                      minHeight: '[2.84rem]',
                      paddingInline: '[.8rem]',
                      paddingBlock: '[.63rem]',
                      _shortScreen: { minHeight: '11' },
                      ':where(.group)[aria-selected=true] &': {
                        backgroundColor: 'muted',
                        _before: {
                          position: 'absolute',
                          left: '0',
                          borderRadius: 'sm',
                          width: '0.75',
                          height: '[1.1rem]',
                          backgroundColor: 'orange',
                          content: '""',
                        },
                        '& svg': { color: 'signal-ink' },
                      },
                      '@media (width < 801px) and (height > 500px)': { minHeight: '[3.25rem]' },
                      '& small': {
                        maxWidth: '[38%]',
                        marginLeft: 'auto',
                        color: 'muted-foreground',
                        fontFamily: 'mono',
                        fontSize: '[.805rem]',
                        truncate: true,
                      },
                      '& svg': { flexShrink: '0', boxSize: '[1.16rem]', color: 'copy' },
                    })}
                  >
                    {item.project ? (
                      <ProjectIcon aria-hidden='true' icon={item.project.icon} />
                    ) : (
                      <item.icon aria-hidden='true' />
                    )}
                    <span
                      className={css({
                        fontSize: '[.99rem]',
                        fontWeight: '[475]',
                        letterSpacing: '[-.019em]',
                        overflowWrap: 'anywhere',
                        _desktop: { truncate: true },
                      })}
                    >
                      {item.title}
                    </span>
                    {item.locale === locale ? (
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
                <div
                  className={css({
                    display: 'flex',
                    gap: '2',
                    alignItems: 'center',
                    flexDirection: 'column',
                    justifyContent: 'center',
                    height: 'full',
                    color: 'muted-foreground',
                  })}
                >
                  {loading && <output>{m.common_loading()}</output>}
                  {!loading && (
                    <>
                      <SearchIcon aria-hidden='true' />
                      <strong className={css({ color: 'foreground', fontSize: 'lg', lineHeight: 'lg' })}>
                        {m.command_none()}
                      </strong>
                      <p className={css({ textAlign: 'center' })}>{m.command_suggestion()}</p>
                    </>
                  )}
                </div>
              )}
            </div>

            <div
              id='command-preview'
              className={css(
                {
                  display: 'none',
                  flexDirection: 'column',
                  minWidth: '0',
                  backgroundColor: '[color-mix(in srgb, {colors.background} 64%, {colors.panel})]',
                  _motionSafe: {
                    _desktop: {
                      transition: '[width 180ms cubic-bezier(.2, .74, .19,1), opacity 140ms, visibility 180ms]',
                    },
                    '& [data-ping]': { animation: '[ping 2.4s linear infinite]' },
                    '& [data-signal]': { animation: '[carry 1.4s ease-in-out infinite]' },
                    '& [data-sweep]': { animation: '[sweep 2.4s linear infinite]' },
                  },
                  _desktop: { display: 'flex' },
                  '& > div': { flexShrink: '0', width: '[min(40.42vw, 22.36rem)]' },
                },
                (active?.art ?? active?.project ?? active?.post)
                  ? { borderLeftWidth: '1px', width: '[43%]', overflowY: 'auto' }
                  : { visibility: 'hidden', width: '0', opacity: 0, overflowX: 'hidden', overflowY: 'hidden' },
              )}
            >
              {active && (active.art ?? active.project ?? active.post) && (
                <>
                  <div
                    className={css({
                      display: 'grid',
                      position: 'relative',
                      flex: 'auto',
                      minHeight: '[9.5rem]',
                      padding: '4',
                      isolation: 'isolate',
                      placeItems: 'center',
                      _before: {
                        zIndex: '[calc(10 * -1)]',
                        inset: '0',
                        position: 'absolute',
                        backgroundPosition: 'center',
                        backgroundImage: '[radial-gradient({colors.edge-hover} .8px, transparent 1px)]',
                        backgroundSize: '13px 13px',
                        opacity: 0.4,
                        maskImage: '[linear-gradient(to bottom, black 55%, transparent)]',
                        content: '""',
                      },
                      _motionSafe: {
                        transitionDuration: '[230ms]',
                        animation: '[enter 230ms cubic-bezier(.2, .74, .19,1)]',
                        '--enter-opacity': '0.35',
                        '--enter-y': '0.25rem',
                      },
                    })}
                    key={active.title}
                  >
                    {(active.project ?? active.art === 'projects') && (
                      <ProjectArt project={active.project ?? projectCover} className={css({ width: '[89%]' })} />
                    )}
                    {active.post && (
                      <div className={css({ width: '[86%]' })}>
                        <Cartridge post={active.post} />
                      </div>
                    )}
                    {active.pin && active.art ? (
                      <div
                        className={css({
                          display: 'grid',
                          position: 'relative',
                          width: '[95%]',
                          placeItems: 'center',
                          '& > span': { width: 'full' },
                        })}
                      >
                        <NavigationArt art={active.art} dark={dark} />
                        <svg
                          aria-hidden='true'
                          viewBox={`0 0 ${desk.size.join(' ')}`}
                          className={css({ inset: '0', position: 'absolute', boxSize: 'full', pointerEvents: 'none' })}
                        >
                          <g transform={`translate(${active.pin.join(' ')})`} className={css({ fill: 'orange' })}>
                            <circle r='101' opacity='.34' />
                            <circle r='52' stroke='white' strokeWidth='16' />
                          </g>
                        </svg>
                      </div>
                    ) : (
                      active.art && active.art !== 'projects' && <NavigationArt art={active.art} dark={dark} />
                    )}
                  </div>
                  <div
                    className={css({
                      paddingInline: '[1.4rem]',
                      paddingBottom: '[1.48rem]',
                      paddingTop: '[.64rem]',
                      '& p': { color: 'copy', fontSize: '[.98rem]', lineClamp: 3, lineHeight: '[1.48]' },
                      '& small': { color: 'muted-foreground', fontFamily: 'mono', fontSize: '[.82rem]' },
                      '& strong': {
                        marginBottom: '[.52rem]',
                        marginTop: '[.44rem]',
                        fontSize: '[1.36rem]',
                        fontWeight: '[575]',
                        letterSpacing: '[-.036em]',
                        lineClamp: 2,
                        lineHeight: 'heading',
                      },
                    })}
                  >
                    <small>
                      {active.meta ??
                        (!active.art || active.art === 'projects' ? active.group : devices[active.art].code)}
                    </small>
                    <strong>{active.title}</strong>
                    <p>{active.description}</p>
                  </div>
                </>
              )}
            </div>
          </div>

          <div
            className={css({
              display: 'flex',
              gap: '[.95rem]',
              alignItems: 'center',
              borderTopWidth: '1px',
              minHeight: '[3.33rem]',
              paddingInline: '[1.22rem]',
              paddingBottom: '[env(safe-area-inset-bottom)]',
              color: 'copy',
              fontSize: '[.84rem]',
              _shortScreen: { minHeight: '[2.6rem]' },
            })}
          >
            <div
              className={css({
                display: 'flex',
                gap: '[.56rem]',
                alignItems: 'center',
                fontWeight: '[510]',
                '& svg': { boxSize: '[1.05rem]' },
              })}
            >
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
              className={css(
                { display: 'none', gap: '4', alignItems: 'center', marginLeft: 'auto' },
                active && { _desktop: { display: 'flex' } },
                {
                  '& kbd': { display: 'grid', aspectRatio: 'square', placeItems: 'center' },
                  '& kbd:last-of-type': { marginRight: '1' },
                  '& span': { display: 'flex', gap: '1', alignItems: 'center' },
                  '& svg': { boxSize: '3' },
                },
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
                {active?.locale ? m.command_select() : enterLabel}
              </span>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </>
  )
}
