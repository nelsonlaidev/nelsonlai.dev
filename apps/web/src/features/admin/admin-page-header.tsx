import { css } from '@detent/ui/css'
import { Link } from '@tanstack/react-router'
import { PanelTopIcon } from 'lucide-react'

import { m } from '@/paraglide/messages'

type AdminPageHeaderProps = {
  title: string
  description: string
}

export function AdminPageHeader(props: AdminPageHeaderProps) {
  const { title, description } = props

  return (
    <div
      className={css({
        display: 'flex',
        gap: '5',
        alignItems: 'center',
        justifyContent: 'space-between',
        minHeight: '[2.125rem]',
        marginBottom: '[clamp(34px, 3.3vw, 55px)]',
        '&:has(+ [data-directory])': { marginBottom: '[clamp(30px, 3vw, 50px)]' },
        '@media (width < 701px)': { gap: '2.5', marginBottom: '7', flexWrap: 'wrap' },
        '@media (width < 541px)': { '&:has(+ [data-directory])': { minHeight: '0', marginBottom: '1.25' } },
        '@media (width < 386px)': { gap: '2', minHeight: '0' },
      })}
    >
      <h1
        className={css({
          fontSize: '[clamp(39px, 3.54vw, 56px)]',
          fontWeight: '[620]',
          letterSpacing: '[-.058em]',
          lineHeight: '[1.08]',
          overflowWrap: 'anywhere',
          '@media (width < 701px)': { fontSize: '[clamp(27px, 7.9vw, 37px)]' },
        })}
      >
        {title}
      </h1>
      <p className={css({ srOnly: true })}>{description}</p>
      <Link
        to='/'
        className={css({
          display: 'inline-flex',
          gap: '2.25',
          alignItems: 'center',
          flexShrink: '0',
          borderRadius: 'control',
          borderWidth: '1px',
          height: '[2.375rem]',
          paddingInline: '3.5',
          fontSize: 'admin.md',
          fontWeight: 'emphasis',
          backgroundColor: 'background',
          boxShadow: '[0 1px 2px #0000000d, inset 0 1px #ffffff15]',
          _hover: { backgroundColor: 'muted', boxShadow: '[0 2px 4px #0001]' },
          '@media (width < 701px)': { gap: '1.25', height: '[2.0625rem]', paddingInline: '2.25', fontSize: 'admin.sm' },
        })}
      >
        {m.admin_site()} <PanelTopIcon aria-hidden='true' className={css({ boxSize: '4' })} />
      </Link>
    </div>
  )
}
