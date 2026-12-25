import { authClient } from '@detent/auth/client'
import { Dialog, DialogClose, DialogTrigger } from '@detent/ui/components/dialog'
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  useSidebar,
} from '@detent/ui/components/sidebar'
import { css } from '@detent/ui/css'
import { Link, useRouterState } from '@tanstack/react-router'
import {
  CheckIcon,
  GlobeIcon,
  LayoutDashboardIcon,
  MessagesSquareIcon,
  MoonIcon,
  SunIcon,
  UsersIcon,
} from 'lucide-react'

import { SettingsDialog } from '@/features/account/settings-dialog'
import { useSitePanels } from '@/features/account/use-site-panels'
import { UserMenu } from '@/features/auth/user-menu'
import { useSiteTheme } from '@/hooks/use-site-theme'
import { changeLocale, SHORT_LOCALE_LABELS } from '@/lib/locales'
import { m } from '@/paraglide/messages'
import { getLocale, locales } from '@/paraglide/runtime'

import { AdminDialogContent } from './admin-dialog-content'
import { AdminHeader } from './admin-header'

const ADMIN_LINKS = [
  { to: '/admin', label: m.admin_overview, icon: LayoutDashboardIcon },
  { to: '/admin/users', label: m.common_labels_users, icon: UsersIcon },
  { to: '/admin/comments', label: m.admin_dashboard_stats_comments, icon: MessagesSquareIcon },
] as const

