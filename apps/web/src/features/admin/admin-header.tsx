import { SidebarHeader, useSidebar } from '@nelsonlaidev/ui/components/sidebar'
import { Link } from '@tanstack/react-router'
import { MenuIcon, XIcon } from 'lucide-react'
import { useEffect, useRef } from 'react'

import { SiteLogo } from '@/components/site-logo'
import { m } from '@/paraglide/messages'

export function AdminHeader() {
  const { openMobile, setOpenMobile } = useSidebar()
  const triggerRef = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    if (!openMobile) return

    function close(event: KeyboardEvent) {
      if (
        event.key !== 'Escape' ||
        event.defaultPrevented ||
        document.querySelector(':is([role=dialog], [role=menu], [role=alertdialog], [role=listbox])[data-open]')
      )
        return

      setOpenMobile(false)
      triggerRef.current?.focus()
    }

    document.addEventListener('keydown', close)
    return () => {
      document.removeEventListener('keydown', close)
    }
  }, [openMobile, setOpenMobile])

  return (
    <SidebarHeader className='flex-row items-center justify-between px-7.5 pt-10.75 pb-10 max-[1121px]:px-6 max-[961px]:px-0 max-[961px]:py-3.5'>
      <Link
        to='/admin'
        className='flex items-center gap-4 text-[19px] font-strong tracking-[-.045em] max-[1121px]:gap-2.75 max-[961px]:text-[17px] [&_svg]:h-7! [&_svg]:w-9.75! max-[961px]:[&_svg]:w-8.25!'
      >
        <SiteLogo />
        <span className='border-l border-foreground/25 pl-4 leading-5.5 max-[1121px]:pl-2.75'>{m.admin_admin()}</span>
      </Link>
      <button
        type='button'
        ref={triggerRef}
        aria-expanded={openMobile}
        aria-controls='admin-navigation'
        onClick={() => {
          setOpenMobile(!openMobile)
        }}
        aria-label={m.common_aria_labels_toggle_sidebar()}
        className='grid size-9 place-items-center rounded-control hover:bg-sidebar-accent min-[961px]:hidden'
      >
        {openMobile ? (
          <XIcon aria-hidden='true' className='size-4.75' />
        ) : (
          <MenuIcon aria-hidden='true' className='size-4.75' />
        )}
      </button>
    </SidebarHeader>
  )
}
