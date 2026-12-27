import './admin-motion.css'

import { SidebarProvider } from '@nelsonlaidev/ui/components/sidebar'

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
      className='bg-background text-admin-lg leading-compact tracking-interface text-foreground [--gutter:clamp(36px,4.55vw,84px)] [--sidebar-foreground:var(--foreground)] [--sidebar-width:clamp(213px,17.7vw,265px)]! max-[1121px]:[--gutter:3.5vw] max-[1121px]:[--sidebar-width:195px]! max-[961px]:flex-col max-[701px]:[--gutter:5vw]'
    >
      <SkipNav />
      <AdminSidebar />
      <div className='mx-auto flex w-full max-w-[calc(1130px+var(--gutter)*2)] min-w-0 flex-col px-(--gutter) pb-22.5 max-[701px]:max-w-140 max-[701px]:has-data-directory:max-w-none'>
        <main id='main-content' tabIndex={-1} className='pt-[clamp(40px,3.8vw,68px)] outline-none max-[961px]:pt-8'>
          {children}
        </main>
      </div>
      <SignInDialog />
    </SidebarProvider>
  )
}
