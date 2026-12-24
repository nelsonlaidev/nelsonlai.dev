import './admin-motion.css'

import { SidebarProvider } from '@detent/ui/components/sidebar'
import { css } from '@detent/ui/css'

import { SignInDialog } from '@/features/auth/sign-in-dialog'
import { SkipNav } from '@/routes/_main/-components/skip-nav'

import { AdminSidebar } from './admin-sidebar'

type AdminLayoutProps = {
  children: React.ReactNode
}

export function AdminLayout(props: AdminLayoutProps) {
  const { children } = props

  return (
    <SidebarProvider
      mobileQuery='(width < 961px)'
      id='site-shell'
      className={css({
        color: 'foreground',
        fontSize: 'admin.lg',
        letterSpacing: 'interface',
        lineHeight: 'compact',
        backgroundColor: 'background',
        '--gutter': 'clamp(36px, 4.55vw, 84px)',
        '--sidebar-width': 'clamp(213px, 17.7vw, 265px)',
        '@media (width < 1121px)': { '--gutter': '3.5vw', '--sidebar-width': '195px' },
        '@media (width < 961px)': { flexDirection: 'column' },
        '@media (width < 701px)': { '--gutter': '5vw' },
      })}
    >
      <SkipNav />
      <AdminSidebar />
      <div
        className={css({
          display: 'flex',
          flexDirection: 'column',
          maxWidth: '[calc(1130px + var(--gutter) * 2)]',
          minWidth: '0',
          width: 'full',
          marginInline: 'auto',
          paddingInline: 'var(--gutter)',
          paddingBottom: '[5.625rem]',
          '@media (width < 701px)': { maxWidth: '[35rem]', '&:has([data-directory])': { maxWidth: '[none]' } },
        })}
      >
        <main
          id='main-content'
          tabIndex={-1}
          className={css({
            paddingTop: '[clamp(40px, 3.8vw, 68px)]',
            outlineStyle: 'none',
            '@media (width < 961px)': { paddingTop: '8' },
          })}
        >
          {children}
        </main>
      </div>
      <SignInDialog />
    </SidebarProvider>
  )
}
