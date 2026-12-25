import { SidebarHeader, useSidebar } from '@detent/ui/components/sidebar'
import { css } from '@detent/ui/css'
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
    <SidebarHeader
      className={css({
        alignItems: 'center',
        flexDirection: 'row',
        justifyContent: 'space-between',
        paddingInline: '7.5',
        paddingBottom: '10',
        paddingTop: '10.75',
        _below1121: { paddingInline: '6' },
        _below961: { paddingInline: '0', paddingBlock: '3.5' },
      })}
    >
      <Link
        to='/admin'
        className={css({
          display: 'flex',
          gap: '4',
          alignItems: 'center',
          fontSize: '[19px]',
          fontWeight: 'strong',
          letterSpacing: '[-.045em]',
          _below1121: { gap: '2.75' },
          _below961: { fontSize: '[17px]', '& svg': { width: '8.25' } },
          '& svg': { width: '9.75', height: '7' },
        })}
      >
        <SiteLogo />
        <span
          className={css({
            borderColor: 'foreground/25',
            borderLeftWidth: '1px',
            paddingLeft: '4',
            lineHeight: '[1.375rem]',
            _below1121: { paddingLeft: '2.75' },
          })}
        >
          {m.admin_admin()}
        </span>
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
        className={css({
          display: 'grid',
          borderRadius: 'control',
          boxSize: '9',
          placeItems: 'center',
          _hover: { backgroundColor: 'sidebar-accent' },
          _from961: { display: 'none' },
        })}
      >
        {openMobile ? (
          <XIcon aria-hidden='true' className={css({ boxSize: '4.75' })} />
        ) : (
          <MenuIcon aria-hidden='true' className={css({ boxSize: '4.75' })} />
        )}
      </button>
    </SidebarHeader>
  )
}