export function AdminSidebar() {
  const locale = getLocale()
  const { settings, setPanel } = useSitePanels()
  const { dark, theme, changeTheme, toggleTheme } = useSiteTheme()
  const { data: session } = authClient.useSession()
  const pathname = useRouterState({ select: (state) => state.location.pathname })
  const { openMobile, setOpenMobile } = useSidebar()

  return (
    <>
      <Sidebar
        collapsible='none'
        className={css({
          position: 'sticky',
          top: '0',
          flexShrink: '0',
          borderRightWidth: '1px',
          height: '[100svh]',
          color: 'foreground',
          backgroundColor: 'muted',
          overflowY: 'auto',
          _below961: {
            position: 'static',
            borderBottomWidth: '1px',
            borderRightWidth: '0px',
            width: 'full',
            height: 'auto',
            paddingInline: 'var(--gutter)',
          },
        })}
      >
        <AdminHeader />
        <div
          id='admin-navigation'
          className={css(
            {
              display: 'flex',
              flex: 'auto',
              flexDirection: 'column',
              _below961: { paddingBottom: '2' },
            },
            !openMobile && { _below961: { display: 'none' } },
          )}
        >
          <SidebarContent className={css({ flex: 'auto', overflow: 'visible' })}>
            <SidebarGroup
              className={css({
                paddingInline: '4.25',
                paddingBottom: '[2.1875rem]',
                paddingTop: '0',
                _below1121: { paddingInline: '2.75' },
                _below961: { paddingInline: '0', paddingBottom: '1.5' },
              })}
            >
              <SidebarMenu className={css({ gap: '1.25' })}>
                {ADMIN_LINKS.map((link) => (
                  <SidebarMenuItem key={link.to}>
                    <SidebarMenuButton
                      className={css({
                        gap: '3.25',
                        borderRadius: 'control',
                        height: '10.75',
                        paddingInline: '3.5',
                        paddingBlock: '0',
                        color: 'copy',
                        fontSize: 'admin.lg',
                        fontWeight: 'emphasis',
                        lineHeight: 'compact',
                        _dataActive: { _after: { backgroundColor: 'orange', content: '""' } },
                        '& svg': { boxSize: '4.75' },
                      })}
                      isActive={link.to === pathname || `${link.to}/` === pathname}
                      render={<Link to={link.to} />}
                      onClick={() => {
                        setOpenMobile(false)
                      }}
                    >
                      <link.icon aria-hidden='true' />
                      {link.label()}
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                ))}
              </SidebarMenu>
            </SidebarGroup>
          </SidebarContent>
          <SidebarFooter
            className={css({
              gap: '0',
              paddingInline: '4.25',
              paddingBlock: '0',
              _below1121: { paddingInline: '2.75' },
              _below961: { paddingInline: '0' },
            })}
          >
            <div
              className={css({
                display: 'flex',
                gap: '3',
                alignItems: 'center',
                justifyContent: 'space-between',
                paddingBottom: '3',
                fontSize: 'admin.md',
                _below961: { paddingInline: '3', paddingBlock: '2' },
              })}
            >
              <Dialog>
                <DialogTrigger
                  aria-label={`${m.nav_change_language()} · ${SHORT_LOCALE_LABELS[locale]}`}
                  className={css({
                    display: 'flex',
                    gap: '3.25',
                    alignItems: 'center',
                    borderRadius: 'control',
                    height: '10.75',
                    paddingInline: '3.5',
                    color: 'copy',
                    fontWeight: 'emphasis',
                    _hover: { color: 'foreground', backgroundColor: 'sidebar-accent' },
                  })}
                >
                  <GlobeIcon aria-hidden='true' className={css({ boxSize: '4.75' })} />
                  {SHORT_LOCALE_LABELS[locale]}
                </DialogTrigger>
                <AdminDialogContent title={m.nav_change_language()}>
                  {locales.map((lang) => (
                    <DialogClose
                      key={lang}
                      aria-current={locale === lang ? 'true' : undefined}
                      lang={lang}
                      className={css({
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        borderRadius: 'control',
                        width: 'full',
                        height: '11',
                        paddingInline: '3',
                        fontWeight: 'emphasis',
                        _hover: { backgroundColor: 'sidebar-accent' },
                      })}
                      onClick={() => {
                        changeLocale(lang)
                      }}
                    >
                      {SHORT_LOCALE_LABELS[lang]}
                      {locale === lang && <CheckIcon aria-hidden='true' className={css({ boxSize: '4.75' })} />}
                    </DialogClose>
                  ))}
                </AdminDialogContent>
              </Dialog>
              <button
                type='button'
                onClick={toggleTheme}
                aria-label={m.nav_theme()}
                aria-pressed={dark}
                data-admin-press=''
                className={css({
                  display: 'grid',
                  borderRadius: 'control',
                  width: '10.5',
                  height: '10.75',
                  color: 'copy',
                  placeItems: 'center',
                  _hover: { color: 'foreground', backgroundColor: 'sidebar-accent' },
                })}
              >
                {dark ? (
                  <SunIcon aria-hidden='true' className={css({ boxSize: '4.75' })} />
                ) : (
                  <MoonIcon aria-hidden='true' className={css({ boxSize: '4.75' })} />
                )}
              </button>
            </div>
            <div
              className={css({
                display: 'flex',
                gap: '3',
                alignItems: 'center',
                borderTopWidth: '1px',
                paddingInline: '2.5',
                paddingBottom: '6.5',
                paddingTop: '5.75',
                _below961: { paddingInline: '3', paddingBlock: '2' },
                _from961: { _below1121: { paddingInline: '1' } },
                '& > button': { margin: '0', padding: '0' },
                '& > button > [data-slot=avatar]': { boxSize: '9.25' },
              })}
            >
              <UserMenu
                onProfile={() => {
                  setPanel('profile')
                }}
                onSettings={() => {
                  setPanel('settings')
                }}
              />
              <div className={css({ minWidth: '0' })}>
                <p
                  dir='auto'
                  title={session?.user.name}
                  className={css({ fontWeight: 'strong', lineClamp: 2, overflowWrap: 'anywhere' })}
                >
                  {session?.user.name}
                </p>
                <small
                  className={css({
                    display: 'block',
                    color: 'muted-foreground',
                    fontSize: 'admin.sm',
                    fontWeight: '[425]',
                    overflowWrap: 'anywhere',
                  })}
                >
                  {m.admin_owner()}
                </small>
              </div>
            </div>
          </SidebarFooter>
        </div>
      </Sidebar>
      <SettingsDialog {...settings} theme={theme} changeTheme={changeTheme} />
    </>
  )
}
