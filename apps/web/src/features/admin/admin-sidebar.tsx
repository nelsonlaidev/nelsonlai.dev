import { cn } from '@nelsonlaidev/ui/cn'
import { Dialog, DialogClose, DialogTrigger } from '@nelsonlaidev/ui/components/dialog'
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  useSidebar,
} from '@nelsonlaidev/ui/components/sidebar'
import { useTheme } from '@nelsonlaidev/ui/components/theme-provider'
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
import { useSettingsState } from '@/features/account/use-settings-state'
import { UserMenu } from '@/features/auth/user-menu'
import { authClient } from '@/lib/auth-client'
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
  const { theme, resolvedTheme, setTheme: changeTheme, toggleTheme } = useTheme()
  const dark = resolvedTheme === 'dark'
  const { data: session } = authClient.useSession()
  const { settings, setPanel } = useSettingsState(session?.user)
  const pathname = useRouterState({ select: (state) => state.location.pathname })
  const { openMobile, setOpenMobile } = useSidebar()

  return (
    <>
      <Sidebar
        collapsible='none'
        className={cn(
          'sticky top-0 h-svh shrink-0 overflow-y-auto border-r bg-muted text-foreground',
          'max-[961px]:static max-[961px]:h-auto max-[961px]:w-full max-[961px]:border-r-0 max-[961px]:border-b max-[961px]:px-(--gutter)',
        )}
      >
        <AdminHeader />
        <div
          id='admin-navigation'
          className={cn('flex flex-auto flex-col max-[961px]:pb-2', !openMobile && 'max-[961px]:hidden')}
        >
          <SidebarContent className='flex-auto overflow-visible'>
            <SidebarGroup className='px-4.25 pt-0 pb-8.75 max-[1121px]:px-2.75 max-[961px]:px-0 max-[961px]:pb-1.5'>
              <SidebarMenu className='gap-1.25'>
                {ADMIN_LINKS.map((link) => (
                  <SidebarMenuItem key={link.to}>
                    <SidebarMenuButton
                      className='h-10.75 gap-3.25 rounded-control px-3.5 py-0 text-admin-lg leading-compact font-emphasis text-copy data-active:text-copy data-active:after:bg-orange [&_svg]:size-4.75!'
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
          <SidebarFooter className='gap-0 px-4.25 py-0 max-[1121px]:px-2.75 max-[961px]:px-0'>
            <div className='flex items-center justify-between gap-3 pb-3 text-admin-md max-[961px]:px-3 max-[961px]:py-2'>
              <Dialog>
                <DialogTrigger
                  aria-label={`${m.nav_change_language()} · ${SHORT_LOCALE_LABELS[locale]}`}
                  className='flex h-10.75 items-center gap-3.25 rounded-control px-3.5 font-emphasis text-copy hover:bg-sidebar-accent hover:text-foreground'
                >
                  <GlobeIcon aria-hidden='true' className='size-4.75' />
                  {SHORT_LOCALE_LABELS[locale]}
                </DialogTrigger>
                <AdminDialogContent title={m.nav_change_language()}>
                  {locales.map((lang) => (
                    <DialogClose
                      key={lang}
                      aria-current={locale === lang ? 'true' : undefined}
                      lang={lang}
                      className='flex h-11 w-full items-center justify-between rounded-control px-3 font-emphasis hover:bg-sidebar-accent'
                      onClick={() => {
                        changeLocale(lang)
                      }}
                    >
                      {SHORT_LOCALE_LABELS[lang]}
                      {locale === lang && <CheckIcon aria-hidden='true' className='size-4.75' />}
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
                className='grid h-10.75 w-10.5 place-items-center rounded-control text-copy hover:bg-sidebar-accent hover:text-foreground'
              >
                {dark ? (
                  <SunIcon aria-hidden='true' className='size-4.75' />
                ) : (
                  <MoonIcon aria-hidden='true' className='size-4.75' />
                )}
              </button>
            </div>
            <div className='flex items-center gap-3 border-t px-2.5 pt-5.75 pb-6.5 max-[961px]:px-3 max-[961px]:py-2 min-[961px]:max-[1121px]:px-1 [&>button]:m-0 [&>button]:p-0 [&>button>[data-slot=avatar]]:size-9.25'>
              <UserMenu
                onProfile={() => {
                  setPanel('profile')
                }}
                onSettings={() => {
                  setPanel('settings')
                }}
              />
              <div className='min-w-0'>
                <p dir='auto' title={session?.user.name} className='line-clamp-2 font-strong wrap-anywhere'>
                  {session?.user.name}
                </p>
                <small className='block text-admin-sm font-[425] wrap-anywhere text-muted-foreground'>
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
